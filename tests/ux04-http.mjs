// Read-only UI checks against existing synthetic fixtures. No application writes or provider calls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { practiceClient } from '../scripts/vs02-practice.mjs';
import { login } from './helpers/synthetic-session.mjs';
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
  assert.ok(!/author_id|user_metadata|app_metadata|admin_notes/.test(result.rendered), 'No private metadata');
}
const destination = result => (result.response.headers.get('location') ?? result.html.match(/NEXT_REDIRECT;replace;([^;]+);/)?.[1])?.replaceAll('\\u0026', '&').replaceAll('&amp;', '&');
function notFound(result) { assert.ok(result.response.status === 404 || result.html.includes('NEXT_HTTP_ERROR_FALLBACK;404')); }
const { data: companies, error: companyError } = await db.from('companies').select('id,name,summary,website_url,careers_url,source_url').eq('is_published', true).order('name').order('id').limit(50);
assert.ifError(companyError); assert.ok(companies.length);
const { data: experiences, error: experienceError } = await db.from('experiences').select('id,company_id,body,is_anonymous,public_author_name,author_id').eq('status', 'approved').in('company_id', companies.map(item => item.id)).limit(50);
assert.ifError(experienceError); assert.ok(experiences.length, 'Existing approved synthetic experience required');
const company = companies.find(item => item.id === experiences[0].company_id);
const visibleExperiences = experiences.filter(item => item.company_id === company.id);
const q = 'Practice';
for (const locale of ['en', 'my', 'th']) {
  const copy = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
  const directory = await page('/companies?q=Practice', locale); ok(directory);
  assert.ok(directory.rendered.includes('class="companyux-row"'));
  assert.ok(directory.rendered.includes('/companies/suggest?q=Practice'));
  assert.ok(directory.rendered.includes(escape(copy.companyUX.title)));
  assert.ok(!directory.rendered.includes('company-directory-card'));
  const profile = await page(`/companies/${company.id}?q=${q}`, locale); ok(profile);
  assert.ok(profile.rendered.includes('/companies?q=Practice'));
  assert.ok(profile.rendered.includes(`/companies/${company.id}/contribute?q=Practice`));
  assert.ok(profile.rendered.includes('class="post-avatar"'));
  assert.ok(profile.rendered.includes('translation-compact'));
  assert.ok(profile.rendered.includes(escape(copy.translation.seeTranslation)));
  assert.ok(profile.rendered.includes(escape(copy.companies.eligibility)));
  assert.ok(profile.rendered.includes(escape(company.summary)));
  for (const item of visibleExperiences) {
    assert.ok(profile.rendered.includes(escape(item.body)));
    assert.ok(!profile.html.includes(item.author_id));
    if (item.is_anonymous) assert.ok(profile.rendered.includes(escape(copy.companies.anonymous)));
  }
  assert.ok(!profile.rendered.includes('ShieldCheck'));
  for (const path of [`/companies/${company.id}/contribute?q=Practice`, '/companies/suggest?q=Practice']) {
    const guest = await page(path, locale);
    const location = destination(guest); assert.ok(location?.startsWith('/auth/login?next='));
    assert.equal(new URL(location, base).searchParams.get('next'), path);
  }
  console.log(`PASS: ${locale} directory/profile, compact safe experiences and contextual guest login`);
}
const noResults = await page('/companies?q=UX04-no-matches'); ok(noResults);
assert.ok(!noResults.rendered.includes('class="companyux-row"'));
const invalid = await page('/companies?q=a&q=b'); ok(invalid);
assert.ok(invalid.rendered.includes('Enter a single search'));
const { data: hidden, error: hiddenError } = await db.from('companies').select('id,name').eq('is_published', false).limit(2);
assert.ifError(hiddenError); assert.ok(hidden.length, 'Existing unpublished synthetic company required');
for (const item of hidden) { const result = await page(`/companies/${item.id}?q=Practice`); notFound(result); assert.ok(!result.rendered.includes(escape(item.name))); }
notFound(await page('/companies/not-a-uuid?q=Practice'));
const { data: privateExperiences, error: privateError } = await db.from('experiences').select('body,author_id').eq('company_id', company.id).in('status', ['pending', 'rejected', 'hidden']).limit(3);
assert.ifError(privateError);
const profile = await page(`/companies/${company.id}`); ok(profile);
for (const item of privateExperiences) { assert.ok(!profile.rendered.includes(escape(item.body))); assert.ok(!profile.html.includes(item.author_id)); }
const sessions = [];
try {
  const student = await login('STUDENT_A'); sessions.push(student);
  for (const locale of ['en', 'my', 'th']) for (const path of [`/companies/${company.id}/contribute?q=Practice`, '/companies/suggest?q=Practice']) {
    const form = await page(path, locale, student); ok(form);
    assert.ok(form.rendered.includes('class="companyux-form"'));
    assert.ok(form.rendered.includes(path.includes('/contribute') ? 'name="body"' : 'name="name"'));
    assert.ok(form.rendered.includes('q=Practice'));
    const loginPage = await page(`/auth/login?next=${encodeURIComponent(path)}`, locale, student);
    assert.equal(destination(loginPage), path);
  }
} finally { await Promise.allSettled(sessions.map(session => session.client.auth.signOut({ scope: 'local' }))); }
console.log('PASS: empty/invalid/unpublished/private exclusion and authenticated EN/MY/TH forms/login continuity; manual browser acceptance NOT_RUN');
