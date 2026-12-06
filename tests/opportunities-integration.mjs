// Essential new-feature checks only; all content/accounts are synthetic.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,request,json} from './helpers/synthetic-session.mjs';
let stage='public listing';
try {
  const db=practiceClient();
  const publicBefore=await json('/api/opportunities'); assert.ok(Array.isArray(publicBefore.items));
  console.log('PASS: public listing API available');
  const a=await login('STUDENT_A'), b=await login('STUDENT_B'), admin=await login('ADMIN');
  const marker=`VS05_${randomUUID()}`;
  const input={title:`${marker} synthetic practice opportunity`,summary:'Synthetic demo only; no actual vacancy or eligibility claim.',requirements:'Requirements unknown; consult original source.',sourceUrl:'https://example.invalid/synthetic-opportunity',sourceDate:'2026-12-01',deadline:'2099-12-31'};
  const action=(id,action,session=admin,status='pending',version=1,expected=200)=>json(`/api/admin/opportunities/${id}`,session,expected,'PATCH',{action,expectedStatus:status,expectedVersion:version});
  stage='authentication, strict input and origin';
  await json('/api/opportunities',undefined,401,'POST',input);
  await json('/api/me/opportunities',undefined,401);
  await json('/api/admin/opportunities',a,403);
  await json('/api/opportunities',a,403,'POST',input,{origin:'https://untrusted.invalid'});
  for(const extra of [{authorId:b.id},{status:'approved'},{sourceUrl:'javascript:bad'},{sourceUrl:'https://user:password@example.invalid'},{deadline:'2026-02-30'},{summary:'x'.repeat(2001)}])
    await json('/api/opportunities',a,400,'POST',{...input,...extra});
  const {data:companies,error:companyError}=await db.from('companies').select('id,is_published').in('name',['Practice Lotus Software','Practice Hidden Studio']); assert.ifError(companyError);
  const visible=companies.find(c=>c.is_published), hidden=companies.find(c=>!c.is_published); assert.ok(visible && hidden);
  await json('/api/opportunities',a,404,'POST',{...input,companyId:hidden.id});
  console.log(`PASS: ${stage}`);
  stage='pending persistence, ownership and public privacy';
  const submitted=await json('/api/opportunities',a,201,'POST',{...input,companyId:visible.id}); assert.equal(submitted.status,'pending');
  assert.equal((await json(`/api/me/opportunities/${submitted.id}`,a)).status,'pending');
  await json(`/api/me/opportunities/${submitted.id}`,b,404);
  assert.ok(!(await json('/api/opportunities')).items.some(row=>row.id===submitted.id));
  const {data:stored,error:storedError}=await db.from('opportunities').select('author_id,status').eq('id',submitted.id).single(); assert.ifError(storedError);
  assert.equal(stored.author_id,a.id); assert.equal(stored.status,'pending');
  await action(submitted.id,'approve',a,'pending',1,403);
  const queue=await json('/api/admin/opportunities',admin); assert.ok(queue.items.some(row=>row.id===submitted.id));
  const serialized=JSON.stringify(queue); for(const s of [a,b,admin]) assert.ok(!serialized.includes(s.id));
  console.log(`PASS: ${stage}`);
  stage='approved public listing, search, stale decisions and reload';
  await action(submitted.id,'approve');
  const pub=await json(`/api/opportunities?q=${marker}`); const row=pub.items.find(row=>row.id===submitted.id); assert.ok(row);
  assert.equal(row.summary,input.summary); assert.equal(row.deadlineState,'future'); assert.equal(row.freshness,'unknown');
  assert.ok(!('status' in row) && !('contentVersion' in row));
  for(const s of [a,b,admin]) assert.ok(!JSON.stringify(pub).includes(s.id));
  await action(submitted.id,'approve',admin,'pending',1,409);
  await action(submitted.id,'hide',admin,'approved',99,409);
  assert.equal((await json(`/api/me/opportunities/${submitted.id}`,a)).status,'approved');
  assert.equal((await json('/api/opportunities?q=not-present-vs05')).items.length,0);
  await json('/api/opportunities?q=a&q=b',undefined,400);
  console.log(`PASS: ${stage}`);
  stage='self approval, rejection, hiding and concurrent moderation';
  const self=await json('/api/opportunities',admin,201,'POST',{...input,title:`${marker} self-review denial`});
  await action(self.id,'approve',admin,'pending',1,403); await action(self.id,'reject');
  await action(self.id,'approve',admin,'rejected',1,409);
  const rejected=await json('/api/opportunities',b,201,'POST',{...input,title:`${marker} rejection`});
  await action(rejected.id,'reject'); await action(rejected.id,'approve',admin,'rejected',1,409);
  const race=await json('/api/opportunities',b,201,'POST',{...input,title:`${marker} concurrent decision`});
  const decisions=await Promise.all(['approve','reject'].map(action=>request(`/api/admin/opportunities/${race.id}`,admin,'PATCH',{action,expectedStatus:'pending',expectedVersion:1})));
  assert.deepEqual(decisions.map(r=>r.status).sort(),[200,409]);
  if((await json(`/api/me/opportunities/${race.id}`,b)).status==='approved') await action(race.id,'hide',admin,'approved');
  const hiddenListing=await json('/api/opportunities',a,201,'POST',{...input,title:`${marker} hidden`});
  await action(hiddenListing.id,'approve'); await action(hiddenListing.id,'hide',admin,'approved');
  const current=await json(`/api/opportunities?q=${marker}`);
  assert.equal(current.items.length,1); assert.equal(current.items[0].id,submitted.id);
  console.log(`PASS: ${stage}`);
  stage='direct table, view, RPC and self-promotion denial';
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  for(const client of [anon,a.client]) {
    for(const table of ['opportunities','public_opportunities']) assert.equal((await client.from(table).select('id').limit(1)).error?.code,'42501');
    assert.equal((await client.from('opportunities').insert({author_id:a.id,title:'Denied',summary:'Denied',source_url:input.sourceUrl})).error?.code,'42501');
    assert.equal((await client.rpc('moderate_opportunity',{p_actor:admin.id,p_id:submitted.id,p_action:'hide',p_expected_status:'approved',p_expected_version:1})).error?.code,'42501');
    assert.equal((await client.rpc('submit_opportunity',{p_actor:a.id,p_company:null,p_title:'Denied',p_summary:'Denied',p_requirements:null,p_source_url:input.sourceUrl,p_source_date:null,p_deadline:null,p_last_checked_at:null})).error?.code,'42501');
  }
  console.log(`PASS: ${stage}`);
  stage='functional UI server output and identity privacy';
  for(const [path,session,expected] of [['/opportunities',undefined,'Community opportunities'],['/opportunities/submit',a,'Submit for review'],['/my/opportunities',a,'My opportunities'],['/admin/opportunities',admin,'Opportunity moderation']]) {
    const html=await (await request(path,session)).text(); assert.ok(html.includes(expected));
    for(const s of [a,b,admin]) assert.ok(!html.includes(s.id));
    assert.ok(!html.includes('author_id'));
  }
  await a.client.auth.signOut(); await b.client.auth.signOut(); await admin.client.auth.signOut();
  console.log(`PASS: ${stage}`);
  console.log('PASS: VS-05 essential integration complete; one approved synthetic opportunity retained, other fixtures rejected/hidden. No private data logged.');
} catch(error) {
  console.error(`FAIL: VS-05 ${stage}; sensitive details omitted. Inspect persisted state before recovery.`);
  if(typeof error.actual==='number') console.error(JSON.stringify({actual:error.actual,expected:error.expected}));
  process.exitCode=1;
}
