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

create or replace function public.att_seen_gens(p_token text, p_space text, p_exam text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_object_agg(g, n) from (
    select q->>'gen' g, count(*) n from (
      select qs from public.attempts where space = p_space and exam_id = p_exam and username = a.username and qs is not null order by ts desc limit 30) t,
      lateral jsonb_array_elements(t.qs) q group by 1) x where g is not null and g <> 'paper'), '{}'::jsonb);
end $$;
grant execute on function public.att_seen_gens(text, text, text) to anon;

grant execute on function
  public.auth_login(text, text), public.auth_me(text), public.auth_logout(text), public.auth_change_password(text, text, text),
  public.acct_list(text), public.acct_save(text, text, text, text[], boolean, boolean), public.acct_delete(text, text),
  public.att_list(text, text), public.att_get(text, text, text), public.att_add(text, jsonb), public.att_seen(text, text, text), public.att_qs(text, text, text), public.run_start(text, text, text, text), public.run_list(text, text)
  to anon;


-- =====================================================================
-- Chess space: admin-uploaded videos + private per-user notes
-- Run this block after the rest of the file (safe to re-run).
-- =====================================================================
create table if not exists public.videos (
  id         text primary key,
  space      text not null,
  title      text not null check (char_length(title) <= 120),
  descr      text not null default '' check (char_length(descr) <= 1000),
  kind       text not null default 'file' check (kind in ('file', 'link')),
  path       text not null default '',
  url        text not null default '' check (char_length(url) <= 500),
  size       bigint not null default 0,
  created_by text not null,
  created_at bigint not null
);
create table if not exists public.video_notes (
  id         text primary key,
  space      text not null,
  video_id   text not null,
  username   text not null,
  t          numeric,
  body       text not null check (char_length(body) <= 2000),
  created_at bigint not null,
  updated_at bigint not null
);
create table if not exists public.upload_tickets (path text primary key, expires bigint not null);
create index if not exists video_notes_idx on public.video_notes (space, video_id, username);
alter table public.videos enable row level security;
alter table public.video_notes enable row level security;
alter table public.upload_tickets enable row level security;
revoke all on public.videos, public.video_notes, public.upload_tickets from anon, authenticated;

-- Storage bucket for the video files (public read by unguessable path; uploads only with an admin-issued ticket)
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('videos', 'videos', true, array['video/*'])
on conflict (id) do update set public = true, allowed_mime_types = array['video/*'];

create or replace function public.upload_ticket_ok(p_name text) returns boolean
language sql security definer set search_path = public as $$
  select exists (select 1 from public.upload_tickets where path = p_name and expires > (extract(epoch from now()) * 1000)::bigint);
$$;
grant execute on function public.upload_ticket_ok(text) to anon;

drop policy if exists "videos ticket upload" on storage.objects;
create policy "videos ticket upload" on storage.objects for insert to anon
  with check (bucket_id = 'videos' and public.upload_ticket_ok(name));

create or replace function public.vid_ticket(p_token text, p_space text, p_ext text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; p text; e text := lower(regexp_replace(coalesce(p_ext, 'mp4'), '[^a-zA-Z0-9]', '', 'g'));
begin
  a := public._sess(p_token);
  if not a.is_admin or not public._can(a, p_space) then raise exception 'forbidden'; end if;
  if e = '' or length(e) > 5 then e := 'mp4'; end if;
  p := p_space || '/' || gen_random_uuid()::text || '.' || e;
  delete from public.upload_tickets where expires < (extract(epoch from now()) * 1000)::bigint;
  insert into public.upload_tickets(path, expires) values (p, (extract(epoch from now()) * 1000)::bigint + 3 * 3600 * 1000);
  return p;
end $$;

create or replace function public.vid_add(p_token text, p_space text, p_title text, p_desc text, p_kind text, p_path text, p_url text, p_size bigint) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; i text;
begin
  a := public._sess(p_token);
  if not a.is_admin or not public._can(a, p_space) then raise exception 'forbidden'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'title required'; end if;
  if p_kind = 'file' then
    if not exists (select 1 from storage.objects where bucket_id = 'videos' and name = p_path) then raise exception 'file not uploaded'; end if;
  elsif p_kind = 'link' then
    if p_url !~ '^https://' then raise exception 'link must start with https://'; end if;
  else raise exception 'bad kind'; end if;
  i := 'v' || (extract(epoch from clock_timestamp()) * 1000)::bigint::text || substr(md5(random()::text), 1, 4);
  insert into public.videos(id, space, title, descr, kind, path, url, size, created_by, created_at)
  values (i, p_space, left(trim(p_title), 120), left(coalesce(p_desc, ''), 1000), p_kind, case when p_kind = 'file' then p_path else '' end,
          case when p_kind = 'link' then p_url else '' end, coalesce(p_size, 0), a.username, (extract(epoch from now()) * 1000)::bigint);
  return i;
end $$;

create or replace function public.vid_list(p_token text, p_space text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'descr', descr, 'kind', kind, 'path', path, 'url', url, 'size', size, 'created_at', created_at) order by created_at desc)
    from public.videos where space = p_space), '[]'::jsonb);
end $$;

create or replace function public.vid_delete(p_token text, p_space text, p_id text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not a.is_admin or not public._can(a, p_space) then raise exception 'forbidden'; end if;
  delete from public.video_notes where space = p_space and video_id = p_id;
  delete from public.videos where space = p_space and id = p_id;
  return true;
end $$;

-- own notes; an admin may read another user's notes (p_user = username) or everyone's ('*')
create or replace function public.note_list(p_token text, p_space text, p_video text, p_user text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; u text;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  u := case when a.is_admin and p_user is not null and p_user <> '' then p_user else a.username end;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'username', username, 't', t, 'body', body, 'created_at', created_at, 'updated_at', updated_at) order by t nulls last, created_at)
    from public.video_notes where space = p_space and video_id = p_video and (u = '*' or username = u)), '[]'::jsonb);
end $$;

create or replace function public.note_save(p_token text, p_space text, p_video text, p_id text, p_t numeric, p_body text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; i text := nullif(p_id, ''); now_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'empty note'; end if;
  if not exists (select 1 from public.videos where space = p_space and id = p_video) then raise exception 'video not found'; end if;
  if i is null then
    i := 'n' || now_ms::text || substr(md5(random()::text), 1, 4);
    insert into public.video_notes(id, space, video_id, username, t, body, created_at, updated_at) values (i, p_space, p_video, a.username, p_t, left(p_body, 2000), now_ms, now_ms);
  else
    update public.video_notes set body = left(p_body, 2000), t = p_t, updated_at = now_ms where id = i and space = p_space and username = a.username;
    if not found then raise exception 'note not found'; end if;
  end if;
  return jsonb_build_object('id', i);
end $$;

create or replace function public.note_delete(p_token text, p_space text, p_id text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  delete from public.video_notes where id = p_id and space = p_space and username = a.username;
  return true;
end $$;

grant execute on function
  public.vid_ticket(text, text, text), public.vid_add(text, text, text, text, text, text, text, bigint), public.vid_list(text, text), public.vid_delete(text, text, text),
  public.note_list(text, text, text, text), public.note_save(text, text, text, text, numeric, text), public.note_delete(text, text, text)
  to anon;
notify pgrst, 'reload schema';


-- =====================================================================
-- Chess "Lessons" upgrade: a lesson = name + description + (optional) video + images + files
-- Run after the Chess block above (safe to re-run).
-- =====================================================================
alter table public.videos add column if not exists attach jsonb not null default '[]'::jsonb;
alter table public.videos drop constraint if exists videos_kind_check;
alter table public.videos add constraint videos_kind_check check (kind in ('file', 'link', 'none'));
update storage.buckets set allowed_mime_types = null where id = 'videos';

create or replace function public.lesson_save(p_token text, p_space text, p_id text, p_title text, p_desc text, p_kind text, p_path text, p_url text, p_size bigint, p_attach jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts; i text := nullif(p_id, ''); x jsonb; att jsonb := coalesce(p_attach, '[]'::jsonb);
begin
  a := public._sess(p_token);
  if not a.is_admin or not public._can(a, p_space) then raise exception 'forbidden'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'title required'; end if;
  if jsonb_typeof(att) <> 'array' or jsonb_array_length(att) > 40 then raise exception 'bad attachments'; end if;
  if p_kind = 'file' then
    if not exists (select 1 from storage.objects where bucket_id = 'videos' and name = p_path) then raise exception 'video file not uploaded'; end if;
  elsif p_kind = 'link' then
    if p_url !~ '^https://' then raise exception 'link must start with https://'; end if;
  elsif p_kind <> 'none' then raise exception 'bad kind'; end if;
  for x in select * from jsonb_array_elements(att) loop
    if (x->>'k') not in ('image', 'file') or not exists (select 1 from storage.objects where bucket_id = 'videos' and name = x->>'path') then raise exception 'attachment not uploaded'; end if;
  end loop;
  if i is null then
    i := 'v' || (extract(epoch from clock_timestamp()) * 1000)::bigint::text || substr(md5(random()::text), 1, 4);
    insert into public.videos(id, space, title, descr, kind, path, url, size, created_by, created_at, attach)
    values (i, p_space, left(trim(p_title), 120), left(coalesce(p_desc, ''), 1000), p_kind, case when p_kind = 'file' then p_path else '' end,
            case when p_kind = 'link' then p_url else '' end, case when p_kind = 'file' then coalesce(p_size, 0) else 0 end, a.username, (extract(epoch from now()) * 1000)::bigint, att);
  else
    update public.videos set title = left(trim(p_title), 120), descr = left(coalesce(p_desc, ''), 1000), kind = p_kind,
      path = case when p_kind = 'file' then p_path else '' end, url = case when p_kind = 'link' then p_url else '' end,
      size = case when p_kind = 'file' then coalesce(p_size, 0) else 0 end, attach = att
     where id = i and space = p_space;
    if not found then raise exception 'lesson not found'; end if;
  end if;
  return i;
end $$;

create or replace function public.vid_list(p_token text, p_space text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a public.accounts;
begin
  a := public._sess(p_token);
  if not public._can(a, p_space) then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'descr', descr, 'kind', kind, 'path', path, 'url', url, 'size', size, 'attach', attach, 'created_at', created_at) order by created_at desc)
    from public.videos where space = p_space), '[]'::jsonb);
end $$;

grant execute on function public.lesson_save(text, text, text, text, text, text, text, text, bigint, jsonb) to anon;
notify pgrst, 'reload schema';
