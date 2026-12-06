// VS-09 only. Reviewed synthetic fixture writes use the actual application service role.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json,request} from './helpers/synthetic-session.mjs';
const dictionaries=Object.fromEntries(['en','my','th'].map(l=>[l,JSON.parse(readFileSync(`messages/${l}.json`,'utf8'))]));
let stage='persisted curated sources through actual application role', fixtureId, actor;
const db=practiceClient();
try {
  const stored=await db.from('resources').select('id,support_kind,source_url,source_checked_at,is_published').not('support_kind','is',null).eq('is_published',true);
  assert.ifError(stored.error);assert.equal(stored.data.length,5);
  const directory=await json('/api/support-resources');assert.equal(directory.total,5);assert.equal(directory.items.length,5);
  assert.deepEqual(new Set(directory.items.map(r=>r.sourceUrl)),new Set(stored.data.map(r=>r.source_url)));
  for(const item of directory.items){assert.equal(item.checkedDate,'2026-12-06');assert.match(item.sourceUrl,/^https:\/\//);assert.deepEqual(Object.keys(item).sort(),['id','title','description','sourceUrl','checkedDate','kind'].sort());}
  assert.ok(directory.items.find(r=>r.sourceUrl==='https://oia.kbu.ac.th/contact/').description.includes('not a verified internship adviser'));
  assert.ok(directory.items.find(r=>r.sourceUrl==='https://www.mol.go.th/complaint').description.includes('unknown'));
  console.log(`PASS: ${stage}`);
  stage='strict search/type filters, literal wildcards and empty states';
  for(const [kind,count] of [['guideline',2],['contact',2],['external',1]]){const result=await json(`/api/support-resources?kind=${kind}`);assert.equal(result.total,count);assert.ok(result.items.every(r=>r.kind===kind));}
  assert.equal((await json('/api/support-resources?kind=contact&q=OIA')).items.length,1);
  for(const q of ['NoSuchVS09Resource','%','_','),is_published.eq.false'])assert.equal((await json(`/api/support-resources?q=${encodeURIComponent(q)}`)).items.length,0);
  for(const query of ['kind=private','kind=contact&kind=external','q=a&q=b','authorId=spoof',`q=${'a'.repeat(101)}`])await json(`/api/support-resources?${query}`,undefined,400);
  console.log(`PASS: ${stage}`);
  stage='new column actual-role insert/update, unpublished exclusion and escaped text';
  const marker=`VS09_${randomUUID()}`,body=`${marker} <script>syntheticOnly()</script>`;
  // Review: one synthetic resource, unique example.invalid source, unknown date; hide in finally.
  const inserted=await db.from('resources').insert({title:marker,description:body,category:'guide',support_kind:'guideline',source_url:`https://example.invalid/${marker}`,source_checked_at:null,is_published:false}).select('id').single();assert.ifError(inserted.error);fixtureId=inserted.data.id;
  assert.equal((await json(`/api/support-resources?q=${marker}`)).total,0);
  const publish=await db.from('resources').update({is_published:true}).eq('id',fixtureId);assert.ifError(publish.error);
  const visible=await json(`/api/support-resources?q=${marker}`);assert.equal(visible.items[0].id,fixtureId);assert.equal(visible.items[0].checkedDate,null);
  const html=await (await request(`/support/resources?q=${marker}`)).text();assert.ok(html.includes('&lt;script&gt;syntheticOnly()'));assert.ok(!html.includes('<script>syntheticOnly()'));assert.ok(html.includes('Unknown'));
  const hide=await db.from('resources').update({is_published:false}).eq('id',fixtureId);assert.ifError(hide.error);assert.equal((await json(`/api/support-resources?q=${marker}`)).total,0);
  console.log(`PASS: ${stage}`);
  stage='anonymous/authenticated direct table select and classification write denial';
  actor=await login('STUDENT_A');
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  for(const client of [anon,actor.client]){assert.equal((await client.from('resources').select('support_kind').limit(1)).error?.code,'42501');assert.equal((await client.from('resources').update({support_kind:'contact'}).eq('id',fixtureId)).error?.code,'42501');}
  console.log(`PASS: ${stage}`);
  stage='EN/MY/TH server output, locale controls and fallback';
  const escaped=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
  for(const locale of ['en','my','th']){
    const d=dictionaries[locale],headers={cookie:`NEXT_LOCALE=${locale}`};
    for(const [path,text]of [['/support/resources',d.supportResources.title],['/companies',d.companies.title],['/',d.home.discoverTitle],['/auth/login',d.auth.loginDescription],['/auth/sign-up',d.auth.signUpDescription],['/auth/forgot-password',d.auth.resetDescription],['/auth/sign-up-success',d.auth.confirmNotice],['/auth/error',d.auth.requestFailed],['/auth/update-password',d.auth.newPasswordDescription]]){
      const response=await request(path,undefined,'GET',undefined,headers);assert.equal(response.status,200);const source=await response.text();
      // Strip scripts: messages in serialized RSC/provider data alone are insufficient.
      const markup=source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');assert.ok(markup.includes(escaped(text)),`${locale} ${path}`);assert.ok(markup.includes(`lang="${locale}"`));assert.ok(markup.includes(escaped(d.common.language)));
      assert.ok(!source.includes('MISSING_MESSAGE'));assert.ok(!source.includes(actor.id));
    }
    const invalid=await (await request('/support/resources?kind=bad',undefined,'GET',undefined,headers)).text();assert.ok(invalid.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').includes(escaped(d.supportResources.invalid)));
    const empty=await (await request('/support/resources?q=NoSuchVS09Resource',undefined,'GET',undefined,headers)).text();assert.ok(empty.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').includes(escaped(d.supportResources.empty)));
  }
  const fallback=await (await request('/support/resources',undefined,'GET',undefined,{cookie:'NEXT_LOCALE=fr'})).text();assert.ok(fallback.includes('<div lang="en">'));
  const sessionCookie=[...actor.jar].map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('; ');
  const own=await (await request('/protected',actor,'GET',undefined,{cookie:`${sessionCookie}; NEXT_LOCALE=th`})).text();assert.ok(own.includes(escaped(dictionaries.th.auth.protectedNotice)));
  console.log(`PASS: ${stage}; HTTP/server markup evidence only, not browser rendering or interaction.`);
} catch(error){console.error(`FAIL VS-09: ${stage}; sensitive details omitted.`);if(typeof error.actual==='number')console.error(JSON.stringify({actual:error.actual,expected:error.expected}));process.exitCode=1;}
finally {
  if(fixtureId){const result=await db.from('resources').update({is_published:false}).eq('id',fixtureId);if(result.error){console.error('FAIL: synthetic resource cleanup; inspect state before retry.');process.exitCode=1;}else console.log('PASS: synthetic resource hidden.');}
  if(actor)await actor.client.auth.signOut();
}
