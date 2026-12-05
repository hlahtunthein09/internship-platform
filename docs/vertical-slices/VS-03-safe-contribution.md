# VS-03 — Safe Contribution and Moderation

Status: COMPLETED — PO accepted for the controlled hackathon prototype; VS-04 authorized. Historical execution record follows; PO authorized implementation, reviewed migration and synthetic practice integration. Baseline main: 9ab6da0b4b8b6c40cd8c17a9e8ac83072bd0cd60; initially clean. VS-02 accepted for controlled prototype; VS-04 not started. PO subsequently authorized commit and push to main for review; final acceptance remains pending.

Plan: (1) strict submission/moderation schemas and DTOs; (2) admin_memberships and service-only transactional submit/moderate SQL functions; (3) verified-session services and thin JSON routes; (4) basic separate client UI; (5) focused review before migration, dedicated synthetic students/admin, real HTTP/database/security/restart checks, lint/typecheck and focused unit tests.

Contract: POST /api/companies/:id/experiences accepts body, originalLanguage, isAnonymous, optional occurredPeriod and displayName (required for named attribution). Receipt is id/status=pending. GET /api/me/experiences and /:id are owner-only. GET /api/admin/experiences?status=pending and PATCH /:id require DB membership; PATCH accepts action, expectedStatus, expectedVersion. Pending→approved/rejected, approved→hidden only; stale/illegal decisions return 409. Public DTOs remain unchanged. Named attribution is the validated explicit profile-name snapshot; author/role/status cannot be supplied. No owner edit/delete flow.

Acceptance: guest/CSRF/input rejection; verified actor and persistent pending; cross-user isolation; DB-backed admin gate/atomic stale/race rejection; approve/reject/hide visibility; anonymous/name safety in JSON/HTML/RSC; direct anon/authenticated table/RPC denial; restart persistence and session/logout. Actual results below.


## Implementation and review

Added migration `20261205020000_safe_contribution.sql`: admin membership RLS/revoked unprivileged grants; service-only invoker submission/moderation functions; minimal service insert/profile-name/status grants. Submission derives actor from verified server getUser, validates strict input, creates/updates only own profile, snapshots named attribution and inserts pending atomically against a published company. Moderation rechecks DB membership and conditionally updates expected status/version; existing version/moderation trigger remains unchanged. No applied migration edits or permission weakening.

Thin routes delegate to `lib/features/contributions/service.server.ts`. Own/admin DTOs exclude author identity/profile joins. Same-origin JSON mutation boundary rejects missing/foreign Origin, cross-site requests, malformed/oversized payloads and unknown identity/role/status fields. Private JSON is no-store. Basic form, owner list and admin list use `client.ts` plus exported DTO/input types; the final UI can replace components without rebuilding business logic. EN/MY/TH dictionaries cover new labels/notices/errors. Existing company read predicates/DTOs remain intact.

Independent read-only reviewer found no material blocker in migration/services/routes before apply, provisioning before execution, or final UI/CSRF/localization changes. No reviewer remote execution or duplicated runtime testing. Final review still includes PO user-journey assessment.

## Actual verification — controlled synthetic project

Target `hbmtgkpmmcttbdglqyqh`; established DPAPI PAT recovered only into invoking processes and removed afterward. No token output, reinstall/relink, login-file/grant workaround or new infrastructure. Two dedicated synthetic students and one admin created through supported Auth APIs with trusted app_metadata; only exact trusted admin receives membership. Passwords are retained solely in ignored `.env.vs03.local` (ignore confirmed), never in source/logs.

| Command/check | Result |
|---|---|
| `supabase db push --remote=hbmtgkpmmcttbdglqyqh --skip-vault --dry-run` | PASS exit 0; only new VS-03 migration pending |
| Same db push with `--yes` instead of dry-run | PASS exit 0; only reviewed VS-03 migration applied, no old migration/seed/vault replay |
| Focused remote SELECT | PASS: new migration history present, membership RLS true, one admin membership, anonymous membership SELECT/authenticated INSERT and unprivileged RPC execution false |
| `node --env-file=.env.local scripts/vs03-accounts.mjs` | PASS exit 0; dedicated accounts/membership and ignored local credentials |
| `node --experimental-strip-types --test tests/contributions-contract.test.mjs` | PASS 4/4: strict input/name/code-point length, transitions, DTO identity omission, same-origin boundary |
| `node --env-file=.env.local --env-file=.env.vs03.local tests/contributions-integration.mjs --restart-check` | PASS exit 0; 10 real synthetic integration groups including owned-server restart and resume |
| Integration security | PASS: guests 401; missing/foreign origin 403; invalid/content-type/oversized/spoofed payload 400; unpublished company 404; verified authorship/persisted pending; B cannot read A private detail; metadata role spoof cannot moderate; queue excludes identity |
| Integration moderation/public output | PASS: approve/reject/hide, named snapshot, anonymous literal, stale status/version 409, concurrent decisions exactly one 200/one 409; pending/rejected/hidden absent publicly; exact synthetic author IDs absent JSON/full HTML/RSC |
| Direct Data API | PASS: anon and authenticated table reads, experience insertion, self-promotion, both RPCs and embedded joins rejected 42501 |
| Persistence/session/UI | PASS: original body/status persisted in DB; hidden/rejected/approved statuses survived real app restart; session refresh succeeded and logout returned own API to 401; form/own/admin server output and public privacy checked |
| `node --env-file=.env.local --env-file=.env.vs03.local tests/contributions-locales.mjs` | PASS exit 0; matching dictionary keys and 9 authenticated server-output checks across EN/MY/TH, no missing-message/private-ID output |
| Installed TypeScript `tsc --noEmit` and affected-code ESLint | PASS exit 0 after relevant source/localization changes; new locale test ESLint also exit 0 |

Initial unit invocation was expected FAIL for absent contract modules before implementation. Initial real integration stopped before submission because Next dev normalized request.url to localhost while incoming Origin/Host were 127.0.0.1. Focused guest diagnostics identified 403 vs expected 401; reviewed fix binds exact Origin to actual Host+scheme, ignores forwarded-host and retains cross-site rejection. The subsequent full integration passed. No ambiguous write retried, no unrelated troubleshooting or Vitest work.

## Review disposition

No material functional/security blocker in observed controlled-prototype checks. Interactive hydrated browser clicks, production build/deployment/proxy verification and bilingual linguistic review are NOT_RUN; server HTML/RSC/API checks are not claimed as final browser evidence. Existing company instant/prerender and cacheComponents/partialPrefetching diagnostics remain deferred, without reopening VS-02 or changing framework configuration. Synthetic data only; no public-release claim.

App last observed running at http://127.0.0.1:3000. Entry points: company detail → contribute, /my/experiences, /admin/experiences. Demo credentials are local only in .env.vs03.local. PO authorized this review checkpoint commit/push; existing verification evidence is reused. VS-04 not started. Return for focused review and PO acceptance.

Changed files: contributions feature modules, thin API routes, basic contribution/owner/admin UI, company/nav links and session-proxy API delegation; reviewed migration; synthetic account provisioning; three focused test files; three locale dictionaries; brief active-state/acceptance updates to existing AGENTS/PROJECT/plan/registry/VS-02 record plus this task record. BUILD/research history preserved.
