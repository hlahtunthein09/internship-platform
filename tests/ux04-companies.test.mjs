import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';

const id = '992e41a7-6466-440d-90cd-528981e0f799';
const company = { id, name: 'Synthetic <company>', industry: 'Software', location: 'Practice city', summary: 'Public summary', websiteUrl: 'https://example.invalid', careersUrl: null, sourceUrl: null, lastCheckedDate: null };
const experience = { id, companyId: id, body: '<script>Practice story</script>', originalLanguage: 'th', occurredPeriod: '2026', publicAuthorName: 'PRIVATE_MAPPING', isAnonymous: true, contentVersion: 3, sourceType: 'student-reported' };
const t = namespace => (key, values) => `${namespace}.${key}${values ? JSON.stringify(values) : ''}`;
const stubs = {
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

  './company-ux.css': {},
  'next/link': ({ children, prefetch, ...props }) => { void prefetch; return React.createElement('a', props, children); },
  'next-intl/server': { getTranslations: async namespace => t(namespace), getLocale: async () => 'my' },
  'next/navigation': { notFound: () => { throw Error('NOT_FOUND'); }, redirect: destination => { throw Object.assign(Error('REDIRECT'), { destination }); } },
  '@/components/companies/experience-translation': { ExperienceTranslation: props => { assert.equal(props.compact, true); assert.equal(props.originalVersion, 3); return React.createElement('p', {}, props.originalText); } },
};
async function resolve(tree) {
  if (!tree || typeof tree !== 'object') return tree;
  if (Array.isArray(tree)) return (await Promise.all(tree.map(resolve))).map((child, index) => React.isValidElement(child) ? React.cloneElement(child, { key: child.key ?? index }) : child);
  if (typeof tree.type === 'function') return resolve(await tree.type(tree.props));
  return React.cloneElement(tree, {}, await resolve(tree.props?.children));
}
const html = async tree => renderToStaticMarkup(await resolve(tree));

test('company directory uses server search/counts, compact rows and contextual profile/suggestion URLs', async () => {
  const received = [];
  const { CompanyDirectory } = loadTsx('components/companies/company-directory.tsx', { ...stubs,
    '@/lib/features/companies/service.server': { listCompanies: async filters => { received.push(filters); return { items: [company], total: 70 }; } },
  });
  const result = await html(await CompanyDirectory({ searchParams: Promise.resolve({ q: '  A&B  ' }) }));
  assert.deepEqual(received, [{ q: 'A&B' }]);
  assert.ok(result.includes(`/companies/${id}?q=A%26B`));
  assert.ok(result.includes('/companies/suggest?q=A%26B'));
  assert.ok(result.includes('class="companyux-row"'));
  assert.ok(result.includes('Synthetic &lt;company&gt;'));
  assert.ok(result.includes('&quot;count&quot;:70,&quot;shown&quot;:1'));
  assert.ok(!/company-directory-card|<img|ShieldCheck/.test(result));
});

test('company directory distinguishes invalid/empty/unavailable and preserves recovery actions', async () => {
  for (const mode of ['invalid', 'empty', 'unavailable']) {
    let reads = 0;
    const { CompanyDirectory } = loadTsx('components/companies/company-directory.tsx', { ...stubs,
      '@/lib/features/companies/service.server': { listCompanies: async () => { reads++; if (mode === 'unavailable') throw Error('PRIVATE'); return { items: [], total: 0 }; } },
    });
    const result = await html(await CompanyDirectory({ searchParams: Promise.resolve({ q: mode === 'invalid' ? ['a', 'b'] : 'none' }) }));
    assert.ok(result.includes(`companies.${mode === 'empty' ? 'empty' : mode}`));
    assert.ok(result.includes('/companies/suggest'));
    assert.ok(!result.includes('PRIVATE'));
    if (mode === 'invalid') assert.equal(reads, 0);
  }
});

test('profile prioritizes safe generic experience posts and compact translation, retaining source/context and q', async () => {
  const { CompanyProfile } = loadTsx('components/companies/company-profile.tsx', { ...stubs,
    '@/lib/features/companies/service.server': { getCompany: async () => ({ company, experiences: [experience, { ...experience, id: 'named', isAnonymous: false, publicAuthorName: 'Synthetic senior' }], experienceTotal: 2 }) },
  });
  const result = await html(await CompanyProfile({ id, searchParams: Promise.resolve({ q: 'A&B' }) }));
  assert.ok(result.includes('/companies?q=A%26B'));
  assert.ok(result.includes(`/companies/${id}/contribute?q=A%26B`));
  assert.equal((result.match(/class="post-avatar"/g) ?? []).length, 2);
  assert.ok(result.includes('companies.anonymous') && result.includes('Synthetic senior'));
  assert.ok(!result.includes('PRIVATE_MAPPING'));
  assert.ok(result.includes('&lt;script&gt;Practice story&lt;/script&gt;'));
  for (const key of ['eligibility', 'sourceMissing', 'experienceNotice']) assert.ok(result.includes(`companies.${key}`));
  assert.ok(result.includes('rel="noopener noreferrer"'));
});

test('malformed/unpublished company profiles remain notFound and read failure remains unavailable', async () => {
  for (const fail of [false, true]) {
    let reads = 0;
    const { CompanyProfile } = loadTsx('components/companies/company-profile.tsx', { ...stubs,
      '@/lib/features/companies/service.server': { getCompany: async () => { reads++; if (fail) throw Error('PRIVATE'); return null; } },
    });
    await assert.rejects(CompanyProfile({ id: 'bad', searchParams: Promise.resolve({}) }), /NOT_FOUND/);
    assert.equal(reads, 0);
    if (!fail) await assert.rejects(CompanyProfile({ id, searchParams: Promise.resolve({}) }), /NOT_FOUND/);
    else { const result = await html(await CompanyProfile({ id, searchParams: Promise.resolve({ q: 'context' }) })); assert.ok(result.includes('companies.unavailable')); assert.ok(!result.includes('PRIVATE')); assert.ok(result.includes('/companies?q=context')); }
  }
});

test('guest company forms retain context through login, members see existing forms without reauthentication', async () => {
  class ContributionError extends Error { code = 'UNAUTHENTICATED'; }
  for (const guest of [true, false]) {
    const { CompanyContribution, CompanySuggestion } = loadTsx('components/companies/company-form-pages.tsx', { ...stubs,
      '@/lib/features/contributions/service.server': { requireActor: async () => { if (guest) throw new ContributionError(); return 'synthetic-actor'; }, ContributionError },
      '@/lib/features/companies/service.server': { getCompany: async () => ({ company }) },
      '@/components/contributions/contribution-form': { ContributionForm: props => React.createElement('form', { 'data-company': props.companyId }) },
      '@/components/suggestions/suggestion-form': { SuggestionForm: () => React.createElement('form', { 'data-suggestion': 'existing' }) },
    });
    for (const [render, path] of [[() => CompanyContribution({ id, searchParams: Promise.resolve({ q: 'Developer' }) }), `/companies/${id}/contribute?q=Developer`], [() => CompanySuggestion({ searchParams: Promise.resolve({ q: 'Developer' }) }), '/companies/suggest?q=Developer']]) {
      if (guest) await assert.rejects(render(), error => new URL(error.destination, 'https://internal.invalid').searchParams.get('next') === path);
      else { const result = await html(await render()); assert.ok(result.includes('<form')); assert.ok(result.includes('q=Developer')); }
    }
  }
});

test('strict auth destinations allow only bounded q on company context routes', () => {
  const { validateAuthDestination } = loadTsx('lib/features/auth/confirmation.ts');
  for (const path of [`/companies/${id}`, `/companies/${id}/contribute`, '/companies/suggest']) {
    for (const q of ['Developer', 'x'.repeat(100), encodeURIComponent('A&B')]) assert.equal(validateAuthDestination(`${path}?q=${q}`), `${path}?q=${q}`);
    for (const query of ['q=a&q=b', 'q=a&%71=b', `q=${'x'.repeat(101)}`, 'q=%0a', 'q=%5c', 'q=%ZZ', 'q=a&next=//evil.invalid', 'q=a&category=guide']) assert.equal(validateAuthDestination(`${path}?${query}`), null);
  }
  for (const path of ['/companies/not-a-uuid', `/companies/${id}/extra`, `/companies/%2f${id}`, `/companies/../companies/${id}`, '//evil.invalid/companies/suggest', '/support/' + id]) assert.equal(validateAuthDestination(`${path}?q=Developer`), null);
});

test('reused contribution and suggestion forms retain explicit submission, success and uncertain states', async () => {
  const originalFormData = globalThis.FormData;
  globalThis.FormData = class extends Map { constructor() { super(Object.entries({ body: 'Synthetic story', language: 'en', period: '2026', name: 'Synthetic company', location: 'Synthetic city', websiteUrl: '' })); } };
  try {
    for (const kind of ['contribution', 'suggestion']) for (const fail of [false, true]) {
      const slots = []; let cursor = 0, writes = 0;
      class ApiError extends Error { code = 'UNAVAILABLE'; }
      const clientPath = kind === 'contribution' ? '@/lib/features/contributions/client' : '@/lib/features/suggestions/client';
      const mutate = async () => { writes++; if (fail) throw new ApiError(); };
      const file = kind === 'contribution' ? 'components/contributions/contribution-form.tsx' : 'components/suggestions/suggestion-form.tsx';
      const loaded = loadTsx(file, {
        react: { ...React, useState: initial => { const index = cursor++; if (!(index in slots)) slots[index] = initial; return [slots[index], value => { slots[index] = value; }]; } },
        'next-intl': { useTranslations: () => Object.assign(key => key, { has: () => true }) },
        'next/link': stubs['next/link'], 'next/image': props => React.createElement('img', props),
        '@/components/student-screens/company-screens.css': {},
        '@/components/remaining-screens/screen': { ScreenPanel: ({ children }) => React.createElement('section', {}, children) },
        '@/lib/features/support/client': { SupportApiError: ApiError },
        [clientPath]: { submitContribution: mutate, sendSuggestion: mutate, ContributionApiError: ApiError },
      });
      const render = () => { cursor = 0; return kind === 'contribution' ? loaded.ContributionForm({ companyId: id }) : loaded.SuggestionForm(); };
      function find(element) { if (!element || typeof element !== 'object') return null; if (element.type === 'form') return element; return React.Children.toArray(element.props?.children).map(find).find(Boolean); }
      assert.equal(writes, 0);
      await find(render()).props.onSubmit({ preventDefault() {}, currentTarget: {} });
      const result = renderToStaticMarkup(render());
      assert.equal(writes, 1);
      assert.ok(result.includes('role="status"'));
      assert.ok(result.includes(fail ? 'UNAVAILABLE' : 'submitted'));
      if (!fail) assert.ok(!result.includes('<form'));
    }
  } finally { globalThis.FormData = originalFormData; }
});

test('profile empty experiences and localized loading offer clear states without fabricated content', async () => {
  const { CompanyProfile } = loadTsx('components/companies/company-profile.tsx', { ...stubs,
    '@/lib/features/companies/service.server': { getCompany: async () => ({ company, experiences: [], experienceTotal: 0 }) },
  });
  const result = await html(await CompanyProfile({ id, searchParams: Promise.resolve({}) }));
  assert.ok(result.includes('companies.emptyExperiences'));
  assert.ok(result.includes(`/companies/${id}/contribute`));
  assert.ok(!result.includes('class="post-avatar"'));
  const { CompanyLoading } = loadTsx('components/companies/company-loading.tsx', stubs);
  assert.match(await html(await CompanyLoading()), /role="status" aria-busy="true"/);
});
