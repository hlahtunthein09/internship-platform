import test from 'node:test';
import assert from 'node:assert/strict';
const contracts=await import('../lib/features/support-resources/contracts.ts').catch(()=>null);
test('support directory validates single bounded search and supported type only',()=>{
  assert.ok(contracts,'support resource contracts missing');
  assert.ok(contracts.supportResourceSearch.safeParse({q:'student',kind:'contact'}).success);
  for(const bad of [{kind:'private'},{q:['a','b']},{q:'x'.repeat(101)},{authorId:'spoof'},{kind:['contact','guideline']}]) assert.equal(contracts.supportResourceSearch.safeParse(bad).success,false);
});
test('support DTO requires curated classification and safe source, preserves honest unknown dates',()=>{
  assert.ok(contracts);
  const row={id:'id',title:'General contact',description:'Scope unknown.',category:'networking',supportKind:'contact',sourceUrl:'https://example.invalid/contact',sourceCheckedAt:null,private_notes:'PRIVATE'};
  const dto=contracts.toSupportResource(row);assert.equal(dto.kind,'contact');assert.equal(dto.checkedDate,null);assert.ok(!JSON.stringify(dto).includes('PRIVATE'));
  assert.equal(contracts.toSupportResource({...row,supportKind:null}),null);
  assert.equal(contracts.toSupportResource({...row,sourceUrl:'javascript:bad'}),null);
});
