begin;
create table public.print_lab_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
insert into public.print_lab_admins(user_id)
select u.id from auth.users u join public.profiles p on p.id=u.id
where lower(u.email)='nate.jobe2003@gmail.com' and u.email_confirmed_at is not null and p.account_status='active';
do $$ begin
  if (select count(*) from public.print_lab_admins) <> 1 then
    raise exception 'Verify Print Lab owner before enabling the queue';
  end if;
end $$;

create table public.print_lab_jobs (
  id uuid primary key default gen_random_uuid(),
  version integer not null default 1,
  source text not null default 'manual' check (source in ('website','manual')),
  created_at timestamptz not null default now(),
  customer text not null check (length(btrim(customer)) between 1 and 120),
  email text not null default '' check(length(email)<=254),
  title text not null check(length(btrim(title)) between 1 and 160),
  quantity integer not null default 1 check(quantity between 1 and 9999),
  details text not null default '' check(length(details)<=4000),
  notes text not null default '' check(length(notes)<=2000),
  stage text not null default 'Inquiry' check(stage in ('Inquiry','Quoted','Approved','Queued','Printing','Ready','Picked up','Cancelled')),
  printer text not null default '' check(printer in ('','Kobra X','Printer 2')),
  due date, quote_cents integer check(quote_cents between 0 and 99999999),
  actor uuid references auth.users(id),
  check(stage <> 'Printing' or printer <> '')
);
create unique index print_lab_one_active_job on public.print_lab_jobs(printer) where stage='Printing';
create table public.print_lab_history (
  job_id uuid not null references public.print_lab_jobs(id),
  version integer not null, actor uuid, stage text not null, printer text not null,
  quote_cents integer, changed_at timestamptz not null default now(), primary key(job_id,version)
);
alter table public.print_lab_admins enable row level security;
alter table public.print_lab_jobs enable row level security;
alter table public.print_lab_history enable row level security;
revoke all on public.print_lab_jobs,public.print_lab_admins,public.print_lab_history from public,anon,authenticated,service_role;
grant select on public.print_lab_admins to service_role;
grant select,insert,update on public.print_lab_jobs to service_role;
grant select,insert on public.print_lab_history to service_role;
create function public.print_lab_record_change() returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='INSERT' and new.source='website' then
    if new.actor is not null or new.stage<>'Inquiry' or new.quote_cents is not null or new.version<>1 or new.printer<>'' or new.due is not null then
      raise exception 'Invalid website inquiry';
    end if;
  else
    if not exists(select 1 from public.print_lab_admins a join public.profiles p on p.id=a.user_id where a.user_id=new.actor and p.account_status='active') then
      raise exception 'Print Lab permission required' using errcode='42501';
    end if;
    if tg_op='UPDATE' and (new.version<>old.version+1 or new.source<>old.source or new.id<>old.id or new.created_at<>old.created_at or (old.source='website' and new.details<>old.details)) then
      raise exception 'Job version or original request changed';
    end if;
  end if;
  insert into public.print_lab_history(job_id,version,actor,stage,printer,quote_cents)
  values(new.id,new.version,new.actor,new.stage,new.printer,new.quote_cents);
  return new;
end $$;
revoke all on function public.print_lab_record_change() from public,anon,authenticated;
create trigger print_lab_change after insert or update on public.print_lab_jobs
for each row execute function public.print_lab_record_change();
commit;
