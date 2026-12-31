alter table public.inventor_inquiries add column model_supplied boolean generated always as (model is not null) stored;
