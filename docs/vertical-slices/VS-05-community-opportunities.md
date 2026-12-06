# VS-05 — Community Opportunities

Status: READY_FOR_REVIEW, 2026-12-06. PO authorized after brief G0 PASS; VS-04 explicitly accepted for the controlled prototype. PO subsequently authorized commit and push for review. No deployment authorized.

Design: reuse installed Next.js/Supabase and VS-03 verified-session, admin-membership, bounded same-origin JSON and conditional moderation patterns. Separate opportunities table, service-only invoker RPCs and RLS/no direct public grants. Server services enforce ownership, role, published optional company and approved visibility; explicit public DTO has no author mapping. No opportunity translation or automatic source fetching. Basic UI consumes typed browser adapter/services; no privileged SDK in presentation. Synthetic submissions only during practice.

Fields: title (200), summary (2000), requirements (2000, optional/unknown), safe http(s) source URL (2000, no userinfo), source date/deadline/last-checked date optional ISO dates, nullable published company link, pending/approved/rejected/hidden, positive version. Submitted dates never imply independent verification; deadline past/today/future/unknown explicitly labeled, availability unconfirmed. Linked unpublished parent suppresses public output. No author attribution is shown. Admin cannot approve own opportunity. Source fields immutable to app roles; future editing requires re-moderation/version handling.

Plan (native execution, approved scope; this record is the task plan):

- [x] Essential schema/DTO/client tests and strict validation, date/freshness labels and identity-free DTOs.
- [x] Reviewed migration dry-run and application to hbmtgkpmmcttbdglqyqh; only VS-05 migration applied, established CLI fallback reused.
- [x] Server services and thin public/own/admin APIs; verified session, ownership, admin membership and conditional moderation.
- [x] Public, submit, own and admin pages; basic EN/MY/TH UI, navigation, typed browser adapter and separate business logic.
- [x] Essential tests, tsc, affected lint, focused review and record update; rendered-browser attempt BLOCKED as detailed below. No prior completed suites replayed.

Review focus: unsafe URLs/HTML; unknown/expired dates and claim accuracy; ownership/private mapping; unpublished linked company; self/stale/concurrent moderation; honest uncertain-write handling. No migration execution before review. No real data or arbitrary Auth users.

## Focused evidence

| Check | Actual result |
|---|---|
| New Node contract tests | PASS 4/4: strict identity/status/URL/date checks, explicit safe DTO/deadline labels, normalized Unicode URL limit, same-origin browser adapter with no retry on uncertain failure. Initial missing-schema/DTO tests failed as expected. Native Node parameter-property incompatibility fixed locally without dependencies; harmless module-type warning retained. |
| Prepared new-feature integration | Initial RED: missing API redirected 307. After implementation PASS exit 0: authenticated synthetic submit → persisted pending/owner status → identity-free admin queue → approval/public search/reload. Cross-user reads 404; guest 401; student moderation/self approval 403; stale/version/race losers 409. Reject/hide/nonpublic exclusion, strict source/JSON input, CSRF and anon/auth table/view/RPC denial PASS. |
| Migration review/dry-run/apply | PASS: independent focused read-only review found no material security blocker; dry-run listed only `20261206010000_community_opportunities.sql`; apply exit 0. Persistent CLI login 403 resolved once by established process-scoped DPAPI fallback, cleared afterward. No old migrations, relink or infrastructure setup repeated. |
| Reviewed rollback-only `tests/opportunities-db.sql` | PASS exit 0: RLS/grants, restricted service update columns, published/unpublished optional-parent visibility, hidden listings, safe URL checks and author FK integrity. Exact trusted synthetic account selected; all test mutations rolled back, no Auth records changed. |
| Focused review fix | Unicode URL normalization could expand beyond SQL length; regression RED→GREEN. Normalized length now validated; authenticated API returns 400 before write. Remaining review found no substantive security/visibility/moderation defect. |
| TypeScript and affected ESLint | PASS exit 0. No build, completed prior suites, Vitest troubleshooting or comprehensive audit repeated. |
| UI behavior evidence | PASS for functional server output and private identity exclusion on public/submit/own/admin pages. Rendered browser/interactive controls BLOCKED: browser access host and native pipe unavailable, inventory empty. Streamed HTML is not counted as final browser rendering. |

One explicitly synthetic approved opportunity retained for review; other integration fixtures rejected/hidden. No cache deletion, provider calls, credential exposure, arbitrary users or real data. Public release safeguards remain unchanged. Final VS-05 PO acceptance pending; rendered interaction and bilingual wording still need human review. No material backend/access blocker remains.

## PO acceptance — 2026-12-06

COMPLETED — accepted for the controlled hackathon prototype. Opportunity reporting explicitly deferred to VS-06. Existing practice limitations remain; no public release authorized. PO authorized merge of `feat/vs05-community-opportunities` into `main` without force-push.
