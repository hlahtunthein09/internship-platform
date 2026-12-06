// Focused correction/render smoke only. No OTPs, provider calls or application writes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { login } from "./helpers/synthetic-session.mjs";

const base = process.env.UI05_BASE_URL ?? "http://localhost:3000";
const visible = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
async function page(path, session, locale = "en") {
  const cookie = ["NEXT_LOCALE=" + locale, ...(session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`) : [])].join("; ");
  const response = await fetch(new URL(path, base), { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  return { response, html, text: visible(html) };
}
function rendered(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), "No streamed runtime failure");
  assert.ok(result.html.includes("<h1"));
}

for (const [next, type, code] of [["https://evil.invalid/", "email", "invalid_destination"], ["//evil.invalid/", "email", "invalid_destination"], ["/%2f%2fevil.invalid", "email", "invalid_destination"], ["/protected", "sms", "invalid_link"], ["/auth/update-password", "untrusted", "invalid_link"]]) {
  const query = new URLSearchParams({ token_hash: "synthetic-invalid-token", type, next });
  const response = await fetch(new URL("/auth/confirm?" + query, base), { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 307);
  const destination = new URL(response.headers.get("location"), base);
  assert.equal(destination.origin, base);
  assert.equal(destination.pathname + destination.search, "/auth/error?code=" + code);
}
const missing = await fetch(new URL("/auth/confirm", base), { redirect: "manual" });
assert.equal(new URL(missing.headers.get("location"), base).searchParams.get("code"), "invalid_link");
for (const locale of ["en", "my", "th"]) {
  const auth = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).auth;
  for (const [query, expected] of [["code=link_expired", "confirmationExpired"], ["error=UI05_RAW_PROVIDER_SENTINEL", "confirmationFailed"], ["code=UI05_RAW_PROVIDER_SENTINEL", "confirmationFailed"], ["code=link_expired&code=invalid_link", "confirmationFailed"]]) {
    let result = await page("/auth/error?" + query, undefined, locale);
    if (query.includes("UI05_RAW_PROVIDER_SENTINEL") || query.includes("&code=")) {
      const location = result.response.headers.get("location");
      assert.ok(result.response.status === 307 || result.html.includes("NEXT_REDIRECT"));
      if (location) { const canonical = new URL(location, base); assert.equal(canonical.pathname + canonical.search, "/auth/error?code=confirmation_failed"); }
      result = await page("/auth/error?code=confirmation_failed", undefined, locale);
    }
    rendered(result);
    assert.ok(result.text.includes(auth[expected]));
    assert.ok(!result.text.includes("UI05_RAW_PROVIDER_SENTINEL"));
  }
}
console.log("PASS: real HTTP confirmation rejection and safe localized error rendering; no verification/provider invocation");

for (const path of ["/", "/resources", "/opportunities", "/support", "/preparation", "/auth/login", "/auth/update-password"]) rendered(await page(path));
const publicListing = await page("/opportunities");
assert.match(publicListing.html, /href="\/opportunities\/[0-9a-f-]{36}"/);
assert.ok(publicListing.html.includes('class="report-control"'));
console.log("PASS: affected/public application rendering and public opportunity affordances");

const sessions = [];
try {
  const student = await login("STUDENT_A"); sessions.push(student);
  const admin = await login("ADMIN"); sessions.push(admin);
  for (const [path, session] of [["/my/opportunities", student], ["/admin/opportunities", admin]]) {
    const result = await page(path, session); rendered(result);
    assert.doesNotMatch(result.html, /href="\/(?:opportunities|companies)\/[0-9a-f-]{36}"/);
    assert.ok(!result.html.includes('class="report-control"'));
  }
  rendered(await page("/protected", student));
  console.log("PASS: real owner/admin managed-card rendering suppresses inappropriate public actions; account still renders");
} finally {
  await Promise.allSettled(sessions.map(session => session.client.auth.signOut({ scope: "local" })));
}
