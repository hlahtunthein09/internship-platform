-- Additive extension of VS-04. Legacy experience cache/FK and quota RPC stay intact.
begin;
create table public.public_content_translations (
  content_type text not null,
  content_id uuid not null,
  field text not null,
  source_version bigint not null check (source_version between 0 and 9007199254740991),
  source_fingerprint text not null check (source_fingerprint ~ '^[0-9a-f]{64}$'),
  target_language text not null check (target_language in ('en','my','th')),
  provider_version text not null check (provider_version = 'google-basic-v2-nmt-v1'),
  translated_text text not null check (char_length(translated_text) between 1 and 12000),
  created_at timestamptz not null default now(),
  check ((content_type,field) in (('experience','body'),('opportunity','title'),('opportunity','summary'),('opportunity','requirements'),
    ('question','title'),('question','body'),('reply','body'),('tip','body'),('company','summary'),('company','industry'),('resource','title'),('resource','description'))),
  primary key (content_type,content_id,field,source_version,source_fingerprint,target_language,provider_version)
);
alter table public.public_content_translations enable row level security;
revoke all on public.public_content_translations from public,anon,authenticated,service_role;
grant select,insert on public.public_content_translations to service_role;

-- No polymorphic foreign-key removal: the original concrete experience FK is
-- preserved. New immutable cache rows are unreachable except through public
-- source checks; a missing/deleted source cannot authorize a cache read/return.
create function public.read_public_translation_source(p_type text,p_id uuid,p_field text)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare v_text text; v_language text := 'unknown'; v_version bigint := 0; v_names jsonb; v_limit integer;
begin
  if p_type is null or p_field is null then return null; end if;
  if (p_type,p_field) not in (('experience','body'),('opportunity','title'),('opportunity','summary'),('opportunity','requirements'),
    ('question','title'),('question','body'),('reply','body'),('tip','body'),('company','summary'),('company','industry'),('resource','title'),('resource','description')) then return null; end if;
  case p_type
    when 'experience' then
      select e.body,e.original_language,e.content_version into v_text,v_language,v_version
        from public.experiences e join public.companies c on c.id=e.company_id
        where e.id=p_id and e.status='approved' and c.is_published;
    when 'opportunity' then
      select case p_field when 'title' then o.title when 'summary' then o.summary else o.requirements end,o.content_version into v_text,v_version
        from public.opportunities o left join public.companies c on c.id=o.company_id
        where o.id=p_id and o.status='approved' and (o.company_id is null or c.is_published);
    when 'question' then
      select case p_field when 'title' then d.title else d.body end,d.original_language,d.content_version into v_text,v_language,v_version
        from public.discussions d where d.id=p_id and d.status='published';
    when 'reply' then
      select r.body,r.original_language,r.content_version into v_text,v_language,v_version
        from public.replies r join public.discussions d on d.id=r.discussion_id
        where r.id=p_id and r.status='published' and d.status='published';
    when 'tip' then
      select t.body,t.original_language,t.content_version into v_text,v_language,v_version
        from public.preparation_tips t where t.id=p_id and t.status='published';
    when 'company' then
      select case p_field when 'summary' then c.summary else c.industry end into v_text
        from public.companies c where c.id=p_id and c.is_published;
    when 'resource' then
      select case p_field when 'title' then r.title else r.description end into v_text
        from public.resources r where r.id=p_id and r.is_published;
  end case;
  v_limit := case when p_field='title' then 200 when p_field='industry' then 100 else 2000 end;
  if v_text is null or char_length(btrim(v_text))=0 or char_length(v_text)>v_limit then return null; end if;
  -- Language metadata is authoritative only where the schema has it. Google
  -- auto-detects unknown sources; detected claims are never persisted here.
  v_language := case when v_language in ('en','my','th') then v_language else 'unknown' end;
  select coalesce(jsonb_agg(c.name order by char_length(c.name) desc,c.name),'[]'::jsonb) into v_names
    from public.companies c where c.is_published and strpos(v_text,c.name)>0;
  return jsonb_build_object('id',p_id,'contentType',p_type,'field',p_field,'body',v_text,'language',v_language,'version',v_version,
    'protectedValues',v_names,'textFingerprint',encode(sha256(convert_to(v_text,'UTF8')),'hex'),
    'fingerprint',encode(sha256(convert_to(jsonb_build_array(p_type,p_id,p_field,v_text,v_language,v_version,v_names)::text,'UTF8')),'hex'));
end;
$$;

create function public.store_public_content_translation(p_type text,p_id uuid,p_field text,p_version bigint,p_fingerprint text,p_target text,p_text text)
returns text language plpgsql security invoker set search_path = '' as $$
declare v_source jsonb; v_text text;
begin
  v_source := public.read_public_translation_source(p_type,p_id,p_field);
  if v_source is null or (v_source->>'version')::bigint is distinct from p_version or v_source->>'fingerprint' is distinct from p_fingerprint then return null; end if;
  insert into public.public_content_translations(content_type,content_id,field,source_version,source_fingerprint,target_language,provider_version,translated_text)
    values(p_type,p_id,p_field,p_version,p_fingerprint,p_target,'google-basic-v2-nmt-v1',p_text)
    on conflict (content_type,content_id,field,source_version,source_fingerprint,target_language,provider_version) do nothing;
  v_source := public.read_public_translation_source(p_type,p_id,p_field);
  if v_source is null or (v_source->>'version')::bigint<>p_version or v_source->>'fingerprint'<>p_fingerprint then return null; end if;
  select t.translated_text into v_text from public.public_content_translations t where
    t.content_type=p_type and t.content_id=p_id and t.field=p_field and t.source_version=p_version
    and t.source_fingerprint=p_fingerprint and t.target_language=p_target and t.provider_version='google-basic-v2-nmt-v1';
  return v_text;
end;
$$;
revoke all on function public.read_public_translation_source(text,uuid,text) from public,anon,authenticated;
revoke all on function public.store_public_content_translation(text,uuid,text,bigint,text,text,text) from public,anon,authenticated;
grant execute on function public.read_public_translation_source(text,uuid,text) to service_role;
grant execute on function public.store_public_content_translation(text,uuid,text,bigint,text,text,text) to service_role;
commit;
