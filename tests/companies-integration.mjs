// Manual, read-only integration checks AFTER operator-authorized schema/seed apply.
// Run: VS02_FIXTURES_READY=1 node tests/companies-integration.mjs
// Supply VS02_HIDDEN_COMPANY_ID and VS02_MISSING_COMPANY_ID for negative targets.
// Optional VS02_PRIVATE_AUTHOR_ID checks that the operator's seed mapping never leaks.
// Do not print or commit those private inputs. No API/DB writes or test accounts.
import assert from "node:assert/strict";
import process from "node:process";

if (process.env.VS02_FIXTURES_READY !== "1") {
  console.log("NOT_RUN: requires operator-confirmed VS-02 migration and synthetic fixtures.");
  process.exit(0);
}

const base = process.env.VS02_BASE_URL ?? "http://localhost:3000";
const privateAuthor = process.env.VS02_PRIVATE_AUTHOR_ID;
const forbidden = ["VS02_PENDING_SENTINEL", "VS02_HIDDEN_SENTINEL", "VS02_REJECTED_SENTINEL", "VS02_PARENT_HIDDEN_SENTINEL", "VS02_UNPUBLISHED_COMPANY_SENTINEL"];
const companyFields = ["id", "name", "industry", "location", "summary", "websiteUrl", "careersUrl", "sourceUrl", "lastCheckedDate"].sort();
const experienceFields = ["id", "companyId", "body", "originalLanguage", "occurredPeriod", "publicAuthorName", "isAnonymous", "contentVersion", "sourceType"].sort();
let current = "setup";
function safe(payload) {
  const value = typeof payload === "string" ? payload : JSON.stringify(payload);
  assert.ok(forbidden.every(marker => !value.includes(marker)), "nonpublic fixture leaked");
  assert.ok(!/author_id|moderated_at|admin_notes/.test(value), "private field leaked");
  if (privateAuthor) assert.ok(!value.includes(privateAuthor), "private author mapping leaked");
}
function rendered(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}
async function request(path) {
  return fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(10000) });
}
async function json(path, status = 200) {
  const response = await request(path);
  assert.equal(response.status, status, "unexpected HTTP status");
  assert.ok(response.headers.get("cache-control")?.includes("no-store"), "missing no-store header");
  const payload = await response.json(); safe(payload); return payload;
}
async function check(label, fn) {
  current = label;
  await fn();
  console.log(`PASS: ${label}`);
}

try {
  let lotus;
  let river;
  await check("guest directory API and published-only DTO allowlist", async () => {
    const { data } = await json("/api/companies");
    lotus = data.items.find(item => item.name === "Practice Lotus Software");
    river = data.items.find(item => item.name === "Practice River Hospitality");
    assert.ok(lotus && river, "published fixtures missing");
    assert.ok(!data.items.some(item => item.name === "Practice Hidden Studio"));
    for (const item of data.items) assert.deepEqual(Object.keys(item).sort(), companyFields);
  });
  await check("guest directory rendered company content", async () => {
    const response = await request("/companies");
    assert.equal(response.status, 200);
    const html = await response.text(); safe(html);
    const text = rendered(html);
    assert.ok(text.includes("Practice Lotus Software") && text.includes("Practice River Hospitality"));
    assert.ok(!text.includes("temporarily unavailable"));
  });
  await check("company name search and grammar characters", async () => {
    for (const q of ["Practice Lotus", "hello,world", "(test)", '"test"', "\\", "%", "_"]) {
      const { data } = await json(`/api/companies?${new URLSearchParams({ q })}`);
      assert.equal(data.items.length, q === "Practice Lotus" ? 1 : 0);
      const response = await request(`/companies?${new URLSearchParams({ q })}`);
      const text = rendered(await response.text());
      assert.ok(!text.includes("temporarily unavailable"));
      assert.ok(q === "Practice Lotus" ? text.includes("Practice Lotus Software") : text.includes("No companies found"));
    }
    // Empty results establish parser compatibility, not exhaustive literal semantics.
  });
  await check("approved experiences, original languages, anonymous and identified attribution", async () => {
    const languages = new Set();
    let anonymous = false;
    let identified = false;
    for (const company of [lotus, river]) {
      const { data } = await json(`/api/companies/${company.id}`);
      assert.deepEqual(Object.keys(data.company).sort(), companyFields);
      assert.equal(data.experiences.length, company === lotus ? 2 : 1);
      for (const experience of data.experiences) {
        assert.deepEqual(Object.keys(experience).sort(), experienceFields);
        languages.add(experience.originalLanguage);
        if (experience.isAnonymous) {
          assert.equal(experience.publicAuthorName, "Anonymous Student"); anonymous = true;
        } else {
          assert.equal(experience.publicAuthorName, "Practice Senior (synthetic)"); identified = true;
        }
      }
      const response = await request(`/companies/${company.id}`);
      assert.equal(response.status, 200);
      const html = await response.text(); safe(html);
      const text = rendered(html);
      assert.ok(text.includes(company.name) && text.includes("VS02_"));
      assert.ok(!text.includes("temporarily unavailable"));
    }
    assert.deepEqual([...languages].sort(), ["en", "my", "th"]);
    assert.ok(anonymous && identified);
  });
  await check("malformed identifier and oversized/duplicate search rejection", async () => {
    await json("/api/companies/not-a-uuid", 400);
    await json(`/api/companies?${new URLSearchParams({ q: "x".repeat(101) })}`, 400);
    await json("/api/companies?q=a&q=b", 400);
    const response = await request("/companies/not-a-uuid");
    assert.ok(rendered(await response.text()).includes("Company not found"));
  });
  for (const [label, id] of [["unpublished company and its approved experience", process.env.VS02_HIDDEN_COMPANY_ID], ["valid missing company", process.env.VS02_MISSING_COMPANY_ID]]) {
    if (!id) { console.log(`NOT_RUN: ${label}; operator-supplied target ID required.`); continue; }
    await check(label, async () => {
      const { error } = await json(`/api/companies/${encodeURIComponent(id)}`, 404);
      assert.equal(error.code, "NOT_FOUND");
      const response = await request(`/companies/${encodeURIComponent(id)}`);
      const html = await response.text(); safe(html);
      assert.ok(rendered(html).includes("Company not found"));
    });
  }
  await check("discovery job-board regression", async () => {
    const response = await request(`/resources?${new URLSearchParams({ category: "job-board" })}`);
    const text = rendered(await response.text());
    assert.ok(text.includes("3 resources found") && text.includes("LinkedIn Jobs"));
    assert.ok(!text.includes("Failed to load resources"));
  });
  await check("guest protected-route regression", async () => {
    const response = await request("/protected");
    assert.ok([302, 303, 307, 308].includes(response.status));
    assert.equal(new URL(response.headers.get("location"), base).pathname, "/auth/login");
  });
  console.log(privateAuthor ? "PASS: supplied private author mapping absent from inspected payloads." : "NOT_RUN: exact private author UUID leak check; local operator mapping unavailable.");
  console.log("NOT_RUN: authenticated login/refresh/logout regression; authorized session required.");
  console.log("NOT_RUN: direct Data API permissions; operator must verify separately.");
} catch {
  console.error(`FAIL: ${current}; stopped without retry. No response body or private inputs logged.`);
  process.exitCode = 1;
}
