// Explicit real-provider check, ONLY after PO-authorized Google configuration.
// node --env-file=.env.local tests/translation-provider.mjs --real-provider [--restart-check]
// No arbitrary text, configuration changes, cache deletes or fake provider data.
import assert from "node:assert/strict";
import { practiceClient } from "../scripts/vs02-practice.mjs";

let stage = "real-provider prerequisites";
try {
  if (!process.argv.includes("--real-provider") || process.env.GOOGLE_TRANSLATION_ENABLED !== "true" || !process.env.GOOGLE_TRANSLATION_API_KEY) {
    console.log("NOT_RUN: explicit real-provider flag and authorized Google configuration required.");
    process.exitCode = 2;
  } else {
    const base = process.env.VS04_BASE_URL ?? "http://127.0.0.1:3000";
    const client = practiceClient();
    const { data: sources, error } = await client.from("experiences")
      .select("id,body,original_language,content_version,companies!inner(id)").eq("status", "approved")
      .eq("companies.is_published", true).in("original_language", ["en", "my", "th"]).like("body", "VS02_%");
    assert.ifError(error);
    const chars = async () => {
      const { data, error } = await client.from("translation_usage").select("used_units").eq("scope_key", "characters");
      assert.ifError(error); return data.reduce((sum, row) => sum + row.used_units, 0);
    };
    async function translate(source, target) {
      const response = await fetch(`${base}/api/translate`, { method: "POST", headers: { origin: base, "content-type": "application/json" },
        body: JSON.stringify({ contentType: "experience", contentId: source.id, targetLanguage: target }), signal: AbortSignal.timeout(20000) });
      assert.equal(response.status, 200); assert.ok(response.headers.get("cache-control")?.includes("no-store"));
      const { data } = await response.json();
      assert.equal(data.isOriginal, false); assert.equal(data.contentVersion, source.content_version);
      assert.equal(data.provider, "Google Cloud Translation Basic v2"); assert.ok(data.text.length > 0);
      assert.deepEqual(Object.keys(data).sort(), ["contentId", "contentVersion", "originalLanguage", "targetLanguage", "text", "isOriginal", "fromCache", "provider"].sort());
      return data;
    }
    const results = [];
    let misses = 0;
    for (const [language, target] of [["en", "my"], ["my", "th"], ["th", "en"]]) {
      stage = `real Google ${language} to ${target}, persistent cache and original integrity`;
      const source = sources.find(row => row.original_language === language); assert.ok(source);
      const first = await translate(source, target); if (!first.fromCache) misses++;
      const budget = await chars();
      const second = await translate(source, target);
      assert.equal(second.fromCache, true); assert.equal(second.text, first.text); assert.equal(await chars(), budget);
      const { data: cache, error } = await client.from("translations").select("translated_text").eq("content_id", source.id)
        .eq("content_version", source.content_version).eq("target_language", target).eq("provider_version", "google-basic-v2-nmt-v1").single();
      assert.ifError(error); assert.equal(cache.translated_text, first.text);
      const { data: original, error: sourceError } = await client.from("experiences").select("body,content_version").eq("id", source.id).single();
      assert.ifError(sourceError); assert.equal(original.body, source.body); assert.equal(original.content_version, source.content_version);
      results.push({ source, target, text: first.text }); console.log(`PASS: ${stage}`);
    }
    console.log(misses ? "PASS: real provider miss followed by durable hits observed." : "PARTIAL: only existing genuine cache hits observed; new provider call not established in this run.");
    if (process.argv.includes("--restart-check")) {
      stage = "waiting for application restart";
      console.log("READY_FOR_RESTART: restart the agent-owned application, then send resume on stdin.");
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("restart timeout")), 180000);
        process.stdin.once("data", () => { clearTimeout(timer); resolve(); });
      });
      stage = "real-provider cache survives application restart";
      const budget = await chars();
      for (const item of results) { const cached = await translate(item.source, item.target); assert.equal(cached.fromCache, true); assert.equal(cached.text, item.text); }
      assert.equal(await chars(), budget); console.log(`PASS: ${stage}`); process.stdin.pause();
    }
  }
} catch (error) {
  console.error(`FAIL: ${stage}; no source, translation, identity or credential logged.`);
  if (typeof error.actual === "number") console.error(JSON.stringify({ actual: error.actual, expected: error.expected }));
  process.exitCode = 1; process.stdin.pause();
}
