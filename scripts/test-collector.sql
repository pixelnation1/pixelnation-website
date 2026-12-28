-- Run inside BEGIN / ROLLBACK only with the native migration installed.
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); s uuid:=gen_random_uuid();
 g uuid; t uuid; result jsonb; v jsonb; did uuid;
begin
 insert into auth.users(id) values(a),(b),(c),(s);
 insert into pn_collect.staff(uid) values(s);
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform public.pn_collector('save','{"rev":0,"library":{"cards":[{"name":"Secret test"}],"history":[],"files":[]}}');
 perform public.pn_collector('join','{"adult":true}');
 perform public.pn_collector('post','{"kind":"want","price":2,"card":{"name":"Test B","game":"Pokemon"}}');
 perform public.pn_collector('post','{"kind":"offer","card":{"name":"Test A","game":"Pokemon","binder":"Secret test"}}');
 select id into g from pn_collect.posts where owner=a and kind='offer';
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.pn_collector('load')#>>'{library,cards}'<>'[]' then raise exception 'Private data';end if;
 perform public.pn_collector('join','{"adult":true}');
 result:=public.pn_collector('post','{"kind":"offer","card":{"name":"Test B","game":"Pokemon"}}');
 if result::text like '%Secret test%' or result::text like '%"price": 2%' then raise exception 'Leak';end if;
 select id into t from pn_collect.posts where owner=b;
 perform set_config('request.jwt.claim.sub',a::text,true);
 result:=public.pn_collector('propose',jsonb_build_object('give',g,'take',t));
 did:=(result#>>'{deals,0,id}')::uuid;
 v:=jsonb_build_object('id',did,'version',result#>>'{deals,0,updated}');
 perform set_config('request.jwt.claim.sub',c::text,true);
 begin perform public.pn_collector('accept',v);raise exception 'Third party access';exception when no_data_found then null;end;
 perform public.pn_collector('join','{"adult":true}');
 perform public.pn_collector('post','{"kind":"offer","card":{"name":"Test C","game":"Pokemon"}}');
 perform public.pn_collector('propose',jsonb_build_object('give',(select id from pn_collect.posts where owner=c),'take',t));
 perform set_config('request.jwt.claim.sub',b::text,true);
 result:=public.pn_collector('accept',v);
 if exists(select 1 from pn_collect.posts where id in(g,t) and listed) or exists(select 1 from pn_collect.deals where deals.a=c and phase<>'cancelled') then raise exception 'Double reserve';end if;
 v:=jsonb_build_object('id',did,'version',(select updated from pn_collect.deals where id=did),'when',((now()+interval '1 day') at time zone 'America/Chicago'));
 perform public.pn_collector('schedule',v);
 perform set_config('request.jwt.claim.sub',a::text,true);
 perform public.pn_collector('confirm',jsonb_build_object('id',did,'version',(select updated from pn_collect.deals where id=did)));
 perform set_config('request.jwt.claim.sub',s::text,true);
 perform public.pn_collector('approve',jsonb_build_object('id',did,'version',(select updated from pn_collect.deals where id=did)));
 perform public.pn_collector('finish',jsonb_build_object('id',did,'version',(select updated from pn_collect.deals where id=did)));
 if not exists(select 1 from pn_collect.deals where id=did and phase='completed') then raise exception 'Not complete';end if;
end $$;
select 'passed' result;
