begin;
alter table public.print_lab_jobs add column costs jsonb check (costs is null or jsonb_typeof(costs)='object');
create table public.print_lab_spools(
  id uuid primary key, label text not null check(length(btrim(label)) between 1 and 90),
  grams integer not null check(grams between 0 and 1000000),
  kg_cents integer not null check(kg_cents between 1 and 1000000),
  low_grams integer not null check(low_grams between 0 and 100000),
  actor uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create unique index print_lab_spool_label on public.print_lab_spools(lower(btrim(label)));
create table public.print_lab_movements(
  id uuid primary key, spool_id uuid not null references public.print_lab_spools,
  job_id uuid references public.print_lab_jobs, actor uuid not null references auth.users,
  grams integer not null check(abs(grams) between 1 and 100000),
  reason text not null check(
    (grams < 0 and reason in ('Job usage','Waste','Correction −')) or
    (grams > 0 and reason in ('Restock','Correction +'))
  ),
  check((reason='Job usage')=(job_id is not null)),
  created_at timestamptz not null default now()
);
alter table public.print_lab_spools enable row level security;
alter table public.print_lab_movements enable row level security;
revoke all on public.print_lab_spools,public.print_lab_movements from public,anon,authenticated,service_role;
grant select,insert on public.print_lab_spools,public.print_lab_movements to service_role;
grant update(grams) on public.print_lab_spools to service_role;
create function public.print_lab_stock_change() returns trigger language plpgsql set search_path='' as $$
begin
  if not exists(select 1 from public.print_lab_admins a join public.profiles p on p.id=a.user_id where a.user_id=new.actor and p.account_status='active') then
    raise exception 'Print Lab permission required' using errcode='42501';
  end if;
  if tg_table_name='print_lab_movements' then
    update public.print_lab_spools set grams=grams+new.grams where id=new.spool_id and grams+new.grams between 0 and 1000000;
    if not found then raise exception 'Stock balance out of range' using errcode='23514'; end if;
  end if;
  return new;
end $$;
revoke all on function public.print_lab_stock_change() from public,anon,authenticated;
create trigger print_lab_new_spool after insert on public.print_lab_spools for each row execute function public.print_lab_stock_change();
create trigger print_lab_move after insert on public.print_lab_movements for each row execute function public.print_lab_stock_change();
commit;
