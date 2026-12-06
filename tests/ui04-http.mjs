// Focused read-only UI-04 verification; existing designated synthetic sessions only.
// No submission, moderation, report writes, provider calls or account provisioning.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { login } from "./helpers/synthetic-session.mjs";
import { practiceClient } from "../scripts/vs02-practice.mjs";

const base = process.env.UI04_BASE_URL ?? "http://localhost:3000";
const text = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
async function page(path, session, locale = "en") {
  const cookie = ["NEXT_LOCALE=" + locale, ...(session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`) : [])].join("; ");
  const response = await fetch(new URL(path, base), { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  return { response, html, text: text(html) };
}
function rendered(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), "No streamed runtime failure");
  assert.ok(!result.html.includes("https://www.figma.com/api/mcp/asset/"));
  assert.ok(result.html.includes("<h1"));
}
function denied(result) {
  assert.ok([301, 302, 303, 307, 308].includes(result.response.status) || result.html.includes("NEXT_REDIRECT"));
}
async function json(path, session) {
  const cookie = session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("; ") : "";
  const response = await fetch(new URL(path, base), { headers: { cookie }, signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200);
  return (await response.json()).data;
}
const personal = ["/my/experiences", "/my/opportunities", "/my/company-suggestions", "/my/preparation-tips", "/my/reports"];
const adminRoutes = ["/admin/experiences", "/admin/opportunities", "/admin/company-suggestions", "/admin/reports"];
const forms = ["/support/ask", "/preparation/contribute", "/opportunities/submit", "/companies/suggest"];

for (const locale of ["en", "my", "th"]) {
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
  for (const path of ["/support", "/preparation", "/support/resources", "/auth/login"]) {
    const result = await page(path, undefined, locale); rendered(result);
    assert.ok(result.html.includes(`lang="${locale}"`));
    if (path === "/preparation") {
      assert.ok(result.text.includes(messages.preparation.localNotice));
      assert.ok(result.html.includes("community-checklist"));
      assert.ok(result.html.includes('type="checkbox"'));
    }
  }
}
for (const path of ["/auth/sign-up", "/auth/forgot-password", "/auth/update-password", "/auth/sign-up-success", "/auth/error?error=UI04-safe-test"]) {
  const result = await page(path); rendered(result);
  assert.ok(result.html.includes("auth-screen"));
}
for (const path of ["/protected", ...personal, ...adminRoutes, ...forms]) denied(await page(path));
console.log("PASS: EN/MY/TH public support/preparation/contact/auth, all auth page composition, device-local checklist notice and guest route gates");

const discussions = (await json("/api/discussions")).items;
assert.ok(discussions.length, "Existing published synthetic discussion required");
const discussion = await page(`/support/${discussions[0].id}`); rendered(discussion);
assert.ok(discussion.html.includes('name="body"'));
assert.ok(discussion.html.includes("report-control"));
const preparation = await json("/api/preparation");
assert.ok(preparation.tips.length, "Existing published synthetic tip required");
const tip = await page(`/preparation/tips/${preparation.tips[0].id}`); rendered(tip);
assert.ok(tip.html.includes("report-control"));
const invalid = await page("/support/resources?kind=unsupported");
assert.ok(invalid.html.includes('role="alert"'));
const filtered = await page("/support/resources?kind=contact"); rendered(filtered);
assert.ok(filtered.html.includes('value="contact" selected=""'));
console.log("PASS: real discussion/reply and senior-tip rendering/report controls; contact filtering and validation");

const sessions = [];
try {
  const student = await login("STUDENT_A"); sessions.push(student);
  const other = await login("STUDENT_B"); sessions.push(other);
  const admin = await login("ADMIN"); sessions.push(admin);
  const own = await json("/api/me/experiences", student), otherOwn = await json("/api/me/experiences", other);
  for (const locale of ["en", "my", "th"]) {
    const account = await page("/protected", student, locale); rendered(account);
    assert.ok(account.html.includes("account-dashboard"));
    assert.ok(!/app_metadata|user_metadata|session_id/.test(account.html));
    assert.ok(!account.html.includes(student.id));
    assert.ok(!account.html.includes(other.id));
    assert.ok(!account.html.includes('href="/admin/experiences"'));
    for (const path of personal) assert.ok(account.html.includes(`href="${path}"`));
    for (const item of otherOwn.items.filter(item => !own.items.some(ownItem => ownItem.id === item.id))) assert.ok(!account.html.includes(item.id));
  }
  for (const path of personal) { const result = await page(path, student); rendered(result); assert.ok(result.html.includes("workflow-nav")); }
  for (const path of adminRoutes) {
    const rejected = await page(path, student);
    assert.ok(rejected.html.includes('role="alert"'));
    assert.ok(!rejected.html.includes('aria-label="Moderation navigation"'));
    const accepted = await page(path, admin); rendered(accepted);
    assert.ok(accepted.html.includes('aria-label="Moderation navigation"'));
    for (const href of adminRoutes) assert.ok(accepted.html.includes(`href="${href}"`));
  }
  const adminAccount = await page("/protected", admin); rendered(adminAccount);
  for (const href of adminRoutes) assert.ok(adminAccount.html.includes(`href="${href}"`));
  const expected = {
    "/support/ask": ["title", "body", "language"], "/preparation/contribute": ["body", "language"],
    "/opportunities/submit": ["title", "summary", "requirements", "sourceUrl", "sourceDate", "deadline", "lastCheckedAt", "companyId"],
    "/companies/suggest": ["name", "location", "websiteUrl"],
  };
  for (const path of forms) { const result = await page(path, student); rendered(result); for (const field of expected[path]) assert.ok(result.html.includes(`name="${field}"`)); }
  // Validate anonymous public content still excludes private author mappings in raw HTML/RSC.
  const db = practiceClient();
  const { data: anonymous, error } = await db.from("preparation_tips").select("author_id").eq("is_anonymous", true).eq("status", "published");
  assert.ifError(error);
  const publicTips = await page("/preparation");
  for (const row of anonymous) assert.ok(!publicTips.html.includes(row.author_id));
  console.log("PASS: safe account/ownership/privacy, all personal pages, student admin denial, verified admin discovery/queues, authenticated forms; no content writes");
} finally {
  await Promise.allSettled(sessions.map(session => session.client.auth.signOut({ scope: "local" })));
}
