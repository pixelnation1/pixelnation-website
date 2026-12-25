begin;
alter table public.print_lab_jobs add column offer_deposit boolean not null default false,
 add column deposit_state text check(deposit_state in ('pending','paid','review')),
 add column deposit_cents integer;
create table public.print_deposits(
 id uuid primary key default gen_random_uuid(), job_id uuid not null unique references public.print_lab_jobs,
 version integer not null, total integer not null check(total>=1200), amount integer not null check(amount=(total+1)/2),
 approved_at timestamptz not null default now(), order_id text unique, payment_id text unique,
 state text not null default 'pending' check(state in ('pending','paid','review'))
);
alter table public.print_deposits enable row level security;
revoke all on public.print_deposits from public,anon,authenticated,service_role;
grant select,insert,update on public.print_deposits to service_role;

create function public.print_approve(jid uuid, ver integer, address text, price integer)
returns uuid language plpgsql set search_path='' as $$
declare j public.print_lab_jobs; key uuid;
begin
 select * into strict j from public.print_lab_jobs where id=jid and version=ver and stage='Quoted'
 and offer_deposit and source='website' and lower(trim(email))=lower(trim(address)) and length(trim(address))>3
 and quote_cents=price and price>=1200 and actor is not null for update;
 insert into public.print_deposits(job_id,version,total,amount) values(jid,ver,price,(price+1)/2) on conflict(job_id) do nothing;
 select id into strict key from public.print_deposits where job_id=jid and version=ver and state='pending';
 return key;
end $$;

create function public.print_deposit_guard() returns trigger language plpgsql set search_path='' as $$
declare s text;
begin
 select state into s from public.print_deposits where job_id=new.id;
 if s is null then return new; end if;
 if s='pending' and new.stage<>'Cancelled' then raise exception 'Deposit checkout open'; end if;
 if s='review' and new.stage not in ('Cancelled',old.stage) then raise exception 'Review deposit'; end if;
 if new.quote_cents is distinct from old.quote_cents or new.email<>old.email or new.quantity<>old.quantity then raise exception 'Deposit terms locked'; end if;
 if s='paid' and new.stage in ('Quoted','Inquiry') then raise exception 'Already paid'; end if;
 return new;
end $$;
create trigger print_deposit_guard before update on public.print_lab_jobs for each row execute function public.print_deposit_guard();

create function public.print_settle(oid text, ref text, pid text, cents integer, refund boolean)
returns text language plpgsql set search_path='' as $$
declare d public.print_deposits; j public.print_lab_jobs; outcome text;
begin
 select * into d from public.print_deposits where order_id=oid;
 if not found then return 'other'; end if;
 select * into strict j from public.print_lab_jobs where id=d.job_id for update;
 select * into strict d from public.print_deposits where order_id=oid for update;
 if d.state='review' or (not refund and d.state='paid') then return d.state; end if;
 outcome:=case when refund=false and ref=d.id::text and length(pid)>0 and cents=d.amount and j.stage='Quoted' and j.version=d.version then 'paid' else 'review' end;
 update public.print_deposits set state=outcome,payment_id=coalesce(payment_id,nullif(pid,'')) where id=d.id;
 update public.print_lab_jobs set version=version+1,deposit_state=outcome,deposit_cents=d.amount,offer_deposit=false,
 stage=case when outcome='paid' then 'Queued' else stage end where id=j.id;
 return outcome;
end $$;
revoke all on function public.print_deposit_guard(),public.print_approve(uuid,integer,text,integer),public.print_settle(text,text,text,integer,boolean) from public,anon,authenticated;
grant execute on function public.print_approve(uuid,integer,text,integer),public.print_settle(text,text,text,integer,boolean) to service_role;
commit;
