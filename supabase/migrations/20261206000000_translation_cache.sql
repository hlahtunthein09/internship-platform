begin;

create table public.translations (
  content_type text not null check (content_type = 'experience'),
  content_id uuid not null references public.experiences(id) on delete cascade,
  content_version bigint not null check (content_version between 1 and 9007199254740991),
  target_language text not null check (target_language in ('en','my','th')),
  provider_version text not null check (provider_version = 'google-basic-v2-nmt-v1'),
  translated_text text not null check (char_length(translated_text) between 1 and 12000),
  created_at timestamptz not null default now(),
  primary key (content_type,content_id,content_version,target_language,provider_version)
);
create table public.translation_usage (
  scope_key text not null check (scope_key in ('request','characters')),
  window_start timestamptz not null,
  used_units integer not null check (used_units >= 0),
  primary key (scope_key,window_start)
);
alter table public.translations enable row level security;
alter table public.translation_usage enable row level security;
revoke all on public.translations, public.translation_usage from public,anon,authenticated,service_role;
grant select,insert on public.translations to service_role;
grant select,insert on public.translation_usage to service_role;
grant update (used_units) on public.translation_usage to service_role;

create function public.reserve_translation_budget(p_kind text, p_amount integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  v_start timestamptz;
  v_limit integer;
begin
  if p_kind = 'request' and p_amount = 1 then
    v_start := date_trunc('hour', now() at time zone 'UTC') at time zone 'UTC';
    v_limit := 300;
  elsif p_kind = 'characters' and p_amount between 1 and 2000 then
    v_start := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
    v_limit := 20000;
  else
    raise exception 'Invalid quota reservation' using errcode = '22023';
  end if;
  insert into public.translation_usage(scope_key,window_start,used_units)
    values(p_kind,v_start,p_amount)
    on conflict (scope_key,window_start) do update
      set used_units = translation_usage.used_units + excluded.used_units
      where translation_usage.used_units + excluded.used_units <= v_limit;
  return found;
end;
$$;

create function public.store_experience_translation(p_id uuid,p_version bigint,p_target text,p_text text)
returns text language plpgsql security invoker set search_path = '' as $$
declare v_text text;
begin
  insert into public.translations(content_type,content_id,content_version,target_language,provider_version,translated_text)
    select 'experience',e.id,e.content_version,p_target,'google-basic-v2-nmt-v1',p_text
    from public.experiences e join public.companies c on c.id=e.company_id
    where e.id=p_id and e.content_version=p_version and e.status='approved' and c.is_published
    on conflict (content_type,content_id,content_version,target_language,provider_version) do nothing;
  -- Return the immutable winner only while its source version remains public.
  select t.translated_text into v_text from public.translations t
    join public.experiences e on e.id=t.content_id and e.content_version=t.content_version
    join public.companies c on c.id=e.company_id
    where t.content_type='experience' and t.content_id=p_id and t.content_version=p_version
      and t.target_language=p_target and t.provider_version='google-basic-v2-nmt-v1'
      and e.status='approved' and c.is_published;
  return v_text;
end;
$$;
revoke all on function public.reserve_translation_budget(text,integer) from public,anon,authenticated;
revoke all on function public.store_experience_translation(uuid,bigint,text,text) from public,anon,authenticated;
grant execute on function public.reserve_translation_budget(text,integer) to service_role;
grant execute on function public.store_experience_translation(uuid,bigint,text,text) to service_role;
commit;
