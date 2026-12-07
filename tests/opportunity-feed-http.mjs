// Read-only localhost verification using the approved dataset and existing synthetic session.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDataset } from '../scripts/demo-community-seed.mjs';
import { login } from './helpers/synthetic-session.mjs';
const base = 'http://localhost:3000', dataset = buildDataset();
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
async function page(path,locale,session) {
  const cookie = [`NEXT_LOCALE=${locale}`,...(session?[...session.jar].map(([k,v])=>`${k}=${encodeURIComponent(v)}`):[])].join('; ');
  const response = await fetch(base+path,{headers:{cookie},redirect:'manual',signal:AbortSignal.timeout(45000)});
  const html = await response.text();
  assert.ok(!/\b\d+:E\{|MISSING_MESSAGE|INVALID_MESSAGE/.test(html),'No streamed/runtime localization failure');
  const rendered = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g,'');
  assert.ok(!/author_id|reporter_id|admin_notes|user_metadata|app_metadata/.test(rendered),'No private fields');
  return {response,html,rendered};
}
const destination = result => (result.response.headers.get('location')??result.html.match(/NEXT_REDIRECT;replace;([^;]+);/)?.[1])?.replaceAll('\\u0026','&').replaceAll('&amp;','&');
const noPanes = text => assert.ok(!/class="[^"]*(?:discovery-split|discovery-results|discovery-detail-pane)/.test(text));
let session;
try {
  const all = await page('/opportunities','en'); assert.equal(all.response.status,200); noPanes(all.rendered);
  assert.match(all.rendered,/feed-post opportunity-post/);assert.match(all.rendered,/aria-expanded="false"/);
  assert.ok(!/href="https?:\/\/[^"/]*\.invalid(?:\/|")/.test(all.rendered),'Reserved sources are not actionable');
  for (const [index,locale] of ['en','my','th'].entries()) {
    const copy = JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
    const item = dataset.opportunities[[0,8,14][index]], q = item.title;
    const query = new URLSearchParams({q}).toString(), href = `/opportunities/${item.id}?${query}`;
    const result = await page(`/opportunities?${query}`,locale); assert.equal(result.response.status,200); noPanes(result.rendered);
    assert.equal((result.rendered.match(/class="feed-post opportunity-post"/g)??[]).length,1);
    assert.ok(result.rendered.includes(escape(item.title)) && result.rendered.includes(escape(href)));
    assert.ok(result.rendered.includes(escape(copy.opportunityFeed.syntheticNotice)));
    const company = dataset.companies.find(company=>company.id===item.company_id);
    assert.ok(result.rendered.includes(company.name));
    const reportDestination = `${href}#report-opportunity-${item.id}`;
    assert.ok(result.rendered.includes('/auth/login?next='+encodeURIComponent(reportDestination)));
    assert.ok(!result.rendered.includes('name="reason"'),'Guest report has contextual auth instead of editable fields');
    const detail = await page(href,locale); assert.equal(detail.response.status,200); noPanes(detail.rendered);
    assert.equal((detail.rendered.match(/id="opportunity-title"/g)??[]).length,1);
    assert.ok(detail.rendered.includes(escape(item.summary)) && detail.rendered.includes(escape(item.requirements)));
    assert.ok(detail.rendered.includes(escape(`/opportunities?${query}`)));
    assert.ok(!detail.rendered.includes('class="feed-post opportunity-post"'));
    assert.ok(!detail.rendered.includes(`href="${item.source_url}"`));
    const resources = await page('/resources?q=resume&category=preparation',locale);assert.equal(resources.response.status,200);
    assert.match(resources.rendered,/discovery-resource-list/);assert.match(resources.rendered,/name="category" value="preparation"/);
    const empty = await page('/opportunities?q=OPP-no-matches-unique',locale);assert.equal(empty.response.status,200);
    assert.ok(empty.rendered.includes(escape(copy.discoveryUX.emptyOpportunities)));
    const invalid = await page('/opportunities/not-a-uuid',locale);assert.ok(invalid.response.status===404||invalid.html.includes('NEXT_HTTP_ERROR_FALLBACK;404'));
    console.log(`PASS: ${locale} single-column title search, canonical detail/back URLs, example disclosure, guest report continuity, empty/404 and unchanged resource navigation.`);
  }
  session = await login('STUDENT_A');
  const item = dataset.opportunities[0], next = `/opportunities/${item.id}?q=Product+testing#report-opportunity-${item.id}`;
  const member = await page(next,'en',session);assert.equal(member.response.status,200);assert.match(member.rendered,/name="reason"/);
  assert.ok(!member.rendered.includes('/auth/login?next='+encodeURIComponent(next)));
  const auth = await page('/auth/login?next='+encodeURIComponent(next),'en',session);assert.equal(destination(auth),next);
  console.log('PASS: signed-in report fields and safe query/action login bypass; no content/report/translation writes. Localhost running; browser history/focus/manual acceptance NOT_RUN.');
} finally { if(session) await session.client.auth.signOut({scope:'local'}); }
