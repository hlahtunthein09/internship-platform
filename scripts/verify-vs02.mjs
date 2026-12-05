import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { practiceClient } from "./vs02-practice.mjs";

let stage = "practice SDK reads";
try {
  const client = practiceClient();
  const { data: companies, error } = await client.from("companies").select("id,name,is_published")
    .in("name", ["Practice Lotus Software", "Practice River Hospitality", "Practice Hidden Studio"]);
  assert.ifError(error);
  assert.equal(companies.length, 3);
  const hidden = companies.find(row => row.name === "Practice Hidden Studio");
  assert.equal(hidden.is_published, false);
  const { data: experiences, error: experienceError } = await client.from("experiences")
    .select("author_id,status,is_anonymous,company_id").in("company_id", companies.map(row => row.id));
  assert.ifError(experienceError);
  console.log(`PASS: SDK reads: 3 company fixtures; ${experiences.length} experience records.`);
  const ready = experiences.length === 7 && ["approved", "pending", "hidden", "rejected"]
    .every(status => experiences.some(row => row.status === status));
  if (!ready) console.log("BLOCKED: complete experience fixture acceptance requires successful seed execution.");
  const missing = randomUUID();
  const { data: absent, error: missingError } = await client.from("companies").select("id").eq("id", missing);
  assert.ifError(missingError);
  assert.equal(absent.length, 0);
  stage = "anonymous direct Data API denial";
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } });
  for (const table of ["companies", "experiences", "profiles"]) {
    const { data, error: denied } = await anon.from(table).select("id").limit(1);
    assert.equal(denied?.code, "42501");
    assert.equal(data, null);
  }
  console.log("PASS: anonymous direct reads denied for companies, experiences and profiles (42501).");
  stage = "application HTTP integration";
  const result = spawnSync(process.execPath, ["tests/companies-integration.mjs"], { stdio: "inherit", env: {
    ...process.env, VS02_FIXTURES_READY: "1", VS02_EXPERIENCES_READY: ready ? "1" : "0",
    VS02_HIDDEN_COMPANY_ID: hidden.id, VS02_MISSING_COMPANY_ID: missing,
    VS02_PRIVATE_AUTHOR_ID: experiences[0]?.author_id ?? "",
  } });
  process.exitCode = result.status === 0 ? (ready ? 0 : 2) : (result.status ?? 1);
  if (!result.status && !ready) console.log("PARTIAL: available integration checks passed; populated experience cases blocked.");
} catch {
  console.error(`FAIL: ${stage}; no private response or credentials logged.`);
  process.exitCode = 1;
}
