-- Reviewed additive public preparation links; no Auth/student data.
-- Checked date means page link/content checked, not publication date or local eligibility.
begin;
insert into public.resources(title,description,category,source_url,source_checked_at,is_published)
values
  ('Harvard College Guide to Creating a Strong Resume',
   'Public university career guide with resume and cover letter examples. Adapt it to your own background and the employer requirements; local academic requirements must be confirmed separately.',
   'preparation','https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/','2026-12-06T00:00:00Z',true),
  ('Yale: The Behavioral Interview',
   'Public university career guidance on preparing examples for behavioral interviews, including the STAR framework. Use it for practice; it does not guarantee interview or placement outcomes.',
   'preparation','https://ocs.yale.edu/channels/the-behavioral-interview/','2026-12-06T00:00:00Z',true)
on conflict (source_url) do nothing;
commit;
