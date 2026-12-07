import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTsx } from './helpers/render-tsx.mjs';
import { validateAuthDestination } from '../lib/features/auth/confirmation.ts';

test('home auth intent accepts fixed filters and composer types, rejects ambiguous or arbitrary actions', () => {
  for (const path of ['/?type=experience', '/?type=question&compose=question', '/?type=all&compose=opportunity#composer']) assert.equal(validateAuthDestination(path), path);
  for (const path of ['/?type=private', '/?compose=message', '/?compose=question&compose=tip', '/?type=all&body=private', '/?next=//evil.invalid']) assert.equal(validateAuthDestination(path), null);
});

test('public feed is bounded, interleaved deterministically, and a failed source is not an empty source', async () => {
  const rows = prefix => Array.from({ length: 60 }, (_, i) => ({ id: `${prefix}-${i}` }));
  const { listPublicFeed } = loadTsx('lib/features/community/service.server.ts', {
    'server-only': {}, 'next/server': { connection: async () => {} },
    '@/lib/features/companies/service.server': { listFeedExperiences: async () => rows('e') },
    '@/lib/features/support/service.server': { listDiscussions: async () => rows('q') },
    '@/lib/features/opportunities/service.server': { listOpportunities: async () => rows('o') },
    '@/lib/features/preparation/service.server': { listPreparationTips: async () => { throw Error('PRIVATE_DATABASE_ERROR'); } },
  });
  const feed = await listPublicFeed();
  assert.equal(feed.items.length, 36);
  assert.deepEqual(feed.items.slice(0, 6).map(item => [item.type, item.data.id]), [['experience', 'e-0'], ['question', 'q-0'], ['opportunity', 'o-0'], ['experience', 'e-1'], ['question', 'q-1'], ['opportunity', 'o-1']]);
  assert.deepEqual(feed.unavailable, ['tip']);
  assert.ok(!JSON.stringify(feed).includes('PRIVATE'));
  assert.deepEqual(feed, await listPublicFeed());
});

test('cross-company experience reader enforces approved/published in one bounded query and strips identity', async () => {
  const operations = [];
  const query = new Proxy({}, { get: (_, key) => key === 'then' ? resolve => resolve({ data: [{ id: 'e', company_id: 'c', body: '<script>text</script>', original_language: 'en', occurred_period: null, is_anonymous: true, public_author_name: 'PRIVATE_NAME', content_version: 1, author_id: 'PRIVATE_ID', companies: { id: 'c', name: 'Synthetic company' } }], error: null }) : (...args) => { operations.push([key, ...args]); return query; } });
  const { listFeedExperiences } = loadTsx('lib/features/companies/service.server.ts', {
    'server-only': {}, 'next/server': { connection: async () => {} },
    '@/lib/supabase/privileged': { createPrivilegedClient: () => ({ from: name => { operations.push(['from', name]); return query; } }) },
  });
  assert.equal(typeof listFeedExperiences, 'function');
  const items = await listFeedExperiences();
  assert.ok(operations.some(op => op[0] === 'select' && op[1].includes('companies!inner(id,name)') && !op[1].includes('author_id')));
  assert.ok(operations.some(op => op[0] === 'eq' && op[1] === 'status' && op[2] === 'approved'));
  assert.ok(operations.some(op => op[0] === 'eq' && op[1] === 'companies.is_published' && op[2] === true));
  assert.ok(operations.some(op => op[0] === 'limit' && op[1] === 12));
  assert.equal(items[0].companyName, 'Synthetic company');
  assert.ok(!JSON.stringify(items).includes('PRIVATE'));
});
