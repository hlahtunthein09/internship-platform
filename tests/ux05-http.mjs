// Read-only application checks. Reuse existing synthetic fixtures/sessions; no content/report/provider writes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { practiceClient } from '../scripts/vs02-practice.mjs';
import { login } from './helpers/synthetic-session.mjs';
import { toSupportResource } from '../lib/features/support-resources/contracts.ts';
const base = 'http://localhost:3000', db = practiceClient();
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
async function page(path, locale = 'en', session) {
  const cookie = [`NEXT_LOCALE=${locale}`, ...(session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`) : [])].join('; ');
  const response = await fetch(base + path, { headers: { cookie }, redirect: 'manual', signal: AbortSignal.timeout(45000) });
  const html = await response.text();
  return { response, html, rendered: html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '') };
}
function ok(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), 'No streamed runtime error');
  assert.ok(!/MISSING_MESSAGE|INVALID_MESSAGE/.test(result.html), 'No localization failure');
  assert.ok(!/author_id|reporter_id|user_metadata|app_metadata|admin_notes/.test(result.rendered), 'No private mappings');
  assert.ok(!result.rendered.includes('translation-compact'), 'No discussion/reply translation controls');
}
const destination = result => (result.response.headers.get('location') ?? result.html.match(/NEXT_REDIRECT;replace;([^;]+);/)?.[1])?.replaceAll('\\u0026', '&').replaceAll('&amp;', '&');
const publicResponse = await fetch(base + '/api/discussions'); assert.equal(publicResponse.status, 200);
const items = (await publicResponse.json()).data.items; assert.ok(items.length);
const { data: publishedReplies, error: replyError } = await db.from('replies').select('discussion_id,author_id').eq('status', 'published').in('discussion_id', items.map(item => item.id)).limit(100);
assert.ifError(replyError);
const discussion = items.find(item => publishedReplies.some(reply => reply.discussion_id === item.id)) ?? items[0];
const detailResponse = await fetch(base + `/api/discussions/${discussion.id}`); assert.equal(detailResponse.status, 200);
const detail = (await detailResponse.json()).data;
const replyDestination = `/support/${discussion.id}#reply`, reportDestination = `/support/${discussion.id}#report-discussion-${discussion.id}`;
for (const locale of ['en', 'my', 'th']) {
  const copy = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
  const feed = await page('/support', locale); ok(feed);
  assert.ok(feed.rendered.includes(escape(copy.supportUX.title)));
  assert.ok(feed.rendered.includes('class="post-header"') && feed.rendered.includes('class="post-avatar"'));
  assert.ok(feed.rendered.includes('class="supportux-entry"'));
  assert.ok(!feed.rendered.includes('<form'), 'Guest feed has no editable contribution/report forms');
  const thread = await page(`/support/${discussion.id}`, locale); ok(thread);
  assert.ok(thread.rendered.includes(escape(discussion.body)));
  assert.ok(thread.rendered.includes(`/auth/login?next=${encodeURIComponent(replyDestination)}`));
  assert.ok(thread.rendered.includes(`/auth/login?next=${encodeURIComponent(reportDestination)}`));
  assert.ok(!thread.rendered.includes('<form'), 'Guest thread has no editable forms');
  for (const reply of detail.replies) assert.ok(thread.rendered.includes(escape(reply.body)));
  const resources = await page('/support/resources?q=practice&kind=contact', locale); ok(resources);
  assert.ok(resources.rendered.includes('/support/resources?q=practice&amp;kind=guideline'));
  assert.ok(resources.rendered.includes('type="hidden" name="kind" value="contact"'));
  assert.ok(resources.rendered.includes(escape(copy.supportResources.unknowns)));
  const ask = await page('/support/ask', locale);
  assert.equal(new URL(destination(ask), base).searchParams.get('next'), '/support/ask');
  console.log(`PASS: ${locale} public feed/thread, safe auth actions, published replies and resource URL state`);
}
for (const kind of ['guideline', 'contact', 'external']) {
  const { data, error, count } = await db.from('resources').select('id,title,description,category,source_url,source_checked_at,support_kind', { count: 'exact' }).eq('is_published', true).eq('support_kind', kind).order('created_at', { ascending: false }).limit(50);
  assert.ifError(error);
  const expected = data.map(row => toSupportResource({ id: row.id, title: row.title, description: row.description, category: row.category, sourceUrl: row.source_url, sourceCheckedAt: row.source_checked_at, supportKind: row.support_kind })).filter(Boolean);
  const result = await page(`/support/resources?kind=${kind}`); ok(result);
  for (const item of expected) assert.ok(result.rendered.includes(escape(item.title)));
  if (expected.length) assert.ok(result.rendered.includes(`Showing ${expected.length} of ${count} matching resources`));
}
const empty = await page('/support/resources?q=UX05-no-matches'); ok(empty); assert.ok(empty.rendered.includes('No matching support resources.'));
const invalid = await page('/support/resources?kind=contact&kind=all'); ok(invalid); assert.ok(invalid.rendered.includes('Use a single search'));
const { data: hidden, error: hiddenError } = await db.from('discussions').select('id,body,author_id').eq('status', 'hidden').limit(3);
assert.ifError(hiddenError); assert.ok(hidden.length, 'Existing hidden synthetic discussion required');
for (const item of [...hidden, { id: 'bad', body: 'DO_NOT_MATCH', author_id: 'DO_NOT_MATCH' }]) {
  const result = await page(`/support/${item.id}`);
  assert.ok(result.response.status === 404 || result.html.includes('NEXT_HTTP_ERROR_FALLBACK;404'));
  assert.ok(!result.rendered.includes(escape(item.body)) && !result.html.includes(item.author_id));
}
const { data: hiddenReplies, error: hiddenRepliesError } = await db.from('replies').select('body,author_id').eq('discussion_id', discussion.id).eq('status', 'hidden').limit(5);
assert.ifError(hiddenRepliesError);
const thread = await page(`/support/${discussion.id}`); ok(thread);
for (const item of hiddenReplies) assert.ok(!thread.rendered.includes(escape(item.body)));
for (const item of [...publishedReplies, ...hiddenReplies]) assert.ok(!thread.html.includes(item.author_id));
const sessions = [];
try {
  const student = await login('STUDENT_A'); sessions.push(student);
  for (const locale of ['en', 'my', 'th']) {
    const member = await page(`/support/${discussion.id}`, locale, student); ok(member);
    assert.ok(member.rendered.includes('name="body"') && member.rendered.includes('name="reason"'));
    assert.ok(!member.rendered.includes(`/auth/login?next=${encodeURIComponent(replyDestination)}`));
    const ask = await page('/support/ask', locale, student); ok(ask); assert.ok(ask.rendered.includes('name="title"'));
    for (const next of [replyDestination, reportDestination]) {
      const result = await page(`/auth/login?next=${encodeURIComponent(next)}`, locale, student);
      assert.equal(destination(result), next);
    }
  }
} finally { await Promise.allSettled(sessions.map(session => session.client.auth.signOut({ scope: 'local' }))); }
console.log('PASS: filtered resources, invalid/empty/hidden exclusion, authenticated EN/MY/TH forms and safe auth bypass; browser action/visual acceptance NOT_RUN');
