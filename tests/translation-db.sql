-- Rollback-only SQL tests. Placeholder output is explicitly NOT Google output;
-- no test source/cache/quota changes are committed or visible to other sessions.
begin;
do $$
declare
  v_id uuid;
  v_hidden uuid;
  v_version bigint;
  v_text text;
  v_count integer;
  v_before integer;
  v_success integer := 0;
  v_used integer;
  v_amount integer;
  i integer;
begin
  if not exists(select 1 from supabase_migrations.schema_migrations where version='20261206000000') then
    raise exception 'VS04 migration missing';
  end if;
  if exists(select 1 from pg_class where oid in ('public.translations'::regclass,'public.translation_usage'::regclass) and not relrowsecurity) then
    raise exception 'VS04 RLS missing';
  end if;
  if has_function_privilege('anon','public.reserve_translation_budget(text,integer)','EXECUTE') or
     has_function_privilege('authenticated','public.store_experience_translation(uuid,bigint,text,text)','EXECUTE') then
    raise exception 'Unprivileged function grant';
  end if;

  -- Dedicated uncommitted fixture; reuse only a reviewed synthetic author FK.
  insert into public.experiences(company_id,author_id,body,original_language,is_anonymous,status,moderated_at)
    select e.company_id,e.author_id,'VS04_ROLLBACK_ONLY_SOURCE','en',true,'approved',now()
    from public.experiences e join public.companies c on c.id=e.company_id
    where e.body like 'VS02_EN_APPROVED:%' and c.is_published limit 1
    returning id,content_version into strict v_id,v_version;
  v_text := public.store_experience_translation(v_id,v_version,'th','VS04_ROLLBACK_ONLY_NOT_GOOGLE');
  if v_text is distinct from 'VS04_ROLLBACK_ONLY_NOT_GOOGLE' then raise exception 'Cache insert failed'; end if;
  v_text := public.store_experience_translation(v_id,v_version,'th','VS04_DIFFERENT_NOT_GOOGLE');
  if v_text is distinct from 'VS04_ROLLBACK_ONLY_NOT_GOOGLE' then raise exception 'Immutable winner overwritten'; end if;
  select count(*) into v_count from public.translations where content_id=v_id;
  if v_count <> 1 then raise exception 'Duplicate cache key'; end if;
  if public.store_experience_translation(v_id,v_version+1,'th','VS04_STALE_NOT_GOOGLE') is not null then
    raise exception 'Stale version accepted';
  end if;
  update public.experiences set body='VS04_ROLLBACK_ONLY_VERSION2' where id=v_id;
  if public.store_experience_translation(v_id,v_version,'th','VS04_PENDING_NOT_GOOGLE') is not null then
    raise exception 'Pending changed source accepted';
  end if;
  update public.experiences set status='approved' where id=v_id;
  v_text := public.store_experience_translation(v_id,v_version+1,'th','VS04_VERSION2_NOT_GOOGLE');
  if v_text is distinct from 'VS04_VERSION2_NOT_GOOGLE' then raise exception 'New version cache failed'; end if;
  select count(*) into v_count from public.translations where content_id=v_id;
  if v_count <> 2 then raise exception 'Version-key isolation failed'; end if;
  update public.experiences set status='hidden' where id=v_id;
  if public.store_experience_translation(v_id,v_version+1,'th','VS04_HIDDEN_NOT_GOOGLE') is not null then
    raise exception 'Hidden source cache returned';
  end if;
  insert into public.experiences(company_id,author_id,body,original_language,is_anonymous,status,moderated_at)
    select c.id,e.author_id,'VS04_ROLLBACK_ONLY_HIDDEN_PARENT','en',true,'approved',now()
    from public.companies c cross join public.experiences e
    where c.name='Practice Hidden Studio' and not c.is_published and e.body like 'VS02_EN_APPROVED:%' limit 1
    returning id into strict v_hidden;
  if public.store_experience_translation(v_hidden,1,'th','VS04_PARENT_NOT_GOOGLE') is not null then
    raise exception 'Unpublished parent cache accepted';
  end if;

  select coalesce((select used_units from public.translation_usage where scope_key='request'
    and window_start=date_trunc('hour',now() at time zone 'UTC') at time zone 'UTC'),0) into v_before;
  for i in 1..301 loop
    if public.reserve_translation_budget('request',1) then v_success:=v_success+1; end if;
  end loop;
  if v_success <> 300-v_before then raise exception 'Hourly request cap mismatch'; end if;
  select coalesce((select used_units from public.translation_usage where scope_key='characters'
    and window_start=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),0) into v_used;
  while v_used < 20000 loop
    v_amount:=least(2000,20000-v_used);
    if not public.reserve_translation_budget('characters',v_amount) then raise exception 'Daily cap early rejection'; end if;
    v_used:=v_used+v_amount;
  end loop;
  if public.reserve_translation_budget('characters',1) then raise exception 'Daily cap exceeded'; end if;
end;
$$;
rollback;
