create table public.workshop_guests(email text primary key, id uuid unique default gen_random_uuid() not null, digest text, sent timestamptz, attempts int not null default 0);
create table public.workshop_promos(code text primary key check(code ~ '^[A-Z0-9_-]{3,24}$'), workshop text not null references public.workshop_sessions, percent int not null check(percent between 1 and 90), enabled boolean not null default true);
alter table public.workshop_guests enable row level security;
alter table public.workshop_promos enable row level security;
revoke all on public.workshop_guests,public.workshop_promos from public,anon,authenticated;
grant select,insert,update on public.workshop_guests,public.workshop_promos to service_role;
alter table public.workshop_bookings add column waiver text, add column signature text, add column promo text, add column gift boolean not null default false, add column invoice_id text unique, add column request text, add column resolution text, add column preparing timestamptz;
create unique index workshop_email_active on public.workshop_bookings(workshop,lower(email)) where state not in ('closed','refunded');
create function public.workshop_pin(addr text, hash text, issue boolean) returns uuid language plpgsql set search_path='' as $$
declare g public.workshop_guests;
begin
 if issue then
 insert into public.workshop_guests as a(email,digest,sent) values(addr,hash,now()) on conflict(email) do update set digest=hash,sent=now(),attempts=0 where a.sent<now()-interval '60 seconds' returning * into g;
 return g.id;
 end if;
 update public.workshop_guests set attempts=attempts+1 where email=addr and digest is not null and attempts<5 and sent>now()-interval '10 minutes' returning * into g;
 if found and g.digest=hash then
 update public.workshop_guests set digest=null where email=addr;return g.id;
 end if;return null;
end $$;
create function public.workshop_register(w text,person uuid,addr text,attendee text,child text,wait_ok boolean,sig text,terms text,discount text,use_gift boolean) returns uuid language plpgsql set search_path='' as $$
declare s public.workshop_sessions; k uuid; pct int:=0;
begin
 select * into strict s from public.workshop_sessions where id=w for update;
 if exists(select 1 from public.workshop_bookings where workshop=w and (lower(email)=lower(addr) or buyer=person) and state not in ('closed','refunded')) then raise exception 'already registered'; end if;
 if discount<>'' then select percent into strict pct from public.workshop_promos where code=discount and workshop=w and enabled for share;end if;
 if sig is null or length(sig)<2 or terms is null or length(terms)<50 or (s.capacity=3)<>(child<>'') then raise exception 'invalid signature'; end if;
 k:=public.workshop_join(w,person,addr,attendee,child,wait_ok);
 update public.workshop_bookings set waiver=terms,signature=sig,promo=nullif(discount,''),gift=use_gift,cents=round(s.cents*(100-pct)/100.0) where id=k;
 return k;
end $$;
revoke execute on function public.workshop_pin(text,text,boolean),public.workshop_register(text,uuid,text,text,text,boolean,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.workshop_pin(text,text,boolean),public.workshop_register(text,uuid,text,text,text,boolean,text,text,text,boolean) to service_role;
notify pgrst,'reload schema';
