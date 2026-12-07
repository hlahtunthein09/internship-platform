import { createHash } from 'node:crypto';
import { companies, opportunities, experiences, discussions, tips } from '../supabase/seeds/demo-community-content.mjs';

export const seedVersion = 'internconnect-community-demo-v1';
export const seedActors = [
  { key: 'student-a', email: 'vs03.student-a@example.invalid', marker: 'vs03-student-a-v1', name: 'Nora Lin (fictional)' },
  { key: 'student-b', email: 'vs03.student-b@example.invalid', marker: 'vs03-student-b-v1', name: 'Pim Arun (fictional)' },
];
// UUIDv5 in a dedicated seed namespace; these are content IDs, never Auth IDs.
export function demoId(key) {
  const namespace = Buffer.from('a7520950d45d5be29ee5a1fef647020d', 'hex');
  const bytes = createHash('sha1').update(namespace).update(`${seedVersion}:${key}`).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50; bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = bytes.toString('hex');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
const date = index => new Date(Date.UTC(2026, 11, 7, 8, index)).toISOString();
const note = {
  en: 'Fictional demo scenario; not a real student account or endorsement.',
  my: 'စိတ်ကူးယဉ်သရုပ်ပြ နမူနာသာဖြစ်ပြီး တကယ့်ကျောင်းသားအတွေ့အကြုံ သို့မဟုတ် ထောက်ခံချက် မဟုတ်ပါ။',
  th: 'สถานการณ์สมมติสำหรับการสาธิต ไม่ใช่ประสบการณ์ของนักศึกษาจริงหรือการรับรอง',
};
const vacancyNote = {
  en: 'Synthetic example only, not an open vacancy. The example.invalid link is a reserved demonstration address; no application is available.',
  my: 'စိတ်ကူးယဉ် နမူနာသာဖြစ်ပြီး အလုပ်ခေါ်စာ မဟုတ်ပါ။ example.invalid သည် သရုပ်ပြလိပ်စာသာဖြစ်ပြီး လျှောက်ထား၍ မရပါ။',
  th: 'ตัวอย่างสมมติ ไม่ใช่ตำแหน่งที่เปิดรับ ลิงก์ example.invalid สงวนไว้สาธิตและใช้สมัครงานไม่ได้',
};
function post(kind, index, language, body) {
  const actor = seedActors[index % seedActors.length];
  const anonymous = index % 3 !== 1;
  return { id: demoId(`${kind}:${index}`), actor: actor.key, body: `${body}\n\n${note[language]}`,
    original_language: language, is_anonymous: anonymous, public_author_name: anonymous ? null : actor.name,
    status: 'published', content_version: 1, created_at: date(index) };
}
export function buildDataset() {
  return {
    companies: companies.map(([key,name,industry,location,language,summary], index) => ({
      id: demoId(`company:${key}`), name, industry, location: `${location} (fictional setting)`,
      summary: `${summary}\n\n${note[language]}`, website_url: null, careers_url: null, source_url: null,
      last_checked_at: null, is_published: true, created_at: date(index),
    })),
    experiences: experiences.map(([key,language,body], index) => ({
      ...post('experience',index,language,body), company_id: demoId(`company:${key}`),
      occurred_period: '2026 (fictional scenario)', status: 'approved', updated_at: date(index), moderated_at: date(90),
    })),
    opportunities: opportunities.map(([key,language,title,summary,requirements], index) => ({
      id: demoId(`opportunity:${index}`), actor: seedActors[index % 2].key, company_id: demoId(`company:${key}`),
      title: `${title} (${ {en:'example',my:'နမူနာ',th:'ตัวอย่าง'}[language] })`, summary: `${summary}\n\n${vacancyNote[language]}`,
      requirements, source_url: `https://example.invalid/internconnect-demo/${key}/${index + 1}`,
      source_date: null, deadline: null, last_checked_at: null, status: 'approved', content_version: 1, created_at: date(index),
    })),
    discussions: discussions.map(([language,title,body], index) => ({ ...post('discussion',index,language,body), title })),
    replies: discussions.flatMap(([language,,,first,second], index) => [first,second].map((body,offset) => ({
      ...post('reply', index * 2 + offset, language, body), discussion_id: demoId(`discussion:${index}`),
      // Simulated reply chronology follows its original question.
      created_at: date(60 + index * 2 + offset),
    }))),
    preparation_tips: tips.map(([language,body], index) => post('tip',index,language,body)),
  };
}

export async function resolveSeedActors(admin) {
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error('Trusted actor lookup failed; no seed executed');
    users.push(...data.users);
    if (data.users.length < 100) break;
  }
  return seedActors.map(actor => {
    const matches = users.filter(user => user.email?.toLowerCase() === actor.email);
    if (matches.length !== 1) throw new Error(matches.length ? 'Synthetic actor ambiguous' : 'Synthetic actor missing');
    const user = matches[0];
    if (user.app_metadata?.synthetic !== true || user.app_metadata?.demo_identity !== actor.marker) throw new Error('Synthetic actor lacks trusted designation');
    return { ...actor, id: user.id };
  });
}

const literal = value => `'${value.replaceAll("'", "''")}'`;
export function buildSeedSql() {
  const dataset = buildDataset();
  const sql = [
    '-- DEMO-01: additive, fictional examples only. Generated by scripts/demo-community-seed.mjs.',
    '-- Review this artifact before executing. Existing records and translation evidence are never overwritten.',
    'begin;',
    "set local standard_conforming_strings = on;",
    'select pg_advisory_xact_lock(20261207, 1);',
    `lock table ${Object.keys(dataset).map(t => `public.${t}`).join(', ')} in share row exclusive mode;`,
    'create temporary table demo_actors (key text primary key, id uuid not null) on commit drop;',
    `insert into demo_actors select v.key, u.id from (values ${seedActors.map(a=>`(${literal(a.key)},${literal(a.email)},${literal(a.marker)})`).join(',')}) v(key,email,marker)
      join auth.users u on lower(u.email)=v.email and u.raw_app_meta_data->>'demo_identity'=v.marker
      and u.raw_app_meta_data @> '{"synthetic":true}'::jsonb;`,
    `do $$ begin if (select count(*) from demo_actors) <> 2 or
      (select count(*) from demo_actors a join public.profiles p on p.id=a.id) <> 2 then
      raise exception 'Trusted synthetic actors/profiles missing or ambiguous'; end if; end $$;`,
  ];
  for (const [table, rows] of Object.entries(dataset)) {
    const columns = Object.keys(rows[0]).filter(key => key !== 'actor');
    const withActor = rows[0].actor !== undefined;
    if (withActor) columns.push('author_id');
    const fields = columns.join(', ');
    const source = withActor
      ? `select jsonb_agg((value - 'actor') || jsonb_build_object('author_id', a.id)) from jsonb_array_elements(${literal(JSON.stringify(rows))}::jsonb) x(value) join demo_actors a on a.key=value->>'actor'`
      : `select ${literal(JSON.stringify(rows))}::jsonb`;
    sql.push(`create temporary table demo_${table} (like public.${table}) on commit drop;`,
      `insert into demo_${table} (${fields}) select ${fields} from jsonb_populate_recordset(null::public.${table}, (${source}));`,
      `do $$ begin if (select count(*) from demo_${table}) <> ${rows.length} then raise exception 'Seed staging count mismatch'; end if;
        if exists(select 1 from public.${table} t join demo_${table} s on s.id=t.id where
          row(${columns.map(c=>`t.${c}`).join(',')}) is distinct from row(${columns.map(c=>`s.${c}`).join(',')})) then
          raise exception 'Seed collision or drift: ${table}; no existing content changed'; end if; end $$;`,
      `insert into public.${table} (${fields}) select ${fields} from demo_${table} s where not exists (select 1 from public.${table} t where t.id=s.id);`);
  }
  sql.push('commit;', '');
  return sql.join('\n');
}
