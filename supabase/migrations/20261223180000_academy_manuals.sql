-- Server-only mapping. Payment entitlement is checked against Square on each download.
create table public.academy_manual_orders (
  id uuid primary key default gen_random_uuid(),
  buyer uuid not null references auth.users(id),
  sku text not null,
  environment text not null check (environment in ('sandbox','production')),
  cents integer not null check (cents > 0),
  location text not null,
  order_id text unique,
  checkout_url text,
  created_at timestamptz not null default now(),
  unique (buyer,sku,environment),
  check ((order_id is null) = (checkout_url is null))
);
alter table public.academy_manual_orders enable row level security;
revoke all on public.academy_manual_orders from public, anon, authenticated;
grant select, insert, update on public.academy_manual_orders to service_role;
