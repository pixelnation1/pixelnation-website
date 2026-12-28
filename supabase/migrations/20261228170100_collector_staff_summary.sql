create or replace function public.pn_collector(action text default 'load', payload jsonb default '{}') returns jsonb language plpgsql security definer
 set search_path=pg_catalog,pn_collect as $$
declare
 u uuid:=auth.uid(); admin boolean; m members; d deals; g posts; t posts;
 item jsonb; body jsonb; target uuid; k text; note text; meetingtime timestamptz;
begin
 if u is null or not exists(select 1 from public.profiles where id=u and account_status='active') then raise exception 'Active sign-in required';end if;
 select exists(select 1 from staff where uid=u) or exists(select 1 from public.profiles where id=u and app_role='admin') into admin;
 if action is null then raise exception 'Invalid action';end if;
 if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>4000000 then raise exception 'Check upload size';end if;
 if action not in ('load','save','board') then perform pg_advisory_xact_lock(24571029);end if;
 insert into members(uid) values(u) on conflict do nothing;
 select * into m from members where uid=u for update;
 if m.blocked and action not in ('load','save','hide') then raise exception 'Community access restricted';end if;
 if action='save' then
  body:=payload->'library';
  if (payload->>'rev')::int is distinct from m.rev then raise exception 'Stale collection';end if;
  if jsonb_typeof(body->'cards') is distinct from 'array' or jsonb_array_length(body->'cards')>10000
  or jsonb_typeof(body->'history') is distinct from 'array' or jsonb_typeof(body->'files') is distinct from 'array'
  then raise exception 'Invalid library';end if;
  update members set library=body,rev=rev+1 where uid=u;
  return jsonb_build_object('rev',m.rev+1);
 elsif action='load' then
  return jsonb_build_object('library',m.library,'rev',m.rev,'admin',admin);
 end if;
 
 if action='join' then
  if payload->>'adult' is distinct from 'true' then raise exception 'Confirm eligibility';end if;
  update members set visible=true where uid=u;
 elsif action in ('hide','moderate') then
  target:=u;
  if action='moderate' then
   if not admin then raise exception 'Staff only';end if;
   select uid into strict target from members where handle=(payload->>'handle')::uuid;
   if target=u then raise exception 'Self moderation unavailable';end if;
   update members set blocked=(payload->>'block')::boolean where uid=target;
  end if;
  update members set visible=false,showcase='[]' where uid=target;
  update posts set listed=false where owner=target;
  update posts set listed=true where owner<>target and id in (select unnest(array[give,take]) from deals where target in (a,b) and phase in ('accepted','proposed','requested','scheduled'));
  update deals set phase='cancelled',updated=clock_timestamp() where target in (a,b) and phase not in ('cancelled','completed');
 elsif action='showcase' then
  if not m.visible or jsonb_typeof(payload->'cards') is distinct from 'array' or jsonb_array_length(payload->'cards')>50 then raise exception 'Invalid showcase';end if;
  update members set showcase=(select coalesce(jsonb_agg(pn_collect.card(value)),'[]') from jsonb_array_elements(payload->'cards')) where uid=u;
 elsif action='post' then
  item:=pn_collect.card(payload->'card');k:=payload->>'kind';
  if (k='offer' or payload->>'listed'='true') and not m.visible then raise exception 'Opt in first';end if;
  if exists(select 1 from posts x join deals y on x.id in(y.give,y.take) where x.card=item and x.owner=u and x.kind=k and y.phase in ('accepted','proposed','requested','scheduled')) then raise exception 'Already reserved';end if;
  if (select count(*) from posts where owner=u)>=500 or (payload->>'price')::numeric<0 then raise exception 'Check price or listing limit';end if;
  insert into posts(owner,kind,card,listed,price) values(u,k,item,k='offer' or coalesce((payload->>'listed')::boolean,false),(payload->>'price')::numeric)
  on conflict(owner,kind,card) do update set listed=excluded.listed,price=coalesce(excluded.price,posts.price);
 elsif action='remove' then
  if exists(select 1 from deals where (payload->>'id')::uuid in (give,take) and phase in ('accepted','proposed','requested','scheduled')) then raise exception 'Cancel reservation first';end if;
  delete from posts where owner=u and id=(payload->>'id')::uuid returning id into strict target;
  update deals set phase='cancelled',updated=clock_timestamp() where target in (give,take) and phase not in ('completed','cancelled');
 elsif action='report' then
  select uid into strict target from members where handle=(payload->>'handle')::uuid and uid<>u and visible;
  if (select count(*) from issues where reporter=u and not resolved)>=10 then raise exception 'Report limit';end if;
  insert into issues(reporter,subject,reason) values(u,target,left(payload->>'reason',300));
 elsif action='resolve' and admin then
  update issues set resolved=true where id=(payload->>'id')::uuid;
 elsif action='stock' and admin then
  if payload ? 'expected' and (payload->>'expected')::timestamptz is distinct from (select updated from stock) then raise exception 'List changed';end if;
  if jsonb_typeof(payload->'items') is distinct from 'array' or jsonb_array_length(payload->'items')>2000 then raise exception 'Check stock file';end if;
  update stock set items=payload->'items',updated=clock_timestamp();
 elsif action='propose' then
  if not m.visible or (select count(*) from deals where a=u and updated>now()-interval '1 hour')>=20 then raise exception 'Check membership or rate limit';end if;
  select * into strict g from posts where id=(payload->>'give')::uuid and owner=u and listed and kind='offer';
  select * into strict t from posts where id=(payload->>'take')::uuid and owner<>u and listed and kind='offer';
  if not exists(select 1 from members z join public.profiles p on p.id=z.uid where z.uid=t.owner and z.visible and not z.blocked and p.account_status='active')
   or exists(select 1 from deals where phase='pending' and give=g.id and take=t.id) then raise exception 'Unavailable or pending';end if;
  insert into deals(a,b,responder,give,take,leftcard,rightcard) values(u,t.owner,t.owner,g.id,t.id,g.card,t.card);
 elsif action in ('counter','accept','cancel','message','schedule','confirm','finish','approve') then
  select * into strict d from deals where id=(payload->>'id')::uuid and (u in (a,b) or (admin and action in ('approve','finish','cancel'))) for update;
  if d.phase in ('completed','cancelled') or d.updated is distinct from (payload->>'version')::timestamptz then raise exception 'Refresh trade';end if;
  if action='cancel' then
   if d.phase<>'pending' then update posts set listed=true where id in (d.give,d.take) and owner in (select uid from members where visible and not blocked);end if;
   d.phase:='cancelled';
  elsif action='message' then
   note:=payload->>'note';
   if note is null or note not in ('Can we meet at PixelNation?','Please check the condition.','Can you suggest another time?','That works for me.','I need to reschedule.','Thank you!') or jsonb_array_length(d.log)>=40 then raise exception 'Invalid message';end if;
   d.log:=d.log||jsonb_build_array(jsonb_build_object('by',m.handle,'note',note,'at',now()));
  elsif action='counter' and d.phase='pending' and d.responder=u then
   select * into strict g from posts where id=(payload->>'give')::uuid and owner=u and listed and kind='offer';
   if d.a=u then d.give:=g.id;d.leftcard:=g.card;d.responder:=d.b;
   else d.take:=g.id;d.rightcard:=g.card;d.responder:=d.a;end if;
  elsif action='accept' and d.phase='pending' and d.responder=u then
   if (select count(*) from posts where id in(d.give,d.take) and listed)<>2 then raise exception 'No longer listed';end if;
   update posts set listed=false where id in (d.give,d.take);
   update deals set phase='cancelled',updated=clock_timestamp() where id<>d.id and phase='pending' and (give in(d.give,d.take) or take in(d.give,d.take));
   d.phase:='accepted';
  elsif action='schedule' and d.phase in ('accepted','proposed','requested','scheduled') then
   meetingtime:=(payload->>'when')::timestamp at time zone 'America/Chicago';
   if meetingtime is null or meetingtime<=now() or meetingtime>now()+interval '60 days' then raise exception 'Choose a future time within 60 days';end if;
   d.meeting:=meetingtime;d.proposer:=u;d.phase:='proposed';
  elsif action='confirm' and d.phase='proposed' and d.proposer<>u and d.meeting>now() then d.phase:='requested';
  elsif action='approve' and admin and d.phase='requested' and d.meeting>now() then d.phase:='scheduled';
  elsif action='finish' and admin and d.phase='scheduled' then
   d.phase:='completed';delete from posts where id in (d.give,d.take);
  else raise exception 'Invalid transition';end if;
  update deals set responder=d.responder,give=d.give,take=d.take,leftcard=d.leftcard,rightcard=d.rightcard,phase=d.phase,
   log=d.log,meeting=d.meeting,proposer=d.proposer,updated=clock_timestamp() where id=d.id;
 elsif action<>'board' then raise exception 'Unknown action';end if;
 return jsonb_build_object(
 'admin',admin,'me',m.handle,'visible',(select visible from members where uid=u),'blocked',m.blocked,
 'people',(select coalesce(jsonb_agg(jsonb_build_object('handle',z.handle,'name',p.display_name,'cards',z.showcase,
 'completed',(select count(*) from deals where z.uid in (a,b) and phase='completed'))),'[]') from members z join public.profiles p on p.id=z.uid where z.visible and not z.blocked and p.account_status='active' and (m.visible or admin or z.uid=u)),
 'posts',(select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'handle',z.handle,'kind',x.kind,'card',x.card,'listed',x.listed,'price',case when x.owner=u then x.price end) order by x.created desc),'[]')
 from posts x join members z on z.uid=x.owner join public.profiles p on p.id=z.uid where x.owner=u or ((m.visible or admin) and x.listed and z.visible and not z.blocked and p.account_status='active')),
 'deals',(select coalesce(jsonb_agg(q),'[]') from (select d1.id,l.handle as sender,r.handle as recipient,d1.leftcard,d1.rightcard,d1.phase,d1.meeting,d1.updated,
 d1.responder=u as respond,d1.proposer=u as proposed,case when u in(d1.a,d1.b) then d1.log else '[]'::jsonb end as messages
 from deals d1 join members l on l.uid=d1.a join members r on r.uid=d1.b where u in (d1.a,d1.b) or admin order by d1.updated desc limit 300)q),
 'stock',(select coalesce(jsonb_agg(case when admin then value else value-'variation' end),'[]') from stock,jsonb_array_elements(items)),
 'stockDate',(select updated from stock),
 'reports',case when admin then (select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'handle',z.handle,'reason',i.reason,'blocked',z.blocked)),'[]') from issues i join members z on z.uid=i.subject where not i.resolved) else '[]'::jsonb end,
 'restricted',case when admin then (select coalesce(jsonb_agg(jsonb_build_object('handle',z.handle,'name',p.display_name)),'[]') from members z join public.profiles p on p.id=z.uid where z.blocked) else '[]'::jsonb end,
 'demand',case when admin then (select coalesce(jsonb_agg(q),'[]') from (select card->>'game' as game,card->>'name' as name,count(distinct owner) as wanted from posts where kind='want' group by 1,2 having count(distinct owner)>=2 order by 3 desc limit 20)q) else '[]'::jsonb end,
 'totals',case when admin then jsonb_build_object('members',(select count(*) from members),'wants',(select count(*) from posts where kind='want'),'open',(select count(*) from deals where phase not in ('completed','cancelled'))) end
 );
end $$;
revoke all on function public.pn_collector(text,jsonb) from public,anon;
grant execute on function public.pn_collector(text,jsonb) to authenticated;
