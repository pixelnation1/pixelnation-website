alter table public.workshop_bookings
 add column source text not null default 'direct',
 add column followups boolean not null default false,
 add column opted_at timestamptz,
 add column stopped_at timestamptz,
 add column stop_key uuid not null default gen_random_uuid() unique;
alter table public.workshop_sessions add column alerts jsonb not null default '{}';
create function public.workshop_signup(w text,person uuid,addr text,attendee text,child text,wait_ok boolean,sig text,terms text,discount text,use_gift boolean,channel text,opt_in boolean)
returns uuid language plpgsql set search_path='' as $$
declare k uuid;
begin
 k:=public.workshop_register(w,person,addr,attendee,child,wait_ok,sig,terms,discount,use_gift);
 update public.workshop_bookings set source=channel,followups=opt_in,opted_at=case when opt_in then now() end where id=k;
 return k;
end $$;
create function public.workshop_unsubscribe(token uuid) returns void language sql set search_path='' as $$
 update public.workshop_bookings set followups=false,stopped_at=now()
 where followups and lower(email)=(select lower(email) from public.workshop_bookings where stop_key=token);
$$;
revoke execute on function public.workshop_signup(text,uuid,text,text,text,boolean,text,text,text,boolean,text,boolean),public.workshop_unsubscribe(uuid) from public,anon,authenticated;
grant execute on function public.workshop_signup(text,uuid,text,text,text,boolean,text,text,text,boolean,text,boolean),public.workshop_unsubscribe(uuid) to service_role;
notify pgrst,'reload schema';
