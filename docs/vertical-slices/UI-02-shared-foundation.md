# UI-02 — Shared Design System and Application Shell

Status: COMPLETED — PO accepted UI-02 at `59c175496efc06fad667e9443793b7b2c26f5b8e` on 2026-12-06. Accepted feature baseline: `8650e02bbf5ab4cae96255207974c4bce4ebe707`. Existing visual verification limits remain recorded below.

## Approved UI-01 mapping and exclusions

Source: [InternConnect 3D Minimal](https://www.figma.com/design/V83xdzu0q92uD4NLmSDngq/Intern-Design-1). PO selected these six frames and approved their mapping. No pre-existing UI-01 mapping document was present in this checkout; this records the supplied approval and its integration boundaries.

| Approved frame | Existing application contract | Integration boundary |
|---|---|---|
| 6:2 Find Internships | /resources curated discovery; /opportunities community opportunities | Preserve these distinct source-backed directories and filters; no fictional job marketplace or counts. |
| 6:312 Internship Details | Existing opportunity listings with original-source links and /companies/[id] | Keep original outbound sources, visibility rules and safe DTOs; no new application workflow, compensation, eligibility or ratings. |
| 6:598 Student Experiences | Company-scoped approved experiences and their existing detail routes | No new global feed, votes, comments or fabricated activity. |
| 6:894 Share Your Experience | /companies/[id]/contribute, existing contribution form | Choose a company first; retain supported fields, pending moderation and anonymity notice; no preview/draft persistence or added fields. |
| 6:1087 Welcome Landing Page | / | Shared brand/primitives only in UI-02; retain truthful existing content. Hero/page composition belongs to later authorized integration. |
| 6:1352 My Profile | Existing authenticated /protected and /my/experiences flows | Sidebar says My experiences; no extended profile, saved internships, skills, invented identity/avatar or post metrics. |

All supported navigation remains available: discovery resources, community opportunities, companies, own experiences, preparation, support, support contacts and company suggestions. Existing account/login/logout controls and cookie-based locale selection remain wired to their existing implementation. Additional own-content/moderation links stay in their current pages. No notifications or bookmarks are rendered. Light mode follows the approved frames; unapproved starter dark styling/theme toggle is removed from the shell. Existing deferred auth claims/redirect/error integration notes remain tracked in the registry and are not expanded here.

## Implementation plan and design evidence

1. Retrieve actual context and screenshots for all six approved frames and recursive motion specifications. Reuse their shared foundation without implementing page redesigns.
2. Adapt existing Tailwind v4 semantic tokens and shadcn-style Button/Card/Input/Badge; provide native select/textarea, validation, disabled and focus styling.
3. Install one root server-composed shell with a small client disclosure/navigation component. Remove duplicated page navigation; retain page data, form handlers, API contracts and authorization boundaries.
4. Run TypeScript, focused lint and server-render assertions; inspect the diff and update this task/registry for focused review.

Figma MCP context + screenshots and recursive motion were retrieved for 6:2, 6:312, 6:598, 6:894, 6:1087 and 6:1352. Shared measurements: 64px desktop header, 248px sidebar, 24px outer spacing/gap, 1440px maximum layout, 20px navigation radius, 24px card radius, 12px buttons, 18px inputs; Inter 400/500/600/700. Palette: primary #087F69, foreground/sidebar #172D2B, active #285348, background #F4F6F3, accent #E1F2EB, border #DDE6E0, muted text #5E7470, sidebar text #DFEAE5, white surfaces. Existing destructive semantics are retained.

The actual brand glyph (6:12; asset a20bf.svg) is downloaded to public/brand/internconnect-mark.svg, rendered at its 20×20 intrinsic dimensions inside the 36px green mark. Lucide provides the existing icon vocabulary; no mock avatar/portrait or company imagery is needed for this foundation. Inter and its OFL license are stored under public/fonts/inter and loaded with next/font/local. No temporary Figma URL is used at runtime.

Shared brand motion from 6:11/6:321/6:607/6:903/6:1361: 5-second looping ease-in-out, rotateX 12°, rotateZ −3°, rotateY −14° → −5° → −14°. CSS adapts the supplied Motion snippet without adding a dependency. Reduced motion preserves the static transform and disables the loop/transitions. Content-card floating and landing illustration motion are outside UI-02.

Responsive adaptation: below 768px the sidebar becomes an in-flow disclosure, initially closed; header controls wrap and remain accessible. Desktop disclosure collapses the full sidebar and releases its grid column. Toggle exposes aria-expanded/aria-controls; active routes use longest-path matching and aria-current; Escape closes mobile navigation and returns focus. Skip link targets a focusable content container. The mobile breakpoint/stacking is an implementation adaptation because the approved frames are desktop references.

## Verification

### TypeScript — PASS

`node node_modules/typescript/bin/tsc --noEmit` exited 0 after final code changes.

### Lint — PASS

`node node_modules/eslint/bin/eslint.js app components` exited 0. Initial CLI invocation included unsupported JSON lint targets; corrected to the source directories. No feature suites were rerun.

### Server rendering — PASS (focused source assertions)

Local Next dev server: / (EN), /auth/login (MY), /resources (TH), /companies (EN). Assertions verified one header, sidebar ID, toggle aria-controls, skip target, locale-specific navigation labels and language attribute, brand asset callsite, local font references, no runtime Figma asset URLs and no streamed error digest. The 20×20 SVG was served as image/svg+xml. These checks do not assert database-backed feature success. Compiled CSS and local font delivery were separately checked for the approved geometry/tokens, generated primitive classes, mobile disclosure, invalid borders and reduced motion.

The initial Google-font fetch failed in the restricted runtime; replaced with licensed local Inter files rather than relying on a network fetch. No configuration/infrastructure changes were made. Existing Next CLI partialPrefetching reminder is outside this scope and was left unchanged.

### Focused review — PASS with correction

Independent read-only review found no important regressions in authorization, DTO boundaries, handlers or route wiring. It found an invalid-border cascade conflict; corrected with aria-invalid utility variants on shared inputs/textarea and a final native-control rule. Form adoption changes presentation/imports only; field names, limits, events, submission payloads and moderation are unchanged. git diff --check passed.

### Visual interactions — NOT_RUN

Browser rendering, hydration, desktop/mobile toggle behavior, keyboard focus/skip/Escape, sticky geometry, brand animation/reduced motion, locale switching/logout and multilingual font appearance require focused manual review. Burmese/Thai shell wording is implemented but not reviewed by a native speaker. Streamed source is not proof of final browser appearance. Static asset dimensions, local file, callsite and compiled styles were checked; effective browser geometry remains unverified.

No database operations, infrastructure changes, dependencies, browser automation, commit, push or deployment. UI-03 and G1 remain unstarted.

## PO acceptance — 2026-12-06

PO accepted `59c175496efc06fad667e9443793b7b2c26f5b8e` and authorized merging feat/ui02-shared-foundation into main and pushing without force. UI-03 is separately authorized; UI-04, G1 and deployment remain unauthorized.
