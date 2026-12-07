# UX-01 — Community Home and Navigation

Status: READY_FOR_REVIEW — implemented; PO manual evaluation pending. PO authorized implementation on 2026-12-07 after accepting the UX recovery proposal with five primary destinations. Baseline: UI-05 `f4509f9`, preserved on the existing feature branch. No commit, push, deployment, dependency or database changes performed.

**Review handoff authorization (PO, 2026-12-07):** Subsequently authorized committing and pushing the completed UX-01 changes for review on the current feature branch. Retain the recorded successful verification and pending manual evaluation. No merge or deployment authorized; local skill installation files and credentials remain excluded.

## Bounded implementation plan

1. Add `lib/features/community/{contracts.ts,service.server.ts}`: a bounded public feed, stable round-robin type ordering, explicit DTOs and per-source failure states. Experiences require approved status and a published company in the same query; reuse public services for questions/opportunities/tips. Test bounds, ordering, privacy and visibility before implementation.
2. Replace `app/page.tsx`; add `components/community/` feed, filter, composer and CSS. URL keys `type` and `compose` accept fixed enums only. Reuse the four existing forms, schemas and mutation services; company selection is required for experiences. Test real rendering and typed dispatch. No synthetic fallback content or unsupported actions.
3. Update shared navigation/shell/auth controls: five primary destinations, desktop left navigation and home context rail, mobile bottom navigation, account-only personal workflows and separate admin entry. Retain existing pages/routes and tokens.
4. Extend UI-05 destination validation narrowly for home filter/composer intent. Update login/sign-up pages/forms and protected contribution entry points to carry validated destinations, bypass redundant login for verified sessions, refresh on successful auth, and default ordinary login to `/`. Preserve cookie locale, safe errors, OTP validation and recovery behavior. Test malicious/duplicate destinations and real form handlers before implementation.
5. Focused Node regressions, dictionary parity, TypeScript, lint and read-only localhost smoke against actual public data. Review diff and privacy boundaries; leave localhost running. Browser geometry, keyboard/touch and bilingual wording remain PO manual checks, not inferred from HTTP.

## Design references and constraints

Authority: PROJECT.md C1/C2/D11 and the PO's accepted refinement in chat. Hallmark app-screen/state guidance and Astryx CLI TabList/TopNav/ChatComposer/responsive documentation are references only. Preserve installed local skills, accepted backend functionality, anonymous public DTOs, pre/post moderation, translation boundaries and EN/MY/TH. Existing UI-05 evidence is retained. No automated browser tooling. Work in the current non-main feature workspace to preserve the running app and local skill installation; no worktree or infrastructure change needed.

## Implemented behavior

Home now renders actual public experiences, questions, opportunities and preparation tips. At most 12 from each source (48 total) alternate by a fixed type order, retaining stable within-source order. The cross-company experience query enforces approved content and published parent in one statement and projects the existing anonymous-safe DTO plus company name. Other readers retain accepted public views/services. Source failures are distinct from empty categories.

Native history updates `type` and `compose` instantly without refetching public data; reload and browser Back retain URL state. The typed composer reuses existing forms/mutations and their publication rules. Experiences require a company selection; questions/tips publish immediately, experiences/opportunities remain pending. Guest writing authenticates first; an expired session in the home composer opens inline login while keeping the form mounted. Authentication never submits a post. Only the selected type's form mounts.

Five primary navigation destinations stay consistent across routes. Desktop has a left navigation, central feed and lightweight home context rail; the rail hides below 1100px and mobile below 768px uses bottom navigation. Personal workflows move into an accessible Radix account menu; admin entry remains separate and server-gated. Existing detail, account, admin and resource pages remain in place.

Ordinary login/logout returns to `/`; contextual destinations and fixed home intent values pass through the UI-05 validator. Verified sessions bypass login/signup screens. The email PKCE callback validates code multiplicity and destination before one exchange; token-hash OTP and recovery retain their existing UI-05 route. No raw provider errors are returned. Development request logging omits auth callback/confirmation URLs to protect one-time credentials. Cookie-based locale remains unchanged.

## Focused verification — 2026-12-07

| Check | Result | Evidence / limits |
|---|---|---|
| New community/auth/render regressions plus UI-05 regression files | PASS | `node --test tests/community-home.test.mjs tests/community-auth.test.mjs tests/community-rendering.test.mjs tests/ui05-auth-confirmation.test.mjs tests/ui05-auth-rendering.test.mjs tests/ui05-dictionaries.test.mjs tests/ui05-managed-opportunities.test.mjs`: 30/30. New boundaries started RED. Includes safe destinations, duplicate inputs, no automatic post submission, feed bounds/order/identity projection, typed guest/member forms, signup callback wiring, keyboard logout registration and auth log exclusion. Existing harmless module-type warning retained. |
| TypeScript | PASS | Installed `tsc --noEmit`, exit 0 after final production changes. |
| Focused ESLint | PASS | Changed app/component/service/config files and all new tests, exit 0. |
| Dictionaries | PASS | Complete EN/MY/TH key/type/placeholder parity in retained UI-05 test; actual localized home rendering also checked. Human wording review pending. |
| Actual localhost HTTP rendering | PASS | `node --env-file=.env.local --env-file=.env.vs03.local tests/community-http.mjs`, exit 0. Actual public data available, all locales/type filters/guest intent, existing entry gates, trusted synthetic student composer and safe redundant-login bypass. No streamed runtime failures. No application writes or translation calls. Temporary test sessions signed out. Initial sandbox outbound `EACCES` resolved by authorized network-enabled server/test processes. Test decoder corrected for escaped streamed redirect instructions. |
| Independent focused review | PASS | One Important finding: logout was outside Radix's keyboard menu collection. Fixed with a proper menu item, RED→GREEN regression and reviewer confirmation. No remaining Important/Critical findings. |
| Hallmark app-screen static sweep | PASS | Four scope files: 0 FAIL / 0 REFLEX / 0 WARN. No render/capture/browser automation used. |
| Diff / preserved checkpoint | PASS | Normal configured `git diff --check` exit 0. UI-05 stays at HEAD `f4509f9`; no staged files, skills changed, commits, pushes, dependency changes or application DB writes/migrations. |
| Browser acceptance / emailed confirmation | NOT_RUN | HTTP/React output is not browser evidence. No emailed link click, new signup, live content submission, mobile geometry, keyboard/touch, history hydration or translation provider call performed. |
| Completed backend suites / production build / Vitest troubleshooting | NOT_RUN / DEFERRED | Reused accepted service evidence; retained deferred Vitest issue. This task ran focused Node checks, not G1 or a full backend audit. |

## PO manual evaluation

Application is left running at http://localhost:3000 (also http://127.0.0.1:3000), backed by the existing practice project. Use designated synthetic demo accounts only; credentials remain in ignored local configuration.

- Guest: read all four types, switch filters instantly, reload and use Back/Forward, open original sources/company/discussion/tip details, translate an existing experience on demand.
- Auth: select a filter and composer type, sign in and confirm the action/filter/locale return without automatic submission. Ordinary login opens home; already signed-in users bypass login. Test the existing email confirmation configuration and PKCE link in the same browser; emailed callback/allowlist behavior remains unverified.
- Student: exercise the four existing synthetic submission paths and named/anonymous choices. Confirm pending versus published behavior and private status links. For an expired home-composer session, inline reauthentication must retain the draft and require an explicit new submission.
- Navigation/accessibility: desktop left navigation/context rail; narrow mobile bottom navigation; EN/MY/TH long labels; keyboard focus, account menu including logout, Escape, touch targets, scrolling and reduced motion. Existing resource directory remains available under Internships; guidance/contacts under Community.
- Admin: use the separate account-menu entry and existing queues; confirm student denial and unchanged moderation behavior. UI-05's separate checklist remains pending and preserved.

No global newest-first claim, likes, followers, messaging, unsupported report/translation actions or synthetic fallback posts were added. Questions/tips/opportunities remain outside the experience-only translation contract; experience reporting is still an existing deferred capability.
