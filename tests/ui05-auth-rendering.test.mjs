import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { loadTsx } from "./helpers/render-tsx.mjs";
import { authErrorKey } from "../lib/features/localization/contracts.ts";

function route(verify) {
  let clients = 0;
  const { GET } = loadTsx("app/auth/confirm/route.ts", {
    "@/lib/supabase/server": { createClient: async () => { clients++; return { auth: { verifyOtp: verify } }; } },
    "next/navigation": { redirect: destination => { throw Object.assign(new Error("Test redirect"), { destination }); } },
  });
  return { GET, clientCount: () => clients };
}

test("real confirmation route rejects unsafe input before constructing an auth client", async () => {
  const app = route(() => { throw Error("Verification must not run"); });
  for (const values of [{ token_hash: "synthetic", type: "email", next: "//evil.invalid" }, { token_hash: "synthetic", type: "sms", next: "/protected" }]) {
    const url = "http://localhost:3000/auth/confirm?" + new URLSearchParams(values);
    await assert.rejects(app.GET({ url }), error => error.destination === "/auth/error?code=" + (values.type === "sms" ? "invalid_link" : "invalid_destination"));
  }
  assert.equal(app.clientCount(), 0);
});

test("real confirmation route verifies once and preserves recovery and normal redirect wiring", async () => {
  for (const [type, next, expected] of [["recovery", undefined, "/auth/update-password"], ["signup", "/protected", "/protected"]]) {
    let calls = 0;
    const app = route(async input => { calls++; assert.equal(input.type, type); return { error: null }; });
    const query = new URLSearchParams({ token_hash: "synthetic", type, ...(next ? { next } : {}) });
    await assert.rejects(app.GET({ url: "http://localhost:3000/auth/confirm?" + query }), error => error.destination === expected);
    assert.equal(calls, 1); assert.equal(app.clientCount(), 1);
  }
});

test("real confirmation route never places raw provider details in a redirect", async () => {
  const app = route(async () => ({ error: { code: "otp_expired", message: "PRIVATE_PROVIDER_DETAIL?next=https://evil.invalid" } }));
  await assert.rejects(app.GET({ url: "http://localhost:3000/auth/confirm?token_hash=synthetic&type=email" }), error => error.destination === "/auth/error?code=link_expired");
});

test("real error page renders bounded localized messages and ignores raw or duplicate inputs", async () => {
  for (const locale of ["en", "my", "th"]) {
    const auth = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).auth;
    const { default: Page } = loadTsx("app/auth/error/page.tsx", {
      "next-intl/server": { getTranslations: async () => key => auth[key] },
      "next/navigation": { redirect: destination => { throw Object.assign(new Error("Test redirect"), { destination }); } },
    });
    for (const [params, expected] of [[{ code: "link_expired" }, "confirmationExpired"], [{ code: "invalid_destination" }, "invalidDestination"], [{}, "confirmationFailed"], [{ code: "confirmation_failed" }, "confirmationFailed"]]) {
      const shell = Page({ searchParams: Promise.resolve(params) });
      const content = shell.props.children;
      const html = renderToStaticMarkup(await content.type(content.props));
      assert.ok(html.includes(auth[expected]));
      assert.ok(!html.includes("PRIVATE_PROVIDER_DETAIL"));
      assert.ok(html.includes('role="alert"'));
    }
    for (const params of [{ error: "PRIVATE_PROVIDER_DETAIL" }, { code: "PRIVATE_PROVIDER_DETAIL" }, { code: ["link_expired", "invalid_link"] }]) {
      const content = Page({ searchParams: Promise.resolve(params) }).props.children;
      await assert.rejects(content.type(content.props), error => error.destination === "/auth/error?code=confirmation_failed");
    }
  }
});

test("all existing auth form errors remain safe localized keys", () => {
  assert.equal(authErrorKey({ code: "invalid_credentials", message: "PRIVATE" }), "invalidCredentials");
  assert.equal(authErrorKey({ code: "email_not_confirmed", message: "PRIVATE" }), "confirmFirst");
  assert.equal(authErrorKey({ code: "over_email_send_rate_limit", message: "PRIVATE" }), "rateLimited");
  for (const error of [new Error("PRIVATE"), { code: "unknown", message: "PRIVATE" }, "PRIVATE", null]) assert.equal(authErrorKey(error), "requestFailed");
});
