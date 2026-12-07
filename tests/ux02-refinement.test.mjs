import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadTsx } from './helpers/render-tsx.mjs';
import React from 'react';

test('the composer wires selection-only focus and measures the actual sticky header', () => {
  const savedDocument = globalThis.document, savedWindow = globalThis.window;
  const editor = { style: {} }, heading = {}, calls = [], effects = [];
  let refIndex = 0;
  try {
    globalThis.document = { querySelector: () => ({ getBoundingClientRect: () => ({ bottom: 96 }) }) };
    globalThis.window = { innerHeight: 800 };
    const { CommunityComposer } = loadTsx('components/community/composer.tsx', {
      react: { ...React, useRef: () => ({ current: refIndex++ === 0 ? editor : heading }), useState: value => [value, () => {}], useCallback: fn => fn, useEffect: (fn, deps) => effects.push([fn, deps]) },
      'next/link': () => null,
      'next-intl': { useTranslations: () => key => key },
      'next/navigation': { useSearchParams: () => new URLSearchParams('type=tip&compose=question') },
      './use-draft-session': { useDraftSession: () => ({ phase: 'ready', revision: 0 }) },
      '@/lib/features/community/composer-focus': { revealComposer: (...args) => calls.push(args) },
      '@/components/support/post-form': { PostForm: () => null },
      '@/components/contributions/contribution-form': { ContributionForm: () => null },
      '@/components/opportunities/opportunity-form': { OpportunityForm: () => null },
      '@/components/preparation/tip-form': { TipForm: () => null },
      '@/components/login-form': { LoginForm: () => null },
    });
    CommunityComposer({ signedIn: true, companies: [], companiesUnavailable: false });
    assert.deepEqual(effects[0][1], ['question']);
    effects[0][0]();
    assert.deepEqual(calls, [[editor, heading, 96, 800]]);
    assert.equal(editor.style.scrollMarginTop, '112px');
  } finally { globalThis.document = savedDocument; globalThis.window = savedWindow; }
});

test('opening an offscreen composer reveals it below the sticky header and focuses without a second scroll', () => {
  const { revealComposer } = loadTsx('lib/features/community/composer-focus.ts');
  for (const top of [-620, 900]) {
    const events = [];
    revealComposer({ getBoundingClientRect: () => ({ top }), scrollIntoView: options => events.push(['scroll', options]) }, { focus: options => events.push(['focus', options]) }, 64, 800);
    assert.deepEqual(events, [['scroll', { block: 'start', behavior: 'auto' }], ['focus', { preventScroll: true }]]);
  }
});
test('an already-visible composer takes focus without moving the feed unnecessarily', () => {
  const { revealComposer } = loadTsx('lib/features/community/composer-focus.ts');
  const events = [];
  revealComposer({ getBoundingClientRect: () => ({ top: 160 }), scrollIntoView: () => events.push('scroll') }, { focus: options => events.push(options) }, 64, 800);
  assert.deepEqual(events, [{ preventScroll: true }]);
});

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
test('actual palette keeps readable body, secondary, brand and control states', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  const token = name => { const value = css.match(new RegExp(`--${name}:\\s*(#[a-f0-9]{6})`, 'i'))?.[1]; assert.ok(value, name); return value; };
  const contrast = (a, b) => { const values = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x); return (values[0] + .05) / (values[1] + .05); };
  for (const [text, surface] of [['foreground', 'background'], ['foreground', 'card'], ['muted-foreground', 'card'], ['muted-foreground', 'background'], ['primary', 'secondary'], ['primary', 'card'], ['primary-foreground', 'primary']]) {
    assert.ok(contrast(text, surface) >= 4.5, `${text} on ${surface}: ${contrast(text, surface).toFixed(2)}:1`);
  }
  assert.ok(contrast('input', 'card') >= 3, 'Input boundaries distinguish editable controls on white');
  assert.ok(contrast('input', 'background') >= 3, 'Input boundaries distinguish editable controls on page background');
});
