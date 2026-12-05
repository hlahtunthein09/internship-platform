// Read-only server-output coverage after UI localization; no repeated mutations.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServerClient } from "@supabase/ssr";

const base = process.env.VS03_BASE_URL ?? "http://127.0.0.1:3000";
let stage = "locale key coverage";
try {
  const dictionaries = Object.fromEntries(["en", "my", "th"].map(locale =>
    [locale, JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).contributions]));
  const keys = value => Object.entries(value).flatMap(([key, child]) => typeof child === "string" ? [key] : keys(child).map(name => `${key}.${name}`)).sort();
  for (const locale of ["my", "th"]) assert.deepEqual(keys(dictionaries[locale]), keys(dictionaries.en));
  const sessions = {};
  for (const key of ["STUDENT_A", "ADMIN"]) {
    const jar = new Map();
    const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: values => values.forEach(({ name, value }) => jar.set(name, value)) } });
    const { data, error } = await client.auth.signInWithPassword({ email: process.env[`VS03_${key}_EMAIL`], password: process.env[`VS03_${key}_PASSWORD`] });
    assert.ifError(error); sessions[key] = { jar, id: data.user.id };
  }
  const { data: companies } = await (await fetch(`${base}/api/companies`)).json();
  const company = companies.items.find(row => row.name === "Practice Lotus Software");
  assert.ok(company);
  for (const locale of ["en", "my", "th"]) {
    stage = `${locale} localized contribution/status/moderation server output`;
    const t = dictionaries[locale];
    for (const [path, actor, expected] of [[`/companies/${company.id}/contribute`, "STUDENT_A", [t.submit, t.anonymous, t.notice]],
      ["/my/experiences", "STUDENT_A", [t.myTitle, t.ownLimit]], ["/admin/experiences", "ADMIN", [t.adminTitle, t.reviewNotice]]]) {
      const cookie = [...sessions[actor].jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; ") + `; NEXT_LOCALE=${locale}`;
      const response = await fetch(base + path, { headers: { cookie }, signal: AbortSignal.timeout(20000) });
      assert.equal(response.status, 200);
      const html = await response.text();
      for (const value of expected) assert.ok(html.includes(value), "localized content missing");
      for (const session of Object.values(sessions)) assert.ok(!html.includes(session.id), "private identity leaked");
      assert.ok(!html.includes("MISSING_MESSAGE"));
    }
    console.log(`PASS: ${stage}`);
  }
} catch {
  console.error(`FAIL: ${stage}; private response and credentials omitted.`);
  process.exitCode = 1;
}
