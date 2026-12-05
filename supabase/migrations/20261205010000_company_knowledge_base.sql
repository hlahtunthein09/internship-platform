-- VS-02: read-only company knowledge base. Apply only with PO authorization.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  industry text not null check (char_length(btrim(industry)) between 1 and 100),
  location text not null check (char_length(btrim(location)) between 1 and 200),
  website_url text check (char_length(website_url) <= 2000 and website_url ~ '^https?://[^[:space:]]+$'),
  careers_url text check (char_length(careers_url) <= 2000 and careers_url ~ '^https?://[^[:space:]]+$'),
  summary text not null check (char_length(btrim(summary)) between 1 and 2000),
  source_url text check (char_length(source_url) <= 2000 and source_url ~ '^https?://[^[:space:]]+$'),
  last_checked_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Normalized name/locality identity; operator still checks real-world duplicates.
create unique index companies_identity_key
  on public.companies (lower(btrim(name)), lower(btrim(location)));
create index companies_public_directory_idx
  on public.companies (is_published, name, id);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict,
  is_anonymous boolean not null default true,
  public_author_name text,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  original_language text not null check (original_language in ('en', 'my', 'th', 'unknown')),
  occurred_period text check (char_length(btrim(occurred_period)) between 1 and 40),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'hidden')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  moderated_at timestamptz,
  constraint experiences_public_attribution check (
    (is_anonymous and public_author_name is null) or
    (not is_anonymous and public_author_name is not null and
      char_length(btrim(public_author_name)) between 1 and 100)
  ),
  constraint experiences_moderation_date check (
    (status = 'pending' and moderated_at is null) or
    (status <> 'pending' and moderated_at is not null)
  )
);
create index experiences_company_status_created_idx
  on public.experiences (company_id, status, created_at desc, id);
create index experiences_author_idx on public.experiences (author_id);

-- Changes to public content always invalidate its version and approval.
create function public.experiences_guard_update()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if row(new.body, new.original_language, new.occurred_period, new.company_id,
         new.is_anonymous, new.public_author_name)
     is distinct from
     row(old.body, old.original_language, old.occurred_period, old.company_id,
         old.is_anonymous, old.public_author_name) then
    new.content_version := old.content_version + 1;
    new.status := 'pending';
    new.moderated_at := null;
  else
    new.content_version := old.content_version;
    if new.status is distinct from old.status then
      new.moderated_at := case when new.status = 'pending' then null else now() end;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger experiences_guard_update before update on public.experiences
  for each row execute function public.experiences_guard_update();

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.experiences enable row level security;
-- No unprivileged policies. service_role bypasses RLS: service predicates required.
revoke all on table public.profiles, public.companies, public.experiences
  from public, anon, authenticated, service_role;
grant select on table public.profiles, public.companies, public.experiences to service_role;
revoke all on function public.experiences_guard_update() from public, anon, authenticated;
grant execute on function public.experiences_guard_update() to service_role;

commit;
