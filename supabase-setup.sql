-- Run once in Supabase → SQL Editor. Shared, public exam history.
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
-- existing installs: add the space column (old rows become the ITMC space)
alter table public.attempts add column if not exists space text not null default 'itmc';
create index if not exists attempts_space_idx on public.attempts (space, ts desc);
create index if not exists attempts_ts_idx on public.attempts (ts desc);
create index if not exists attempts_seen_idx on public.attempts (exam_id, name_key, ts desc);

alter table public.attempts enable row level security;
-- anyone with the site can read all history and add new results; nobody can edit or delete from the browser
drop policy if exists "public read"   on public.attempts;
drop policy if exists "public insert" on public.attempts;
create policy "public read"   on public.attempts for select to anon using (true);
create policy "public insert" on public.attempts for insert to anon with check (true);
