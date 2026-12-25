begin;
create table public.print_fulfillment(
 order_id text primary key, reference uuid unique not null,
 items text not null check(length(items) between 1 and 4000), units integer not null check(units between 1 and 1980),
 state text not null default 'pending' check(state in ('pending','paid','assigned','review')),
 paid_at timestamptz, job_id uuid unique references public.print_lab_jobs
);
create table public.print_runs(
 id uuid primary key, job_id uuid not null references public.print_lab_jobs,
 actor uuid not null references auth.users, printer text not null check(printer in ('Kobra X','Printer 2')),
 minutes integer not null check(minutes between 1 and 60000),
 grams integer not null check(grams between 1 and 100000),
 spool_id uuid not null references public.print_lab_spools,
 failed boolean not null, reason text not null check(length(reason)<=240 and (not failed or length(trim(reason))>0)),
 material integer not null, expenses integer not null check(expenses between 0 and 99999999),
 revenue integer not null check(revenue between 0 and 99999999 and (not failed or revenue=0)),
 recorded timestamptz not null default now()
);
create unique index print_one_success on public.print_runs(job_id) where not failed;
alter table public.print_runs enable row level security;
alter table public.print_fulfillment enable row level security;
revoke all on public.print_runs, public.print_fulfillment from public,anon,authenticated,service_role;
grant select,insert on public.print_runs to service_role;
grant select,insert,update on public.print_fulfillment to service_role;

-- The original dashboard must respect refund holds too.
create function public.print_refund_guard() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.stage in ('Printing','Ready','Picked up') and exists(
    select 1 from public.print_fulfillment where job_id=new.id and state='review'
 ) then raise exception 'Check refund before fulfillment'; end if;
 return new;
end $$;
revoke all on function public.print_refund_guard() from public,anon,authenticated;
create trigger print_hold before update of stage on public.print_lab_jobs
for each row execute function public.print_refund_guard();

create function public.print_produce(a uuid, b jsonb) returns uuid
language plpgsql security invoker set search_path='' as $$
declare
 j public.print_lab_jobs; f public.print_fulfillment; act text:=b->>'action';
 runid uuid:=gen_random_uuid(); g integer; rate integer; failed boolean:=act='fail';
begin
 if not exists(select 1 from public.print_lab_admins x join public.profiles p on p.id=x.user_id where x.user_id=a and p.account_status='active') then raise exception 'Forbidden'; end if;
 if act in ('pick','queue') then
   select * into strict f from public.print_fulfillment where order_id=b->>'order' and state='paid' for update;
   insert into public.print_lab_jobs(actor,customer,title,details,quantity,stage,notes)
   values(a,'Square pickup','Pickup · '||right(f.order_id,10),f.items,f.units,
   case when act='pick' then 'Ready' else 'Queued' end,'Square order '||f.order_id||' • Check Square for pickup contact and payment status.') returning * into j;
   update public.print_fulfillment set job_id=j.id,state='assigned' where order_id=f.order_id;
   return j.id;
 end if;
 select * into strict j from public.print_lab_jobs where id=(b->>'id')::uuid and version=(b->>'version')::integer for update;
 perform 1 from public.print_fulfillment where job_id=j.id for update;
 if exists(select 1 from public.print_fulfillment where job_id=j.id and state='review') then raise exception 'Review refund'; end if;
 if act='start' and j.stage='Queued' then
   update public.print_lab_jobs set stage='Printing',actor=a,printer=b->>'printer',version=version+1 where id=j.id;
 elsif act in ('finish','fail') and j.stage='Printing' then
   g:=(b->>'grams')::integer;
   select kg_cents into strict rate from public.print_lab_spools where id=(b->>'spool')::uuid for update;
   insert into public.print_lab_movements(id,spool_id,job_id,actor,grams,reason)
   values(runid,(b->>'spool')::uuid,case when not failed then j.id end,a,-g,case when failed then 'Waste' else 'Job usage' end);
   insert into public.print_runs(id,job_id,actor,printer,minutes,grams,spool_id,failed,reason,material,expenses,revenue)
   values(runid,j.id,a,j.printer,(b->>'minutes')::integer,g,(b->>'spool')::uuid,failed,b->>'reason',round(g::numeric*rate/1000),(b->>'expenses')::integer,(b->>'revenue')::integer);
   update public.print_lab_jobs set actor=a,stage=case when failed then 'Queued' else 'Ready' end, version=version+1 where id=j.id;
 else raise exception 'Invalid transition'; end if;
 return j.id;
end $$;
revoke all on function public.print_produce(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.print_produce(uuid,jsonb) to service_role;
commit;
