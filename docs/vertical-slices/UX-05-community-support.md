# UX-05 — Community Discussions and Support

Status: READY_FOR_ACCEPTANCE · 2026-12-07 · baseline `a5d3a737572097c35d080704a8a7225c2936c0a7`.

PO records independent UX-04 review PASS with non-blocking notes. Retain its source-context/experience reading-order note for final accessibility verification. Full manual browser acceptance remains pending. UX-05 authorizes only /support, /support/[id], /support/ask and /support/resources; standing AGENTS.md direct-main commit/push applies. PROJECT.md is authority; no UX-06 or deployment.

## Bounded design and plan

Hallmark app-screen/states and Astryx list/form/responsive guidance support the existing green shell/type. Threads text-first posts and Facebook Groups posting/reply conventions guide familiar composition. Existing service/DTO/schema/moderation boundaries remain unchanged; translation stays exclusive to company experiences.

- [x] Add RED interaction/rendering regressions for safe feed/thread headers, guest/member reply/report gates, safe auth fragments, action reveal without submission, resource URL/filter bounds and form feedback.
- [x] Replace four route presentations with scoped feed/thread/ask/resource views. Reuse PostHeader/GenericAvatar, short anonymous attribution and native links. Original question leads the thread, followed by existing flat published replies and compact PostForm. Keep secondary guidelines/contacts discoverable; group privacy/prototype/peer-support/source limitations in context.
- [x] Guest contribution/report controls link to login with existing validated internal paths/fragments; auth validator remains unchanged. Reuse verified draft/session guard for editors. Optional ReportControl hooks/notice apply only where passed; default behavior on unrelated routes remains unchanged. Verify identity on report interaction, avoiding checks for every collapsed report.
- [x] Resource kind links retain q and search forms retain kind. Every change calls existing server filtering before the accepted 50-result bound; no filtering of a truncated client list.
- [x] Run focused tests, TypeScript, ESLint, static sweep, read-only EN/MY/TH HTTP and bounded review. Record limits/manual checklist, commit/push and leave localhost running.

No new dependencies, DB/migrations/fixture changes, browser automation, nested replies, metrics or social features. Submission remains explicit; auth return can reveal/focus an action but cannot execute it.

## Verification

PASS: 35 focused tests: 12 new UX-05 checks plus retained support/report/resource DTO/schema, verified session/draft, authentication and dictionary-parity regressions. Five initial new behavior tests were RED before implementation. New checks cover safe shared headers, guest/member editor/report boundaries, exact action-fragment preservation, open/focus/scroll without submission, report prewrite/expired-session guards, lazy report verification, resource URL/server-contract forwarding, localized empty/invalid/unavailable/loading and actual question/reply/report success/uncertain feedback. Existing harmless Node module-type notices remain.

PASS: TypeScript, focused ESLint and diff whitespace. Native GET retry replaces a feed reload anchor flagged by Next's lint rule. No production build, backend mutation suite or deferred Vitest troubleshooting repeated.

PASS: `tests/ux05-http.mjs` reads actual localhost and existing synthetic public/hidden fixtures in EN/MY/TH. Verifies public feed/question/replies, generic headers, guest reply/report login destinations, resource kind/search links and hidden form state, actual type-filtered resource rows/counts, invalid/empty resource input, malformed/hidden discussions and hidden replies, authenticated ask/reply/report fields and safe login bypass preserving fragments. Trusted existing student sessions are signed out afterward. No application/report writes or provider calls; no fixture edits.

PASS: bounded independent review found no Important/Critical blockers. Retain actual browser checks for disclosure activation inside the initially disabled report fieldset, fragment-return focus/scroll after hydration, same-page Reply navigation, keyboard and mobile behavior. Controlled hook/DOM tests do not establish these browser outcomes.

PASS with note: Hallmark static app-screen sweep has 0 FAIL, 0 REFLEX; false-positive numeric-selector warning on `.supportux-state` waived because it is prose/alerts. Real counts use tabular numerals. No browser capture/tooling.

Boundaries: existing services, DTOs, validation, database, visibility RPCs and auth destination validator unchanged. Existing PostForm and shared session guard reused; optional beforeSubmit/onUnauthenticated/onOpen/notice props added to ReportControl preserve defaults elsewhere. Guarded drafts remain mounted for same-account recovery and reset on account change, never submitting after login. Public payloads contain no actor mapping. SupportShell styling is scoped to four support routes. Prior Home/Discovery/company/account/admin pages and local skills remain untouched. One existing auth test adds a service-boundary stub for the newly factored ask component; no test fixture or accepted assertion removed. Discussion/reply translation is absent.

## PO manual evaluation — NOT_RUN

Leave http://localhost:3000/support and /support/resources running; use existing synthetic accounts only.

1. Desktop/mobile/EN/MY/TH: feed density, question entry/Ask action, original question shown once, flat replies, compact editor, report summaries, keyboard focus and touch targets. Check 320–390px widths, zoom, bottom-navigation clearance and long text.
2. Guest: browse without login. Reply/report → sign in → intended thread/action revealed; verify Back/Forward and same-page Reply anchor focus/scroll. No automatic submission. Signed-in users see controls and are not redirected through login.
3. Expire an active editor/report session, recover the same account (retain draft), then a different account (clear draft with notice). Opening a collapsed report should enable its form after verification; failures block writes with safe feedback. Login never submits the draft/report. Real mutation checks reuse accepted backend evidence.
4. Resources: search, click each type without another submit action, reload/Back/Forward/locale switch; search preserves type. Empty/error/retry and source/contact limitations remain discoverable. No translation action on questions/replies.
5. Preserve UX-04's non-blocking source-context/experience reading-order note for final accessibility verification. All prior pending full manual acceptance remains pending.

No new dependencies, migrations, fixture deletion, UX-06 or deployment.

## Subsequent independent checkpoint

PO records independent review PASS at `03f62c974beea9cd3a2fe98c4f246a51d64db540` with non-blocking notes and authorizes UX-06 separately. All manual acceptance requirements above remain pending, including report disclosure activation, same-page/hash return focus, expired-session drafts, keyboard/mobile and the retained UX-04 reading-order note. No full manual acceptance or release is implied.
