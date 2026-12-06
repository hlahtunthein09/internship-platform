// VS-08 only. Prepare a synthetic tip, restart app, then verify/hide that fixture.
import assert from 'node:assert/strict';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json,request} from './helpers/synthetic-session.mjs';
const body='VS08 persistence <script>syntheticOnly()</script><img src=x onerror="syntheticOnly()">';
try {
  const db=practiceClient(),a=await login('STUDENT_A');
  if(process.argv.includes('--prepare')) {
    const {data,error}=await db.from('preparation_tips').select('id,status').eq('author_id',a.id).eq('body',body).maybeSingle();assert.ifError(error);
    if(data)assert.equal(data.status,'published');
    else await json('/api/preparation/tips',a,201,'POST',{body,originalLanguage:'en',isAnonymous:true});
    console.log('PASS: VS-08 persisted tip fixture prepared.');
  } else {
    const admin=await login('ADMIN');
    const {data,error}=await db.from('preparation_tips').select('id,status').eq('author_id',a.id).eq('body',body).single();assert.ifError(error);assert.equal(data.status,'published');
    assert.equal((await json(`/api/preparation/tips/${data.id}`)).body,body);
    assert.equal((await json(`/api/me/preparation-tips/${data.id}`,a)).status,'published');
    const html=await (await request(`/preparation/tips/${data.id}`)).text();assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>syntheticOnly()'));assert.ok(!html.includes('<img src=x onerror='));
    const report=await json('/api/reports',a,201,'POST',{targetType:'preparation_tip',targetId:data.id,reasonCode:'unsafe'});
    await json(`/api/admin/reports/${report.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'open'});
    assert.equal((await json(`/api/me/preparation-tips/${data.id}`,a)).status,'hidden');
    const resources=(await json('/api/preparation')).resources;
    assert.equal(resources.find(row=>row.sourceUrl==='https://ocs.yale.edu/channels/the-behavioral-interview/').checkedDate,'2026-12-06');
    await admin.client.auth.signOut();
    console.log('PASS: VS-08 tip/attribution and curated source date survive app restart; untrusted text escaped; fixture hidden with persisted own status.');
  }
  await a.client.auth.signOut();
} catch {console.error('FAIL: VS-08 focused persistence/escaping; sensitive details omitted. Inspect state before recovery.');process.exitCode=1;}
