import { test } from "node:test";
import assert from "node:assert/strict";
import { submissionSchema, moderationSchema, nextStatus } from "../lib/features/contributions/schemas.ts";
import { toSubmissionDto } from "../lib/features/contributions/dto.ts";
import { isSameOrigin } from "../lib/features/contributions/request.ts";

const valid = { body: "Synthetic experience", originalLanguage: "en", isAnonymous: true };
test("same-origin uses incoming authority without accepting missing/cross-site/spoofed forwarded origins", () => {
  const request = headers => new Request("http://localhost:3000/api/test", { headers });
  assert.equal(isSameOrigin(request({ host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" })), true);
  for (const headers of [{ host: "localhost:3000" }, { host: "localhost:3000", origin: "https://untrusted.invalid" },
    { host: "localhost:3000", origin: "https://untrusted.invalid", "x-forwarded-host": "untrusted.invalid" },
    { host: "localhost:3000", origin: "http://localhost:3000", "sec-fetch-site": "cross-site" }]) {
    assert.equal(isSameOrigin(request(headers)), false);
  }
});
test("submission rejects identity/status injection and validates named attribution", () => {
  assert.ok(submissionSchema.safeParse(valid).success);
  for (const extra of [{ authorId: "other" }, { status: "approved" }, { role: "admin" }]) {
    assert.equal(submissionSchema.safeParse({ ...valid, ...extra }).success, false);
  }
  for (const body of [" ", "a".repeat(2001)]) assert.equal(submissionSchema.safeParse({ ...valid, body }).success, false);
  assert.ok(submissionSchema.safeParse({ ...valid, body: "😀".repeat(2000) }).success);
  assert.equal(submissionSchema.safeParse({ ...valid, isAnonymous: false }).success, false);
  assert.ok(submissionSchema.safeParse({ ...valid, isAnonymous: false, displayName: "Demo Senior" }).success);
});
test("moderation has bounded strict input and only directed transitions", () => {
  assert.equal(nextStatus("approve", "pending"), "approved");
  assert.equal(nextStatus("reject", "pending"), "rejected");
  assert.equal(nextStatus("hide", "approved"), "hidden");
  for (const status of ["approved", "rejected", "hidden"]) assert.equal(nextStatus("approve", status), null);
  assert.equal(moderationSchema.safeParse({ action: "approve", expectedStatus: "pending", expectedVersion: 0 }).success, false);
});
test("private queue/own DTOs never include contributor identity or mutable profile joins", () => {
  const dto = toSubmissionDto({ id: "x", company_id: "c", body: "Body", original_language: "en", occurred_period: null,
    is_anonymous: true, public_author_name: "PRIVATE", content_version: 1, status: "pending", author_id: "PRIVATE_ID", profiles: { email: "PRIVATE" } });
  assert.equal(dto.publicAuthorName, "Anonymous Student");
  assert.ok(!JSON.stringify(dto).includes("PRIVATE"));
  assert.deepEqual(Object.keys(dto).sort(), ["id", "companyId", "body", "originalLanguage", "occurredPeriod", "isAnonymous", "publicAuthorName", "contentVersion", "status"].sort());
});
