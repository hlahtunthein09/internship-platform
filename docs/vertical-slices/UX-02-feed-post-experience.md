# UX-02 — Community Feed and Post Experience

Status: READY_FOR_REVIEW — PO manual evaluation pending. PO authorized 2026-12-07; UX-01 `f3d5500` is the working design baseline. Home feed only; no commit/push/merge/deploy, database architecture changes, dependencies, fixture deletion or automated browser tools.

**Subsequent PO authorization (2026-12-07):** Commit and push the completed UX-02 changes on the current review branch. Reuse the recorded passing focused checks; manual browser evaluation remains pending. No merge or deployment authorized. Local skill installation files and credentials remain excluded.

## Bounded visual refinement — authorized 2026-12-07

PO accepts functional/structural direction at `ecfd9a9`. Refine palette, typography, icons, spacing, buttons and shared navigation consistency; shorten public anonymous labels through dictionaries only. Preserve layout, services, auth/privacy and fixtures. Confirm the history-only composer opening path with a focused scrolled-viewport regression, then focus/reveal the editor only when its selected type changes. Keep shared shell alignment and reserve scrollbar space across routes. Use the proposed palette with accessible text/control contrast. No commit/push/merge, UX-03, dependencies, database changes, dark mode or browser automation. Existing accepted evidence remains historical; new evidence follows below.

## Bounded plan

1. Refine the existing composer entry and post hierarchy with generic avatars, four meaningful category icons, readable spacing and compact supported actions. Retain three-column desktop layout, mobile navigation, branding and green tokens. Existing forms and services remain authoritative.
2. Add a home-only compact translation presentation to the existing experience component. Preserve source/version/cache/quota contracts, interface-language default, language selection and original toggle; skip same-language requests and reuse an already loaded result when toggling.
3. Bind in-memory home drafts to the verified Auth identity in the browser. Recheck before writes and after inline login; preserve only for the same account. Different-account recovery clears/rekeys the form with an explicit notice. Do not send private account IDs in public feed/RSC DTOs or save drafts in persistent storage.
4. Diagnose the reported development issue using recorded server/browser logs and SSR output. Fix only an evidenced in-scope cause; no speculative framework configuration changes or hydration suppression.
5. Add focused RED→GREEN regressions for translation interactions and draft isolation, render checks for safe post hierarchy/actions, retain UX-01/UI-05 checks, TypeScript/lint/dictionary parity and read-only localhost smoke. Update this record and registry; leave localhost running for manual evaluation.

References: PROJECT.md C1/C2/D11, accepted UX-01 proposal and PO's UX-02 instructions; Hallmark app-screen and interaction-state guidance; installed Astryx CLI Avatar/ChatComposer/action references. [LinkedIn's on-demand translation](https://www.linkedin.com/help/linkedin/answer/a525292) and [Meta's prompt-first post entry](https://business.facebook.com/business/learn/video/create-first-post) inform interaction choices only, not feature scope.

## Development issue investigation

Recorded `.next/dev/logs/next-development.log` contains a browser hydration mismatch on `/`: an extra `__processed_<random-id>__="true"` body attribute. The attribute is absent from application source and actual SSR output. This is evidence of external DOM modification; no specific injector is identified by the log. PO confirmed the same attribute/error at layout line 49, considers it likely extension-injected and explicitly excluded further investigation from UX-02. Root layout and hydration suppression remain unchanged. Existing partialPrefetching configuration warning is separate; no framework configuration change was made.

## Evidence

## Implemented behavior

- Composer: generic avatar and prompt entry; four labeled icons; existing URL selection, guest auth gates and real forms preserved. No profile image/name inferred. Forms remain disabled during initial identity verification; network failure shows an explicit check-again action, not a redundant sign-in requirement.
- Posts: shared safe author/category/language header and generic avatar, readable body, flat post separation and compact icon/text actions. Opportunities retain community attribution because their public DTO contains no person attribution. Only existing detail/company/source/reply/contribution destinations are exposed.
- Translation: home-only compact branch; interface-language default, language chooser, See translation/Show Original and provider labeling. Same-language selection makes no request. An already-loaded same-version result toggles locally. New requests retain the existing source/version validation client and unchanged server cache/quota/visibility checks. Other pages retain the existing full translation presentation.
- Draft isolation: in-memory owner is learned from verified browser Auth data, never serialized into public DTOs, URLs, storage or mutation payloads. Every home submission verifies identity before calling the accepted mutation adapter. Same-account recovery retains the form key; a different account clears/rekeys the editor, clears company choice, shows an explicit notice and rejects the attempted old-draft write. Auth events trigger deferred verification; sequence guards reject stale results. Login never automatically submits content.
- Copy: removed ordering terminology from all three dictionaries and the feed. No global chronological claim. Privacy/moderation notices stay at contribution points; prototype/privacy disclosures also remain available on narrow screens in About this community. The shared shell, green branding and database architecture are unchanged.

## Verification — 2026-12-07

| Check | Result | Evidence / limit |
|---|---|---|
| New UX-02 behavior tests | PASS | 8 tests across `ux02-draft`, `ux02-translation`, `ux02-presentation`: same/different-account recovery, prewrite guards in all four forms, auth subscription deferral/cleanup and stale responses, safe post presentation, same-language no-call, loaded translation toggling, version argument and failure-original fallback. Initial draft/translation tests began RED. Auth events and provider/network boundaries are stubbed; no browser/provider calls. |
| Retained UX-01 and UI-05 checks | PASS | 30 focused tests retained, including destination/OTP/error hardening, account-menu keyboard registration, source visibility/DTOs, composer selection, localization parity and managed opportunity actions. Existing harmless Node module-type warning retained. |
| TypeScript / ESLint | PASS | Installed `tsc --noEmit` and focused ESLint on changed production files/new tests, exit 0. An effect-setup lint finding was resolved by asynchronous verification with cleanup/invalidation. |
| Actual localhost HTTP rendering | PASS | Existing `tests/community-http.mjs`, exit 0. Actual published content, EN/MY/TH and type filters, guest intents, existing contribution gates and trusted synthetic member composer/auth continuity. No content writes or translation provider calls; temporary test sessions signed out. SSR has no injected body attribute or streamed runtime failure. |
| Independent focused review | PASS | No concrete Important/Critical issues found. Minor effect-test coverage gap addressed with a focused subscription/timing/stale-result/cleanup test. |
| Hallmark app-screen static sweep | PASS | Home CSS/feed/composer/post-parts checked; a decorative warning stripe replaced with a simple border. No rendered capture or browser automation. |
| Manual browser / bilingual wording | NOT_RUN | PO still needs geometry, touch/keyboard, actual hydrated history/actions, same/different-account expired-draft recovery and human wording review. HTTP/React evidence does not establish these. |
| Full backend/production build/Vitest troubleshooting | NOT_RUN / DEFERRED | Reused accepted service evidence. No new schema, permissions, migration, fixture deletion, dependencies, framework upgrade, commit, push, merge or deployment. |

## PO manual evaluation

### Bounded visual refinement evidence — 2026-12-07

Subsequent PO authorization: commit and push this bounded refinement to `main`. Manual visual acceptance remains pending; UX-03 and deployment remain outside scope. Earlier no-commit/push statements below record the implementation-stage constraint.

- Stronger semantic palette: neutral `#E9ECEA` page, white surfaces, emerald `#076B58`, darker text, defined surface borders and higher-contrast input boundaries. Flat buttons, solid desktop navigation selection, consistent icon strokes, supported font weights and compact post spacing; accepted desktop/mobile structure retained.
- Public anonymous attribution is now “Anonymous” / “အမည်မဖော်သူ” / “ไม่ระบุชื่อ” via dictionaries. DTOs, author mappings, moderation/privacy copy, fixtures and backend behavior are unchanged.
- Shared shell keeps the same left edge and navigation width across routes at desktop/tablet breakpoints; stable scrollbar gutter prevents scrollbar-driven horizontal movement.
- Source inspection confirmed composer history navigation had no reveal/focus step. Controlled offscreen-viewport regression reproduced the missing behavior at negative and below-viewport positions; selection now measures the sticky header, reveals an offscreen editor and focuses its heading without invoking the mobile keyboard. A visible editor does not scroll; filters/session refresh do not retrigger selection focus. Actual browser reproduction remains NOT_RUN.
- PASS: 42 focused UX-02/UX-01/UI-05 tests (including four refinement tests); TypeScript; focused ESLint; diff whitespace; Hallmark static sweep (0 findings). Palette test checks seven text/surface combinations at 4.5:1 and input boundaries at 3:1. Existing Node module-type notices remain unchanged.
- PASS: existing localhost HTTP checks against approved public data in EN/MY/TH, all four filters and contextual guest composer, plus trusted synthetic student composer/login continuity. No content writes or translation calls. HTTP/static checks do not prove hydrated geometry or visual quality.
- NOT_RUN: manual browser visual/keyboard/touch acceptance. Leave localhost at http://localhost:3000 for PO evaluation, including scrolled-feed composer opening and route changes at desktop/mobile widths. No layout hydration suppression, dependencies, DB changes, fixture changes, local skill edits, commit/push/merge, deployment or UX-03.

Leave the existing network-enabled dev server at http://localhost:3000. Use designated synthetic accounts only.

1. Desktop/mobile: prompt and all four icon actions, preserved layout/navigation, meaningful focus, long EN/MY/TH labels and post readability. Check About this community on mobile.
2. Guest/member: filters and composer intent across login, reload and Back; each supported form stays functional. Nothing posts automatically after sign-in.
3. Draft: begin as student A, expire the session, sign in as A (retain draft), then repeat with student B (clear draft with notice, no old content submitted). Also switch accounts in another tab and verify the editor resets before submission. A network verification failure should retain the draft and block submission with Check again.
4. Translation: different-language experience → See translation → Show Original → See translation; change target; choose original language and confirm same-language feedback. Original remains on errors. Prefer an already cached public fixture/version for provider-cost restraint.
5. Hydration warning: no app-level fix or suppression added. If it persists, PO can check the homepage without the injecting extension; identifying that extension is outside this task.
