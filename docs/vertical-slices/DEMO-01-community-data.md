# DEMO-01 — Community Demo Data

Status: READY_FOR_REVIEW · 2026-12-07 · UX redesign implementation closed after independent UX-06 review PASS at f7d97d054dcbb7bfeda24e64c5d272f61cdaac0a. All manual acceptance requirements remain pending in UX-01–06/UI-05 records; no G1/deployment.

## Research and content plan

PROJECT.md B1–B3 consolidates the original research discussion, including its REPORTED/HYPOTHESIS limitations. RF-01/05/06/07 inform source comparison and broad-discipline discovery; RF-03 informs multilingual workplace questions; RF-04 interview/readiness exercises; RF-08/10 separate employer facts from academic eligibility; RF-09 support/escalation questions; RF-02/11 peer knowledge; RF-12 public anonymity. Do not treat reported incidents as verified facts or reproduce identifiable cases. BUILD.md/earlier evidence remain historical references. No new external research or factual verification is claimed.

119 new records: 12 fictional companies across 12 disciplines; 20 example opportunities; 30 approved fictional experiences; 15 published questions; two relevant flat replies each (30); 12 published preparation tips. Experiences EN12/MY9/TH9; questions 5 each; replies 10 each; tips 4 each. Company summaries EN4/MY4/TH4 and opportunities EN8/MY6/TH6. Named snapshots are explicitly fictional; 58 of 87 attributed contributions are anonymous and 29 named. Two existing exact trusted synthetic students are reused; no Auth/profile creation or role changes.

Natural content covers software/data, hospitality, logistics, marketing, accounting, civil engineering, environmental science, visual design, food science, social research, education and health administration. Company/opportunity/experience relationships are actual FKs; question links to company scenarios are narrative only because no company FK exists on discussions. No new relationship architecture.

Every post carries an EN/MY/TH fictional-scenario disclosure. Companies have no invented website/careers/verified source/check date. Opportunities are explicitly examples with reserved example.invalid links, no real application and unknown deadline/source/check dates. Existing verified/curated external resources stay separate and untouched; no real vacancies, endorsements, testimonials or eligibility promises. Timestamps are fixed simulated chronology for repeatability, not claimed real publication evidence.

## Expected changes and pre-execution review

- Source: supabase/seeds/demo-community-content.mjs; compiler: scripts/demo-community-seed.mjs; runner: scripts/seed-demo-community.mjs; reviewed artifact: supabase/seeds/DEMO-01-community.sql. No automatic migration/seed registration.
- --review writes the deterministic SQL artifact and aggregate plan; --execute refuses artifact drift, validates project reference and exact trusted synthetic accounts, then runs the reviewed file through the existing Supabase CLI seed mechanism. Never log SQL/provider failures or private mappings. --verify reads only.
- Transaction plus seed advisory lock and short write-table locks; deterministic UUIDv5 content IDs; temp staging; compare typed existing rows; reject collisions/drift and roll back; insert absent IDs only. No existing content/status/version/timestamp overwrite, deletes, schema/grant changes or new Auth records. Explicit approved fixtures follow the prior reviewed seed mechanism.
- Before/after SHA-256 snapshots of every non-seed row in six content tables plus resources, translations, quota usage, suggestions, reports, profiles and memberships. Full rows stay in memory; only pass/fail is logged. No live translation calls.
- Inspect actual namespace state before recovering any uncertain write; no automatic retries. Rerunning with identical rows is a no-op; intentionally changed/moderated demo records cause a fail-closed drift stop instead of resetting them.

Baseline inspection: companies6 (5 published/1 private), experiences12 (approved5/pending1/hidden3/rejected3), opportunities8 (approved1/rejected2/hidden5), discussions3 (published1/hidden2), replies3 (published1/hidden2), tips4 (published1/hidden3), resources13 (12 published), translations4, quota rows5. Four trusted synthetic accounts exist; no identities logged.

Fixture isolation: three published VS07 technical company records and earlier Practice/sentinel content remain. No deletion, overwrite or unpublishing is authorized. New content increases density but does not isolate those records from directories/bounded feeds. Proposed safe follow-up: PO-reviewed, explicit allowlist of technical public records to hide while preserving IDs, private fixtures and translation sources; alternatively a separately authorized demo project/copy. Neither approach is executed or required for this additive seed. No query/UI changes.

## Verification

Pre-execution independent read-only review PASS: generated artifact matches compiler (119 rows), existing constraints/triggers/FK order and moderation dates reviewed; no blockers. Nine focused tests PASS (five new plus four retained seed-identity/interpolation checks), including actual existing Zod contracts; focused ESLint and TypeScript PASS. Persistent CLI authentication did not support the read probe; the established process-scoped DPAPI token fallback restored access without login/credential/permission changes. No seed executed before review.

PASS: reviewed transaction executed once, inserting all 119 expected records. Before/after hashes confirm all non-seed records, private states, existing resources, profiles/memberships, reports/suggestions and translation/cache/quota evidence unchanged. A deliberate second execution proved idempotency: full hashes of every row (including the demo namespace) and counts were identical before/after; no-op, no duplicates or timestamps reset. No ambiguous writes or automatic retries.

Cumulative base-table counts after seeding: companies18, experiences42, opportunities28, discussions18, replies33, preparation_tips16, resources13, translations4, translation_usage5, profiles4, admin_memberships1, reports10, company_suggestions9. These include preserved fixtures; the 119 new demo records are the counts in the content plan. No Auth or profile writes.

PASS: scripts/verify-demo-community.mjs verifies every seeded public company/experience/opportunity/question/reply/tip through actual application APIs, all FK relationships and named/anonymous projection behavior; existing unpublished companies, pending/rejected/hidden experiences, hidden opportunities/questions/replies/tips remain excluded. Six direct anonymous table reads are denied with 42501. Public payloads/rendered source contain no private actor IDs or metadata.

PASS: localhost EN/MY/TH checks cover populated home/directory/opportunity details/preparation and representative company experiences, question/replies and tip details originally written in each language, including synthetic/no-application/source/browser-local disclosures. No streamed runtime errors or missing/invalid translations. Cache/quota fingerprints unchanged across verification. Zero translation endpoint/provider calls; no synthetic translations inserted.

PASS: pre-execution independent review found no blockers; nine focused regressions, ESLint, TypeScript and whitespace checks passed. Application code, architecture, schemas/permissions, dependencies, old seeds/fixtures, cache/provider evidence and local skills are unchanged.

## Repeatable operation

Run from repository root:

```powershell
node scripts/seed-demo-community.mjs --review
node --env-file=.env.local scripts/seed-demo-community.mjs --execute
node --env-file=.env.local scripts/seed-demo-community.mjs --verify
node --env-file=.env.local scripts/verify-demo-community.mjs
```

Review the generated artifact before --execute. Reuse persistent CLI authentication or the already-authorized in-memory fallback in [VS-02 execution](../../supabase/seeds/VS-02-EXECUTION.md); never print credentials or SQL error details. If anyone intentionally changes/moderates a demo row, a subsequent execute/verify can stop on drift; inspect it rather than resetting content. The runner never retries writes.

## Remaining PO evaluation and isolation

NOT_RUN: hydrated/manual browser evaluation, multilingual editorial review and all earlier UX/UI manual acceptance requirements. Keep the UX-04 reading-order note, UX-05 disclosure/fragment focus, UX-02 draft identity and remaining responsive/auth/checklist/admin checks for the final integration gate. localhost:3000 remains running. No browser automation, demo fixture isolation, G1 or deployment performed.

Unresolved: technical fixtures remain visible alongside the demo. The safe isolation proposals above require separate approval; no fixture was deleted, overwritten or unpublished. Two fictional named snapshots are a deliberate coverage limitation, reflecting the two existing trusted student accounts without inventing new Auth identities.
