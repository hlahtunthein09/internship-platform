import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTsx } from './helpers/render-tsx.mjs';
import React from 'react';

test('draft identity preserves the same account and resets before a different account can submit', () => {
  const { DraftIdentity } = loadTsx('lib/features/community/draft.ts');
  const draft = new DraftIdentity();
  assert.equal(draft.check(null), 'expired');
  assert.equal(draft.check('synthetic-a'), 'initial');
  assert.equal(draft.check('synthetic-a'), 'same');
  assert.equal(draft.check(null), 'expired');
  assert.equal(draft.check('synthetic-a'), 'same');
  assert.equal(draft.check('synthetic-b'), 'changed');
  assert.equal(draft.check('synthetic-b'), 'same');
  assert.equal(draft.check('synthetic-a'), 'changed');
});

test('actual draft hook blocks a changed-account write, clears the form and never auto-submits after login', async () => {
  const slots = []; let cursor = 0, current = 'synthetic-a', clears = 0;
  const hooks = { ...React,
    useRef: value => { const i = cursor++; return slots[i] ??= { current: value }; },
    useState: value => { const i = cursor++; if (!(i in slots)) slots[i] = value; return [slots[i], next => { slots[i] = typeof next === 'function' ? next(slots[i]) : next; }]; },
    useCallback: fn => fn, useEffect() {},
  };
  const { useDraftSession } = loadTsx('components/community/use-draft-session.ts', {
    react: hooks,
    '@/lib/supabase/client': { createClient: () => ({ auth: { getUser: async () => ({ data: { user: current ? { id: current } : null }, error: current ? null : { name: 'AuthSessionMissingError' } }) } }) },
  });
  const useHarness = () => { cursor = 0; return useDraftSession(true, () => clears++); };
  assert.equal(await useHarness().beforeSubmit(), true);
  assert.equal(useHarness().phase, 'ready');
  current = null;
  assert.equal(await useHarness().beforeSubmit(), false);
  assert.equal(useHarness().phase, 'expired');
  useHarness().restored('synthetic-a');
  assert.equal(useHarness().revision, 0, 'Same-account recovery retains editor key');
  current = 'synthetic-b';
  assert.equal(await useHarness().beforeSubmit(), false, 'Changed account cannot submit the old form values');
  assert.equal(useHarness().revision, 1, 'Changed account remounts a blank editor');
  assert.equal(useHarness().accountChanged, true);
  assert.equal(clears, 1);
  assert.equal(await useHarness().beforeSubmit(), true, 'A new explicit submission can proceed after reset');
});

test('auth subscription defers verification, resets switched accounts, rejects stale results and cleans up', async () => {
  const slots = []; let cursor = 0, actor = 'synthetic-a', effect, listener, calls = 0, unsubscribed = 0, networkFailure = false, deferred, resolveDeferred;
  const hooks = { ...React,
    useRef: value => { const i = cursor++; return slots[i] ??= { current: value }; },
    useState: value => { const i = cursor++; if (!(i in slots)) slots[i] = value; return [slots[i], next => { slots[i] = typeof next === 'function' ? next(slots[i]) : next; }]; },
    useCallback: fn => fn, useEffect: fn => { effect = fn; },
  };
  const { useDraftSession } = loadTsx('components/community/use-draft-session.ts', {
    react: hooks,
    '@/lib/supabase/client': { createClient: () => ({ auth: {
      getUser: async () => { calls++; if (deferred) return deferred; if (networkFailure) throw Error('Network unavailable'); return { data: { user: { id: actor } }, error: null }; },
      onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe: () => unsubscribed++ } } }; },
    } }) },
  });
  const clear = () => {};
  const useHarness = () => { cursor = 0; return useDraftSession(true, clear); };
  const tick = () => new Promise(resolve => setTimeout(resolve, 10));
  useHarness();
  const cleanup = effect();
  await tick();
  assert.equal(useHarness().phase, 'ready');
  actor = 'synthetic-b';
  const beforeEvent = calls;
  listener('SIGNED_IN');
  assert.equal(calls, beforeEvent, 'No Auth call while SDK event lock is held');
  await tick();
  assert.equal(useHarness().revision, 1);
  assert.equal(useHarness().accountChanged, true);
  networkFailure = true;
  assert.equal(await useHarness().beforeSubmit(), false);
  assert.equal(useHarness().phase, 'unavailable', 'Network failure does not demand another login');
  networkFailure = false;
  deferred = new Promise(resolve => { resolveDeferred = resolve; });
  const pending = useHarness().beforeSubmit();
  useHarness().restored('synthetic-c');
  resolveDeferred({ data: { user: { id: 'synthetic-a' } }, error: null });
  assert.equal(await pending, false);
  assert.equal(useHarness().revision, 2, 'Stale request cannot restore an earlier identity');
  cleanup();
  assert.equal(unsubscribed, 1);
});
