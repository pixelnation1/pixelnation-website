alter table public.tcg_orders add column user_id uuid references auth.users(id) on delete set null;
create index tcg_account on public.tcg_orders(user_id,created_at desc);
