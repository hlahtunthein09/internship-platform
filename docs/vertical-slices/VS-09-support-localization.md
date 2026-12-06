# VS-09 — Support Resources and Localization

Status: COMPLETED — accepted controlled prototype scope, 2026-12-06. PO accepted VS-09 at `cd4d13e`. VS-01 through VS-09 are completed within the accepted prototype scope; feature implementation is frozen. Acceptance recording, merge to main and normal push are authorized. Final UI integration, G1, deployment, refactoring and additional feature development require separate PO authorization.

Plan/design (inline, planning/test-first/verification skills): reuse resources table/read service with an optional support-kind classification for guideline/contact/external; no new table. `/support/resources` public directory with strict q/type filters, safe sources, checked dates and explicit unknowns. Source texts are attributed originals; functional UI uses existing EN/MY/TH cookie dictionaries. Fill missing product text in home, companies/experiences, authentication, navigation/theme, status/error/loading messages; no business-rule redesign.

- [x] Focused failing support schema/source DTO/localization contract tests; audit untranslated product text.
- [x] Review/apply additive resource classification migration and reviewed source seed. Existing rows/category/grants remain unchanged. Reuse published resources service with optional support scope; server-safe DTO, thin API and basic directory UI.
- [x] Complete missing functional EN/MY/TH labels, accessibility/search labels, and locale selector using existing NEXT_LOCALE cookie. Localize product-owned errors; external source content remains labeled original. Reuse UI/adapters; no extra languages/provider services.
- [x] Focused actual application-role directory/filter/privacy checks; locale leaf/placeholder parity and new text checks; representative localized server output, invalid-cookie fallback, TypeScript/affected lint/review. No old suites or browser installation.
- [x] Update registry/evidence for commit/push `feat/vs09-support-localization`; stop before final integration/G1/deployment. Commit/push hash is the Git review-branch tip rather than a self-reference in this record.

Sources checked 2026-12-06: [KBU OIA contact](https://oia.kbu.ac.th/contact/) publishes general phone (+66) 2 904 2223; masked emails are not copied. [Ministry of Labour complaint channel](https://www.mol.go.th/complaint) publishes 1506 and complaint routing; no internship coverage or legal outcome asserted. [Yale summer experience checklist](https://ocs.yale.edu/blog/2024/09/26/summer-experience-checklist/) supports general communication/feedback guidance, not KBU policy; [FTC student job scam advice](https://consumer.ftc.gov/consumer-alerts/2025/05/college-students-avoid-scammers-while-you-job-hunt) is attributed US guidance, not a Thai complaint service. Named internship adviser, academic rules, service languages and response time remain unknown; UI explicitly discloses these limits. No calls/messages to contacts.

Implementation: `/support/resources` and `/api/support-resources` reuse the published-resource service and safe preparation-source adapter. Strict keyword/type filters cover guidelines, contacts and external resources, with a 50-result bound, count, invalid/empty/error states, source link and checked-date/unknown display. `support_kind` is nullable; existing resource categories and access grants are preserved. All five curated rows are public organizational information/general guidance, not synthetic official policy. [MOL English portal](https://www.mol.go.th/en/) was also checked on the same date. Checked dates record observation, not source publication or guarantees of current availability.

Localization fills product text in home/company/experience pages, auth forms/statuses, shared controls and source-date unknowns. Existing translated contribution, discussion, preparation, opportunity, suggestion and moderation UI remains in place. `NEXT_LOCALE` selector reuses the cookie mechanism with EN/MY/TH allowlisting and English fallback; body content has a locale language attribute and selector hydration updates document language. Source/user text remains original, not implicitly translated. Provider fallback now waits for dictionaries instead of rendering client components without their provider. New locale reads use local Suspense boundaries required by installed Next 16.5. Protected-page developer tutorial/deployment starter chrome was removed in favor of existing product navigation and a localized contribution link; verified-session checks and business operations are unchanged.

Verification on 2026-12-06:

| Check | Actual result |
|---|---|
| New test-first contracts | PASS — support contract 2/2 and locale coverage 2/2; initial failures were missing implementation/namespaces. Full EN/MY/TH leaf and interpolation parity, strict filters, safe source DTO, unknown dates and sanitized auth error mapping |
| Reviewed database execution | PASS — additive `20261206060000_support_resource_kind.sql` reviewed before apply; dry-run listed only this migration, migration and curated seed applied successfully. No applied migration edited or grants added |
| Actual service role + running HTTP app | PASS — `node --env-file=.env.local --env-file=.env.vs03.local tests/support-resources-integration.mjs`; five persisted curated rows match API sources and checked dates; type counts 2/2/1, combined search/type, literal wildcards/injection string, strict invalid/duplicate parameters and empty results |
| Visibility/authorization/privacy | PASS — service-role SDK inserts/updates new classification for one reviewed synthetic resource; unpublished excluded, published shown with unknown date and escaped script text, then hidden. Anonymous and trusted synthetic authenticated direct resource reads/classification writes return PostgreSQL 42501. Explicit public DTO only; no private actor metadata |
| Localization output | PASS — EN/MY/TH markup (scripts stripped) for directory, home cards, company list, login/signup/reset/success, locale labels; localized invalid/empty states and invalid-cookie English fallback. Thai authenticated protected notice checked. After two newly introduced locale reads triggered runtime-boundary diagnostics, local Suspense was added; focused EN/MY/TH company-footer/auth-success/error/password/protected markup checks pass with no corresponding new runtime-data diagnostics |
| TypeScript / affected ESLint / diff | PASS — `tsc --noEmit`; ESLint limited to changed TS/TSX/MJS files; `git diff --check`. Relevant rechecks only after boundary changes |
| Scoped independent code review | PASS — no actionable blockers; reviewer inspected security, filtering, DTOs, dictionaries, cookie bounds, provider fallback, migration and seed; no repeated suites |
| Browser interaction/responsive text layout | NOT_RUN — existing browser execution limitation retained; no tooling installed. HTTP/RSC is not proof of final browser rendering, selector interaction, theme menu or auth form interaction. Company not-found text is present in localized response/RSC; a raw-markup assertion was not sufficient for its streamed boundary, and Next dev reports its 404 instant-validation diagnostic; rendered fallback remains unverified |
| Previous feature suites / full build / G1 / deployment | NOT_RUN — outside focused VS-09 verification and stop boundary; prior accepted evidence retained |

The synthetic resource fixture remains unpublished. No real student data, contact messages, policy determinations, extra services or release claims were introduced. Public source links can change; dates and explicit limits support later review. Return this branch for focused independent PO review and stop.

PO acceptance / final feature checkpoint — 2026-12-06: accepted `cd4d13e` for the controlled hackathon prototype, preserving the verification limits above. No implementation changes or previous test-suite reruns are part of this acceptance checkpoint.

Remaining notes for separately authorized final UI integration and G1:

- Remove the starter raw authentication claims display.
- Constrain authentication confirmation redirects and sanitize provider errors.
- Verify rendered interactions, responsive layouts and multilingual wording.

These notes are deferred work, not completed fixes or authorization to begin integration/G1. Feature implementation is frozen; stop after recording acceptance, merging/pushing main and verifying the final Git checkpoint.
