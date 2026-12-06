begin;

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  summary text not null check (char_length(btrim(summary)) between 1 and 2000),
  requirements text check (char_length(btrim(requirements)) between 1 and 2000),
  source_url text not null check (char_length(source_url) <= 2000 and source_url ~* '^https?://[^/@[:space:]]+([/?#][^[:space:]]*)?$' and position(chr(92) in source_url) = 0),
  source_date date check (source_date >= date '1900-01-01' and source_date <= (now() at time zone 'UTC')::date),
  deadline date check (deadline >= date '1900-01-01'),
  last_checked_at date check (last_checked_at >= date '1900-01-01' and last_checked_at <= (now() at time zone 'UTC')::date),
  status text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  created_at timestamptz not null default now()
);
create index opportunities_public_idx on public.opportunities(status, created_at desc, id);
create index opportunities_author_idx on public.opportunities(author_id, created_at desc, id);
create index opportunities_company_idx on public.opportunities(company_id);
alter table public.opportunities enable row level security;
revoke all on public.opportunities from public, anon, authenticated, service_role;
grant select, insert on public.opportunities to service_role;
-- App source fields and authors are immutable. Only conditional moderation changes status.
grant update(status) on public.opportunities to service_role;

-- No author mapping or moderation metadata in this public-read projection.
-- Invoker view preserves base-table privilege checks; only server service can read.
create view public.public_opportunities with (security_invoker = true) as
  select o.id,o.company_id,o.title,o.summary,o.requirements,o.source_url,o.source_date,o.deadline,o.last_checked_at,o.created_at
  from public.opportunities o left join public.companies c on c.id = o.company_id
  where o.status = 'approved' and (o.company_id is null or c.is_published);
revoke all on public.public_opportunities from public, anon, authenticated, service_role;
grant select on public.public_opportunities to service_role;

create function public.submit_opportunity(
  p_actor uuid, p_company uuid, p_title text, p_summary text, p_requirements text,
  p_source_url text, p_source_date date, p_deadline date, p_last_checked_at date
) returns table(id uuid, status text)
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.profiles(id,display_name) values(p_actor,'Student')
    on conflict on constraint profiles_pkey do nothing;
  return query insert into public.opportunities
    (author_id,company_id,title,summary,requirements,source_url,source_date,deadline,last_checked_at,status)
    select p_actor,p_company,btrim(p_title),btrim(p_summary),nullif(btrim(p_requirements),''),
      p_source_url,p_source_date,p_deadline,p_last_checked_at,'pending'
    where p_company is null or exists(select 1 from public.companies c where c.id = p_company and c.is_published)
    returning opportunities.id,opportunities.status;
  if not found then raise exception 'Company unavailable' using errcode = 'P0002'; end if;
end;
$$;
create function public.moderate_opportunity(
  p_actor uuid,p_id uuid,p_action text,p_expected_status text,p_expected_version bigint
) returns table(id uuid,status text,content_version bigint)
language plpgsql security invoker set search_path = '' as $$
declare v_status text;
begin
  if not exists(select 1 from public.admin_memberships m where m.user_id = p_actor) then
    raise exception 'Admin required' using errcode = '42501';
  end if;
  if p_action = 'approve' and exists(select 1 from public.opportunities o where o.id = p_id and o.author_id = p_actor) then
    raise exception 'Self approval forbidden' using errcode = '42501';
  end if;
  v_status := case when p_action = 'approve' and p_expected_status = 'pending' then 'approved'
    when p_action = 'reject' and p_expected_status = 'pending' then 'rejected'
    when p_action = 'hide' and p_expected_status = 'approved' then 'hidden' else null end;
  if v_status is null then raise exception 'Invalid transition' using errcode = '40001'; end if;
  return query update public.opportunities o set status = v_status
    where o.id = p_id and o.status = p_expected_status and o.content_version = p_expected_version
      and exists(select 1 from public.admin_memberships m where m.user_id = p_actor)
      and (p_action <> 'approve' or o.author_id <> p_actor)
      and (p_action <> 'approve' or o.company_id is null or exists(select 1 from public.companies c where c.id = o.company_id and c.is_published))
    returning o.id,o.status,o.content_version;
  if not found then raise exception 'Stale decision' using errcode = '40001'; end if;
end;
$$;
revoke all on function public.submit_opportunity(uuid,uuid,text,text,text,text,date,date,date) from public,anon,authenticated;
revoke all on function public.moderate_opportunity(uuid,uuid,text,text,bigint) from public,anon,authenticated;
grant execute on function public.submit_opportunity(uuid,uuid,text,text,text,text,date,date,date) to service_role;
grant execute on function public.moderate_opportunity(uuid,uuid,text,text,bigint) to service_role;

commit;
