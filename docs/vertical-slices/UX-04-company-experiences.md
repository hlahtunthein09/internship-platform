# UX-04 — Company & Experience Pages

Status: READY_FOR_REVIEW · 2026-12-07 · baseline main `79057d332727e63e1c106167d6da29c441caf7d1`.

Subsequent PO checkpoint: independent review of UX-04 `a5d3a737572097c35d080704a8a7225c2936c0a7` passed with non-blocking notes. Retain the source-context/experience reading-order note below for final accessibility verification. Full manual browser acceptance remains pending; UX-05 is subsequently authorized.

PO records independent UX-03 correction review PASS with non-blocking notes. Full manual browser acceptance remains pending. UX-04 alone is active: /companies, /companies/[id], /companies/[id]/contribute and /companies/suggest. PROJECT.md governs; standing AGENTS.md direct-main commit/push applies. No UX-05 or deployment.

## Bounded design and implementation plan

Hallmark app-screen and Astryx responsive/list/form guidance support the accepted shell, green tokens and typography. LinkedIn company hierarchy and Threads text-first posts guide composition, without unsupported social actions or invented company claims.

- [x] Add focused RED tests for directory/profile presentation, context URLs/auth, compact experience rendering and existing forms/states.
- [x] Introduce scoped directory/profile/form-page components and CSS; four route wrappers supply localized loading. Directory uses compact rows, available industry/location, bounded matching counts, search and Suggest Company. Profile shows real fields/external links with source/eligibility notices and prioritizes approved experience posts using UX-02 PostHeader/compact translation. Generic avatar for every author; anonymous attribution ignores any supplied private name.
- [x] Preserve `q` on directory/profile/contribution/suggestion return links and guest login intent. Validate using the existing company schema. Extend auth queries to exact UUID company detail/contribute paths and /companies/suggest only; retain all existing defenses and UX-03 allowance. Invalid/nonpublic profiles remain unavailable/notFound.
- [x] Reuse unmodified ContributionForm/SuggestionForm handlers, fields, validation and success/error states. Flatten presentation through wrapper-scoped CSS only; do not change Home, shared form behavior, account/admin pages or backend contracts.
- [x] Run focused regressions, TypeScript/ESLint, static sweep, read-only EN/MY/TH HTTP and bounded review; record remaining manual checks, commit/push under standing authorization and leave localhost running.

Native route links preserve history and progressive navigation. Forms remain explicit submissions; login never submits content. Existing accepted service/RLS/translation evidence is retained; no new dependencies, schema/migration, fixture changes, browser automation or broad audit.

## Verification

PASS: eight new UX-04 React/Node tests (six began RED) cover compact directory/counts/search context, invalid/empty/unavailable states, safe anonymous and named generic headers, compact translation/version wiring, invalid/nonpublic profile handling, guest/member forms, exact strict auth query permissions, actual reused forms' success/uncertain feedback and localized loading/empty experiences. Existing in-memory test inputs remain synthetic. No persisted fixture is edited.

PASS: affected existing company/public DTO, contribution/suggestion validation, compact translation and authentication checks plus dictionary parity. Final combined focused run: 39 tests. TypeScript and focused ESLint pass. Existing Node module-type notices remain; no new dependency/config changes or deferred Vitest troubleshooting.

PASS: `tests/ux04-http.mjs` exercises actual localhost in EN/MY/TH: compact directory, public profile/approved experiences, short anonymous labels, compact translation controls without provider calls, q return links, guest contribution/suggestion login intents and authenticated forms plus safe login bypass. Also checks empty/invalid directory and invalid/unpublished/private content exclusion. Uses existing trusted synthetic student sessions, signed out afterward; no application content/DB writes.

PASS: independent bounded review found no Important/Critical blockers. Non-blocking accessibility note retained: source-context aside precedes experiences in DOM (matching narrow-screen order), while desktop CSS places the experience feed first visually. Both remain accessible; review reading order with PO during manual evaluation.

PASS with note: Hallmark static app-screen sweep: 0 FAIL, 0 REFLEX; one false-positive numeric-selector warning on `.companyux-state` waived because it is prose/alert content. Actual matching counts use tabular numerals. No rendered capture/browser tooling.

Boundaries: services, DTOs, schemas, RLS, mutations and original ContributionForm/SuggestionForm/ExperienceTranslation/PostHeader sources are unchanged. Scoped CSS affects only company-page wrappers; accepted Home, shared shell, Discovery and account/admin screens are unchanged. Source/publication/privacy/eligibility notices remain. No invented social/company metadata, new dependencies, migrations or fixture deletion. Company q uses the existing 100-character schema; auth retains 100-character decoded limits, duplicate/unknown-key rejection, UUID/path/origin/control checks. One earlier UX-03 negative test now adds an unsupported category to its company query because company `q` is explicitly authorized in UX-04; new positives/negatives cover the changed contract.

## PO manual evaluation — NOT_RUN

Leave http://localhost:3000/companies running. Use existing synthetic accounts only.

1. Desktop/mobile: directory scan density/counts, Suggest Company visibility, profile facts/links, experience readability and source-context reading order. Check long EN/MY/TH strings, 320–390px widths, zoom, touch and keyboard focus; no horizontal overflow or bottom-nav overlap.
2. Search → company → contribute (guest login/member) → back to company → back to directory retains q. Repeat Suggest Company and Back/Forward/reload/locale switching. Malformed context must fail safely and never redirect externally.
3. Contribution/suggestion: anonymous choice and named field, explicit pending-review success, uncertainty feedback and existing submission-history links; no automatic submission after login. Real writes were not repeated for this UI slice.
4. Translation: UI-language default, original-language no-request, See translation/Show Original/target changes, disclosure and error-original behavior. Server cache/quota/version/visibility behavior reuses accepted evidence; no live provider call was made.
5. Loading/empty/unavailable have controlled tests; check visual transitions and retry under a slow/failing connection. Source/eligibility unknowns must remain clear.

Full manual browser acceptance remains pending. UX-05 and deployment were not started.
