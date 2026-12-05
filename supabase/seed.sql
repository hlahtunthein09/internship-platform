-- VS-01 seed: 5 published discovery resources
-- Synthetic/curated public links with checked dates. No student data.
-- Idempotent: ON CONFLICT (source_url) DO NOTHING — safe to re-run.

insert into public.resources (title, description, category, source_url, source_checked_at, is_published)
values
  (
    'LinkedIn Jobs',
    'Global professional networking platform with internship and entry-level listings. Filter by location, experience level, and company. Content is employer-posted and may vary by region.',
    'job-board',
    'https://www.linkedin.com/jobs/',
    '2026-12-05',
    true
  ),
  (
    'JobsDB Thailand',
    'Thai job board with dedicated internship section. Listings include company profiles, requirements, and application links. Primarily Thai-market focused.',
    'job-board',
    'https://th.jobsdb.com/internship-jobs',
    '2026-12-05',
    true
  ),
  (
    'Handshake Students',
    'University career platform connecting students with employers. Internship and co-op listings, career fairs, and employer events. Availability depends on institutional partnership.',
    'job-board',
    'https://joinhandshake.com/students/',
    '2026-12-05',
    true
  ),
  (
    'Forage Virtual Internships',
    'Free virtual work experience programs with major companies. Short-duration simulations covering finance, consulting, tech, and more. Useful for building experience before applying.',
    'preparation',
    'https://www.theforage.com/',
    '2026-12-05',
    true
  ),
  (
    'INTERNTH',
    'Specialized internship discovery and preparation platform. Curated listings, application guidance, and student resources. Regional focus with English-language content.',
    'guide',
    'https://internth.com/en',
    '2026-12-05',
    true
  )
on conflict (source_url) do nothing;
