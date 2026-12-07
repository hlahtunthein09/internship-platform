import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';
const id = '992e41a7-6466-440d-90cd-528981e0f799', replyId = '992e41a7-6466-440d-90cd-528981e0f798';
const post = { id, title: 'Synthetic question', body: '<script>Practice text</script>', originalLanguage: 'en', isAnonymous: true, authorName: 'PRIVATE_NAME' };
const translate = namespace => Object.assign((key, values) => `${namespace}.${key}${values ? JSON.stringify(values) : ''}`, { has: () => true });
const stubs = {
  '@/components/translation/public-translation': { PublicTranslation: ({children}) => children, TranslatedText: ({original}) => original, TranslationControls: () => null, useTranslatedValue: (_field, original) => ({text:original}) },

  '@/lib/features/support/service.server': {},
  '@/lib/features/contributions/service.server': {},
  'next/link': ({ children, scroll, ...props }) => { void scroll; return React.createElement('a', props, children); },
  'next-intl/server': { getTranslations: async namespace => translate(namespace) },
  'next-intl': { useTranslations: namespace => translate(namespace) },
  'next/navigation': { notFound: () => { throw Error('NOT_FOUND'); }, redirect: destination => { throw Object.assign(Error('REDIRECT'), { destination }); } },
  './support-editor': { SupportEditor: ({ signedIn, destination }) => React.createElement('div', { 'data-editor': signedIn ? 'member' : 'guest', 'data-destination': destination }) },
  './support-report': { SupportReport: ({ signedIn, discussionId, targetType, targetId }) => React.createElement('div', { 'data-report': `${discussionId}:${targetType}:${targetId}`, 'data-member': signedIn }) },
  './support-action': { SupportAction: ({ id, children }) => React.createElement('div', { id }, children) },
};
async function resolve(tree) {
  if (!tree || typeof tree !== 'object') return tree;
  if (Array.isArray(tree)) return (await Promise.all(tree.map(resolve))).map((child, index) => React.isValidElement(child) ? React.cloneElement(child, { key: child.key ?? index }) : child);
  if (typeof tree.type === 'function') return resolve(await tree.type(tree.props));
  return React.cloneElement(tree, {}, await resolve(tree.props?.children));
}
const html = async tree => renderToStaticMarkup(await resolve(tree));
class ContributionError extends Error { constructor(code) { super(code); this.code = code; } }
const auth = guest => ({ ContributionError, requireActor: async () => { if (guest) throw new ContributionError('UNAUTHENTICATED'); return 'synthetic-actor'; } });

test('public support feed uses safe shared headers, question composer and only supported actions', async () => {
  const { SupportFeed } = loadTsx('components/support/support-pages.tsx', { ...stubs,
    '@/lib/features/support/service.server': { listDiscussions: async () => [post] },
    '@/lib/features/contributions/service.server': auth(true),
  });
  const result = await html(await SupportFeed());
  assert.ok(result.includes('class="post-header"') && result.includes('class="post-avatar"'));
  assert.ok(result.includes('support.anonymous') && !result.includes('PRIVATE_NAME'));
  assert.ok(result.includes('&lt;script&gt;Practice text&lt;/script&gt;'));
  assert.ok(result.includes('/support/ask') && result.includes('/support/resources'));
  assert.ok(result.includes(`/support/${id}#reply`));
  assert.ok(!/translation-compact|followers|likes|ScreenPanel/.test(result));
});

test('thread shows original question once, flat published replies and an account-aware reply editor', async () => {
  for (const guest of [true, false]) {
    const { SupportThread } = loadTsx('components/support/support-pages.tsx', { ...stubs,
      '@/lib/features/support/service.server': { discussionDetail: async () => ({ discussion: post, replies: [{ ...post, id: replyId, title: undefined, isAnonymous: false, authorName: 'Synthetic senior' }] }) },
      '@/lib/features/contributions/service.server': auth(guest),
    });
    const result = await html(await SupportThread({ params: Promise.resolve({ id }) }));
    assert.equal((result.match(/Synthetic question/g) ?? []).length, 1);
    assert.ok(result.includes('Synthetic senior') && !result.includes('PRIVATE_NAME'));
    assert.ok(result.includes(`data-report="${id}:reply:${replyId}"`));
    assert.ok(result.includes(`data-editor="${guest ? 'guest' : 'member'}"`));
    assert.ok(result.includes(`data-destination="/support/${id}#reply"`));
  }
});

test('feed/thread distinguish empty, unavailable and hidden/malformed states without raw errors', async () => {
  for (const unavailable of [false, true]) {
    const { SupportFeed, SupportThread } = loadTsx('components/support/support-pages.tsx', { ...stubs,
      '@/lib/features/support/service.server': { listDiscussions: async () => { if (unavailable) throw Error('PRIVATE'); return []; }, discussionDetail: async () => { throw new ContributionError(unavailable ? 'UNAVAILABLE' : 'NOT_FOUND'); } },
      '@/lib/features/contributions/service.server': auth(true),
    });
    const result = await html(await SupportFeed());
    assert.ok(result.includes(unavailable ? 'support.errors.UNAVAILABLE' : 'support.empty'));
    assert.ok(!result.includes('PRIVATE'));
    await assert.rejects(SupportThread({ params: Promise.resolve({ id: 'bad' }) }), /NOT_FOUND/);
    if (!unavailable) await assert.rejects(SupportThread({ params: Promise.resolve({ id }) }), /NOT_FOUND/);
    else assert.ok((await html(await SupportThread({ params: Promise.resolve({ id }) }))).includes('support.errors.UNAVAILABLE'));
  }
});

test('ask gates only the contribution route and preserves the existing safe login destination', async () => {
  const { SupportAsk } = loadTsx('components/support/support-pages.tsx', { ...stubs, '@/lib/features/contributions/service.server': auth(true) });
  await assert.rejects(SupportAsk(), error => error.destination === '/auth/login?next=%2Fsupport%2Fask');
});

test('resource-type links retain q, search retains kind and filtering stays server-side', async () => {
  let received;
  const { SupportResources } = loadTsx('components/support/support-resources-page.tsx', { ...stubs,
    '@/lib/features/support-resources/service.server': { listSupportResources: async filters => { received = filters; return { items: [{ id, title: 'Synthetic guideline', description: 'Practice only', sourceUrl: 'https://example.invalid', kind: 'guideline', checkedDate: null }], total: 63 }; } },
  });
  const result = await html(await SupportResources({ searchParams: Promise.resolve({ q: 'A&B', kind: 'guideline' }) }));
  assert.deepEqual(received, { q: 'A&B', kind: 'guideline' });
  assert.ok(result.includes('/support/resources?q=A%26B&amp;kind=contact'));
  assert.ok(result.includes('type="hidden" name="kind" value="guideline"'));
  assert.ok(result.includes('&quot;shown&quot;:1,&quot;total&quot;:63'));
  assert.ok(!result.includes('<select'));
});

test('reply/report auth fragments are allowed by existing strict rules without adding query permissions', () => {
  const { authHref } = loadTsx('lib/features/auth/navigation.ts');
  const { validateAuthDestination } = loadTsx('lib/features/auth/confirmation.ts');
  for (const action of ['reply', `report-discussion-${id}`, `report-reply-${replyId}`]) {
    const destination = `/support/${id}#${action}`;
    assert.equal(new URL(authHref('/auth/login', destination), 'https://internal.invalid').searchParams.get('next'), destination);
  }
  for (const destination of [`/support/${id}?action=reply`, `/support/${id}?q=a`, `/support/not-a-uuid#reply`, `/support/${id}#%0a`, `//evil.invalid/support/${id}#reply`]) assert.equal(validateAuthDestination(destination), null);
});

test('returning to a report action opens and focuses it without submitting or changing location', () => {
  const savedWindow = globalThis.window, savedDocument = globalThis.document;
  const events = [], details = { open: false }, focus = { focus: options => events.push(['focus', options]) };
  const node = { style: {}, querySelector: selector => selector === 'details' ? details : focus, scrollIntoView: options => events.push(['scroll', options]) };
  let effect;
  try {
    globalThis.window = { location: { hash: `#report-discussion-${id}` }, addEventListener: name => events.push(['listen', name]), removeEventListener: name => events.push(['remove', name]) };
    globalThis.document = { querySelector: () => ({ getBoundingClientRect: () => ({ bottom: 96 }) }) };
    const { SupportAction } = loadTsx('components/support/support-action.tsx', { react: { ...React, useRef: () => ({ current: node }), useEffect: fn => { effect = fn; } } });
    SupportAction({ id: `report-discussion-${id}`, children: null });
    const cleanup = effect();
    assert.equal(details.open, true); assert.equal(node.style.scrollMarginTop, '112px');
    assert.deepEqual(events.slice(0, 2), [['scroll', { block: 'start', behavior: 'auto' }], ['focus', { preventScroll: true }]]);
    cleanup(); assert.deepEqual(events.at(-1), ['remove', 'hashchange']);
  } finally { globalThis.window = savedWindow; globalThis.document = savedDocument; }
});

test('report guards reject a stale draft before mutation and surface expired authentication without retries', async () => {
  const saved = globalThis.FormData;
  globalThis.FormData = class extends Map { constructor() { super([['reason', 'privacy'], ['details', 'Synthetic report']]); } };
  try {
    for (const allowed of [false, true]) {
      let writes = 0, expired = 0;
      class SupportApiError extends Error { code = 'UNAUTHENTICATED'; }
      const { ReportControl } = loadTsx('components/reports/report-control.tsx', {
        react: { ...React, useState: initial => [initial, () => {}] },
        'next-intl': { useTranslations: () => translate('support') }, 'next/link': stubs['next/link'],
        '@/lib/features/reports/client': { sendReport: async () => { writes++; throw new SupportApiError(); } },
        '@/lib/features/support/client': { SupportApiError },
      });
      function find(tree) { if (!tree || typeof tree !== 'object') return null; if (tree.type === 'form') return tree; return React.Children.toArray(tree.props?.children).map(find).find(Boolean); }
      const tree = ReportControl({ targetType: 'reply', targetId: replyId, beforeSubmit: async () => allowed, onUnauthenticated: () => expired++ });
      await find(tree).props.onSubmit({ preventDefault() {}, currentTarget: {} });
      assert.equal(writes, allowed ? 1 : 0); assert.equal(expired, allowed ? 1 : 0);
    }
  } finally { globalThis.FormData = saved; }
});

test('guest editors/reports offer safe login without editable forms; report identity checks start only on open', async () => {
  const loadedStubs = { 'next/link': stubs['next/link'], 'next-intl': stubs['next-intl'], './support-action': stubs['./support-action'] };
  const { SupportEditor } = loadTsx('components/support/support-editor.tsx', loadedStubs);
  const guest = await html(SupportEditor({ signedIn: false, destination: `/support/${id}#reply` }));
  assert.ok(guest.includes(`/auth/login?next=${encodeURIComponent(`/support/${id}#reply`)}`));
  assert.ok(!guest.includes('<form'));
  let active = false, checks = [], control;
  const { SupportReport } = loadTsx('components/support/support-report.tsx', { ...loadedStubs,
    react: { ...React, useState: () => [active, value => { active = value; }] },
    '@/components/community/use-draft-session': { useDraftSession: enabled => { checks.push(enabled); return { phase: 'ready', revision: 0 }; } },
    './support-session-status': { SupportSessionStatus: () => null, SupportAuthPrompt: () => React.createElement('a', { href: '/auth/login' }, 'Sign in') },
    '@/components/reports/report-control': { ReportControl: props => { control = props; return React.createElement('details'); } },
  });
  await html(SupportReport({ signedIn: true, discussionId: id, targetType: 'discussion', targetId: id }));
  assert.deepEqual(checks, [false]); control.onOpen();
  await html(SupportReport({ signedIn: true, discussionId: id, targetType: 'discussion', targetId: id }));
  assert.deepEqual(checks, [false, true]);
});

test('support resources keep invalid, empty, unavailable and localized loading states distinct', async () => {
  for (const mode of ['invalid', 'empty', 'unavailable']) {
    let calls = 0;
    const { SupportResources } = loadTsx('components/support/support-resources-page.tsx', { ...stubs,
      '@/lib/features/support-resources/service.server': { listSupportResources: async () => { calls++; if (mode === 'unavailable') throw Error('PRIVATE'); return { items: [], total: 0 }; } },
    });
    const result = await html(await SupportResources({ searchParams: Promise.resolve({ kind: mode === 'invalid' ? ['contact', 'all'] : 'all' }) }));
    assert.ok(result.includes(`supportResources.${mode}`)); assert.ok(!result.includes('PRIVATE'));
    if (mode === 'invalid') assert.equal(calls, 0);
  }
  const { SupportLoading } = loadTsx('components/support/support-loading.tsx', stubs);
  assert.match(await html(await SupportLoading()), /role="status" aria-busy="true"/);
});

test('support resource service forwards search and kind to the bounded server reader', async () => {
  let args;
  const { listSupportResources } = loadTsx('lib/features/support-resources/service.server.ts', {
    'server-only': {}, 'next/server': { connection: async () => {} },
    '@/lib/features/contributions/service.server': { ContributionError },
    '@/lib/features/discovery/service.server': { listResources: async (...received) => { args = received; return { items: [], total: 0 }; } },
  });
  await listSupportResources({ q: 'Practice', kind: 'contact' });
  assert.deepEqual(args, [{ q: 'Practice' }, { kind: 'contact' }]);
  await assert.rejects(listSupportResources({ kind: 'unsupported' }), /INVALID_INPUT/);
});

test('question/reply/report forms retain explicit submission, success and safe uncertain feedback', async () => {
  const original = globalThis.FormData;
  globalThis.FormData = class extends Map { constructor() { super(Object.entries({ title: 'Synthetic question', body: 'Synthetic contribution', language: 'en', reason: 'privacy', details: 'Synthetic report' })); } };
  try {
    for (const mode of ['question', 'reply', 'report']) for (const fail of [false, true]) {
      const slots = []; let cursor = 0, writes = 0;
      class SupportApiError extends Error { code = 'UNAVAILABLE'; }
      const mutate = async () => { writes++; if (fail) throw new SupportApiError(); return { id }; };
      const loaded = loadTsx(mode === 'report' ? 'components/reports/report-control.tsx' : 'components/support/post-form.tsx', {
        react: { ...React, useState: initial => { const index = cursor++; if (!(index in slots)) slots[index] = initial; return [slots[index], value => { slots[index] = value; }]; } },
        'next/link': stubs['next/link'], 'next-intl': stubs['next-intl'],
        'next/navigation': { useRouter: () => ({ push() {}, refresh() {} }) },
        '@/lib/features/support/client': { askQuestion: mutate, addReply: mutate, SupportApiError },
        '@/lib/features/reports/client': { sendReport: mutate },
      });
      const render = () => { cursor = 0; return mode === 'report' ? loaded.ReportControl({ targetType: 'discussion', targetId: id }) : loaded.PostForm({ ...(mode === 'reply' ? { discussionId: id } : {}) }); };
      function find(tree) { if (!tree || typeof tree !== 'object') return null; if (tree.type === 'form') return tree; return React.Children.toArray(tree.props?.children).map(find).find(Boolean); }
      const initial = render(); assert.equal(writes, 0);
      await find(initial).props.onSubmit({ preventDefault() {}, currentTarget: {} });
      const result = renderToStaticMarkup(render());
      assert.equal(writes, 1); assert.ok(result.includes('role="status"'));
      assert.ok(result.includes(fail ? 'support.errors.UNAVAILABLE' : mode === 'report' ? 'support.reportSent' : 'support.published'));
    }
  } finally { globalThis.FormData = original; }
});
