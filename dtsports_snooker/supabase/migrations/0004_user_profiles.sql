-- DT Sports Snooker — signed-in user profile
-- Run AFTER 0001_init.sql. Idempotent.
--
-- One row per Supabase auth user, holding the extra fields we want beyond
-- email + password. NOT linked to the `players` table — this is the
-- organizer's / admin's own account profile, not a player record.

create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  country text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table user_profiles enable row level security;

-- A user can only see and modify their own profile row.
do $$
begin
  if not exists (
    select 1 from pg_policies where policyname = 'users read own profile'
  ) then
    create policy "users read own profile"
      on user_profiles for select
      using (auth.uid() = id);
  end if;
  if not exists (
    select 1 from pg_policies where policyname = 'users insert own profile'
  ) then
    create policy "users insert own profile"
      on user_profiles for insert
      with check (auth.uid() = id);
  end if;
  if not exists (
    select 1 from pg_policies where policyname = 'users update own profile'
  ) then
    create policy "users update own profile"
      on user_profiles for update
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;
end$$;
