-- F-01 only: effective application-role privileges and retained parent row lock.
-- Read/lock-only transaction, rolled back; no fixture or Auth mutations.
begin;
set local role service_role;
do $$
declare v_company uuid; v_role text;
begin
  if current_user <> 'service_role' then raise exception 'Wrong execution role'; end if;
  if not has_table_privilege(current_user,'public.companies','SELECT') or
    has_any_column_privilege(current_user,'public.companies','UPDATE') or
    has_table_privilege(current_user,'public.companies','INSERT,DELETE,TRUNCATE') then
    raise exception 'Companies must remain read-only to application role';
  end if;
  if not (select prosecdef and proowner = 'postgres'::regrole and proconfig @> array['search_path=""']
    from pg_proc where oid = 'public.lock_report_company(uuid,boolean)'::regprocedure) then
    raise exception 'Unexpected helper security configuration';
  end if;
  if (select prosecdef from pg_proc where oid = 'public.lock_report_target(text,uuid,boolean)'::regprocedure) then
    raise exception 'Dispatcher must remain invoker';
  end if;
  foreach v_role in array array['anon','authenticated'] loop
    if has_function_privilege(v_role,'public.lock_report_company(uuid,boolean)','EXECUTE') or
      has_table_privilege(v_role,'public.companies','SELECT,INSERT,UPDATE,DELETE') then
      raise exception 'Unauthorized direct access';
    end if;
  end loop;
  select id into strict v_company from public.companies where name = 'Practice Lotus Software' and is_published;
  if not public.lock_report_company(v_company,true) then raise exception 'Published parent unavailable'; end if;
  -- FOR SHARE must retain its relation lock until the caller transaction ends.
  if not exists(select 1 from pg_locks where pid = pg_backend_pid() and relation = 'public.companies'::regclass
    and mode = 'RowShareLock' and granted) then raise exception 'Parent lock not retained'; end if;
  select id into strict v_company from public.companies where name = 'Practice Hidden Studio' and not is_published;
  if public.lock_report_company(v_company,true) then raise exception 'Hidden parent allowed'; end if;
end;
$$;
rollback;
