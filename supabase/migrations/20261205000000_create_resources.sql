-- VS-01: Discovery resources table
-- Server-mediated access: RLS enabled, deny-by-default.
-- Only service_role (server privileged client) can read/write.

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

-- Unique constraint on source_url enables idempotent seed via ON CONFLICT
create unique index if not exists resources_source_url_key
  on public.resources (source_url);

-- Index for list/search queries
create index if not exists resources_published_idx
  on public.resources (is_published, category, created_at desc);

-- RLS: enabled, deny by default (no policies for anon/authenticated)
alter table public.resources enable row level security;

-- Revoke ALL access from PUBLIC, anon, authenticated (explicit deny-by-default)
revoke all on table public.resources from PUBLIC;
revoke all on table public.resources from anon;
revoke all on table public.resources from authenticated;

-- Grant only to service_role (bypasses RLS, used by server privileged client)
grant select, insert, update, delete on table public.resources to service_role;

-- Updated_at trigger — table-specific function name to avoid conflicts
create or replace function public.resources_set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Revoke execute from PUBLIC/anon/authenticated on the trigger function
revoke execute on function public.resources_set_updated_at() from PUBLIC;
revoke execute on function public.resources_set_updated_at() from anon;
revoke execute on function public.resources_set_updated_at() from authenticated;
grant execute on function public.resources_set_updated_at() to service_role;

-- Drop old trigger if it exists with generic function name
drop trigger if exists resources_set_updated_at on public.resources;

create trigger resources_set_updated_at
  before update on public.resources
  for each row execute function public.resources_set_updated_at();
