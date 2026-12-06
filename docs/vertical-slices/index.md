# Vertical Slice Task Registry

**Status:** VS-01–08 COMPLETED — controlled prototype; G0 PASS — focused core integration; VS-09 READY_FOR_REVIEW; stopped before final UI integration/G1/deployment
**Updated:** 2026-12-06
**Owner rule:** one active task at a time; an unresolved blocked or review-pending task still occupies the active slot unless the PO explicitly defers it.

## Task registry

| ID | Task | Priority | Status | Record | Relevant commit | Outstanding blockers |
|---|---|---|---|---|---|---|
| VS-01 | Internship Discovery Hub | P0 | COMPLETED — conditional practice scope only | [VS-01-discovery-hub.md](VS-01-discovery-hub.md#13-final-po-acceptance-and-checkpoint--2026-12-05) | `7bf99a0` (F-04 correction on `a11dd85`) | Accepted practice limitations in §13; no production-release approval; technical approval resolved in PROJECT.md by latest PO decision |
| VS-02 | Company Knowledge Base | P0 | COMPLETED — controlled prototype | [VS-02-company-knowledge-base.md](VS-02-company-knowledge-base.md#17-vs-02-completion-summary--2026-12-05) | `9ab6da0` | PO accepted; practice limitations retained |
| VS-03 | Safe Contribution and Moderation | P0 | COMPLETED — controlled prototype | [VS-03-safe-contribution.md](VS-03-safe-contribution.md) | `d7b2e6b` | PO accepted; practice limitations retained |
| VS-04 | Real Content Translation and Persistent Cache | P0 | COMPLETED — controlled prototype | [VS-04-translation.md](VS-04-translation.md) | `94ce566` implementation | PO accepted; existing practice limitations retained |
| G0 | Core Demo Acceptance Gate | P0 | COMPLETED — focused PASS | [G0-core-integration.md](G0-core-integration.md) | `94ce566` baseline | Prior accepted limitations retained; no comprehensive audit |
| VS-05 | Community Opportunities | P1 | COMPLETED — controlled prototype | [VS-05-community-opportunities.md](VS-05-community-opportunities.md) | `566f167` accepted main | PO accepted; opportunity reporting deferred to VS-06; practice limitations retained |
| VS-06 | Internship Support Center | P1 | COMPLETED — controlled prototype | [VS-06-support-center.md](VS-06-support-center.md) | `14e45c3` correction; `302a40c` accepted main | PO accepted including F-01 at `14e45c3`; existing prototype limitations retained |
| VS-07 | Company Suggestions | P1 | COMPLETED — controlled prototype | [VS-07-company-suggestions.md](VS-07-company-suggestions.md) | `d5cd3cd` implementation; `8a666d6` accepted main | PO accepted at `d5cd3cd`; existing prototype limitations retained |
| VS-08 | Preparation Center | P2 | COMPLETED — controlled prototype | [VS-08-preparation-center.md](VS-08-preparation-center.md) | `1a01eb5` implementation; `66b9457` accepted main | PO accepted; existing prototype limitations retained |
| VS-09 | Support Resources and Localization | P2 | READY_FOR_REVIEW | [VS-09-support-localization.md](VS-09-support-localization.md) | Review branch `feat/vs09-support-localization`; baseline `66b9457` | Focused checks PASS; browser interaction/layout NOT_RUN; PO independent review pending |
| G1 | Final Demo and Release Gate | Required | PLANNED | *(create record when task starts)* | — | — |

## Supported statuses

PLANNED · ACTIVE · BLOCKED · HUMAN_ACTION_REQUIRED · READY_FOR_REVIEW · CHANGES_REQUIRED · READY_FOR_ACCEPTANCE · COMPLETED · DEFERRED

## Rules

1. Read this registry and the active task record before starting implementation.
2. Work on only one authorized vertical slice at a time.
3. The active task record is the primary implementation evidence for that slice.
4. A task is COMPLETED only after explicit PO acceptance.
5. Individual records are created only when a task is about to start — no empty placeholder records.
