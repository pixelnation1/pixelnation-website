begin;
create table public.print_lab_products (
 id uuid primary key, product jsonb not null check(jsonb_typeof(product)='object'),
 sku text generated always as (upper(product->>'sku')) stored not null unique,
 units integer not null default 0 check(units between 0 and 1000000),
 version integer not null default 1, actor uuid not null, updated_at timestamptz not null default now()
);
create table public.print_lab_photos (
 id uuid primary key, product_id uuid not null references public.print_lab_products,
 webp text not null check(length(webp) between 1 and 750000)
);
create index print_lab_photos_owner on public.print_lab_photos(product_id);
create table public.print_lab_unit_moves (
 id uuid primary key, product_id uuid not null references public.print_lab_products, actor uuid not null,
 reason text not null check(reason in ('Opening count','Printed','Sale','Damaged','Correction +','Correction −')),
 delta integer not null check(abs(delta) between 1 and 9999),
 balance integer not null check(balance>=0), note text not null, cost bigint not null check(cost>=0),
 price integer not null check(price>=0), fees integer not null check(fees>=0),created_at timestamptz not null default now(),
 check((delta>0)=(reason in ('Opening count','Printed','Correction +'))),
 check((reason='Sale')=(price>0))
);
create index print_lab_units_history on public.print_lab_unit_moves(product_id,created_at desc);
alter table public.print_lab_products enable row level security;
alter table public.print_lab_photos enable row level security;
alter table public.print_lab_unit_moves enable row level security;
revoke all on public.print_lab_products,public.print_lab_photos,public.print_lab_unit_moves from public,anon,authenticated,service_role;
grant select,insert,update on public.print_lab_products to service_role;
grant select,insert,delete on public.print_lab_photos to service_role;
grant select,insert on public.print_lab_unit_moves to service_role;

create function public.print_lab_product_write(pid uuid, expected integer, who_id uuid, details jsonb, images jsonb, movement jsonb)
returns void language plpgsql security invoker set search_path='' as $$
declare current_row public.print_lab_products; photo text;
begin
 if not exists(select 1 from public.print_lab_admins a join public.profiles p on p.id=a.user_id where a.user_id=who_id and p.account_status='active') then raise insufficient_privilege; end if;
 if expected=0 and movement is null then
   insert into public.print_lab_products(id,product,actor) values(pid,details,who_id);
 else
   select * into current_row from public.print_lab_products where id=pid for update;
   if not found or current_row.version is distinct from expected then raise exception 'Stale product' using errcode='40001'; end if;
   if movement is not null then
     if current_row.product->>'archived'='true' or (movement->>'reason'='Opening count' and exists(select from public.print_lab_unit_moves where product_id=pid)) then raise check_violation; end if;
     update public.print_lab_products set units=units+(movement->>'delta')::int,version=version+1,actor=who_id,updated_at=now() where id=pid returning * into current_row;
     insert into public.print_lab_unit_moves(id,product_id,actor,reason,delta,balance,note,cost,price,fees)
     values((movement->>'id')::uuid,pid,who_id,movement->>'reason',(movement->>'delta')::int,current_row.units,movement->>'note',(movement->>'cost')::bigint,(movement->>'price')::int,(movement->>'fees')::int);
     return;
   end if;
   if current_row.units>0 and details->>'archived'='true' then raise check_violation; end if;
   update public.print_lab_products set product=details,version=version+1,actor=who_id,updated_at=now() where id=pid;
 end if;
 for photo in select jsonb_array_elements_text(details->'photos') loop
   if left(photo,1)='/' then continue; end if;
   if images ? photo then
     insert into public.print_lab_photos(id,product_id,webp) values(photo::uuid,pid,images->>photo);
   elsif not exists(select from public.print_lab_photos where product_id=pid and id=photo::uuid) then raise check_violation; end if;
 end loop;
 delete from public.print_lab_photos where product_id=pid and not ((details->'photos') ? id::text);
end; $$;
revoke all on function public.print_lab_product_write(uuid,integer,uuid,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.print_lab_product_write(uuid,integer,uuid,jsonb,jsonb,jsonb) to service_role;
commit;
