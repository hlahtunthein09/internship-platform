// Read-only checks against existing published synthetic data. No session or content writes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { practiceClient } from '../scripts/vs02-practice.mjs';
const base = 'http://localhost:3000', db = practiceClient();
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
async function page(path, locale = 'en') {
  const response = await fetch(base + path, { headers: { cookie: `NEXT_LOCALE=${locale}` }, signal: AbortSignal.timeout(45000) });
  const html = await response.text();
  const rendered = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
  return { response, html, rendered };
}
function ok(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), 'No streamed application failure');
  assert.ok(!/MISSING_MESSAGE|INVALID_MESSAGE/.test(result.html), 'No localization failure');
  assert.ok(!/author_id|app_metadata|user_metadata|admin_notes/.test(result.rendered), 'No private mappings or metadata');
}
const api = await fetch(base + '/api/opportunities');
assert.equal(api.status, 200);
const items = (await api.json()).data.items;
assert.ok(items.length, 'Existing public synthetic opportunity required');
const item = items[0];
for (const locale of ['en', 'my', 'th']) {
  const copy = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')).discoveryUX;
  const listing = await page('/opportunities', locale); ok(listing);
  assert.ok(listing.rendered.includes(escape(copy.internships)));
  assert.ok(listing.rendered.includes('class="discovery-result"'));
  assert.ok(listing.rendered.includes(escape(item.title)));
  assert.ok(!listing.rendered.includes('student-list-card'));
  const detail = await page(`/opportunities/${item.id}?q=UX03-no-matches`, locale); ok(detail);
  assert.ok(detail.rendered.includes('data-detail-route="true"'));
  assert.ok(detail.rendered.includes(escape(item.summary)));
  assert.ok(detail.rendered.includes('/opportunities?q=UX03-no-matches'));
  assert.ok(detail.rendered.includes(escape(copy.outsideResults)));
  assert.ok(detail.rendered.includes('rel="noopener noreferrer"'));
  assert.ok(detail.rendered.includes('class="report-control"'));
  const resources = await page('/resources?q=practice&category=guide', locale); ok(resources);
  assert.ok(resources.rendered.includes(escape(copy.resources)));
  assert.ok(resources.rendered.includes('/resources?q=practice&amp;category=networking'));
  assert.ok(resources.rendered.includes('type="hidden" name="category" value="guide"'));
  console.log(`PASS: ${locale} canonical list/detail, source/report and resource query/category continuity`);
}
const empty = await page('/opportunities?q=UX03-no-matches'); ok(empty);
assert.ok(!empty.rendered.includes('class="discovery-result"'));
for (const category of ['job-board', 'preparation', 'guide', 'networking']) {
  const { data, error, count } = await db.from('resources').select('id,title', { count: 'exact' }).eq('is_published', true).eq('category', category).order('created_at', { ascending: false }).limit(50);
  assert.ifError(error);
  const result = await page(`/resources?category=${category}`); ok(result);
  for (const resource of data) assert.ok(result.rendered.includes(escape(resource.title)), 'Filtered public row rendered');
  assert.equal((result.rendered.match(/class="discovery-resource"/g) ?? []).length, data.length);
  if (count) assert.ok(result.rendered.includes(`Showing ${data.length} of ${count} matching resources.`));
}
const { data: hidden, error } = await db.from('opportunities').select('id,title,author_id').in('status', ['pending', 'hidden', 'rejected']).limit(3);
assert.ifError(error); assert.ok(hidden.length, 'Existing nonpublic synthetic fixture required');
for (const row of [...hidden, { id: 'bad', title: 'DO_NOT_MATCH', author_id: 'DO_NOT_MATCH' }]) {
  const result = await page(`/opportunities/${row.id}`);
  assert.ok(result.response.status === 404 || result.html.includes('NEXT_HTTP_ERROR_FALLBACK;404'));
  assert.ok(!result.html.includes(row.author_id));
  assert.ok(!result.rendered.includes(escape(row.title)));
}
console.log('PASS: resource category results/counts, empty search and invalid/nonpublic detail exclusion; manual browser checks NOT_RUN');
