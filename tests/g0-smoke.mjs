// Focused integrated journey only. Reuses accepted VS-01–04 suite evidence.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,request,json} from './helpers/synthetic-session.mjs';
let stage = 'discovery and published company';
try {
  const db = practiceClient();
  const resources = await (await request('/resources')).text();
  assert.ok(resources.includes('href="https://'));
  const {data:companies,error} = await db.from('companies').select('id').eq('name','Practice Lotus Software').eq('is_published',true).single();
  assert.ifError(error);
  const path = `/api/companies/${companies.id}`;
  const company = await json(path); assert.ok(company.experiences.length);
  const {data:cache,error:cacheError} = await db.from('translations').select('content_id,target_language,translated_text,content_version').limit(20);
  assert.ifError(cacheError);
  const cached = cache.find(row => company.experiences.some(e => e.id === row.content_id && e.contentVersion === row.content_version)); assert.ok(cached);
  stage = 'integrated guest translation from persistent Google cache';
  const translation = await json('/api/translate',undefined,200,'POST',{contentType:'experience',contentId:cached.content_id,targetLanguage:cached.target_language});
  assert.equal(translation.fromCache,true); assert.equal(translation.text,cached.translated_text);
  stage = 'student submission to admin approval to guest read';
  const student = await login('STUDENT_A'), admin = await login('ADMIN');
  const body = `G0_${randomUUID()}: Synthetic core journey smoke; no real internship claim.`;
  const created = await json(`/api/companies/${companies.id}/experiences`,student,201,'POST',{body,originalLanguage:'en',isAnonymous:true});
  assert.equal(created.status,'pending');
  assert.ok(!(await json(path)).experiences.some(e => e.id === created.id));
  await json(`/api/admin/experiences/${created.id}`,admin,200,'PATCH',{action:'approve',expectedStatus:'pending',expectedVersion:1});
  const published = (await json(path)).experiences.find(e => e.id === created.id);
  assert.equal(published.body,body); assert.equal(published.publicAuthorName,'Anonymous Student');
  assert.ok(!JSON.stringify(published).includes(student.id));
  assert.equal((await json(`/api/me/experiences/${created.id}`,student)).status,'approved');
  // Retain synthetic evidence without adding a permanent public demo listing.
  await json(`/api/admin/experiences/${created.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'approved',expectedVersion:1});
  await student.client.auth.signOut(); await admin.client.auth.signOut();
  console.log('PASS: G0 focused discovery → company → cached Google translation → synthetic student submit → admin approve → anonymous guest read and persisted owner status. Smoke fixture hidden; no completed suites repeated.');
} catch { console.error(`FAIL: G0 ${stage}; sensitive details omitted; inspect state before retry.`); process.exitCode=1; }
