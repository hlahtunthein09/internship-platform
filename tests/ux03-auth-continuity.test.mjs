import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { loadTsx } from './helpers/render-tsx.mjs';

const id = '992e41a7-6466-440d-90cd-528981e0f799';
const detail = `/opportunities/${id}`;
const destination = `${detail}?q=Developer`;
const { validateAuthDestination, confirmAuthentication } = loadTsx('lib/features/auth/confirmation.ts');
const { authDestination, authHref } = loadTsx('lib/features/auth/navigation.ts');
const invalid = [
  `${detail}?q=a&q=b`, `${detail}?q=a&%71=b`, `${detail}?q=${'x'.repeat(101)}`,
  `${detail}?q=${encodeURIComponent('ก'.repeat(101))}`, `${detail}?q=%ZZ`, `${detail}?q=%0d%0a`, `${detail}?q=%5c`,
  `${detail}?next=//evil.invalid`, `${detail}?q=a&category=guide`, `${detail}?q=a&redirect=https://evil.invalid`,
  '/opportunities/not-a-uuid?q=Developer', `/opportunities/${id}/extra?q=Developer`,
  `/opportunities/${id}/?q=Developer`, `/companies/${id}?q=Developer&category=guide`,
  `/opportunities/%2f${id}?q=Developer`, `/opportunities/../opportunities/${id}?q=Developer`,
  `//evil.invalid${detail}?q=Developer`, `https://evil.invalid${detail}?q=Developer`,
  `${detail}?q=a#%0a`, `${detail}?q=a\n`,
];

test('canonical opportunity details allow only bounded q and preserve contextual login encoding', () => {
  for (const value of [destination, `${detail}?q=`, `${detail}?q=${'x'.repeat(100)}`, `${detail}?q=${encodeURIComponent('ก'.repeat(100))}`, `${detail}?q=Developer%20%26%20Design#source`, `${detail.toUpperCase().replace('/OPPORTUNITIES/', '/opportunities/')}?q=Developer`]) {
    assert.equal(validateAuthDestination(value), value);
    assert.equal(authDestination(value), value);
    const login = authHref('/auth/login', value);
    assert.equal(new URL(login, 'https://internal.invalid').searchParams.get('next'), value);
  }
});

test('detail query allowance retains duplicate, length, path and redirect defenses', () => {
  for (const value of invalid) {
    assert.equal(validateAuthDestination(value), null, 'Malformed or unregistered destination rejected');
    assert.equal(authDestination(value), '/');
  }
  assert.equal(validateAuthDestination([destination, '/']), null);
  // An encoded external URL remains inert search text, never a redirect target.
  const inert = `${detail}?q=${encodeURIComponent('https://evil.invalid')}`;
  assert.equal(validateAuthDestination(inert), inert);
});

test('confirmation retains the detail search and rejects malformed next before consuming a token', async () => {
  let calls = 0;
  const verify = async () => { calls++; return { error: null }; };
  assert.equal(await confirmAuthentication(new URLSearchParams({ token_hash: 'synthetic', type: 'email', next: destination }), verify), destination);
  assert.equal(calls, 1);
  for (const next of invalid) {
    assert.equal(await confirmAuthentication(new URLSearchParams({ token_hash: 'synthetic', type: 'email', next }), verify), '/auth/error?code=invalid_destination');
  }
  assert.equal(calls, 1);
});

test('real password login returns to opportunity detail search without falling back to home', async () => {
  const events = [];
  const { LoginForm } = loadTsx('components/login-form.tsx', {
    react: { ...React, useState: initial => [initial, () => {}] },
    'next-intl': { useTranslations: () => key => key },
    'next/navigation': { useRouter: () => ({ push: path => events.push(['push', path]), refresh: () => events.push(['refresh']) }) },
    '@/lib/supabase/client': { createClient: () => ({ auth: { signInWithPassword: async () => { events.push(['login']); return { error: null }; } } }) },
  });
  function find(element) {
    if (!element || typeof element !== 'object') return null;
    if (element.type === 'form') return element;
    return React.Children.toArray(element.props?.children).map(find).find(Boolean);
  }
  await find(LoginForm({ next: destination })).props.onSubmit({ preventDefault() {} });
  assert.deepEqual(events, [['login'], ['push', destination], ['refresh']]);
});
