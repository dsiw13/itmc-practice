-- ITMC portal: accounts + shared history. Run once in Supabase -> SQL Editor (safe to re-run).
-- Security model: the browser only holds the public key. Tables are NOT readable/writable directly;
-- everything goes through the functions below, which check a login session token on the server.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.attempts (
  id         text primary key,
  space      text not null default 'itmc',
  exam_id    text not null,
  ts         bigint not null,
  name       text not null default '' check (char_length(name) <= 60),
  name_key   text not null default '' check (char_length(name_key) <= 60),
  score      numeric not null,
  parts      jsonb,
  by_topic   jsonb,
  answers    jsonb check (answers is null or pg_column_size(answers) < 20000),
  qs         jsonb check (qs is null or pg_column_size(qs) < 200000),
  timed      boolean default true,
  used       numeric default 0,
  created_at timestamptz default now()
);
alter table public.attempts add column if not exists space text not null default 'itmc';
alter table public.attempts add column if not exists username text not null default '';
alter table public.attempts add column if not exists test_id text not null default '';
create index if not exists attempts_space_idx on public.attempts (space, ts desc);
create index if not exists attempts_user_idx  on public.attempts (space, username, exam_id, ts desc);

create table if not exists public.accounts (
  username     text primary key check (username ~ '^[a-z0-9_.-]{3,30}$'),
  pass_hash    text not null,
  is_admin     boolean not null default false,
  spaces       text[] not null default '{}',
  failed       int not null default 0,
  locked_until timestamptz,
  created_at   timestamptz not null default now()
);
create table if not exists public.sessions (
  token    text primary key,
  username text not null references public.accounts(username) on delete cascade on update cascade,
  expires  timestamptz not null
);

-- lock the tables: no direct access from the browser at all
create table if not exists public.runs (
  space      text not null,
  exam_id    text not null,
  test_id    text not null default '',
  username   text not null,
  started_at bigint not null,
  primary key (space, exam_id, test_id, username)
);
alter table public.runs enable row level security;
alter table public.attempts enable row level security;
alter table public.accounts enable row level security;
alter table public.sessions enable row level security;
drop policy if exists "public read"   on public.attempts;
drop policy if exists "public insert" on public.attempts;
revoke all on public.attempts, public.accounts, public.sessions, public.runs from anon, authenticated;

-- ---------- helpers (not callable from the browser) ----------
create or replace function public._sess(p_token text) returns public.accounts
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  select ac.* into a from public.sessions s join public.accounts ac on ac.username = s.username
   where s.token = p_token and s.expires > now();
  if not found then raise exception 'unauthorized'; end if;
  return a;
end $$;
create or replace function public._admin(p_token text) returns public.accounts
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not a.is_admin then raise exception 'forbidden'; end if;
  return a;
end $$;
create or replace function public._can(a public.accounts, p_space text) returns boolean
language sql immutable as $$ select a.is_admin or p_space = any(a.spaces) $$;
revoke execute on function public._sess(text), public._admin(text), public._can(public.accounts, text) from public, anon, authenticated;

-- ---------- login ----------
create or replace function public.auth_login(p_username text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; t text;
begin
  select * into a from public.accounts where username = lower(trim(p_username));
  if not found then perform pg_sleep(0.6); return jsonb_build_object('error', 'invalid_credentials'); end if;
  if a.locked_until is not null and a.locked_until > now() then return jsonb_build_object('error', 'locked'); end if;
  if a.pass_hash <> crypt(p_password, a.pass_hash) then
    update public.accounts set failed = case when failed + 1 >= 10 then 0 else failed + 1 end,
           locked_until = case when failed + 1 >= 10 then now() + interval '10 minutes' else locked_until end
     where username = a.username;
    perform pg_sleep(0.6);
    return jsonb_build_object('error', 'invalid_credentials');
  end if;
  update public.accounts set failed = 0, locked_until = null where username = a.username;
  delete from public.sessions where expires < now();
  t := encode(gen_random_bytes(32), 'hex');
  insert into public.sessions(token, username, expires) values (t, a.username, now() + interval '30 days');
  return jsonb_build_object('token', t, 'username', a.username, 'is_admin', a.is_admin, 'spaces', to_jsonb(a.spaces));
end $$;

create or replace function public.auth_me(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  begin a := public._sess(p_token); exception when others then return null; end;
  return jsonb_build_object('username', a.username, 'is_admin', a.is_admin, 'spaces', to_jsonb(a.spaces));
end $$;

create or replace function public.auth_logout(p_token text) returns void
language sql security definer set search_path = public as $$ delete from public.sessions where token = p_token $$;

create or replace function public.auth_change_password(p_token text, p_old text, p_new text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if length(coalesce(p_new, '')) < 8 then raise exception 'weak_password'; end if;
  if a.pass_hash <> crypt(p_old, a.pass_hash) then raise exception 'wrong_password'; end if;
  update public.accounts set pass_hash = crypt(p_new, gen_salt('bf')) where username = a.username;
  delete from public.sessions where username = a.username and token <> p_token;
  return true;
end $$;

-- ---------- account management (admin only) ----------
create or replace function public.acct_list(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._admin(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('username', username, 'is_admin', is_admin, 'spaces', to_jsonb(spaces), 'created_at', created_at) order by username) from public.accounts), '[]'::jsonb);
end $$;

create or replace function public.acct_save(p_token text, p_username text, p_password text, p_spaces text[], p_is_admin boolean, p_is_new boolean) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare me public.accounts; u text := lower(trim(p_username)); s text;
begin
  me := public._admin(p_token);
  if u !~ '^[a-z0-9_.-]{3,30}$' then raise exception 'bad_username'; end if;
  foreach s in array coalesce(p_spaces, '{}') loop
    if s !~ '^[a-z0-9_-]{1,30}$' then raise exception 'bad_space'; end if;
  end loop;
  if p_is_new then
    if length(coalesce(p_password, '')) < 8 then raise exception 'weak_password'; end if;
    if exists (select 1 from public.accounts where username = u) then raise exception 'exists'; end if;
    insert into public.accounts(username, pass_hash, is_admin, spaces)
    values (u, crypt(p_password, gen_salt('bf')), coalesce(p_is_admin, false), coalesce(p_spaces, '{}'));
  else
    if not exists (select 1 from public.accounts where username = u) then raise exception 'not_found'; end if;
    if not coalesce(p_is_admin, false) and not exists (select 1 from public.accounts where is_admin and username <> u) then raise exception 'last_admin'; end if;
    update public.accounts set is_admin = coalesce(p_is_admin, false), spaces = coalesce(p_spaces, '{}') where username = u;
    if coalesce(p_password, '') <> '' then
      if length(p_password) < 8 then raise exception 'weak_password'; end if;
      update public.accounts set pass_hash = crypt(p_password, gen_salt('bf')), failed = 0, locked_until = null where username = u;
      delete from public.sessions where username = u;
    end if;
  end if;
  return true;
end $$;

create or replace function public.acct_delete(p_token text, p_username text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare me public.accounts; u text := lower(trim(p_username));
begin
  me := public._admin(p_token);
  if me.username = u then raise exception 'cannot_delete_self'; end if;
  delete from public.accounts where username = u;
  return true;
end $$;

-- ---------- exam history (per space; students see their own, admins see everyone) ----------
create or replace function public.att_list(p_token text, p_space text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('id', id, 'exam_id', exam_id, 'ts', ts, 'name', name, 'username', username, 'score', score, 'parts', parts, 'by_topic', by_topic, 'timed', timed, 'used', used, 'test_id', test_id) x
      from public.attempts where space = p_space and (a.is_admin or username = a.username) order by ts desc limit 1000) q), '[]'::jsonb);
end $$;

create or replace function public.att_get(p_token text, p_space text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; r jsonb;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  select to_jsonb(t) into r from public.attempts t where t.space = p_space and t.id = p_id and (a.is_admin or t.username = a.username);
  return r;
end $$;

create or replace function public.att_add(p_token text, p_rows jsonb) returns integer
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; e jsonb; n int := 0;
begin
  a := public._sess(p_token);
  for e in select * from jsonb_array_elements(p_rows) loop
    if not public._can(a, e->>'space') then raise exception 'forbidden'; end if;
    insert into public.attempts(id, space, exam_id, ts, name, name_key, username, score, parts, by_topic, answers, qs, timed, used, test_id)
    values (e->>'id', e->>'space', e->>'exam_id', (e->>'ts')::bigint, a.username, a.username, a.username, (e->>'score')::numeric,
            e->'parts', e->'by_topic', e->'answers', case when jsonb_typeof(e->'qs') = 'array' then e->'qs' else null end,
            coalesce((e->>'timed')::boolean, true), coalesce((e->>'used')::numeric, 0), coalesce(left(e->>'test_id', 40), ''))
    on conflict (id) do nothing;
    delete from public.runs where space = e->>'space' and exam_id = e->>'exam_id' and username = a.username and test_id = coalesce(left(e->>'test_id', 40), '');
    n := n + 1;
  end loop;
  return n;
end $$;

-- Shared test: any signed-in user with access to the space can load the exam id + question list of an attempt
-- (never the answers, name or score), so a student can take exactly the same questions.
create or replace function public.att_qs(p_token text, p_space text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; r jsonb;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  select jsonb_build_object('exam_id', exam_id, 'qs', qs) into r from public.attempts where space = p_space and (id = p_id or test_id = p_id) and qs is not null order by ts limit 1;
  return r;
end $$;

-- In-progress tracking: a student who started a test and has not submitted yet
create or replace function public.run_start(p_token text, p_space text, p_exam text, p_test text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  insert into public.runs(space, exam_id, test_id, username, started_at)
  values (p_space, left(p_exam, 40), coalesce(left(p_test, 40), ''), a.username, (extract(epoch from now()) * 1000)::bigint)
  on conflict (space, exam_id, test_id, username) do update set started_at = excluded.started_at;
  return true;
end $$;

create or replace function public.run_list(p_token text, p_space text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not a.is_admin then raise exception 'forbidden'; end if;
  delete from public.runs where started_at < (extract(epoch from now()) * 1000)::bigint - 6 * 3600 * 1000;
  return coalesce((select jsonb_agg(jsonb_build_object('exam_id', exam_id, 'test_id', test_id, 'username', username, 'started_at', started_at))
    from public.runs where space = p_space), '[]'::jsonb);
end $$;

create or replace function public.att_seen(p_token text, p_space text, p_exam text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(distinct q->>'text') from (
    select qs from public.attempts where space = p_space and exam_id = p_exam and username = a.username and qs is not null order by ts desc limit 30) t,
    lateral jsonb_array_elements(t.qs) q), '[]'::jsonb);
end $$;

grant execute on function
  public.auth_login(text, text), public.auth_me(text), public.auth_logout(text), public.auth_change_password(text, text, text),
  public.acct_list(text), public.acct_save(text, text, text, text[], boolean, boolean), public.acct_delete(text, text),
  public.att_list(text, text), public.att_get(text, text, text), public.att_add(text, jsonb), public.att_seen(text, text, text), public.att_qs(text, text, text), public.run_start(text, text, text, text), public.run_list(text, text)
  to anon;
