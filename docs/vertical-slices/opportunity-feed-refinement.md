# Opportunity Feed Refinement

Status: READY_FOR_REVIEW · baseline 46542425e571ff9f1d6cb44d106f5288d78119b5 · 2026-12-07.

PO replaces UX-03 split-pane presentation after evaluating populated demo content. This is a bounded opportunity-route refinement, not another full redesign stage. Preserve closed UX implementation checkpoints, DEMO-01 data/evidence, manual acceptance notes and Job Resources. Standing main commit/push applies; no G1/deployment.

## Plan

- Add focused RED tests for feed-only rendering, direct-detail independence, single content presentation, search/query links, supported company/source/report actions, reserved-source disclosure and accessible summary expansion. Preserve strict auth q/fragment validation.
- Replace components/discovery/opportunity-browser.tsx composition: single-column feed on /opportunities; standalone canonical detail on /opportunities/[id]. Do not load/render results for a direct detail. Retain existing search, states and disclosure.
- New opportunity post/summary/report and scoped stylesheet reuse Home PostHeader, feed-post/post-body/post-actions, tokens and draft-session/action helpers. No Home edits. Bounded published-company lookup supplies available names; fallback remains community attribution plus Company action.
- Native links and GET title search retain URL state/history; no scroll panes or default selected item. Detail Back link retains q. Reporting guests return to canonical detail q plus report fragment; signed-in report uses existing mutation/session guard, never auto-submits.
- Source presentation treats reserved .invalid hosts as non-actionable examples with visible disclosure outside collapsed text. Real validated sources retain external-link behavior. No schema/DTO/service, resource, data or dependency changes.
- Focused regressions, TypeScript, ESLint, static Hallmark app-screen sweep and read-only EN/MY/TH HTTP; one bounded final review; commit/push and leave localhost running. Browser/manual acceptance remains NOT_RUN.

Hallmark app-screen/state and Astryx Collapsible reference inform density, clear triggers and keyboard controls. No scaffold, runtime imports, capture or automated browsers.

## Evidence

PASS: 21 focused regressions covering new feed/detail composition, safe post text/company attribution, canonical q/action links, long/short summary expansion/collapse with aria-controls/expanded, source actions, guest/member lazy reporting and expired-session guard wiring. Four initial new behavior checks were RED before implementation; the fifth checks report integration. Existing query/UUID/open-redirect/duplicate/length defenses, cross-account draft behavior, resource/server-filter contracts, empty/unavailable/404/loading and dictionary parity pass. Historical results-scroll utility remains tested but is no longer used by opportunity routes. Obsolete split-view assertions were updated to the newly authorized canonical-detail behavior; no fixtures deleted/edited.

PASS: TypeScript, focused ESLint, diff whitespace and Hallmark static app-screen sweep (0 FAIL/REFLEX/WARN). New EN/MY/TH keys cover See more/less and non-actionable example sources. Summary excerpts keep Unicode grapheme clusters intact and show 200 graphemes for content over 240; full detail remains readable through canonical routes.

PASS: tests/opportunity-feed-http.mjs uses actual existing demo data and read-only localhost requests in EN/MY/TH. Verifies title search yields the matching post, company association, canonical detail/back URLs with q, no result/detail panes or duplicate item presentation, complete standalone summary/requirements, visible example disclosure and no clickable reserved source, guest report login destination with q+fragment, empty/404 states, unchanged Job Resources navigation/filter state. Existing trusted student session verifies report fields and safe login bypass; signed out locally afterward. No content/report/data/cache/provider writes.

PASS: bounded independent review found no blockers. Home components/CSS/layout, Job Resources component/CSS, shared shell, service/DTO/schema/authorization/validator, demo records and seed files unchanged. Reused Home PostHeader/GenericAvatar/feed-post/post-body/post-actions and existing session/action helpers. Company names use the existing bounded published-directory lookup; if unavailable/outside its bound, community attribution and the supported Company link remain. No invented author/company facts.

## Manual acceptance — NOT_RUN

Leave http://localhost:3000/opportunities running. Verify desktop/mobile use the same feed: post density, long text, See more/less keyboard focus, 320–390px layouts/zoom, action wrapping and bottom-nav clearance. Check search/reload/locale/Back/Forward and browser window scroll restoration; controlled render/HTTP tests do not prove hydrated geometry or history behavior.

Guest Report → login → canonical detail with q and report fragment; verify reveal/focus/scroll without submission. Confirm same-account draft retention and different-account clearing on session expiry; existing shared guard regression evidence passes. Retain disabled-fieldset/summary activation and hash-return keyboard notes for manual evaluation. Real source action must open only an actual validated source; reserved example sources show an explanation without an actionable link.

All earlier UX/UI manual acceptance and DEMO-01 fixture-isolation limits remain preserved. Earlier split-pane-only opportunity geometry/scroll checks are superseded by the newly authorized window-scrolling feed checks; no acceptance is inferred. No automated browser, UI redesign outside scope, dependencies, database changes, translation expansion, image uploads, G1 or deployment.

## Independent review checkpoint — 2026-12-07

PO records independent review of d4adc945fe494085e50f3ba4eed40fc7784b9035 as PASS with non-blocking notes. All manual acceptance above remains pending. Subsequent Universal Public Content Translation is explicitly authorized separately; it supersedes the earlier translation-expansion exclusion only within that task.
