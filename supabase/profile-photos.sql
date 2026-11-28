-- Run after schema.sql, including on existing installations.
-- Photos are public; only registered content admins may upload them.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Registered admins can upload profile photos" on storage.objects;
create policy "Registered admins can upload profile photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'profile-photos'
    and exists (select 1 from public.admins where user_id = (select auth.uid()))
  );

-- Replacement uses a new immutable URL. Do not delete old objects when removing
-- a photo from a draft: published profiles and exported backups may still use it.
commit;
