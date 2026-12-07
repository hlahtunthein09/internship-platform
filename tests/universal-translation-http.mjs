// Read-only HTTP rendering plus bounded same-language/invalid API checks.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {practiceClient} from '../scripts/vs02-practice.mjs';
const db=practiceClient(),base='http://localhost:3000';let stage='public source selection';
try{
 async function one(table,columns,filters){let query=db.from(table).select(columns);for(const [key,value]of Object.entries(filters))query=query.eq(key,value);const {data,error}=await query.order('id').limit(1);assert.ifError(error);assert.ok(data.length);return data[0];}
 const company=await one('companies','id,name',{is_published:true,name:'Lumen Grove Digital'}),opportunity=await one('public_opportunities','id,title',{company_id:company.id}),question=await one('discussions','id,title,original_language',{status:'published',original_language:'en'}),reply=await one('replies','id,discussion_id,original_language',{status:'published',discussion_id:question.id}),tip=await one('preparation_tips','id,original_language',{status:'published',original_language:'en'});
 async function units(){const {data,error}=await db.from('translation_usage').select('scope_key,used_units');assert.ifError(error);return data.reduce((v,row)=>(v[row.scope_key]=(v[row.scope_key]??0)+row.used_units,v),{});}
 const before=await units(),escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
 for(const locale of ['en','my','th']){
  const copy=JSON.parse(readFileSync(`messages/${locale}.json`));
  for(const path of ['/', '/opportunities',`/opportunities/${opportunity.id}`,'/companies',`/companies/${company.id}`,'/support',`/support/${question.id}`,'/preparation',`/preparation/tips/${tip.id}`,'/resources','/support/resources']){
   stage=locale+' '+path.split('/')[1]+' public rendering';const r=await fetch(base+path,{headers:{cookie:`NEXT_LOCALE=${locale}`},signal:AbortSignal.timeout(30000)});assert.equal(r.status,200);const html=await r.text();assert.ok(!/\b\d+:E\{|MISSING_MESSAGE|INVALID_MESSAGE/.test(html));const rendered=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');assert.ok(rendered.includes(escape(copy.translation.seeTranslation)));assert.ok(!/author_id|user_metadata|app_metadata|admin_notes/.test(rendered));assert.ok(!rendered.includes(escape(copy.translation.label)));
   if(path==='/')assert.ok(!/href="https?:\/\/[^" ]*\.invalid/.test(rendered));
  }
  console.log('PASS: '+locale+' original public rendering and explicit compact controls across 11 public locations.');
 }
 assert.deepEqual(await units(),before,'GET rendering must not translate or reserve quota');
 async function api(input,status){const r=await fetch(base+'/api/translate',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(20000)});assert.equal(r.status,status);return await r.json();}
 stage='same-language public API';for(const [contentType,source,field]of [['question',question,'title'],['question',question,'body'],['reply',reply,'body'],['tip',tip,'body']]){const {data}=await api({contentType,contentId:source.id,field,targetLanguage:source.original_language},200);assert.equal(data.isOriginal,true);assert.equal(data.provider,null);assert.equal(data.field,field);}
 assert.equal((await units()).characters,before.characters);
 stage='malformed public API';for(const bad of [{contentType:'company',field:'name',contentId:company.id,targetLanguage:'th'},{contentType:'resource',field:'description',contentId:'bad',targetLanguage:'en'},{contentType:'question',field:'body',contentId:question.id,targetLanguage:'th',text:'ARBITRARY'}])await api(bad,400);
 console.log('PASS: same-language question fields/reply/tip skip provider and character quota; malformed ID/field/arbitrary-text inputs rejected.');
}catch{console.error('FAIL: '+stage+'; content and identities suppressed.');process.exitCode=1;}
