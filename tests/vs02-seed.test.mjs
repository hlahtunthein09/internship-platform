import { test } from "node:test";
import assert from "node:assert/strict";
import { demoEmail, demoMarker, resolveDemoAuthor, experienceSql } from "../scripts/vs02-demo-author.mjs";

test("reuse only stable demo identity with trusted app metadata, across pages", async () => {
  const admin = { listUsers: async ({ page }) => ({ data: { users: page === 1
    ? Array.from({ length: 100 }, () => ({ email: "other@example.invalid" }))
    : [{ id: "demo", email: demoEmail, app_metadata: { synthetic: true, demo_identity: demoMarker } }] }, error: null }) };
  assert.equal(await resolveDemoAuthor(admin), "demo");
});
test("user-controlled synthetic designation cannot authorize an existing account", async () => {
  await assert.rejects(resolveDemoAuthor({ listUsers: async () => ({ data: { users: [{ email: demoEmail,
    user_metadata: { synthetic: true, demo_identity: demoMarker } }] }, error: null }) }), /collision/);
});
test("absent identity is created through Auth admin with trusted marker and random password", async () => {
  let attributes;
  const id = await resolveDemoAuthor({ listUsers: async () => ({ data: { users: [] }, error: null }),
    createUser: async value => { attributes = value; return { data: { user: { id: "created" } }, error: null }; } });
  assert.equal(id, "created");
  assert.equal(attributes.email, demoEmail);
  assert.equal(attributes.app_metadata.synthetic, true);
  assert.equal(attributes.app_metadata.demo_identity, demoMarker);
  assert.ok(attributes.password.length >= 40);
});
test("seed input rejects interpolation and changes only the transaction input", () => {
  assert.throws(() => experienceSql("begin;", "'; drop table x;"), /Invalid/);
  const source = "-- Plain SQL header is not a CLI option\nbegin; select current_setting('vs02.author_id'); commit;";
  const sql = experienceSql(source, "00000000-0000-4000-8000-000000000001");
  assert.ok(sql.startsWith("begin;\nset local vs02.author_id = '"));
  assert.ok(sql.endsWith("select current_setting('vs02.author_id'); commit;"));
});
