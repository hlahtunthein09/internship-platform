# VS-01 — Internship Discovery Hub

**Current disposition:** COMPLETED — explicit PO acceptance for the hackathon practice scope on 2026-12-05 (Asia/Bangkok). Independent review: PASS_WITH_NON_BLOCKING_NOTES. §13 is the authoritative final acceptance and evidence summary; earlier pending/blocked results are preserved as historical evidence. This is not production-release approval. VS-02 remains PLANNED and requires separate authorization.

## 1. Task metadata

| Field | Value |
|---|---|
| Task ID | VS-01 |
| Title | Internship Discovery Hub (curated resources) |
| Priority | P0 |
| Status | COMPLETED — conditional hackathon practice-scope acceptance; see §13 |
| Creation date | 2026-12-05 (record created during documentation transition) |
| Baseline commit | `36c0477` (initial VS-01 implementation) |
| Implementing agent | Coding agent (scaffold + VS-01 implementation) |
| Reviewer | Independent reviewer (read-only first pass; also performed bounded correction a11dd85 — see §7 limitation) |
| Product Owner | PO (configured server secret key; supplied screenshots/checklists) |
| Final independent local reviewer/tester | ChatGPT Work — source review and local runtime verification; no F-04 implementation |
| Project-level evidence assessor | ChatGPT web — evidence assessment supplied through PO; no local uncommitted-file access |

## 2. Objective and scope

- **User story:** A student can browse/search a directory of curated internship resources and open an external source without signing in.
- **Expected outcome:** First usable product feature — persisted resource directory with search/category filter, safe public DTO, real DB reads, guest access.
- **In-scope changes:** Branded minimal home/navigation; `/resources` route with cards (title, description, category, source URL, checked/source date); basic text search and category filter; empty/failure states; EN/MY/TH minimal localization shell via next-intl; `resources` migration + synthetic seed; server read service + safe public DTO; search-filter escaping; privileged server-only client.
- **Explicit exclusions:** Admin resource CRUD (operator-curated seed is sufficient); dead links to future modules; company/experience/contribution/translation features (VS-02+); language switcher UI and dynamic locale metadata (F-05, deferred).
- **Dependencies:** Supabase project with configured credentials; `SUPABASE_SECRET_KEY` in `.env.local` (PO-configured); migration applied to remote database.
- **Human prerequisites:** PO applies migration/seed to remote DB; PO supplies post-application migration history to independent reviewer; PO completes pending functional checks (see §6).

## 3. Acceptance criteria

| ID | Criterion | PROJECT.md ref | Status |
|---|---|---|---|
| AC-01 | Given seeded valid resources, a student can find/read them and follow the original source. | AC-01 | PARTIAL — five resource cards, LinkedIn search, external link, guest browsing, "batman" empty result verified via PO screenshots/checklist; Job Boards and Preparation category filters NOT_RUN/NOT_VERIFIED; reserved-character search NOT_RUN |
| AC-07 | Successful write persists in actual storage (relevant: migration/seed applied). | AC-07 | PARTIAL — migration dry-run succeeded; exact migration execution output and post-application migration history NOT_VERIFIED (not yet supplied to independent reviewer) |
| AC-08 | Unauthenticated/unauthorized mutation and invalid input rejected server-side. | AC-08 | PARTIAL — guest browsing works; direct anon/authenticated Data API access denial NOT_RUN |

AC-02 through AC-06 are out of VS-01 scope (VS-02/03/04).

## 4. Technical decisions

- **Applicable approved decisions:** TS-01–TS-06 (approved stack); TD-01–TD-07 (recorded APPROVED in BUILD.md — see §4 discrepancy note below); PD-08 P0 grouping (discover/read slice).
- **New decision requests:** None in this slice.
- **Architectural constraints:** Server-mediated access via privileged server-only client (`SUPABASE_SECRET_KEY`); no direct anon/auth app-table grants; RLS enabled; public DTO allowlist; parameterized SDK queries with `escapeLike()` for PostgREST search safety.
- **Authorized deviations:** None recorded.
- **Approval discrepancy (for PO confirmation):** BUILD.md's VS-01 bounded-correction evidence entry records TD-01–TD-07 as **APPROVED** (PO decision during that review), while PROJECT.md §D4/§D11 still marks them **PROPOSED**. PROJECT.md is the canonical technical-decision document. This record does not invent or infer approval — the discrepancy is reported for explicit PO confirmation (see §8).

## 5. Implementation record

- **Summary:** Discovery Hub vertical slice: resource directory UI, server read service with safe DTO, `resources` migration + idempotent synthetic seed, privileged client adoption, search-filter escaping, minimal locale shell.
- **Changed files (initial, `36c0477`):** resource pages/components, discovery feature service, `supabase/migrations/20261203173732_create_discovery_catalog.sql`, `supabase/seed.sql`, next-intl dictionaries, related config.
- **Changed files (bounded correction, `a11dd85`):**

  | File | Change |
  |---|---|
  | `lib/supabase/privileged.ts` | **New** — server-only client using `SUPABASE_SECRET_KEY`, no cookie/JWT attachment |
  | `lib/features/discovery/service.server.ts` | Switched to `createPrivilegedClient()`; added `escapeLike()` for search safety |
  | `supabase/migrations/20261205000000_create_resources.sql` | Unique constraint on `source_url`; explicit `REVOKE FROM PUBLIC`; renamed trigger function; explicit execute grants |
  | `supabase/seed.sql` | `ON CONFLICT (source_url) DO NOTHING` for idempotency |
  | `.env.example` | Added `SUPABASE_SECRET_KEY` and `GOOGLE_TRANSLATION_API_KEY` placeholder names |
  | `BUILD.md` | Evidence entry |

- **Migration identifiers:** `20261203173732_create_discovery_catalog.sql` (two RLS-enabled tables: `resources`, `companies`); `20261205000000_create_resources.sql` (corrections: unique `source_url`, grants/REVOKE, trigger rename). Dry-run of `20261205000000_create_resources.sql` succeeded; exact execution output and post-application history NOT_VERIFIED.
- **Seed changes:** Synthetic sample resources/companies; idempotent via `ON CONFLICT (source_url) DO NOTHING`; five seeded resources observed rendered in browser.
- **Dependency changes:** None in VS-01 correction; no installs during this documentation task.
- **Relevant commits:** `36c0477` (initial implementation), `a11dd85` (bounded correction).

## 6. Verification evidence

Evidence-source legend: **independent** = independently reviewed/verified; **agent-reported** = reported by implementing agent; **PO-reported** = Product Owner screenshot/checklist.

### Functional verification (supplied operator evidence)

| Check | Status | Source |
|---|---|---|
| Five resource cards displayed | PASS | PO screenshot |
| LinkedIn keyword search | PASS | PO checklist |
| External source link | PASS | PO checklist |
| Guest resource browsing | PASS | PO screenshot/checklist |
| Empty search result for "batman" | PASS | PO screenshot |
| Job Boards category filter | NOT_RUN / NOT_VERIFIED | Pending |
| Preparation category filter | NOT_RUN / NOT_VERIFIED | Pending |
| Reserved-character search | NOT_RUN | Pending (F-04 remainder) |
| Post-application migration history | NOT_VERIFIED | Pending (not yet supplied to independent reviewer) |
| Direct anon/authenticated Data API access denial | NOT_RUN | Pending |
| Vitest execution | DEFERRED | PO decision (Windows npm/native-binding issue; root cause not independently confirmed) |
| Next.js development indicator showing "1 Issue" | UNINVESTIGATED | PO screenshot |

Note: category filters showing as selected-but-unsubmitted in screenshots do **not** constitute failure — they remain NOT_RUN/NOT_VERIFIED.

### Correction checks (reported)

| Check | Command | Result | Evidence source |
|---|---|---|---|
| Lint | `npm run lint` | PASS (exit 0, 0 errors) | agent-reported |
| TypeScript | `npx tsc --noEmit` | PASS (exit 0, 0 errors) | agent-reported |
| Supabase CLI auth + remote project linking | — | Succeeded | operator-reported |
| Migration dry-run (`20261205000000_create_resources.sql`) | `supabase db push … --dry-run` | Succeeded | operator-reported |

The independent review authorized practice database migration but did **not** grant final VS-01 acceptance. Exact migration execution output and post-application migration history have not yet been supplied to the independent reviewer.

## 7. Independent review

Review verdict: **CHANGES_REQUIRED → bounded correction applied (`a11dd85`) → re-review of correction found issues independently reviewed in `a11dd85` for F-01–F-03; final acceptance NOT granted.**

| ID | Finding | Current disposition |
|---|---|---|
| F-01 | Cookie-bound publishable client incompatible with service-role-only database access | RESOLVED — independently reviewed in `a11dd85` (privileged client created) |
| F-02 | HTTP 200 incorrectly treated as proof of functional database access | RESOLVED — evidence corrected (DB-dependent checks marked NOT_RUN until migration applied) |
| F-03 | Non-idempotent seed and incomplete explicit grants | RESOLVED — `source_url` uniqueness and conflict handling added |
| F-04 | Unsafe or incomplete raw PostgREST search-filter escaping | PARTIALLY RESOLVED — `escapeLike()` added; reserved-character verification pending |
| F-05 | Missing language switcher and dynamic locale metadata | DEFERRED — localization completion pending (`NEXT_LOCALE` config reads cookie; no switcher to set it) |

**Additional review note (non-blocking, practice environment):** the `updated_at` trigger uses `SECURITY DEFINER` unnecessarily. Record as a practice-environment finding requiring later least-privilege cleanup.

**Limitation:** the reviewer who produced the original findings also performed the bounded correction (`a11dd85`); separate independent confirmation of the corrected code remains outstanding per BUILD.md's T01 re-review note.

## 8. Blockers and deferred work

| Blocker | Attempted actions | Observed errors | Retry count | Human decision required | Disposition |
|---|---|---|---|---|---|
| Post-application migration history not supplied to independent reviewer | — (operator action pending) | — | 0 | PO to supply migration execution output/history | OPEN — blocks AC-07 evidence completion |
| Reserved-character search verification (F-04 remainder) | — | — | 0 | Run check against real PostgREST | OPEN |
| Job Boards / Preparation category filters NOT_RUN | — | — | 0 | Manual browser check | OPEN |
| Direct anon/auth Data API denial NOT_RUN | — | — | 0 | Negative permission test with real JWTs | OPEN |
| Vitest execution | Reported troubleshooting attempts during VS-01 | Windows npm/native-binding root cause reported (npm/cli#4828) but **not independently confirmed** | Not independently established — do not fabricate | PO already decided DEFERRED | DEFERRED |
| F-05 language switcher + dynamic locale metadata | — | — | 0 | Scope decision (deferred by review) | DEFERRED |
| TD-01–TD-07 approval discrepancy (BUILD.md APPROVED vs PROJECT.md PROPOSED) | — | — | 0 | PO to confirm canonical status and update owning doc | OPEN — see §4 |

**Execution-governance failure (recorded):** the PO reported excessive token consumption and repeated unsuccessful troubleshooting attempts during VS-01. This is recorded as an execution-governance failure. The actual token count, exact elapsed time, and number of failed retries are **not** independently established — no measurements are fabricated. Future agents must stop and request review rather than repeatedly retrying failed commands or expanding task scope.

## 9. Progress and decision log

| Date | Event |
|---|---|
| 2026-12-05 | VS-01 initial implementation committed as `36c0477`. |
| 2026-12-05 | Independent review identified five findings (F-01–F-05); verdict CHANGES_REQUIRED. |
| 2026-12-05 | PO decisions recorded: TD-01–TD-07 APPROVED (per BUILD.md; PROJECT.md discrepancy open); Vitest execution DEFERRED. |
| 2026-12-05 | Bounded correction committed as `a11dd85` (privileged client, search safety, migration idempotency); lint + TypeScript PASS (agent-reported). |
| 2026-12-05 | Supabase CLI authentication and remote project linking succeeded (operator-reported). |
| 2026-12-05 | Migration dry-run for `20261205000000_create_resources.sql` succeeded (operator-reported). |
| 2026-12-05 | PO configured the server-only Supabase secret key. |
| 2026-12-05 | Browser screenshots: all five seeded resources rendered successfully (PO-reported). |
| 2026-12-05 | Exact migration execution output and post-application migration history **not yet supplied** to independent reviewer. |
| 2026-12-05 | Independent review authorized practice database migration; **did not grant final VS-01 acceptance**. |
| 2026-12-05 | PO confirmed product direction: final product should resemble a **community-driven social media platform**, not a conventional resource directory. |
| 2026-12-05 | Documentation transition: this record created; VS-01 remains ACTIVE — Verification. |

### Product and UI direction (PO-confirmed, deferred)

The PO confirmed that the intended final product should resemble a community-driven social media platform rather than a conventional resource directory website.

Future design direction:
- Community-centered feed
- Senior internship experience posts
- Community questions and discussions
- Internship discovery and company knowledge sections
- Instant category filtering without requiring an additional submit action
- Responsive social-platform-style layout

The PO explicitly prefers completing core functionality before UI redesign. This is recorded as a **design direction and deferred UX improvement**. It is **not** authorization to add likes, follows, bookmarks, messaging, or other unapproved features.

## 10. Final acceptance

| Item | Result |
|---|---|
| Acceptance criteria results | AC-01 PARTIAL; AC-07 PARTIAL; AC-08 PARTIAL (see §3) |
| Unresolved limitations | Migration history not verified by independent reviewer; F-04 reserved-character check pending; F-05 deferred; category filters and Data API denial NOT_RUN; Vitest DEFERRED; dev indicator "1 Issue" uninvestigated; reviewer/implementer overlap for `a11dd85` |
| Accepted commit | Not yet — `a11dd85` is the latest corrected commit, not PO-accepted |
| Independent review verdict | Practice migration authorized; **final VS-01 acceptance NOT granted** |
| Explicit PO acceptance | **NOT GRANTED — do not mark COMPLETED** |

**Status: ACTIVE — Verification. STOP after this record; do not proceed to VS-02.**

## 11. Final verification only — 2026-12-05 (Asia/Bangkok)

This section supersedes earlier pending verification statuses for the checks below. VS-01 remains **ACTIVE — Verification**, without PO acceptance. No VS-02 work was begun.

**Repository:** branch `main`, HEAD `a11dd856af6f4a8a93f49cccb91cf7160c326b9e`. Pre-existing dirty tracked files: `AGENTS.md`, `BUILD.md`, `IMPLEMENTATION_PLAN.md`, `PROJECT.md`; `docs/` untracked. Results apply to that working tree, not a certified clean commit. Only this record was edited during this pass.

**PO-supplied database evidence, not repeated:** local and remote migration `20261205000000` PASS; total resources 5 PASS; published resources 5 PASS; RLS enabled true PASS; anon SELECT false PASS; authenticated SELECT false PASS; service_role SELECT true PASS. Migration/persistence evidence is now PASS on PO-supplied evidence; raw execution transcripts were not independently inspected. These reported grants do not substitute for direct Data API verification.

**Method:** a single inline Node script executed through PowerShell used `fetch` against the existing `http://localhost:3000` development server, once per specified URL, with a 12-second request timeout. Full HTML bodies were consumed; script/style elements and tags were removed to inspect actual server-rendered text, including streamed cards. All six page responses were HTTP 200; assertions below depend on content. No browser automation was used; hydration, interaction and visual layout were not tested.

| # | Check | Result | Actual rendered evidence |
|---|---|---|---|
| 1 | `/resources?category=job-board` — 3 resources | PASS | `3 resources found`; LinkedIn Jobs, JobsDB Thailand, Handshake Students; 3 Visit Source links |
| 2 | `/resources?category=preparation` — 1 resource | PASS | `1 resources found`; Forage Virtual Internships; 1 Visit Source link |
| 3 | `/resources?q=linkedin&category=job-board` — 1 resource | PASS | `1 resources found`; LinkedIn Jobs; 1 Visit Source link |
| 4 | `/resources?q=hello%2Cworld` — empty without error | FAIL | `Failed to load resources. Please try again later.`; expected empty state absent |
| 5 | `/resources?q=%28test%29` — empty without error | PASS | `No resources found. Try adjusting your search or filter.`; load-error message absent |
| 6 | `/resources?q=%22test%22` — empty without error | PASS | `No resources found. Try adjusting your search or filter.`; load-error message absent |
| 7 | Direct anonymous Data API access with publishable key — denied | NOT_RUN | One GET `/rest/v1/resources?select=id&limit=1` attempted with `apikey` header and no user session/Authorization header. Request or JSON parsing failed; no usable status/body evidence. No retry. |
| — | Authenticated Data API verification | NOT_RUN | No authorized test session available for this pass; no user JWT used. |

The script read URL/publishable-key configuration into memory without printing credentials. No server secret key was used for the direct API test. The caught failure does not prove access denial. Script exit 0 reflects caught failures, not universal PASS.

**Other command evidence:** repository/doc/source reads performed. Listener discovery using `Get-NetTCPConnection -State Listen` failed with Access denied (command exit 1), without retry. Git emitted external-ignore permission warnings but returned branch/HEAD/dirty evidence. A documentation-edit command could not execute because `python` was unavailable; no file was changed by it and the command was not retried. This section was subsequently recorded through the patch tool. No application changes, database writes, dependency changes, database-check repetition, Vitest runs, commits, pushes or PRs occurred.

**Current acceptance/limitations:** AC-01 remains PARTIAL because comma search fails; F-04 remains CHANGES_REQUIRED. Category filters and combined search now PASS; parentheses and quotation-mark searches PASS. AC-07 is PASS on PO-supplied migration/persistence evidence. AC-08 remains PARTIAL because direct anonymous/authenticated API denial is NOT_RUN. F-05, deferred Vitest, uninvestigated dev indicator and reviewer/implementer overlap remain as previously recorded. No independent code-review acceptance is implied.

**Proposed disposition:** PO authorization for a bounded comma-search correction and independent review; separately authorized later anonymous Data API attempt, plus an authorized test session for authenticated verification. No retries or troubleshooting performed in this pass.

**STOP — VS-01 not COMPLETED; PO acceptance not granted; VS-02 not begun.**

## 12. F-04 final bounded correction — 2026-12-05 (Asia/Bangkok)

**Authorization/review:** PO authorized the exact correction recommended by independent reviewer ChatGPT Work, limited to this record and `lib/features/discovery/service.server.ts`. F-04 remains **pending independent correction review**. VS-01 remains ACTIVE — Verification, not COMPLETED.

**Change:** retained `escapeLike()` and added the supplied quoted PostgREST operand, escaping backslashes and double quotes after constructing the ILIKE pattern. Both title and description now use that operand in `.or()`. Published-only and category filtering, literal-substring intent, explicit selected columns, DTO mapping, ordering, result limit and privileged client boundary were preserved. `schemas.ts` was not modified. Existing §11 comma-search failure is the pre-correction evidence; it is not a post-correction result.

**Repository baseline:** branch `main`, HEAD `a11dd856af6f4a8a93f49cccb91cf7160c326b9e`; pre-existing modified `AGENTS.md`, `BUILD.md`, `IMPLEMENTATION_PLAN.md`, `PROJECT.md`, and untracked `docs/`. This pass changed only the two authorized files. Installed Next.js documentation on Fast Refresh was consulted before editing; no framework/configuration change was made.

| Check | Result | Actual evidence |
|---|---|---|
| `npm run lint` (once) | PARTIAL | ESLint ran (`eslint .`) without reported lint diagnostics and process exit was 0, but npm PowerShell wrapper emitted the access-denied error below. Stopped conservatively on that error. |
| TypeScript | NOT_RUN | Stopped after npm wrapper error; no attempt. |
| Normal LinkedIn search | NOT_RUN | Stopped before HTTP verification. |
| Combined keyword/category | NOT_RUN | Stopped before HTTP verification. |
| Comma search | NOT_RUN | No post-correction request. |
| Parentheses search | NOT_RUN | No post-correction request. |
| Quotes search | NOT_RUN | No post-correction request. |
| Backslash search | NOT_RUN | No post-correction request. |
| Percent search | NOT_RUN | No post-correction request. |
| Underscore search | NOT_RUN | No post-correction request. |
| Rendered result/empty state and absence of loading error | NOT_RUN | No post-correction requests; no browser automation. |

Exact error from the single lint invocation:

```text
Test-Path: C:\Program Files\nodejs\npm.ps1:23
Line |
  23 |  if (Test-Path $NPM_PREFIX_NPM_CLI_JS) {
     |      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
     | Access to the path 'C:\Users\User\AppData\Roaming\npm\node_modules\npm\bin\npm-cli.js' is denied.
```

**Limitation:** post-correction parser compatibility and literal-matching behavior are unverified. Future empty-result checks establish parser compatibility only, not complete literal-matching semantics; future query strings must use `URLSearchParams`. No remote fixtures or database records were created or changed. No retries, dependency installs, configuration changes, Vitest troubleshooting, commits, pushes or VS-02 implementation occurred.

**Verdict: BLOCKED — verification stopped on npm wrapper error; READY_FOR_TARGETED_REVIEW not established.** Proposed disposition: PO authorization for a subsequent bounded verification attempt using an approved command entry point. F-04 stays pending independent correction review. STOP.

## 13. Final PO acceptance and checkpoint — 2026-12-05

**Decision:** The Product Owner explicitly accepts VS-01 as **COMPLETED** for the hackathon practice scope with the limitations below. Final independent review verdict: **PASS_WITH_NON_BLOCKING_NOTES**. No production-release approval is granted. This section supersedes earlier current-status, blocker and acceptance statements without deleting their historical evidence. VS-02 stays **PLANNED**, with no implementation authorization.

**Roles:** ChatGPT Work is the independent local reviewer and tester. VS Code extensions (Codex, Claude, OpenCode) implement application changes. ChatGPT web is the project-level evidence assessor; PO and ChatGPT web research and assess decisions, with acceptance authority retained by the PO. This checkpoint explicitly authorizes documentation edits, two logical commits, and push to existing `main`; no new application change or repeated verification is authorized.

### Final supplied evidence (PO-reported; not repeated at checkpoint)

| Evidence | Result | Provenance / qualification |
|---|---|---|
| Remote migration history matches local migration | PASS | PO-supplied; raw migration execution was not repeated or independently re-inspected here |
| Five persisted published resources | PASS | PO-supplied persistence evidence |
| RLS enabled | true | PO-supplied metadata |
| anon / authenticated SELECT grants | false / false | PO-supplied metadata; grants alone do not establish actual API denial |
| service_role SELECT grant | true | PO-supplied metadata |
| Resource browsing, guest access and source links | PASS | PO-supplied screenshots/checklist |
| Keyword, category and combined filtering | PASS | PO-supplied and earlier independent rendered-response evidence |
| F-04 correction | PASS | ChatGPT Work independently inspected the actual uncommitted source and diff; PO accepts correction |
| Comma, parentheses, quotes, backslash, percent and underscore | PASS for empty-state rendering / parser compatibility | PO reports manual browser screenshots with correct empty states and no loading errors; not positive literal-matching fixtures |
| Final `npm run lint` | PASS | PO-executed, PO-supplied result |
| Final `npx tsc --noEmit` | PASS | PO-executed, PO-supplied result |

PO clarification: the initial concatenated command error was a copy/paste issue, not an application defect. The separate historical npm PowerShell wrapper access-denied output in §12 remains preserved; its underlying cause was not independently diagnosed here.

### Independent local verification already executed in this chat

No checks were repeated for this checkpoint. These are the actual previously observed results, not new runs or PO-only reports:

- Lint: `node node_modules/eslint/bin/eslint.js .` — PASS, exit 0, no diagnostics.
- TypeScript: `node node_modules/typescript/bin/tsc --noEmit --incremental false` — PASS, exit 0, no diagnostics.
- Existing server: `http://localhost:3000`; one request per URL constructed with `URLSearchParams`. Full HTML bodies consumed; scripts/styles/tags removed to inspect server-rendered text. No browser automation, hydration or layout verification by this method. A prior sandboxed request failed with EACCES; a later PO-authorized run outside the sandbox succeeded.

| Request path | Expected and actual rendered evidence | HTTP | Resource-loading error | Result |
|---|---|---|---|---|
| `/resources?q=linkedin` | `1 resources found`; LinkedIn Jobs; 1 Visit Source link | 200 | Absent | PASS |
| `/resources?category=job-board` | `3 resources found`; LinkedIn Jobs, JobsDB Thailand, Handshake Students; 3 Visit Source links | 200 | Absent | PASS |
| `/resources?q=linkedin&category=job-board` | `1 resources found`; LinkedIn Jobs; 1 Visit Source link | 200 | Absent | PASS |
| `/resources?q=hello%2Cworld` | Empty state; 0 Visit Source links | 200 | Absent | PASS |
| `/resources?q=%28test%29` | Empty state; 0 Visit Source links | 200 | Absent | PASS |
| `/resources?q=%22test%22` | Empty state; 0 Visit Source links | 200 | Absent | PASS |
| `/resources?q=a%5Cb` | Empty state; 0 Visit Source links | 200 | Absent | PASS |
| `/resources?q=50%25` | Empty state; 0 Visit Source links | 200 | Absent | PASS |
| `/resources?q=a_b` | Empty state; 0 Visit Source links | 200 | Absent | PASS |

Exact empty state: `No resources found. Try adjusting your search or filter.` Loading-error text checked: `Failed to load resources`.

**Data API evidence-source distinction:** the final PO-supplied acceptance summary labels actual anonymous/authenticated denial tests NOT_RUN and accepts the supplied permission metadata. Preserve that supplied limitation, but do not erase the stronger independently observed result: ChatGPT Work previously made one anonymous `GET /rest/v1/resources?select=id&limit=1`, with publishable key in the `apikey` header, no Authorization/Cookie header and no server secret key. Actual response: HTTP **401**, code **42501**, message **permission denied for table resources** — anonymous table-access denial **PASS**. Credential values were not printed. Authenticated denial remains **NOT_RUN** because no authorized test session was supplied or accessed. Broader mutation/authorization testing is not established by this anonymous SELECT check. No API or database checks were repeated for this checkpoint.

### Accepted limitations and deferred work

- Positive and near-miss literal-search fixtures: **NOT_RUN**. Empty punctuation results establish parser compatibility only, not full literal-matching semantics.
- PO-supplied actual anonymous/authenticated denial-test evidence: **NOT_RUN**; permission metadata passed. Separate independent anonymous SELECT denial: **PASS**, as detailed above. Authenticated denial remains **NOT_RUN**.
- Vitest: **DEFERRED**; no troubleshooting or retry authorized at this checkpoint.
- Language switcher and dynamic locale metadata: **DEFERRED** (F-05).
- Social-media-style redesign and instant category filtering: **DEFERRED**; no new features authorized.
- Unnecessary `SECURITY DEFINER` trigger cleanup: **DEFERRED**.
- Earlier Next.js development indicator: **NOT INVESTIGATED**.
- Post-correction production build: **NOT_RUN**.
- Earlier reviewer/implementer overlap on `a11dd85` remains historical context; this final targeted review covers the F-04 correction, not a broad re-audit of that commit.
- **TD-01–TD-07 approval discrepancy remains OPEN:** BUILD.md records APPROVED while canonical PROJECT.md retains PROPOSED. VS-01 acceptance does not resolve or imply approval of those decisions.

### Final disposition and accepted checkpoint

| Item | Final disposition |
|---|---|
| AC-01 | Accepted for practice scope: browsing/search/filter/source links pass; literal-search fixture limitation retained |
| AC-07 | PASS on PO-supplied migration/persistence evidence |
| AC-08 | PARTIAL evidence, explicitly accepted as a practice limitation; metadata and independent anonymous SELECT denial pass; authenticated/broader negative tests remain unverified |
| F-04 | Accepted source correction and runtime parser regression verification; no remaining practice-scope blocker |
| Final independent review | PASS_WITH_NON_BLOCKING_NOTES — ChatGPT Work |
| Project-level evidence assessor | ChatGPT web, through PO-supplied assessment |
| Explicit PO acceptance | GRANTED on 2026-12-05 — conditional hackathon practice scope only |
| Accepted application checkpoint | `7bf99a0` — F-04 correction on `a11dd85` (initial implementation `36c0477`) |
| Documentation checkpoint | Separate following commit records acceptance and existing vertical-slice documentation transition; its hash is reported to PO after commit |
| VS-01 | COMPLETED |
| VS-02 | PLANNED — separate authorization required |

**Checkpoint hygiene:** the complete tracked diff and all three new documentation files were inspected; the staged documentation paths were explicitly allowlisted and added lines scanned for credential-value patterns, with none found. No credential files are included. Optional `git diff --cached --check` exited 2 for the registry's two Markdown hard-break lines (trailing spaces on Status/Updated); formatting was preserved as a non-blocking documentation note, with no retry or troubleshooting. No application verification was repeated at this checkpoint.

**VS-01_COMPLETED — practice scope only. STOP; no VS-02 work or production release authorized.**
