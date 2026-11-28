-- Database-owner check of Storage RLS. All metadata fixtures are rolled back;
-- this does not upload files or change existing content.
begin;
set local role anon;
do $verify$
begin
  begin
    insert into storage.objects (bucket_id, name) values ('profile-photos', 'verify-anonymous.png');
    raise exception 'Anonymous upload unexpectedly allowed';
  exception when insufficient_privilege then null; end;
end;
$verify$;
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}', true);
set local role authenticated;
do $verify$
begin
  begin
    insert into storage.objects (bucket_id, name) values ('profile-photos', 'verify-non-admin.png');
    raise exception 'Non-admin upload unexpectedly allowed';
  exception when insufficient_privilege then null; end;
end;
$verify$;
reset role;
do $verify$
begin
  if not exists (select 1 from public.admins) then raise exception 'Register an admin first'; end if;
end;
$verify$;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.admins order by created_at limit 1),
  'role', 'authenticated'
)::text, true);
set local role authenticated;
insert into storage.objects (bucket_id, name) values ('profile-photos', 'verify-admin-' || gen_random_uuid() || '.png');
reset role;
rollback;
select 'PASS: anonymous and non-admin uploads blocked; registered admin upload allowed; fixtures rolled back' as verification;
