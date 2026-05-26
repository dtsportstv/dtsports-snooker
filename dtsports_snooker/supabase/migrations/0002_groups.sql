-- DT Sports Snooker — groups table
-- Run AFTER 0001_init.sql. Idempotent.
--
-- A `group` is just (tournament_id, label) — an explicit declaration that
-- this letter exists in the tournament, even before any player joins it.
-- The canonical player→group assignment stays on
-- `tournament_players.group_label`; this table only declares which groups
-- exist so the UI can let admins create empty groups.

create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  label text not null,
  created_at timestamptz not null default now(),
  unique (tournament_id, label)
);
create index if not exists idx_groups_tournament on groups (tournament_id);

-- Backfill from existing tournament_players.group_label assignments so
-- previously-seeded tournaments keep their groups visible.
insert into groups (tournament_id, label)
select distinct tournament_id, group_label
  from tournament_players
 where group_label is not null
    on conflict (tournament_id, label) do nothing;

-- RLS + public read (writes via service role).
alter table groups enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where policyname = 'public read groups'
  ) then
    create policy "public read groups" on groups for select using (true);
  end if;
end$$;

-- Realtime publication.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'groups'
  ) then
    execute 'alter publication supabase_realtime add table groups';
  end if;
end$$;
