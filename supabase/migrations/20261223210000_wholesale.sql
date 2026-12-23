begin;
create table public.wholesale_shops (
  owner_id uuid primary key references auth.users(id) on delete restrict,
  shop text not null,
  location text not null,
  contact text not null,
  email text not null,
  phone text not null,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.wholesale_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.wholesale_shops(owner_id),
  reference text not null,
  model text not null,
  symptoms text not null,
  stage text not null default 'Submitted' check (stage in
    ('Submitted','Received','Diagnosing','Quoted','Approved','Declined','Repairing','Ready','Unrepairable','Returned')),
  cents integer check (cents between 1 and 9999999),
  note text,
  synced boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (stage not in ('Quoted','Approved','Declined','Repairing','Ready') or cents is not null)
);
create unique index wholesale_reference on public.wholesale_jobs(owner_id,lower(reference));
create index wholesale_recent on public.wholesale_jobs(updated_at desc);

alter table public.wholesale_shops enable row level security;
alter table public.wholesale_jobs enable row level security;
revoke all on public.wholesale_shops, public.wholesale_jobs from public, anon, authenticated;
grant select, insert, update on public.wholesale_shops, public.wholesale_jobs to service_role;
commit;
