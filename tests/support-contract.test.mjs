import test from 'node:test';
import assert from 'node:assert/strict';
const support = await import('../lib/features/support/schemas.ts').catch(() => null);
const reports = await import('../lib/features/reports/schemas.ts').catch(() => null);
const dto = await import('../lib/features/support/dto.ts').catch(() => null);
const reportDto = await import('../lib/features/reports/dto.ts').catch(() => null);
test('questions/replies enforce strict identity-free input and named snapshots', () => {
  assert.ok(support, 'support schemas missing');
  const value = {title:'Synthetic question',body:'Practice only',originalLanguage:'en',isAnonymous:true};
  assert.ok(support.questionInput.safeParse(value).success);
  for (const extra of [{authorId:'spoof'},{status:'pending'},{publicAuthorName:'spoof'},{title:' '},{body:'x'.repeat(2001)},{originalLanguage:'bad'},{isAnonymous:false}])
    assert.equal(support.questionInput.safeParse({...value,...extra}).success,false);
  assert.ok(support.questionInput.safeParse({...value,isAnonymous:false,displayName:'Synthetic Senior'}).success);
  assert.equal(support.questionInput.safeParse({...value,displayName:'Should not persist'}).success,false);
  assert.equal(support.replyInput.safeParse(value).success,false);
});
test('public DTO strips mapping, timestamps, status and any anonymous name', () => {
  assert.ok(dto, 'safe DTO missing');
  const value=dto.toPublicPost({id:'id',title:'Question',body:'Synthetic',original_language:'en',is_anonymous:true,public_author_name:'PRIVATE',author_id:'PRIVATE',created_at:'PRIVATE',status:'hidden',content_version:1});
  assert.ok(!JSON.stringify(value).includes('PRIVATE'));
  assert.equal(value.authorName,null);
  assert.equal(dto.toPublicPost({...value,original_language:'en',is_anonymous:false,public_author_name:'Synthetic Senior'}).authorName,'Synthetic Senior');
});
test('reports accept only supported targets and bounded reasons/details; reviews are conditional', () => {
  assert.ok(reports, 'report schemas missing');
  const value={targetType:'discussion',targetId:'c77d9648-8db2-41a8-9406-af864989a26c',reasonCode:'privacy'};
  assert.ok(reports.reportInput.safeParse(value).success);
  for(const extra of [{targetType:'experience'},{targetId:'bad'},{reporterId:'spoof'},{status:'open'},{details:'x'.repeat(1001)},{reasonCode:'negative'}])
    assert.equal(reports.reportInput.safeParse({...value,...extra}).success,false);
  assert.ok(reports.reviewInput.safeParse({action:'hide',expectedStatus:'open'}).success);
  assert.equal(reports.reviewInput.safeParse({action:'approve',expectedStatus:'open'}).success,false);
});
test('report DTO has no reporter mapping even for admin use', () => {
  assert.ok(reportDto);
  const value=reportDto.toReport({id:'id',target_type:'discussion',target_id:'target',reason_code:'privacy',details:null,status:'open',reporter_id:'PRIVATE',created_at:'PRIVATE'});
  assert.ok(!JSON.stringify(value).includes('PRIVATE'));
  assert.deepEqual(Object.keys(value).sort(),['details','id','reasonCode','status','targetId','targetType']);
});
test('shared browser adapter does not retry uncertain writes or disclose inputs in errors', async () => {
  const {supportCall,SupportApiError} = await import('../lib/features/support/client.ts');
  const original=globalThis.fetch; let calls=0;
  globalThis.fetch=async (path,options)=>{calls++;assert.equal(path,'/api/reports');assert.equal(options.credentials,'same-origin');assert.equal(options.cache,'no-store');throw new Error('PRIVATE');};
  try { await assert.rejects(supportCall('/api/reports','POST',{details:'PRIVATE'}),error=>error instanceof SupportApiError && error.code==='UNAVAILABLE' && !error.message.includes('PRIVATE'));assert.equal(calls,1); }
  finally {globalThis.fetch=original;}
});
