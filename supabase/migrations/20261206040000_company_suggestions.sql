begin;
create table public.company_suggestions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  location text not null check (char_length(btrim(location)) between 1 and 200),
  website_url text check (char_length(website_url) <= 2000 and website_url ~* '^https?://[^/@[:space:]]+([/?#][^[:space:]]*)?$' and position(chr(92) in website_url) = 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  resolved_company_id uuid references public.companies(id) on delete restrict,
  created_at timestamptz not null default now(),
  check ((status = 'approved') = (resolved_company_id is not null))
);
create index company_suggestions_queue_idx on public.company_suggestions(status,created_at,id);
create index company_suggestions_author_idx on public.company_suggestions(author_id,created_at desc,id);
alter table public.company_suggestions enable row level security;
revoke all on public.company_suggestions from public,anon,authenticated,service_role;
grant select,insert on public.company_suggestions to service_role;
-- Neither application role nor submitter can edit source, status or resolved mapping.
-- Decisions are available only through the guarded atomic function below.
create view public.company_suggestion_feedback with (security_invoker = true) as
  select s.id,s.author_id,s.name,s.location,s.website_url,s.status,s.content_version,s.created_at,
    case when c.is_published then s.resolved_company_id else null end as resolved_company_id
  from public.company_suggestions s left join public.companies c on c.id = s.resolved_company_id;
revoke all on public.company_suggestion_feedback from public,anon,authenticated,service_role;
grant select on public.company_suggestion_feedback to service_role;

create function public.submit_company_suggestion(p_actor uuid,p_name text,p_location text,p_website text)
returns table(id uuid,status text) language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.profiles(id,display_name) values(p_actor,'Student') on conflict on constraint profiles_pkey do nothing;
  return query insert into public.company_suggestions(author_id,name,location,website_url)
    values(p_actor,btrim(p_name),btrim(p_location),p_website) returning company_suggestions.id,company_suggestions.status;
end;
$$;

create function public.company_suggestion_matches(p_id uuid)
returns table(id uuid,name text,location text,is_published boolean)
language sql stable security invoker set search_path = '' as $$
  select c.id,c.name,c.location,c.is_published from public.companies c
  join public.company_suggestions s on s.id = p_id and lower(btrim(c.name)) = lower(btrim(s.name))
  order by (lower(btrim(c.location)) = lower(btrim(s.location))) desc,c.name,c.location,c.id limit 20;
$$;

-- Narrow elevation for company INSERT and parent row locks. No company grants change.
-- Actor comes from the verified server session; direct anon/auth execution is denied.
create function public.decide_company_suggestion(p_actor uuid,p_id uuid,p_action text,p_expected_version bigint,
  p_company uuid,p_industry text,p_summary text,p_source text)
returns table(id uuid,status text,resolved_company_id uuid)
language plpgsql security definer set search_path = '' as $$
declare v_s public.company_suggestions%rowtype; v_company uuid;
begin
  if not exists(select 1 from public.admin_memberships m where m.user_id = p_actor) then
    raise exception 'Admin required' using errcode = '42501';
  end if;
  if p_action is null or p_action not in ('create','link','reject') then raise exception 'Invalid decision' using errcode = '22023'; end if;
  select s.* into v_s from public.company_suggestions s
    where s.id = p_id and s.status = 'pending' and s.content_version = p_expected_version for update;
  if not found then raise exception 'Stale decision' using errcode = '40001'; end if;
  if p_action <> 'reject' and v_s.author_id = p_actor then raise exception 'Self approval denied' using errcode = '42501'; end if;
  if p_action = 'link' then
    if p_company is null or p_industry is not null or p_summary is not null or p_source is not null then
      raise exception 'Invalid link fields' using errcode = '22023';
    end if;
    select c.id into v_company from public.companies c where c.id = p_company and c.is_published for share;
    if not found then raise exception 'Published company required' using errcode = 'P0002'; end if;
  elsif p_action = 'create' then
    if p_company is not null or p_industry is null or char_length(btrim(p_industry)) not between 1 and 100
      or p_summary is null or char_length(btrim(p_summary)) not between 1 and 2000
      or (p_source is not null and (char_length(p_source) > 2000 or p_source !~* '^https?://[^/@[:space:]]+([/?#][^[:space:]]*)?$' or position(chr(92) in p_source) > 0)) then
      raise exception 'Invalid company fields' using errcode = '22023';
    end if;
    -- Existing companies_identity_key enforces normalized name/locality across all
    -- suggestions. Concurrent duplicate creation raises 23505 and rolls back this
    -- entire decision: the losing suggestion remains pending for explicit linking.
    insert into public.companies(name,location,website_url,industry,summary,source_url,is_published)
      values(v_s.name,v_s.location,v_s.website_url,btrim(p_industry),btrim(p_summary),p_source,true) returning companies.id into v_company;
  else
    if p_company is not null or p_industry is not null or p_summary is not null or p_source is not null then
      raise exception 'Invalid rejection fields' using errcode = '22023';
    end if;
  end if;
  return query update public.company_suggestions s
    set status = case when p_action = 'reject' then 'rejected' else 'approved' end,resolved_company_id = v_company
    where s.id = p_id and s.status = 'pending' and s.content_version = p_expected_version
    returning s.id,s.status,s.resolved_company_id;
end;
$$;
alter function public.decide_company_suggestion(uuid,uuid,text,bigint,uuid,text,text,text) owner to postgres;
revoke all on function public.submit_company_suggestion(uuid,text,text,text),public.company_suggestion_matches(uuid),public.decide_company_suggestion(uuid,uuid,text,bigint,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_company_suggestion(uuid,text,text,text),public.company_suggestion_matches(uuid),public.decide_company_suggestion(uuid,uuid,text,bigint,uuid,text,text,text) to service_role;
commit;
