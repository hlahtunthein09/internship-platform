begin;

create table public.admin_memberships (
  user_id uuid primary key references auth.users(id) on delete restrict,
  granted_at timestamptz not null default now()
);
alter table public.admin_memberships enable row level security;
revoke all on public.admin_memberships from public, anon, authenticated, service_role;
grant select on public.admin_memberships to service_role;

-- Server-only invoker functions: authenticated identity is supplied by verified
-- server services, never by a public client. No definer or unprivileged RPC access.
grant insert on public.profiles to service_role;
grant update (display_name) on public.profiles to service_role;
grant insert on public.experiences to service_role;
grant update (status) on public.experiences to service_role;

create function public.submit_experience(
  p_actor uuid, p_company uuid, p_body text, p_language text,
  p_anonymous boolean, p_period text, p_display_name text
) returns table (id uuid, status text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_name text;
begin
  if p_anonymous is null or (not p_anonymous and
    (p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 100)) then
    raise exception 'Invalid attribution' using errcode = '22023';
  end if;
  insert into public.profiles (id, display_name)
    values (p_actor, coalesce(nullif(btrim(p_display_name), ''), 'Student'))
    on conflict on constraint profiles_pkey do nothing;
  if not p_anonymous then
    update public.profiles set display_name = btrim(p_display_name) where profiles.id = p_actor;
  end if;
  select display_name into strict v_name from public.profiles where profiles.id = p_actor;
  return query insert into public.experiences
    (company_id, author_id, body, original_language, is_anonymous, public_author_name, occurred_period, status)
    select p_company, p_actor, btrim(p_body), p_language, p_anonymous,
      case when p_anonymous then null else v_name end, nullif(btrim(p_period), ''), 'pending'
    from public.companies c where c.id = p_company and c.is_published
    returning experiences.id, experiences.status;
  if not found then raise exception 'Company unavailable' using errcode = 'P0002'; end if;
end;
$$;

create function public.moderate_experience(
  p_actor uuid, p_id uuid, p_action text, p_expected_status text, p_expected_version bigint
) returns table (id uuid, status text, content_version bigint)
language plpgsql security invoker set search_path = '' as $$
declare
  v_status text;
begin
  -- Check membership again in the update snapshot; no metadata role claims.
  perform 1 from public.admin_memberships m where m.user_id = p_actor;
  if not found then raise exception 'Admin required' using errcode = '42501'; end if;
  v_status := case
    when p_action = 'approve' and p_expected_status = 'pending' then 'approved'
    when p_action = 'reject' and p_expected_status = 'pending' then 'rejected'
    when p_action = 'hide' and p_expected_status = 'approved' then 'hidden'
    else null end;
  if v_status is null then raise exception 'Invalid transition' using errcode = '40001'; end if;
  return query update public.experiences e set status = v_status
    where e.id = p_id and e.status = p_expected_status and e.content_version = p_expected_version
      and exists (select 1 from public.admin_memberships m where m.user_id = p_actor)
    returning e.id, e.status, e.content_version;
  if not found then raise exception 'Stale decision' using errcode = '40001'; end if;
end;
$$;

revoke all on function public.submit_experience(uuid,uuid,text,text,boolean,text,text)
  from public, anon, authenticated;
revoke all on function public.moderate_experience(uuid,uuid,text,text,bigint)
  from public, anon, authenticated;
grant execute on function public.submit_experience(uuid,uuid,text,text,boolean,text,text) to service_role;
grant execute on function public.moderate_experience(uuid,uuid,text,text,bigint) to service_role;

commit;
