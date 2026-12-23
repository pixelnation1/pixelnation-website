begin;
create table public.wholesale_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.wholesale_admins enable row level security;
revoke all on public.wholesale_admins from public,anon,authenticated;
grant select on public.wholesale_admins to service_role;
commit;
