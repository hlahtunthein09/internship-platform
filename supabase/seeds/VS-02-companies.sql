-- MANUAL OPERATOR SEED ONLY: not referenced by supabase/seed.sql.
-- Requires reviewed VS-02 migration and separate PO authorization to execute.
-- Fictional company identity keys make this idempotent without invented UUIDs.
begin;
insert into public.companies (name, industry, location, summary, is_published)
values
  ('Practice Lotus Software', 'Software', 'Bangkok (fictional)',
   'Fictional company for a controlled internship demo. Sample software project context only; no actual vacancies or eligibility claims.', true),
  ('Practice River Hospitality', 'Hospitality', 'Chiang Mai (fictional)',
   'Fictional hospitality company for a controlled demo. Internship availability, requirements and university approval are unknown.', true),
  ('Practice Hidden Studio', 'Design', 'Phuket (fictional)',
   'VS02_UNPUBLISHED_COMPANY_SENTINEL: fictional unpublished company for negative visibility checks.', false)
on conflict (lower(btrim(name)), lower(btrim(location))) do nothing;
commit;
