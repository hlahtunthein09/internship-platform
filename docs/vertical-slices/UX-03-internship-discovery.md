# UX-03 — Internship Discovery

Status: READY_FOR_REVIEW · 2026-12-07 · baseline main `25d5ecd162a3a5688fe3914860e18043be283a78`.

PO accepts UX-02 visual identity and authorizes /opportunities, /opportunities/[id] and /resources only. PROJECT.md D11 governs; standing AGENTS.md direct-main commit/push authorization applies. No UX-04, deployment, dependencies, database changes or fixture edits.

## Design and implementation plan

Use existing server reads and safe DTOs. A shared server-rendered opportunity browser keeps canonical detail URLs with validated `q` state. Desktop divides the available content area into compact result rows and a detail pane; mobile swaps these for list-only and detail-only routes with a return link. Native Next links preserve direct linking, history and progressive navigation. A query-selected modal or a new API/client cache would add state and duplicate accepted services; canonical routes supply the required behavior directly.

Resources use compact rows and category links carrying the search query. Each category performs a server request, applying filters before the existing 50-result bound. Search forms preserve category; URL parsing rejects ambiguous/repeated parameters. No client-only filtering of a truncated collection. Keep honest displayed counts/limits, published source information, unknown dates and unconfirmed availability/eligibility. Company names come only from existing published DTOs; no guessed metadata.

References: Hallmark app-screen, interaction-state and redesign guidance; Astryx ListItem, responsive layout and search documentation. Existing tokens/fonts/shell retained. No scaffold, runtime import or automated browser capture.

- [x] Write focused route-state, rendering/state and server-filter ordering regressions; confirm RED.
- [x] Add discovery URL helpers, shared header/search, compact results/detail browser, resource rows and scoped stylesheet. Replace only the three scoped route presentations; retain existing cards/facts for management and other consumers. Add localized loading states and EN/MY/TH copy.
- [x] Verify source/report actions, missing/nonpublic detail, safe text and independent unavailable/empty states. Test search/category application before bounds with more than 50 synthetic in-memory rows; no persisted fixture edits.
- [x] Run focused regressions, TypeScript, ESLint, static Hallmark sweep and real read-only HTTP checks. Record limits/manual checklist; leave localhost running. Review and deliver under standing repository authorization.

## Verification

PASS: eight UX-03 Node/React regressions cover URL parsing/encoding, direct details outside current results, safe text/source/report actions, empty/unavailable/missing detail, localized loading, resource filters/counts, 120-row in-memory filtering before bounds, and per-query pane scroll restoration across remounts. Four initial new behavior tests were RED before implementation. Existing services/DTOs/schemas are unchanged.

PASS: 54 focused tests in the final combined run: eight UX-03 checks plus retained opportunity contracts, managed previews/moderation, dictionary parity and UX-02/UX-01/UI-05 regressions. TypeScript, focused ESLint and diff whitespace pass. Existing harmless Node module-type notice retained. No broad backend rerun, production build or deferred Vitest investigation.

PASS: `tests/ux03-http.mjs` against running localhost and existing synthetic data: public list and canonical direct detail with nonmatching query, retained source/report controls and back query, EN/MY/TH, all four resource category results/counts, no-match search, invalid/nonpublic detail exclusion. No content/session writes or translation calls. New tests do not edit persisted fixtures. Passed HTTP evidence establishes server output, not hydrated browser geometry.

PASS: independent focused review; identified desktop result scroll loss on route remount. Fixed with bounded, tab-local in-memory positions per query and layout-effect restoration; no local/session storage or account/draft data. Review of correction found no remaining Important/Critical issue. Manual focus/resize/history remains below.

PASS with note: Hallmark app-screen static sweep has 0 FAIL, 0 REFLEX. One F6 warning treats `.discovery-state` as a numeric display selector; waived because it is prose/error copy, not a metric. Actual date/count metadata uses tabular numerals. No rendered capture/automated browser.

Implementation boundaries: scoped `discovery.css` imports only from discovery components; accepted shell/global styles/home unchanged. Existing opportunity/resource cards and management/account pages retained. Published company names use the existing 50-company directory response; if a name is outside that bound or unavailable, no name is invented and the linked company profile remains available. Opportunity search remains title-only and bounded at 50; resource categories/search run server-side before 50 and disclose shown versus matching totals. Direct valid details remain readable even outside the current search or if the list read fails. Invalid/nonpublic IDs still use notFound.

## PO manual evaluation — NOT_RUN

Use http://localhost:3000/opportunities and /resources with existing synthetic accounts only.

1. Desktop >=1100px: scan compact rows, select lower results and confirm left-pane position, right-pane reset, original-source/report controls, keyboard focus and Back/Forward history. Direct detail URL with `?q=` returns to the same search; a detail outside the results is labeled honestly.
2. Narrow/tablet/mobile <1100px: list-only then full detail, Back to results, source links and disclosure access. Check 320–390px widths, bottom navigation clearance, long EN/MY/TH headings, zoom and mobile-to-desktop resize. Scroll restoration is tab-local; a hard reload does not persist the custom pane position.
3. Resources: enter query, select each category without a submit step, reload and use Back/Forward. Search submission retains selected category. Clear filters and verify empty/populated transitions and displayed counts. Native navigation remains usable without client scripting.
4. Loading/unavailable states have controlled regression evidence; visually check slow network and retry behavior. Confirm expired/unknown deadlines never read as verified vacancies or eligibility.

Manual browser geometry, hydrated navigation/history, touch/keyboard and human wording review remain NOT_RUN. No UX-04 or deployment.

## Independent-review correction — authentication continuity

PO checkpoint: independent review of correction `79057d332727e63e1c106167d6da29c441caf7d1` passed with non-blocking notes. UX-03 is reviewed; full manual browser acceptance remains pending. UX-04 is subsequently authorized; this is not deployment acceptance.

Review at `bfb7ba7` identified that canonical opportunity detail links carry `q`, but the authentication destination query allowlist covered only static list routes. This caused contextual login to fall back to Home. Corrected `lib/features/auth/confirmation.ts` with an exact UUID opportunity-detail pattern allowing only `q`; the existing 100-character decoded query bound, duplicate-key rejection, UUID/path checks, origin checks, encoded separator/dot-segment/control rejection and hash checks remain unchanged. No other detail route gains query permissions.

Four new regressions in `tests/ux03-auth-continuity.test.mjs` were RED before correction, then PASS: contextual auth-link encoding and real password-login return, confirmation destination preservation, boundary lengths/Unicode and malicious/malformed/duplicate inputs. Invalid confirmation destinations are rejected before token verification. Final affected auth run: 21 tests PASS; TypeScript and focused ESLint PASS. Existing Node module-type warning unchanged. No unrelated suites, HTTP/browser rerun, design/service/database changes, UX-04 or deployment. Commit/push authorized by PO under standing repository permission.
