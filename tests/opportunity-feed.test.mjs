import test from 'node:test';
import assert from 'node:assert/strict';
import React,{createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {loadTsx} from './helpers/render-tsx.mjs';
const id='00000000-0000-4000-8000-000000000001',companyId='00000000-0000-4000-8000-000000000002';
const item={id,companyId,title:'<Intern>',summary:'A readable summary',requirements:'Practice',sourceUrl:'https://example.invalid/role',sourceDate:null,deadline:null,lastCheckedAt:null,deadlineState:'unknown',freshness:'unknown'};
const tr=namespace=>(key)=>namespace+'.'+key;
const stubs={
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

 './discovery.css':{},'./opportunity-feed.css':{},'./results-pane':{ResultsPane:({children})=>h('section',{},children)},
 'next/link':({children,prefetch,...props})=>{void prefetch;return h('a',props,children);},
 'next-intl/server':{getTranslations:async ns=>tr(ns)},'next-intl':{useTranslations:ns=>tr(ns)},
 'next/navigation':{notFound:()=>{throw Error('NOT_FOUND');}},
 '@/lib/features/contributions/service.server':{requireActor:async()=>{throw Error('Guest');}},
 './opportunity-report':{OpportunityReport:({destination})=>h('div',{'data-report-destination':destination})},
 './opportunity-summary':{OpportunitySummary:({text})=>h('p',{},text)},
 '@/components/reports/report-control':{ReportControl:()=>h('div',{'data-report':true})},
};
async function resolve(n){if(!React.isValidElement(n))return n;if(typeof n.type==='function')return resolve(await n.type(n.props));const children=await Promise.all(React.Children.toArray(n.props.children).map(resolve));return h(n.type,{...n.props},...children);}
async function browser(idValue){const calls=[];const {OpportunityBrowser}=loadTsx('components/discovery/opportunity-browser.tsx',{...stubs,
 '@/lib/features/opportunities/service.server':{listOpportunities:async filters=>{calls.push(['list',filters]);return[item];},getOpportunity:async selected=>{calls.push(['detail',selected]);return item;}},
 '@/lib/features/companies/service.server':{listCompanies:async()=>({items:[{id:companyId,name:'Fictional Team'}]})},
 });return {calls,html:renderToStaticMarkup(await resolve(await OpportunityBrowser({id:idValue,searchParams:Promise.resolve({q:'Design & Data'})})))};}
test('index is an opportunity-only social feed with one post, company attribution and canonical contextual actions',async()=>{
 const {calls,html}=await browser();assert.deepEqual(calls,[['list',{q:'Design & Data'}]]);
 assert.match(html,/class="feed-post/);assert.match(html,/post-avatar/);assert.match(html,/Fictional Team/);
 assert.equal(html.split('&lt;Intern&gt;').length-1,1);assert.ok(html.includes("q=Design+%26+Data"));
 assert.match(html,new RegExp('href="/companies/'+companyId+'"'));
 assert.doesNotMatch(html,/discovery-split|discovery-results|discovery-detail-pane|discovery-detail"/);
 assert.match(html,/#report-opportunity-/);assert.match(html,/opportunityFeed.syntheticNotice/);
 assert.doesNotMatch(html,/href="https:\/\/example.invalid/);
});
test('canonical detail loads and presents only the requested item with a query-preserving return',async()=>{
 const {calls,html}=await browser(id);assert.deepEqual(calls,[['detail',id]]);
 assert.ok(html.includes('href="/opportunities?q=Design+%26+Data"'));assert.match(html,/discovery-detail/);
 assert.doesNotMatch(html,/discovery-split|discovery-results|discovery-detail-pane/);
 assert.equal(html.split('&lt;Intern&gt;').length-1,1);
 assert.doesNotMatch(html,/href="https:\/\/example.invalid/);assert.match(html,/#report-opportunity-/);
});
test('long summary expands and collapses one text node using an accessible button',()=>{
 let expanded=false;const text='Detailed text. '.repeat(50);
 const {OpportunitySummary}=loadTsx('components/discovery/opportunity-summary.tsx',{
   '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },
'next-intl':{useTranslations:()=>tr('opportunityFeed')},react:{...React,useId:()=> 'summary-id',useState:()=>[expanded,value=>{expanded=typeof value==='function'?value(expanded):value;}]},
 });
 let tree=OpportunitySummary({text});let html=renderToStaticMarkup(tree);assert.match(html,/aria-expanded="false"/);assert.ok(!html.includes(text));
 function find(n){if(n?.type==='button')return n;return React.Children.toArray(n?.props?.children).map(find).find(Boolean);}
 find(tree).props.onClick();tree=OpportunitySummary({text});html=renderToStaticMarkup(tree);assert.match(html,/aria-expanded="true"/);assert.equal(html.split(text).length-1,1);
 find(tree).props.onClick();assert.equal(expanded,false);
 assert.doesNotMatch(renderToStaticMarkup(OpportunitySummary({text:'Short summary'})),/<button/);
});
test('source actions preserve real validated links and suppress reserved invalid subdomains without hiding disclosures',async()=>{
 const {OpportunityPost}=loadTsx('components/discovery/opportunity-post.tsx',stubs);
 for(const sourceUrl of ['https://example.invalid/role','https://sub.example.invalid/role',null,'https://careers.example.org/role']){
 const html=renderToStaticMarkup(await resolve(await OpportunityPost({item:{...item,sourceUrl},q:'Intern',signedIn:false})));
 assert.equal(html.includes('rel="noopener noreferrer"'),sourceUrl==='https://careers.example.org/role');
 if(sourceUrl?.includes('.invalid'))assert.match(html,/opportunityFeed.syntheticNotice/);
 assert.doesNotMatch(html,/Apply now|salary|translation/);
 }
});

test('reporting keeps guest contextual login and lazily wires identity guards without submitting',async()=>{
 const destination='/opportunities/'+id+'?q=Design#report-opportunity-'+id;
 let active=false,phase='checking',captured,checks=[];
 const beforeSubmit=async()=>false,expired=()=>{};
 const {OpportunityReport}=loadTsx('components/discovery/opportunity-report.tsx',{
 ...stubs,react:{...React,useState:()=>[active,value=>{active=value;}]},
 '@/components/support/support-action':{SupportAction:({id,children})=>h('div',{id},children)},
 '@/components/support/support-session-status':{SupportAuthPrompt:({destination})=>h('a',{href:'/auth/login?next='+encodeURIComponent(destination)},'Sign in'),SupportSessionStatus:()=>h('p',{},'Session')},
 '@/components/community/use-draft-session':{useDraftSession:enabled=>{checks.push(enabled);return {phase,revision:7,beforeSubmit,expired};}},
 '@/components/reports/report-control':{ReportControl:props=>{captured=props;return h('details',{},h('summary',{},'Report'));}},
 });
 const guest=renderToStaticMarkup(await resolve(h(OpportunityReport,{signedIn:false,targetId:id,destination})));
 assert.ok(guest.includes(encodeURIComponent(destination)));assert.doesNotMatch(guest,/<form/);assert.deepEqual(checks,[]);
 let member=renderToStaticMarkup(await resolve(h(OpportunityReport,{signedIn:true,targetId:id,destination})));
 assert.deepEqual(checks,[false]);assert.equal(captured.beforeSubmit,beforeSubmit);assert.equal(captured.onUnauthenticated,expired);assert.equal(captured.targetType,'opportunity');
 captured.onOpen();member=renderToStaticMarkup(await resolve(h(OpportunityReport,{signedIn:true,targetId:id,destination})));assert.match(member,/<fieldset[^>]*disabled/);
 phase='expired';member=renderToStaticMarkup(await resolve(h(OpportunityReport,{signedIn:true,targetId:id,destination})));assert.match(member,/<fieldset[^>]*hidden/);assert.ok(member.includes('Session'));
});
