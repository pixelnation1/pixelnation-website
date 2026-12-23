begin;
create table public.wholesale_labels (
  job_id uuid primary key references public.wholesale_jobs(id) on delete cascade,
  pdf text not null check (length(pdf) between 8 and 819200),
  tracking text not null check (length(tracking) between 6 and 50),
  uploaded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.wholesale_labels enable row level security;
revoke all on public.wholesale_labels from public,anon,authenticated;
grant select,insert,update,delete on public.wholesale_labels to service_role;
commit;
