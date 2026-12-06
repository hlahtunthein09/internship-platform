// VS-08 only: actual application service-role SDK/HTTP, dedicated synthetic actors.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json,request} from './helpers/synthetic-session.mjs';
let stage='preparation read API';
try {
  const before=await json('/api/preparation');assert.ok(Array.isArray(before.resources) && Array.isArray(before.tips));
  assert.ok(before.resources.length>=3);
  for(const row of before.resources){assert.match(row.sourceUrl,/^https?:\/\//);assert.ok(row.checkedDate===null || /^\d{4}-\d{2}-\d{2}$/.test(row.checkedDate));}
  assert.ok(before.resources.some(r=>r.sourceUrl==='https://ocs.yale.edu/channels/the-behavioral-interview/'));
  const db=practiceClient(),a=await login('STUDENT_A'),b=await login('STUDENT_B'),admin=await login('ADMIN');
  const marker=`VS08_${randomUUID()}`,input={body:`${marker} Synthetic senior tip. Prepare your own examples and confirm requirements.`,originalLanguage:'en',isAnonymous:true};
  stage='guest/strict input/origin and actor spoof denial';
  await json('/api/preparation/tips',undefined,401,'POST',input);await json('/api/me/preparation-tips',undefined,401);
  await json('/api/preparation/tips',a,403,'POST',input,{origin:'https://bad.invalid'});
  for(const extra of [{authorId:b.id},{status:'pending'},{body:' '},{body:'x'.repeat(2001)},{isAnonymous:false},{displayName:'Unwanted name'}]) await json('/api/preparation/tips',a,400,'POST',{...input,...extra});
  console.log(`PASS: ${stage}`);
  stage='immediate published anonymous/named tips and persistence/ownership';
  const tip=await json('/api/preparation/tips',a,201,'POST',input);assert.equal(tip.status,'published');
  const detail=await json(`/api/preparation/tips/${tip.id}`);assert.equal(detail.authorName,null);assert.equal(detail.body,input.body);
  assert.ok((await json('/api/preparation')).tips.some(row=>row.id===tip.id));
  assert.equal((await json(`/api/me/preparation-tips/${tip.id}`,a)).status,'published');await json(`/api/me/preparation-tips/${tip.id}`,b,404);
  const {data:stored,error:storedError}=await db.from('preparation_tips').select('author_id,public_author_name,status').eq('id',tip.id).single();assert.ifError(storedError);assert.equal(stored.author_id,a.id);assert.equal(stored.public_author_name,null);assert.equal(stored.status,'published');
  const named=await json('/api/preparation/tips',b,201,'POST',{...input,body:`${marker} Synthetic named tip`,isAnonymous:false,displayName:'Synthetic Senior'});
  assert.equal((await json(`/api/preparation/tips/${named.id}`)).authorName,'Synthetic Senior');
  const sdk=await db.rpc('submit_preparation_tip',{p_actor:a.id,p_body:`${marker} SDK synthetic tip`,p_language:'en',p_anonymous:true,p_name:null});assert.ifError(sdk.error);assert.equal(sdk.data[0].status,'published');
  console.log(`PASS: ${stage}`);
  stage='shared report privacy/admin preview/hide and stale/hidden denial';
  const report=await json('/api/reports',a,201,'POST',{targetType:'preparation_tip',targetId:named.id,reasonCode:'other',details:'Synthetic moderation check.'});
  await json(`/api/me/reports/${report.id}`,b,404);
  await json(`/api/admin/reports/${report.id}`,a,403,'PATCH',{action:'hide',expectedStatus:'open'});
  await json('/api/reports',a,409,'POST',{targetType:'preparation_tip',targetId:named.id,reasonCode:'other'});
  const queue=await json('/api/admin/reports',admin),row=queue.items.find(row=>row.id===report.id);assert.equal(row.target.body,`${marker} Synthetic named tip`);
  for(const payload of [detail,queue]) {assert.ok(!/author_id|reporter_id|reporterId/.test(JSON.stringify(payload)));for(const s of [a,b,admin])assert.ok(!JSON.stringify(payload).includes(s.id));}
  const adminHtml=await (await request('/admin/reports',admin)).text();assert.ok(adminHtml.includes(`href="/preparation/tips/${named.id}"`));
  await json(`/api/admin/reports/${report.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'open'});
  await json(`/api/admin/reports/${report.id}`,admin,409,'PATCH',{action:'dismiss',expectedStatus:'open'});
  await json(`/api/preparation/tips/${named.id}`,undefined,404);assert.ok(!(await json('/api/preparation')).tips.some(row=>row.id===named.id));
  await json('/api/reports',a,404,'POST',{targetType:'preparation_tip',targetId:named.id,reasonCode:'spam'});
  assert.equal((await json(`/api/me/preparation-tips/${named.id}`,b)).status,'hidden');
  // Verify new RPC+report lock/hide using actual service-role SDK too.
  const {data:locked,error:lockError}=await db.rpc('lock_report_target',{p_type:'preparation_tip',p_id:sdk.data[0].id,p_visible:true});assert.ifError(lockError);assert.equal(locked,true);
  const sdkReport=await db.rpc('submit_content_report',{p_actor:b.id,p_type:'preparation_tip',p_target:sdk.data[0].id,p_reason:'other',p_details:null});assert.ifError(sdkReport.error);
  const sdkHide=await db.rpc('review_content_report',{p_actor:admin.id,p_id:sdkReport.data[0].id,p_action:'hide'});assert.ifError(sdkHide.error);assert.equal(sdkHide.data[0].status,'hidden');
  console.log(`PASS: ${stage}`);
  stage='new table/view/RPC and source-update denial';
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  for(const client of [anon,a.client]) {
    for(const table of ['preparation_tips','public_preparation_tips','resources'])assert.equal((await client.from(table).select('id').limit(1)).error?.code,'42501');
    assert.equal((await client.rpc('submit_preparation_tip',{p_actor:a.id,p_body:'Denied',p_language:'en',p_anonymous:true,p_name:null})).error?.code,'42501');
    assert.equal((await client.rpc('lock_report_target',{p_type:'preparation_tip',p_id:tip.id,p_visible:true})).error?.code,'42501');
  }
  assert.equal((await db.from('preparation_tips').update({body:'Denied'}).eq('id',tip.id)).error?.code,'42501');
  console.log(`PASS: ${stage}`);
  stage='page output/privacy/checklist disclosure';
  for(const [path,session,text] of [['/preparation',undefined,'Preparation Center'],['/preparation/contribute',a,'Share a senior tip'],[`/preparation/tips/${tip.id}`,undefined,input.body],['/my/preparation-tips',a,'My preparation tips']]) {
    const html=await (await request(path,session)).text();assert.ok(html.includes(text));for(const s of [a,b,admin])assert.ok(!html.includes(s.id));assert.ok(!html.includes('author_id'));
    if(path==='/preparation'){assert.ok(html.includes('not synchronized across devices or accounts'));assert.ok(html.includes('same browser profile'));}
  }
  await a.client.auth.signOut();await b.client.auth.signOut();await admin.client.auth.signOut();
  console.log('PASS: VS-08 focused integration; one synthetic tip retained, other tip fixtures hidden.');
} catch(error){console.error(`FAIL VS-08: ${stage}; sensitive details omitted. Inspect state before recovery.`);if(typeof error.actual==='number')console.error(JSON.stringify({actual:error.actual,expected:error.expected}));process.exitCode=1;}
