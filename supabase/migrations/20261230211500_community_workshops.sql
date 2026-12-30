create table public.workshop_sessions (
 id text primary key, starts timestamptz not null, capacity int not null check(capacity between 1 and 6),
 cents int not null check(cents>0), costs integer not null default 0 check(costs>=0), paused boolean not null default false);
insert into public.workshop_sessions(id,starts,capacity,cents) values
('0114','2027-01-14T13:00:00-06:00',6,4999),
('0121','2027-01-21T13:00:00-06:00',6,3999),
('0211','2027-02-11T13:00:00-06:00',6,4999),
('0225','2027-02-25T12:00:00-06:00',6,5999),
('0304','2027-03-04T13:00:00-06:00',6,4999),
('0325','2027-03-25T12:00:00-05:00',6,7999),
('0415','2027-04-15T13:00:00-05:00',6,3999),
('0429','2027-04-29T11:00:00-05:00',6,14999),
('0513','2027-05-13T12:00:00-05:00',6,9999),
('0527','2027-05-27T12:00:00-05:00',6,7999),
('0617','2027-06-17T11:00:00-05:00',6,9999),
('0624','2027-06-24T13:00:00-05:00',3,6999);
create table public.workshop_bookings (
 id uuid primary key default gen_random_uuid(), workshop text not null references public.workshop_sessions,
 buyer uuid not null, email text not null, student text not null, teen text not null default '',
 cents integer not null, created_at timestamptz default now() not null, expires timestamptz not null,
 state text not null check(state in ('hold','wait','paid','closed','review','refunded')),
 order_id text unique, link_id text unique, checkout_url text, refund integer not null default 0,
 notices jsonb not null default '{}', attendance text not null default 'pending' check(attendance in ('pending','present','absent')),
 completed boolean not null default false, check(not completed or attendance='present'),
 check((workshop='0624')=(teen<>'')));
create unique index workshop_active on public.workshop_bookings(workshop,buyer) where state not in ('closed','refunded');
alter table public.workshop_sessions enable row level security;
alter table public.workshop_bookings enable row level security;
revoke all on public.workshop_sessions,public.workshop_bookings from public,anon,authenticated;
grant select,insert,update on public.workshop_sessions,public.workshop_bookings to service_role;

create function public.workshop_join(w text,person uuid,addr text,attendee text,child text,wait_ok boolean)
returns uuid language plpgsql set search_path='' as $$
declare s public.workshop_sessions; k uuid; full_house boolean;
begin
 select * into strict s from public.workshop_sessions where id=w for update;
 if s.paused or now()>=s.starts then raise exception 'closed'; end if;
 select id into k from public.workshop_bookings where workshop=w and buyer=person and state not in ('closed','refunded');
 if found then return k; end if;
 select count(*)>=s.capacity or coalesce(bool_or(state='wait'),false) into full_house from public.workshop_bookings where workshop=w and state not in ('closed','refunded');
 if full_house and not wait_ok then raise exception 'full'; end if;
 insert into public.workshop_bookings(workshop,buyer,email,student,teen,cents,expires,state)
 values(w,person,addr,attendee,child,s.cents,least(s.starts,now()+interval '30 minutes'),case when full_house then 'wait' else 'hold' end) returning id into k;
 return k;
end $$;
create function public.workshop_promote(w text) returns void language plpgsql set search_path='' as $$
declare s public.workshop_sessions; free int;
begin
 select * into strict s from public.workshop_sessions where id=w for update;
 if s.paused or now()>=s.starts then return; end if;
 select s.capacity-count(*) into free from public.workshop_bookings where workshop=w and state in ('hold','paid','review');
 update public.workshop_bookings set state='hold',expires=least(s.starts,now()+interval '24 hours'), notices=notices||'{"offer":"due"}'
 where id in (select id from public.workshop_bookings where workshop=w and state='wait' order by created_at,id limit greatest(0,free) for update);
end $$;
revoke execute on function public.workshop_join(text,uuid,text,text,text,boolean),public.workshop_promote(text) from public,anon,authenticated;
grant execute on function public.workshop_join(text,uuid,text,text,text,boolean),public.workshop_promote(text) to service_role;
notify pgrst,'reload schema';
