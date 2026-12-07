import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {loadTsx} from './helpers/render-tsx.mjs';
function harness({locale='my',language='en',fail=false,drift=false,eligible=true}={}){
 let cursor=0,context,calls=0;const slots=[];
 const api=loadTsx('components/translation/public-translation.tsx',{
 react:{...React,useContext:()=>context,useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=initial;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v];}},
 'next-intl':{useLocale:()=>locale,useTranslations:()=>Object.assign(k=>k,{has:()=>true})},
 '@/lib/features/translation/client':{TranslationApiError:class extends Error{},requestPublicTranslation:async(type,id,field,target,text)=>{calls++;if(fail&&field==='body')throw Error('SECRET');return{field,text:'Translated '+text,contentVersion:drift&&field==='body'?2:1,targetLanguage:target,isOriginal:false};}},
 });
 function tree(){cursor=0;const outer=api.PublicTranslation({contentType:'question',contentId:'synthetic',fields:{title:'Title',body:'Body'},originalLanguage:language,eligible});context=outer.type(outer.props).props.value;return api.TranslationControls();}
 function elements(n,type){if(!React.isValidElement(n))return[];return[...(n.type===type?[n]:[]),...React.Children.toArray(n.props.children).flatMap(v=>elements(v,type))];}
 return{calls:()=>calls,tree,read:field=>{tree();return api.useTranslatedValue(field,field==='title'?'Title':'Body').text;},click:async()=>{const t=tree();await elements(t,'button')[0].props.onClick();},select:value=>elements(tree(),'select')[0].props.onChange({target:{value}}),selection:()=>elements(tree(),'select')[0].props.value};
}
test('universal control is explicit, locale-defaulted and skips known same-language content',async()=>{const v=harness({locale:'th',language:'th'});assert.equal(v.selection(),'th');assert.equal(v.calls(),0);await v.click();assert.equal(v.calls(),0);assert.equal(v.read('body'),'Body');});
test('multi-field display translates together and toggles locally; target switch restores originals',async()=>{const v=harness();assert.equal(v.read('title'),'Title');await v.click();assert.equal(v.calls(),2);assert.equal(v.read('title'),'Translated Title');assert.equal(v.read('body'),'Translated Body');await v.click();assert.equal(v.read('title'),'Title');await v.click();assert.equal(v.calls(),2);v.select('th');assert.equal(v.read('body'),'Body');});
test('partial provider failure and inconsistent versions preserve every original',async()=>{for(const options of [{fail:true},{drift:true}]){const v=harness(options);await v.click();assert.equal(v.read('title'),'Title');assert.equal(v.read('body'),'Body');}});
test('private own-tip content exposes no translation action',()=>{assert.equal(harness({eligible:false}).tree(),false);});
