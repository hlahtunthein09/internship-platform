import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';

const h = React.createElement;
const stubs = {
  'next/link': { default: ({ children, ...props }) => h('a', props, children), __esModule: true },
  'next-intl': { useTranslations: namespace => Object.assign(key => `${namespace}.${key}`, { has: () => true }) },
  '@/components/reports/report-control': { ReportControl: () => h('details', { className: 'report-control' }, 'Report opportunity') },
};
const { OpportunityCard } = loadTsx('components/opportunities/opportunity-card.tsx', stubs);
const item = {
  id: 'synthetic-opportunity', companyId: 'synthetic-company', title: '<Synthetic role>', summary: 'Synthetic review summary',
  requirements: 'Synthetic review requirements', sourceUrl: 'https://example.invalid/source', sourceDate: '2026-12-01',
  deadline: '2026-12-20', lastCheckedAt: '2026-12-02', deadlineState: 'future', freshness: 'community-reported',
  sourceType: 'community-shared', contentVersion: 7,
};
function assertManaged(html) {
  assert.doesNotMatch(html, /href="\/(?:opportunities|companies)\//);
  assert.doesNotMatch(html, /report-control|Report opportunity|studentScreens.details/);
  assert.match(html, /<h2>&lt;Synthetic role&gt;<\/h2>/);
  for (const value of ['Synthetic review summary', 'Synthetic review requirements', '2026-12-01', '2026-12-02', '2026-12-20', 'https://example.invalid/source']) assert.ok(html.includes(value), value);
}

// Reintroducing public navigation/reporting in managed mode breaks each state,
// including approved: the managed DTO cannot establish parent publication.
for (const status of ['pending', 'rejected', 'hidden', 'approved']) {
  test(`managed ${status} preview exposes review data without public actions`, () => {
    assertManaged(renderToStaticMarkup(h(OpportunityCard, { item: { ...item, status }, mode: 'managed' })));
  });
}
test('default public card retains detail, company and report actions', () => {
  const html = renderToStaticMarkup(h(OpportunityCard, { item }));
  assert.equal((html.match(/href="\/opportunities\/synthetic-opportunity"/g) || []).length, 2);
  assert.match(html, /href="\/companies\/synthetic-company"/);
  assert.match(html, /report-control/);
  assert.match(html, /studentScreens.details/);
});

test('owner and admin managers explicitly render every preview in managed mode', () => {
  const { OpportunityManager } = loadTsx('components/opportunities/opportunity-manager.tsx', stubs);
  for (const admin of [false, true]) {
    const html = renderToStaticMarkup(h(OpportunityManager, { admin, initialItems: ['pending', 'rejected', 'hidden', 'approved'].map(status => ({ ...item, id: `${item.id}-${status}`, status })) }));
    assertManaged(html);
    if (!admin) assert.doesNotMatch(html, /contributions.actions\./);
    for (const status of ['pending', 'rejected', 'hidden', 'approved']) assert.ok(html.includes(`contributions.statuses.${status}`));
  }
});

test('admin moderation retains status/version preconditions and legal actions', async () => {
  const buttons = [], decisions = [], refreshes = [];
  const { OpportunityManager } = loadTsx('components/opportunities/opportunity-manager.tsx', {
    ...stubs,
    '@/components/ui/button': { Button: ({ children, onClick, asChild, ...props }) => {
      if (onClick) buttons.push({ children, onClick });
      delete props.variant;
      return asChild ? children : h('button', props, children);
    } },
    '@/lib/features/opportunities/client': {
      OpportunityApiError: class extends Error {},
      decideOpportunity: async (...args) => { decisions.push(args); },
      readOpportunityQueue: async status => { refreshes.push(status); return { items: [] }; },
      readOwnOpportunities: async () => { throw new Error('admin must refresh the queue'); },
    },
  });
  renderToStaticMarkup(h(OpportunityManager, { admin: true, initialItems: ['pending', 'approved', 'rejected', 'hidden'].map(status => ({ ...item, id: status, status })) }));
  const actions = buttons.filter(button => String(button.children).startsWith('contributions.actions.'));
  assert.deepEqual(actions.map(button => button.children), ['contributions.actions.approve', 'contributions.actions.reject', 'contributions.actions.hide']);
  for (const button of actions) { button.onClick(); await new Promise(resolve => setImmediate(resolve)); }
  assert.deepEqual(decisions, [
    ['pending', { action: 'approve', expectedStatus: 'pending', expectedVersion: 7 }],
    ['pending', { action: 'reject', expectedStatus: 'pending', expectedVersion: 7 }],
    ['approved', { action: 'hide', expectedStatus: 'approved', expectedVersion: 7 }],
  ]);
  assert.deepEqual(refreshes, ['pending', 'pending', 'pending']);
});
