-- Focused VS-06 rollback-only checks; no Auth mutations or permanent fixtures.
begin;
do $$
declare v_actor uuid; v_admin uuid; v_post uuid; v_reply uuid; v_report uuid; v_company uuid; v_opp uuid; v_role text; v_table text;
begin
  select id into strict v_actor from auth.users where email = 'vs03.student-a@example.invalid'
    and raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs03-student-a-v1"}'::jsonb;
  select id into strict v_admin from auth.users where email = 'vs03.admin@example.invalid'
    and raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs03-admin-v1"}'::jsonb;
  foreach v_table in array array['discussions','replies','reports'] loop
    if not (select relrowsecurity from pg_class where oid = ('public.' || v_table)::regclass) then raise exception 'RLS missing'; end if;
    foreach v_role in array array['anon','authenticated'] loop
      if has_table_privilege(v_role,'public.' || v_table,'SELECT,INSERT,UPDATE,DELETE') then raise exception 'Unexpected app grant'; end if;
    end loop;
  end loop;
  if has_column_privilege('service_role','public.discussions','body','UPDATE') or
    has_column_privilege('service_role','public.replies','author_id','UPDATE') or
    has_column_privilege('service_role','public.reports','reporter_id','UPDATE') then raise exception 'Mutable source/identity'; end if;
  select id into v_post from public.submit_support_post(v_actor,null,'Rollback-only question','Synthetic','en',true,null);
  select id into v_reply from public.submit_support_post(v_actor,v_post,null,'Rollback-only reply','en',false,'Synthetic Name');
  if (public.read_support_discussion(v_post)->'replies'->0->>'id')::uuid <> v_reply then raise exception 'Visible reply missing'; end if;
  select id into v_report from public.submit_content_report(v_actor,'discussion',v_post,'privacy',null);
  begin
    perform public.review_content_report(v_actor,v_report,'hide'); raise exception 'Nonadmin review allowed';
  exception when insufficient_privilege then null; end;
  perform public.review_content_report(v_admin,v_report,'hide');
  if public.read_support_discussion(v_post) is not null or exists(select 1 from public.public_replies where id = v_reply) then raise exception 'Parent leak'; end if;
  begin
    perform public.submit_support_post(v_actor,v_post,null,'Denied','en',true,null); raise exception 'Hidden parent write allowed';
  exception when no_data_found then null; end;
  begin
    perform public.submit_content_report(v_actor,'reply',v_reply,'privacy',null); raise exception 'Hidden parent report allowed';
  exception when no_data_found then null; end;
  begin
    update public.discussions set public_author_name = 'Leak' where id = v_post; raise exception 'Anonymous snapshot allowed';
  exception when check_violation then null; end;
  begin
    delete from public.discussions where id = v_post; raise exception 'Parent deletion allowed';
  exception when foreign_key_violation then null; end;
  insert into public.companies(name,industry,location,summary,is_published)
    values('VS06 rollback-only company','Synthetic','Synthetic','Rollback only',true) returning id into v_company;
  insert into public.opportunities(author_id,company_id,title,summary,source_url,status)
    values(v_actor,v_company,'VS06 rollback-only opportunity','Synthetic','https://example.invalid/rollback','approved') returning id into v_opp;
  update public.companies set is_published = false where id = v_company;
  begin
    perform public.submit_content_report(v_actor,'opportunity',v_opp,'spam',null); raise exception 'Unpublished company report allowed';
  exception when no_data_found then null; end;
end;
$$;
rollback;
