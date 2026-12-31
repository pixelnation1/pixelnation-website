create table public.tcg_orders (
 reference uuid primary key, lines jsonb not null, state text not null default 'creating' check(state in ('creating','pending','paid','ready','collected','expired','review','refunded')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 order_id text unique, link_id text unique, payment_id text unique, total integer, tax integer, checkout_url text
);
alter table public.tcg_orders enable row level security;
revoke all on public.tcg_orders from public,anon,authenticated;
grant select,insert,update on public.tcg_orders to service_role;
create index tcg_open on public.tcg_orders(state,created_at);
create function public.tcg_reserve(ref uuid, basket jsonb) returns boolean language plpgsql set search_path='' as $$
declare r jsonb; held bigint;
begin
 perform pg_advisory_xact_lock(178512901);
 if jsonb_array_length(basket) not between 1 and 20 then return false; end if;
 if exists(select 1 from public.tcg_orders where reference=ref) then return false; end if;
 if (select count(distinct value->>'id') from jsonb_array_elements(basket))<>jsonb_array_length(basket) then return false; end if;
 for r in select value from jsonb_array_elements(basket) loop
  if not exists(select 1 from public.tcg_links l join public.tcg_store s using(slug)
    where l.enabled and s.published and s.kind in ('sealed','accessories','singles') and l.variation_id=r->>'id'
    and l.slug=r->>'slug' and l.variant=(r->>'variant')::int and l.buffer=(r->>'buffer')::int and l.label=r->>'label') then return false; end if;
  select coalesce(sum((a->>'qty')::int),0) into held from public.tcg_orders o cross join lateral jsonb_array_elements(o.lines) a
    where o.state in ('creating','pending','review') and a->>'id'=r->>'id';
  if (r->>'qty')::int not between 1 and 99 or (r->>'qty')::int+held>(r->>'units')::int then return false; end if;
 end loop;
 insert into public.tcg_orders(reference,lines) values(ref,basket);
 return true;
end $$;
revoke all on function public.tcg_reserve(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.tcg_reserve(uuid,jsonb) to service_role;
