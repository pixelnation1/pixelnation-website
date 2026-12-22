create table public.pn_contact_rate (
  key text primary key check (length(key) = 64),
  hits integer not null check (hits between 1 and 9),
  window_start timestamptz not null
);
create index pn_contact_rate_window_idx on public.pn_contact_rate(window_start);
alter table public.pn_contact_rate enable row level security;
revoke all on public.pn_contact_rate from public, anon, authenticated;
grant select, insert, update, delete on public.pn_contact_rate to service_role;

create table public.pn_contact_review (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null,
  received_at timestamptz not null default now(),
  name text not null check (length(name) <= 120),
  email text not null check (length(email) <= 254),
  phone text not null check (length(phone) <= 30),
  service text not null check (length(service) <= 120),
  message text not null check (length(message) <= 4000),
  client_ip inet,
  user_agent text check (length(user_agent) <= 1024),
  reason text not null check (reason in ('directed_abuse','violent_language','review_sender'))
);
create index pn_contact_review_received_idx on public.pn_contact_review(received_at desc);
alter table public.pn_contact_review enable row level security;
revoke all on public.pn_contact_review from public, anon, authenticated;
grant select, insert on public.pn_contact_review to service_role;

create function public.pn_contact_rate_allow(p_key text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_hits integer;
begin
  if p_key is null or p_key !~ '^[a-f0-9]{64}$' then
    return false;
  end if;
  delete from public.pn_contact_rate where window_start < v_now - interval '1 day';
  insert into public.pn_contact_rate as r (key,hits,window_start)
  values (p_key,1,v_now)
  on conflict (key) do update
    set hits = case when r.window_start <= v_now - interval '10 minutes' then 1 else least(r.hits + 1, 9) end,
        window_start = case when r.window_start <= v_now - interval '10 minutes' then v_now else r.window_start end
  returning hits into v_hits;
  return v_hits <= 8;
end;
$$;
revoke all on function public.pn_contact_rate_allow(text) from public, anon, authenticated;
grant execute on function public.pn_contact_rate_allow(text) to service_role;
