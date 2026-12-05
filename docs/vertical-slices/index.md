# Vertical Slice Task Registry

**Status:** VS-01 COMPLETED — conditional hackathon practice-scope acceptance; VS-02 COMPLETED — controlled prototype; VS-03 COMPLETED — controlled prototype; VS-04 READY_FOR_REVIEW — Google prerequisite pending
**Updated:** 2026-12-06
**Owner rule:** one active task at a time; an unresolved blocked or review-pending task still occupies the active slot unless the PO explicitly defers it.

## Task registry

| ID | Task | Priority | Status | Record | Relevant commit | Outstanding blockers |
|---|---|---|---|---|---|---|
| VS-01 | Internship Discovery Hub | P0 | COMPLETED — conditional practice scope only | [VS-01-discovery-hub.md](VS-01-discovery-hub.md#13-final-po-acceptance-and-checkpoint--2026-12-05) | `7bf99a0` (F-04 correction on `a11dd85`) | Accepted practice limitations in §13; no production-release approval; technical approval resolved in PROJECT.md by latest PO decision |
| VS-02 | Company Knowledge Base | P0 | COMPLETED — controlled prototype | [VS-02-company-knowledge-base.md](VS-02-company-knowledge-base.md#17-vs-02-completion-summary--2026-12-05) | `9ab6da0` | PO accepted; practice limitations retained |
| VS-03 | Safe Contribution and Moderation | P0 | COMPLETED — controlled prototype | [VS-03-safe-contribution.md](VS-03-safe-contribution.md) | `d7b2e6b` | PO accepted; practice limitations retained |
| VS-04 | Real Content Translation and Persistent Cache | P0 | READY_FOR_REVIEW | [VS-04-translation.md](VS-04-translation.md) | `d7b2e6b` baseline | Independent implementation verified; real-provider AC-05/06 blocked by Google credential/API/billing/provider quotas pending PO setup |
| G0 | Core Demo Acceptance Gate | P0 | PLANNED | *(create record when task starts)* | — | — |
| VS-05 | Community Opportunities | P1 | PLANNED | *(create record when task starts)* | — | — |
| VS-06 | Internship Support Center | P1 | PLANNED | *(create record when task starts)* | — | — |
| VS-07 | Company Suggestions | P1 | PLANNED | *(create record when task starts)* | — | — |
| VS-08 | Preparation Center | P2 | PLANNED | *(create record when task starts)* | — | — |
| VS-09 | Support Resources and Localization | P2 | PLANNED | *(create record when task starts)* | — | — |
| G1 | Final Demo and Release Gate | Required | PLANNED | *(create record when task starts)* | — | — |

## Supported statuses

PLANNED · ACTIVE · BLOCKED · HUMAN_ACTION_REQUIRED · READY_FOR_REVIEW · CHANGES_REQUIRED · READY_FOR_ACCEPTANCE · COMPLETED · DEFERRED

## Rules

1. Read this registry and the active task record before starting implementation.
2. Work on only one authorized vertical slice at a time.
3. The active task record is the primary implementation evidence for that slice.
4. A task is COMPLETED only after explicit PO acceptance.
5. Individual records are created only when a task is about to start — no empty placeholder records.
