-- Fresh rollback-only synthetic rows; existing fixtures/demo/cache/quota untouched.
begin;
do $$
declare actor uuid; co uuid; ex uuid; op uuid; qu uuid; re uuid; ti uuid; rs uuid; row record; src jsonb; newer jsonb; result text; n integer;
begin
 select u.id into strict actor from auth.users u join public.profiles p on p.id=u.id where u.raw_app_meta_data->>'synthetic'='true' and u.raw_app_meta_data->>'demo_identity'='vs03-student-a-v1';
 insert into public.companies(name,industry,location,summary,is_published) values('Rollback Translation Studio','Education','Synthetic','Public company description',true) returning id into co;
 insert into public.experiences(company_id,author_id,body,original_language,status,moderated_at) values(co,actor,'Public experience','en','approved',now()) returning id into ex;
 insert into public.opportunities(company_id,author_id,title,summary,requirements,source_url,status) values(co,actor,'Public opportunity','Public summary','Public requirements','https://translation-rollback.example.invalid','approved') returning id into op;
 insert into public.discussions(author_id,title,body,original_language,is_anonymous) values(actor,'Public question','Public question body','my',true) returning id into qu;
 insert into public.replies(author_id,discussion_id,body,original_language,is_anonymous) values(actor,qu,'Public reply','th',true) returning id into re;
 insert into public.preparation_tips(author_id,body,original_language,is_anonymous) values(actor,'Public tip','en',true) returning id into ti;
 insert into public.resources(title,description,category,source_url,is_published) values('Public resource','Public description','guide','https://translation-rollback.example.invalid',true) returning id into rs;
 for row in select * from (values ('experience',ex,'body'),('opportunity',op,'title'),('opportunity',op,'summary'),('opportunity',op,'requirements'),('question',qu,'title'),('question',qu,'body'),('reply',re,'body'),('tip',ti,'body'),('company',co,'summary'),('company',co,'industry'),('resource',rs,'title'),('resource',rs,'description')) as pairs(kind,id,field) loop
  src:=public.read_public_translation_source(row.kind,row.id,row.field);
  if src is null or src->>'fingerprint' !~ '^[0-9a-f]{64}$' or src->>'textFingerprint' is distinct from encode(sha256(convert_to(src->>'body','UTF8')),'hex') then raise exception 'Source contract'; end if;
  result:=public.store_public_content_translation(row.kind,row.id,row.field,(src->>'version')::bigint,src->>'fingerprint','th','ROLLBACK_ONLY_NOT_GOOGLE');
  if result is distinct from 'ROLLBACK_ONLY_NOT_GOOGLE' then raise exception 'Cache save'; end if;
  result:=public.store_public_content_translation(row.kind,row.id,row.field,(src->>'version')::bigint,src->>'fingerprint','th','DIFFERENT_NOT_GOOGLE');
  if result is distinct from 'ROLLBACK_ONLY_NOT_GOOGLE' then raise exception 'Cache immutable'; end if;
  if public.store_public_content_translation(row.kind,row.id,row.field,(src->>'version')::bigint,repeat('0',64),'my','STALE') is not null then raise exception 'Fingerprint accepted'; end if;
  if public.store_public_content_translation(row.kind,row.id,row.field,null,null,'my','NULL') is not null then raise exception 'Null identity'; end if;
 end loop;
 select count(*) into n from public.public_content_translations where content_id in (co,ex,op,qu,re,ti,rs);if n<>12 then raise exception 'Field isolation';end if;
 if public.read_public_translation_source('company',co,'name') is not null or public.read_public_translation_source(null,co,'body') is not null or public.read_public_translation_source('company',co,null) is not null then raise exception 'Allowlist';end if;
 src:=public.read_public_translation_source('company',co,'summary');update public.companies set summary='Changed public description' where id=co;newer:=public.read_public_translation_source('company',co,'summary');if src->>'fingerprint'=newer->>'fingerprint' then raise exception 'Unversioned change';end if;
 if public.store_public_content_translation('company',co,'summary',0,src->>'fingerprint','th','STALE') is not null then raise exception 'Changed return';end if;
 update public.experiences set status='pending',moderated_at=null where id=ex;
 if public.read_public_translation_source('experience',ex,'body') is not null then raise exception 'Pending experience';end if;
 update public.experiences set status='rejected',moderated_at=now() where id=ex;
 if public.read_public_translation_source('experience',ex,'body') is not null then raise exception 'Rejected experience';end if;
 update public.experiences set status='hidden' where id=ex;
 if public.read_public_translation_source('experience',ex,'body') is not null then raise exception 'Hidden experience';end if;
 update public.experiences set status='approved' where id=ex;
 update public.opportunities set status='pending' where id=op;
 if public.read_public_translation_source('opportunity',op,'title') is not null then raise exception 'Pending opportunity';end if;
 update public.opportunities set status='rejected' where id=op;
 if public.read_public_translation_source('opportunity',op,'summary') is not null then raise exception 'Rejected opportunity';end if;
 update public.opportunities set status='hidden' where id=op;
 if public.read_public_translation_source('opportunity',op,'requirements') is not null then raise exception 'Hidden opportunity';end if;
 update public.opportunities set status='approved' where id=op;
 update public.replies set status='hidden' where id=re;
 if public.read_public_translation_source('reply',re,'body') is not null then raise exception 'Hidden reply';end if;
 update public.replies set status='published' where id=re;
 update public.companies set is_published=false where id=co;
 if public.read_public_translation_source('experience',ex,'body') is not null or public.read_public_translation_source('opportunity',op,'title') is not null or public.read_public_translation_source('company',co,'summary') is not null then raise exception 'Company visibility';end if;
 update public.discussions set status='hidden' where id=qu;if public.read_public_translation_source('reply',re,'body') is not null or public.read_public_translation_source('question',qu,'body') is not null then raise exception 'Discussion visibility';end if;
 update public.preparation_tips set status='hidden' where id=ti;update public.resources set is_published=false where id=rs;
 if public.read_public_translation_source('tip',ti,'body') is not null or public.read_public_translation_source('resource',rs,'title') is not null then raise exception 'Visibility';end if;
 for row in select unnest(array['anon','authenticated']) as role loop
  if has_table_privilege(row.role,'public.public_content_translations','SELECT') or has_function_privilege(row.role,'public.read_public_translation_source(text,uuid,text)','EXECUTE') or has_function_privilege(row.role,'public.store_public_content_translation(text,uuid,text,bigint,text,text,text)','EXECUTE') then raise exception 'Permission';end if;
 end loop;
 if not (select relrowsecurity from pg_class where oid='public.public_content_translations'::regclass) or not exists(select 1 from supabase_migrations.schema_migrations where version='20261207000000') then raise exception 'Migration/RLS';end if;
end;
$$;
rollback;
