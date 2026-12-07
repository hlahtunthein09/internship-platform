// Read-only application checks; only existing trusted synthetic Auth sessions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { login } from './helpers/synthetic-session.mjs';
const base = 'http://localhost:3000';
const visible = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
// Next may deliver a redirect inside an escaped streamed RSC instruction.
const redirectLocation = result => (result.response.headers.get('location') ?? result.html.match(/NEXT_REDIRECT;replace;([^;]+);/)?.[1])?.replaceAll('\\u0026', '&').replaceAll('&amp;', '&');
async function page(path, session, locale = 'en') {
  const cookie = ['NEXT_LOCALE=' + locale, ...(session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`) : [])].join('; ');
  const response = await fetch(new URL(path, base), { headers: { cookie }, redirect: 'manual', signal: AbortSignal.timeout(45000) });
  const html = await response.text();
  return { response, html, rendered: visible(html) };
}
function rendered(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), 'No streamed runtime failure');
  assert.ok(!result.rendered.includes('MISSING_MESSAGE'), 'No missing translation labels');
}
for (const locale of ['en', 'my', 'th']) {
  const copy = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')).communityHome;
  const result = await page('/', null, locale); rendered(result);
  assert.ok(result.rendered.includes(copy.title));
  assert.ok(result.rendered.includes('class="feed-post"'), 'Actual public data rendered');
  assert.ok(!result.rendered.includes(copy.unavailable.split('{types}')[0]), 'All four public sources available');
  for (const label of Object.values(copy.nav)) assert.ok(result.rendered.includes(label));
  assert.ok(!result.rendered.includes('landing-hero'));
  for (const type of ['experience', 'question', 'opportunity', 'tip']) {
    const filtered = await page(`/?type=${type}&compose=${type}`, null, locale); rendered(filtered);
    assert.ok(filtered.rendered.includes(copy.authNotice));
    assert.ok(filtered.rendered.includes('/auth/login?next='));
    assert.ok(!filtered.rendered.includes('<form'), 'Guest composer has no editable form');
    console.log(`PASS: ${locale} ${type} public filter + contextual guest composer`);
  }
}
for (const path of ['/support/ask', '/opportunities/submit', '/preparation/contribute', '/companies/suggest']) {
  const result = await page(path);
  const location = redirectLocation(result);
  assert.ok(location?.includes('/auth/login?next='), 'Contextual redirect preserves destination');
}
for (const query of ['code=synthetic&next=//evil.invalid', 'code=a&code=b']) {
  const result = await page(`/auth/callback?${query}`);
  assert.match(result.response.headers.get('location'), /^\/auth\/error\?code=(invalid_link|invalid_destination)$/);
}
const sessions = [];
try {
  const student = await login('STUDENT_A'); sessions.push(student);
  for (const type of ['experience', 'question', 'opportunity', 'tip']) {
    const result = await page(`/?type=${type}&compose=${type}`, student); rendered(result);
    assert.ok(!result.rendered.includes('You can read freely.'));
    assert.ok(result.rendered.includes(type === 'experience' ? 'Choose a published company' : '<form'), 'Authenticated typed composer available');
  }
  for (const path of ['/auth/login', '/auth/login?next=%2F%3Ftype%3Dtip%26compose%3Dtip', '/auth/sign-up?next=//evil.invalid']) {
    const result = await page(path, student);
    const expected = path.includes('type%3Dtip') ? '/?type=tip&compose=tip' : '/';
    const location = redirectLocation(result);
    assert.equal(location, expected);
  }
  const home = await page('/', student); rendered(home);
  assert.ok(!home.rendered.includes('vs03.student-a@example.invalid'), 'Email not exposed in shared shell');
  console.log('PASS: trusted synthetic student composer, safe login bypass, return intent and private shell identity');
} finally {
  await Promise.allSettled(sessions.map(session => session.client.auth.signOut({ scope: 'local' })));
}
console.log('PASS: community HTTP rendering checks; browser behavior remains NOT_RUN');
