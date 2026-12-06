import test from 'node:test';
import assert from 'node:assert/strict';
const prep=await import('../lib/features/preparation/contracts.ts').catch(()=>null);
const checklist=await import('../lib/features/preparation/checklist.ts').catch(()=>null);
test('tip input uses strict authenticated attribution contract and safe public DTO',()=>{
  assert.ok(prep,'preparation contracts missing');
  const value={body:'Synthetic preparation tip',originalLanguage:'en',isAnonymous:true};
  assert.ok(prep.tipInput.safeParse(value).success);
  for(const extra of [{authorId:'spoof'},{status:'pending'},{body:'x'.repeat(2001)},{isAnonymous:false},{displayName:'Should not persist'}]) assert.equal(prep.tipInput.safeParse({...value,...extra}).success,false);
  assert.ok(prep.tipInput.safeParse({...value,isAnonymous:false,displayName:'Synthetic Senior'}).success);
  const dto=prep.toPublicTip({id:'id',body:value.body,original_language:'en',is_anonymous:true,public_author_name:'PRIVATE',author_id:'PRIVATE',created_at:'PRIVATE'});
  assert.equal(dto.authorName,null);assert.ok(!JSON.stringify(dto).includes('PRIVATE'));
});
test('resource projection requires safe source and labels dates honestly',()=>{
  assert.ok(prep);
  const row={id:'id',title:'Preparation',description:'Practice',category:'preparation',sourceUrl:'https://example.invalid/prep',sourceCheckedAt:'2026-12-06T00:00:00Z'};
  assert.equal(prep.toPreparationResource(row).checkedDate,'2026-12-06');
  assert.equal(prep.toPreparationResource({...row,sourceUrl:'javascript:bad'}),null);
  assert.equal(prep.toPreparationResource({...row,sourceCheckedAt:null}).checkedDate,null);
});
test('checklist persists only versioned canonical IDs across store instances and resets',()=>{
  assert.ok(checklist,'checklist store missing');
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const store=checklist.createChecklistStore(()=>storage);
  assert.equal(data.size,0);assert.deepEqual(store.getSnapshot().completed,[]);assert.equal(data.size,0);
  assert.ok(store.toggle(checklist.CHECKLIST_IDS[0]));assert.equal(store.toggle('invalid-id'),false);
  const second=checklist.createChecklistStore(()=>storage);assert.deepEqual(second.getSnapshot().completed,[checklist.CHECKLIST_IDS[0]]);
  assert.deepEqual(JSON.parse(data.get(checklist.CHECKLIST_KEY)),{version:1,completed:[checklist.CHECKLIST_IDS[0]]});
  assert.ok(second.reset());assert.deepEqual(second.getSnapshot().completed,[]);
});
test('checklist malformed/version/storage failures are honest and cannot overwrite on load',()=>{
  assert.ok(checklist);
  let raw='broken',writes=0;
  const storage={getItem:()=>raw,setItem:()=>{writes++;throw new Error('blocked');},removeItem:()=>{raw=null;}};
  const store=checklist.createChecklistStore(()=>storage);
  assert.equal(store.getSnapshot().status,'invalid');assert.equal(store.toggle(checklist.CHECKLIST_IDS[0]),false);assert.equal(writes,0);
  raw=JSON.stringify({version:2,completed:[]});store.refresh();assert.equal(store.getSnapshot().status,'invalid');
  assert.ok(store.reset());assert.equal(store.getSnapshot().status,'ready');
  assert.equal(store.toggle(checklist.CHECKLIST_IDS[0]),false);assert.equal(store.getSnapshot().status,'unavailable');
  const blocked=checklist.createChecklistStore(()=>{throw new Error('blocked');});assert.equal(blocked.getSnapshot().status,'unavailable');
});
