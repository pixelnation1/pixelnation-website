-- Assign only after staff verifies the student and account. Never link by submitted email.
create table public.academy_student_access (
  enrollment_id uuid primary key references public.academy_enrollments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  prepared text[] not null default '{}',
  unique (student_id, enrollment_id)
);
alter table public.academy_student_access enable row level security;
revoke all on public.academy_student_access from public, anon, authenticated;
grant select, insert, update, delete on public.academy_student_access to service_role;
