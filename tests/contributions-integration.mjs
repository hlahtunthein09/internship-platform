// Real synthetic Auth/DB/app integration. Credentials stay in ignored local file.
// Run: node --env-file=.env.local --env-file=.env.vs03.local tests/contributions-integration.mjs
// Optional --restart-check waits for stdin after writes, then verifies new-server reads.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { practiceClient } from "../scripts/vs02-practice.mjs";

const base = process.env.VS03_BASE_URL ?? "http://127.0.0.1:3000";
const marker = `VS03_${randomUUID()}`;
const sessions = {};
let stage = "setup";
let lastRequest = {};
function safe(value) {
  const json = typeof value === "string" ? value : JSON.stringify(value);
  for (const session of Object.values(sessions)) assert.ok(!json.includes(session.id), "private actor ID leaked");
  assert.ok(!/author_id|admin_notes|user_metadata|app_metadata/.test(json), "private metadata leaked");
}
async function login(key) {
  const jar = new Map();
  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: values => values.forEach(({ name, value }) => value ? jar.set(name, value) : jar.delete(name)) } });
  const { data, error } = await client.auth.signInWithPassword({
    email: process.env[`VS03_${key}_EMAIL`], password: process.env[`VS03_${key}_PASSWORD`],
  });
  assert.ifError(error);
  return { client, jar, id: data.user.id };
}
async function request(path, session, method = "GET", input, options = {}) {
  const headers = { ...(session ? { cookie: [...session.jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; ") } : {}),
    ...(method !== "GET" ? { origin: new URL(base).origin, "content-type": "application/json" } : {}), ...options.headers };
  for (const name of options.omitHeaders ?? []) delete headers[name];
  const response = await fetch(new URL(path, base), { method, headers, redirect: "manual",
    ...(input === undefined ? {} : { body: typeof input === "string" ? input : JSON.stringify(input) }), signal: AbortSignal.timeout(20000) });
  lastRequest = { method, path: path.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ":id"), status: response.status };
  if (session) for (const cookie of response.headers.getSetCookie()) {
    const [pair] = cookie.split(";"); const split = pair.indexOf("=");
    const name = pair.slice(0, split), value = decodeURIComponent(pair.slice(split + 1));
    if (value) session.jar.set(name, value); else session.jar.delete(name);
  }
  return response;
}
async function json(path, session, status = 200, method = "GET", input, options) {
  const response = await request(path, session, method, input, options);
  assert.equal(response.status, status);
  assert.ok(response.headers.get("cache-control")?.includes("no-store"));
  const payload = await response.json(); safe(payload); return payload.data ?? payload.error;
}
async function check(label, fn) { stage = label; await fn(); console.log(`PASS: ${label}`); }

try {
  const database = practiceClient();
  const { data: companies, error } = await database.from("companies").select("id,name,is_published")
    .in("name", ["Practice Lotus Software", "Practice Hidden Studio"]);
  assert.ifError(error);
  const company = companies.find(row => row.is_published);
  const hidden = companies.find(row => !row.is_published);
  assert.ok(company && hidden);
  const submitPath = `/api/companies/${company.id}/experiences`;
  const publicPath = `/api/companies/${company.id}`;
  const input = { body: `${marker}: synthetic contribution.`, originalLanguage: "en", isAnonymous: true };
  await check("real synthetic sessions: student A, student B, admin", async () => {
    for (const key of ["STUDENT_A", "STUDENT_B", "ADMIN"]) sessions[key] = await login(key);
  });
  const a = sessions.STUDENT_A, b = sessions.STUDENT_B, admin = sessions.ADMIN;
  await check("guest denial, same-origin/content-type/bounded JSON and strict input", async () => {
    await json(submitPath, undefined, 401, "POST", input);
    await json("/api/me/experiences", undefined, 401);
    await json("/api/admin/experiences", undefined, 401);
    await json(submitPath, a, 403, "POST", input, { omitHeaders: ["origin"] });
    await json(submitPath, a, 403, "POST", input, { headers: { origin: "https://untrusted.invalid" } });
    await json(submitPath, a, 400, "POST", input, { headers: { "content-type": "text/plain" } });
    await json(submitPath, a, 400, "POST", "{");
    await json(submitPath, a, 400, "POST", " ".repeat(16001));
    for (const extra of [{ authorId: b.id }, { status: "approved" }, { role: "admin" }, { body: " " }, { body: "a".repeat(2001) }, { isAnonymous: false }]) {
      await json(submitPath, a, 400, "POST", { ...input, ...extra });
    }
    await json(`/api/companies/${hidden.id}/experiences`, a, 404, "POST", input);
    await json("/api/companies/not-a-uuid/experiences", a, 400, "POST", input);
  });
  let anonymous, rejected, named;
  await check("persistent pending submission, named snapshot, own status and cross-user isolation", async () => {
    anonymous = await json(submitPath, a, 201, "POST", input);
    rejected = await json(submitPath, b, 201, "POST", { ...input, body: `${marker}_REJECT`, isAnonymous: false, displayName: "Practice Contributor (synthetic)" });
    named = await json(submitPath, b, 201, "POST", { ...input, body: `${marker}_NAMED`, isAnonymous: false, displayName: "Practice Contributor (synthetic)" });
    assert.equal(anonymous.status, "pending");
    const own = await json(`/api/me/experiences/${anonymous.id}`, a);
    assert.equal(own.status, "pending"); assert.equal(own.isAnonymous, true); assert.equal(own.publicAuthorName, "Anonymous Student");
    await json(`/api/me/experiences/${anonymous.id}`, b, 404);
    const mine = await json("/api/me/experiences", b);
    assert.ok(!mine.items.some(row => row.id === anonymous.id));
    const pub = await json(publicPath);
    assert.ok(!JSON.stringify(pub).includes(marker));
    const { data: row, error } = await database.from("experiences").select("author_id,status,public_author_name").eq("id", anonymous.id).single();
    assert.ifError(error); assert.equal(row.author_id, a.id); assert.equal(row.status, "pending"); assert.equal(row.public_author_name, null);
  });
  const action = (record, name, expectedStatus = "pending", expectedVersion = 1) =>
    json(`/api/admin/experiences/${record.id}`, admin, 200, "PATCH", { action: name, expectedStatus, expectedVersion });
  await check("admin membership gate, metadata role spoof denied, identity-free queue", async () => {
    await json("/api/admin/experiences", a, 403);
    await a.client.auth.updateUser({ data: { role: "admin", is_admin: true } });
    await json("/api/admin/experiences", a, 403);
    await json(`/api/admin/experiences/${anonymous.id}`, a, 403, "PATCH", { action: "approve", expectedStatus: "pending", expectedVersion: 1 });
    const queue = await json("/api/admin/experiences?status=pending", admin);
    assert.ok(queue.items.some(row => row.id === anonymous.id));
    await json("/api/admin/experiences?status=invalid", admin, 400);
    await json("/api/admin/experiences?status=pending&status=approved", admin, 400);
  });
  await check("approval, named public attribution, stale/version rejection and hiding", async () => {
    await action(anonymous, "approve"); await action(named, "approve");
    const pub = await json(publicPath);
    const anon = pub.experiences.find(row => row.id === anonymous.id);
    const namedRow = pub.experiences.find(row => row.id === named.id);
    assert.equal(anon.publicAuthorName, "Anonymous Student");
    assert.equal(namedRow.publicAuthorName, "Practice Contributor (synthetic)");
    assert.ok(!pub.experiences.some(row => row.id === rejected.id));
    const html = await (await request(`/companies/${company.id}`)).text(); safe(html);
    assert.ok(html.includes(marker) && html.includes("Practice Contributor (synthetic)"));
    await json(`/api/admin/experiences/${anonymous.id}`, admin, 409, "PATCH", { action: "approve", expectedStatus: "pending", expectedVersion: 1 });
    await json(`/api/admin/experiences/${anonymous.id}`, admin, 409, "PATCH", { action: "hide", expectedStatus: "approved", expectedVersion: 999 });
    await action(anonymous, "hide", "approved");
    await action(rejected, "reject");
    await json(`/api/admin/experiences/${rejected.id}`, admin, 409, "PATCH", { action: "approve", expectedStatus: "rejected", expectedVersion: 1 });
    const after = await json(publicPath);
    assert.ok(!after.experiences.some(row => [anonymous.id, rejected.id].includes(row.id)));
    assert.ok(after.experiences.some(row => row.id === named.id));
  });
  await check("concurrent moderation: exactly one decision commits", async () => {
    const race = await json(submitPath, a, 201, "POST", { ...input, body: `${marker}_RACE` });
    const results = await Promise.all(["approve", "reject"].map(action => request(`/api/admin/experiences/${race.id}`, admin, "PATCH", { action, expectedStatus: "pending", expectedVersion: 1 })));
    assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
    const own = await json(`/api/me/experiences/${race.id}`, a);
    if (own.status === "approved") await action(race, "hide", "approved");
  });
  await check("anonymous and authenticated direct table/write/RPC denial; no self-promotion", async () => {
    const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    for (const client of [anon, a.client]) {
      for (const table of ["profiles", "companies", "experiences", "admin_memberships"]) {
        const { error } = await client.from(table).select("*").limit(1); assert.equal(error?.code, "42501");
      }
      const { error: promote } = await client.from("admin_memberships").insert({ user_id: a.id }); assert.equal(promote?.code, "42501");
      const { error: insert } = await client.from("experiences").insert({ company_id: company.id, author_id: a.id, body: "Denied", original_language: "en" }); assert.equal(insert?.code, "42501");
      const { error: rpc } = await client.rpc("moderate_experience", { p_actor: admin.id, p_id: named.id, p_action: "hide", p_expected_status: "approved", p_expected_version: 1 }); assert.equal(rpc?.code, "42501");
      const { error: submit } = await client.rpc("submit_experience", { p_actor: admin.id, p_company: company.id, p_body: "Denied", p_language: "en", p_anonymous: true, p_period: null, p_display_name: null }); assert.equal(submit?.code, "42501");
      const { error: joined } = await client.from("companies").select("id,experiences(id)").limit(1); assert.equal(joined?.code, "42501");
    }
  });
  await check("functional private UI server output and public privacy after moderation", async () => {
    const own = await (await request("/my/experiences", a)).text(); safe(own);
    assert.ok(own.includes("My experiences") && own.includes("hidden"));
    const review = await (await request("/admin/experiences", admin)).text(); safe(review);
    assert.ok(review.includes("Experience moderation"));
    const form = await (await request(`/companies/${company.id}/contribute`, a)).text(); safe(form);
    assert.ok(form.includes("Submit for review") && form.includes("Publish anonymously"));
    const publicHtml = await (await request(`/companies/${company.id}`)).text(); safe(publicHtml);
    assert.ok(!publicHtml.includes(`${marker}_REJECT`) && !publicHtml.includes(`${marker}_RACE`));
  });
  if (process.argv.includes("--restart-check")) {
    stage = "waiting for agent-owned development server restart";
    console.log("READY_FOR_RESTART: restart the existing app, then send resume on stdin.");
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("restart timeout")), 180000);
      process.stdin.once("data", () => { clearTimeout(timer); resolve(); });
    });
    await check("reload after application restart preserves owner status and public moderation", async () => {
      assert.equal((await json(`/api/me/experiences/${anonymous.id}`, a)).status, "hidden");
      assert.equal((await json(`/api/me/experiences/${rejected.id}`, b)).status, "rejected");
      assert.equal((await json(`/api/me/experiences/${named.id}`, b)).status, "approved");
      assert.ok((await json(publicPath)).experiences.some(row => row.id === named.id));
    });
  }
  await check("session persistence, refresh and logout guest denial", async () => {
    const { error } = await a.client.auth.refreshSession(); assert.ifError(error);
    await json("/api/me/experiences", a);
    assert.ifError((await a.client.auth.signOut()).error);
    assert.equal(a.jar.size, 0);
    await json("/api/me/experiences", a, 401);
  });
  console.log("PASS: VS-03 real synthetic integration complete. No private credentials, IDs or content logged.");
  process.stdin.pause();
} catch (error) {
  console.error(`FAIL: ${stage}; no private response, content or credential logged. Inspect state before recovery.`);
  console.error(JSON.stringify({ request: lastRequest, errorCode: error.code ?? error.cause?.code,
    ...(typeof error.actual === "number" ? { actual: error.actual, expected: error.expected } : {}) }));
  process.exitCode = 1;
  process.stdin.pause();
}
