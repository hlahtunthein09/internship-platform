# UI-03 — Main Student Screens

Status: COMPLETED — PO accepted 5a570a0e5a2140c64498b2cf996c388167cb31af on 2026-12-06 — PO authorized 2026-12-06 on accepted UI-02 59c175496efc06fad667e9443793b7b2c26f5b8e. UI-02 acceptance recorded at 4d0762b and fast-forward merged/pushed to main. Work branch: feat/ui03-main-student-screens.

## Scope and plan

Use actual Figma context/screenshots/assets and recursive motion for file V83xdzu0q92uD4NLmSDngq frames 6:1087, 6:2, 6:312, 6:598, 6:894. Reuse UI-02 semantic tokens, typography, primitives and responsive shell.

1. Standalone landing: preserve header auth/locale, remove dashboard navigation on /; follow hero, four-feature row, three-step row, real-content preview, CTA and footer composition. No fictional profiles/listings/counts.
2. Discovery and opportunities: real server data, search forms, semantic result cards and source attribution; opportunity details read the existing public_opportunities view using existing explicit safe projection/DTO. Missing/nonpublic rows return 404.
3. Company directory/detail: existing published-company services, approved experience cards with existing translation controls and original/source labels.
4. Contribution: grouped real supported fields, existing anonymity notices and pending moderation/submission handlers. No drafts, extra profile fields or unsupported actions.
5. Focused TypeScript, lint, HTTP/visibility verification and independent diff review; record limitations, commit/push branch for PO review.

## Constraints

Keep accepted backend architecture, database permissions, search, reports, authentication, locale cookies and translation boundaries. No migrations, new dependencies, invented salaries/ratings/counts, bookmarks/votes/notifications/comments/drafts. Adapt desktop layouts responsively and preserve reduced motion. No UI-04, G1 or deployment.

## Design and verification evidence

Actual Figma context and screenshots retrieved for all five frames, with recursive authoritative motion tracks: common header/icon five-second rotations; page header five-second y0/-3/0 loops; landing hero six-second coordinated floating/rotation loops. Internal reference files under ignored .next/ui03-reference are implementation references, not runtime assets.


## Implemented result and adaptations

- Landing is a standalone full-width composition on /: auth and locale header, two-column hero with coordinated 3D cards, four features, three white step cards, community preview, accent CTA and footer. The shell renders no dashboard sidebar/toggle on this route. Other routes retain accepted navigation.
- Discovery resources and opportunity lists use real data, supported filters, 24px cards, source/freshness/deadline labels and supported actions. Company directory/details use existing published-company and approved-experience services. Translation original text/language/version, labels, target selection and request handler remain intact.
- Opportunity details at /opportunities/[id] reuse public_opportunities, PUBLIC_COLUMNS and toPublicOpportunity exactly. The database view enforces approval and published optional parent in the same read. No new API, raw app-table client query, schema or grant is introduced. Summary, requirements, dates, original URL, company link and existing report control are the only detail fields.
- The contribution page uses the existing company-scoped form fields in grouped cards plus an accent privacy rail; no added fields, drafts or persistence. Existing anonymity, pending moderation, validation and uncertain-result behavior are unchanged.
- New shared student styles use 312px detail rails from frames 6:312/6:894, collapsing into one column; listing and form controls wrap responsively. Landing steps stack below 768px for multilingual readability.
- Eighteen Figma SVG assets are downloaded to public/design/ui03. Source context prefixes are 40797709-cdcf-4b86-b683-20e4e5c77cb8 (landing), 087ce28a-29d9-4c47-9cc7-3e82842a50d6 (company building), e86fb205-c692-4267-878f-dab1a5b5197b (anonymous icon), 0c0f74a8-776c-4429-b708-e79eb072fb65 (privacy). Full-frame screenshots are reference only. Local SVG root dimensions and callsites match; no runtime temporary asset URLs. Existing Inter/font license and brand asset are reused.
- CSS implements source five-second header/icon motion and six-second hero rotation/rise tracks without dependencies. Independent translate/transform animations preserve distinct rotation midpoint times (46.67/50/53.33%) and 50% rise peaks. Reduced motion disables animation and keeps static 3D presentation.
- Fictional profile/portrait, salaries, ratings, votes/comments, save/draft/notification controls and unsupported filters are omitted. Hero third card represents an actual published company; all displayed records and counts come from existing database services. Unknown experience language omits the HTML lang attribute.

## Focused verification

### TypeScript — PASS

node node_modules/typescript/bin/tsc --noEmit exited 0 after the final TypeScript changes.

### Lint — PASS

node node_modules/eslint/bin/eslint.js app components lib/features/opportunities/service.server.ts tests/ui03-http.mjs exited 0.

### HTTP and visibility — PASS

New read-only tests/ui03-http.mjs passed with existing ignored local environment files: node --env-file=.env.local --env-file=.env.vs03.local tests/ui03-http.mjs. Assertions cover landing without sidebar; EN/MY/TH heading/controls; actual opportunity listing/detail/source/report output; discovery search/category selection; empty opportunity search; invalid/missing and existing nonpublic opportunity exclusion; anonymous approved-experience author IDs absent from HTML/RSC; translation controls; guest contribution denial; authenticated designated synthetic student form fields/privacy notice. Session credentials/private mappings remain in memory and are not logged. No form submission, content mutation, DB write, translation call or account provisioning. Initial authenticated check lacked the existing .env.vs03.local credential file; corrected that input, then the complete focused script exited 0.

The actual practice DB produced 12 discovery resources, 5 published companies, retained approved synthetic opportunity and approved experience content during checks. These are observed data, not hardcoded UI metrics. Invalid/missing/nonpublic detail uses Next notFound; because the root shell streams, HTTP transport can be 200 with a 404 digest/noindex rather than a pre-stream HTTP 404. Negative checks assert the 404 outcome and absence of hidden title/author data, not transport alone.

Compiled stylesheet assertions passed for landing/student layouts, motion/reduced motion, and all 18 local SVG HTTP deliveries. Locale-key parity passed for 46 landing and 9 student-screen keys per language. git diff --check passed. The initial restricted server's DB reads failed honestly; the existing dev server was restarted with network access and the real-data checks passed. No infrastructure setting changed. Existing Next partialPrefetching reminder is deferred.

### Independent review — PASS with minor corrections

Read-only review found no blocking security/functional regression: view/projection/DTO reused, public data boundaries retained, contribution/translation handlers and report targets preserved. Corrected unknown-language attributes, narrow-screen step layout, step-card fidelity, and separated hero rise/rotation timing. The loading fallback is synchronous to respect installed Next cache/Suspense behavior.

### Visual interactions — NOT_RUN

No browser automation was used. Final browser geometry, hydration, search interaction, navigation, responsive/sidebar transitions, focus/keyboard behavior, anonymity toggle/submission/report interaction, locale switching and animation/reduced-motion appearance remain for manual review. HTTP/streamed source is not final browser rendering. Translation controls retain the accepted handler, but no provider invocation or new language-quality review was performed. New Burmese/Thai copy needs native-speaker review.

Landing experiences are a bounded preview from the first three published companies in directory order, not a global latest feed; approved stories at later companies are available on company detail pages. Empty/unavailable states remain honest.

UI-04, G1 and deployment remain unstarted. Commit/push of this UI-03 branch is PO-authorized; merge requires subsequent acceptance.

## PO acceptance — 2026-12-06

PO accepted `5a570a0e5a2140c64498b2cf996c388167cb31af`, authorized merge to main and normal push, and separately authorized UI-04. Recorded manual visual limitations remain. No UI-05, G1 or deployment authorization.
