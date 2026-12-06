// Run after restarting the app; only the focused VS-06 persistence/escaping checks.
import assert from 'node:assert/strict';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json,request} from './helpers/synthetic-session.mjs';
let stage='persisted discussion after app restart';
try {
  const a=await login('STUDENT_A'), admin=await login('ADMIN');
  const db=practiceClient();
  const {data,error}=await db.from('discussions').select('id,body').eq('author_id',a.id).eq('status','published').like('title','VS06_%').order('created_at',{ascending:false}).limit(1);
  assert.ifError(error); assert.ok(data.length);
  assert.equal((await json(`/api/discussions/${data[0].id}`)).discussion.body,data[0].body);
  const {data:resolved,error:reportError}=await db.from('reports').select('id').eq('reporter_id',a.id).eq('status','hidden').order('created_at',{ascending:false}).limit(1);
  assert.ifError(reportError); assert.ok(resolved.length);
  assert.equal((await json(`/api/me/reports/${resolved[0].id}`,a)).status,'hidden');
  console.log(`PASS: ${stage}; persisted resolved report status also retained`);
  stage='untrusted question/reply text rendering';
  const text='<script>window.__vs06_unsafe=true</script><img src=x onerror="alert(1)">';
  const q=await json('/api/discussions',a,201,'POST',{title:'VS06 synthetic escaping check',body:text,originalLanguage:'en',isAnonymous:true});
  const child=await json(`/api/discussions/${q.id}/replies`,a,201,'POST',{body:text,originalLanguage:'en',isAnonymous:true});
  const html=await (await request(`/support/${q.id}`)).text();
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>window.__vs06_unsafe=true'));
  assert.ok(!html.includes('<img src=x onerror='));
  const replyReport=await json('/api/reports',a,201,'POST',{targetType:'reply',targetId:child.id,reasonCode:'unsafe'});
  const item=(await json('/api/admin/reports',admin)).items.find(item=>item.id===replyReport.id);
  assert.equal(item.target.discussionId,q.id);
  const adminHtml=await (await request('/admin/reports',admin)).text();
  assert.ok(adminHtml.includes(`href="/support/${q.id}"`));
  await json(`/api/admin/reports/${replyReport.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'open'});
  const r=await json('/api/reports',a,201,'POST',{targetType:'discussion',targetId:q.id,reasonCode:'unsafe'});
  await json(`/api/admin/reports/${r.id}`,admin,200,'PATCH',{action:'hide',expectedStatus:'open'});
  await a.client.auth.signOut();await admin.client.auth.signOut();
  console.log(`PASS: ${stage}; synthetic escaping fixture hidden`);
} catch { console.error(`FAIL: VS-06 ${stage}; sensitive details omitted. Inspect persisted state before recovery.`);process.exitCode=1; }
