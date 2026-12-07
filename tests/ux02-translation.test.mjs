import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsx } from './helpers/render-tsx.mjs';

// Exercise the actual component handlers with persistent hook slots; no browser,
// fake provider response in production, or live translation call.
function harness({ locale = 'en', originalLanguage = 'en', fail = false } = {}) {
  const slots = []; let cursor = 0, calls = 0;
  const { ExperienceTranslation } = loadTsx('components/companies/experience-translation.tsx', {
    react: { ...React, useState: initial => { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }]; } },
    'next-intl': { useLocale: () => locale, useTranslations: () => Object.assign(key => key, { has: () => true }) },
    '@/lib/features/translation/client': {
      TranslationApiError: class extends Error {},
      requestTranslation: async (id, target, version) => {
        calls++; assert.equal(id, 'synthetic-experience'); assert.equal(version, 4);
        if (fail) throw Error('PRIVATE_PROVIDER_ERROR');
        return { contentId: id, contentVersion: version, targetLanguage: target, text: 'Translated text', isOriginal: false };
      },
    },
  });
  function tree() { cursor = 0; return ExperienceTranslation({ compact: true, contentId: 'synthetic-experience', originalText: 'Original text', originalLanguage, originalVersion: 4 }); }
  function elements(element, type) {
    if (!element || typeof element !== 'object') return [];
    return [...(element.type === type ? [element] : []), ...React.Children.toArray(element.props?.children).flatMap(child => elements(child, type))];
  }
  return { tree, calls: () => calls, select: target => elements(tree(), 'select')[0].props.onChange({ target: { value: target } }),
    async click(label) { const node = elements(tree(), 'button').find(button => button.props.children === label); assert.ok(node, `Missing ${label} action`); await node.props.onClick(); },
    html: () => renderToStaticMarkup(tree()), selection: () => elements(tree(), 'select')[0].props.value };
}
test('compact translation defaults to UI language and skips a same-language request', async () => {
  const view = harness({ locale: 'th', originalLanguage: 'th' });
  assert.equal(view.selection(), 'th');
  await view.click('seeTranslation');
  assert.equal(view.calls(), 0);
  assert.ok(view.html().includes('Original text'));
  assert.ok(view.html().includes('sameLanguage'));
});
test('compact translation uses source version, labels translation, and toggles original without another request', async () => {
  const view = harness({ locale: 'my' });
  await view.click('seeTranslation');
  assert.equal(view.calls(), 1);
  assert.ok(view.html().includes('Translated text'));
  assert.ok(view.html().includes('label'));
  await view.click('showOriginal');
  assert.ok(view.html().includes('Original text'));
  await view.click('seeTranslation');
  assert.equal(view.calls(), 1);
  view.select('th');
  assert.ok(view.html().includes('Original text'));
  await view.click('seeTranslation');
  assert.equal(view.calls(), 2);
});
test('compact translation failure retains original and a safe message', async () => {
  const view = harness({ locale: 'my', fail: true });
  await view.click('seeTranslation');
  assert.ok(view.html().includes('Original text'));
  assert.ok(view.html().includes('errors.UNAVAILABLE'));
  assert.ok(!view.html().includes('PRIVATE_PROVIDER_ERROR'));
});
