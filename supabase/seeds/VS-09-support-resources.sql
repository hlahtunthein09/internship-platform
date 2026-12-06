-- Official public organizational contacts/source guidance checked 2026-12-06.
-- No private/student data, invented advisers, policy or assistance guarantees.
begin;
insert into public.resources(title,description,category,support_kind,source_url,source_checked_at,is_published)
values
 ('Yale: planning communication and addressing internship issues',
  'Yale career guidance recommends agreeing expectations, seeking feedback and discussing problems with an appropriate adviser and supervisor. This is external general guidance, not KBU academic policy; local escalation and academic requirements must be confirmed separately.',
  'guide','guideline','https://ocs.yale.edu/blog/2024/09/26/summer-experience-checklist/','2026-12-06T00:00:00Z',true),
 ('FTC: checking student job opportunities for scams',
  'The US Federal Trade Commission advises independently verifying recruiters and being cautious about requests for money or financial information. This is US consumer guidance, not a Thai reporting channel or a determination about any particular employer.',
  'guide','guideline','https://consumer.ftc.gov/consumer-alerts/2025/05/college-students-avoid-scammers-while-you-job-hunt','2026-12-06T00:00:00Z',true),
 ('KBU Office of International Affairs — general enquiries',
  'Official OIA contact page publishes international phone (+66) 2 904 2223 / local 02-904-2223. This is a general office contact, not a verified internship adviser. Internship responsibility, service languages, response time and academic decisions are unknown. Consult the original page before contacting; masked email addresses are not reproduced.',
  'networking','contact','https://oia.kbu.ac.th/contact/','2026-12-06T00:00:00Z',true),
 ('Thailand Ministry of Labour — general complaint enquiries',
  'Official Ministry of Labour complaint page publishes hotline 1506; labour complaint enquiries are listed as 1506 option 5 or 0 2232 1462-63. Eligibility or applicability to an individual student internship, service languages and response time are unknown. This listing does not promise representation, university action or a legal outcome.',
  'networking','contact','https://www.mol.go.th/complaint','2026-12-06T00:00:00Z',true),
 ('Thailand Ministry of Labour — official information portal',
  'Official ministry portal for public labour information and links to responsible agencies. Content can include English and Thai. Which rules or services apply to a particular internship must be confirmed with the responsible authority; this platform makes no eligibility determination.',
  'guide','external','https://www.mol.go.th/en/','2026-12-06T00:00:00Z',true)
on conflict (source_url) do nothing;
commit;
