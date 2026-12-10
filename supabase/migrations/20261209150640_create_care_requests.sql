-- One row per care lookup, used to rate limit each user.
create table public.care_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index care_requests_user_created_idx
  on public.care_requests (user_id, created_at desc);

-- RLS on with no policies: the app can't touch it, only the Edge Function can.
alter table public.care_requests enable row level security;
grant select, insert on public.care_requests to service_role;