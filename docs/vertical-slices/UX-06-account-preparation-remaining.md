# UX-06 — Account, Preparation and Remaining Screens

Status: READY_FOR_ACCEPTANCE · 2026-12-07 · baseline 03f62c974beea9cd3a2fe98c4f246a51d64db540.

Independent UX-05 review passed with non-blocking notes at the baseline. Full manual acceptance remains pending for UX-01–05, including UX-04 reading order and UX-05 report disclosure/fragment focus. PROJECT.md D11 remains authority. This final bounded stage covers /protected, /my/*, /preparation/*, /auth/*, /opportunities/submit and /admin/*. Standing main commit/push is explicitly authorized; no demo data, G1 or deployment.

## Plan and decisions

- Scope presentation through remaining-route wrappers, retaining shared shell, tokens and reviewed UX-01–05 routes. Hallmark app-screen guidance and Astryx responsive/forms/checklist references support compact lists and task-focused forms.
- Consolidate account destinations into one activity list; preserve verified email and server role discovery. Retain private list/queue services and all legal actions/version guards.
- Reuse accepted public post headers for peer tips, separate content with compact surfaces, add accessible native checklist progress without changing storage/reset/failure logic. Browser-local privacy notice stays adjacent.
- Align auth/contribution controls and moderation queues through scoped styles, semantic statuses, localized shaped loading and responsive wrapping. No change to authentication validator, mutations, schemas or authorization.
- Focused rendering/storage/auth/manager/dictionary checks, TypeScript, ESLint, read-only multilingual guest/student/admin HTTP, static design sweep, one bounded final review. Commit/push main and leave localhost running.

Ruling: use existing main directly as explicitly requested; no extra worktree or approval stage. No global primitive/root-layout changes. UI styling tests are unnecessary; regressions focus on semantic progress, privacy/action visibility and account navigation.

## Evidence and manual acceptance

PASS: 35 focused regressions, including three new rendered checks observed RED then GREEN: account destination uniqueness/verified-email privacy/admin entry; safe anonymous shared tip headers/hidden public-action exclusion; native labelled progress only after storage readiness with failure controls preserved. Retained storage persistence/reset/failure, strict auth/OTP/error handling, no automatic submission, cross-account draft guards, managed opportunity visibility/legal actions/version preconditions and EN/MY/TH dictionary parity all pass. No fixtures changed or deleted. Existing harmless Node module-type notices retained.

PASS: TypeScript and focused ESLint. Static Hallmark app sweep: 0 FAIL/REFLEX; F6 numeric-selector false positive on localized status prose waived; checklist status uses tabular numerals. F7 same-container warning refers to consistent form controls and is waived deliberately. No render/capture tooling. No production build or unrelated backend suites repeated.

PASS: read-only tests/ux06-http.mjs on localhost in EN/MY/TH: public preparation/auth/error/success/recovery screens, invalid tip, guest contribution/private/admin gates; existing trusted synthetic student owner lists/contribution forms, student denied moderation, authorized admin queues and signed-in contextual login bypass. Sessions signed out locally afterward. Initial test assertion incorrectly counted the shared locale selector as a moderation control; corrected to inspect the queue region, then full check passed. No content/moderation/provider writes. Additional read-only EN/MY/TH populated tip detail/header/back-link checks passed using /api/preparation; the initial probe to the POST-only /api/preparation/tips correctly returned 405 and was corrected without application changes.

PASS: bounded fresh-context review found no blockers. All changes confined to remaining routes and scoped styles, safe status attributes, shared tip presentation and localized loading. Root layout, auth validator, service/DTO/schema/storage/mutation handlers, database, fixtures and local skill files unchanged. Shared SuggestionShell is used only by personal/admin suggestion pages.

## Manual acceptance — NOT_RUN

Leave http://localhost:3000 running. HTTP/render checks cannot establish hydrated geometry, focus or full browser acceptance.

1. Desktop/mobile 320–390px, zoom and EN/MY/TH: account activity list, personal/admin navigation alignment and wrapping, long text, form labels/controls, statuses and bottom-navigation clearance.
2. Checklist: hydrated progress/checkbox keyboard use, refresh/cross-tab persistence, reset, blocked/malformed storage, browser-local notice; no account synchronization is implied.
3. Preparation resources, populated/empty tip feeds, tip detail/report, anonymous/named tip contribution, success/error/uncertain states. Translation stays exclusive to company experiences.
4. Login/signup/recovery/update/confirmation/error keyboard paths; same-account and changed-account expired drafts, safe contextual returns and explicit submission. Existing mutation/backend evidence reused.
5. Admin queue content, status filters, legal actions, stale/version/uncertain feedback and existing confirmation requirements with trusted synthetic accounts only. No moderation writes performed in this stage.
6. Preserve all earlier manual acceptance: UX-03 list/detail scroll/history/mobile; UX-02 expired-session draft identity; UX-04 DOM versus visual source-context/experience reading order; UX-05 disabled report disclosure activation, hash return/same-page Reply focus and scroll. UI-05 browser/email checks remain pending.

No additional redesign stage, demo data changes, G1 or deployment.

## Reviewed implementation checkpoint

PO records independent UX-06 review PASS at `f7d97d054dcbb7bfeda24e64c5d272f61cdaac0a` with non-blocking notes. UX-01–06 redesign implementation scope is closed. All manual acceptance above and in earlier records remains pending for the final integration gate; no full browser acceptance, G1 or deployment is implied. Demo Data Preparation is separately authorized and does not reopen UI implementation.
