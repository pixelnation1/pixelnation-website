-- Media Phase 1B: owner-scoped membership; server-only data access.
create table public.pn_media_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.pn_media_admins enable row level security;
revoke all on public.pn_media_admins from public, anon, authenticated;
grant select on public.pn_media_admins to authenticated;
grant all on public.pn_media_admins to service_role;
create policy pn_media_admins_read_own on public.pn_media_admins for select to authenticated using (user_id=(select auth.uid()));
-- The existing verified publishing owner is the only initial member. Do not grant broad community staff access.
insert into public.pn_media_admins(user_id)
select user_id from public.blog_admins where (select count(*) from public.blog_admins)=1;

create table public.pn_media_workspace (
 id smallint primary key check(id=1),
 revision integer not null default 1 check(revision>0),
 items jsonb not null default '[]'::jsonb check(jsonb_typeof(items)='array' and jsonb_array_length(items)<=1000),
 buffer_snapshot jsonb not null default '{}'::jsonb check(jsonb_typeof(buffer_snapshot)='object'),
 repair_snapshot jsonb not null default '{}'::jsonb check(jsonb_typeof(repair_snapshot)='object'),
 updated_at timestamptz not null default now()
);
alter table public.pn_media_workspace enable row level security;
revoke all on public.pn_media_workspace from public, anon, authenticated;
grant select,insert,update on public.pn_media_workspace to service_role;
insert into public.pn_media_workspace(id) values(1);
