// Real DB/HTTP checks with provider DISABLED. Never fake a live provider/cache hit.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { practiceClient } from "../scripts/vs02-practice.mjs";

const base = process.env.VS04_BASE_URL ?? "http://127.0.0.1:3000";
let stage = "provider-disabled guard";
try {
  assert.notEqual(process.env.GOOGLE_TRANSLATION_ENABLED, "true", "run real-provider verification separately");
  const client = practiceClient();
  const { data: fixtures, error } = await client.from("experiences")
    .select("id,body,status,original_language,content_version,company_id").like("body", "VS02_%");
  assert.ifError(error);
  const approved = fixtures.find(row => row.body.startsWith("VS02_EN_APPROVED:")); assert.ok(approved);
  const input = { contentType: "experience", contentId: approved.id, targetLanguage: "en" };
  async function api(value, status, options = {}) {
    const headers = { origin: base, "content-type": "application/json", ...options.headers };
    for (const key of options.omit ?? []) delete headers[key];
    const response = await fetch(`${base}/api/translate`, { method: "POST", headers,
      body: typeof value === "string" ? value : JSON.stringify(value), redirect: "manual", signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, status); assert.ok(response.headers.get("cache-control")?.includes("no-store"));
    const payload = await response.json();
    assert.ok(!/author_id|public_author_name|user_metadata|app_metadata/.test(JSON.stringify(payload)));
    return payload.data ?? payload.error;
  }
  async function check(label, fn) { stage = label; await fn(); console.log(`PASS: ${label}`); }
  await check("guest ID-only bounded API, CSRF and invalid input rejection", async () => {
    await api(input,403,{omit:["origin"]}); await api(input,403,{headers:{origin:"https://untrusted.invalid"}});
    await api(input,400,{headers:{"content-type":"text/plain"}});
    for(const bad of ["{", " ".repeat(2049), {...input,text:"arbitrary text"}, {...input,targetLanguage:"bad"}, {...input,contentId:"bad"}, {...input,contentType:"profile"}]) await api(bad,400);
  });
  await check("pending, rejected, hidden, unpublished-parent and missing sources denied", async () => {
    for(const marker of ["VS02_PENDING_SENTINEL", "VS02_REJECTED_SENTINEL", "VS02_HIDDEN_SENTINEL", "VS02_PARENT_HIDDEN_SENTINEL"]){
      const row=fixtures.find(row=>row.body.startsWith(marker)); assert.ok(row);
      assert.equal((await api({...input,contentId:row.id},404)).code,"NOT_FOUND");
    }
    await api({...input,contentId:randomUUID()},404);
  });
  await check("same-language original returned without a translation claim", async () => {
    const result=await api(input,200);
    assert.equal(result.isOriginal,true); assert.equal(result.fromCache,false); assert.equal(result.provider,null);
    assert.equal(result.text,approved.body); assert.equal(result.contentVersion,approved.content_version);
    assert.deepEqual(Object.keys(result).sort(),["contentId","contentVersion","originalLanguage","targetLanguage","text","isOriginal","fromCache","provider"].sort());
  });
  await check("disabled provider fails honestly, without cache or character-budget writes", async () => {
    const {data:before,error}=await client.from("translation_usage").select("used_units").eq("scope_key","characters"); assert.ifError(error);
    const failure=await api({...input,targetLanguage:"th"},503); assert.equal(failure.code,"PROVIDER_UNAVAILABLE");
    const {data:after,error:afterError}=await client.from("translation_usage").select("used_units").eq("scope_key","characters"); assert.ifError(afterError);
    assert.deepEqual(after,before);
    const {count,error:cacheError}=await client.from("translations").select("content_id",{count:"exact",head:true}); assert.ifError(cacheError); assert.equal(count,0);
  });
  await check("concurrent real quota reservations have no lost increments", async () => {
    const total=async()=>{const {data,error}=await client.from("translation_usage").select("used_units").eq("scope_key","request");assert.ifError(error);return data.reduce((n,row)=>n+row.used_units,0);};
    const before=await total();
    const results=await Promise.all(Array.from({length:10},()=>client.rpc("reserve_translation_budget",{p_kind:"request",p_amount:1})));
    for(const result of results){assert.ifError(result.error);assert.equal(result.data,true);}
    assert.equal(await total(),before+10);
  });
  await check("anonymous/authenticated direct cache, quota and RPC access denied", async () => {
    const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});
    const student=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});
    const {error}=await student.auth.signInWithPassword({email:process.env.VS03_STUDENT_A_EMAIL,password:process.env.VS03_STUDENT_A_PASSWORD});assert.ifError(error);
    for(const actor of [anon,student]){
      for(const table of ["translations","translation_usage"]){const {error}=await actor.from(table).select("*").limit(1);assert.equal(error?.code,"42501");}
      const quota=await actor.rpc("reserve_translation_budget",{p_kind:"request",p_amount:1});assert.equal(quota.error?.code,"42501");
      const cache=await actor.rpc("store_experience_translation",{p_id:randomUUID(),p_version:1,p_target:"th",p_text:"DENIED_TEST_ONLY"});assert.equal(cache.error?.code,"42501");
    }
  });
  await check("EN/MY/TH controls retain original server text; no machine label before translation", async () => {
    for(const locale of ["en","my","th"]){
      const t=JSON.parse(readFileSync(`messages/${locale}.json`,"utf8")).translation;
      const response=await fetch(`${base}/companies/${approved.company_id}`,{headers:{cookie:`NEXT_LOCALE=${locale}`},signal:AbortSignal.timeout(15000)});
      assert.equal(response.status,200);
      const html=await response.text();
      const visible=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<[^>]*>/g," ");
      assert.ok(visible.includes(t.target));assert.ok(visible.includes("VS02_EN_APPROVED"));assert.ok(!visible.includes(t.label));
      assert.ok(!html.includes("MISSING_MESSAGE"));
    }
  });
  console.log("PARTIAL: independent VS-04 integration passed; real Google translation, genuine persistent cache hit/restart and bilingual quality are NOT_RUN until prerequisites exist.");
}catch(error){
  console.error(`FAIL: ${stage}; private response/content/credentials omitted.`);
  if(typeof error.actual==="number") console.error(JSON.stringify({actual:error.actual,expected:error.expected}));
  else if(error.cause?.code) console.error(JSON.stringify({networkCode:error.cause.code}));
  process.exitCode=1;
}
