import test from 'node:test';
import assert from 'node:assert/strict';
const schemas=await import('../lib/features/suggestions/schemas.ts').catch(()=>null);
const dtos=await import('../lib/features/suggestions/dto.ts').catch(()=>null);
test('suggestions reject identity/status injection, empty names and unsafe URLs',()=>{
  assert.ok(schemas,'suggestion schemas missing');
  const value={name:'Synthetic Company',location:'Synthetic City'};
  assert.ok(schemas.suggestionInput.safeParse(value).success);
  for(const extra of [{authorId:'spoof'},{status:'approved'},{name:' '},{location:'x'.repeat(201)},{websiteUrl:'javascript:bad'},{websiteUrl:'https://user:secret@example.invalid'},{websiteUrl:'https://example.invalid/'+'é'.repeat(1000)}])
    assert.equal(schemas.suggestionInput.safeParse({...value,...extra}).success,false);
});
test('review discriminates explicit create/link/reject and stale input',()=>{
  assert.ok(schemas);
  const common={expectedStatus:'pending',expectedVersion:1};
  assert.ok(schemas.decisionInput.safeParse({...common,action:'create',industry:'Synthetic',summary:'Admin reviewed synthetic summary.'}).success);
  assert.ok(schemas.decisionInput.safeParse({...common,action:'reject'}).success);
  assert.ok(schemas.decisionInput.safeParse({...common,action:'link',companyId:'c77d9648-8db2-41a8-9406-af864989a26c'}).success);
  for(const value of [{...common,action:'create'},{...common,action:'link',companyId:'bad'},{...common,action:'reject',companyId:'spoof'},{...common,action:'approve'},{...common,action:'reject',expectedVersion:0}])
    assert.equal(schemas.decisionInput.safeParse(value).success,false);
});
test('suggestion DTO excludes author mappings and metadata',()=>{
  assert.ok(dtos,'suggestion DTO missing');
  const value=dtos.toSuggestion({id:'id',name:'Synthetic',location:'Synthetic',website_url:null,status:'pending',content_version:1,resolved_company_id:null,author_id:'PRIVATE',created_at:'PRIVATE'});
  assert.ok(!JSON.stringify(value).includes('PRIVATE'));
  assert.equal(value.resolvedCompanyId,null);assert.equal(value.status,'pending');
});
