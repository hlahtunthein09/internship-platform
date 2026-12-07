import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';
const Link = ({ href, children, scroll, ...props }) => { void scroll; return React.createElement('a', { href, ...props }, children); };
const t = key => key;
test('typed composer restores URL selection, guests get contextual auth and members get the existing form', () => {
  for (const signedIn of [false, true]) for (const type of ['question', 'experience', 'opportunity', 'tip']) {
    const marker = name => function ExistingForm() { return React.createElement('form', { 'data-form': name }); };
    const { CommunityComposer } = loadTsx('components/community/composer.tsx', {
      'next/link': Link, 'next-intl': { useTranslations: () => t },
      'next/navigation': { useSearchParams: () => new URLSearchParams(`type=question&compose=${type}`), useRouter: () => ({ push() {}, refresh() {} }) },
      '@/components/support/post-form': { PostForm: marker('question') },
      '@/components/contributions/contribution-form': { ContributionForm: marker('experience') },
      '@/components/opportunities/opportunity-form': { OpportunityForm: marker('opportunity') },
      '@/components/preparation/tip-form': { TipForm: marker('tip') },
    });
    const html = renderToStaticMarkup(React.createElement(CommunityComposer, { signedIn, companies: [{ id: 'c', name: 'Synthetic company' }], companiesUnavailable: false }));
    if (signedIn && type !== 'experience') assert.ok(html.includes(`data-form="${type}"`));
    if (!signedIn) {
      assert.ok(!html.includes('<form'));
      assert.ok(html.includes('/auth/login?next='));
      assert.ok(html.includes(encodeURIComponent(`/?type=question&compose=${type}`)));
    }
    assert.ok(!html.includes('data-form="message"'));
  }
});
test('feed filters work as URL navigation without a submit button and preserve composer intent', () => {
  const { FeedFilters } = loadTsx('components/community/filters.tsx', {
    'next/link': Link, 'next-intl': { useTranslations: () => t },
    'next/navigation': { useSearchParams: () => new URLSearchParams('type=tip&compose=question') },
  });
  const html = renderToStaticMarkup(React.createElement(FeedFilters));
  assert.ok(html.includes('/?type=experience&amp;compose=question'));
  assert.ok(html.includes('aria-current="page"'));
  assert.ok(!html.includes('type="submit"'));
});
