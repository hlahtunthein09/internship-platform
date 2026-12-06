# UI-05 — Integration Verification and Final Corrections

Status: READY_FOR_REVIEW — agent corrections complete; PO manual acceptance pending — PO authorized 2026-12-06. UI-04 accepted at 4289e7d0a0378aecefd3b97237199a1dc236cf84; acceptance f8cf0d7 merged/pushed to main without force. Working branch: codex/ui05-integration-verification. PO subsequently authorized UI-05 commit/push for independent review; merge remains unauthorized.

## Bounded plan

1. Auth confirmation: validate explicit installed email OTP variants, single request values and registered internal UI destinations before token verification; safe localized error codes only; retain successful confirmation and recovery destinations.
2. Managed opportunity previews: separate public actions from management rendering without assuming status alone establishes published-parent visibility. Preserve source/review data and all moderation/ownership contracts.
3. New focused regression tests, full dictionary key parity, TypeScript/lint and read-only application rendering with designated synthetic accounts/fixtures. Reuse accepted backend evidence; no completed suites, provisioning, schema/dependency changes or browser automation.
4. Independent focused review, start/leave application available to PO, concise manual browser checklist. Browser checks remain NOT_RUN until PO performs them; no G1/deployment.

## Root causes

The confirmation route passes unvalidated next to Next redirect, casts arbitrary type and appends raw provider messages to URLs. The auth error page echoes query text. Managed opportunities reuse public cards, including detail/report actions for rows not necessarily visible through the public view.

## Evidence

### Authentication correction

A small tested confirmation boundary validates the registered internal page path, allowed search filters/anchors, normalization/encoding/backslash/control-character cases and duplicate parameters before constructing the auth client or calling verifyOtp. Explicit supported email OTP types are signup, invite, magiclink, recovery, email_change and email. Recovery without next defaults to /auth/update-password; normal confirmation retains / by default and validated explicit destinations. No invalid destination consumes a token.

Provider failures/exceptions map only to bounded public error codes. The error page renders safe EN/MY/TH messages and canonicalizes legacy raw error/unknown/duplicate-code URLs without forwarding raw values. Existing form error mapping remains safe and unchanged. No request retry on ambiguous verification. Registered destinations must be maintained when application routes change.

### Managed-card correction

OpportunityManager explicitly requests managed mode. All managed previews render title as text and omit public opportunity/company detail links and report controls: approved status alone cannot establish published-parent visibility. Public listing cards retain those actions. Existing requirements/source date are shown in previews so review data remains accessible. Moderation actions, status/version preconditions, DTOs and visibility services are unchanged.

### Focused regressions and dictionary parity — PASS

node --test tests/ui05-auth-confirmation.test.mjs tests/ui05-auth-rendering.test.mjs tests/ui05-dictionaries.test.mjs tests/ui05-managed-opportunities.test.mjs: 18/18 PASS after final corrections. Auth boundary began RED 5/5; managed actual-render regression began RED 5/7; legacy URL canonicalization had an additional RED→GREEN actual-page regression. Production helpers/routes and actual React card/manager/error-page rendering are exercised with framework/provider boundaries stubbed. Positive signup/recovery wiring, supported/unsupported types, malicious/malformed destinations, duplicate parameters, provider exceptions, localized safe errors, public/managed affordances and legal moderation payloads are covered. Complete EN/MY/TH leaf-key/type/placeholder parity passed. Existing harmless Node module-type warning retained; no package/config changes.

### TypeScript — PASS

node node_modules/typescript/bin/tsc --noEmit exited0 after final production changes.

### Lint — PASS

Focused ESLint on app/auth, components/opportunities, lib/features/auth, all new UI-05 tests and shared render helper exited0 with no warnings. Initial unused test import was removed.

### Application/HTTP rendering — PASS

node --env-file=.env.local --env-file=.env.vs03.local tests/ui05-http.mjs exited0. Actual HTTP confirms unsafe/unsupported requests redirect only to bounded internal errors; legacy/unknown/duplicate error URLs canonicalize and final messages render in EN/MY/TH. Landing, resources, public opportunities, support, preparation, login, password-update and account pages render without streamed runtime errors. Public opportunities keep detail/report actions; real own/admin management pages suppress inappropriate public actions. Existing trusted synthetic sessions only; no content/DB writes or translation calls in this smoke check.

### Live recovery/session verification — PASS (non-browser)

node --env-file=.env.local --env-file=.env.vs03.local tests/ui05-recovery-integration.mjs exited0. Reused the existing designated synthetic student and verified trusted identity before supported Auth admin recovery-link generation (no email). Hash/link/session values stayed in memory, never in dev request URLs, files or logs. Unsafe next rejected before consumption; the same token then verified once through the production confirmation helper + real SDK, selected default /auth/update-password and produced a cookie session accepted by /protected. Temporary new sessions signed out locally. No password change, new account or application-data write. No retry/fixture mutation. This checks Auth/session behavior, not an emailed link click or browser behavior.

### Independent focused review — PASS

Read-only independent review found no important defect in redirect/type/error boundaries or managed-card changes. Final canonical-error-URL delta separately reviewed: fixed-code redirects terminate, canonical requests render and raw values are never forwarded. Destination registry maintenance and non-browser test limits are retained below. git diff --check passed.

### Application available to PO

Existing network-enabled Next development server remains running at http://localhost:3000 with current UI-05 changes. Current rendering checks confirmed availability. No infrastructure/dependency/schema changes, browser automation install/use, completed backend-suite reruns, translation-provider calls, G1 or deployment. Existing feature acceptance evidence is reused.

## Manual browser acceptance checklist

**All items NOT_RUN.** Use existing STUDENT_A/STUDENT_B and ADMIN credentials from ignored .env.vs03.local, only synthetic content, and separate sessions as needed. Record PASS/FAIL/PARTIAL/BLOCKED with observations after performing each item; automated HTTP/React rendering is not browser acceptance.

- [ ] **Layout/navigation/keyboard:** Check desktop and narrow mobile, sticky header/sidebar disclosure, no horizontal overflow, readable long MY/TH text; test skip link, Tab focus, Enter/Space and Escape without a mouse.
- [ ] **Auth/logout/locales:** Sign in/out and confirm guest denial; switch EN/MY/TH and reload. Check legitimate confirmation/recovery with a supported test link, recovery destination and safe localized failures; invalid/external next and unsupported OTP stay internal. Verify legacy error URL becomes a bounded code. Emailed-link clicks/password changes are not yet browser-verified.
- [ ] **Discovery/opportunities:** Search/filter resources and opportunities, check empty results, source links and public details; missing/nonpublic details must not reveal private content.
- [ ] **Experiences/moderation/translation:** Submit synthetic named/anonymous experience, check pending-only owner status, approve/hide as admin and verify guest visibility. Prefer an already-cached target/version for translation; confirm machine label and original/translation toggle without unnecessary provider calls.
- [ ] **Support/reports:** Open discussions/replies; ask/reply using synthetic text, exercise reporting and own-report status, verify hidden-content/access behavior and safe attribution.
- [ ] **Preparation checklist:** Toggle readiness items, reload to confirm device-local persistence, reset and reload; check local-only/loading/storage notices and senior-tip/resource links.
- [ ] **Suggestions/personal status:** Submit a synthetic company suggestion and inspect personal experience/opportunity/suggestion/tip/report status pages; nonpublic managed records must have no public-detail/report actions, with source/review data still readable.
- [ ] **Admin workflows:** As admin, navigate all four moderation/report queues, filter/refresh and approve/reject/hide/resolve supported synthetic fixtures; check status changes and stale/conflict feedback. As student/guest, verify denial. Do not infer success from HTTP status alone.

Manual browser geometry, hydration, focus, navigation, interaction, locale/font quality, source actions, checklist localStorage and visual motion/reduced-motion behavior remain NOT_RUN. A genuine recovery token/session was verified programmatically; browser OTP/password-reset interaction remains NOT_RUN. New localized copy still needs human wording review.

UI-05 is returned for manual acceptance and focused independent review. PO authorized committing/pushing the completed corrections, focused tests, execution record and manual checklist on codex/ui05-integration-verification. Completed tests are not repeated; all browser checklist items remain NOT_RUN. Application is left running for PO verification. No merge, G1 or deployment authorized.
