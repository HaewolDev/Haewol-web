-- Run with a database owner role after registering at least one Auth user in admins.
-- Uses the real membership policy; all content changes are rolled back.
begin;
do $verify$
begin
  if not exists (select 1 from public.admins) then
    raise exception 'Register an administrator before running this check';
  end if;
end;
$verify$;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.admins order by created_at limit 1),
  'role', 'authenticated'
)::text, true);
set local role authenticated;
do $verify$
declare current_revision bigint;
begin
  if (select count(*) from public.admins) <> 1 then
    raise exception 'Administrator must be able to read their own membership';
  end if;
  insert into public.site_content(id, content) values ('main', '{"version":1}')
  on conflict (id) do update set revision=site_content.revision+1;
  select revision into strict current_revision from public.site_content where id='main';
  update public.site_content set revision=current_revision+1 where id='main';
  if (select revision from public.site_content where id='main') <> current_revision+1 then
    raise exception 'Administrator save failed';
  end if;
  begin
    update public.site_content set revision=revision where id='main';
    raise exception 'Stale revision unexpectedly accepted';
  exception when raise_exception then
    if sqlerrm <> 'Revision conflict: reload before saving' then raise; end if;
  end;
end;
$verify$;
reset role;
rollback;
select 'PASS: administrator membership, content write, and stale-revision rejection; all changes rolled back' as verification;
