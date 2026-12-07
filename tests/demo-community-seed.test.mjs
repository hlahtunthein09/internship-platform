import test from 'node:test';
import assert from 'node:assert/strict';
const seed=await import('../scripts/demo-community-seed.mjs').catch(()=>null);
test('demo dataset is deterministic, relational and multilingual with honest synthetic provenance',()=>{
 assert.ok(seed,'seed module exists');const a=seed.buildDataset(),b=seed.buildDataset();assert.deepEqual(a,b);
 assert.deepEqual(Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.length])),{companies:12,experiences:30,opportunities:20,discussions:15,replies:30,preparation_tips:12});
 const ids=Object.values(a).flat().map(x=>x.id);assert.equal(new Set(ids).size,119);
 const companies=new Set(a.companies.map(x=>x.id)),questions=new Set(a.discussions.map(x=>x.id));
 for(const row of [...a.experiences,...a.opportunities])assert.ok(companies.has(row.company_id));
 for(const row of a.replies)assert.ok(questions.has(row.discussion_id));
 for(const rows of [a.experiences,a.discussions,a.replies,a.preparation_tips]){
  assert.deepEqual([...new Set(rows.map(x=>x.original_language))].sort(),['en','my','th']);assert.ok(rows.some(x=>x.is_anonymous));assert.ok(rows.some(x=>!x.is_anonymous));
  for(const row of rows){assert.ok(row.body.length<=2000);assert.ok(row.body.length>70);assert.equal(row.public_author_name===null,row.is_anonymous);assert.ok(!('author_id'in row));}
  assert.equal(new Set(rows.map(x=>x.body)).size,rows.length);
 }
 for(const row of a.companies){assert.equal(row.source_url,null);assert.equal(row.website_url,null);assert.equal(row.last_checked_at,null);assert.ok(row.is_published);}
 for(const row of a.opportunities){assert.equal(new URL(row.source_url).hostname,'example.invalid');assert.equal(row.source_date,null);assert.equal(row.last_checked_at,null);assert.equal(row.status,'approved');}
 assert.equal(new Set(a.companies.map(x=>x.industry)).size,12);
});
test('seed SQL only inserts scoped rows transactionally and rejects drift without fixture/cache changes',()=>{
 assert.ok(seed);const sql=seed.buildSeedSql();assert.equal(sql,seed.buildSeedSql());assert.match(sql,/pg_advisory_xact_lock/);assert.match(sql,/begin;/);assert.match(sql,/commit;/);
 assert.doesNotMatch(sql,/\b(update|delete|truncate|alter|grant|revoke)\b/i);assert.doesNotMatch(sql,/insert into (?:public\.)?(?:translations|translation_usage|resources|admin_memberships|profiles|auth\.)/i);
 assert.match(sql,/raw_app_meta_data/);assert.match(sql,/demo_identity/);assert.match(sql,/Seed collision or drift/);assert.match(sql,/where not exists/);
});
test('trusted account lookup fails closed on a spoofed marker, missing or duplicate identity',async()=>{
 assert.ok(seed);
 const user={id:'private-id',email:'vs03.student-a@example.invalid',app_metadata:{synthetic:true,demo_identity:'vs03-student-a-v1'}};
 const admin=users=>({listUsers:async()=>({data:{users},error:null})});
 await assert.rejects(seed.resolveSeedActors(admin([])),/missing/);
 await assert.rejects(seed.resolveSeedActors(admin([{...user,app_metadata:{},user_metadata:user.app_metadata}])),/trusted/);
 await assert.rejects(seed.resolveSeedActors(admin([user,user])),/ambiguous/);
});

test('every contribution conforms to the existing input validation without invented fields',async()=>{
 const {submissionSchema}=await import('../lib/features/contributions/schemas.ts');
 const {opportunityInput}=await import('../lib/features/opportunities/schemas.ts');
 const {questionInput,replyInput}=await import('../lib/features/support/schemas.ts');
 const a=seed.buildDataset();
 const input=row=>({body:row.body,originalLanguage:row.original_language,isAnonymous:row.is_anonymous,...(row.is_anonymous?{}:{displayName:row.public_author_name})});
 for(const row of a.experiences)assert.ok(submissionSchema.safeParse({...input(row),occurredPeriod:row.occurred_period}).success);
 for(const row of a.opportunities)assert.ok(opportunityInput.safeParse({title:row.title,summary:row.summary,requirements:row.requirements,sourceUrl:row.source_url,companyId:row.company_id}).success);
 for(const row of a.discussions)assert.ok(questionInput.safeParse({...input(row),title:row.title}).success);
 for(const row of [...a.replies,...a.preparation_tips])assert.ok(replyInput.safeParse(input(row)).success);
});
test('actor reuse is exact and requires no account creation or profile modification',async()=>{
 const actors=seed.seedActors.map((a,i)=>({id:'private-'+i,email:a.email,app_metadata:{synthetic:true,demo_identity:a.marker}}));
 const result=await seed.resolveSeedActors({listUsers:async()=>({data:{users:actors},error:null})});
 assert.equal(result.length,2);assert.equal(result[0].key,'student-a');assert.equal(result[1].key,'student-b');
});
