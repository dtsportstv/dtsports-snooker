-- DT Sports Snooker — initial schema
-- Run in the Supabase SQL Editor (or via supabase db push)

create extension if not exists "pgcrypto";

-- ─── Tournaments ───────────────────────────────────────────────────────
create table if not exists tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  venue text,
  start_date date,
  end_date date,
  status text not null default 'setup'
    check (status in ('setup','group_stage','knockout','completed','archived')),
  -- match formats (best-of)
  group_best_of int not null default 3,
  l16_best_of int not null default 3,
  qf_best_of int not null default 5,
  sf_best_of int not null default 7,
  final_best_of int not null default 9,
  created_at timestamptz not null default now()
);

-- ─── Players (global pool) ─────────────────────────────────────────────
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  avatar_url text,
  country text,
  created_at timestamptz not null default now()
);

-- ─── Tournament entries ────────────────────────────────────────────────
create table if not exists tournament_players (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  group_label text,
  seed int,
  unique (tournament_id, player_id)
);
create index if not exists idx_tp_tournament on tournament_players (tournament_id);

-- ─── Tables (physical snooker tables) ──────────────────────────────────
create table if not exists tables (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  label text not null,
  pin text not null,
  youtube_url text,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_tables_tournament on tables (tournament_id);

-- ─── Matches ───────────────────────────────────────────────────────────
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  stage text not null
    check (stage in ('group','l16','qf','sf','final')),
  group_label text,
  bracket_slot int,
  player1_id uuid references players(id),
  player2_id uuid references players(id),
  best_of int not null,
  table_id uuid references tables(id) on delete set null,
  queue_position int,
  scheduled_at timestamptz,
  status text not null default 'pending'
    check (status in ('pending','live','completed','forfeit')),
  winner_id uuid references players(id),
  frames_p1 int not null default 0,
  frames_p2 int not null default 0,
  high_break int not null default 0,
  high_break_player_id uuid references players(id),
  started_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_matches_tournament on matches (tournament_id);
create index if not exists idx_matches_table on matches (table_id) where table_id is not null;
create index if not exists idx_matches_status on matches (status);

-- ─── Frames ────────────────────────────────────────────────────────────
create table if not exists frames (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  frame_number int not null,
  score_p1 int not null default 0,
  score_p2 int not null default 0,
  winner_id uuid references players(id),
  high_break int not null default 0,
  high_break_player_id uuid references players(id),
  status text not null default 'live'
    check (status in ('live','completed')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (match_id, frame_number)
);
create index if not exists idx_frames_match on frames (match_id);

-- ─── Events (pots / fouls / etc.) ──────────────────────────────────────
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  frame_id uuid not null references frames(id) on delete cascade,
  player_id uuid references players(id),
  kind text not null
    check (kind in ('pot','foul','end_break','frame_won','undo','note')),
  ball_value int,          -- 1..7 for a pot
  foul_value int,          -- 4..7 for a foul
  break_total int,
  score_p1 int,
  score_p2 int,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists idx_events_frame on events (frame_id);
create index if not exists idx_events_match on events (match_id);

-- ─── Admin allowlist ───────────────────────────────────────────────────
create table if not exists admin_emails (
  email text primary key
);

-- ─── Row Level Security ────────────────────────────────────────────────
-- Public read on live data; writes require service-role or authenticated admin.
alter table tournaments enable row level security;
alter table players enable row level security;
alter table tournament_players enable row level security;
alter table tables enable row level security;
alter table matches enable row level security;
alter table frames enable row level security;
alter table events enable row level security;
alter table admin_emails enable row level security;

-- Public read policies
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'public read tournaments') then
    create policy "public read tournaments" on tournaments for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read players') then
    create policy "public read players" on players for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read tournament_players') then
    create policy "public read tournament_players" on tournament_players for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read tables') then
    create policy "public read tables" on tables for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read matches') then
    create policy "public read matches" on matches for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read frames') then
    create policy "public read frames" on frames for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'public read events') then
    create policy "public read events" on events for select using (true);
  end if;
end$$;

-- Note: writes happen via server-side route handlers using the service role
-- key (admin actions) or the PIN-validated route handlers (table scoring).
-- We therefore do not grant write policies to anonymous / authenticated
-- roles. The Postgres connection from server actions will be a service-role
-- connection that bypasses RLS.

-- ─── Realtime publication ──────────────────────────────────────────────
-- Replication must include the tables we want clients to subscribe to.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'matches'
  ) then
    execute 'alter publication supabase_realtime add table matches';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'frames'
  ) then
    execute 'alter publication supabase_realtime add table frames';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'events'
  ) then
    execute 'alter publication supabase_realtime add table events';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'tables'
  ) then
    execute 'alter publication supabase_realtime add table tables';
  end if;
end$$;
