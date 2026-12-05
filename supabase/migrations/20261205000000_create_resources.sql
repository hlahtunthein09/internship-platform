-- VS-01: Discovery resources table
-- Server-mediated access: RLS enabled, no anon/authenticated grants.
-- Only service_role (server) can read/write via privileged client.

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 200),
  description text not null check (length(btrim(description)) between 1 and 2000),
  category text not null check (category in ('job-board', 'preparation', 'guide', 'networking')),
  source_url text not null check (source_url ~ '^https?://'),
  source_checked_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for list/search queries
create index if not exists resources_published_idx
  on public.resources (is_published, category, created_at desc);

-- RLS: enabled, no policies for anon/authenticated (deny by default)
alter table public.resources enable row level security;

-- Revoke all direct access from anon and authenticated
revoke all on table public.resources from anon, authenticated;

-- Grant only to service_role (bypasses RLS, used by server services)
grant select, insert, update, delete on table public.resources to service_role;

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger resources_set_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();
