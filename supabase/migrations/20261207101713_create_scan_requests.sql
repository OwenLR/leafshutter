create table public.scan_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index scan_requests_user_time_idx
  on public.scan_requests (user_id, created_at desc);

alter table public.scan_requests enable row level security;

-- No policies on purpose: the app can never read or write this table.
-- Only the Edge Function (service_role) can, and it needs an explicit grant.
grant select, insert on public.scan_requests to service_role;