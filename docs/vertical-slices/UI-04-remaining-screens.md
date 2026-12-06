# UI-04 — Remaining Screens

Status: COMPLETED — PO accepted 4289e7d0a0378aecefd3b97237199a1dc236cf84 on 2026-12-06 — authorized 2026-12-06. PO accepted UI-03 at 5a570a0e5a2140c64498b2cf996c388167cb31af. Acceptance recorded at 555c2bd, fast-forward merged/pushed to main. Work branch: feat/ui04-remaining-screens.

## Design and bounded implementation plan

Actual Figma context/screenshot/assets and recursive motion retrieved from InternConnect file V83xdzu0q92uD4NLmSDngq, My Profile frame6:1352. Adapt its 80px account tile, 28px header, white24px rounded section cards, 24px padding, 16/24px gaps, activity navigation and safe actual own-content cards. Reuse existing five-second header float/icon rotation and reduced-motion support. No extended profile, photo editing, saved internships, fictional activity or notifications.

1. Account: remove raw claims, verified session, explicit safe email and own-contribution dashboard; discoverable own/admin workflows with server-side role gates retained.
2. Student screens: consistent support discussions/questions/replies, preparation resources/tips/local checklist and support contact directory, using existing services/handlers/notices.
3. Forms/auth: integrate opportunity submission and company suggestion forms, all authentication pages, preserving handlers, validation and existing error/redirect behavior.
4. Personal/admin: status cards, moderation queues, report workflows and their existing action contracts/conflict handling; no database or backend redesign.
5. Focused TypeScript/lint/read-only HTTP, independent review, execution evidence, commit/push feature branch for independent review.

## Scope limits

Keep all privacy, safe DTO, locale, auth, search/report and moderation boundaries. Synthetic existing practice data only. No migrations/dependencies or broader feature-suite reruns. Manual browser interactions and deferred authentication redirect/error hardening belong to UI-05. UI-05, G1 and deployment are not started.

## Evidence

### Implemented scope and design adaptation

- /protected now verifies the session through getUser and renders only explicit account email plus existing safe own-submission DTOs. Raw authentication claims and metadata display is removed. The Figma 80px account tile/white header/section/activity navigation composition is adapted to supported account/contribution features; no photo editor, biography, education, saved internships or invented identity/activity.
- My Profile user glyph from frame6:1385 asset40639.svg is downloaded locally to public/design/ui04/account.svg (20×20 intrinsic/callsite dimensions). Existing brand/Inter assets and shared five-second header float/icon rotation are reused. Reduced motion stays supported. No temporary Figma URLs at runtime.
- New shared ScreenHeader/ScreenPanel and scoped workflow styles cover support discussions, questions/replies, senior tips, preparation resources/device-local readiness checklist, guidelines/contact filters, submission forms, own status lists, auth and all four moderation/report queues. Existing source/peer/privacy/unknown/local-only notices remain visible.
- The account sidebar/header link makes the dashboard discoverable. Own-area activity navigation links all five personal workflows. Admin header/account entries use requireAdmin; a new admin layout also gates navigation/content with the same existing service. Existing service/API authorization checks remain in place. Two old unconditional admin shortcuts on student status pages were removed in favor of verified admin navigation.
- Authentication pages reuse a responsive centered card with existing field/state/handler behavior. Only composition, semantic heading/control styles and error color changed; confirmation redirect/provider-error hardening is explicitly untouched for UI-05.
- Student/admin controls retain exact fields, required/maxLength attributes, anonymity, busy/uncertain/conflict handling, expected status/version payloads, report targets, and moderation actions. No library service, API route, schema, migration, grant, package or lockfile changed.

### TypeScript — PASS

node node_modules/typescript/bin/tsc --noEmit exited 0 after final code changes.

### Lint — PASS

node node_modules/eslint/bin/eslint.js app components tests/ui04-http.mjs exited 0 after final code changes.

### HTTP and access/ownership — PASS

New focused read-only check: node --env-file=.env.local --env-file=.env.vs03.local tests/ui04-http.mjs exited 0 against the existing network-enabled local dev server and designated synthetic student A/student B/admin accounts. No accounts/fixtures were provisioned.

Assertions cover EN/MY/TH public support/preparation/contact/auth output; all six auth-page compositions; device-local checklist notice/checkbox rendering; guest denial for account, all personal/admin routes and gated forms; actual discussion/reply/senior-tip data/report controls; support contact filter and invalid state; safe account email/own-content rendering with no raw metadata/session/private author identifiers; cross-user own-submission exclusion; all five personal/status pages; ordinary-student denial on all four admin screens; verified-admin queue/navigation discovery; authenticated opportunity, suggestion, question and senior-tip form fields. Tests read existing APIs/services and practice data; session cookies/private mappings stay in memory, and newly opened sessions are signed out locally. No content submission, moderation/report write, database write or provider call.

Compiled CSS assertions passed for shared remaining-screen/form/navigation/auth/moderation styles and reduced motion. Local SVG MIME delivery and intrinsic20×20 geometry passed. New ui04 keys match in EN/MY/TH (8 each). git diff --check passed. Successful accepted feature suites were not rerun; no Vitest troubleshooting or build/infrastructure change.

### Independent review — PASS with minor correction

Read-only review found no critical/important regression in session/role/ownership gates, safe DTOs, form payloads/validation/error states, report targets, moderation version checks or localization. It flagged two pre-existing unconditional admin shortcuts; these were removed, retaining verified header/account/admin-area navigation. Final focused checks passed afterward.

### UI-05 deferrals — NOT_RUN / DEFERRED

No browser automation was performed. Final visual fidelity, responsive geometry, hydration, keyboard/focus navigation, sidebar state, auth/account navigation interactions, form submissions, report/moderation mutations, locale/logout behavior, readiness checklist localStorage persistence/reset and animation/reduced-motion appearance still require the manual UI-05 checks. HTTP/streamed output is not browser rendering. No translation/provider invocation, new translation-quality or native-speaker wording review was performed.

Authentication confirmation redirect constraints and provider-error sanitization remain deferred to UI-05; no hardening work was started. Existing prototype/public-release limitations remain. UI-05, G1 and deployment are unstarted. Commit/push of feat/ui04-remaining-screens is authorized for independent review; UI-04 merge requires later PO acceptance.

## PO acceptance — 2026-12-06

PO accepted `4289e7d0a0378aecefd3b97237199a1dc236cf84` and authorized merge to main and normal push. UI-05 integration verification and final corrections are separately authorized; manual browser checks remain unperformed. No G1 or deployment authorization.
