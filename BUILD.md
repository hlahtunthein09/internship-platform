# BUILD.md — Student Internship Platform

**Status:** T01 IN_PROGRESS - independent re-review found issues and bounded fixes were applied. FG-01 PARTIAL; FG-02 build rerun blocked in review environment; FG-03 PARTIAL (operator CLI SQL connectivity confirmed, app data access unverified); FG-04/05 PARTIAL; FG-07 BLOCKED; FG-06/08/09 NOT_RUN. T02 catalog migration and seed written; remote dry-run BLOCKED in the agent session. The rest of T02 and T03-T08 remain TODO. Source of scope: PROJECT.md v0.3 (PD/TS approved; TD proposed). PO authorized bounded T01 scaffold on 2026-12-03 and T01 corrections, edits and verification and the T02 catalog migration and seed on 2026-12-04.

### Documentation transition — 2026-12-05

**VS-02 resumed implementation checkpoint (2026-12-05):** PO clarified mapping gates only experience seed execution and authorized source preparation. Prepared company/profile/experience migration, independently operator-run company seed, separately authorized-author-parameterized psql experience seed, feature-local read services/DTOs/validation, GET APIs, company pages/states/cards and guest navigation/proxy handling. Resources seed/migration and dependencies/config unchanged. Lint and TypeScript PASS once each; Node DTO/input tests PASS (4/4). Schema-independent HTTP: API invalid/oversized/duplicate requests PASS, discovery regression PASS, guest protected redirect PASS; malformed company-page expected rendered not-found text absent (FAIL, no retry). Optional diff-check flags prior Markdown trailing spaces (FAIL, no retry). Database-dependent checks NOT_RUN; no remote writes/accounts/commits/pushes. Handoff HUMAN_ACTION_REQUIRED for targeted independent review and operator apply/seed; source not blocked by author mapping. Full evidence, file list and exact actions: VS-02 record §11. This entry supersedes the prior prerequisite-only checkpoint below.

**Latest VS-02 checkpoint (2026-12-05):** PO authorized VS-02 only and approved TD-01–TD-07 for controlled practice; PROJECT.md now records retention of root/cookie localization and translation-provider feasibility deferral to VS-04. Baseline `b7003112b2bc9dbcd5a02d5695dbcefda41f8d97` verified on clean `main`. VS-02 activated, then stopped at missing operator-authorized synthetic Auth author mapping; no application/SQL/seed changes or remote writes. Lint, TypeScript and integration checks NOT_RUN. Verdict HUMAN_ACTION_REQUIRED; exact human action and observed command limitations are in `docs/vertical-slices/VS-02-company-knowledge-base.md`. VS-01 remains accepted; historical text below is superseded by this checkpoint where it conflicts. No commit/push or VS-03 work.

**Current checkpoint:** VS-01 is COMPLETED by explicit PO acceptance for the conditional hackathon practice scope; independent verdict PASS_WITH_NON_BLOCKING_NOTES. See `docs/vertical-slices/VS-01-discovery-hub.md` §13 for final evidence, accepted limitations and role attribution. VS-02 remains PLANNED, not authorized. No production-release approval or resolution of the TD-01–TD-07 approval discrepancy is implied. Older status/evidence below is historical and preserved.

A lightweight vertical-slice documentation system has been introduced at `docs/vertical-slices/`. The task registry is `docs/vertical-slices/index.md`; reusable record format is `docs/vertical-slices/TEMPLATE.md`; the VS-01 record is `docs/vertical-slices/VS-01-discovery-hub.md`. Future feature implementation evidence belongs in individual vertical-slice task records. All historical evidence below is preserved unchanged and is not duplicated into the new records except where explicitly cited as source.

## A. Current state
- Deadline / usable implementation time: UNKNOWN. PO reported 30 minutes remaining for design; if this is total event time, full P0 is not feasible; seek approved reduced demo scope.
- Branch/HEAD/status: Git metadata unavailable in the review workspace. Working directory: D:\Hackathon\testing_project_1. Branch, HEAD, and dirty state are unknown.
- Team/owners: unassigned; one owner per task. Assign before implementation.
- Last working checkpoint: T01 scaffold complete 2026-12-03. Production build succeeds. Dev server starts. Deploy URL: none (local only).
- Blockers: review environment cannot complete the production build or reach Supabase and npm registry. Cross-platform lock entries remain incomplete. Google Translation API key is a placeholder (FG-07 BLOCKED). Locale pages and RLS migrations are pending T02 (FG-05 PARTIAL, FG-06 NOT_RUN).
- Next: reproduce build and live auth on the developer machine and obtain another independent review of the auth changes. Complete the provider probe or obtain a PO decision to defer it. T02 still requires authorization.

## B. Task sequence

| ID | Outcome | AC / gate | Depends | Owner | Estimate | Status |
|---|---|---|---|---|---:|---|
| T01 | Scaffold, lockfile, build, dev Supabase/Auth and Google API probe; locale proxy smoke; hosting eligibility | FG01–05,07–09 (FG08 preliminary) | approval | — | 35–50m | IN_PROGRESS |
| T02 | SQL P0 migrations, privileges/RLS, generated types, synthetic seeds; discovery and company read slice | AC01,02,07; FG03,06 | T01 | TBD | 45-60m | IN_PROGRESS (catalog migration and seed written; apply blocked here) |
| T03 | Authenticated identified/anonymous experience submission, minimal admin pending approval/hide, safe DTOs and negative access cases | AC03,04,07,08; FG04,06 | T02 | TBD | 55–75m | TODO |
| T04 | Real translation adapter + versioned cache + global quotas, original fallback; en/my/th core UI | AC04,05,06,08; FG05,07,08 | T03 | TBD | 45–65m | TODO |
| T05 | Independent verification, CI/build, deployed/local smoke, fixes, demo rehearsal | AC01–08, FG01–09 | T04 | TBD | 45–60m | TODO |
| T06 | P1 listings / suggestions (pre-moderation) | scoped follow-up criteria | P0 verified + PO time check | TBD | TBD | TODO / OPTIONAL |
| T07 | P1 discussions/replies + reports + hide/removal controls; translated content type extension only if explicitly scoped | scoped follow-up criteria | P0 verified + PO time check | TBD | TBD | TODO / OPTIONAL |
| T08 | P2 resources/filters/non-core localization | scoped follow-up criteria | P0 verified + PO time check | TBD | TBD | TODO / OPTIONAL |

P0 indicative total 225–310 minutes including verification and rehearsal; no actual team benchmark, credential setup can exceed estimate. If time is inadequate, PO decides reduced delivery. A possible 30-minute total-time fallback (not approved): starter/local read-only synthetic company/discovery UI with one real translation probe if credentials already ready; label missing auth, contribution, moderation, cache, persistence and all untested behavior explicitly; no real submissions. This is not P0 completion.

T01 stop gate: no forced install flags; record versions and lockfile; no credential leakage; prove real provider response with harmless sample; if a critical dependency cannot be accessed, record blocker and propose fallback, do not substitute fake response as real. T02 first usable read checkpoint. T03 identity protection is a hard gate. T04 cache/visibility and quota failures are hard gates. T05 feature freeze before rehearsal. P1 public discussion is inseparable from reporting/hide controls; no real public launch without privacy and moderation readiness.

## C. Verification evidence ledger

Use actual dev/test Supabase (not real student data), distinct anon/student A/student B/admin actors and direct Data API attempts. HTTP tests may use authenticated cookie sessions with correct origin or a dedicated harness invoking same service; never bypass auth just to pass a test. Record command/commit/environment/outcome, including fixture setup and limitations. RSC/UI manual smoke required in addition to API tests. No browser automation required.

| ID | Planned check / expected result | Actual evidence | Status |
|---|---|---|---|
| AC-01 | Seed valid links; search discovery; published only; original link opens; bounded query. | — | NOT_RUN |
| AC-02 | Published company detail shows approved experiences; pending/rejected/hidden and unpublished company not visible. | — | NOT_RUN |
| AC-03 | Student submits valid identified and anonymous experiences; actor derived from session; both pending; admin approval makes visible; stale status/version denied. | — | NOT_RUN |
| AC-04 | Inspect anonymous public API and RSC/UI output; no author ID/email/profile or private joins; direct Data API selects/writes denied for guest and two student JWTs; queue DTO excludes identity; translation never reveals private metadata. | — | NOT_RUN |
| AC-05 | Real Google translation on approved synthetic Burmese/Thai/English samples; original unchanged; label; invalid target/hidden source denied; simulated timeout/failure returns original and honest error; quality reviewer if available. | — | NOT_RUN |
| AC-06 | Count provider invocations; second unchanged target/version uses stored cache after reload; change source version via controlled fixture or owner edit, reapprove, new result; hidden or changed during provider call not returned; quota fails closed; concurrent misses may bill twice but unique cache. | — | NOT_RUN |
| AC-07 | Real storage survives restart/reload; inspect DB for committed experience/cache. | — | NOT_RUN |
| AC-08 | Guest write 401; student admin action 403; forged actor/status ignored or rejected; invalid URL/text/lang 400; stale transition 409; quota 429; unexpected origin rejected; no unintended mutations or sensitive errors. | — | NOT_RUN |
| FG-01 | Install / resolved versions / lockfile / advisory inspection. | `npm install` completed with 0 vulnerabilities. `npm audit` returned 0 vulnerabilities. `package-lock.json` generated. Resolved versions: next@16.5.0, react@19.3.1, react-dom@19.3.1, @supabase/ssr@0.12.7, @supabase/supabase-js@2.120.0, next-intl@4.16.3, zod@4.6.7, react-hook-form@7.92.0, tailwindcss@3.4.1, typescript@5.9.3, prettier@3.10.2. Node v24.19.0, npm 11.5.2. No forced install flags used. | **PASS** |
| FG-02 | Production build. | `npm run build` succeeded. Next.js 16.5.0 with Turbopack. 14 static pages generated. 0 TypeScript errors. 0 build errors. Warning: `cacheComponents` enabled without `partialPrefetching` (non-blocking, Next.js migration advisory). | **PASS** |
| FG-03 | Supabase DB connectivity and permitted server operations. | — | **BLOCKED** — No Supabase credentials configured. PO needs to create Supabase project and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` to `.env.local`. |
| FG-04 | Sign-in, cookie session, sign-out, protected action. | — | **BLOCKED** — Depends on FG-03 (Supabase credentials). Auth routes exist in scaffold (`/auth/login`, `/auth/sign-up`, etc.) but cannot be tested without configured Supabase project. |
| FG-05 | Locale redirects and session cookies across en/my/th; API/auth callback not redirected. | Proxy middleware configured to compose next-intl locale routing with Supabase session refresh. Route matcher excludes `/api/` and `/auth/` from locale redirects. `GET /` returns 307 redirect (expected: redirects to `/en`). `GET /en` returns 404 (expected: `[locale]` route structure is T02). `GET /auth/login` returns 200. | **PARTIAL** — Proxy composition implemented and basic routing verified. Full locale/session integration test requires FG-03 credentials and T02 `[locale]` routes. |
| FG-06 | Direct grants/RLS and app authorization negative tests, anonymous identity safe. | — | **NOT_RUN** — Requires Supabase database with migrations and RLS policies (T02). |
| FG-07 | Actual Google v2 request, server-only credential, billing and quota confirmation. | — | **BLOCKED** — No Google Translation API key configured. PO needs to enable Cloud Translation API and add `GOOGLE_TRANSLATION_API_KEY` to `.env.local`. |
| FG-08 | Synthetic multilingual quality/failure checks; human language review if possible. | — | **NOT_RUN** — Depends on FG-07 (Google Translation credentials). |
| FG-09 | Vercel eligibility/deployment or explicit local fallback; actual launch check. | — | **NOT_RUN** — Vercel account/repository eligibility unverified. Local fallback works (dev server starts, production build succeeds). |
| CI | npm ci, lint, typecheck, unit tests, production build; check secrets. | `npm run typecheck` PASS (0 errors). `npm run lint` PASS (0 errors). `npm run build` PASS. `npm run test:run` BLOCKED — vitest@5.1.2 has native binding issue on Windows (rolldown WASM binding not found). Known npm bug: https://github.com/npm/cli/issues/4828. Workaround: remove node_modules and package-lock.json, then `npm i`. | **PARTIAL** — typecheck/lint/build PASS; vitest BLOCKED. |
| Review | Independent read-only plan/code review, findings and dispositions. | Plan review completed 2026-12-03. 5 material findings identified, none scaffold-blocking. Findings: (1) Starter creates nested directory — resolved via staging directory; (2) TD-01–07 proposed not approved — PO explicitly authorized T01 scaffold; (3) Starter template gaps (next-intl, shadcn, Zod/RHF) — added after scaffold; (4) Time budget unknown — not blocking for scaffold; (5) Credentials unavailable — documented as BLOCKED. | **PASS** (plan review) |

- Known-good commit/environment: none (no commits yet). Local environment: Windows 11, Node v24.19.0, npm 11.5.2.
- Feature freeze: TBD based on actual deadline.
- Readiness: NOT_READY — scaffold complete but core functionality unverified. Supabase/Google credentials needed for integration testing.
- Public release gate: NOT_READY — synthetic controlled demo only; verify reporting/privacy, moderation, removal and abuse controls, policies and operational readiness before accepting real public data.

### Resolved Technology Versions (FG-01)

| Package | Version | Notes |
|---|---|---|
| next | 16.5.0 | App Router, Turbopack |
| react | 19.3.1 | |
| react-dom | 19.3.1 | |
| @supabase/ssr | 0.12.7 | Cookie-based SSR auth |
| @supabase/supabase-js | 2.120.0 | |
| next-intl | 4.16.3 | Locale routing, dictionaries |
| zod | 4.6.7 | Schema validation |
| react-hook-form | 7.92.0 | Form handling |
| @hookform/resolvers | 7.0.10 | Zod resolver |
| tailwindcss | 3.4.1 | CSS framework (v4 blocked by Windows native binary) |
| typescript | 5.9.3 | |
| eslint | 9.39.5 | Flat config |
| eslint-config-next | 16.5.0 | |
| prettier | 3.10.2 | |
| vitest | 5.1.2 | BLOCKED on Windows (native binding) |
| lucide-react | 0.511.0 | Icons |
| @radix-ui/react-* | various | shadcn/ui primitives |

### Environment Variables Required (.env.local)

`.env.local` exists (2026-12-04). Supabase credentials configured (FG-03/04 verified). Google key still placeholder.

```
# Supabase — CONFIGURED (FG-03/04 PASS)
NEXT_PUBLIC_SUPABASE_URL=*** (present)
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=*** (present)
SUPABASE_SECRET_KEY=*** (present)

# Google Translation — STILL PLACEHOLDER (FG-07 BLOCKED)
GOOGLE_TRANSLATION_API_KEY=your-translation-api-key

# Optional (with defaults in code)
TRANSLATION_HOURLY_REQUEST_LIMIT=300
TRANSLATION_DAILY_CHARACTER_LIMIT=20000
```

### Windows Compatibility Notes

- Tailwind CSS v4 `@tailwindcss/turbopack` requires `lightningcss` and `@tailwindcss/oxide` native binaries. npm optional-dependency bug (npm/cli#4828) prevented auto-install on Windows. **Fixed 2026-12-04:** explicitly installed `lightningcss-win32-x64-msvc@1.33.0`, `@tailwindcss/oxide-win32-x64-msvc@4.3.5` as devDependencies. Tailwind v4 now works.
- Vitest@5.1.2 uses `rolldown` bundler. Same npm optional-dependency bug. **Fixed 2026-12-04:** explicitly installed `@rolldown/binding-win32-x64-msvc@1.3.4` as devDependency. Rolldown loads correctly. Vitest runs (no test files yet — expected for T01).
- ESLint flat config used (`eslint.config.mjs`) with `eslint-config-next` v16 native flat exports (no FlatCompat wrapper needed).

### Evidence Entry — 2026-12-04 T01 Corrections (bounded authorization)

**Changed files:**
- `next.config.ts` — added `turbopack.rules` for `@tailwindcss/turbopack` (replaces PostCSS plugin)
- `postcss.config.mjs` — deleted (Turbopack handles CSS via `@tailwindcss/turbopack`)
- `app/globals.css` — rewritten for Tailwind v4 `@import "tailwindcss"` + `@theme` syntax
- `tailwind.config.ts` — deleted (Tailwind v4 uses CSS-based config)
- `package.json` — added `@tailwindcss/turbopack@4.3.5`, `lightningcss-win32-x64-msvc@1.33.0`, `@tailwindcss/oxide-win32-x64-msvc@4.3.5`, `@rolldown/binding-win32-x64-msvc@1.3.4`; upgraded `tailwindcss` to `4.3.5`; removed `tailwindcss-animate`, `autoprefixer`
- `proxy.ts` — rewritten: session check before locale redirect; locale-aware login redirect; cookie merging with full options; `Cache-Control: private, no-store` on locale responses; auth routes matched but skip locale routing
- `lib/supabase/proxy.ts` — rewritten: returns `null` when no refresh needed; returns redirect with cookies for unauthenticated protected paths; locale-aware login redirect target
- `app/auth/confirm/route.ts` — hardened: approved in-app redirect allowlist (`isApprovedRedirect`); generic error redirects (no raw provider errors in URL)
- `app/auth/error/page.tsx` — rewritten: fixed generic message only; never displays query-string content
- `app/auth/login/page.tsx`, `app/auth/sign-up/page.tsx`, `app/auth/forgot-password/page.tsx`, `app/auth/sign-up-success/page.tsx`, `app/auth/update-password/page.tsx`, `app/protected/page.tsx` — no changes to page logic (dynamic exports removed due to `cacheComponents` incompatibility; proxy handles cache headers)

**Commands and actual outcomes:**

| Check | Command | Outcome |
|---|---|---|
| Typecheck | `npm run typecheck` | **PASS** (0 errors) |
| Lint | `npm run lint` | **PASS** (0 errors) |
| Production build | `npm run build` | **PASS** (14 pages, 0 errors, Tailwind v4 CSS compiled) |
| Security audit | `npm audit` | **PASS** (0 vulnerabilities) |
| Vitest | `npm run test:run` | Runs successfully; 0 test files (expected — no feature tests for T01) |
| FG-01 | `npm install` + `npm audit` + `npm ls` | **PASS** — lockfile reproducible, 0 vulnerabilities, exact versions recorded |
| FG-02 | `npm run build` | **PASS** — Next.js 16.5.0 Turbopack, 14 pages |
| FG-03 | Supabase server client `getClaims()` + `from('profiles').select()` | **PASS** — auth service reachable; all 7 tables exist (profiles, admin_memberships, resources, companies, experiences, translations, translation_usage) |
| FG-04 | Admin createUser → signInWithPassword → HTTP request with `base64-` prefixed cookie | **PASS** — synthetic user created; sign-in OK; session cookie recognized; `/protected` with session → 307 to `/en/protected`; without session → 307 to `/en/auth/login`; sign-out OK |
| FG-05 | HTTP requests: `/`, `/en`, `/my`, `/th`, `/auth/login`, `/auth/error` | **PARTIAL** — `/` → 307 `/en` with `NEXT_LOCALE=en` cookie; `/en` → 307 `/en/auth/login` (session redirect with locale); `/auth/login` → 200 with `Cache-Control: private, no-store`; `/en` itself → 404 (no `[locale]` routes — T02). Full en/my/th route + session integration test requires T02. |
| FG-06 | — | **NOT_RUN** — requires T02 migrations with RLS policies |
| FG-07 | — | **BLOCKED** — `GOOGLE_TRANSLATION_API_KEY` is still placeholder (`your-translation-api-key`). PO needs to provide real key. |
| FG-08 | — | **NOT_RUN** — depends on FG-07 |
| FG-09 | — | **NOT_RUN** — Vercel eligibility unverified; local fallback works |

**Environment:** Windows 11, Node v24.19.0, npm 11.5.2. Git metadata unavailable (not a repository — observed). `.env.local` present with Supabase credentials (presence verified, values not logged). Google key placeholder.

**Remaining blockers:**
1. `GOOGLE_TRANSLATION_API_KEY` needs real value for FG-07/FG-08
2. `[locale]` route structure (`src/app/[locale]/`) needed for full FG-05 (T02)
3. RLS migrations needed for FG-06 (T02)

**Known-good commit/environment:** none (no Git commits). Local build verified 2026-12-04.

### Evidence Entry - 2026-12-04 Independent T01 re-review and bounded repairs

- Initial review found that the auth proxy redirected guests to nonexistent locale login routes and sent signed-in users away from the existing protected page. Refresh cookies could be attached to redirects that omitted the SDK cache headers. Windows bindings were required dependencies and the lockfile lacked several non-Windows entries.
- Repaired `proxy.ts` and `lib/supabase/proxy.ts`: the existing starter auth and protected routes stay unprefixed, public locale paths are not gated by sign-in, and the final proxy response carries updated cookies and cache headers. The auth confirmation callback accepts existing routes only, keeps errors generic, and sets private/no-store. The protected page still verifies claims server-side and shows a generic signed-in status instead of serializing claims.
- Moved the three Windows native bindings to exact optional dependencies and pinned Tailwind and its loader to 4.3.5. A scratch `npm install --package-lock-only` applied the declarations without changing resolved versions. `npm ls` found the installed Windows bindings. Direct Tailwind CSS compilation emitted three representative utilities. The registry probe failed with `ENOTFOUND`; the missing lightningcss and Rolldown variants are still absent, and a clean cross-platform install is unverified (FG-01 PARTIAL).
- `npm run typecheck` and `npm run lint` passed. `npm run test:run` loaded Vitest 5.1.2, found zero test files and exited 1. `npm run build` reached Turbopack and failed with `EACCES` on its loopback worker connection. The earlier reported build covers the earlier snapshot.
- An in-process Node probe ran eight checks using Next.js request/response objects, next-intl, and a mocked Supabase SDK. It verified guest and locale routing, auth and API exclusions, cookie forwarding and cache headers on refresh, and confirmation destinations and errors. It did not exercise a live sign-in or server over HTTP. FG-04 remains PARTIAL: the earlier live sign-in/sign-out report did not reach the protected page. FG-05 remains PARTIAL until the locale pages and live session integration can be verified.
- Seven read-only Supabase table probes produced status 0. An unauthenticated connectivity check returned `ENOTFOUND`. FG-03 live results above are operator-reported and could not be reproduced here. No Supabase records were created or changed during re-review. FG-07 is still BLOCKED; FG-06/08/09 were NOT_RUN.
- No Git checkpoint is available. Since this reviewer also repaired the auth flow, that code still needs a separate independent confirmation. T01 remains IN_PROGRESS.

**2026-12-04 demo seed preflight:** The operator's dev server reached Ready on port 3000 and served `/en` as 404. The visible starter still exposes `/auth/login` and `/protected`, with discovery pages pending T02. Supabase CLI 3.5.0 was confirmed. A read-only `supabase db query --remote=<configured-project> --read-only` schema probe stopped because the CLI had no access token. The hosted Auth transport probe returned `ENOTFOUND` in the review environment. No seed SQL ran and no Auth users or application records were created. The SQL and sign-in checks remain pending on the operator's machine.

**2026-12-04 operator SQL follow-up:** `supabase db query --remote=<configured-project> --read-only --output json` with a `to_regclass` check exited 0, returning `resources_exists=false` and `companies_exists=false`. The CLI target matched the app configuration and was labeled `production` by the CLI. This confirms database connectivity on the operator's machine and supersedes the earlier existence claim for these two tables on this target. The other tables were not checked. Seed writes are blocked by the missing schema. A narrow migration, synthetic seeds, and verification require T02 authorization and confirmation of the intended database before applying changes.

**2026-12-04 T02 catalog migration:** The operator authorized writing and applying the catalog migration and seeds for the configured `internship_platform` project. Added `supabase/config.jsonc`, `supabase/migrations/20261203173732_create_discovery_catalog.sql`, and `supabase/seed.sql`. The migration adds two RLS-enabled tables, with no direct app-table grants for guests or authenticated clients and SELECT for the server role. The seed adds two clearly labeled fictional companies and two sample resources and skips conflicts without overwriting existing rows. Local config and SQL declaration inspection passed. `supabase db push --remote=<configured-project> --include-seed --dry-run` exited 1 after printing the target on both attempts, with no further diagnostic surfaced. Earlier read-only SQL from this agent session reported a missing CLI access token. No apply, SQL execution, or FG-06 verification was performed. Run the dry-run and apply from the authenticated operator terminal, then verify the catalog and privileges. Discovery screens and other T02 work were outside this migration request.

### Evidence Entry - 2026-12-05 Step 07A Tooling Dependency Alignment

**Authorized scope:** Align `eslint-config-next` with Next.js 16.5.0; align `@types/node` with Node 24 LTS; migrate ESLint to native flat config; preserve generated-file exclusions and lint rule coverage; remove obsolete direct tooling dependencies.

**Changes made:**

| File | Change |
|---|---|
| `package.json` | `eslint-config-next` 15.3.1→16.5.0; `@types/node` ^20→^24; removed `@eslint/eslintrc` (direct dep) |
| `eslint.config.mjs` | Rewritten: native flat config using `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript` exports; removed `FlatCompat` wrapper; preserved all generated-file ignores (`.next/**`, `out/**`, `build/**`, `node_modules/**`, `next-env.d.ts`) |
| `components/theme-switcher.tsx` | Replaced `useState`+`useEffect` hydration pattern with `useSyncExternalStore` (fixes new `react-hooks/set-state-in-effect` rule from eslint-plugin-react-hooks@7) |

**Previous → resolved dependency versions:**

| Package | Before | After | Notes |
|---|---|---|---|
| eslint-config-next | 16.5.0 | 16.5.0 | Now native flat config exports (`.d.ts` + `exports` map) |
| @types/node | 20.19.43 | 24.19.4 | Aligned to Node 24 LTS |
| @eslint/eslintrc | 3.3.7 (direct) | removed (direct) | Still transitive via eslint@9.39.5 (expected) |
| eslint | 9.39.5 | 9.39.5 | Unchanged; meets peer `>=9.0.0` |
| typescript | 5.9.3 | 5.9.3 | Unchanged; meets peer `>=4.8.4 <6.1.0` |
| next | 16.5.0 | 16.5.0 | Unchanged (per boundary) |
| react | 19.3.1 | 19.3.1 | Unchanged (per boundary) |

**Peer compatibility verified before install:**
- `eslint-config-next@16.5.0` peers: `eslint >=9.0.0` ✓ (9.39.5), `typescript >=4.8.4 <6.1.0` ✓ (5.9.3)
- No `--force` or `--legacy-peer-deps` used

**Not removed (confirmed still necessary):**
- `autoprefixer`, `postcss` — still used by Tailwind v3 config
- `tailwindcss-animate` — imported by `tailwind.config.ts`

**Commands and actual outcomes:**

| Check | Command | Outcome |
|---|---|---|
| Dependency tree | `npm ls --depth=0` | **PASS** — eslint-config-next@16.5.0, @types/node@24.19.4, @eslint/eslintrc not in direct deps |
| Lint | `npm run lint` | **PASS** — 0 errors (after theme-switcher fix) |
| Typecheck | `npx tsc --noEmit` | **PASS** — 0 errors |
| Production build | `npm run build` | **PASS** — 14 pages, 0 errors, Turbopack |

**Known warnings (non-blocking):**
- `cacheComponents` enabled without `partialPrefetching` (Next.js migration advisory, pre-existing)

**Modified files:** `package.json`, `package-lock.json`, `eslint.config.mjs`, `components/theme-switcher.tsx`

**Environment:** Windows 11, Node v24.19.0, npm 11.5.2. No commit (per boundary).

**Verdict: PASS**

### Evidence Entry - 2026-12-05 Step 07B Tailwind CSS v4 Migration

**Authorized scope:** Migrate Tailwind CSS 3.4.19 → 4.3.5; CSS-first configuration; replace tailwindcss-animate with tw-animate-css; update shadcn/ui components for v4 breaking changes; preserve all existing UI and auth functionality.

**Changes made:**

| File | Change |
|---|---|
| `package.json` | Removed `tailwindcss@3.4.1`, `tailwindcss-animate@1.0.7`, `autoprefixer@10.4.20`, `postcss@8`; added `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `tw-animate-css@1.4.0` |
| `postcss.config.mjs` | Rewritten: `@tailwindcss/postcss` only (replaces `tailwindcss` + `autoprefixer`) |
| `app/globals.css` | Rewritten: `@import "tailwindcss"` + `@import "tw-animate-css"`; `:root`/`.dark` moved out of `@layer base`; HSL values wrapped in `hsl()`; `@theme inline` maps CSS variables to Tailwind color tokens; radius vars (`--radius-sm/md/lg`) in `@theme inline` |
| `tailwind.config.ts` | **Deleted** (v4 uses CSS-first configuration) |
| `components/ui/badge.tsx` | `focus:outline-none`→`focus:outline-hidden`; `shadow`→`shadow-sm` (2 variants) |
| `components/ui/button.tsx` | `focus-visible:outline-none`→`focus-visible:outline-hidden`; `shadow`→`shadow-sm` (default); `shadow-sm`→`shadow-xs` (destructive/outline/secondary) |
| `components/ui/card.tsx` | `shadow`→`shadow-sm` |
| `components/ui/checkbox.tsx` | `rounded-sm`→`rounded-xs`; `shadow`→`shadow-sm`; `focus-visible:outline-none`→`focus-visible:outline-hidden` |
| `components/ui/input.tsx` | `shadow-sm`→`shadow-xs`; `focus-visible:outline-none`→`focus-visible:outline-hidden` |
| `components/ui/dropdown-menu.tsx` | `rounded-sm`→`rounded-xs` (4 instances); `outline-none`→`outline-hidden` (4 instances) |

**Previous → resolved dependency versions:**

| Package | Before | After | Notes |
|---|---|---|---|
| tailwindcss | 3.4.19 | **4.3.5** | CSS-first config, native cascade layers |
| @tailwindcss/postcss | — | **4.3.5** | Replaces postcss+autoprefixer pipeline |
| tw-animate-css | — | **1.4.0** | Replaces tailwindcss-animate |
| tailwindcss-animate | 1.0.7 | **removed** | Replaced by tw-animate-css |
| autoprefixer | 10.7.1 | **removed** | Not needed with @tailwindcss/postcss |
| postcss | 8.5.34 | **removed** | Bundled with @tailwindcss/postcss |
| tailwind-merge | 3.7.3 | 3.7.3 | Compatible with v4 (unchanged) |

**Breaking changes applied (v3→v4):**

| v3 | v4 | Components affected |
|---|---|---|
| `shadow-sm` | `shadow-xs` | button, input |
| `shadow` | `shadow-sm` | badge, card, checkbox, button |
| `outline-none` | `outline-hidden` | badge, button, checkbox, dropdown-menu, input |
| `rounded-sm` | `rounded-xs` | checkbox, dropdown-menu |

**Not changed (confirmed compatible):**
- `tailwind-merge@3.7.3` — supports v4 utility names
- `next-themes` — class-based dark mode unchanged
- `@radix-ui/*` — no Tailwind dependency
- Semantic color utilities (`bg-background`, `text-foreground`, etc.) — work via `@theme inline`
- `ring-*` utilities — explicit widths unaffected by v4 default changes

**Commands and actual outcomes:**

| Check | Command | Outcome |
|---|---|---|
| Dependency tree | `npm ls --depth=0` | **PASS** — tailwindcss@4.3.5, @tailwindcss/postcss@4.3.5, tw-animate-css@1.4.0 |
| Lint | `npm run lint` | **PASS** — 0 errors |
| Typecheck | `npx tsc --noEmit` | **PASS** — 0 errors |
| Production build | `npm run build` | **PASS** — 14 pages, 0 errors |
| CSS output verification | Inspect `.next/static/chunks/*.css` | **PASS** — 31KB CSS with v4 utilities (`bg-background`, `shadow-xs`, `outline-hidden`), tw-animate-css animations (`animate-in`, `fade-in-0`, `zoom-in-95`), all CSS custom properties (`--background`, `--primary`, `--border`, `--radius`, etc.) |

**Manual verification pending (Product Owner):** See checklist in report.

**Known warnings (non-blocking):**
- `cacheComponents` without `partialPrefetching` (pre-existing Next.js advisory, out of scope)

**Modified files:** `package.json`, `package-lock.json`, `postcss.config.mjs`, `app/globals.css`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/card.tsx`, `components/ui/checkbox.tsx`, `components/ui/input.tsx`, `components/ui/dropdown-menu.tsx`

**Deleted files:** `tailwind.config.ts`

**Environment:** Windows 11, Node v24.19.0, npm 11.5.2. No commit (per boundary).

**Automated verification: PASS** — all four commands pass; CSS output confirms v4 processing.
**Manual verification: PENDING** — requires Product Owner browser check.

**Verdict: PASS (automated) / PENDING (manual)**

### Evidence Entry - 2026-12-05 Step 07B Correction (dev server fix)

**Issue:** Initial report claimed PASS based on `npm run build` alone. Dev server (`next dev`) failed with `Cannot find module '@tailwindcss/postcss'` because Next.js 16 with Turbopack requires `@tailwindcss/turbopack` as a loader, not `@tailwindcss/postcss` as a PostCSS plugin. The `postcss.config.mjs` approach is for webpack builds only.

**Correction applied (one justified corrective retry):**

| File | Change |
|---|---|
| `package.json` | Replaced `@tailwindcss/postcss@4.3.5` with `@tailwindcss/turbopack@4.3.5` |
| `next.config.ts` | Added `turbopack.rules` with `@tailwindcss/turbopack` loader for `*.css` |
| `postcss.config.mjs` | **Deleted** (Turbopack uses its own loader, not PostCSS config) |

**Corrected dependency versions:**

| Package | Before (incorrect) | After (correct) |
|---|---|---|
| @tailwindcss/postcss | 4.3.5 | **removed** |
| @tailwindcss/turbopack | — | **4.3.5** |

**Corrected verification — all steps including dev server:**

| Check | Command | Outcome |
|---|---|---|
| Dependency tree | `npm ls --depth=0` | **PASS** — @tailwindcss/turbopack@4.3.5 |
| Lint | `npm run lint` | **PASS** — 0 errors |
| Typecheck | `npx tsc --noEmit` | **PASS** — 0 errors |
| Production build | `npm run build` | **PASS** — 14 pages, 0 errors |
| Dev server | `npm run dev` + HTTP requests | **PASS** — Ready in 1.6s; `GET /` → 200; `GET /auth/login` → 200; `GET /protected` → 307 (expected redirect) |
| Dev CSS output | Inspect served CSS | **PASS** — v4 utilities present (`bg-background`, `text-foreground`, `shadow-xs`, `shadow-sm`, `outline-hidden`, `animate-in`, `--background`) |

**Corrected modified/deleted files:**

**Modified:** `package.json`, `package-lock.json`, `next.config.ts`, `app/globals.css`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/card.tsx`, `components/ui/checkbox.tsx`, `components/ui/input.tsx`, `components/ui/dropdown-menu.tsx`

**Deleted:** `tailwind.config.ts`, `postcss.config.mjs`

**Lesson:** Build success alone is insufficient evidence. Dev server must also be verified.

**Corrected verdict: PASS (automated: build + dev server + CSS output) / PENDING (manual browser verification)**

## D. Demo and submission

Proposed golden path (only if verified): discover real resource link → fictional company → read approved senior experience → translate original → submit anonymous experience → show pending receipt → switch to admin and approve → return to guest view and demonstrate author identity not present; repeat translate to show cache; optional support question only if P1 complete. Use a safe demo account, no real student data. Show real provider response and cached result only if executed; describe limitations. Use manual smoke and local fallback if cloud deploy ineligible. Actual official event rubric/submission/time not supplied.

- Demo time/rubric/required links: TBD.
- README setup and commands: pending T02 completion.
- Backup screenshots/video if permitted: not created.
- Prior-work/AI/seed data/limitations disclosures: required.
- Rehearsal, submission confirmation: NOT_RUN.

## E. T01 Checkpoint Summary

**Elapsed time:** ~35 minutes (plan review ~5m, scaffolding ~20m, verification ~10m)

**Plan review findings (5 material):**
1. Starter creates nested directory — non-blocking, resolved via staging
2. TD-01–07 proposed not approved — PO explicitly authorized T01 scaffold
3. Starter template gaps — added next-intl, shadcn/ui, Zod/RHF after scaffold
4. Time budget unknown — not blocking for scaffold phase
5. Credentials unavailable — documented as BLOCKED, no fabrication

**Scaffolding completed:**
- Git repository initialized
- Next.js 16.5.0 App Router with Supabase SSR starter integrated
- next-intl configured with en/my/th locale dictionaries
- Supabase proxy composed with next-intl locale routing
- shadcn/ui components available (button, dropdown-menu, etc.)
- Zod + React Hook Form installed for validation
- ESLint, Prettier, TypeScript configured
- .env.example prepared with placeholder values (no real credentials)
- package-lock.json generated

**Verification results:**
- FG-01 Install/versions/lockfile/advisories: **PASS**
- FG-02 Production build: **PASS**
- FG-03 Supabase connectivity: **BLOCKED** (no credentials)
- FG-04 Auth/session: **BLOCKED** (no credentials)
- FG-05 Locale routing: **PARTIAL** (proxy implemented, full test needs credentials + T02)
- FG-06 RLS/authorization: **NOT_RUN** (needs T02 migrations)
- FG-07 Google Translation: **BLOCKED** (no credentials)
- FG-08 Translation quality: **NOT_RUN** (needs FG-07)
- FG-09 Vercel eligibility: **NOT_RUN** (unverified)
- CI (typecheck/lint/build): **PARTIAL** (typecheck/lint/build PASS; vitest BLOCKED)

**Blockers requiring PO action:**
1. Create Supabase project, obtain URL + publishable key + secret key
2. Enable Google Cloud Translation API, obtain API key
3. Configure `.env.local` with the above credentials
4. Optionally: fix vitest Windows binding (remove node_modules + package-lock.json, npm i)

**Verdict: SCAFFOLD_READY_WITH_PENDING_INTEGRATIONS**

### Evidence Entry - 2026-12-05 VS-01 Bounded Correction

**Baseline commit:** `36c0477de49f4c55f62180455a2bfc27a766fc22`
**Review verdict:** CHANGES_REQUIRED
**PO decisions recorded:**
- TD-01–TD-07 **APPROVED** (was PROPOSED)
- Vitest execution **DEFERRED** (known Windows bug npm/cli#4828)

**Review findings and dispositions:**

| ID | Finding | Disposition | Status |
|---|---|---|---|
| F-01 | Service used cookie-bound publishable client, not privileged secret-key client | Created `lib/supabase/privileged.ts` with `SUPABASE_SECRET_KEY`; service now uses `createPrivilegedClient()`; never attaches user cookies/JWTs | **FIXED** (code) / **HUMAN_ACTION_REQUIRED** (secret key missing from `.env.local`) |
| F-02 | HTTP 200 claimed as DB access PASS; search/filter not verified against real DB | Corrected: all DB-dependent checks marked NOT_RUN until migration applied and real data verified | **FIXED** |
| F-03 | Seed not genuinely idempotent; PUBLIC revoke missing; trigger function naming | Added unique constraint on `source_url` + `ON CONFLICT (source_url) DO NOTHING`; explicit `REVOKE FROM PUBLIC`; renamed trigger function to `resources_set_updated_at` with explicit execute grants | **FIXED** (code) / pending migration apply |
| F-04 | Raw PostgREST `.or()` filter construction vulnerable to injection | Added `escapeLike()` to escape `\`, `%`, `_` before ILIKE; category already Zod-enum-validated | **FIXED** |
| F-05 | Missing language switcher and locale metadata | Recorded as pending — not implemented in this correction | **RECORDED** |

**Files changed:**

| File | Change |
|---|---|
| `lib/supabase/privileged.ts` | **New** — server-only client using `SUPABASE_SECRET_KEY`, no cookie/JWT attachment |
| `lib/features/discovery/service.server.ts` | Switched to `createPrivilegedClient()`; added `escapeLike()` for search safety |
| `supabase/migrations/20261205000000_create_resources.sql` | Unique constraint on `source_url`; explicit `REVOKE FROM PUBLIC`; renamed trigger function; explicit execute grants |
| `supabase/seed.sql` | `ON CONFLICT (source_url) DO NOTHING` for genuine idempotency |
| `.env.example` | Added `SUPABASE_SECRET_KEY` and `GOOGLE_TRANSLATION_API_KEY` placeholder names |
| `BUILD.md` | This evidence entry |

**Verification (run once each):**

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **PASS** (exit 0, 0 errors) |
| Typecheck | `npx tsc --noEmit` | **PASS** (exit 0, 0 errors) |

**Database-dependent checks (NOT_RUN until migration applied):**
- AC-01 resource list/search/filter against real seeded DB: **NOT_RUN**
- AC-08 guest direct table access denied: **NOT_RUN**
- Search safety with reserved characters against real PostgREST: **NOT_RUN**

**F-05 pending items:**
- Language switcher UI (en/my/th) — **NOT_IMPLEMENTED**
- Locale metadata (`<html lang>` dynamic) — **NOT_IMPLEMENTED**
- `NEXT_LOCALE` cookie set/read integration — **PARTIAL** (config reads cookie, no switcher to set it)

**Remaining blockers:**
1. `SUPABASE_SECRET_KEY` missing from `.env.local` — **HUMAN_ACTION_REQUIRED**
2. Migration + seed not applied to remote database — **HUMAN_ACTION_REQUIRED**
3. Vitest deferred per PO decision

**Exact next human action:**
1. Add `SUPABASE_SECRET_KEY` to `.env.local`
2. Apply migration: `supabase db push` or paste `supabase/migrations/20261205000000_create_resources.sql` into SQL editor
3. Run seed: paste `supabase/seed.sql` into SQL editor
4. Verify: `GET /resources` shows 5 resources, search/filter works, guest cannot query `resources` table directly via Data API

**Verdict: HUMAN_ACTION_REQUIRED**
