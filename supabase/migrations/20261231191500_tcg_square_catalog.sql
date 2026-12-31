create table public.tcg_sync(
 id int primary key check(id=1), state text not null, updated_at timestamptz default now(), report jsonb not null default '{}'
);
alter table public.tcg_sync enable row level security;
revoke all on public.tcg_sync from public, anon, authenticated;
grant select,update on public.tcg_sync to service_role;
insert into public.tcg_sync(id,state) values(1,'requested');
create table public.tcg_links(
 slug text references public.tcg_store(slug) on delete cascade, variant int check(variant>=0), variation_id text unique not null,
 label text not null, buffer int not null default 0 check(buffer>=0), enabled boolean not null default false,
 primary key(slug,variant)
);
alter table public.tcg_links enable row level security;
revoke all on public.tcg_links from public,anon,authenticated;
grant select,insert,update,delete on public.tcg_links to service_role;
