begin;
-- Additive public classification only; existing resources and grants are unchanged.
alter table public.resources add column support_kind text
  check (support_kind in ('guideline','contact','external'));
create index resources_support_kind_idx on public.resources(support_kind,created_at desc) where is_published and support_kind is not null;
commit;
