import test from "node:test";
import assert from "node:assert/strict";
const confirmation = await import("../lib/features/auth/confirmation.ts").catch(() => null);
const token = "synthetic-token-hash";
const params = values => new URLSearchParams({ token_hash: token, type: "email", ...values });

test("confirmation redirects accept only existing internal UI destinations", () => {
  assert.ok(confirmation, "confirmation boundary not implemented");
  for (const path of ["/", "/protected", "/auth/update-password", "/resources?q=React%20guide&category=guide", "/support/resources?kind=contact", "/my/experiences", "/admin/reports", "/companies/9f86b4fb-00a8-4397-a796-f8c87d83e2af#experiences-heading", "/opportunities/992e41a7-6466-440d-90cd-528981e0f799"]) {
    assert.equal(confirmation.validateAuthDestination(path), path);
  }
  for (const path of ["https://evil.invalid/", "http://localhost:3000/protected", "//evil.invalid", "///evil.invalid", "/\\evil.invalid", "\\evil.invalid", " /protected", "/protected ", "/protected\r\nX-Test:yes", "/%2f%2fevil.invalid", "/%252f%252fevil.invalid", "/%2e%2e/auth/update-password", "/companies/../protected", "/./protected", "/unknown", "/api/opportunities", "/auth/confirm", "/resources?q=%ZZ", "/resources?q=%0d%0a", "/resources?q=a&q=b", "/resources?category=unknown", "/support/resources?kind=unknown", "/protected?next=//evil.invalid", "/protected#%0a", "/resources?q=" + "x".repeat(101)]) {
    assert.equal(confirmation.validateAuthDestination(path), null, "Rejected malformed/external/unregistered destination");
  }
});

test("supported OTP types are explicit and invalid requests never consume a token", async () => {
  assert.ok(confirmation);
  for (const type of ["signup", "invite", "magiclink", "recovery", "email_change", "email"]) {
    let calls = 0;
    const result = await confirmation.confirmAuthentication(params({ type }), async input => {
      calls++; assert.deepEqual(input, { token_hash: token, type }); return { error: null };
    });
    assert.equal(result, type === "recovery" ? "/auth/update-password" : "/"); assert.equal(calls, 1);
  }
  for (const query of [params({ type: "sms" }), params({ type: "phone_change" }), params({ type: "EMAIL" }), params({ type: "untrusted" }), params({ type: "" }), params({ token_hash: "" }), params({ token_hash: " \n" }), params({ next: "//evil.invalid" }), new URLSearchParams("token_hash=a&type=email&type=recovery"), new URLSearchParams("token_hash=a&token_hash=b&type=email"), new URLSearchParams("token_hash=a&type=email&next=/&next=/protected")]) {
    let calls = 0;
    const result = await confirmation.confirmAuthentication(query, async () => { calls++; return { error: null }; });
    assert.match(result, /^\/auth\/error\?code=(invalid_link|invalid_destination)$/); assert.equal(calls, 0);
  }
});

test("legitimate verification and recovery keep their validated destinations", async () => {
  assert.ok(confirmation);
  for (const [type, next] of [["signup", "/protected"], ["email", "/companies"], ["recovery", "/auth/update-password"]]) {
    const result = await confirmation.confirmAuthentication(params({ type, next }), async input => {
      assert.equal(input.type, type); assert.equal(input.token_hash, token); return { error: null };
    });
    assert.equal(result, next);
  }
});

test("provider failures and exceptions produce bounded codes without raw messages", async () => {
  assert.ok(confirmation);
  for (const [providerCode, expected] of [["otp_expired", "link_expired"], ["over_request_rate_limit", "rate_limited"], ["unexpected_provider_code", "confirmation_failed"]]) {
    const result = await confirmation.confirmAuthentication(params({}), async () => ({ error: { code: providerCode, message: "PRIVATE_PROVIDER_DETAIL&next=//evil.invalid" } }));
    assert.equal(result, "/auth/error?code=" + expected);
    assert.ok(!result.includes("PRIVATE"));
  }
  const thrown = await confirmation.confirmAuthentication(params({}), async () => { throw new Error("PRIVATE_TRANSPORT_DETAIL"); });
  assert.equal(thrown, "/auth/error?code=confirmation_failed");
});

test("authentication error UI keys are allowlisted and raw legacy parameters are ignored", () => {
  assert.ok(confirmation);
  assert.equal(confirmation.confirmationErrorKey("invalid_link"), "invalidConfirmation");
  assert.equal(confirmation.confirmationErrorKey("invalid_destination"), "invalidDestination");
  assert.equal(confirmation.confirmationErrorKey("link_expired"), "confirmationExpired");
  assert.equal(confirmation.confirmationErrorKey("rate_limited"), "rateLimited");
  for (const input of [undefined, "PRIVATE_PROVIDER_DETAIL", "<script>alert(1)</script>", ["link_expired", "invalid_link"], "__proto__", "toString"]) assert.equal(confirmation.confirmationErrorKey(input), "confirmationFailed");
});
