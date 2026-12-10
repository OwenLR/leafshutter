create table public.plants (
  id uuid primary key default gen_random_uuid(),
  -- Lowercase "genus species", so "Bellis perennis L." and "bellis perennis" match.
  scientific_name text not null unique check (scientific_name = lower(scientific_name)),
  common_name text,
  -- null means "we asked Perenual and it has no match", so we don't ask again.
  care_json jsonb,
  updated_at timestamptz not null default now()
);

alter table public.plants enable row level security;

create policy "Anyone can read plants"
  on public.plants for select
  to anon, authenticated
  using (true);

grant select on public.plants to anon, authenticated;
grant select, insert, update on public.plants to service_role;