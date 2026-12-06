import test from 'node:test';
import assert from 'node:assert/strict';
// Dropping strict input/URL/date checks or serializing raw rows must fail these.
const schemas = await import('../lib/features/opportunities/schemas.ts').catch(() => null);
const dtos = await import('../lib/features/opportunities/dto.ts').catch(() => null);
test('opportunity submission rejects identity/status injection and unsafe sources or invalid dates', () => {
  assert.ok(schemas, 'opportunity schema not implemented');
  const valid = {title:'Synthetic opportunity',summary:'A practice listing',sourceUrl:'https://example.invalid/listing'};
  assert.equal(schemas.opportunityInput.safeParse(valid).success,true);
  for (const invalid of [{authorId:'spoof'},{status:'approved'},{sourceUrl:'javascript:alert(1)'},{sourceUrl:'https://user:secret@example.invalid'},
    {sourceUrl:'https:///example.invalid'},{title:' '},{summary:'x'.repeat(2001)},{deadline:'2026-02-30'},{sourceDate:'2026-2-1'}, {companyId:'bad'}]) {
    assert.equal(schemas.opportunityInput.safeParse({...valid,...invalid}).success,false);
  }
  assert.equal(schemas.opportunityInput.safeParse({...valid,deadline:'2028-02-29',requirements:'Optional synthetic requirements'}).success,true);
});
test('public opportunity DTO excludes private mapping and unsafe URL and computes honest dates', () => {
  assert.ok(dtos, 'opportunity DTO not implemented');
  const row = {id:'public-id',company_id:null,title:'Test',summary:'Synthetic',requirements:null,source_url:'javascript:bad',source_date:null,
    deadline:'2026-12-05',last_checked_at:null,author_id:'PRIVATE',status:'approved',content_version:1,created_at:'PRIVATE'};
  const result = dtos.toPublicOpportunity(row,'2026-12-06');
  assert.equal(result.sourceUrl,null); assert.equal(result.deadlineState,'expired'); assert.equal(result.freshness,'unknown');
  assert.ok(!JSON.stringify(result).includes('PRIVATE')); assert.ok(!('status' in result)); assert.ok(!('contentVersion' in result));
  assert.equal(dtos.toPublicOpportunity({...row,deadline:null},'2026-12-06').deadlineState,'unknown');
  assert.equal(dtos.toPublicOpportunity({...row,deadline:'2026-12-06'},'2026-12-06').deadlineState,'today');
  assert.equal(dtos.toPublicOpportunity({...row,deadline:'2026-12-07',last_checked_at:'2026-12-01'},'2026-12-06').deadlineState,'future');
  assert.equal(dtos.toPublicOpportunity({...row,last_checked_at:'2026-12-01'},'2026-12-06').freshness,'community-reported');
});
test('Unicode source URLs cannot expand beyond the persisted URL limit', () => {
  const input = {title:'Synthetic',summary:'Practice only',sourceUrl:'https://example.invalid/'+'é'.repeat(1000)};
  assert.equal(schemas.opportunityInput.safeParse(input).success,false);
  assert.equal(schemas.opportunityInput.safeParse({...input,sourceUrl:'https://example.invalid/မြန်မာ'}).success,true);
});
test('browser adapter keeps writes same-origin and reports uncertain failures without retrying', async () => {
  const {submitOpportunity,OpportunityApiError} = await import('../lib/features/opportunities/client.ts');
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (path, options) => {
    calls++; assert.equal(path,'/api/opportunities'); assert.equal(options.method,'POST');
    assert.equal(options.credentials,'same-origin'); assert.equal(options.cache,'no-store');
    assert.equal(JSON.parse(options.body).title,'Synthetic');
    throw new TypeError('network unavailable');
  };
  try {
    await assert.rejects(submitOpportunity({title:'Synthetic',summary:'Practice',sourceUrl:'https://example.invalid'}), error => error instanceof OpportunityApiError && error.code === 'UNAVAILABLE');
    assert.equal(calls,1);
  } finally { globalThis.fetch = original; }
});
