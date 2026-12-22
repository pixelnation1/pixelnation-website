-- Owner membership is separate from blog or employee roles.
create table public.pn_security_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.pn_security_owners enable row level security;
revoke all on public.pn_security_owners from public, anon, authenticated;
grant select on public.pn_security_owners to authenticated;
grant select on public.pn_security_owners to service_role;
create policy pn_security_owners_select_self on public.pn_security_owners
  for select to authenticated using ((select auth.uid()) = user_id);

create table public.pn_security_review_state (
  review_id uuid primary key references public.pn_contact_review(id) on delete cascade,
  status text not null check (status in ('new','reviewed')),
  updated_at timestamptz not null default now(),
  updated_by uuid not null
);
alter table public.pn_security_review_state enable row level security;
revoke all on public.pn_security_review_state from public, anon, authenticated;
grant select, insert, update on public.pn_security_review_state to service_role;

create table public.pn_security_sender_rules (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('email','phone')),
  value text not null check (length(value) between 1 and 254),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind,value),
  check ((kind='email' and value=lower(btrim(value)) and value ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$') or (kind='phone' and value ~ '^[0-9]{10}$'))
);
alter table public.pn_security_sender_rules enable row level security;
revoke all on public.pn_security_sender_rules from public, anon, authenticated;
grant select, insert, update on public.pn_security_sender_rules to service_role;

create table public.pn_security_audit (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  actor_id uuid not null,
  action text not null check(action in ('review','reopen','add_rule','disable_rule')),
  target_id uuid not null
);
create index pn_security_audit_recent on public.pn_security_audit(occurred_at desc);
alter table public.pn_security_audit enable row level security;
revoke all on public.pn_security_audit from public, anon, authenticated;
grant select, insert on public.pn_security_audit to service_role;

create function public.pn_security_sender_match(p_email text,p_phone text)
returns boolean language sql stable security invoker set search_path=''
as $$
select exists(select 1 from public.pn_security_sender_rules where active and
  ((kind='email' and value=p_email) or (kind='phone' and value=p_phone)));
$$;
revoke all on function public.pn_security_sender_match(text,text) from public, anon, authenticated;
grant execute on function public.pn_security_sender_match(text,text) to service_role;

create function public.pn_security_action(p_actor uuid,p_action text,p_id uuid default null,p_kind text default null,p_value text default null)
returns uuid language plpgsql security invoker set search_path=''
as $$
declare target uuid;
begin
  if not exists(select 1 from public.pn_security_owners where user_id=p_actor) then
    raise exception 'Unauthorized';
  end if;
  if p_action in ('review','reopen') then
    if not exists(select 1 from public.pn_contact_review where id=p_id) then raise exception 'Review not found'; end if;
    insert into public.pn_security_review_state(review_id,status,updated_by)
    values(p_id,case when p_action='review' then 'reviewed' else 'new' end,p_actor)
    on conflict(review_id) do update set status=excluded.status,updated_by=excluded.updated_by,updated_at=now();
    target:=p_id;
  elsif p_action='add_rule' then
    insert into public.pn_security_sender_rules(kind,value) values(p_kind,p_value)
    on conflict(kind,value) do update set active=true,updated_at=now() returning id into target;
  elsif p_action='disable_rule' then
    update public.pn_security_sender_rules set active=false,updated_at=now() where id=p_id returning id into target;
  else
    raise exception 'Unknown action';
  end if;
  if target is null then raise exception 'Target not found'; end if;
  insert into public.pn_security_audit(actor_id,action,target_id) values(p_actor,p_action,target);
  return target;
end;
$$;
revoke all on function public.pn_security_action(uuid,text,uuid,text,text) from public, anon, authenticated;
grant execute on function public.pn_security_action(uuid,text,uuid,text,text) to service_role;
