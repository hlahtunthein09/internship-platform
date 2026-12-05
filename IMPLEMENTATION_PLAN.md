# Student Internship Platform — Vertical Slice Implementation Plan

**Version:** 1.0 (proposed for Product Owner approval)  
**Date:** 2026-12-05 · RRAD hackathon practice  
**Repository:** `hlahtunthein09/internship-platform`  
**Workspace:** `D:\Hackathon\internship_platform`  
**Readiness:** CONDITIONAL GO for feature development; not a production-release approval.  
**Original first slice (historical):** VS-01, now COMPLETED. Current active slice: VS-02, integration pending; no VS-03 authorization.

**Authoritative execution governance (PO-approved, 2026-12-05):** follow AGENTS.md's bounded agent-owned integration sequence after independent review and explicit PO authorization. Human approval does not mean human execution. Existing persistent Supabase CLI login and linked practice project `hbmtgkpmmcttbdglqyqh` are the required execution context, verified before remote writes. No repeated approval for routine commands within one bounded authorization, no automatic project/account switches, no credential exposure, no failed-operation retries without explicit PO authorization. This amendment alone does not authorize database work. Preserve completed VS-01 evidence and one active slice.

## 1. Source of truth and starting evidence

Read local `AGENTS.md`, `PROJECT.md`, `BUILD.md`, and `Rapid_Research_Driven_Agentic_Workflow_v1.md` before the first task. Additionally, read `docs/vertical-slices/index.md` (task registry) and the active vertical-slice record under `docs/vertical-slices/` before implementation; the active record is the primary implementation evidence for that slice. On subsequent tasks, read the active slice, relevant decisions and code only. Latest explicit PO decisions win. PROJECT owns scope and acceptance; BUILD owns current evidence; this plan owns sequence and execution boundaries. Do not silently override conflicts; record and escalate material ones. This plan is an execution proposal, not a new set of approved product decisions.

Basis: PROJECT.md dated 2026-12-02 (PD-01–08, AC-01–08), RRAD v1, prior approved stack discussion, and the operator/Claude reports through Step 07B. GitHub connector returned 404 and public retrieval was unsuccessful; current repository HEAD, complete code, lockfile, local BUILD/AGENTS revisions, and live DB state were NOT independently inspected. The implementing agent must reconcile these locally before edits. No GitHub or database changes were performed in creating this document.

| Item | Evidence / disposition |
|---|---|
| Node 24.19.0, npm 11.5.2, Next 16.5.0, React/DOM 19.3.1 | Reported installed; retain unless a real blocker |
| Supabase SDK 2.120.0 / SSR 0.12.7 | Reported; existing email/password sign-in and protected page observed |
| Tailwind 4.3.5, tw-animate-css 1.4.0, native ESLint flat config | Reported; build/dev/compiled CSS checks pass; only starter UI exists |
| ESLint, TypeScript, build, dev HTTP | Reported PASS after 07B correction; not independently replayed |
| Login persistence, logout, guest denial | Complete behavioral evidence not established; verify in VS-02/03 |
| `components.json` | Unverified after deletion of tailwind.config.ts; check when first editing UI |
| `@tailwindcss/turbopack` | Reported installed; official provenance unverified. Published official guides retrieved recommend PostCSS and document Turbopack PostCSS support. Do not assume the reported webpack-only claim is correct. |
| DB schema, product features, translation, deployment | NOT_VERIFIED / NOT_RUN; no product feature acceptance inferred from starter |
| cacheComponents / partialPrefetching warning | Reported non-blocking; address only if it actually breaks a slice, otherwise defer |

References for the CSS discrepancy: https://tailwindcss.com/docs/installation/framework-guides/nextjs and https://nextjs.org/docs/app/api-reference/turbopack . These are general official guides, not proof of the exact installed future version's behavior.

## 2. Stop scaffolding; use one short preflight

Maximum suggested preflight: 10 minutes, excluding human access/security blockers. This is not another implementation phase. Run read-only inspections first; no blind reinstalls or upgrades.

- `git status --short`, `git branch --show-current`, `git rev-parse HEAD`, `git ls-files`, `npm ls --depth=0`. Record baseline and preserve existing work. Confirm no tracked `.env.local` or secrets. Review package scripts, config, lockfile and relevant docs; do not print secret values. Use `git check-ignore .env.local`.
- Before executing the current custom CSS loader again, inspect its locked package name, version, resolved registry/source, integrity, publisher/repository and corresponding upstream Tailwind/Next documentation or source at that version. For example `npm view @tailwindcss/turbopack@4.3.5 name version repository maintainers dist.integrity --json` is a read-only metadata lookup; it alone does not establish official provenance. Verify against upstream source/release. If provenance cannot be established, stop execution of that loader, report `BLOCKED_SECURITY`, and ask PO to authorize a minimal supported correction. If evidence suggests compromise, isolate workspace and assess credential exposure; do not reuse potentially exposed credentials. No automatic accusation or wholesale rewrite.
- Inspect `components.json`: CSS path should point to actual global CSS; a deleted Tailwind config must not be referenced if the installed shadcn CLI expects an empty v4 config path. Correct only if necessary in VS-01. No need to regenerate existing components.
- Confirm linked practice project `hbmtgkpmmcttbdglqyqh` and account access using the existing persistent CLI login before remote writes. Reuse the PO-confirmed target within the bounded authorization; do not repeatedly request target approval. Inspect relevant schema/migration state through authorized agent commands; use one minimal human fallback only when legitimate permission cannot provide access. Do not inspect credentials or assume an empty DB.
- Reuse reported verification if unchanged; run affected checks at the end of VS-01. Do not spend another hour on generic scaffold verification. No product UI exists yet; do not require checks of nonexistent components.

If no security/provenance blocker and repo/docs match scope, begin VS-01. Missing Google credentials, secondary UI libraries, deployment, and future feature tables are NOT blockers to VS-01 source implementation. They become gates only when the relevant slice requires them.

## 3. Product contract and ordering

Core journey: student finds an external internship resource, explores a company, reads senior experience, translates it, then optionally submits experience for review. P0 is the smallest honest end-to-end demo. P1/P2 extend it only after P0 acceptance and a time check.

| Slice | Priority | Demonstrable outcome | Depends on | AC coverage |
|---|---|---|---|---|
| VS-01 Discovery | P0 | Browse real persisted curated resources and follow source links | preflight | 01, 08 |
| VS-02 Company Knowledge | P0 | Browse companies and approved experiences | 01 | 02, 04, 08 |
| VS-03 Safe Contribution | P0 | Student submits; authorized admin approves; guest reads safely | 02 | 03, 04, 07, 08 |
| VS-04 Translation | P0 | Translate approved content; repeat hits durable cache | 02; verify integrated with 03 | 05, 06, 08 |
| G0 Core demo gate | P0 | Full journey verified and rehearsed | 01–04 | 01–08 |
| VS-05 Community opportunities | P1 | Student shares listing; admin approves; guest finds it | G0 | 07, 08 extensions |
| VS-06 Support Q&A | P1 | Authenticated question and reply; guests read; reporting/removal | G0 | 04, 07, 08 extensions |
| VS-07 Company suggestions | P1 | Student suggests; admin reviews and creates/links company | G0 | 07, 08 extensions |
| VS-08 Preparation | P2 | Curated prep resources; optionally tips/checklist | G0 + time review | feature checks |
| VS-09 Support directory/guidelines + remaining localization | P2 | Dated guidance and contacts; richer locale/filter coverage | G0 + time review | feature checks |
| G1 Release/demo handoff | required | Freeze, evidence, synthetic demo, deployment or local fallback | completed scope | 01–08 retest |

Proposed resolution of PD-07/PD-08 overlap: include minimum experience approval in VS-03 P0; never publish pending experience by default. Full admin tooling/reporting is P1 but real public release is blocked until required reporting/privacy/moderation is complete. Proposed UI minimum: English default plus EN/MY/TH navigation and implemented core user-facing strings incrementally (next-intl in VS-01); extended localization P2. Basic resource/company search is included P0; advanced filters P2. Confirm these choices at plan approval; they do not change the approved product vision.

Explicit exclusions: automatic external listing aggregation, in-app applications, employer/advisor accounts, private internship journal, LMS, AI contract analysis/career advice, real-time messaging. Do not invent university approval, contact details, job availability or student experiences.

## 4. Implementation contract shared by every slice

**Vertical slice = UI + request boundary + validation + authorization + DB + tests + real behavior.** Do not build every table or every page in advance. Add a migration only when its feature needs it. Evolve the existing root `app/`, `components/`, `lib/` layout; no src migration or empty architecture scaffolding. Candidate paths below are proposals, adjust to actual local conventions and record deviations.

- Next App Router, TypeScript, Tailwind/shadcn, existing Supabase SSR auth. Use Server Components for reads; route handlers or server actions for mutations, thin and delegated to feature-local server services. Suggested `lib/features/<feature>/{schemas.ts, service.server.ts, dto.ts}` and `components/<feature>/` only when justified. Server-only import boundaries; no privileged client in browser bundles. No ORM, queue or new service layer framework.
- Preserve existing cookie/session refresh. If integrating next-intl, use one composed proxy and official compatibility guidance; do not create competing middleware. Keep login/callback/protected paths and redirects correct. Prefer minimal locale routing strategy compatible with existing auth (cookie-based locale without URL prefixes is a proposed simplification if local docs allow). Verify request-specific cookies/auth are not improperly cached under Cache Components. Do not globally cache user-specific data.
- Install dependencies just in time, only from verified official packages, pinned by lockfile. next-intl 4 for first localized UI, Zod 4 for validation when input arrives (VS-01 search/VS-03 writes); React Hook Form 7 only when useful in VS-03; Vitest for focused contract tests at first slice; Prettier only if needed/agreed. Never batch-upgrade unrelated packages. Use npm, not Bun; no force or legacy-peer-deps.
- Proposed DB boundary (reconcile with local BUILD): Supabase SQL migrations in `supabase/migrations/`; application tables have RLS enabled and direct anon/authenticated grants revoked if using server-mediated access. Use existing verified session client to authenticate; a separate server-only privileged client for app data with explicit actor/role/ownership and visibility checks (RLS bypass means service authorization is mandatory). Do not let user cookies override the privileged client's intended credentials. If local canonical design uses direct RLS, do not mix models silently; escalate. Never trust client-supplied author ID, role, approval state, cache key or visibility. Explicit column selects and public DTOs; no raw DB rows, private profile joins, session claims or service keys in responses.
- Schema: UUID keys, FK/check/unique constraints appropriate to data, UTC timestamps; indexes for actual list/relationship queries. Validate inputs, cap lengths, restrict links to http/https and render safely. Use plain text content (no raw HTML). Unknown eligibility stays unknown; source/date displayed. Consistent 400 invalid / 401 unauthenticated / 403 forbidden / 404 missing or invisible / 409 conflict when relevant / sanitized 500 failure. Never include internal SQL, provider response secrets or PII in errors/logs.
- Migrations/seeds: prepare CLI-compatible plain PostgreSQL SQL and obtain independent review plus explicit bounded PO integration authorization identifying the target and exact operations. The implementation agent then verifies linked project/account access, inspects pending migrations and dry-runs them, applies only authorized pending migrations, executes reviewed authorized seeds and records actual constraints, RLS/grants and row evidence. Reuse persistent CLI login and explicit remote targeting; do not introduce unnecessary clients or authentication wrappers. No remote reset, destructive DDL, blanket grants or real student data. Applied migrations remain immutable; use a reviewed forward correction when authorized. Real DB smoke includes relevant negative permissions with actual authorized contexts; mocks alone are insufficient. Classify access blockers per AGENTS.md; human execution is a minimal fallback when agent permissions genuinely prevent execution. Code-only status is not acceptance.
- Public anonymity: retain author internally only for necessary authorization/moderation, warn that text may identify the writer and admins may access identity. Public response contains `Anonymous student` and no author UUID, email, name, profile link or identifying metadata. Test HTML/RSC/JSON and translation response, not just visible text. Use synthetic test accounts and content only.
- UI: accessible labels, keyboard navigation, clear empty/loading/error/success states, responsive layout. Reuse starter components; remove starter tutorial and raw claims from user-facing product screens when those screens are replaced. Do not redesign shared components unrelated to task. Do not add dead menu links or pretend unimplemented features work.

### Human vs agent

Implementation agent owns implementation, corrections and the complete reviewed, PO-authorized integration execution sequence in AGENTS.md. ChatGPT Work performs independent local source review and focused verification when permissions allow; ChatGPT Project owns planning, architecture, evidence assessment and coordination; Codex is backup implementer. PO retains material decisions, execution authorization and final acceptance, plus human-only provisioning/billing/permission steps when necessary. Reuse existing persistent CLI authentication; never switch accounts/relink automatically or ask for credentials in chat. Do not ask PO to run each routine command when agent permissions suffice. One bounded authorization may cover the entire sequence; platform permissions and explicit retry rules still apply. No browser automation or new paid service without approval. Missing access blocks affected operations; continue independent authorized work and use legitimate permission or one minimal fallback rather than a retry loop.

## 5. Slice specifications

### VS-01 — Internship Discovery Hub (curated resources)

**User story:** A student can browse/search a directory and open an external source without signing in. This is the first usable product feature, not a landing-page-only task.

Scope: Replace starter homepage with minimal branded home/navigation and a working discovery link; implement `/resources`, responsive cards/list with title, description, category, source URL and checked/source date. Basic text search and category filter; empty state and failure state. Do not add dead links to future modules. Implement minimal localized shell and resource labels (EN/MY/TH) using approved next-intl approach, preserve auth routes; dictionaries for real UI strings only. No admin resource CRUD in this slice; operator-curated seed is sufficient.

Data: `resources(id,title,description,category,source_url,source_checked_at,is_published,created_at,updated_at)` or equivalent approved local model. Add only resource migration and constraints. Seed 4–6 safe examples, clearly label synthetic records or use verified real resource links with dates; do not imply current job availability. Public DTO includes only display fields; list/search only published rows, bounded results, parameterized SDK queries, safe URL. Candidate `GET /api/resources` only if BUILD requires API; otherwise server component calling same service is enough. No duplicate endpoint solely for architecture aesthetics.

Order: inspect and validate loader/config; install only needed locale/validation/test dependencies; write migration + seed, read service + DTO, UI, tests; checkpoint for independent review and bounded PO authorization, then agent application where permitted; verify real DB; browser test homepage/resource list, filters, locale switch, existing login reachability. Test invalid filter, unsafe URL rejection, hidden record excluded, empty list, DB unavailable/error sanitized, guest direct table access denied under selected model. Record actual persisted data and route responses. This original VS-01 sequence is historical; do not reopen the accepted slice.

Exit: AC-01 demonstrably works, related AC-08 checks pass, previous auth/build not broken, no fake data fallback. AC-07 write persistence not claimed until a product write is tested. **Stop after VS-01.**

### VS-02 — Company Knowledge Base (read)

**User story:** Student opens a company profile and reads published senior experiences with provenance and eligibility uncertainty.

Implement `/companies`, `/companies/[id]` with search, company description, sector/location, optional source and internship context; use explicit unknown states. Show dated student-reported experience, original language, role/period and anonymous/display label. Add `companies`, minimal `profiles` and `experiences` migrations as needed; `profiles` refers to auth user; role attributes not authorization. Suggested experience fields: company FK, internal author FK, public anonymity flag, title/body, source_language, internship role/period, moderation status (pending/approved/rejected/hidden), version, timestamps. Seed synthetic companies and approved/pending/hidden examples tied to test users through PO-approved process. Do not introduce real PII or claim current acceptance.

Public service filters approved experiences on both list/detail; missing or hidden target yields 404 (or omitted). Never serialize internal author ID or entire profile; named attribution uses explicit safe display name only. Tests inspect DTO, HTML/RSC or JSON for leakage; guest can read, pending/rejected/hidden absent, invalid company ID rejected, missing company 404. Check login refresh/logout/guest `/protected` manually here if not yet done; record actual outcomes. Add company navigation when it exists. No contribution UI or admin mutation yet. Exit AC-02 and read-side AC-04/08.

### VS-03 — Authenticated experience contribution + minimal moderation

**User story:** Senior submits identified or publicly anonymous experience; it stays pending until an admin approves; student can see own status; public readers see only approved content.

Implement experience form from company detail, validation, success/pending feedback, own-submission status, minimal admin review screen (e.g. `/admin/experiences`) and approval/rejection/hide actions. Use `POST` route handlers or server actions consistent with BUILD; derive actor from verified server session. Add `admin_memberships` table separate from editable profiles; PO provisions synthetic admin via controlled SQL/dashboard; user cannot promote self. Enforce moderation transition constraints and conditional atomic updates (stale/double decision rejected), status default pending, server-derived author. Include privacy notice and no confidential third-party information. Do not add rich admin dashboard, full profile system, company accounts or edit/delete UX unless necessary for accepted contract. If editing is later allowed, bump version and re-moderate; do not silently make edits public.

Tests: guest cannot submit; invalid body/company/URL or spoofed author/status rejected; valid submission persisted after restart; student A cannot inspect B private row or approve; admin can approve/reject/hide, race/stale action fails safely; pending content excluded from public and translation; anonymous approved content contains no author identifiers across HTML/JSON/RSC; named display only safe explicit fields; session persistence/logout/guest denial. Use real synthetic guest/student A/student B/admin contexts, not just client-side hiding. When VS-03 is separately authorized, the implementation agent runs reviewed PO-authorized migrations and focused integration checks; PO retains final acceptance and manual user-journey assessment. Exit AC-03/04/07/08. If admin provisioning blocked, pending must remain nonpublic; record limitation and do not call full P0 contribution PASS.

### VS-04 — Real on-demand content translation and persistent cache

**User story:** Guest or student translates approved original content to Burmese/Thai (and provider-supported configured languages), sees translation label and can switch back; repeat uses cache.

PO prerequisite: Google Cloud Translation Basic v2 project/API enabled, server-only restricted credential, billing/quota acknowledged. Agent prepares `.env.example` variable names only, no keys, and server-only provider adapter; smoke request with synthetic text and verify response before feature completion. Official reference https://cloud.google.com/translate/docs/basic/translating-text . Do not use fake translation or expose key to client. If provider unavailable, original remains readable; mark AC-05/06 blocked, require PO scope decision for demo.

Add translation control to experience detail; preserve original immutable text and label machine translation. Server accepts content ID and allowed target only, loads current approved source itself; no arbitrary guest text proxy. Use `translations` and usage/rate tracking storage as needed. Cache uniqueness includes entity type/id, source version or deterministic source hash, normalized target, provider/version; store translated text and timestamps. Check visibility before cache lookup, before returning cached/fresh value and before persisting after provider call; source changes invalidate via version/hash, hidden content cannot be translated or served. Concurrent misses must not corrupt cache; atomic cache uniqueness and quota reservation; bound duplicate external calls or document concurrent-miss behavior and demonstrate budget caps. Use plain text provider format, safe rendering, timeout, no automatic retries. Proposed caps if local BUILD agrees: 2,000 source chars, 8 seconds, global 300 requests/hour and 20,000 uncached chars/day, enforced server-side with atomic durable counter, provider quota as second boundary. No sensitive profile/identity sent to provider.

Tests: genuine EN→MY/TH or alternate supported language, original unchanged, second same version/target returns persisted hit with no extra provider invocation (instrument counter), restart retains hit, changed source misses old cache, hidden/pending ID denied, invalid language/input denied, provider timeout/error and quota limit preserve original, concurrency/atomic budget checks. Mock deterministic failures in automated tests; actual provider call required for AC-05. Review translation quality manually, especially Burmese. Exit AC-05/06 and related 04/08.

### G0 — P0 acceptance and freeze decision

Walk AC-01–08 in §7 against real synthetic DB and current app. Run all common checks, production start + route smoke, and manual core journey. Report pending items honestly. Review remaining time; no P1/P2 until core works or PO explicitly accepts reduced demo contract. In a short event, stop after G0 and spend remaining time on demo reliability.

### VS-05 — Community opportunities (P1)

Add student share form, pending listing persistence and admin approval; public `/opportunities` with source link, requirements, date/deadline or unknown, freshness label and basic search. Add only needed table, reuse moderation/identity boundaries. No scraping or internal applications. Validate URL and date, prohibit self-approval, hide pending/expired status as specified (never claim active), report unsafe content or use shared reporting added here. Guest write denied; public anonymity safe; persistence/visibility/admin tests. Publish only after approval. End-to-end UI → SQL → admin → guest.

### VS-06 — Internship Support Center Q&A (P1)

Add `/support` discussion list/detail, authenticated question/reply, public reading, post-moderation and report/hide workflows. New discussions/replies/reports tables only as needed; validate parent and actor; post-moderation means published unless hidden, not approval workflow. Reuse public-safe identity DTO. Reports restricted to authorized reporter/admin; prevent public disclosure of reporter. Admin can review and hide abusive content; hidden parent hides replies as appropriate; no harassment/doxxing/confidential data, no guarantee of school intervention. Test guest denial, cross-user private/report isolation, anonymous responses, report/hide visibility, persistence. Do not promise emergency or legal assistance. Translate only supported approved/visible content if explicitly extended with equivalent cache/privacy gates; otherwise state translation unavailable for this slice.

### VS-07 — Company suggestions (P1)

Add suggestion form and pending review list; authorized admin approves by creating or linking company with explicit duplicate handling, rejects with safe status feedback; atomic transition prevents duplicate creation. No employer self-management. Test invalid URL/name, pending invisibility, role spoof/guest denied, duplicate/stale action, persistent resulting company. Reuse existing moderation/report services only when actually shared.

### VS-08 — Preparation Center (P2)

Add curated preparation materials with dated sources, optional senior tips with post-moderation/reporting, then readiness checklist if time. Personal checklist may use local storage for a clearly labeled device-local experience or durable per-user state if canonical design requires it; PO approves choice before implementation. Do not pretend local storage syncs accounts. No full LMS. Test source links, empty states, anonymous privacy and ownership if persisted. Split into separate mini-slices if timebox exceeded.

### VS-09 — Support guidance/contacts and localization expansion (P2)

Add verified support guidelines/contact directory with source/date and unknowns; never fabricate official advisor contacts, university policy or eligibility. Complete core UI translation coverage and extended filters where needed. Add only required data tables if not adequately represented by curated resources. Verify locale fallback, text length/layout, privacy, links and source attribution. Do not broaden to all languages automatically.

## 6. Per-slice execution and verification protocol

1. **CHECK**: identify active slice, acceptance, Git HEAD/status, dependencies and actual human-only prerequisites; read only relevant code. Verify expected linked project/account access before remote writes. Classify conflicting instructions, missing access or security issues per AGENTS.md; stop affected operations, or the task for a task-wide blocker, with exact evidence. Continue independent authorized work where safe.
2. **PLAN**: short file/change outline, test cases and expected user journey. No multi-page per-feature ExecPlan unless risk requires it. One active slice. PO authorizes slice; scope drift requires explicit approval.
3. **IMPLEMENT**: narrow diff; complete one real path before optional polish. Migration and seed only for active slice. Keep previously verified behavior. Never discard dirty work, silently disable tests, hard-code fake results or switch architecture to pass.
4. **VERIFY**: select focused checks proportional to the active feature and its risks: lint, TypeScript, applicable tests/build and HTTP/manual checks only when needed. Do not repeat unchanged successful checks; preserve deferred Vitest troubleshooting. Reuse the existing server when appropriate; start/stop only authorized agent-owned processes. No browser automation. After authorized agent integration execution, verify actual DB behavior and relevant distinct identities. Inspect rendered data and security/error behavior, not HTTP 200 alone. Record commands, exit codes and negative cases; compilation/mocks are not real DB/provider evidence.
5. **REVIEW**: independent first-pass read-only review for authorization/anonymity/migrations/translation risks; corrections stay within the active slice. Never self-certify unresolved high-risk findings. No retry of a failed operation without explicit PO authorization, even after a changed condition. Classify operation-specific, task-wide, security, optional-tooling and sandbox/network blockers per AGENTS.md. Stop affected operations and continue independent authorized work where safe; task-wide blockers or 15 minutes without meaningful progress require preserving work and reporting. No sandbox bypass or unrelated correction loops.
6. **CHECKPOINT**: update the active vertical-slice record with baseline HEAD, changed files, migration identifiers/target, actual commands/outcomes, evidence sources, limitations, blocker classification and next action. Preserve BUILD.md and completed-task historical evidence. Distinguish `PASS`, `FAIL`, `PARTIAL`, `BLOCKED`, `NOT_RUN` and `DEFERRED`; annotate required human action or security blockers as applicable. PO accepts before the next slice. Commit/push/merge/deploy only when explicitly authorized.

Suggested report (copy to BUILD, concise):

```text
Slice / status / HEAD:
User journey implemented:
Files + migration + dependency delta:
Actual checks (command, exit, result, test count):
DB target and execution evidence (redacted):
Manual acceptance (who, what, outcome):
Security/negative cases:
AC mapping and limitations / NOT_RUN:
Remaining warnings / blocker / next exact human action:
Verdict and stop:
```

## 7. P0 acceptance matrix (from PROJECT.md)

| AC | Expected evidence | Owner/slice | Initial |
|---|---|---|---|
| AC-01 | Seeded persisted directory, search/filter and working original link | VS-01 PO+agent | NOT_RUN |
| AC-02 | Company profile and approved experience visible with provenance | VS-02 | NOT_RUN |
| AC-03 | Authenticated submission persists with intended pending/approved visibility | VS-03 | NOT_RUN |
| AC-04 | Anonymous public UI and payloads exclude identity/metadata; translation too | VS-02/03/04 | NOT_RUN |
| AC-05 | Real provider labeled translation; original unchanged; failure fallback | VS-04 | NOT_RUN |
| AC-06 | Durable cache hit avoids provider call; changed source not stale | VS-04 | NOT_RUN |
| AC-07 | Successful write survives reload/restart and uses actual DB | VS-03 | NOT_RUN |
| AC-08 | Guest/unauthorized/invalid mutation rejected, no unintended write or secret leak | all relevant slices | NOT_RUN |

Manual demo sequence: open resources as guest → source link → company profile → approved anonymous experience → translate and repeat → sign in test student → submit pending experience → sign in test admin → approve → guest reads approved content without identity → verify reload persistence. Keep separate test browser sessions or use manual sign-out/sign-in; no real personal records. Do not claim unverified placements or official university endorsement.

## 8. Time budget, actual event and reusable starter

Practice elapsed time already exceeded original setup budget; do not assume remaining hours. Proposed feature implementation timeboxes for a prepared 8-hour event (estimates, not promises): VS-01 35m, VS-02 40m, VS-03 65m, VS-04 50m, G0 30m = 220m; optional P1/P2 only from remaining implementation allocation. Protect at least 50m verification, 50m demo/submission, 20m contingency in an 8-hour RRAD day. Actual time may require dropping P1/P2 or explicitly revising P0. Cut polish, extended filters, ancillary pages before safety gates. Timeboxes include code/review/slice checks but depend on provisioned services. Human controls clock. Google setup can be handled by PO in parallel with VS-01/02 only if team capacity permits; not a blocking agent task.

**Reusable pre-event starter:** after current foundation and package provenance validated, extract a separate generic template, not this product's completed features. Pin Node/npm + lockfile; Next/React/TS/Tailwind/shadcn/Supabase SSR auth, native ESLint, env example, next-intl skeleton, Zod/RHF/Vitest only if verified; optionally basic layout and migration workflow. Include fresh-clone `npm ci`, lint, typecheck, build, dev smoke, login/logout/negative access checks and setup README. No real credentials, test account passwords, production DB identifiers, user data, or product-specific code. Verify from a separate clean copy before relying on it. Do not build this template now at the expense of current feature development. Check actual event rules on pre-existing templates/code and disclose prior work; if prohibited, use allowed starter/manual setup only. Target 10–15m event-day setup, not guaranteed. Avoid unpinned upgrades during event. Keep local demo fallback.

G1: synthetic data only; validate deploy provider/event eligibility, configure URL/redirect/env manually, run deployment smoke if permitted. Public release with real students requires reporting/removal, moderation, privacy, admin checks, quotas/abuse controls, policy review and operational support. A hackathon demo does not authorize production release. Freeze code and rehearse backup local demo; record blockers and actual evidence.

## 9. Historical VS-01 first-agent instruction — do not reuse for current authorization

The following original prompt is preserved for history. VS-01 is completed. Its PO-execution fallback is superseded by AGENTS.md's authorized agent-execution model; current work follows the active slice and current bounded authorization.

> Read AGENTS.md, PROJECT.md, BUILD.md, the RRAD workflow, and IMPLEMENTATION_PLAN.md. Reconcile the plan with actual local repository state. The Product Owner authorizes VS-01 ONLY, subject to the short preflight in §2. Do not repeat Steps 01–07 or migrate the stack again. First establish provenance of the reported custom Tailwind loader before executing it. If unverified, stop and report BLOCKED_SECURITY with the smallest safe correction proposal; do not install or run unknown packages. If preflight passes, build the actual Internship Discovery Hub vertical slice (localized minimal home/navigation, resource directory/search, validation, SQL migration/seed, server read service, safe public DTO and tests). Add only dependencies needed now. No future tables or features, no provider/dashboard automation, no remote DB write without explicit PO approval, no browser automation, no forced installs, no destructive Git operations, no commit/push. Follow the migration handoff, verification protocol, and AC-01/08 checks. If PO must apply SQL, stop with exact file, target verification and instructions. After resumption verify real DB and manual implemented UI; update BUILD with actual evidence and verdict. Do not begin VS-02. Keep report concise and distinguish NOT_RUN from PASS.

**Approval choices to confirm when starting VS-01:** this sequencing; minimal P0 approval in VS-03; incremental EN/MY/TH UI/basic search; proposed local architecture subject to existing BUILD; translation caps subject to local design. No consequential conflicting decision is implicitly approved by this document. Later slices remain proposed until individually authorized.
