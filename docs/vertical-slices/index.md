# Vertical Slice Task Registry

**Status:** VS-01–09 COMPLETED — accepted controlled prototype scope; G0 PASS — focused core integration; feature implementation FROZEN; UI-02–04 accepted; UI-05 checkpoint preserved; UX-01 working design baseline; UX-02 visual direction accepted; UX-03–06 independent reviews passed; redesign implementation CLOSED, manual acceptance pending; DEMO-01 READY_FOR_REVIEW; Opportunity Feed Refinement independent review PASS; Universal Public Content Translation READY_FOR_REVIEW
**Updated:** 2026-12-07
**Owner rule:** one active task at a time; an unresolved blocked or review-pending task still occupies the active slot unless the PO explicitly defers it.

## Task registry

| ID | Task | Priority | Status | Record | Relevant commit | Outstanding blockers |
|---|---|---|---|---|---|---|
| TRANS-01 | Universal Public Content Translation | P0 | READY_FOR_REVIEW | [universal-public-translation.md](universal-public-translation.md) | baseline `d4adc94` reviewed PASS | Hydrated/manual/native-language acceptance pending; all prior notes preserved |
| VS-01 | Internship Discovery Hub | P0 | COMPLETED — conditional practice scope only | [VS-01-discovery-hub.md](VS-01-discovery-hub.md#13-final-po-acceptance-and-checkpoint--2026-12-05) | `7bf99a0` (F-04 correction on `a11dd85`) | Accepted practice limitations in §13; no production-release approval; technical approval resolved in PROJECT.md by latest PO decision |
| VS-02 | Company Knowledge Base | P0 | COMPLETED — controlled prototype | [VS-02-company-knowledge-base.md](VS-02-company-knowledge-base.md#17-vs-02-completion-summary--2026-12-05) | `9ab6da0` | PO accepted; practice limitations retained |
| VS-03 | Safe Contribution and Moderation | P0 | COMPLETED — controlled prototype | [VS-03-safe-contribution.md](VS-03-safe-contribution.md) | `d7b2e6b` | PO accepted; practice limitations retained |
| VS-04 | Real Content Translation and Persistent Cache | P0 | COMPLETED — controlled prototype | [VS-04-translation.md](VS-04-translation.md) | `94ce566` implementation | PO accepted; existing practice limitations retained |
| G0 | Core Demo Acceptance Gate | P0 | COMPLETED — focused PASS | [G0-core-integration.md](G0-core-integration.md) | `94ce566` baseline | Prior accepted limitations retained; no comprehensive audit |
| VS-05 | Community Opportunities | P1 | COMPLETED — controlled prototype | [VS-05-community-opportunities.md](VS-05-community-opportunities.md) | `566f167` accepted main | PO accepted; opportunity reporting deferred to VS-06; practice limitations retained |
| VS-06 | Internship Support Center | P1 | COMPLETED — controlled prototype | [VS-06-support-center.md](VS-06-support-center.md) | `14e45c3` correction; `302a40c` accepted main | PO accepted including F-01 at `14e45c3`; existing prototype limitations retained |
| VS-07 | Company Suggestions | P1 | COMPLETED — controlled prototype | [VS-07-company-suggestions.md](VS-07-company-suggestions.md) | `d5cd3cd` implementation; `8a666d6` accepted main | PO accepted at `d5cd3cd`; existing prototype limitations retained |
| VS-08 | Preparation Center | P2 | COMPLETED — controlled prototype | [VS-08-preparation-center.md](VS-08-preparation-center.md) | `1a01eb5` implementation; `66b9457` accepted main | PO accepted; existing prototype limitations retained |
| VS-09 | Support Resources and Localization | P2 | COMPLETED — controlled prototype | [VS-09-support-localization.md](VS-09-support-localization.md) | `cd4d13e` accepted implementation | PO accepted; recorded verification limits and deferred integration notes retained |
| UI-01 | Approved Figma mapping | UI | COMPLETED — PO-approved mapping | [UI-02 mapping record](UI-02-shared-foundation.md#approved-ui-01-mapping-and-exclusions) | 8650e02 baseline | Integration exclusions recorded with UI-02 |
| UI-02 | Shared Design System and Application Shell | UI | COMPLETED — PO accepted | [UI-02-shared-foundation.md](UI-02-shared-foundation.md) | `59c1754` | Accepted with recorded visual verification limits |
| UI-03 | Main Student Screens | UI | COMPLETED — PO accepted | [UI-03-main-student-screens.md](UI-03-main-student-screens.md) | `5a570a0` | Accepted with recorded manual visual limits |
| UI-04 | Remaining Screens | UI | COMPLETED — PO accepted | [UI-04-remaining-screens.md](UI-04-remaining-screens.md) | `4289e7d` | Accepted with manual browser checks deferred to UI-05 |
| UI-05 | Integration Verification and Final Corrections | UI | READY_FOR_REVIEW | [UI-05-integration-verification.md](UI-05-integration-verification.md) | UI-04 accepted baseline | Agent corrections/regressions/rendering PASS; PO browser checklist NOT_RUN; no G1/deployment |
| UX-01 | Community Home and Navigation | UX | READY_FOR_REVIEW | [UX-01-community-home.md](UX-01-community-home.md) | UI-05 `f4509f9` preserved | Focused checks PASS; localhost running; PO browser/email evaluation NOT_RUN; no commit/push/deploy |
| UX-02 | Community Feed and Post Experience | UX | READY_FOR_REVIEW | [UX-02-feed-post-experience.md](UX-02-feed-post-experience.md) | UX-01 `f3d5500` working baseline | Focused regressions/HTTP/typecheck/lint PASS; browser evaluation pending; no commit/push/deploy |
| G1 | Final Demo and Release Gate | Required | PLANNED | *(create record when task starts)* | — | — |
| UX-03 | Internship Discovery | UX | READY_FOR_ACCEPTANCE | [UX-03-internship-discovery.md](UX-03-internship-discovery.md) | `79057d3` independent review PASS | Non-blocking notes; full manual browser acceptance pending; UX-04 explicitly authorized |
| UX-04 | Company & Experience Pages | UX | READY_FOR_ACCEPTANCE | [UX-04-company-experiences.md](UX-04-company-experiences.md) | `a5d3a73` independent review PASS | Full manual acceptance and reading-order note retained for final accessibility verification; UX-05 explicitly authorized |
| UX-05 | Community Discussions and Support | UX | READY_FOR_ACCEPTANCE | [UX-05-community-support.md](UX-05-community-support.md) | `03f62c9` independent review PASS | Non-blocking notes; all manual acceptance requirements retained; UX-06 separately authorized |
| UX-06 | Account, Preparation and Remaining Screens | UX | READY_FOR_ACCEPTANCE | [UX-06-account-preparation-remaining.md](UX-06-account-preparation-remaining.md) | `f7d97d0` independent review PASS | UX implementation closed; all manual acceptance notes retained |
| DEMO-01 | Community Demo Data | Demo | READY_FOR_REVIEW | [DEMO-01-community-data.md](DEMO-01-community-data.md) | `f7d97d0` reviewed baseline | 119 seeded examples; no-op rerun and public/private EN/MY/TH checks PASS; technical fixtures remain visible; manual pending; no G1/deployment |
| OPP-FEED | Opportunity Feed Refinement | UX refinement | INDEPENDENT_REVIEW_PASS — manual pending | [opportunity-feed-refinement.md](opportunity-feed-refinement.md) | `d4adc94` reviewed checkpoint | 21 focused regressions/typecheck/lint/EN-MY-TH HTTP PASS; Home/Job Resources/data preserved; manual evaluation pending |

## Frozen feature checkpoint — 2026-12-06

PO accepted VS-09 at `cd4d13e`; VS-01 through VS-09 are completed within the accepted controlled prototype scope. Prior limitations and historical evidence remain in their task records. No public-release approval is implied.

UI-04 removed the raw authentication claims display and is accepted. UI-05 implements authentication redirect/OTP/error hardening and managed opportunity corrections with focused passing evidence; PO manual browser acceptance remains pending in the UI-05 checklist. G1, deployment and additional feature development require separate authorization. Historical acceptance evidence remains in each task record.

PO subsequently accepted the UX recovery proposal and authorized UX-01 Community Home and Navigation on 2026-12-07. This is the active bounded task; UI-05's checkpoint and pending manual evidence are preserved. Remaining pages and backend/database architecture are outside the recovery scope.

PO subsequently authorized the UX-01 review commit/push (`f3d5500`), accepted its general direction as the working design baseline, and authorized UX-02 home-feed refinement. UX-02 now owns the active task; earlier pending manual evidence is preserved. No further commit/push/merge/deployment authorization.

**Subsequent repository authorization (PO, 2026-12-07):** Authorized merging all agent-created branch work into `main`, and standing direct-main editing/commit/push for this personal training project. GitHub CLI access verified with existing login; no open PRs. All earlier feature branch tips are ancestors of UX-02 `ecfd9a9`; fast-forward integration therefore includes UI-05 `f4509f9`, UX-01 `f3d5500`, UX-02 `ecfd9a9` and all prior branch work. Manual browser evaluation remains pending; this Git integration is not a G1/public-release or deployment approval. Branch references are retained.

Integration verification: all 38 focused UX-02/UX-01/UI-05 regressions PASS on the integrated `main` tree; `git diff --check` PASS; no local or fetched remote feature branch has additional unmerged commits. No production build, deployment, database writes or additional browser checks performed for this Git-only task.

UX-02 bounded visual refinement (PO-authorized 2026-12-07) is ready for PO visual evaluation: stronger palette/type/states, concise anonymous labels, stable shared shell alignment and composer reveal/focus. Focused evidence is in the existing UX-02 record. Manual browser acceptance remains pending; no commit/push/merge or UX-03 is authorized for this refinement.

Subsequently, PO authorized committing and pushing the bounded UX-02 refinement to `main`. Manual visual evaluation remains pending; UX-03 and deployment remain unauthorized.

## Supported statuses

Latest PO decision: Opportunity Feed Refinement at d4adc94 independently reviewed PASS with non-blocking notes. Universal Public Content Translation is the sole active bounded task, explicitly superseding prior experience-only limits. Its implementation is ready for review; prior UX/UI manual acceptance and DEMO-01 fixture-isolation notes remain preserved. No G1/deployment.

PLANNED · ACTIVE · BLOCKED · HUMAN_ACTION_REQUIRED · READY_FOR_REVIEW · CHANGES_REQUIRED · READY_FOR_ACCEPTANCE · COMPLETED · DEFERRED

## Rules

1. Read this registry and the active task record before starting implementation.
2. Work on only one authorized vertical slice at a time.
3. The active task record is the primary implementation evidence for that slice.
4. A task is COMPLETED only after explicit PO acceptance.
5. Individual records are created only when a task is about to start — no empty placeholder records.
