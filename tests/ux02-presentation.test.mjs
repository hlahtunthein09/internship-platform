import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';
const Link = ({ href, children, scroll, ...props }) => { void scroll; return React.createElement('a', { href, ...props }, children); };
const translated = () => key => key;

test('feed renders four consistent safe headers and supported compact actions without ordering jargon', () => {
  const { CommunityFeed } = loadTsx('components/community/feed.tsx', {
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

    'next/link': Link,
    'next-intl': { useTranslations: translated, useLocale: () => 'en' },
    'next/navigation': { useSearchParams: () => new URLSearchParams() },
    '@/components/companies/experience-translation': { ExperienceTranslation: props => {
      assert.equal(props.compact, true);
      return React.createElement('p', {}, props.originalText);
    } },
  });
  const common = { id: 'synthetic', body: '<script>untrusted</script>', originalLanguage: 'en', isAnonymous: true, authorName: null };
  const html = renderToStaticMarkup(React.createElement(CommunityFeed, { feed: { unavailable: [], items: [
    { type: 'experience', data: { ...common, companyId: 'company', companyName: 'Synthetic company', contentVersion: 1, publicAuthorName: 'PRIVATE_NAME' } },
    { type: 'question', data: { ...common, title: 'Synthetic question' } },
    { type: 'opportunity', data: { id: 'opportunity', title: 'Synthetic opportunity', summary: 'Summary', deadlineState: 'unknown', sourceUrl: 'https://example.invalid/source' } },
    { type: 'tip', data: common },
  ] } }));
  assert.equal((html.match(/class="post-header"/g) ?? []).length, 4);
  assert.equal((html.match(/class="post-avatar"/g) ?? []).length, 4);
  assert.equal((html.match(/class="post-actions"/g) ?? []).length, 4);
  assert.ok(html.includes('&lt;script&gt;untrusted&lt;/script&gt;'));
  assert.ok(!html.includes('PRIVATE_NAME'));
  assert.ok(!html.includes('feed-order') && !html.includes('ordering'));
  assert.ok(html.includes('href="/support/synthetic"'));
  assert.ok(!html.includes('href="https://example.invalid/source"'));
  assert.ok(html.includes('syntheticNotice'));
  assert.ok(!/likes|followers|messaging/.test(html));
});

test('all four existing forms honor the home draft guard before any mutation', async () => {
  const savedFormData = globalThis.FormData;
  globalThis.FormData = class extends Map { constructor() { super(Object.entries({ body: 'Synthetic draft', title: 'Synthetic title', summary: 'Synthetic summary', sourceUrl: 'https://example.invalid', language: 'en' })); } };
  try {
    for (const [file, exported, props, client, method] of [
      ['components/support/post-form.tsx', 'PostForm', {}, '@/lib/features/support/client', 'askQuestion'],
      ['components/contributions/contribution-form.tsx', 'ContributionForm', { companyId: 'company' }, '@/lib/features/contributions/client', 'submitContribution'],
      ['components/opportunities/opportunity-form.tsx', 'OpportunityForm', { companies: [] }, '@/lib/features/opportunities/client', 'submitOpportunity'],
      ['components/preparation/tip-form.tsx', 'TipForm', {}, '@/lib/features/preparation/client', 'sendPreparationTip'],
    ]) {
      let writes = 0, checks = 0;
      const t = Object.assign(key => key, { has: () => true });
      const loaded = loadTsx(file, {
        '@/components/student-screens/company-screens.css': {},
        react: { ...React, useState: initial => [initial, () => {}] },
        'next-intl': { useTranslations: () => t },
        'next/navigation': { useRouter: () => ({ push() {}, refresh() {} }) },
        [client]: { [method]: async () => { writes++; }, ContributionApiError: class extends Error {}, OpportunityApiError: class extends Error {}, SupportApiError: class extends Error {} },
      });
      const tree = loaded[exported]({ ...props, beforeSubmit: async () => { checks++; return false; } });
      function find(element) {
        if (!element || typeof element !== 'object') return null;
        if (element.type === 'form') return element;
        return React.Children.toArray(element.props?.children).map(find).find(Boolean);
      }
      await find(tree).props.onSubmit({ preventDefault() {}, currentTarget: {} });
      assert.equal(checks, 1, exported);
      assert.equal(writes, 0, exported);
    }
  } finally { globalThis.FormData = savedFormData; }
});
