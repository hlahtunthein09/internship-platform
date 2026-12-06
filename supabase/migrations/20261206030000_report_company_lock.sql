-- F-01: row locks require UPDATE privilege even for SELECT FOR SHARE.
-- Keep companies read-only to service_role. Elevate only this fixed row-lock operation;
-- return visibility as a boolean, never company content, and allow no writes.
begin;
create function public.lock_report_company(p_id uuid,p_visible boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.companies c where c.id = p_id and (not p_visible or c.is_published) for share;
  return found;
end;
$$;
alter function public.lock_report_company(uuid,boolean) owner to postgres;
revoke all on function public.lock_report_company(uuid,boolean) from public,anon,authenticated;
grant execute on function public.lock_report_company(uuid,boolean) to service_role;

-- The target dispatcher stays SECURITY INVOKER. Only its company-lock call changes;
-- existing parent lock duration, visibility predicates and target locks are preserved.
create or replace function public.lock_report_target(p_type text,p_id uuid,p_visible boolean) returns boolean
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
      if not public.lock_report_company(v_company,p_visible) then return false; end if;
    end if;
    perform 1 from public.opportunities o where o.id = p_id and (not p_visible or o.status = 'approved') for update;
    return found;
  end if;
  return false;
end;
$$;

commit;
