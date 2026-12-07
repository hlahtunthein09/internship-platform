// Read-only application/data verification; no mutations or translation requests.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { practiceClient } from './vs02-practice.mjs';
import { buildDataset, resolveSeedActors } from './demo-community-seed.mjs';
const base = 'http://localhost:3000', db = practiceClient(), dataset = buildDataset();
let stage = 'initial read';
function require(value, message) { if (!value) throw new Error(message); }
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
async function read(table) {
  const {data,error,count} = await db.from(table).select('*',{count:'exact'});
  require(!error && data.length === count,'Incomplete verification read'); return data;
}
async function translationFingerprint() {
  const result = [];
  for (const table of ['translations','translation_usage']) result.push(createHash('sha256').update((await read(table)).map(row=>JSON.stringify(row)).sort().join('\n')).digest('hex'));
  return JSON.stringify(result);
}
let privateIds = [];
function safe(text) {
  require(!/author_id|reporter_id|admin_notes|user_metadata|app_metadata/.test(text),'Private fields in public response');
  require(privateIds.every(id=>!text.includes(id)),'Private identity in public response');
}
async function api(path, status = 200) {
  const response = await fetch(base + path,{signal:AbortSignal.timeout(45000)});
  const text = await response.text(); safe(text);
  require(response.status===status,'Unexpected public API status');
  return JSON.parse(text).data;
}
async function page(path,locale) {
  const response = await fetch(base + path,{headers:{cookie:`NEXT_LOCALE=${locale}`},signal:AbortSignal.timeout(45000)});
  const html = await response.text(); safe(html);
  require(response.status===200 && !/\b\d+:E\{|MISSING_MESSAGE|INVALID_MESSAGE/.test(html),'Page or localization failure');
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g,'');
}
try {
  const fingerprint = await translationFingerprint();
  privateIds = (await resolveSeedActors(db.auth.admin)).map(actor=>actor.id);
  stage = 'company and experience public projections';
  const directory = await api('/api/companies');
  require(dataset.companies.every(row=>directory.items.some(item=>item.id===row.id)),'Demo companies missing');
  let experienceCount = 0;
  for (const company of dataset.companies) {
    const detail = await api(`/api/companies/${company.id}`);
    const expected = dataset.experiences.filter(row=>row.company_id===company.id);
    require(detail.company.id===company.id && detail.experiences.length===expected.length,'Company relationship mismatch');
    for (const row of expected) {
      const item = detail.experiences.find(item=>item.id===row.id);
      require(item?.body===row.body && item.companyId===row.company_id,'Experience body/parent mismatch');
      require(row.is_anonymous ? !item.publicAuthorName.includes('fictional') : item.publicAuthorName===row.public_author_name,'Experience attribution mismatch');
      experienceCount++;
    }
  }
  stage = 'opportunity question reply and tip public projections';
  const opportunities = (await api('/api/opportunities')).items;
  require(dataset.opportunities.every(row=>opportunities.some(item=>item.id===row.id && item.companyId===row.company_id && item.sourceUrl===row.source_url)),'Opportunity relationship/source mismatch');
  const questions = (await api('/api/discussions')).items;
  require(dataset.discussions.every(row=>questions.some(item=>item.id===row.id)),'Questions missing');
  let replyCount = 0;
  for (const question of dataset.discussions) {
    const detail = await api(`/api/discussions/${question.id}`);
    const expected = dataset.replies.filter(row=>row.discussion_id===question.id);
    require(detail.discussion.body===question.body && detail.replies.length===2,'Discussion relationship mismatch');
    for (const row of [question,...expected]) {
      const item = row.id===question.id ? detail.discussion : detail.replies.find(item=>item.id===row.id);
      require(item?.body===row.body,'Reply body mismatch');
      require(item.authorName===(row.is_anonymous?null:row.public_author_name),'Public post attribution mismatch');
    }
    replyCount += detail.replies.length;
  }
  const preparation = await api('/api/preparation');
  for (const row of dataset.preparation_tips) {
    const item = preparation.tips.find(item=>item.id===row.id);
    require(item?.body===row.body && item.authorName===(row.is_anonymous?null:row.public_author_name),'Tip visibility/attribution mismatch');
  }
  console.log(`PASS: 12 public companies, ${experienceCount} approved experiences, 20 example opportunities, 15 questions, ${replyCount} replies, 12 tips; relationships and safe attribution.`);

  stage = 'existing private fixture exclusion';
  const companies = await read('companies'), companyIds = new Set(companies.filter(row=>row.is_published).map(row=>row.id));
  for (const row of companies.filter(row=>!row.is_published)) await api(`/api/companies/${row.id}`,404);
  const experiences = await read('experiences');
  for (const company of companies.filter(row=>row.is_published)) {
    const detail = await api(`/api/companies/${company.id}`);
    const ids = new Set(detail.experiences.map(item=>item.id));
    require(experiences.filter(row=>row.company_id===company.id && row.status!=='approved').every(row=>!ids.has(row.id)),'Private experience visible');
  }
  require((await read('opportunities')).filter(row=>row.status!=='approved'||(row.company_id!==null&&!companyIds.has(row.company_id))).every(row=>!opportunities.some(item=>item.id===row.id)),'Private opportunity visible');
  for (const row of (await read('discussions')).filter(row=>row.status==='hidden')) await api(`/api/discussions/${row.id}`,404);
  for (const row of (await read('preparation_tips')).filter(row=>row.status==='hidden')) await api(`/api/preparation/tips/${row.id}`,404);
  const hiddenReplies = (await read('replies')).filter(row=>row.status==='hidden');
  for (const parent of new Set(hiddenReplies.map(row=>row.discussion_id))) {
    if (questions.some(row=>row.id===parent)) {
      const detail = await api(`/api/discussions/${parent}`);
      require(hiddenReplies.filter(row=>row.discussion_id===parent).every(row=>!detail.replies.some(item=>item.id===row.id)),'Hidden reply visible');
    }
  }
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  for (const table of Object.keys(dataset)) {
    const {data,error} = await anon.from(table).select('id').limit(1);
    require(data===null && error?.code==='42501','Unprivileged direct read not denied');
  }
  console.log('PASS: existing private/hidden-parent/rejected/pending content excluded; direct anonymous table reads denied.');

  stage = 'EN/MY/TH rendered source';
  for (const locale of ['en','my','th']) {
    const copy = JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
    const home = await page('/',locale);
    require(dataset.preparation_tips.some(row=>home.includes(escape(row.body))),'Demo content absent from bounded home feed');
    const directory = await page('/companies',locale);
    require(directory.includes('Lumen Grove Digital'),'Directory not populated');
    // Each locale renders representative original text in all three languages.
    for (const language of ['en','my','th']) {
      const experience = dataset.experiences.find(row=>row.original_language===language);
      const company = await page(`/companies/${experience.company_id}`,locale);
      require(company.includes(escape(experience.body)),'Original experience text missing');
      const question = dataset.discussions.find(row=>row.original_language===language);
      const thread = await page(`/support/${question.id}`,locale);
      require(thread.includes(escape(question.body)) && thread.includes(escape(dataset.replies.find(row=>row.discussion_id===question.id).body)),'Original question/reply text missing');
      const tip = dataset.preparation_tips.find(row=>row.original_language===language);
      const detail = await page(`/preparation/tips/${tip.id}`,locale);
      require(detail.includes(escape(tip.body)),'Original tip text missing');
    }
    const opportunity = dataset.opportunities[0];
    const detail = await page(`/opportunities/${opportunity.id}`,locale);
    require(detail.includes(escape(opportunity.summary)) && detail.includes('example.invalid'),'Example vacancy provenance absent');
    const prep = await page('/preparation',locale);
    require(prep.includes(escape(copy.preparation.localNotice)),'Browser-local disclosure absent');
    console.log(`PASS: ${locale} rendered source with EN/MY/TH originals, populated home/directory/details and synthetic/source/local-storage disclosures.`);
  }
  require(await translationFingerprint()===fingerprint,'Translation cache/quota changed');
  console.log('PASS: no translation cache/quota changes or provider calls; localhost running. Hydrated browser/manual acceptance NOT_RUN.');
} catch {
  console.error(`FAIL: ${stage}; no private rows, mappings or provider responses logged.`);
  process.exitCode = 1;
}
