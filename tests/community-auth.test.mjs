import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { loadTsx } from './helpers/render-tsx.mjs';

function find(element, type) {
  if (!element || typeof element !== 'object') return null;
  if (element.type === type) return element;
  return React.Children.toArray(element.props?.children).map(child => find(child, type)).find(Boolean);
}
test('real login handler returns to safe intent, refreshes session and never writes community content', async () => {
  for (const [next, expected] of [[undefined, '/'], ['/?type=question&compose=question', '/?type=question&compose=question'], ['//evil.invalid', '/']]) {
    const events = [];
    const { LoginForm } = loadTsx('components/login-form.tsx', {
      react: { ...React, useState: initial => [initial, () => {}] },
      'next-intl': { useTranslations: () => key => key },
      'next/navigation': { useRouter: () => ({ push: path => events.push(['push', path]), refresh: () => events.push(['refresh']) }) },
      '@/lib/supabase/client': { createClient: () => ({ auth: { signInWithPassword: async () => { events.push(['login']); return { error: null }; } } }) },
    });
    const form = find(LoginForm({ next }), 'form');
    await form.props.onSubmit({ preventDefault() {} });
    assert.deepEqual(events, [['login'], ['push', expected], ['refresh']]);
  }
});

test('login page skips redundant authentication for a verified session and safely handles duplicate next', async () => {
  const { default: Page } = loadTsx('app/auth/login/page.tsx', {
    '@/lib/supabase/server': { createClient: async () => ({ auth: { getClaims: async () => ({ data: { claims: { sub: 'synthetic-user' } } }) } }) },
    'next/navigation': { redirect: destination => { throw Object.assign(Error('redirect'), { destination }); } },
    '@/components/login-form': { LoginForm: () => null },
  });
  // Page may suspend its request-specific content.
  async function resolve(params) {
    let element = await Page({ searchParams: Promise.resolve(params) });
    while (element?.type && typeof element.type !== 'string') {
      if (typeof element.type === 'function') element = await element.type(element.props);
      else element = element.props.children;
    }
  }
  for (const [params, expected] of [[{}, '/'], [{ next: '/?type=tip&compose=tip' }, '/?type=tip&compose=tip'], [{ next: ['/', '//evil.invalid'] }, '/']]) {
    await assert.rejects(resolve(params), error => error.destination === expected);
  }
});

test('signup keeps safe intent through PKCE callback and never auto-submits community content', async () => {
  const events = [];
  const previousWindow = globalThis.window;
  globalThis.window = { location: { origin: 'http://localhost:3000' } };
  try {
    const { SignUpForm } = loadTsx('components/sign-up-form.tsx', {
      react: { ...React, useState: initial => [initial, () => {}] },
      'next-intl': { useTranslations: () => key => key },
      'next/navigation': { useRouter: () => ({ push: path => events.push(['push', path]), refresh: () => events.push(['refresh']) }) },
      '@/lib/supabase/client': { createClient: () => ({ auth: { signUp: async input => { events.push(['signup', input.options.emailRedirectTo]); return { data: { session: null }, error: null }; } } }) },
    });
    await find(SignUpForm({ next: '/?type=tip&compose=tip' }), 'form').props.onSubmit({ preventDefault() {} });
    assert.deepEqual(events, [['signup', 'http://localhost:3000/auth/callback?next=%2F%3Ftype%3Dtip%26compose%3Dtip'], ['push', '/auth/sign-up-success?next=%2F%3Ftype%3Dtip%26compose%3Dtip'], ['refresh']]);
  } finally { globalThis.window = previousWindow; }
});

test('PKCE callback rejects unsafe/ambiguous redirects before exchanging a code', async () => {
  let exchanges = 0, clients = 0;
  const { GET } = loadTsx('app/auth/callback/route.ts', {
    '@/lib/supabase/server': { createClient: async () => { clients++; return { auth: { exchangeCodeForSession: async () => { exchanges++; return { error: null }; } } }; } },
    'next/navigation': { redirect: destination => { throw Object.assign(Error('redirect'), { destination }); } },
  });
  for (const query of ['code=synthetic&next=//evil.invalid', 'code=a&code=b', 'code=synthetic&next=/&next=/protected']) {
    await assert.rejects(GET({ url: `http://localhost:3000/auth/callback?${query}` }), error => error.destination.startsWith('/auth/error?code='));
  }
  assert.equal(clients, 0); assert.equal(exchanges, 0);
  await assert.rejects(GET({ url: 'http://localhost:3000/auth/callback?code=synthetic&next=%2F%3Ftype%3Dquestion%26compose%3Dquestion' }), error => error.destination === '/?type=question&compose=question');
  assert.equal(exchanges, 1);
});

test('existing question entry carries its destination through authentication', async () => {
  class ContributionError extends Error { code = 'UNAUTHENTICATED'; }
  const { default: Page } = loadTsx('app/support/ask/page.tsx', {
    '@/lib/features/support/service.server': {},
    '@/lib/features/contributions/service.server': { requireActor: async () => { throw new ContributionError(); }, ContributionError },
    'next-intl/server': { getTranslations: async () => key => key },
    'next/navigation': { redirect: destination => { throw Object.assign(Error('redirect'), { destination }); } },
    '@/components/support/page-shell': { SupportShell: () => null },
  });
  const child = Page().props.children;
  await assert.rejects(child.type(child.props), error => error.destination === '/auth/login?next=%2Fsupport%2Fask');
});

test('account logout participates in the keyboard menu and returns to the feed', async () => {
  const events = [];
  function MenuItem() { return null; }
  const { LogoutButton } = loadTsx('components/logout-button.tsx', {
    'next-intl': { useTranslations: () => key => key },
    'next/navigation': { useRouter: () => ({ push: path => events.push(['push', path]), refresh: () => events.push(['refresh']) }) },
    '@/components/ui/dropdown-menu': { DropdownMenuItem: MenuItem },
    '@/lib/supabase/client': { createClient: () => ({ auth: { signOut: async () => events.push(['logout']) } }) },
  });
  const item = LogoutButton({ menuItem: true });
  assert.equal(item.type, MenuItem);
  await item.props.onSelect();
  assert.deepEqual(events, [['logout'], ['push', '/'], ['refresh']]);
});

test('development request logging excludes authentication exchange URLs', () => {
  const config = loadTsx('next.config.ts', { 'next-intl/plugin': () => config => config }).default;
  const ignored = config.logging?.incomingRequests?.ignore ?? [];
  for (const url of ['/auth/callback?code=synthetic', '/auth/confirm?token_hash=synthetic&type=email']) {
    assert.ok(ignored.some(pattern => pattern.test(url)), 'Auth exchange parameters must not enter development request logs');
  }
  assert.ok(!ignored.some(pattern => pattern.test('/?type=question')));
});
