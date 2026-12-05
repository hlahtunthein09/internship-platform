-- Plain PostgreSQL; execute with node --env-file=.env.local scripts/seed-vs02.mjs --execute.
-- The runner supplies the supported Auth API identity transaction-locally.
begin;
-- Temporary tables cannot reference permanent tables via foreign keys.
-- Validate all references below before any persistent insert.
create temporary table vs02_author_input (
  author_id uuid not null
) on commit drop;
insert into vs02_author_input values (current_setting('vs02.author_id')::uuid);

-- Resolve only the explicitly named fictional fixtures; do not select arbitrary rows.
create temporary table vs02_company_input (
  fixture text primary key,
  company_id uuid not null
) on commit drop;

do $$
declare
  required_fixture record;
  resolved_company_id uuid;
begin
  if not exists (
    select 1 from auth.users u
    join pg_temp.vs02_author_input a on a.author_id = u.id
    where lower(u.email) = 'vs02.senior@example.invalid'
      and u.raw_app_meta_data @> '{"synthetic":true,"demo_identity":"vs02-practice-senior-v1"}'::jsonb
  ) then
    raise exception 'Authorized synthetic author does not exist in auth.users'
      using errcode = '23503';
  end if;

  for required_fixture in
    select * from (values
      ('lotus', 'Practice Lotus Software', 'Bangkok (fictional)'),
      ('river', 'Practice River Hospitality', 'Chiang Mai (fictional)'),
      ('hidden', 'Practice Hidden Studio', 'Phuket (fictional)')
    ) as required(fixture, name, location)
  loop
    begin
      -- STRICT rejects both zero matches and multiple matches.
      select c.id into strict resolved_company_id
      from public.companies c
      where c.name = required_fixture.name and c.location = required_fixture.location;
    exception
      when no_data_found or too_many_rows then
        raise exception 'Required VS-02 company fixture is missing or ambiguous: %',
          required_fixture.fixture using errcode = '23514';
    end;
    insert into pg_temp.vs02_company_input (fixture, company_id)
      values (required_fixture.fixture, resolved_company_id);
  end loop;
end;
$$;

-- Serializes seed executions without adding app schema.
select pg_advisory_xact_lock(20261205, 2);
insert into public.profiles (id, display_name)
select author_id, 'Practice Senior (synthetic)' from vs02_author_input
on conflict (id) do nothing;

-- No generated/fabricated author UUIDs. Public identified attribution is a fictional
-- snapshot and is never read from a private Auth record or joined profile.
with fixtures(fixture, body, language, anonymous, public_name, status) as (
  values
    ('lotus', 'VS02_EN_APPROVED: Synthetic account of a fictional internship. I practised code reviews and asked my supervisor for feedback. This is demo content, not a real company review.', 'en', true, null::text, 'approved'),
    ('lotus', 'VS02_MY_APPROVED: ဤသည်မှာ စိတ်ကူးယဉ် အလုပ်သင်အတွေ့အကြုံ နမူနာဖြစ်သည်။ အဖွဲ့နှင့်အတူ လေ့လာပြီး အကြံပြုချက်များ တောင်းခဲ့သည်။ အမှန်တကယ် ကုမ္ပဏီသုံးသပ်ချက် မဟုတ်ပါ။', 'my', false, 'Practice Senior (synthetic)', 'approved'),
    ('river', 'VS02_TH_APPROVED: นี่คือตัวอย่างประสบการณ์ฝึกงานสมมติ ฉันได้ฝึกการสื่อสารกับทีมและขอคำแนะนำจากพี่เลี้ยง ไม่ใช่รีวิวบริษัทจริง', 'th', true, null, 'approved'),
    ('lotus', 'VS02_PENDING_SENTINEL: synthetic pending experience; must never appear publicly.', 'en', true, null, 'pending'),
    ('lotus', 'VS02_HIDDEN_SENTINEL: synthetic hidden experience; must never appear publicly.', 'en', true, null, 'hidden'),
    ('lotus', 'VS02_REJECTED_SENTINEL: synthetic rejected experience; must never appear publicly.', 'en', true, null, 'rejected'),
    ('hidden', 'VS02_PARENT_HIDDEN_SENTINEL: approved synthetic experience under an unpublished parent; must never appear publicly.', 'en', true, null, 'approved')
)
insert into public.experiences
  (company_id, author_id, is_anonymous, public_author_name, body, original_language, occurred_period, status, moderated_at)
select c.company_id, a.author_id, f.anonymous, f.public_name, f.body, f.language,
  '2026 (synthetic)', f.status, case when f.status = 'pending' then null else now() end
from fixtures f join vs02_company_input c on c.fixture = f.fixture
cross join vs02_author_input a
where not exists (
  select 1 from public.experiences existing
  where existing.company_id = c.company_id and existing.author_id = a.author_id and existing.body = f.body
);
commit;
