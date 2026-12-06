-- Focused VS-05 integrity/visibility checks. All fixtures roll back.
begin;
do $$
declare
  v_actor uuid;
  v_company uuid;
  v_id uuid;
  v_role text;
begin
  select id into strict v_actor from auth.users
    where email = 'vs03.student-a@example.invalid'
    and raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs03-student-a-v1"}'::jsonb;
  if not (select relrowsecurity from pg_class where oid = 'public.opportunities'::regclass) then
    raise exception 'Missing RLS';
  end if;
  foreach v_role in array array['anon','authenticated'] loop
    if has_table_privilege(v_role,'public.opportunities','SELECT,INSERT,UPDATE,DELETE')
      or has_table_privilege(v_role,'public.public_opportunities','SELECT')
      or has_function_privilege(v_role,'public.submit_opportunity(uuid,uuid,text,text,text,text,date,date,date)','EXECUTE')
      or has_function_privilege(v_role,'public.moderate_opportunity(uuid,uuid,text,text,bigint)','EXECUTE') then
      raise exception 'Unexpected unprivileged access';
    end if;
  end loop;
  if has_column_privilege('service_role','public.opportunities','author_id','UPDATE')
    or has_column_privilege('service_role','public.opportunities','summary','UPDATE')
    or not has_column_privilege('service_role','public.opportunities','status','UPDATE') then
    raise exception 'Unexpected source update privileges';
  end if;
  insert into public.companies(name,industry,location,summary,is_published)
    values('VS05 rollback-only company','Synthetic','Synthetic','Rollback-only test',true) returning id into v_company;
  insert into public.opportunities(author_id,company_id,title,summary,source_url,status,deadline)
    values(v_actor,v_company,'VS05 rollback-only opportunity','Synthetic','https://example.invalid/rollback','approved',date '2000-01-01') returning id into v_id;
  if not exists(select 1 from public.public_opportunities where id = v_id) then raise exception 'Approved visible fixture missing'; end if;
  update public.companies set is_published = false where id = v_company;
  if exists(select 1 from public.public_opportunities where id = v_id) then raise exception 'Unpublished parent leak'; end if;
  begin
    perform public.submit_opportunity(v_actor,v_company,'Denied','Synthetic',null,'https://example.invalid/rollback',null,null,null);
    raise exception 'Hidden company submission allowed';
  exception when no_data_found then null; end;
  update public.opportunities set company_id = null where id = v_id;
  if not exists(select 1 from public.public_opportunities where id = v_id) then raise exception 'Unlinked approved fixture missing'; end if;
  update public.opportunities set status = 'hidden' where id = v_id;
  if exists(select 1 from public.public_opportunities where id = v_id) then raise exception 'Hidden listing leak'; end if;
  begin
    update public.opportunities set source_url = 'javascript:bad' where id = v_id;
    raise exception 'Unsafe source allowed';
  exception when check_violation then null; end;
  begin
    update public.opportunities set author_id = gen_random_uuid() where id = v_id;
    raise exception 'Invented author allowed';
  exception when foreign_key_violation then null; end;
end;
$$;
rollback;
