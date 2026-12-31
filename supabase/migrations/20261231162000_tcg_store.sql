create table public.tcg_editors(user_id uuid primary key references auth.users(id) on delete cascade);
create table public.tcg_store(
 slug text primary key check(slug ~ '^[a-z0-9-]{1,90}$'),
 title text not null check(length(title) between 2 and 100),
 description text not null check(length(description) between 5 and 500),
 game text not null,
 kind text not null check(kind in ('sealed','singles','accessories','preorders','banner')),
 featured boolean not null default false,
 published boolean not null default true,
 version integer not null default 1,
 cents integer check(cents>0),
 image text,
 updated_at timestamptz not null default now()
);
alter table public.tcg_store enable row level security;
alter table public.tcg_editors enable row level security;
revoke all on public.tcg_store,public.tcg_editors from public,anon,authenticated;
grant select,insert,update on public.tcg_store to service_role;
grant select on public.tcg_editors to service_role;
insert into public.tcg_editors select user_id from public.print_lab_admins where (select count(*) from public.print_lab_admins)=1;
insert into public.tcg_store(slug,title,description,game,kind,featured,image) values
('banner-magic','Build your next Commander deck','Explore Magic singles, sealed decks and gear for your next game night.','magic','banner',true,null),
('banner-pokemon','Find your next Pokémon set','Ask us about Elite Trainer Boxes and booster bundles for pickup in Emporia.','pokemon','banner',false,null),
('foundations-play-booster','Foundations Play Booster','A Magic pack for drafting or adding to your collection. Tell us how many packs you need.','magic','sealed',true,null),
('commander-bloomburrow','Bloomburrow Commander Deck','Choose Animated Army, Family Matters, Peace Offering or Squirreled Away in your request.','magic','sealed',true,null),
('shock-lands','Shock lands','Looking for a specific dual land? Include the card name, set, finish and condition you want.','magic','singles',false,null),
('surging-sparks-etb','Surging Sparks Elite Trainer Box','A sealed Pokémon Scarlet & Violet Elite Trainer Box. Ask about pickup timing and pricing.','pokemon','sealed',true,null),
('pokemon-151-bundle','151 Booster Bundle','A sealed Scarlet & Violet—151 bundle. Specify your preferred language when you ask.','pokemon','sealed',false,null),
('pikachu','Pikachu','Send the set and collector number so we can check for the exact printing you collect.','pokemon','singles',false,null),
('lorcana-first-chapter','The First Chapter Starter Deck','Tell us your preferred ink pairing when requesting a Disney Lorcana starter deck.','lorcana','sealed',false,null),
('romance-dawn','Romance Dawn Booster Pack','Ask about an OP-01 pack and specify English or Japanese.','one-piece','sealed',false,null),
('origins-booster','Origins Booster Pack','Request a sealed Riftbound Origins pack or ask about a full display.','riftbound','sealed',false,null),
('magic-next','Upcoming Magic releases','Tell us the set and product format you want. We confirm allocation before accepting a preorder.','magic','preorders',false,null),
('pokemon-next','Upcoming Pokémon releases','Request a set, box type and quantity. We confirm allocation before accepting a preorder.','pokemon','preorders',false,null),
('forest-deck-box','Forest deck box','A custom Print Lab build. Include card count, sleeves and preferred colors.','magic','accessories',true,'/images/prints/tabletop/forest.jpg'),
('island-deck-box','Island deck box','Personalize your storage for game night. Send your sleeve type and deck size.','magic','accessories',false,'/images/prints/tabletop/island.jpg');
