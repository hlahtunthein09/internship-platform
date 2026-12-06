// Focused UI-03 read-only HTTP checks against the linked synthetic practice data.
// Credentials/session cookies and private row identities stay in memory.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { practiceClient } from "../scripts/vs02-practice.mjs";
import { login } from "./helpers/synthetic-session.mjs";

const base = process.env.UI03_BASE_URL ?? "http://localhost:3000";
const db = practiceClient();
const visibleText = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const escapeHtml = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
async function page(path, locale = "en", session) {
  const cookie = ["NEXT_LOCALE=" + locale, ...(session ? [...session.jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`) : [])].join("; ");
  const response = await fetch(new URL(path, base), { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  return { response, html, text: visibleText(html) };
}
function publicPage(result) {
  assert.equal(result.response.status, 200);
  assert.ok(!/\b\d+:E\{/.test(result.html), "No streamed application error");
  assert.ok(!result.html.includes("https://www.figma.com/api/mcp/asset/"));
  assert.ok(!/author_id|app_metadata|user_metadata|admin_notes/.test(result.text));
}
function notFound(result) {
  // App Router streams notFound after its shell; transport can be 200 with a 404 digest.
  assert.ok(result.response.status === 404 || result.html.includes("NEXT_HTTP_ERROR_FALLBACK;404"));
  assert.ok(!result.html.includes('class="student-page-header"'));
}

const api = await fetch(new URL("/api/opportunities", base));
assert.equal(api.status, 200);
const opportunities = (await api.json()).data.items;
assert.ok(opportunities.length, "Existing approved synthetic opportunity fixture required");
const opportunity = opportunities[0];
for (const locale of ["en", "my", "th"]) {
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
  const home = await page("/", locale); publicPage(home);
  assert.ok(home.html.includes('class="student-landing"'));
  assert.ok(!home.html.includes('id="application-sidebar"'));
  assert.ok(home.text.includes(escapeHtml(messages.landing.titleFirst)));
  const resources = await page("/resources", locale); publicPage(resources);
  assert.ok(resources.html.includes('id="application-sidebar"'));
  assert.ok(resources.html.includes('name="category"'));
  const listing = await page("/opportunities", locale); publicPage(listing);
  assert.ok(listing.text.includes(escapeHtml(opportunity.title)));
  assert.ok(listing.html.includes(`/opportunities/${opportunity.id}`));
  const detail = await page(`/opportunities/${opportunity.id}`, locale); publicPage(detail);
  assert.ok(detail.text.includes(escapeHtml(opportunity.summary)));
  assert.ok(detail.text.includes(escapeHtml(messages.studentScreens.sourceAttribution)));
  assert.ok(detail.html.includes('target="_blank"'));
  assert.ok(detail.html.includes('rel="noopener noreferrer"'));
  assert.ok(detail.text.includes(escapeHtml(messages.support.report)));
}
console.log("PASS: landing, discovery, listing/detail, source and report controls in EN/MY/TH");

const noResults = await page("/opportunities?q=UI03-nonexistent-read-only-search"); publicPage(noResults);
assert.ok(!noResults.text.includes(escapeHtml(opportunity.title)));
const filtered = await page("/resources?category=guide"); publicPage(filtered);
assert.ok(filtered.html.includes('value="guide" selected=""'));
notFound(await page("/opportunities/not-a-uuid"));
notFound(await page("/opportunities/00000000-0000-4000-8000-000000000000"));
const { data: privateRows, error: privateError } = await db.from("opportunities").select("id,title,author_id").in("status", ["pending", "rejected", "hidden"]).limit(3);
assert.ifError(privateError); assert.ok(privateRows.length, "Existing nonpublic synthetic fixtures required");
for (const row of privateRows) {
  const result = await page(`/opportunities/${row.id}`); notFound(result);
  assert.ok(!result.text.includes(escapeHtml(row.title)));
  assert.ok(!result.html.includes(row.author_id));
}
console.log("PASS: search/filter and invalid/missing/nonpublic opportunity detail exclusion");

const { data: companies, error: companyError } = await db.from("companies").select("id,name").eq("is_published", true).eq("name", "Practice Lotus Software");
assert.ifError(companyError); assert.equal(companies.length, 1);
const company = companies[0];
const companyPage = await page(`/companies/${company.id}`); publicPage(companyPage);
assert.ok(companyPage.text.includes(company.name));
assert.ok(companyPage.html.includes("experience-translation-controls"));
const { data: anonymousRows, error: anonymousError } = await db.from("experiences").select("author_id").eq("company_id", company.id).eq("is_anonymous", true).eq("status", "approved");
assert.ifError(anonymousError);
for (const row of anonymousRows) assert.ok(!companyPage.html.includes(row.author_id));
const guest = await page(`/companies/${company.id}/contribute`);
assert.ok((guest.response.status >= 300 && guest.response.status < 400) || guest.html.includes("NEXT_REDIRECT"));
assert.ok(!guest.html.includes('name="body"'));
const session = await login("STUDENT_A");
try {
  const form = await page(`/companies/${company.id}/contribute`, "en", session);
  assert.equal(form.response.status, 200);
  for (const name of ["body", "language", "period"]) assert.ok(form.html.includes(`name="${name}"`));
  assert.ok(form.html.includes('id="contribution-safety-notice"'));
  assert.ok(form.html.includes('type="checkbox"'));
} finally { await session.client.auth.signOut({ scope: "local" }); }
console.log("PASS: approved company experiences/translation controls, anonymous privacy, guest gate and authenticated form rendering; no submissions");
