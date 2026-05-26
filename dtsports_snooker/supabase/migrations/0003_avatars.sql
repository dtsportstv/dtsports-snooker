-- DT Sports Snooker — avatar storage
-- Run AFTER 0001_init.sql. Idempotent.
--
-- Creates a PUBLIC bucket called `avatars` for player profile photos.
-- Uploads happen server-side via the service-role key, so we don't expose
-- write access to anon/authenticated roles. Public read is required so
-- player images load from the live site without signed URLs.

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Public-read policy on the objects table for this bucket.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where policyname = 'avatars public read'
      and schemaname = 'storage'
  ) then
    create policy "avatars public read"
      on storage.objects for select
      using (bucket_id = 'avatars');
  end if;
end$$;
