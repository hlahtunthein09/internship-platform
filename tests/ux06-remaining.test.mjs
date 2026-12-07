import test from 'node:test';
import assert from 'node:assert/strict';
import React, {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {loadTsx} from './helpers/render-tsx.mjs';
const tr = Object.assign(k => k, {has:()=>true});
const stubs = {
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

 'next/link': ({children,...props})=>h('a',props,children),
 'next/image': props=>h('img',props),
 'next-intl': {useTranslations:()=>tr},
 '@/components/reports/report-control':{ReportControl:()=>h('details',{},'Report')},
 '@/components/remaining-screens/community.css':{},
};
test('checklist exposes labelled progress only after storage is ready, preserving failure/reset controls',()=>{
 for(const status of ['loading','ready','invalid','unavailable']) {
  const {ReadinessChecklist}=loadTsx('components/preparation/readiness-checklist.tsx', {...stubs,
   react:{...React,useState:()=>[{}],useEffect:()=>{},useSyncExternalStore:()=>({status,completed:['cv']})},
  });
  const html=renderToStaticMarkup(h(ReadinessChecklist,{labels:{title:'Readiness',notice:'Browser local',guidance:'Self check',progress:'{count} of {total}',reset:'Reset',storage:{loading:'Loading',invalid:'Invalid',unavailable:'Unavailable'},items:{}}}));
  if(status==='ready') {assert.match(html,/<progress[^>]*aria-labelledby="readiness-title"/);assert.match(html,/<progress[^>]*value="1"/);} else assert.doesNotMatch(html,/<progress/);
  assert.match(html,/Browser local/);assert.match(html,/Reset/);
  assert.equal(/<fieldset disabled/.test(html),status!=='ready');
 }
});
test('peer tips reuse safe shared post header and hide public actions on hidden owner content',()=>{
 const {TipCard}=loadTsx('components/preparation/tip-card.tsx',stubs);
 for(const status of [undefined,'published','hidden']) {
  const html=renderToStaticMarkup(h(TipCard,{item:{id:'synthetic',body:'<untrusted>',isAnonymous:true,authorName:'PRIVATE_NAME',originalLanguage:'en'},status}));
  assert.match(html,/post-avatar/);assert.match(html,/&lt;untrusted&gt;/);assert.doesNotMatch(html,/PRIVATE_NAME/);
  assert.equal(html.includes('href="/preparation/tips/synthetic"'),status!=='hidden');
  assert.equal(html.includes('<details>'),status!=='hidden');
 }
});
async function resolve(node){if(!React.isValidElement(node))return node;if(typeof node.type==='function')return resolve(await node.type(node.props));const children=await Promise.all(React.Children.toArray(node.props.children).map(resolve));return h(node.type,{...node.props},...children);}
test('account exposes each private destination once and only verified email, with separate admin entry',async()=>{
 for(const admin of [false,true]){
  const {default:Page}=loadTsx('app/protected/page.tsx',{...stubs,
   '@/components/contributions/submission-list':{SubmissionList:()=>null}, 'next-intl/server':{getTranslations:async()=>tr},'next/navigation':{usePathname:()=>'/protected',redirect:()=>{throw Error('Unexpected login');}},
   '@/lib/supabase/server':{createClient:async()=>({auth:{getUser:async()=>({data:{user:{email:'verified@example.invalid',user_metadata:{private:'PRIVATE_METADATA'}}}})}})},
   '@/lib/features/contributions/service.server':{ownSubmissions:async()=>[],requireAdmin:async()=>{if(!admin)throw Error('Forbidden');}},
  });
  const html=renderToStaticMarkup(await resolve(h(Page)));
  for(const path of ['/my/experiences','/my/opportunities','/my/company-suggestions','/my/preparation-tips','/my/reports']) assert.equal(html.split('href="'+path+'"').length-1,1,path);
  assert.match(html,/verified@example.invalid/);assert.doesNotMatch(html,/PRIVATE_METADATA/);
  assert.equal(html.includes('href="/admin/experiences"'),admin);
 }
});
