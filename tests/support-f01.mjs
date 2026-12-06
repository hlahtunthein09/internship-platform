// F-01 only. Reuse exact trusted synthetic accounts/companies; never retry writes.
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json} from './helpers/synthetic-session.mjs';
const reproduce=process.argv.includes('--reproduce');
let stage='synthetic fixture lookup';
try {
  const db=practiceClient(), a=await login('STUDENT_A'), admin=await login('ADMIN');
  const {data:companies,error}=await db.from('companies').select('id,name,is_published').in('name',['Practice Lotus Software','Practice Hidden Studio']);
  assert.ifError(error);
  const published=companies.find(c=>c.name==='Practice Lotus Software' && c.is_published);
  const hidden=companies.find(c=>c.name==='Practice Hidden Studio' && !c.is_published);
  assert.ok(published && hidden);
  const title='VS06 F-01 synthetic linked reporting regression';
  const {data:existing,error:lookupError}=await db.from('opportunities').select('id,status').eq('title',title).eq('author_id',a.id).eq('company_id',published.id).maybeSingle();
  assert.ifError(lookupError);
  let opportunity=existing;
  if(!opportunity) {
    opportunity=await json('/api/opportunities',a,201,'POST',{title,summary:'Synthetic F-01 regression only; no vacancy.',sourceUrl:'https://example.invalid/vs06-f01',companyId:published.id});
    await json(`/api/admin/opportunities/${opportunity.id}`,admin,200,'PATCH',{action:'approve',expectedStatus:'pending',expectedVersion:1});
  } else assert.equal(opportunity.status,'approved','Inspect fixture state before further writes');
  const args={p_actor:a.id,p_type:'opportunity',p_target:opportunity.id,p_reason:'other',p_details:'Synthetic F-01 verification.'};
  if(reproduce) {
    stage='reproduction through actual SDK service role';
    const {error:rpcError}=await db.rpc('submit_content_report',args);
    assert.equal(rpcError?.code,'42501');assert.match(rpcError.message,/permission denied for table companies/);
    await json('/api/reports',a,503,'POST',{targetType:'opportunity',targetId:opportunity.id,reasonCode:'other'});
    const {count,error:countError}=await db.from('reports').select('id',{count:'exact',head:true}).eq('target_type','opportunity').eq('target_id',opportunity.id).eq('reporter_id',a.id);
    assert.ifError(countError);assert.equal(count,0);
    console.log('REPRODUCED F-01: actual service-role SDK RPC 42501 (company permission denied); application POST 503; no report persisted.');
  } else {
    stage='published linked report and admin hide through application';
    const {data:locked,error:lockError}=await db.rpc('lock_report_target',{p_type:'opportunity',p_id:opportunity.id,p_visible:true});
    assert.ifError(lockError);assert.equal(locked,true);
    const report=await json('/api/reports',a,201,'POST',{targetType:'opportunity',targetId:opportunity.id,reasonCode:'other'});
    const result=await json(`/api/admin/reports/${report.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'open'});
    assert.equal(result.status,'hidden');
    const {data:stored,error:storedError}=await db.from('opportunities').select('status').eq('id',opportunity.id).single();
    assert.ifError(storedError);assert.equal(stored.status,'hidden');
    assert.equal((await json('/api/opportunities?q=VS06%20F-01')).items.length,0);
    console.log('PASS F-01: actual service-role parent lock; application report 201/admin hide 200; persisted hidden and public listing absent.');
    stage='unpublished company-linked reporting denial';
    // Deliberately approved child of an unpublished synthetic company tests parent visibility.
    // Reviewed fixture insert uses the verified dedicated actor; no company/Auth changes.
    const {data:fixture,error:fixtureError}=await db.from('opportunities').insert({author_id:a.id,company_id:hidden.id,
      title:'VS06 F-01 synthetic unpublished parent',summary:'Synthetic F-01 visibility test.',source_url:'https://example.invalid/vs06-f01-hidden',status:'approved'}).select('id').single();
    assert.ifError(fixtureError);
    const {error:hiddenError}=await db.rpc('submit_content_report',{...args,p_target:fixture.id});
    assert.equal(hiddenError?.code,'P0002');
    await json('/api/reports',a,404,'POST',{targetType:'opportunity',targetId:fixture.id,reasonCode:'other'});
    const {count,error:countError}=await db.from('reports').select('id',{count:'exact',head:true}).eq('target_type','opportunity').eq('target_id',fixture.id);
    assert.ifError(countError);assert.equal(count,0);
    await json(`/api/admin/opportunities/${fixture.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'approved',expectedVersion:1});
    console.log('PASS F-01: unpublished linked target SDK P0002/application 404; no report persisted; fixture hidden.');
    stage='unauthorized direct access and company write denial';
    const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    for(const client of [anon,a.client]) {
      for(const table of ['companies','reports','opportunities']) assert.equal((await client.from(table).select('id').limit(1)).error?.code,'42501');
      assert.equal((await client.rpc('lock_report_company',{p_id:published.id,p_visible:true})).error?.code,'42501');
      assert.equal((await client.rpc('lock_report_target',{p_type:'opportunity',p_id:opportunity.id,p_visible:true})).error?.code,'42501');
      assert.equal((await client.rpc('submit_content_report',args)).error?.code,'42501');
      assert.equal((await client.rpc('review_content_report',{p_actor:admin.id,p_id:report.id,p_action:'hide'})).error?.code,'42501');
    }
    // Empty predicate proves UPDATE privilege remains denied without risking a write.
    assert.equal((await db.from('companies').update({summary:'Must never be writable'}).eq('id','00000000-0000-4000-8000-000000000000')).error?.code,'42501');
    console.log('PASS F-01: anon/auth table/helper/report RPC access denied; application service role company UPDATE still denied.');
  }
  await a.client.auth.signOut();await admin.client.auth.signOut();
} catch(error) {
  console.error(`FAIL F-01: ${stage}; inspect persisted fixture state before recovery. Sensitive details omitted.`);
  if(typeof error.actual==='number') console.error(JSON.stringify({actual:error.actual,expected:error.expected}));
  process.exitCode=1;
}
