-- Nonbinding inquiries only. No links into checkout or production.
create table public.inventor_inquiries (
 id uuid primary key default gen_random_uuid(),
 request_key uuid not null unique,
 owner_id uuid references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '30 days'),
 customer text not null check(length(customer) between 2 and 70),
 email text not null check(length(email)<=254),
 kind text not null, purpose text not null, qty integer not null check(qty between 1 and 500),
 nda boolean not null, path text not null,
 disclosure text not null, window_ct text, floor_cents integer,
 stage text not null default 'Received' check(stage in ('Received','Reviewing','Confirmed','Contact shop','Closed')),
 model text check(model is null or (not nda and owner_id is not null and length(model)<=700000)),
 notified boolean not null default false, hold boolean not null default false,
 updated_at timestamptz not null default now(), reviewed_by uuid,
 check(stage<>'Confirmed' or window_ct is not null)
);
alter table public.inventor_inquiries enable row level security;
revoke all on public.inventor_inquiries from public, anon, authenticated;
grant select, insert, update, delete on public.inventor_inquiries to service_role;
create unique index inventor_confirmed_slot on public.inventor_inquiries(window_ct) where stage='Confirmed';
create index inventor_owner_recent on public.inventor_inquiries(owner_id,created_at desc);
create index inventor_expiry on public.inventor_inquiries(expires_at);
create extension if not exists pg_cron;
select cron.schedule('inventor-expire-inquiries','17 8 * * *',$$delete from public.inventor_inquiries where expires_at < now() and not hold$$);
