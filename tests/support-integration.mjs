import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,request,json} from './helpers/synthetic-session.mjs';
let stage='public support API';
try {
  const db=practiceClient();
  assert.ok(Array.isArray((await json('/api/discussions')).items));
  const a=await login('STUDENT_A'), b=await login('STUDENT_B'), admin=await login('ADMIN');
  const marker=`VS06_${randomUUID()}`;
  const question={title:`${marker} synthetic question`,body:'Synthetic support question. No real incident.',originalLanguage:'en',isAnonymous:true};
  const reply={body:'Synthetic peer reply; confirm with your advisor.',originalLanguage:'en',isAnonymous:false,displayName:'Synthetic Senior'};
  const report=(type,id,session=a)=>json('/api/reports',session,201,'POST',{targetType:type,targetId:id,reasonCode:'privacy',details:'Synthetic moderation test only.'});
  const review=(id,action,status=200)=>json(`/api/admin/reports/${id}`,admin,status,'PATCH',{action,expectedStatus:'open'});
  stage='guest/role/input/origin denial';
  await json('/api/discussions',undefined,401,'POST',question);
  await json('/api/reports',undefined,401,'POST',{targetType:'discussion',targetId:randomUUID(),reasonCode:'spam'});
  await json('/api/me/reports',undefined,401); await json('/api/admin/reports',a,403);
  await json('/api/discussions',a,403,'POST',question,{origin:'https://bad.invalid'});
  for(const extra of [{authorId:b.id},{status:'pending'},{publicAuthorName:'spoof'},{body:' '},{title:'x'.repeat(201)},{isAnonymous:false}])
    await json('/api/discussions',a,400,'POST',{...question,...extra});
  await json('/api/discussions/bad',undefined,400);
  await json(`/api/discussions/${randomUUID()}`,undefined,404);
  console.log(`PASS: ${stage}`);
  stage='immediate publication, persisted anonymous/named contribution';
  const post=await json('/api/discussions',a,201,'POST',question); assert.equal(post.status,'published');
  const child=await json(`/api/discussions/${post.id}/replies`,b,201,'POST',reply); assert.equal(child.status,'published');
  const detail=await json(`/api/discussions/${post.id}`);
  assert.equal(detail.discussion.authorName,null); assert.equal(detail.replies[0].authorName,'Synthetic Senior');
  assert.equal(detail.discussion.body,question.body);
  const {data:stored,error:storedError}=await db.from('discussions').select('author_id,status,public_author_name').eq('id',post.id).single(); assert.ifError(storedError);
  assert.equal(stored.author_id,a.id); assert.equal(stored.status,'published'); assert.equal(stored.public_author_name,null);
  const namedPost=await json('/api/discussions',b,201,'POST',{...question,title:`${marker} named`,isAnonymous:false,displayName:'Synthetic Student'});
  const anonChild=await json(`/api/discussions/${namedPost.id}/replies`,a,201,'POST',{...reply,isAnonymous:true,displayName:undefined});
  assert.equal((await json(`/api/discussions/${namedPost.id}`)).replies[0].authorName,null);
  console.log(`PASS: ${stage}`);
  stage='report privacy, ownership, duplicates and conditional review';
  const r=await report('reply',child.id);
  assert.equal((await json(`/api/me/reports/${r.id}`,a)).status,'open');
  await json(`/api/me/reports/${r.id}`,b,404);
  await json('/api/reports',a,409,'POST',{targetType:'reply',targetId:child.id,reasonCode:'other'});
  await json(`/api/admin/reports/${r.id}`,a,403,'PATCH',{action:'hide',expectedStatus:'open'});
  const queue=(await json('/api/admin/reports',admin)).items;
  assert.ok(queue.some(item=>item.id===r.id && item.target.body===reply.body));
  for(const payload of [detail,queue,await json('/api/me/reports',a)]) {
    const serialized=JSON.stringify(payload); assert.ok(!/reporter_id|reporterId|author_id/.test(serialized));
    for(const s of [a,b,admin]) assert.ok(!serialized.includes(s.id));
  }
  await review(r.id,'hide'); await review(r.id,'dismiss',409);
  assert.equal((await json(`/api/me/reports/${r.id}`,a)).status,'hidden');
  assert.equal((await json(`/api/discussions/${post.id}`)).replies.length,0);
  await json('/api/reports',a,404,'POST',{targetType:'reply',targetId:child.id,reasonCode:'spam'});
  console.log(`PASS: ${stage}`);
  stage='parent hide protects replies/read/write/report';
  const parentReport=await report('discussion',namedPost.id);
  const duplicate=await Promise.all([1,2].map(()=>request('/api/reports',b,'POST',{targetType:'discussion',targetId:post.id,reasonCode:'spam'})));
  assert.deepEqual(duplicate.map(r=>r.status).sort(),[201,409]);
  const parentDecisions=await Promise.all(['hide','dismiss'].map(action=>request(`/api/admin/reports/${parentReport.id}`,admin,'PATCH',{action,expectedStatus:'open'})));
  assert.deepEqual(parentDecisions.map(r=>r.status).sort(),[200,409]);
  if((await json(`/api/me/reports/${parentReport.id}`,a)).status!=='hidden') {
    const hideAgain=await report('discussion',namedPost.id); await review(hideAgain.id,'hide');
  }
  await json(`/api/discussions/${namedPost.id}`,undefined,404);
  await json(`/api/discussions/${namedPost.id}/replies`,a,404,'POST',reply);
  await json('/api/reports',a,404,'POST',{targetType:'reply',targetId:anonChild.id,reasonCode:'privacy'});
  assert.ok(!(await json('/api/discussions')).items.some(item=>item.id===namedPost.id));
  console.log(`PASS: ${stage}`);
  stage='shared opportunity reporting/hiding and nonpublic target denial';
  const input={title:`${marker} opportunity`,summary:'Synthetic report integration only.',sourceUrl:'https://example.invalid/vs06'};
  const opportunity=await json('/api/opportunities',a,201,'POST',input);
  await json('/api/reports',a,404,'POST',{targetType:'opportunity',targetId:opportunity.id,reasonCode:'spam'});
  await json(`/api/admin/opportunities/${opportunity.id}`,admin,200,'PATCH',{action:'approve',expectedStatus:'pending',expectedVersion:1});
  const oppReport=await report('opportunity',opportunity.id,b); await review(oppReport.id,'hide');
  assert.ok(!(await json(`/api/opportunities?q=${marker}`)).items.length);
  await json('/api/reports',a,404,'POST',{targetType:'discussion',targetId:randomUUID(),reasonCode:'spam'});
  console.log(`PASS: ${stage}`);
  stage='direct table/view/RPC denial';
  const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  for(const client of [anon,a.client]) {
    for(const table of ['discussions','replies','reports','public_discussions','public_replies']) assert.equal((await client.from(table).select('id').limit(1)).error?.code,'42501');
    for(const [fn,args] of [['read_support_discussion',{p_id:post.id}],['submit_support_post',{p_actor:a.id,p_parent:null,p_title:'Denied',p_body:'Denied',p_language:'en',p_anonymous:true,p_name:null}],['submit_content_report',{p_actor:a.id,p_type:'discussion',p_target:post.id,p_reason:'spam',p_details:null}],['review_content_report',{p_actor:admin.id,p_id:r.id,p_action:'hide'}],['lock_report_target',{p_type:'discussion',p_id:post.id,p_visible:true}]])
      assert.equal((await client.rpc(fn,args)).error?.code,'42501');
  }
  console.log(`PASS: ${stage}`);
  stage='UI server output, safe rendering and private identity';
  for(const [path,session,text] of [['/support',undefined,'Internship Support Center'],[`/support/${post.id}`,undefined,question.title],['/support/ask',a,'Ask a question'],['/my/reports',a,'My reports'],['/admin/reports',admin,'Report review']]) {
    const html=await (await request(path,session)).text(); assert.ok(html.includes(text));
    for(const s of [a,b,admin]) assert.ok(!html.includes(s.id));
    assert.ok(!/reporter_id|author_id/.test(html));
  }
  // Remaining fixture kept visible for focused review; dismiss its synthetic report.
  for(const row of (await json('/api/admin/reports',admin)).items.filter(x=>x.targetId===post.id)) await review(row.id,'dismiss');
  await a.client.auth.signOut(); await b.client.auth.signOut(); await admin.client.auth.signOut();
  console.log('PASS: VS-06 focused integration. One synthetic discussion retained; other test content hidden. No private identity logged.');
} catch(error) {
  console.error(`FAIL: VS-06 ${stage}; sensitive details omitted. Inspect persisted state before recovery.`);
  if(typeof error.actual==='number') console.error(JSON.stringify({actual:error.actual,expected:error.expected}));
  process.exitCode=1;
}
