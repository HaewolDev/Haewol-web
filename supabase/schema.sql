-- Run once in the Supabase SQL editor. The SQL editor uses a database owner role.
-- No service_role key belongs in the frontend or in a VITE_ environment variable.

begin;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
create policy "Admins can read their own membership"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- The single public document contains only information intended for visitors.
-- Never store applications, private notes, credentials, or PII here.
create table public.site_content (
  id text primary key check (id = 'main'),
  content jsonb not null check (
    jsonb_typeof(content) = 'object'
    and content @> '{"version": 1}'::jsonb
    and octet_length(content::text) <= 2000000
  ),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;

create policy "Visitors can read public content"
  on public.site_content for select to anon, authenticated using (true);
create policy "Registered admins can create content"
  on public.site_content for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Registered admins can update content"
  on public.site_content for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

create function public.stamp_site_content()
returns trigger language plpgsql set search_path = '' as $$
begin
  if TG_OP = 'INSERT' and NEW.revision <> 1 then
    raise exception 'First content revision must be 1';
  elsif TG_OP = 'UPDATE' and NEW.revision <> OLD.revision + 1 then
    raise exception 'Revision conflict: reload before saving';
  end if;
  NEW.updated_at = now();
  return NEW;
end;
$$;
revoke all on function public.stamp_site_content() from public;
create trigger stamp_site_content before insert or update
  on public.site_content for each row execute function public.stamp_site_content();

commit;

-- AFTER creating an Auth user, register its UUID as an admin via the SQL editor:
-- insert into public.admins (user_id) values ('YOUR_AUTH_USER_UUID');
-- Never grant client-side write access to the admins table.
