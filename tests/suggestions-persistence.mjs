// VS-07 only. Prepare pending fixture, restart app, then run without --prepare.
import assert from 'node:assert/strict';
import {practiceClient} from '../scripts/vs02-practice.mjs';
import {login,json,request} from './helpers/synthetic-session.mjs';
const name='VS07 pending persistence <script>synthetic</script>';
try {
  const db=practiceClient(), a=await login('STUDENT_A');
  if(process.argv.includes('--prepare')) {
    const {data:existing,error}=await db.from('company_suggestions').select('id,status').eq('author_id',a.id).eq('name',name).maybeSingle();
    assert.ifError(error);
    if(existing) assert.equal(existing.status,'pending');
    else await json('/api/company-suggestions',a,201,'POST',{name,location:'Synthetic City'});
    console.log('PASS: VS-07 pending persistence fixture prepared; no company created.');
  } else {
    const {data:pending,error}=await db.from('company_suggestions').select('id,status,resolved_company_id').eq('author_id',a.id).eq('name',name).single();
    assert.ifError(error);assert.equal(pending.status,'pending');assert.equal(pending.resolved_company_id,null);
    assert.equal((await json(`/api/me/company-suggestions/${pending.id}`,a)).status,'pending');
    const {data:approved,error:approvedError}=await db.from('company_suggestions').select('id,resolved_company_id').eq('author_id',a.id).eq('status','approved').like('name','VS07_%').order('created_at',{ascending:false}).limit(1);
    assert.ifError(approvedError);assert.ok(approved.length);
    const feedback=await json(`/api/me/company-suggestions/${approved[0].id}`,a);assert.equal(feedback.resolvedCompanyId,approved[0].resolved_company_id);
    assert.ok((await json(`/api/companies/${feedback.resolvedCompanyId}`)).company.id);
    assert.equal((await json('/api/companies?q=VS07%20pending%20persistence')).items.length,0);
    const html=await (await request('/my/company-suggestions',a)).text();assert.ok(html.includes('&lt;script&gt;synthetic&lt;/script&gt;'));assert.ok(!html.includes('<script>synthetic</script>'));
    console.log('PASS: VS-07 pending status, approval mapping and created company survive app restart; pending stays nonpublic and untrusted name is escaped.');
  }
  await a.client.auth.signOut();
} catch { console.error('FAIL: VS-07 persistence/escaping; sensitive details omitted. Inspect state before recovery.');process.exitCode=1; }
