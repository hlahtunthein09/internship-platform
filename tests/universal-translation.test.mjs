import test from 'node:test';
import assert from 'node:assert/strict';
import {translationInput,TranslationError} from '../lib/features/translation/contracts.ts';
import {translatePublic} from '../lib/features/translation/engine.ts';
const id='00000000-0000-4000-8000-000000000001';
const fields={experience:['body'],opportunity:['title','summary','requirements'],question:['title','body'],reply:['body'],tip:['body'],company:['summary','industry'],resource:['title','description']};
test('public translation allowlist accepts only supported type/field ID pairs',()=>{
 for(const [contentType,values]of Object.entries(fields))for(const field of values){assert.ok(translationInput.safeParse({contentType,field,contentId:id,targetLanguage:'th'}).success,contentType+':'+field);}
 for(const bad of [{contentType:'company',field:'name'},{contentType:'question',field:'summary'},{contentType:'resource',field:'source_url'},{contentType:'profile',field:'body'},{contentType:'opportunity',field:'author_id'}])assert.equal(translationInput.safeParse({...bad,contentId:id,targetLanguage:'en'}).success,false);
 for(const extra of [{text:'PRIVATE'},{sourceLanguage:'en'},{status:'approved'}])assert.equal(translationInput.safeParse({contentType:'experience',contentId:id,targetLanguage:'th',...extra}).success,false);
});
test('engine isolates every source by type/field and rejects fingerprint drift even at the same version',async()=>{
 for(const [contentType,values]of Object.entries(fields))for(const field of values){
  const source={id,body:'Public source',language:'en',version:1,fingerprint:'original',textFingerprint:'text',contentType,field};let reads=0;
  const store={reserve:async()=>true,source:async(receivedId,type,selected)=>{assert.equal(receivedId,id);assert.equal(type,contentType);assert.equal(selected,field);return {...source,fingerprint:++reads===1?'original':'changed'};},cached:async()=> 'Cached text',save:async()=>assert.fail('No write')};
  await assert.rejects(translatePublic({contentType,field,contentId:id,targetLanguage:'th'},store,{configured:()=>true,translate:async()=>assert.fail('No provider')}),e=>e instanceof TranslationError&&e.code==='CONFLICT');
 }
});
test('multi-field requests charge existing budgets independently and never call provider after exhaustion',async()=>{
 let used=0,calls=0;const budgets=[];
 const source={id,body:'Title',language:'unknown',version:1};
 const store={reserve:async(kind,n)=>{budgets.push([kind,n]);if(kind==='request')return ++used<=2;return true;},source:async()=>source,cached:async()=>null,save:async(_s,_t,text)=>text};
 const provider={configured:()=>true,translate:async()=>{calls++;return 'Translated';}};
 for(const field of ['title','summary'])await translatePublic({contentType:'opportunity',field,contentId:id,targetLanguage:'th'},store,provider);
 await assert.rejects(translatePublic({contentType:'opportunity',field:'requirements',contentId:id,targetLanguage:'th'},store,provider),e=>e.code==='QUOTA_EXCEEDED');assert.equal(calls,2);assert.deepEqual(budgets,[['request',1],['characters',5],['request',1],['characters',5],['request',1]]);
});
import {protectTranslation} from '../lib/features/translation/protection.ts';
import {googleTranslate} from '../lib/features/translation/google.ts';
import {createHash} from 'node:crypto';
import {loadTsx} from './helpers/render-tsx.mjs';

test('provider protection preserves names, URLs, contacts and dates; corruption fails closed',()=>{
 const body='Practice Studio: contact student@example.org or +66 123 456 789 at https://example.invalid/role on 2026-12-07. Practice Studio.';
 const p=protectTranslation({body,protectedValues:['Practice Studio']});assert.ok(!p.text.includes('Practice Studio'));assert.ok(!p.text.includes('student@example.org'));assert.equal(p.restore(p.text),body);
 for(const text of [p.text.replace('ZXICKEEP0END',''),p.text+'ZXICKEEP0END',p.text+'ZXICKEEP999END'])assert.throws(()=>p.restore(text),e=>e.code==='PROVIDER_FAILED');
 assert.throws(()=>protectTranslation({body:'ZXICKEEP0END',protectedValues:[]}),e=>e.code==='INVALID_INPUT');
});
test('unknown-language Google request detects without a guessed source; protected text restored',async()=>{
 const source={id,body:'Practice Studio contact hello@example.org',language:'unknown',version:0,protectedValues:['Practice Studio']};
 const result=await googleTranslate(source,'th','valid-test-key',async(_url,options)=>{const body=JSON.parse(options.body);assert.equal(body.source,undefined);assert.ok(!body.q.includes('hello@example.org'));return Response.json({data:{translations:[{translatedText:body.q}]}});});assert.equal(result,source.body);
});
test('client sends IDs only and rejects field/target/displayed-original mismatches',async()=>{
 const {requestPublicTranslation}=loadTsx('lib/features/translation/client.ts');const saved=globalThis.fetch;let returned={contentType:'question',contentId:id,field:'title',targetLanguage:'th',contentVersion:1,text:'Translated',textFingerprint:createHash('sha256').update('Original title').digest('hex')};
 try{globalThis.fetch=async(_url,options)=>{assert.deepEqual(JSON.parse(options.body),{contentType:'question',contentId:id,field:'title',targetLanguage:'th'});return Response.json({data:returned});};assert.equal((await requestPublicTranslation('question',id,'title','th','Original title')).text,'Translated');
 await assert.rejects(requestPublicTranslation('question',id,'title','th','Original title',2),e=>e.code==='CONFLICT');
 await assert.rejects(requestPublicTranslation('question',id,'title','th','Original title',1,'en'),e=>e.code==='CONFLICT');
 for(const change of [{textFingerprint:'0'.repeat(64)},{field:'body'},{targetLanguage:'my'},{contentVersion:NaN},{text:''}]){const before=returned;returned={...before,...change};await assert.rejects(requestPublicTranslation('question',id,'title','th','Original title'),e=>e.code==='CONFLICT');returned=before;}
 }finally{globalThis.fetch=saved;}
});
test('protected provider payload above 2000 chars reserves bounded chunks without bypassing daily denial',async()=>{
 const charges=[];let calls=0;const source={id,body:'Public source',language:'unknown',version:1};const store={source:async()=>source,cached:async()=>null,save:async()=>assert.fail('No save'),reserve:async(kind,n)=>{charges.push([kind,n]);return !(kind==='characters'&&charges.filter(x=>x[0]==='characters').length===2);}};
 await assert.rejects(translatePublic({contentType:'opportunity',field:'summary',contentId:id,targetLanguage:'th'},store,{configured:()=>true,characters:()=>2500,translate:async()=>{calls++;return 'Text';}}),e=>e.code==='QUOTA_EXCEEDED');assert.equal(calls,0);assert.deepEqual(charges,[['request',1],['characters',2000],['characters',500]]);
});
