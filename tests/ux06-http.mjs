// Read-only HTTP checks against localhost and existing trusted synthetic accounts.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {login} from './helpers/synthetic-session.mjs';
const base='http://localhost:3000';
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
async function page(path,locale,session){
 const cookie=['NEXT_LOCALE='+locale,...(session?[...session.jar].map(([k,v])=>k+'='+encodeURIComponent(v)):[])].join('; ');
 const response=await fetch(base+path,{headers:{cookie},redirect:'manual',signal:AbortSignal.timeout(45000)});
 const html=await response.text(); const rendered=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g,'');
 assert.ok(!/\b\d+:E\{|MISSING_MESSAGE|INVALID_MESSAGE/.test(html),'No streamed or translation error: '+path);
 assert.ok(!/author_id|reporter_id|user_metadata|app_metadata|admin_notes/.test(rendered),'No private mappings');
 return {response,html,rendered};
}
const redirect=result=>(result.response.headers.get('location')??result.html.match(/NEXT_REDIRECT;replace;([^;]+);/)?.[1])?.replaceAll('\\u0026','&').replaceAll('&amp;','&');
function ok(result){assert.equal(result.response.status,200);assert.match(result.rendered,/ux06-screen/);}
const sessions=[];
try{
 for(const locale of ['en','my','th']){
  const copy=JSON.parse(readFileSync('messages/'+locale+'.json','utf8'));
  const prep=await page('/preparation',locale);ok(prep);assert.ok(prep.rendered.includes(escape(copy.preparation.localNotice)));assert.match(prep.rendered,/fieldset disabled/);assert.match(prep.rendered,/post-avatar/);
  for(const path of ['/auth/login','/auth/sign-up','/auth/forgot-password','/auth/update-password','/auth/sign-up-success','/auth/error?code=link_expired']){const result=await page(path,locale);ok(result);assert.match(result.rendered,/data-auth-card/);assert.match(result.rendered,/data-auth-title/);}
  for(const path of ['/protected','/my/experiences','/admin/experiences','/preparation/contribute','/opportunities/submit']){const result=await page(path,locale);assert.ok(redirect(result)?.startsWith('/auth/login'),path+' guest gate');}
  const bad=await page('/preparation/tips/bad',locale);assert.ok(bad.response.status===404||bad.html.includes('NEXT_HTTP_ERROR_FALLBACK;404'));
  console.log('PASS: '+locale+' public preparation/auth states and guest gates');
 }
 const student=await login('STUDENT_A');sessions.push(student);
 const admin=await login('ADMIN');sessions.push(admin);
 for(const locale of ['en','my','th']){
  const copy=JSON.parse(readFileSync('messages/'+locale+'.json','utf8'));
  const account=await page('/protected',locale,student);ok(account);assert.ok(account.rendered.includes(escape(copy.ui04.account)));assert.ok(!account.rendered.includes('href="/admin/experiences"'));
  for(const path of ['/my/experiences','/my/opportunities','/my/company-suggestions','/my/preparation-tips','/my/reports','/preparation/contribute','/opportunities/submit']){const result=await page(path,locale,student);ok(result);assert.ok(!redirect(result),'No redundant login');}
  const deny=await page('/admin/experiences',locale,student);assert.ok(deny.rendered.includes(escape(copy.support.errors.FORBIDDEN)));assert.ok(!deny.rendered.includes('moderation-workflow'));
  for(const path of ['/admin/experiences','/admin/opportunities','/admin/company-suggestions','/admin/reports']){const result=await page(path,locale,admin);ok(result);assert.match(result.rendered,/moderation-workflow/);}
  const next='/preparation/contribute';const signedIn=await page('/auth/login?next='+encodeURIComponent(next),locale,student);assert.equal(redirect(signedIn),next);
  console.log('PASS: '+locale+' owner pages/forms, denied student admin access, authorized queues and contextual login bypass');
 }
}finally{await Promise.allSettled(sessions.map(session=>session.client.auth.signOut({scope:'local'})));}
console.log('PASS: UX-06 read-only HTTP; hydrated browser/manual acceptance NOT_RUN.');
