begin;
alter table public.print_lab_jobs add column pickup_email text
  check (pickup_email is null or (source='website' and length(pickup_email) between 3 and 254));
create table public.print_lab_pickups (
  job_id uuid primary key references public.print_lab_jobs(id),
  state text not null default 'sending' check(state in ('sending','accepted','review')),
  claimed_at timestamptz not null default now()
);
alter table public.print_lab_pickups enable row level security;
revoke all on public.print_lab_pickups from public,anon,authenticated;
grant select,insert,update(state) on public.print_lab_pickups to service_role;

-- Claim once even across concurrent saves. An ambiguous send needs manual review.
create function public.print_lab_claim_pickup(p_job uuid,p_version integer)
returns text language plpgsql security invoker set search_path='' as $$
declare recipient text;
begin
  select pickup_email into recipient from public.print_lab_jobs
    where id=p_job and version=p_version and stage='Ready' and pickup_email=email for update;
  if recipient is null then return null; end if;
  insert into public.print_lab_pickups(job_id) values(p_job) on conflict do nothing;
  if found then return recipient; end if;
  return null;
end $$;
revoke all on function public.print_lab_claim_pickup(uuid,integer) from public,anon,authenticated;
grant execute on function public.print_lab_claim_pickup(uuid,integer) to service_role;
commit;
