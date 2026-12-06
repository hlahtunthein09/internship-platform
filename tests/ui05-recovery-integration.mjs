// One focused live recovery check for an already-designated synthetic account.
// No emails, password changes, new accounts or application-data writes.
// Generate/verify the token only in memory: never put it in the dev server URL/log.
import { createServerClient } from "@supabase/ssr";
import { practiceClient } from "../scripts/vs02-practice.mjs";
import { login } from "./helpers/synthetic-session.mjs";
import { confirmAuthentication } from "../lib/features/auth/confirmation.ts";

const check = (condition, label) => { if (!condition) throw new Error(label); };
const sessions = [];
let stage = "existing trusted account";
try {
  const existing = await login("STUDENT_A"); sessions.push(existing.client);
  const db = practiceClient();
  const { data: trusted, error: readError } = await db.auth.admin.getUserById(existing.id);
  check(!readError && trusted.user?.email === process.env.VS03_STUDENT_A_EMAIL && trusted.user?.app_metadata?.synthetic === true && trusted.user?.app_metadata?.demo_identity === "vs03-student-a-v1", stage);
  stage = "temporary recovery link generation";
  // Recovery generates a link for the existing user and sends no email.
  // Do not retry an ambiguous generation/verification response.
  const { data: generated, error: generationError } = await db.auth.admin.generateLink({ type: "recovery", email: trusted.user.email });
  check(!generationError && generated.user?.id === existing.id && generated.properties?.hashed_token, stage);
  const jar = new Map();
  const recovered = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: cookies => cookies.forEach(({ name, value }) => value ? jar.set(name, value) : jar.delete(name)) },
  });
  sessions.push(recovered);
  let calls = 0;
  const verify = async input => { calls++; return recovered.auth.verifyOtp(input); };
  const params = new URLSearchParams({ token_hash: generated.properties.hashed_token, type: "recovery", next: "//evil.invalid" });
  stage = "rejected destination preserves recovery token";
  check(await confirmAuthentication(params, verify) === "/auth/error?code=invalid_destination" && calls === 0, stage);
  params.delete("next");
  stage = "real recovery verification and default destination";
  check(await confirmAuthentication(params, verify) === "/auth/update-password" && calls === 1, stage);
  const { data: actor, error: actorError } = await recovered.auth.getUser();
  check(!actorError && actor.user?.id === existing.id && jar.size > 0, stage);
  stage = "recovered cookie session reaches account";
  const cookie = [...jar].map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("; ");
  const response = await fetch(new URL("/protected", process.env.UI05_BASE_URL ?? "http://localhost:3000"), { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  check(response.status === 200 && html.includes("account-dashboard") && !/\b\d+:E\{/.test(html), stage);
  console.log("PASS: existing synthetic recovery link verifies once, unsafe destination does not consume it, default recovery destination/session work; no email/password/content change");
} catch {
  // Do not print provider exception payloads, generated links, cookies or IDs.
  console.error("FAIL: UI-05 recovery check at " + stage + "; no automatic retry");
  process.exitCode = 1;
} finally {
  await Promise.allSettled(sessions.map(client => client.auth.signOut({ scope: "local" })));
}
