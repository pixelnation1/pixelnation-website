alter table public.workshop_sessions
 add column instructor text not null default '' check(length(instructor)<=80),
 add column supplies jsonb not null default '[]' check(jsonb_typeof(supplies)='array'),
 add column draft boolean not null default false check(not draft or paused),
 add column revision integer not null default 0;
create unique index workshop_local_day on public.workshop_sessions (((starts at time zone 'America/Chicago')::date));
alter table public.workshop_bookings
 add column pass_id uuid not null default gen_random_uuid() unique,
 add column checked_at timestamptz,
 add column checked_by uuid,
 drop constraint workshop_bookings_check1,
 add constraint workshop_teen_required check ((split_part(workshop,'-',1)='0624')=(teen<>''));
create function public.workshop_series(source_id text, dates date[]) returns integer language plpgsql set search_path='' as $$
declare s public.workshop_sessions; d date; t timestamptz;
begin
 if coalesce(cardinality(dates),0) not between 1 and 12 then raise exception 'invalid count';end if;
 select * into strict s from public.workshop_sessions where id=source_id;
 foreach d in array dates loop
   t:=(d+(s.starts at time zone 'America/Chicago')::time) at time zone 'America/Chicago';
   if t<=now() or d is null or not isfinite(d) or d>current_date+1826 then raise exception 'invalid date'; end if;
   insert into public.workshop_sessions(id,starts,capacity,cents,paused,draft,instructor,supplies)
   values(split_part(s.id,'-',1)||'-'||to_char(d,'YYYY-MM-DD'),t,s.capacity,s.cents,true,true,s.instructor,
   coalesce((select jsonb_agg(item||'{"ready":0}'::jsonb) from jsonb_array_elements(s.supplies) item),'[]'::jsonb));
 end loop;
 return cardinality(dates);
end $$;
revoke execute on function public.workshop_series(text,date[]) from public,anon,authenticated;
grant execute on function public.workshop_series(text,date[]) to service_role;
notify pgrst,'reload schema';
