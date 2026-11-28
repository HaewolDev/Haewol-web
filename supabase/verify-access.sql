-- Run with a database owner role against the configured project.
-- All content fixtures and changes are rolled back, including on a failed assertion.
begin;
insert into public.site_content(id, content) values ('main', '{"version":1}') on conflict (id) do nothing;
set local role anon;
do $verify$
begin
 if (select count(*) from public.site_content where id='main') <> 1 then raise exception 'Anonymous read failed'; end if;
 begin
  update public.site_content set revision=revision+1 where id='main';
  raise exception 'Anonymous update unexpectedly allowed';
 exception when insufficient_privilege then null; end;
 begin
  perform * from public.admins;
  raise exception 'Anonymous admin listing unexpectedly allowed';
 exception when insufficient_privilege then null; end;
end;
$verify$;
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}', true);
set local role authenticated;
do $verify$
declare affected integer;
begin
 if (select count(*) from public.admins) <> 0 then raise exception 'Admin memberships leaked'; end if;
 update public.site_content set revision=revision+1 where id='main';
 get diagnostics affected = row_count;
 if affected <> 0 then raise exception 'Non-admin update unexpectedly allowed'; end if;
 begin
  insert into public.site_content(id,content) values ('main','{"version":1}');
  raise exception 'Non-admin insert unexpectedly allowed';
 exception when insufficient_privilege then null; end;
 begin
  insert into public.admins(user_id) values ('00000000-0000-0000-0000-000000000000');
  raise exception 'Self-promotion unexpectedly allowed';
 exception when insufficient_privilege then null; end;
 begin
  delete from public.site_content where id='main';
  raise exception 'Non-admin delete unexpectedly allowed';
 exception when insufficient_privilege then null; end;
end;
$verify$;
reset role;
rollback;
select 'PASS: anonymous read; anonymous write blocked; admin directory private; non-admin write blocked; self-promotion blocked; all fixtures rolled back' as verification;
