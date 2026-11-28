-- Apply after schema.sql. Public artwork/audio, uploads restricted to admins.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('archive-media', 'archive-media', true, 20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Registered admins can upload archive media" on storage.objects;
create policy "Registered admins can upload archive media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'archive-media'
    and exists (select 1 from public.admins where user_id = (select auth.uid())));

-- Replacements use new URLs. No overwrite/delete access: published posts and
-- JSON backups may still reference an older file after it is unlinked in a draft.
commit;
