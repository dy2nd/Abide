-- Provision the single verified owner and synthetic sample privately.
-- The clients have no permission to create or modify membership.
create table public.abide_testing (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 singleton boolean not null default true unique check (singleton),
 sample jsonb not null check (jsonb_typeof(sample)='object')
);
alter table public.abide_testing enable row level security;
revoke all on public.abide_testing from public, anon, authenticated;
grant select (owner_id,sample) on public.abide_testing to authenticated;
create policy "Only the enrolled owner can read the sample"
 on public.abide_testing for select to authenticated
 using (owner_id = (select auth.uid()));
