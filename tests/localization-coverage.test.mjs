import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dictionaries=Object.fromEntries(['en','my','th'].map(l=>[l,JSON.parse(readFileSync(`messages/${l}.json`,'utf8'))]));
test('core functional namespaces have complete EN/MY/TH leaves and matching placeholders',()=>{
  for(const locale of ['en','my','th']) for(const namespace of ['common','companies','auth','supportResources']) assert.ok(dictionaries[locale][namespace],`${locale}.${namespace} missing`);
  function walk(value,other,path=''){for(const [key,text]of Object.entries(value)){const at=`${path}.${key}`;if(typeof text==='object')walk(text,other?.[key],at);else{assert.equal(typeof other?.[key],'string',at);assert.ok(other[key].trim(),at);assert.deepEqual([...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),[...other[key].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),at);}}}
  for(const locale of ['my','th']){walk(dictionaries.en,dictionaries[locale]);walk(dictionaries[locale],dictionaries.en);}
});
test('locale helper is bounded, cookie-only, with English fallback; auth errors never expose provider text',async()=>{
  const helpers=await import('../lib/features/localization/contracts.ts').catch(()=>null);assert.ok(helpers,'locale helpers missing');
  for(const code of ['en','my','th'])assert.equal(helpers.resolveLocale(code),code);
  for(const bad of ['fr','th; Path=/','',undefined])assert.equal(helpers.resolveLocale(bad),'en');
  assert.equal(helpers.authErrorKey({code:'invalid_credentials',message:'PRIVATE'}),'invalidCredentials');
  assert.equal(helpers.authErrorKey(new Error('PRIVATE')),'requestFailed');
});
