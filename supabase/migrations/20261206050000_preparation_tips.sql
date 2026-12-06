begin;
create table public.preparation_tips (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  original_language text not null check (original_language in ('en','my','th','unknown')),
  is_anonymous boolean not null,
  public_author_name text,
  status text not null default 'published' check (status in ('published','hidden')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  created_at timestamptz not null default now(),
  check ((is_anonymous and public_author_name is null) or
    (not is_anonymous and public_author_name is not null and char_length(btrim(public_author_name)) between 1 and 100))
);
create index preparation_tips_public_idx on public.preparation_tips(status,created_at desc,id);
create index preparation_tips_author_idx on public.preparation_tips(author_id,created_at desc,id);
alter table public.preparation_tips enable row level security;
revoke all on public.preparation_tips from public,anon,authenticated,service_role;
grant select,insert on public.preparation_tips to service_role;
grant update(status) on public.preparation_tips to service_role;
create view public.public_preparation_tips with (security_invoker = true) as
  select id,body,original_language,is_anonymous,public_author_name,created_at
  from public.preparation_tips where status = 'published';
revoke all on public.public_preparation_tips from public,anon,authenticated,service_role;
grant select on public.public_preparation_tips to service_role;
create function public.submit_preparation_tip(p_actor uuid,p_body text,p_language text,p_anonymous boolean,p_name text)
returns table(id uuid,status text) language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.profiles(id,display_name) values(p_actor,'Student') on conflict on constraint profiles_pkey do nothing;
  return query insert into public.preparation_tips(author_id,body,original_language,is_anonymous,public_author_name)
    values(p_actor,btrim(p_body),p_language,p_anonymous,case when p_anonymous then null else btrim(p_name) end)
    returning preparation_tips.id,preparation_tips.status;
end;
$$;
revoke all on function public.submit_preparation_tip(uuid,text,text,boolean,text) from public,anon,authenticated;
grant execute on function public.submit_preparation_tip(uuid,text,text,boolean,text) to service_role;
-- Preserve the existing report types and add only the preparation tip target.
alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check check (target_type in ('discussion','reply','opportunity','preparation_tip'));
-- Existing invoker dispatch/review behavior and service-only grants are retained.
create or replace function public.lock_report_target(p_type text,p_id uuid,p_visible boolean) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare v_parent uuid; v_company uuid;
begin
  if p_type = 'preparation_tip' then
    perform 1 from public.preparation_tips t where t.id = p_id and (not p_visible or t.status = 'published') for update;
    return found;
  elsif p_type = 'discussion' then
    perform 1 from public.discussions d where d.id = p_id and (not p_visible or d.status = 'published') for update;
    return found;
  elsif p_type = 'reply' then
    select r.discussion_id into v_parent from public.replies r where r.id = p_id;
    if not found then return false; end if;
    perform 1 from public.discussions d where d.id = v_parent and (not p_visible or d.status = 'published') for share;
    if not found then return false; end if;
    perform 1 from public.replies r where r.id = p_id and (not p_visible or r.status = 'published') for update;
    return found;
  elsif p_type = 'opportunity' then
    select o.company_id into v_company from public.opportunities o where o.id = p_id;
    if not found then return false; end if;
    if v_company is not null then
      if not public.lock_report_company(v_company,p_visible) then return false; end if;
    end if;
    perform 1 from public.opportunities o where o.id = p_id and (not p_visible or o.status = 'approved') for update;
    return found;
  end if;
  return false;
end;
$$;

create or replace function public.review_content_report(p_actor uuid,p_id uuid,p_action text)
returns table(id uuid,status text) language plpgsql security invoker set search_path = '' as $$
declare v_type text; v_target uuid; v_status text;
begin
  if not exists(select 1 from public.admin_memberships m where m.user_id = p_actor) then raise exception 'Admin required' using errcode = '42501'; end if;
  if p_action not in ('hide','dismiss') or p_action is null then raise exception 'Invalid decision' using errcode = '40001'; end if;
  select r.target_type,r.target_id into v_type,v_target from public.reports r where r.id = p_id;
  if not found then raise exception 'Report unavailable' using errcode = 'P0002'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_type || v_target::text,0));
  perform 1 from public.reports r where r.id = p_id and r.status = 'open' for update;
  if not found then raise exception 'Stale decision' using errcode = '40001'; end if;
  if not public.lock_report_target(v_type,v_target,false) then raise exception 'Target unavailable' using errcode = 'P0002'; end if;
  if p_action = 'hide' then
    if v_type = 'preparation_tip' then update public.preparation_tips set status = 'hidden' where preparation_tips.id = v_target;
    elsif v_type = 'discussion' then update public.discussions set status = 'hidden' where discussions.id = v_target;
    elsif v_type = 'reply' then update public.replies set status = 'hidden' where replies.id = v_target;
    elsif v_type = 'opportunity' then update public.opportunities set status = 'hidden' where opportunities.id = v_target;
    end if;
  end if;
  v_status := case when p_action = 'hide' then 'hidden' else 'dismissed' end;
  return query update public.reports r set status = v_status where r.id = p_id and r.status = 'open' returning r.id,r.status;
end;
$$;

commit;
