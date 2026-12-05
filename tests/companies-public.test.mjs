import { test } from "node:test";
import assert from "node:assert/strict";
import { toCompanyDto, toExperienceDto } from "../lib/features/companies/dto.ts";
import { companyIdSchema, companySearchSchema } from "../lib/features/companies/schemas.ts";

test("anonymous DTO strips author identity and ignores an accidentally selected public name", () => {
  const dto = toExperienceDto({
    id: "experience", company_id: "company", body: "Synthetic public body", original_language: "my",
    occurred_period: "2026", is_anonymous: true, public_author_name: "PRIVATE_NAME",
    content_version: 1, author_id: "PRIVATE_AUTHOR", email: "PRIVATE_EMAIL",
    profiles: { id: "PRIVATE_PROFILE" }, moderated_at: "PRIVATE_MODERATION",
  });
  assert.equal(dto.publicAuthorName, "Anonymous Student");
  assert.equal(dto.originalLanguage, "my");
  assert.equal(dto.body, "Synthetic public body");
  assert.deepEqual(Object.keys(dto).sort(), ["id", "companyId", "body", "originalLanguage", "occurredPeriod", "publicAuthorName", "isAnonymous", "contentVersion", "sourceType"].sort());
  assert.ok(!JSON.stringify(dto).includes("PRIVATE_"));
});

test("identified attribution uses only the public snapshot", () => {
  const dto = toExperienceDto({ id: "e", company_id: "c", body: "Text", original_language: "en", occurred_period: null,
    is_anonymous: false, public_author_name: "Practice Senior", content_version: 2, author_id: "PRIVATE_AUTHOR" });
  assert.equal(dto.publicAuthorName, "Practice Senior");
  assert.ok(!JSON.stringify(dto).includes("PRIVATE_AUTHOR"));
});

test("company DTO omits private columns and unsafe/credential-bearing links", () => {
  const dto = toCompanyDto({ id: "c", name: "Demo", industry: "Demo", location: "Demo", summary: "Synthetic",
    website_url: "javascript:alert(1)", careers_url: "https://user:password@example.test/", source_url: "https://example.test/",
    last_checked_at: "2026-12-05T12:30:00Z", is_published: false, private_notes: "PRIVATE" });
  assert.equal(dto.websiteUrl, null);
  assert.equal(dto.careersUrl, null);
  assert.equal(dto.sourceUrl, "https://example.test/");
  assert.equal(dto.lastCheckedDate, "2026-12-05");
  assert.ok(!("is_published" in dto));
  assert.ok(!JSON.stringify(dto).includes("PRIVATE"));
});

test("company identifiers and search inputs reject malformed/ambiguous requests", () => {
  for (const value of ["bad-id", "' OR true", "", null, []]) assert.equal(companyIdSchema.safeParse(value).success, false);
  for (const value of [{ q: "a".repeat(101) }, { q: ["a", "b"] }, { status: "hidden" }]) {
    assert.equal(companySearchSchema.safeParse(value).success, false);
  }
  for (const q of ["hello,world", "(test)", '"test"', "\\", "%", "_"]) assert.equal(companySearchSchema.safeParse({ q }).success, true);
});
