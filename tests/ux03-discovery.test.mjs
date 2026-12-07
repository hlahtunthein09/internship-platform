import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';

const id = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const item = { id, companyId: null, title: '<script>Intern</script>', summary: 'Practice summary', requirements: null, sourceUrl: 'https://example.invalid/intern', sourceDate: null, deadline: null, lastCheckedAt: null, deadlineState: 'unknown', freshness: 'unknown', sourceType: 'community-shared' };
const translate = namespace => (key, values) => `${namespace}.${key}${values ? JSON.stringify(values) : ''}`;
const stubs = {
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

  './discovery.css': {}, './opportunity-feed.css': {},
  '@/lib/features/contributions/service.server': { requireActor: async () => { throw Error('Guest'); } },
  './opportunity-summary': { OpportunitySummary: ({ text }) => React.createElement('p', {}, text) },
  './opportunity-report': { OpportunityReport: ({ targetId, destination }) => React.createElement('details', { 'data-report': targetId, 'data-destination': destination }) },
  './results-pane': { ResultsPane: ({ children, label }) => React.createElement('section', { className: 'discovery-results', 'aria-label': label }, children) },
  'next/link': ({ children, scroll, prefetch, ...props }) => { void scroll; void prefetch; return React.createElement('a', props, children); },
  'next-intl/server': { getTranslations: async namespace => translate(namespace) },
  'next/navigation': { notFound: () => { throw new Error('NOT_FOUND'); } },
  '@/components/reports/report-control': { ReportControl: ({ targetId }) => React.createElement('details', { 'data-report': targetId }) },
};
async function resolve(tree) {
  if (!tree || typeof tree !== 'object') return tree;
  if (Array.isArray(tree)) return (await Promise.all(tree.map(resolve))).map((child, index) => React.isValidElement(child) ? React.cloneElement(child, { key: child.key ?? index }) : child);
  if (typeof tree.type === 'function') return resolve(await tree.type(tree.props));
  return React.cloneElement(tree, {}, await resolve(tree.props?.children));
}
async function html(tree) { return renderToStaticMarkup(await resolve(tree)); }

test('discovery URLs preserve validated query/category state and reject duplicate or oversized values', () => {
  const { discoveryFilters, opportunityHref, resourcesHref } = loadTsx('lib/features/discovery/navigation.ts');
  assert.deepEqual(discoveryFilters({ q: '  Myanmar & Thai  ', category: 'guide' }), { q: 'Myanmar & Thai', category: 'guide' });
  assert.deepEqual(discoveryFilters({ q: ['a', 'b'], category: ['guide', 'networking'] }), {});
  assert.deepEqual(discoveryFilters({ q: 'x'.repeat(101), category: 'unsupported' }), {});
  assert.equal(opportunityHref(id, 'A&B'), `/opportunities/${id}?q=A%26B`);
  assert.equal(opportunityHref(undefined, 'A&B'), '/opportunities?q=A%26B');
  assert.equal(resourcesHref({ q: 'A&B', category: 'guide' }), '/resources?q=A%26B&category=guide');
});

test('opportunity browser uses canonical URLs, safe text, standalone details and supported source/report actions', async () => {
  const received = [];
  const { OpportunityBrowser } = loadTsx('components/discovery/opportunity-browser.tsx', { ...stubs,
    '@/lib/features/opportunities/service.server': { listOpportunities: async filters => { received.push(filters); return [item]; }, getOpportunity: async selected => ({ ...item, id: selected }) },
    '@/lib/features/companies/service.server': { listCompanies: async () => ({ items: [] }) },
  });
  const result = await html(await OpportunityBrowser({ id: other, searchParams: Promise.resolve({ q: 'Intern', unrelated: 'ignored' }) }));
  assert.deepEqual(received, []); // A canonical detail no longer fetches unrelated result rows.
  assert.ok(!result.includes(`/opportunities/${id}?q=Intern`));
  assert.ok(result.includes('href="/opportunities?q=Intern"'));
  assert.ok(result.includes('&lt;script&gt;Intern&lt;/script&gt;'));
  assert.ok(result.includes('data-detail-route="true"'));
  assert.ok(result.includes(`data-report="${other}"`));
  assert.ok(!result.includes('href="https://example.invalid/intern"'));
  assert.ok(!result.includes('discoveryUX.outsideResults'));
  assert.ok(!/discovery-split|discovery-results|discovery-detail-pane/.test(result));
  assert.ok(!/bookmark|salary|Apply now/.test(result));
});

test('opportunity empty, unavailable and hidden/malformed detail states are distinct', async () => {
  for (const failing of [false, true]) {
    const { OpportunityBrowser } = loadTsx('components/discovery/opportunity-browser.tsx', { ...stubs,
      '@/lib/features/opportunities/service.server': { listOpportunities: async () => { if (failing) throw new Error('PRIVATE'); return []; }, getOpportunity: async () => null },
      '@/lib/features/companies/service.server': { listCompanies: async () => ({ items: [] }) },
    });
    const result = await html(await OpportunityBrowser({ searchParams: Promise.resolve({ q: 'none' }) }));
    assert.ok(result.includes(failing ? 'opportunities.unavailable' : 'discoveryUX.emptyOpportunities'));
    assert.ok(!result.includes('PRIVATE'));
    await assert.rejects(OpportunityBrowser({ id, searchParams: Promise.resolve({}) }), /NOT_FOUND/);
    await assert.rejects(OpportunityBrowser({ id: 'bad', searchParams: Promise.resolve({}) }), /NOT_FOUND/);
  }
});

test('resource category links request fresh server filtering, retain query, and disclose displayed versus matching counts', async () => {
  const received = [];
  const { ResourceBrowser } = loadTsx('components/discovery/resource-browser.tsx', { ...stubs,
    '@/lib/features/discovery/service.server': { listResources: async filters => {
      received.push(filters);
      return { total: 73, items: [{ id, title: 'Practice guide', description: '<script>Safe text</script>', category: 'guide', sourceUrl: 'https://example.invalid/guide', sourceCheckedAt: null }] };
    } },
  });
  const result = await html(await ResourceBrowser({ searchParams: Promise.resolve({ q: 'Myanmar', category: 'guide' }) }));
  assert.deepEqual(received, [{ q: 'Myanmar', category: 'guide' }]);
  assert.ok(result.includes('/resources?q=Myanmar&amp;category=networking'));
  assert.ok(result.includes('type="hidden" name="category" value="guide"'));
  assert.ok(result.includes('"shown":1,"total":73'.replaceAll('"', '&quot;')));
  assert.ok(result.includes('&lt;script&gt;Safe text&lt;/script&gt;'));
  assert.ok(!result.includes('<select'));
});

test('resource service applies search/category to the dataset before the 50-result bound', async () => {
  const rows = Array.from({ length: 120 }, (_, i) => ({ id: String(i), title: i > 65 ? 'Myanmar guide' : 'Other', description: '', category: i > 65 ? 'guide' : 'job-board', is_published: i !== 119, source_url: 'https://example.invalid', source_checked_at: null }));
  let limit, category, search, published;
  const query = {
    select() { return this; }, eq(key, value) { if (key === 'category') category = value; if (key === 'is_published') published = value; return this; },
    order() { return this; }, limit(value) { limit = value; return this; }, or(value) { search = value; return this; },
    then(done) { const matches = rows.filter(row => row.is_published === published && row.category === category && row.title.includes('Myanmar')); return Promise.resolve({ data: matches.slice(0, limit), count: matches.length, error: null }).then(done); },
  };
  const { listResources } = loadTsx('lib/features/discovery/service.server.ts', { 'server-only': {}, '@/lib/supabase/privileged': { createPrivilegedClient: () => ({ from: () => query }) } });
  const result = await listResources({ q: 'Myanmar', category: 'guide' });
  assert.equal(limit, 50); assert.match(search, /Myanmar/); assert.equal(result.items.length, 50); assert.equal(result.total, 53);
});

test('resource empty/unavailable and localized loading states expose recovery without raw errors', async () => {
  for (const failing of [false, true]) {
    const { ResourceBrowser } = loadTsx('components/discovery/resource-browser.tsx', { ...stubs,
      '@/lib/features/discovery/service.server': { listResources: async () => { if (failing) throw new Error('PRIVATE'); return { items: [], total: 0 }; } },
    });
    const result = await html(await ResourceBrowser({ searchParams: Promise.resolve({ category: 'guide' }) }));
    assert.ok(result.includes(failing ? 'resources.error' : 'resources.empty'));
    assert.ok(result.includes(failing ? 'discoveryUX.retry' : 'discoveryUX.clearFilters'));
    assert.ok(!result.includes('PRIVATE'));
  }
  const { DiscoveryLoading } = loadTsx('components/discovery/discovery-loading.tsx', stubs);
  assert.match(await html(await DiscoveryLoading()), /role="status" aria-busy="true"/);
});

test('a direct public detail does not depend on result-list availability; failed detail never looks empty or leaks provider errors', async () => {
  for (const failDetail of [false, true]) {
    const { OpportunityBrowser } = loadTsx('components/discovery/opportunity-browser.tsx', { ...stubs,
      '@/lib/features/opportunities/service.server': { listOpportunities: async () => { throw new Error('PRIVATE'); }, getOpportunity: async () => { if (failDetail) throw new Error('PRIVATE'); return { ...item, companyId: other }; } },
      '@/lib/features/companies/service.server': { listCompanies: async () => ({ items: [{ id: other, name: 'Published practice company' }] }) },
    });
    const result = await html(await OpportunityBrowser({ id, searchParams: Promise.resolve({}) }));
    assert.equal(result.includes('opportunities.unavailable'), failDetail);
    assert.ok(!result.includes('PRIVATE') && !result.includes('discoveryUX.emptyOpportunities'));
    if (!failDetail) { assert.ok(result.includes('Published practice company')); assert.ok(result.includes(`data-report="${id}"`)); }
  }
});

test('result-pane position survives detail remounts per query and mobile hidden panes cannot clear it', () => {
  const { ResultsScrollMemory } = loadTsx('lib/features/discovery/results-scroll.ts');
  const memory = new ResultsScrollMemory();
  memory.set('Intern', 780); memory.set('Other', 120);
  assert.equal(memory.get('Intern'), 780); assert.equal(memory.get('new'), 0);
  for (let i = 0; i < 21; i++) memory.set(String(i), i);
  assert.equal(memory.get('Intern'), 0); // bounded tab-local memory
  let effect;
  const node = { scrollTop: 0, clientHeight: 500, scrollHeight: 2000 };
  const { ResultsPane } = loadTsx('components/discovery/results-pane.tsx', { react: { ...React, useRef: () => ({ current: node }), useLayoutEffect: fn => { effect = fn; } } });
  let pane = ResultsPane({ query: 'Intern', selectedId: id, label: 'Results', children: null });
  node.scrollTop = 780; pane.props.onScroll({ currentTarget: node });
  node.scrollTop = 0;
  pane = ResultsPane({ query: 'Intern', selectedId: other, label: 'Results', children: null }); effect();
  assert.equal(node.scrollTop, 780);
  pane.props.onScroll({ currentTarget: { scrollTop: 0, clientHeight: 0, scrollHeight: 0 } });
  node.scrollTop = 0; ResultsPane({ query: 'Intern', selectedId: id, label: 'Results', children: null }); effect();
  assert.equal(node.scrollTop, 780);
});
