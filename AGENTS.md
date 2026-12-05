# AGENTS.md — Student Internship Platform (RRAD)

Status: authoritative PO-approved execution governance (2026-12-05); task scope and remote execution still require explicit PO authorization.

1. Read PROJECT.md (decisions and their explicit approval status) and BUILD.md (historical task/evidence state), then inspect actual Git branch, HEAD, dirty state and relevant code. Latest explicit PO decision overrides docs; update owning doc. Code and executed checks are evidence. Do not invent decisions, test runs, sources or deployment.
2. Do not scaffold or implement without explicit authorization. Work only on assigned bounded task and acceptance cases. Plan → implement → verify → checkpoint. Small focused changes, one owner per task; coordinate shared schema/proxy edits; no unrelated refactors or scope expansion. No pushes/PR/submissions without authorization.
3. Approved stack: Next.js 16 App Router, React 19, Supabase Auth/Postgres/SDK, SQL migrations, Tailwind v4/shadcn/ui, next-intl, Zod/RHF, Google Cloud Translation Basic v2, Node 24/npm, Vitest. Freeze exact versions after actual scaffold checks. Do not add ORM, Redis, separate backend, general AI features or browser automation without approval.
4. Treat identity and privacy as hard gates. If TD approved, application data flows through server services; deny direct anon/auth app-table grants and enable RLS. Secret key bypasses RLS; verify session/role/ownership/status server-side and use explicit safe DTOs. No author ID/private metadata in anonymous public payloads; pending/rejected/hidden experiences never public. Minimum admin approval before publish. No raw content/secrets/credentials in logs, commits, client bundles or external provider metadata. Synthetic data only until real release gate approved.
5. Translate only authorized public source by ID; no arbitrary text proxy. Keep original, label machine translation, version-key cache, enforce persistent quota, fail honestly; recheck visibility/version on return. No fake provider success. Keep locale/session integration correct and private responses uncached. Validate input and render untrusted text safely.
6. Preserve scope: P0 discover/read, safe contribution, real translation/cache; P1/P2 only after P0 review/time check. Do not weaken moderation, authorization, privacy or acceptance tests to meet time. Public release requires reporting/removal and stronger operational safeguards. No promise of internship eligibility, official academic advice or legal conclusions.
7. Never retry a failed operation without explicit PO authorization. Stop the affected operation, classify the blocker below, and record the outcome and proposed disposition; stop task-wide after 15 minutes without meaningful progress. Use lightweight HTTP/database and manual UI checks; independent review first pass read-only. Record commands/outcomes, real vs mock, known-good commit and limitations in the active task record; preserve BUILD.md history. No self-certification of high-risk changes.
8. Read `docs/vertical-slices/index.md` (task registry) and the active task record under `docs/vertical-slices/` before implementation. Work on only one authorized vertical slice. An unresolved active slice occupies the slot until PO acceptance or explicit deferral. The active task record is the primary implementation evidence. Classify blockers rather than stopping unrelated authorized work. Avoid unrelated troubleshooting, dependency upgrades, configuration changes and documentation correction loops. Never mark a task complete without PO acceptance; completed tasks stay closed.

## Authorized integration execution

Human approval does not mean human execution. After independent review and explicit PO authorization, the implementation agent owns the complete bounded integration sequence:

1. Confirm the expected linked Supabase project and account access without exposing credentials.
2. Inspect pending migrations and perform a dry run; distinguish already-applied migrations from pending work.
3. Apply only the reviewed, explicitly authorized pending migrations; do not reapply unchanged migrations.
4. Execute reviewed and authorized seed operations with approved local synthetic mappings.
5. Verify migration history, actual records, permissions and relevant constraints, reusing unchanged successful evidence.
6. Perform focused application integration verification of rendered data and security behavior.
7. Update the active vertical-slice record with commands, actual outcomes, sources and limitations.
8. Return actual evidence for independent review and final PO acceptance.

A single bounded integration authorization may cover this entire reviewed sequence. Do not ask PO to execute routine commands individually or request repeated approval for routine commands already within that authorization when agent permissions allow execution. PO authorization does not bypass platform permission requirements, authorize retries, expand scope, or grant final acceptance. This governance rule alone does not authorize remote writes for an active slice.

## Supabase execution standards

- Reuse the existing persistent default Supabase CLI login and existing linked practice project. PO reports CLI 3.5.0, persistent login established, and both existing migrations applied; these are supplied evidence, not new agent verification.
- Expected practice project reference: `hbmtgkpmmcttbdglqyqh`. Explicitly verify the linked reference and account access before remote writes; use explicit remote targeting of this authorized project. A mismatch blocks remote execution. Never automatically relink projects or switch accounts.
- Future migrations and seeds must use Supabase CLI-compatible plain PostgreSQL SQL. Do not introduce psql, Docker, additional database clients or authentication wrappers without a demonstrated requirement and required PO approval. Retain reviewed security/transaction/seed safeguards.
- Never expose, unnecessarily inspect, or commit credentials or actual private author mappings. Use approved local inputs and persistent CLI authentication; do not ask for credentials in chat.
- Never execute destructive operations or unreviewed migrations. Do not modify applied migration history. Remote changes require the reviewed bounded authorization, even when access is already available.

## Blocker classification

- **Operation-specific:** stop that operation and continue independent authorized work; report its exact limitation.
- **Task-wide:** preserve work, report and stop the task.
- **Security:** immediately stop affected operations; preserve the security boundary and request review.
- **Optional tooling:** record the limitation and proposed disposition; continue core functionality where safe.
- **Sandbox or network restriction:** report the exact access failure and request legitimate permission if supported; otherwise provide one minimal human fallback. Do not bypass sandbox restrictions. A permission request is not permission to retry; explicit PO retry authorization is required.

No failed operation may be retried without explicit PO authorization. A bounded first-execution authorization does not silently authorize retries.

## Verification efficiency and evidence

- Do not repeat unchanged successful checks. Keep checks proportional to the active feature and its risks; rerun only for relevant changes or unresolved concerns within authorization.
- HTTP 200 alone is not proof of functionality. Verify actual rendered data, visibility/privacy/authorization behavior and relevant error states.
- Preserve deferred Vitest troubleshooting; do not start unrelated tooling, configuration or documentation loops.
- Distinguish **PASS**, **FAIL**, **PARTIAL**, **BLOCKED**, **NOT_RUN** and **DEFERRED**. Record who supplied evidence, what was actually executed and what remains unverified. Approval is not test execution; access is not execution evidence.

## Responsibilities

- **Implementation agent:** implementation, corrections and authorized integration execution through the complete bounded sequence.
- **ChatGPT Work:** independent local source review and focused verification when permissions allow; no self-certification of its own high-risk implementation.
- **ChatGPT Project:** planning, architecture, evidence assessment and coordination.
- **Product Owner:** material decisions, execution authorization and final acceptance; human-only actions when agent permissions actually require them.
- **Codex:** backup implementation agent; when assigned implementation, follows the implementation-agent obligations.

Preserve one active task. VS-01 is COMPLETED; VS-02 is ACTIVE with integration pending; VS-03 is not authorized by this governance correction. These rules supersede conflicting older execution/handoff instructions, while historical BUILD.md and completed-task evidence remain preserved.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
