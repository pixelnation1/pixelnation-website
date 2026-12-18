create table public.blog_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.blog_admins enable row level security;
revoke all on public.blog_admins from public, anon, authenticated;
grant select on public.blog_admins to authenticated;
grant select, insert, update, delete on public.blog_admins to service_role;
create policy blog_admins_read_own on public.blog_admins for select to authenticated
  using (user_id = (select auth.uid()));

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 1 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 180),
  description text not null default '' check (char_length(description) <= 400),
  category text not null check (category in ('Repair Tips','Behind the Bench','Tech News','TCG & Gaming','3D Printing','PixelNation Updates')),
  image text not null check (char_length(image) <= 300 and image ~ '^/images/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*\.(webp|png|jpg|jpeg|avif)$'),
  image_alt text not null default '' check (char_length(image_alt) <= 250),
  featured boolean not null default false,
  keywords text[] not null default '{}' check (cardinality(keywords) <= 20),
  intro text not null default '' check (char_length(intro) <= 6000),
  sections jsonb not null default '[]' check (jsonb_typeof(sections) = 'array' and jsonb_array_length(sections) <= 20),
  cta jsonb not null check (jsonb_typeof(cta) = 'object'),
  read_time_minutes integer not null default 1 check (read_time_minutes between 1 and 120),
  status text not null default 'draft' check (status in ('draft','scheduled','published')),
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_publication_time check ((status = 'draft' and publish_at is null) or (status in ('scheduled','published') and publish_at is not null))
);
create index blog_posts_publication_idx on public.blog_posts (status, publish_at desc);
create index blog_posts_updated_idx on public.blog_posts (updated_at desc);
alter table public.blog_posts enable row level security;
revoke all on public.blog_posts from public, anon, authenticated;
grant select on public.blog_posts to anon;
grant select, insert, update on public.blog_posts to authenticated;
grant select, insert, update, delete on public.blog_posts to service_role;

create policy blog_posts_read_published on public.blog_posts
  for select to anon, authenticated using (status in ('published','scheduled') and publish_at <= now());
create policy blog_posts_editor_read on public.blog_posts for select to authenticated
  using ((select exists (select 1 from public.blog_admins a join public.profiles p on p.id = a.user_id where a.user_id = (select auth.uid()) and p.account_status = 'active')));
create policy blog_posts_editor_insert on public.blog_posts for insert to authenticated
  with check ((select exists (select 1 from public.blog_admins a join public.profiles p on p.id = a.user_id where a.user_id = (select auth.uid()) and p.account_status = 'active')));
create policy blog_posts_editor_update on public.blog_posts for update to authenticated
  using ((select exists (select 1 from public.blog_admins a join public.profiles p on p.id = a.user_id where a.user_id = (select auth.uid()) and p.account_status = 'active')))
  with check ((select exists (select 1 from public.blog_admins a join public.profiles p on p.id = a.user_id where a.user_id = (select auth.uid()) and p.account_status = 'active')));

create function public.set_blog_updated_at() returns trigger
  language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.set_blog_updated_at() from public, anon, authenticated;
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function public.set_blog_updated_at();
