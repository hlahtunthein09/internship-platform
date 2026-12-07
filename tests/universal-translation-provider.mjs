// Explicit bounded provider verification: two public fields, each requested twice.
import assert from 'node:assert/strict';
import {practiceClient} from '../scripts/vs02-practice.mjs';
let stage='prerequisites';
try {
 assert.ok(process.argv.includes('--real-provider'));assert.equal(process.env.GOOGLE_TRANSLATION_ENABLED,'true');const client=practiceClient(),base='http://localhost:3000';
 async function units(){const {data,error}=await client.from('translation_usage').select('scope_key,used_units');assert.ifError(error);return data.reduce((v,row)=>(v[row.scope_key]=(v[row.scope_key]??0)+row.used_units,v),{});}
 const {data:companies,error:ce}=await client.from('companies').select('id,name').eq('is_published',true).eq('name','Lumen Grove Digital').order('id').limit(1);assert.ifError(ce);assert.ok(companies.length);
 const company=companies[0];const {data:opps,error:oe}=await client.from('public_opportunities').select('id,title').eq('company_id',company.id).order('id').limit(1);assert.ifError(oe);assert.ok(opps.length);
 const before=await units();let misses=0;
 for(const [contentType,contentId,field,targetLanguage] of [['opportunity',opps[0].id,'title','th'],['company',company.id,'industry','my']]){
  stage=contentType+' real provider/cache';const input={contentType,contentId,field,targetLanguage};let first;
  for(let i=0;i<2;i++){
   const response=await fetch(base+'/api/translate',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(25000)});if(response.status!==200){const failure=await response.json();console.log({status:response.status,code:failure.error?.code});}assert.equal(response.status,200);
   const {data}=await response.json();assert.equal(data.contentType,contentType);assert.equal(data.field,field);assert.equal(data.originalLanguage,'unknown');assert.equal(data.provider,'Google Cloud Translation Basic v2');assert.ok(data.text.length);assert.match(data.textFingerprint,/^[a-f0-9]{64}$/);
   if(i===0){first=data;if(!data.fromCache)misses++;}else{assert.equal(data.fromCache,true);assert.equal(data.text,first.text);}
  }
  console.log('PASS: '+stage+'; unknown source detected without stored source-language claim.');
 }
 const after=await units();assert.equal(after.request-before.request,4);assert.ok(misses ? after.characters-before.characters>0 : after.characters===before.characters);assert.ok(after.characters-before.characters<2500);
 console.log(`PASS: ${misses} genuine provider misses; 2 durable hits; 4 request reservations, ${after.characters-before.characters} charged characters. No content/identities logged.`);
}catch{console.error('FAIL: '+stage+'; private responses suppressed.');process.exitCode=1;}
