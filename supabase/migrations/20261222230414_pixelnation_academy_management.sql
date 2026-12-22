-- Academy enrollment desk: no direct browser access.
create table public.academy_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.academy_options (
  id text primary key,
  session_ids text[] not null check (cardinality(session_ids) between 1 and 2),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  price_cents integer not null check (price_cents > 0),
  deposit_cents integer not null check (deposit_cents between 1 and price_cents),
  capacity integer not null default 6 check (capacity = 6)
);
insert into public.academy_options (id,session_ids,start_date,end_date,price_cents,deposit_cents) values
('level2-jan',array['level2-jan'],'2027-01-25','2027-01-29',129900,32500),
('level1-feb',array['level1-feb'],'2027-02-05','2027-02-07',59900,15000),
('level2-mar',array['level2-mar'],'2027-03-08','2027-03-12',129900,32500),
('level1-apr',array['level1-apr'],'2027-04-09','2027-04-11',59900,15000),
('level1-may',array['level1-may'],'2027-05-06','2027-05-08',59900,15000),
('console-may',array['console-may'],'2027-05-21','2027-05-23',69900,17500),
('level2-jun',array['level2-jun'],'2027-06-07','2027-06-11',129900,32500),
('recovery-jul',array['recovery-jul'],'2027-07-16','2027-07-18',99900,25000),
('bootcamp-spring',array['level1-feb','level2-mar'],'2027-02-05','2027-03-12',169900,42500),
('bootcamp-summer',array['level1-apr','level2-jun'],'2027-04-09','2027-06-11',169900,42500);
create table public.academy_enrollments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null default '' check (char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 30),
  option_id text not null references public.academy_options(id),
  stage text not null default 'inquiry' check (stage in ('inquiry','invoiced','waitlisted','confirmed','completed','cancelled')),
  paid_cents integer not null default 0 check (paid_cents >= 0),
  preference text not null default 'deposit' check (preference in ('deposit','full')),
  note text not null default '' check (char_length(note) <= 1000),
  invoice_reference text not null default '' check (char_length(invoice_reference) <= 120),
  source text not null default 'manual' check (source in ('manual','website')),
  version integer not null default 1 check (version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index academy_enrollments_option_stage_idx on public.academy_enrollments(option_id,stage);
create index academy_enrollments_updated_idx on public.academy_enrollments(updated_at desc);
create table public.academy_enrollment_audit (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.academy_enrollments(id) on delete restrict,
  actor_user_id uuid references auth.users(id) on delete set null,
  previous_stage text,
  next_stage text not null,
  previous_paid_cents integer,
  next_paid_cents integer not null,
  created_at timestamptz not null default now()
);
create index academy_audit_enrollment_idx on public.academy_enrollment_audit(enrollment_id);
create index academy_audit_actor_idx on public.academy_enrollment_audit(actor_user_id);
alter table public.academy_admins enable row level security;
alter table public.academy_options enable row level security;
alter table public.academy_enrollments enable row level security;
alter table public.academy_enrollment_audit enable row level security;
revoke all on public.academy_admins,public.academy_options,public.academy_enrollments,public.academy_enrollment_audit from public,anon,authenticated;
grant select on public.academy_admins,public.academy_options to service_role;
grant select,insert,update on public.academy_enrollments to service_role;
grant insert,select on public.academy_enrollment_audit to service_role;
-- Explicitly scoped to Nathan's existing confirmed, active, approved owner/editor account.
insert into public.academy_admins(user_id)
select u.id from auth.users u join public.profiles p on p.id=u.id join public.blog_admins a on a.user_id=u.id
where lower(u.email)='nate.jobe2003@gmail.com' and u.email_confirmed_at is not null and p.account_status='active';

create function public.academy_save_enrollment(p_actor uuid,p_row jsonb,p_expected_version integer)
returns public.academy_enrollments
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id uuid := (p_row->>'id')::uuid;
  v_old public.academy_enrollments%rowtype;
  v_new public.academy_enrollments%rowtype;
  v_option public.academy_options%rowtype;
  v_stage text := p_row->>'stage';
  v_pref text := p_row->>'preference';
  v_paid integer := (p_row->>'paidCents')::integer;
  v_date date := (now() at time zone 'America/Chicago')::date;
  v_session text;
  v_min integer;
begin
  if not exists(select 1 from public.academy_admins a join public.profiles p on p.id=a.user_id where a.user_id=p_actor and p.account_status='active') then
    raise exception using errcode='42501', message='Academy access required';
  end if;
  -- Serialize all roster writes, including the two sessions occupied by a bootcamp.
  perform pg_catalog.pg_advisory_xact_lock(20261222,73001);
  select * into v_old from public.academy_enrollments where id=v_id for update;
  if (v_old.id is null and p_expected_version is not null) or
     (v_old.id is not null and p_expected_version is distinct from v_old.version) then
    raise exception using errcode='40001', message='Record changed; reload.';
  end if;
  select * into v_option from public.academy_options where id=p_row->>'optionId';
  if v_option.id is null or v_stage is null or v_stage not in ('inquiry','invoiced','waitlisted','confirmed','completed','cancelled') or v_pref is null or v_pref not in ('deposit','full') or v_paid is null or v_paid < 0 or v_paid > v_option.price_cents then
    raise exception using errcode='22023', message='Invalid enrollment details';
  end if;
  if v_stage in ('confirmed','completed') then
    v_min := case when v_pref='full' then v_option.price_cents else v_option.deposit_cents end;
    if v_paid < v_min then raise exception using errcode='22023',message='Record the requested payment first'; end if;
    if v_stage='confirmed' and v_date >= v_option.start_date-14 and v_paid<v_option.price_cents and not coalesce(v_old.stage='confirmed' and v_old.option_id=v_option.id,false) then
      raise exception using errcode='22023',message='Full tuition is now due';
    end if;
    if v_stage='completed' and v_date<=v_option.end_date then raise exception using errcode='22023',message='Class dates have not ended'; end if;
    foreach v_session in array v_option.session_ids loop
      if (select count(*) from public.academy_enrollments e join public.academy_options o on o.id=e.option_id
          where e.id<>v_id and e.stage in ('confirmed','completed') and v_session=any(o.session_ids)) >= v_option.capacity then
        raise exception using errcode='23514',message='Session full; use waitlist';
      end if;
    end loop;
  end if;
  if v_old.id is null then
    insert into public.academy_enrollments(id,name,email,phone,option_id,stage,paid_cents,preference,note,invoice_reference,source)
    values(v_id,p_row->>'name',coalesce(p_row->>'email',''),coalesce(p_row->>'phone',''),v_option.id,v_stage,v_paid,v_pref,coalesce(p_row->>'note',''),coalesce(p_row->>'invoiceReference',''),'manual')
    returning * into v_new;
  else
    update public.academy_enrollments set name=p_row->>'name',email=coalesce(p_row->>'email',''),phone=coalesce(p_row->>'phone',''),option_id=v_option.id,
      stage=v_stage,paid_cents=v_paid,preference=v_pref,note=coalesce(p_row->>'note',''),invoice_reference=coalesce(p_row->>'invoiceReference',''),version=version+1,updated_at=clock_timestamp()
    where id=v_id returning * into v_new;
  end if;
  insert into public.academy_enrollment_audit(enrollment_id,actor_user_id,previous_stage,next_stage,previous_paid_cents,next_paid_cents)
    values(v_new.id,p_actor,v_old.stage,v_new.stage,v_old.paid_cents,v_new.paid_cents);
  return v_new;
end;
$$;
revoke all on function public.academy_save_enrollment(uuid,jsonb,integer) from public,anon,authenticated;
grant execute on function public.academy_save_enrollment(uuid,jsonb,integer) to service_role;
