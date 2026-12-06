begin;

create table public.discussions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  original_language text not null check (original_language in ('en','my','th','unknown')),
  is_anonymous boolean not null,
  public_author_name text,
  status text not null default 'published' check (status in ('published','hidden')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  created_at timestamptz not null default now(),
  check ((is_anonymous and public_author_name is null) or
    (not is_anonymous and char_length(btrim(public_author_name)) between 1 and 100 and public_author_name is not null))
);
create table public.replies (
  id uuid primary key default gen_random_uuid(),
  discussion_id uuid not null references public.discussions(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  original_language text not null check (original_language in ('en','my','th','unknown')),
  is_anonymous boolean not null,
  public_author_name text,
  status text not null default 'published' check (status in ('published','hidden')),
  content_version bigint not null default 1 check (content_version between 1 and 9007199254740991),
  created_at timestamptz not null default now(),
  check ((is_anonymous and public_author_name is null) or
    (not is_anonymous and char_length(btrim(public_author_name)) between 1 and 100 and public_author_name is not null))
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  target_type text not null check (target_type in ('discussion','reply','opportunity')),
  target_id uuid not null,
  reason_code text not null check (reason_code in ('harassment','privacy','unsafe','spam','other')),
  details text check (char_length(btrim(details)) between 1 and 1000),
  status text not null default 'open' check (status in ('open','dismissed','hidden')),
  created_at timestamptz not null default now()
);
create index discussions_feed_idx on public.discussions(status,created_at desc,id);
create index replies_parent_idx on public.replies(discussion_id,status,created_at desc,id);
create unique index reports_open_unique on public.reports(reporter_id,target_type,target_id) where status = 'open';
create index reports_queue_idx on public.reports(status,created_at,id);
create index reports_owner_idx on public.reports(reporter_id,created_at desc,id);
alter table public.discussions enable row level security;
alter table public.replies enable row level security;
alter table public.reports enable row level security;
revoke all on public.discussions, public.replies, public.reports from public,anon,authenticated,service_role;
grant select,insert on public.discussions,public.replies,public.reports to service_role;
-- Immutable text, identity and version: no editing/deletion in the prototype.
grant update(status) on public.discussions,public.replies,public.reports to service_role;

create view public.public_discussions with (security_invoker = true) as
  select id,title,body,original_language,is_anonymous,public_author_name,created_at
  from public.discussions where status = 'published';
create view public.public_replies with (security_invoker = true) as
  select r.id,r.discussion_id,r.body,r.original_language,r.is_anonymous,r.public_author_name,r.created_at
  from public.replies r join public.discussions d on d.id = r.discussion_id
  where r.status = 'published' and d.status = 'published';
revoke all on public.public_discussions,public.public_replies from public,anon,authenticated,service_role;
grant select on public.public_discussions,public.public_replies to service_role;

create function public.submit_support_post(p_actor uuid,p_parent uuid,p_title text,p_body text,p_language text,p_anonymous boolean,p_name text)
returns table(id uuid,status text) language plpgsql security invoker set search_path = '' as $$
begin
  if p_parent is not null then
    -- SHARE conflicts with moderation UPDATE; check and insertion commit together.
    perform 1 from public.discussions d where d.id = p_parent and d.status = 'published' for share;
    if not found then raise exception 'Parent unavailable' using errcode = 'P0002'; end if;
  end if;
  insert into public.profiles(id,display_name) values(p_actor,'Student') on conflict on constraint profiles_pkey do nothing;
  if p_parent is null then
    return query insert into public.discussions(author_id,title,body,original_language,is_anonymous,public_author_name)
      values(p_actor,btrim(p_title),btrim(p_body),p_language,p_anonymous,case when p_anonymous then null else btrim(p_name) end)
      returning discussions.id,discussions.status;
  else
    return query insert into public.replies(discussion_id,author_id,body,original_language,is_anonymous,public_author_name)
      values(p_parent,p_actor,btrim(p_body),p_language,p_anonymous,case when p_anonymous then null else btrim(p_name) end)
      returning replies.id,replies.status;
  end if;
end;
$$;

-- One snapshot for parent + children; callers never assemble replies across a parent hide.
create function public.read_support_discussion(p_id uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('discussion',to_jsonb(d) - 'created_at','replies',
    coalesce((select jsonb_agg(to_jsonb(r) - 'created_at') from
      (select * from public.public_replies where discussion_id = d.id order by created_at desc,id limit 100) r),'[]'::jsonb))
  from public.public_discussions d where d.id = p_id;
$$;

-- Locks prevent reporting a parent concurrently hidden by another review.
-- Every report mutation acquires the same target advisory lock before report-row locks.
create function public.lock_report_target(p_type text,p_id uuid,p_visible boolean) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare v_parent uuid; v_company uuid;
begin
  if p_type = 'discussion' then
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
      perform 1 from public.companies c where c.id = v_company and (not p_visible or c.is_published) for share;
      if not found then return false; end if;
    end if;
    perform 1 from public.opportunities o where o.id = p_id and (not p_visible or o.status = 'approved') for update;
    return found;
  end if;
  return false;
end;
$$;

create function public.submit_content_report(p_actor uuid,p_type text,p_target uuid,p_reason text,p_details text)
returns table(id uuid,status text) language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_type || p_target::text,0));
  if not public.lock_report_target(p_type,p_target,true) then raise exception 'Target unavailable' using errcode = 'P0002'; end if;
  insert into public.profiles(id,display_name) values(p_actor,'Student') on conflict on constraint profiles_pkey do nothing;
  return query insert into public.reports(reporter_id,target_type,target_id,reason_code,details)
    values(p_actor,p_type,p_target,p_reason,nullif(btrim(p_details),'')) returning reports.id,reports.status;
end;
$$;

create function public.review_content_report(p_actor uuid,p_id uuid,p_action text)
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
    if v_type = 'discussion' then update public.discussions set status = 'hidden' where discussions.id = v_target;
    elsif v_type = 'reply' then update public.replies set status = 'hidden' where replies.id = v_target;
    elsif v_type = 'opportunity' then update public.opportunities set status = 'hidden' where opportunities.id = v_target;
    end if;
  end if;
  v_status := case when p_action = 'hide' then 'hidden' else 'dismissed' end;
  return query update public.reports r set status = v_status where r.id = p_id and r.status = 'open' returning r.id,r.status;
end;
$$;

revoke all on function public.submit_support_post(uuid,uuid,text,text,text,boolean,text),public.read_support_discussion(uuid),public.lock_report_target(text,uuid,boolean),public.submit_content_report(uuid,text,uuid,text,text),public.review_content_report(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.submit_support_post(uuid,uuid,text,text,text,boolean,text),public.read_support_discussion(uuid),public.lock_report_target(text,uuid,boolean),public.submit_content_report(uuid,text,uuid,text,text),public.review_content_report(uuid,uuid,text) to service_role;

-- Reports are polymorphic: existence is checked under locks in service-only RPCs.
-- No app-role DELETE grants on any target; hard deletion/cleanup is out of prototype scope.
commit;
