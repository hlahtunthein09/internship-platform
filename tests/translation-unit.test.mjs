// Deterministic fake ports/fetch only; never contacts Google or writes fake cache.
import { test } from "node:test";
import assert from "node:assert/strict";
import { translatePublic } from "../lib/features/translation/engine.ts";
import { googleTranslate } from "../lib/features/translation/google.ts";
import { TranslationError } from "../lib/features/translation/contracts.ts";
import { requestTranslation, TranslationApiError } from "../lib/features/translation/client.ts";

const id = "00000000-0000-4000-8000-000000000001";
const input = { contentType: "experience", contentId: id, targetLanguage: "th" };
function fixture(overrides = {}) {
  const source = { id, body: "Synthetic public text", language: "en", version: 1 };
  const calls = { provider: 0, save: 0, budgets: [] };
  const store = { reserve: async (kind, amount) => { calls.budgets.push([kind, amount]); return true; },
    source: async () => source, cached: async () => null,
    save: async (_source, _target, text) => { calls.save++; return text; }, ...overrides };
  const provider = { configured: () => true, translate: async () => { calls.provider++; return "MOCK ONLY"; } };
  return { source, calls, store, provider };
}
const hasCode = code => error => error instanceof TranslationError && error.code === code;
test("browser adapter rejects a translation paired with a stale displayed original", async context => {
  context.mock.method(globalThis, "fetch", async () => Response.json({ data: { contentVersion: 2, text: "MOCK ONLY" } }));
  await assert.rejects(requestTranslation(id, "th", 1), error => error instanceof TranslationApiError && error.code === "CONFLICT");
  assert.equal((await requestTranslation(id, "th", 2)).contentVersion, 2);
});
test("strict ID-only contract rejects arbitrary text, unsupported target and malformed ID before quota", async () => {
  const f = fixture();
  for (const bad of [{ ...input, text: "private" }, { ...input, targetLanguage: "anything" }, { ...input, contentId: "bad" }]) {
    await assert.rejects(translatePublic(bad, f.store, f.provider), hasCode("INVALID_INPUT"));
  }
  assert.equal(f.calls.budgets.length, 0);
});
test("invisible source never reaches provider or cache", async () => {
  const f = fixture({ source: async () => null, cached: async () => { assert.fail("private cache lookup"); } });
  await assert.rejects(translatePublic(input, f.store, f.provider), hasCode("NOT_FOUND"));
  assert.equal(f.calls.provider, 0);
});
test("same known language returns original, with visibility recheck and no character budget/provider", async () => {
  const f = fixture(); f.provider.configured = () => false;
  const result = await translatePublic({ ...input, targetLanguage: "en" }, f.store, f.provider);
  assert.equal(result.text, f.source.body); assert.equal(result.isOriginal, true); assert.equal(result.provider, null);
  assert.deepEqual(f.calls.budgets, [["request", 1]]);
});
test("cache hit skips provider and character reservation and rechecks version", async () => {
  const f = fixture({ cached: async source => { assert.equal(source.version, 1); return "MOCK CACHE ONLY"; } });
  const result = await translatePublic(input, f.store, f.provider);
  assert.equal(result.fromCache, true); assert.equal(f.calls.provider, 0);
  assert.deepEqual(f.calls.budgets, [["request", 1]]);
  let reads = 0;
  f.store.source = async () => ({ ...f.source, version: ++reads });
  await assert.rejects(translatePublic(input, f.store, f.provider), hasCode("CONFLICT"));
});
test("unconfigured provider fails honestly without paid quota or cache write", async () => {
  const f = fixture(); f.provider.configured = () => false;
  await assert.rejects(translatePublic(input, f.store, f.provider), hasCode("PROVIDER_UNAVAILABLE"));
  assert.equal(f.calls.save, 0); assert.equal(f.calls.provider, 0); assert.equal(f.calls.budgets.length, 1);
});
test("request and daily character quota exhaustion fail closed", async () => {
  for (const denied of ["request", "characters"]) {
    const f = fixture({ reserve: async kind => kind !== denied });
    await assert.rejects(translatePublic(input, f.store, f.provider), hasCode("QUOTA_EXCEEDED"));
    assert.equal(f.calls.provider, 0);
  }
});
test("fresh result is stored then rechecked, with safe DTO and code-point cost", async () => {
  const f = fixture(); f.source.body = "😀";
  const result = await translatePublic(input, f.store, f.provider);
  assert.equal(f.calls.provider, 1); assert.equal(f.calls.save, 1);
  assert.deepEqual(f.calls.budgets, [["request", 1], ["characters", 1]]);
  assert.deepEqual(Object.keys(result).sort(), ["contentId", "contentVersion", "originalLanguage", "targetLanguage", "text", "isOriginal", "fromCache", "provider"].sort());
});
test("hidden/changed source after provider call never stores or returns translated text", async () => {
  for (const mode of ["hidden", "changed"]) {
    const f = fixture();
    f.provider.translate = async () => { f.store.source = async () => mode === "hidden" ? null : { ...f.source, version: 2 }; return "MOCK ONLY"; };
    await assert.rejects(translatePublic(input, f.store, f.provider), hasCode(mode === "hidden" ? "NOT_FOUND" : "CONFLICT"));
    assert.equal(f.calls.save, 0);
  }
});
test("hide after cache save and cache write failure are not successes", async () => {
  const f = fixture(); f.store.save = async () => { f.store.source = async () => null; return "MOCK ONLY"; };
  await assert.rejects(translatePublic(input, f.store, f.provider), hasCode("NOT_FOUND"));
  const failed = fixture({ save: async () => { throw new TranslationError("CACHE_FAILED"); } });
  await assert.rejects(translatePublic(input, failed.store, failed.provider), hasCode("CACHE_FAILED"));
});
test("Google request has text format, bounded timeout, header key and no IDs/metadata", async () => {
  const f = fixture();
  const text = await googleTranslate(f.source, "my", "TEST_KEY_NOT_REAL", async (url, options) => {
    assert.ok(!url.includes("TEST_KEY")); assert.equal(options.headers["X-Goog-Api-Key"], "TEST_KEY_NOT_REAL");
    assert.ok(options.signal); assert.equal(options.redirect, "error");
    const body = JSON.parse(options.body);
    assert.deepEqual(Object.keys(body).sort(), ["q", "target", "format", "model", "source"].sort());
    assert.equal(body.format, "text"); assert.equal(body.source, "en"); assert.ok(!options.body.includes(id));
    return Response.json({ data: { translations: [{ translatedText: "MOCK ONLY" }] } });
  });
  assert.equal(text, "MOCK ONLY");
});
test("unknown source is auto-detected; provider quota/failure/timeout/malformed output are honest errors", async () => {
  const f = fixture();
  await googleTranslate({ ...f.source, language: "unknown" }, "th", "TEST_KEY", async (_url, options) => {
    assert.ok(!Object.hasOwn(JSON.parse(options.body), "source"));
    return Response.json({ data: { translations: [{ translatedText: "MOCK ONLY" }] } });
  });
  for (const [fetcher, code] of [[async () => new Response(null, { status: 429 }), "QUOTA_EXCEEDED"],
    [async () => new Response(null, { status: 403 }), "PROVIDER_FAILED"],
    [async () => { throw new DOMException("timeout", "TimeoutError"); }, "PROVIDER_FAILED"],
    [async () => Response.json({ data: { translations: [] } }), "PROVIDER_FAILED"],
    [async () => new Response("not json"), "PROVIDER_FAILED"],
    [async () => new Response(" ".repeat(64001)), "PROVIDER_FAILED"]]) {
    await assert.rejects(googleTranslate(f.source, "th", "TEST_KEY", fetcher), hasCode(code));
  }
});
