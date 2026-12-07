# Student Internship Platform — PROJECT.md

**Version:** 0.3 — Approved product/stack baseline + proposed rapid technical design  
**Date:** 2026-12-03 (Asia/Bangkok)  
**Method:** RRAD v1.0, Hackathon Mode (simulation)  
**Status:** PD-01 through PD-08 and TS-01 through TS-06 approved; TD-01–TD-07 approved by PO on 2026-12-05 for the controlled hackathon practice project. VS-01 through VS-09 accepted and completed within the controlled prototype scope; VS-09 accepted at `cd4d13e` on 2026-12-06. Feature implementation is frozen. Focused G0 integration passed on 2026-12-06. UI integration, G1, deployment, refactoring and additional feature development require separate PO authorization. Device-local checklist remains unsynchronized across devices/accounts. See task records for actual evidence and retained limitations; no public-release approval.
**Working name:** InternConnect — PO-selected 3D Minimal design; UI-02 accepted at `59c1754` on 2026-12-06.

This document consolidates the research conversation and explicit Product Owner decisions. It is not an implementation authorization, a university policy statement, or a claim of verified functionality. Latest explicit PO decisions override this baseline; record changes here. Preserve the full product vision separately from the hackathon delivery contract.

**Deferred integration/G1 notes (PO, 2026-12-06):** Remove the starter raw authentication claims display; constrain authentication confirmation redirects and sanitize provider errors; verify rendered interactions, responsive layouts and multilingual wording. Preserve these pending items in the [task registry](docs/vertical-slices/index.md#frozen-feature-checkpoint--2026-12-06); this checkpoint does not authorize their implementation.

**Latest UI authorization (PO, 2026-12-06):** UI-04 accepted at `4289e7d`; acceptance `f8cf0d7` merged/pushed to main. UI-05 Integration Verification and Final Corrections is authorized: auth redirect/type/error hardening, managed opportunity action corrections, focused checks and manual browser acceptance checklist. Accepted backend/database architecture remains frozen. G1 and deployment are not authorized. See [UI-05 evidence/checklist](docs/vertical-slices/UI-05-integration-verification.md).

## A. Event / constraints

- Project: Student Internship Platform; educational/social-impact hackathon simulation.
- Default budget: 8 usable hours. Reported research time: 80 minutes, 50 minutes over the original 30-minute research allocation. Actual elapsed time after Product Definition is unknown; PO reported 30 minutes remaining at the design checkpoint (treated as design budget, not confirmed build time). Recompute remaining build time before scheduling. Do not claim 6h40m still remains.
- No actual organizer, rubric, deadline, team size, permitted prior work, required technology, or submission format confirmed. Stage 0 is a simulation, not an official eligibility check.
- WorkerVoice (`vibe-code-tours/team-14-app`) is a concept/engineering reference, not an approved codebase to fork or copy. No new implementation repository or license/reuse decision has been confirmed.
- Controlled demo: synthetic company/student records and non-sensitive content. Real public launch requires privacy, moderation, reporting, security and operational readiness, not merely a successful demo.
- Google Cloud Translation, Supabase and Vercel (conditional on eligibility) are selected. Actual credentials, quotas, billing, provisioned infrastructure and deployment eligibility are unverified. Technology selection time-box: 60 minutes; actual elapsed duration not reported.

## B. Research evidence

### B1. Local problem discovery (RF-01–RF-12)

Evidence classification: `REPORTED` = one local informant's account (PO discussion, 2026-12-02), not independently verified institutional fact. `HYPOTHESIS` = inference to validate. No invented prevalence, placement rates, or interviews. The eight discovery questions are consolidated below using the final synthesis IDs, not the temporary question numbering.

| ID | Reported finding | Design consequence |
|---|---|---|
| RF-01 | Limited institutional internship support; students generally search and apply independently, then seek university approval. | Self-service guidance; do not depend on formal university participation. |
| RF-02 | No known structured senior-to-junior knowledge platform; information travels through personal chats and acquaintances. | Shared searchable experience base. |
| RF-03 | International students face additional language, culture and connection barriers; local students reportedly secure placements more easily. No comparative rates available. | International-student-first pilot; multilingual access without excluding local students. |
| RF-04 | Formal internship preparation begins in the final year and is largely self-directed. | Accessible preparation resources earlier in the student journey. |
| RF-05 | Existing company relationships reportedly do not yield regular campus interviews or recruitment events; fallback placements may limit choice. | Help students discover and compare external resources. |
| RF-06 | LinkedIn, JobsDB, Facebook groups and personal contacts are used; Facebook discussions are fragmented and sometimes outdated/inactive. LinkedIn reportedly more common among tech majors locally. | Curated, dated, searchable sources across majors. |
| RF-07 | Specialized internship websites identified in preliminary research were reportedly not communicated to students. | Resource directory with clear descriptions and source links. |
| RF-08 | Listings commonly show roles, skills and requirements, but further eligibility details often require contacting employers. | Distinguish known, reported and unknown company information; prompt reconfirmation. |
| RF-09 | Advisor monitoring and mediation during internships reportedly absent or limited; students often handle difficulties independently. | Community support, guidelines and verified contact directory. |
| RF-10 | Internship invalidation or premature termination can delay academic completion (reported cases below). | Help students understand requirements, seek confirmation and find support; never guarantee outcomes. |
| RF-11 | Seniors reportedly willing to share experiences through a dedicated platform. | Provide contribution workflow and validate actual participation during pilot. |
| RF-12 | Some contributors prefer anonymity for negative experiences due to fear of identification by companies or the university. | Authenticated public anonymity, moderation and privacy safeguards. |

Reported cases (not adjudicated or independently corroborated):
- Students formed a startup and registered it as an internship arrangement; the university subsequently invalidated the arrangement. Exact policy, decision grounds and chronology of approval are not verified.
- A student in a six-month hotel internship was dismissed in the final month, reportedly without receiving a clear reason. The university reportedly asked why the dismissal occurred, but the student had to attend another semester and seek another internship. Contract, employer explanation, legality and official university procedure remain unknown.
- Students who do not secure placements may ultimately be placed with university-connected companies, reportedly with limited choice.

Hypotheses: knowledge is lost between cohorts; a structured shared base reduces repeated information seeking; seniors will contribute in practice; guidance improves readiness and access. These are not measured outcomes. Validate with diverse students, alumni, advisors and official policies before broader deployment.

### B2. External research and references

Preliminary external research was discussed in Stage 1. The links below are reference entry points, not a fresh verification pass in this consolidation. No complete competitor feature audit or live usage test was performed.

| Reference | Relevance / limitation |
|---|---|
| [INTERNTH](https://internth.com/en) | Specialized internship discovery and preparation reference. |
| [JobsDB Thailand](https://th.jobsdb.com/internship-jobs) | Existing internship listings; route students to original sources rather than rebuild marketplace. |
| [Handshake](https://joinhandshake.com/students/) | Student/career-center/employer ecosystem reference. |
| [Forage](https://www.theforage.com/) | Career readiness and job simulation reference; no full LMS proposed. |
| [University of Phayao internship system](https://internship.bca.up.ac.th/Default.aspx?lang=en) | Academic internship management reference; not evidence of KBU policy. |
| [WorkerVoice](https://github.com/vibe-code-tours/team-14-app/tree/811e98ddae5c99d65ea58ec2210ada31fddb10e1) | Read-only selected-doc/source inspection: community workplace information, anonymous experiences and moderation. No full code or live application audit. |

Stage 1 also discussed Thai CWIE, university internship guidance (including agreements and supervision), international-student documentation guidance and a 2024 Thai internship study in hospitality/tourism. Exact source URLs for these items have not been reconstructed in this document; retrieve and validate before citing them in formal submissions. Do not treat any of these sources as KBU's rules or personalized legal advice.

### B3. Synthesis

- **Primary pilot (proposed/accepted direction):** KBU international students, particularly those preparing for or undertaking an internship. Potential later expansion to other Thai universities and all students. No nationality-based exclusion of local students intended.
- **Problem:** Fragmented information, limited support, language barriers, limited preparation guidance and absence of structured peer knowledge sharing make internship navigation difficult.
- **Existing workaround:** Job boards, social media, private chats, direct employer inquiries and university approval/fallback placement.
- **Selected idea:** A multilingual, community-driven internship support platform combining curated discovery, company knowledge and ongoing student support, with secondary preparation resources.
- **Differentiation hypothesis:** Organize existing resources and preserve senior experience across cohorts, not compete solely on listing volume or rely on employer adoption.
- **Value proposition:** Help international students discover suitable opportunities, understand peer experiences across languages, and find practical support before and during internships.
- **Biggest uncertainties:** actual contribution/retention, accuracy and freshness of shared information, translation quality and cost, reliable official contacts/policies, anonymity and moderation effectiveness. No evidence yet of improved internship placement or graduation rates.

## C. Product and demo contract

### C1. Full product vision (PD-01–PD-07)

| Module | Approved direction | Deferred / excluded |
|---|---|---|
| Internship Discovery Hub (primary) | Admin-curated resource directory + community-shared opportunities, linking to original sources. | Automated external aggregation deferred; direct application marketplace not proposed. |
| Company Knowledge Base (primary) | Admin-created profiles + student company suggestions; company information, internship details and senior experiences. | Company-managed accounts deferred. |
| Internship Support Center (primary) | Community questions/replies, guidelines, support/contact directory. | Private internship journal deferred. |
| Internship Preparation Center (secondary) | Curated resources, senior tips, interactive readiness checklist. | Full LMS/courses/assessments out of scope. |
| AI translation (shared) | UI dictionaries; English default, Burmese/Thai initial UI localization; on-demand AI content translation with caching and additional provider-supported languages. | AI career advisor and AI contract analysis not selected. |
| Identity and trust (shared) | Student/alumni + administrator; public reading; authenticated contribution, identified or publicly anonymous; hybrid moderation. | Advisor/company accounts deferred. |

Full-vision content moderation: company suggestions, internship submissions and company experiences require pre-moderation. Community questions, replies and preparation tips use post-moderation with reporting. Guests can read and translate public content; writing and reporting require authentication. Student/senior/alumni distinctions are profile attributes, not separate authorization roles. Public anonymity is not absolute anonymity from authorized administrators; administrator access should be restricted, necessary and transparent. Never treat negative sentiment alone as grounds for rejection.

Information quality: distinguish official source facts, dated student-reported experience and unknown fields. Prior acceptance of international students does not guarantee present eligibility or university approval. Preserve original text and source/date when available, display translation labels, invalidate stale translations when source content changes, fall back to original on failure. Guidance is not a legal or official academic determination.

### C2. Approved hackathon scope (PD-08)

Core story: As an international student, I can find internship resources and company experiences, including content written in other languages, so that I can identify a promising next step and make an informed inquiry. As a senior, I can contribute without exposing my public identity if I choose.

Golden path: discover resources → open company profile → read senior experience → translate → optionally ask a community question → follow original application link → contribute an experience. Asking/replying is P1, not a P0 dependency; later real internship completion is not part of the live demo.

| Priority | Capability groups |
|---|---|
| P0 — Must work | Discovery resources; company profiles and student experience reading/contribution; identified/anonymous posting with authentication/privacy; real on-demand translation and cache; persistence and basic access/input controls. |
| P1 — Should work | Community opportunity listings; support questions/replies; company suggestions; basic admin approval, moderation and reporting. |
| P2 — If time permits | Preparation resources; additional UI localization; extended search/filters; support guidelines and contacts. |

PD-08 included English/Burmese/Thai UI localization and basic search/filter in its wider target feature list, while its priority tiers place additional languages/extended filters at P2. Preserve English default and multilingual content translation in P0; confirm the exact minimum UI localization and basic search scope at the technical plan gate rather than silently cut approved targets. Translation caching is required by the acceptance criteria even though the short P0 list did not repeat it.

**Pre-moderation constraint:** PD-07 requires approval before publishing company experiences, while PD-08 places broader admin approval/moderation in P1. Do not silently weaken PD-07. Stage 3/4 must either include the minimum approval gate with the P0 contribution flow or propose an explicit controlled-demo limitation (pending contributions remain non-public; use synthetic pre-approved examples for reading). Public deployment with real contributions is blocked until required moderation/reporting/privacy safeguards are verified.

**Scope control:** group P0 into three thin slices: (1) discover/read, (2) contribute safely, (3) translate/reuse. P1/P2 only after P0 acceptance and remaining-time review. This grouping is a planning proposal, not approval to implement or remove features. If available time cannot support P0, obtain explicit approval for a smaller scope and revise the demo contract. No real external marketplace aggregation, full LMS, automated career advice/contract analysis, employer/advisor portals, private journal, advanced analytics or real-time messaging in this hackathon.

### C3. Behavior-level acceptance criteria

All verification results are `NOT_RUN`. Chat approval/checklist selection is not test execution. Expected outcomes below operationalize the approved eight criteria; specific contracts/tests belong in Stage 3/4 and BUILD.md.

| ID | Expected behavior | Priority | Evidence |
|---|---|---|---|
| AC-01 | Given seeded valid resources, a student can find/read them and follow the original source. | P0 | NOT_RUN |
| AC-02 | Given a company and visible experiences, a student can open the profile and read them with clear provenance/status. | P0 | NOT_RUN |
| AC-03 | Given an authenticated student and valid experience, submission persists with the intended visibility and moderation state. | P0 | NOT_RUN |
| AC-04 | Given an anonymous contribution, public list/detail responses and UI do not expose author ID, name, email, profile or identifying metadata; avoid unintended disclosure in translation and errors. | P0 | NOT_RUN |
| AC-05 | Given approved synthetic content and a supported target language, a real AI provider returns a labeled translation without modifying the original. Check alternate language/input and provider failure; retain original and show honest error. | P0 | NOT_RUN |
| AC-06 | Given unchanged source and target language, repeated translation uses stored cache rather than another provider request; changed source must not return stale cached text. | P0 | NOT_RUN |
| AC-07 | Given a successful write, data remains readable after reload/restart using actual persistent storage. | P0 | NOT_RUN |
| AC-08 | Unauthenticated/unauthorized mutation and invalid input are rejected server-side without unintended changes or sensitive error disclosure. | P0 | NOT_RUN |

Additional conditions for public release (not evidence of current readiness): enforced moderation visibility, report/removal workflow, admin authorization, translation limits and abuse controls, privacy and logging checks, safe data handling, applicable policy review. Avoid unnecessary personal data; contributions should not include identifying or confidential third-party information. Anonymity can be compromised by the narrative itself; warn users rather than promise absolute confidentiality.

Success indicator: demonstrate a real end-to-end P0 workflow against the acceptance criteria using synthetic data; report actual outcomes. Do not claim platform adoption, safer internships or reduced graduation delays without evidence. Demo story may include only completed P1/P2 features, clearly labeled.

## D. Rapid technical design — PROPOSED (not approved)

### D1. Approved technology stack V1.0 (TS-01–TS-06)

Status: `SELECTED / NOT_RUN`. Compatibility assessment is documentation-based, not an executed integration test. The stack choices are frozen; precise dependency versions are frozen only after installation and verification. Changes to approved technology choices require explicit PO approval.

| Layer | Selected technology / policy |
|---|---|
| Full-stack framework | Next.js 16.x stable, App Router; React / React DOM 19.x matching versions; TypeScript starter-compatible stable version. |
| Database | Managed Supabase PostgreSQL; SQL migrations tracked in Git, no separate ORM. |
| Data access | Supabase JS 2.x and generated database TypeScript types; starter-compatible Supabase SSR. |
| Authentication | Supabase Auth, cookie-based session integration. |
| Authorization | RLS plus server-side authorization; privileged keys server-only; public projections must never expose anonymous contributor identity. |
| UI | Tailwind CSS 4.x, shadcn/ui, Lucide React. |
| Localization | next-intl 4.x; dictionary-based UI localization, English default, Burmese and Thai initial target. Resolve P0/P2 overlap before implementation. |
| Forms & validation | React Hook Form 7.x, Zod 4.x; validate mutations server-side. |
| Content translation | Google Cloud Translation Basic v2 (NMT), on demand, server-side TranslationService boundary. Preserve original; label translated output; no general AI advisor/contract analysis. |
| Cache | Supabase PostgreSQL, keyed by source identity/version and target language; invalidate stale translations on edits. Exact schema and access rules pending. |
| Development | Node.js 24 LTS, npm, ESLint, Prettier, Supabase CLI. |
| Verification | Vitest compatible stable version; HTTP requests, database assertions/RLS tests, manual UI smoke test, independent review. No automated browser testing in MVP. |
| Collaboration / CI | Git, GitHub, GitHub Actions. |
| Hosting | Vercel, conditional on account/repository eligibility; local demo fallback. Separate dev and demo/production data and credentials; provisioning unverified. |

No additional ORM, auth framework, microservices, Redis, vector database or client-state library is required by the approved baseline. Do not add these without a demonstrated need and approval where scope changes.

Proposed official starter (not executed):

```bash
npx create-next-app@latest --example with-supabase internship-platform
```

Reference: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs

The directory name is provisional. Resolve stable patch versions and peer dependencies, check security advisories, and commit package.json and package-lock.json after successful installation; use reproducible installs thereafter. Do not use forced peer-dependency overrides to hide incompatibilities. No scaffold exists or has been authorized by this document alone.

Integration risk: Next.js proxy.ts must compose Supabase session refresh/cookie handling with next-intl locale routing and redirects. Do not assume middleware alone enforces authorization. Verify session persistence and route behavior with actual requests.

### D2. Feasibility and compatibility gates

Every gate below remains `NOT_RUN`; selection of checkboxes in chat is not execution evidence. Record actual commands, outcomes and relevant limitations in BUILD.md. Use synthetic, non-sensitive data. Never expose credentials or submit real private student data during the spike.

| Gate | Verification | Status |
|---|---|---|
| FG-01 | Install dependencies without forced peer overrides; record resolved versions and lockfile; inspect security advisories. | NOT_RUN |
| FG-02 | Run production build. | NOT_RUN |
| FG-03 | Connect to Supabase database and verify permitted data access. | NOT_RUN |
| FG-04 | Verify auth/session handling, sign-in and protected operations. | NOT_RUN |
| FG-05 | Verify Supabase Auth + next-intl proxy composition, locale redirects and cookies. | NOT_RUN |
| FG-06 | Verify RLS, role/ownership authorization and public anonymous identity protection using distinct users/guest. | NOT_RUN |
| FG-07 | Make a real Google Cloud Translation request; confirm credentials, billing, quota and server-only integration. | NOT_RUN |
| FG-08 | Check translation quality across Burmese, Thai and English using representative synthetic text; check original fallback and failure behavior. | NOT_RUN |
| FG-09 | Confirm Vercel account/repository eligibility and deployment boot path; use local demo fallback if blocked. | NOT_RUN |

### D3. Original outstanding design checklist (retained for traceability)

- Define the minimal system architecture and domain model before schema/API implementation.
- Decide database tables, constraints, RLS policies, anonymous public projections, privileged admin access, content lifecycle, moderation gate and source/freshness metadata.
- Resolve P0/P1 pre-moderation and minimum UI localization/basic search scope overlaps in C2. Do not weaken approved privacy requirements to meet a deadline.
- Specify translation cache identity/versioning, public-content access checks, provider failure handling, input limits, rate limiting and safe data handling.
- Define API/service boundaries, deployment strategy and bounded vertical slices; map AC-01–AC-08 to tests.
- Confirm remaining usable time and team ownership; prepare BUILD.md and AGENTS.md, independent plan review and explicit implementation authorization. A narrowly authorized feasibility spike may precede feature implementation. All actual verification remains NOT_RUN.

### D4. Approved architecture and technical decisions (TD-01–TD-07)

Status: **APPROVED for the controlled hackathon practice project** by explicit PO instruction on 2026-12-05. VS-02 only is authorized, targeting 25 minutes; VS-01 is completed with accepted practice-scope limitations and must not be reopened. Translation-provider feasibility verification is deferred to VS-04. Approval does not imply integration PASS or public-release readiness.

**TD-01 — Modular monolith.** One Next.js App Router application with server-rendered reads, interactive client components where required, thin route handlers and feature-local server services. Supabase handles authentication and storage; Google Translation v2 is called server-side only. No separate backend, ORM, queues, Redis, external job aggregation or new AI capabilities. Keep database/API boundaries explicit; no generic framework or speculative abstraction.

**TD-02 — Repository and access boundaries.** Retain existing root `app/`, `app/api/`, `lib/features/`, `lib/supabase/`, `components/`, `messages/{en,my,th}.json` and cookie-based localization. PO explicitly declined restructuring into `src/` or locale-prefixed routes on 2026-12-05. Create only implemented features. Use `server-only` for privileged clients/services. Server Components call the same service functions as HTTP handlers, not loopback HTTP. Browser uses the publishable key for Auth only; no direct community data access is required. Preserve existing Supabase session refresh, protected-route and next-intl cookie behavior; English default. Keep auth/private responses uncached; do not statically cache or share responses containing user data. No browser automation authorized.

### D5. TD-03 — Minimal relational schema proposal

UUID PKs generated by DB unless noted; timestamps `timestamptz` in UTC, status constraints, nonempty trimmed text, length limits, foreign keys and explicit delete behavior. Use SQL migrations, regenerate Supabase types, synthetic seeds. Exact SQL/indexes subject to migration and negative tests. All app tables in the configured Data API `public` schema for Supabase SDK compatibility; deny anon/authenticated access by grants plus RLS (see D6), not merely hide UI. Auth users are Supabase-managed; do not store passwords in app tables.

| Table | Essential fields / relationship | Priority |
|---|---|---|
| profiles | id PK/FK auth.users; display_name; created_at. No email or nationality required. | P0 |
| admin_memberships | user_id PK/FK auth.users; granted_at. Provision via trusted operator SQL only; no self-promotion. | P0 |
| resources | id; kind (discovery/guideline/contact/preparation); title; description; source_url; last_checked_at nullable; is_published; created_at. | P0 discovery; other kinds P2 |
| companies | id; name; normalized identity key (name + locality or official domain, manual duplicate check); industry; location; website_url nullable; careers_url nullable; public factual summary; source_url nullable; last_checked_at nullable; is_published; created_at. | P0 |
| experiences | id; company_id FK; author_id FK; is_anonymous; public_author_name nullable snapshot; body; original_language (supported code or unknown); occurred_period nullable (coarse); status; content_version bigint default 1; created_at; updated_at; moderated_at nullable. | P0 |
| translations | content_type; content_id; content_version; target_language; provider_version; translated_text; created_at; unique composite key over first five fields. P0 restrict type to experience, FK content_id → experiences.id ON DELETE CASCADE (extend schema explicitly before other types). | P0 |
| translation_usage | scope_key; UTC window_start; request_count/character_count; PK scope+window. Atomic conditional increment in restricted SQL function. No raw IP or content in usage records. | P0 |
| company_suggestions | id; author_id; proposed name/location/site; status; resolved_company_id nullable; created_at. | P1 |
| opportunities | id; company_id nullable; author_id; title; summary; source_url; source_date nullable; deadline nullable; last_checked_at nullable; status; created_at. | P1 |
| discussions | id; author_id; is_anonymous; public_author_name nullable; title; body; original_language; content_version; status; created_at; updated_at. | P1 |
| replies | id; discussion_id FK; author_id; is_anonymous; public_author_name nullable; body; original_language; content_version; status; created_at; updated_at. | P1 |
| reports | id; reporter_id; target_type + target_id; reason_code; details optional; status; created_at. Validate target existence and type in service; prevent duplicate open reports by same reporter/target. | P1 / release gate |

Relationships: auth.users → profiles (1:1); users → experiences/suggestions/opportunities/discussions/replies (1:N); companies → experiences (1:N); companies → opportunities (optional 1:N); discussions → replies (1:N). P0 translation FK is concrete; when P1 translation is added, use separate FK-backed cache tables per type or explicitly migrate to a typed content registry; do not silently drop referential integrity. Reports' polymorphic relation is an explicit P1 tradeoff, requiring existence checks and cleanup policy. No placeholder migrations for deferred tables.

Constraints: anonymous implies public_author_name IS NULL; identified requires nonempty snapshot; author_id always set by verified session, never client input; version positive; status enumerated. Index experiences(company_id,status,created_at), resources(kind,is_published), translations unique cache key; company lookup index if needed. Use RESTRICT on company deletion with experiences; hide rather than hard-delete in MVP. Profile/auth deletion is not a demo feature; choose restrictive contributor FK behavior and define privacy deletion/anonymization and cache purging before real launch. Don't expose exact timestamps, major, role or cohort combinations on anonymous public cards unnecessarily. For company eligibility facts, store source/date and use `reported`, `official source`, `unknown` labels; never equate historical acceptance with current eligibility or university approval. P0 may present facts as curated source-attributed summary and individual dated experiences rather than invent structured eligibility claims. P1 opportunities require http(s) source link, date if known, and show expired/unknown freshness honestly; no automatic scraping.

### D6. TD-04 — Auth, privacy, moderation and security

**Chosen boundary:** pragmatic server-mediated data access, no client CRUD. Use a cookie-bound Supabase SSR client with publishable key for Auth and verified `getClaims()` (or `getUser()` for current user record when needed); do not trust `getSession()` user data for authorization. Separate server-only secret-key client for application DB reads/writes. Its service_role bypasses RLS: server service checks are mandatory and RLS protects against direct unprivileged Data API calls, NOT against privileged application bugs. Prefer new Supabase publishable/secret keys; if starter uses legacy keys, migrate or document temporary compatibility. Never attach incoming user JWT/cookies to privileged client. No service key in NEXT_PUBLIC variables, browser payloads, logs or Git.

- Explicitly revoke all application table/function privileges from PUBLIC, anon and authenticated, including sequences as applicable; enable RLS on every app table; no permissive anon/authenticated policies under this server-only design. Grant only required operations to service_role; review default grants on new objects. No public views or RPCs exposing raw rows. Keep Auth system schemas managed by Supabase. Test direct Data API attempts with anon and authenticated JWTs, including selects, writes, embedded joins, GraphQL/Realtime if enabled; disable unnecessary exposure/subscriptions. Any SQL quota function is service_role-only, invoker by default, fixed schema-qualified identifiers, no dynamic SQL; if definer truly needed use empty search_path, least privileges and explicit EXECUTE grants.
- Every service has explicit guest/user/admin gate and ownership/status predicates; no generic CRUD endpoint. Admin check uses admin_memberships queried server-side on each privileged request, not client metadata. Validate same-origin mutation requests (reject unexpected/missing origin for browser JSON writes; dedicated auth callback uses provider flow), JSON content type, input limits and Zod schemas. Render text as text, never raw HTML; external links only http(s), no arbitrary server fetch; safe new-tab attributes. Avoid returning database/provider errors and secrets. Use generic error codes and minimal request-ID/status logs; no raw post body, email, actor IDs or tokens in logs/analytics.
- Public DTO allowlist for experiences: id, company_id, body, original_language, coarse occurred_period if safe, public display name or literal Anonymous Student, source type, content version, coarse published date if useful. Never serialize author_id, profile joins, email, private metadata, admin notes or raw rows; apply to RSC payload, HTTP list/detail, search, translations, cache and errors. Identified public names are snapshots, not linked private profile IDs. Public anonymity is not anonymity from infrastructure operators; disclose limited authorized access and narrative re-identification risk. Routine admin queue returns content and moderation status without author identity; no identity-inspection endpoint in MVP. Never translate pending/hidden/private content. Use synthetic content only in demo; no real allegations or private identifiers.
- P0 pre-moderation gate is required (resolves C2 overlap without weakening PD-07): authenticated experience submit → pending; admin approve/reject via minimal protected screen, only approved content public. Admin can hide approved content; rejected/hidden not public. Atomic conditional state transitions using expected status+version; stale action returns 409. No auto-publication. Admin seeded securely; no public admin registration. P0 minimal queue/actions are moved ahead of broader P1 admin/report features by proposal; no advanced dashboard. Owner edit endpoint/UI not required by approved MVP; if implemented, only owner, bump version and reset to pending atomically; verify cache change by controlled admin/test fixture migration if edit UI deferred. Every source text change must increment version (DB trigger or restricted atomic write), no direct unversioned edits. Real content requires reporting, removal, abuse handling, deletion policy, privacy review and verified safeguards; controlled synthetic demo only until then.
- P1 suggestions/listings pre-moderated; discussions/replies immediately published with reporting/hide actions when delivered together (never deploy public user discussions without moderation/reporting). Replies visible only if parent visible. Negative feedback alone is not rejection. No advisor/company account or promise of protection/official resolution.

### D7. TD-05 — Translation, caching and localization

- `TranslationService.translate(text, sourceLanguage?, targetLanguage)` adapter calls Google Cloud Translation Basic v2 NMT with plain text format, server-only restricted API key or supported service account; use one approach verified by FG-07, restrict key to Translation API; never pass user identifiers or private metadata. Keep provider credentials out of URLs/logs where feasible, use secure server env; validate response, render as text. Public content only, synthetic demo text; disclose external provider processing before real launch. Preserve original and show "Machine translated — Google Cloud Translation" / show original; translation may be inaccurate, not official advice. Use provider-supported language codes; initial target allowlist en/my/th plus additional verified languages (e.g. zh-CN if supported), no arbitrary language strings; UI locale and content target are independent.
- Contract: `POST /api/translate {contentType:"experience",contentId:uuid,targetLanguage:code}`; no arbitrary user text. Validate, rate-limit, read approved source from DB with version, check cache `(type,id,version,target,provider_version)`; same known source language returns original without provider call. On miss call provider once with timeout 8s, no automatic retry; upsert immutable cache key (unique constraint), re-read current approved status/version after call before serving. If changed/hidden, return 409/404 and do not serve stale translation; old version rows never read, purge old/cache-hidden entries before real release. Concurrent misses may both call provider; unique cache key prevents duplicate records, not exactly-once provider billing. No long-lived Next.js/CDN cache for mutable visibility. Cache hit also checks current approved source and version. Translation failure leaves original intact, returns honest error, no fake translated data. Cache write failure is a failed cache operation, not successful AC-06 evidence.
- Proposed demo limits: source body max 2,000 Unicode code points, target allowlist; DB-backed atomic UTC hourly global request budget (e.g. 300 requests including hits) and daily global uncached character budget (e.g. 20,000), configure Google quotas as additional cost guard; separate authenticated-user/verified-ingress client rate limit if feasible. Do not trust arbitrary X-Forwarded-For. Global quota works without per-client identification but can be exhausted by a single visitor; public release requires stronger abuse controls. Fail closed if limiter unavailable; 429 on limit, original remains readable. Defaults are proposals, not measured throughput or provider limits. Validate input lengths in DB/service; use atomic SQL quota reservation before paid call, count failed calls conservatively. Test real Burmese/Thai/English translation with bilingual reviewer if available; quality not guaranteed by API success. No auto-translation of every post; no AI contract analysis.
- next-intl dictionaries for core P0 navigation, discovery/company/experience form, moderation and translation/error labels in English/Burmese/Thai; additional languages and non-core screens P2. Auth+locale proxy composition verified in FG-05. Proposed minimum search is keyword filter for discovery/company names; no search engine/advanced filters.

### D8. TD-06 — API & service contracts

Use route handlers for mutations and translation, server-side read services with explicit DTOs (public GET endpoints only if needed for HTTP tests/UI; ensure actual RSC output is tested). `/api` not locale-prefixed. JSON success `{data:...}`; errors `{error:{code,message}}` (safe localized UI mapping), 400 invalid input, 401 no session, 403 unauthorized, 404 missing/not visible, 409 stale transition/version, 429 quota, 502/503 dependency unavailable. No generic database passthrough.

| Endpoint/service | Access and expected result | Priority |
|---|---|---|
| GET /api/resources?q= | Guest; published discovery resources + source links; bounded query/results. | P0 |
| GET /api/companies?q= | Guest; published companies; bounded query/results. | P0 |
| GET /api/companies/:id | Guest; published company + only approved experiences with safe DTOs. | P0 |
| POST /api/companies/:id/experiences | User; body, originalLanguage, anonymous flag, optional coarse period; 201 pending receipt (id,status), actor from verified session. | P0 |
| GET /api/admin/experiences?status=pending | Admin; review content without routine identity exposure. | P0 |
| PATCH /api/admin/experiences/:id | Admin; action approve/reject/hide, expected status/version; atomic conditional update. | P0 |
| POST /api/translate | Guest/user; approved source only, version-keyed cache + real provider. | P0 |
| Supabase Auth / account routes | Auth sign-in/out, own profile setup; display name validated; role not user-editable. | P0 |
| POST/GET opportunity and suggestion services | Auth submit; admin approve; public read published only. | P1 |
| GET/POST discussions, POST replies, reports, admin hide | Guest read; authenticated write/report; post-moderation controls with parent visibility. | P1 |

Seed curated platform links with checked date/source; seed fictional companies, experiences (one approved Burmese, one Thai, one English, one pending), test users via Auth admin or operator setup (no hard-coded passwords in Git), minimal admin membership. Do not simulate real student data. Use a dedicated development/test Supabase project separate from demo/production if accounts permit; never run destructive tests against real data. If only one project exists, controlled synthetic dev/demo only with explicit constraint, no public production use.

### D9. TD-07 — Deployment, implementation order and gates

**Execution-governance decision (PO-approved, 2026-12-05):** AGENTS.md's authorized integration sequence is authoritative. Independent review and one explicit bounded PO authorization permit the implementation agent to confirm account access and linked practice project `hbmtgkpmmcttbdglqyqh`, inspect/dry-run pending migrations, apply only authorized migrations, execute reviewed seeds, verify database/application behavior and return evidence. Human approval does not require human command execution or repeated approval for each routine command within that authorization. Reuse the persistent default Supabase CLI login; use explicit remote targeting and CLI-compatible plain PostgreSQL SQL. Never relink/switch accounts automatically, introduce unnecessary clients/authentication wrappers, expose credentials, or execute destructive/unreviewed changes. Historical feasibility text below does not reopen completed gates; active task records own current results. This governance correction authorizes no database operation itself.

Official starter and existing stack only. FG-01–FG-09 remain NOT_RUN. Before broad feature coding, obtain explicit authorization for bounded scaffold/risk spike and plan review; first probe install/build + auth/locale + DB connectivity + real Translation API request, then privacy/cache tests when first slice exists. Check Vercel eligibility and local fallback early. No fabricated test results. Exact package versions frozen after installation; use lockfile. Secrets env example lists names only (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `GOOGLE_TRANSLATION_API_KEY` or selected verified service-account env; quota knobs). GitHub CI: npm ci, typecheck, lint, unit tests, build; secrets only in authorized integration environment; no production credentials for PR tests. Manual UI smoke + HTTP/RLS tests, no automated browser requirement.

Build by vertical slices: foundation/spike → discover/read → authenticated submission + pre-moderation → real translation/cache → verification/freeze → P1/P2 only if time allows. See BUILD.md for estimates, dependencies and tests; not a guarantee. If only 30 minutes total remain, do NOT attempt full P0 or claim working demo; get explicit smaller scope approval. Use AGENTS.md for routine recovery, access blockers and feature verification. Translation failure cannot count as AC-05/06 PASS. Keep controlled demo synthetic until public release readiness. No implementation authorization implied.

### D10. Decision-relevant external sources (checked 2026-12-03)

- [Next.js authentication](https://nextjs.org/docs/app/guides/authentication) and [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers): authorize close to data, treat API endpoints as public entry points.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Data API security](https://supabase.com/docs/guides/api/securing-your-api), [column privileges](https://supabase.com/docs/guides/database/postgres/column-level-security), [API keys](https://supabase.com/docs/guides/getting-started/api-keys): grants/RLS are distinct, secret key bypasses RLS; supports server-mediated boundary.
- [Supabase DB functions](https://supabase.com/docs/guides/database/functions): explicit execution grants, secure function configuration.
- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [next-intl proxy](https://next-intl.dev/docs/routing/middleware): cookie refresh/verified identity and middleware composition require actual integration tests.
- [Google Translation overview](https://docs.cloud.google.com/translate/docs/api-overview), [translate text](https://docs.cloud.google.com/translate/docs/translate-text), [quotas](https://docs.cloud.google.com/translate/quotas), [data usage](https://docs.cloud.google.com/translate/data-usage): Basic v2 supports NMT/plain text, quotas and provider privacy terms; no measured quality/cost here.

### D11. PO-approved technical decisions — 2026-12-05

| ID | Recommendation | Status |
|---|---|---|
| TD-01 | Modular monolith + managed services | APPROVED — practice scope |
| TD-02 | Feature-local server services, thin routes, server-only boundary; existing root layout and cookie locale structure retained | APPROVED — practice scope |
| TD-03 | Minimal relational SQL schema, P0 first, no speculative tables | APPROVED — practice scope |
| TD-04 | Server-mediated access with explicit grants/RLS; minimum pre-approval gate P0, full reporting P1/release gate | APPROVED — practice scope |
| TD-05 | Version-keyed translation cache, public source only, persistent quota, core en/my/th dictionaries; provider feasibility deferred to VS-04 | APPROVED — practice scope |
| TD-06 | Bounded JSON service/API contracts and safe DTOs | APPROVED — practice scope |
| TD-07 | Synthetic controlled demo, early feasibility spike, vertical slices, conditional hosting | APPROVED — practice scope |

Explicit PO authorization approves these decisions for the controlled practice project and VS-02 only. Feasibility and acceptance results remain evidence-dependent. Server-side authorization on privileged operations and direct Data API deny-by-default remain mandatory; no public-release approval is granted.

**Approval discrepancy resolved (explicit PO instruction, 2026-12-05):** TD-01–TD-07 are approved for the controlled hackathon practice project. This canonical record reflects the latest PO decision; older evidence remains historical.

**Design direction (PO-confirmed, deferred; not scope authorization, 2026-12-05):** The PO confirmed the intended final product should resemble a community-driven social media platform rather than a conventional resource directory — community-centered feed, senior internship experience posts, community questions/discussions, internship discovery and company knowledge sections, instant category filtering without a separate submit action, and a responsive social-platform-style layout. The PO prefers completing core functionality before UI redesign. This is recorded as a deferred UX improvement and does **not** authorize likes, follows, bookmarks, messaging, or other unapproved features.

**UX recovery authorization (PO, 2026-12-07):** Accepted the recovery proposal with Home, Internships, Companies, Community and Preparation as primary destinations. Authorized UX-01: community home using bounded approved/published experiences, questions, opportunities and tips; deterministic interleaving without a global chronological claim; instant URL filters; typed existing contribution forms; desktop left navigation/central feed/context rail, mobile bottom navigation, account-only personal workflows and separate admin access; safe authentication return-to-action with locale/filter continuity and no automatic submission. Preserve UI-05 `f4509f9`, existing backend/privacy/moderation/localization and local design skills. Hallmark app-screen and Astryx CLI are references only. No runtime dependencies, browser automation, broad remaining-page redesign, commit, push or deployment. See [UX-01](docs/vertical-slices/UX-01-community-home.md) for current evidence and manual evaluation.

**UX-02 authorization (PO, 2026-12-07):** Following authorized UX-01 commit/push, accepts `f3d5500` as the working design baseline and authorizes home-feed refinement only: familiar avatar/prompt and four contribution icons; consistent safe post hierarchy and compact supported actions; compact on-demand experience translation; user-facing copy/disclosure placement; EN/MY/TH; expired-session draft isolation across accounts. LinkedIn/Facebook are interaction references, Hallmark/Astryx supporting resources. Preserve three-column desktop/mobile navigation, branding, green accent, existing forms/services and all privacy/moderation/translation boundaries. The reported body `__processed_…__` hydration mismatch is likely external injection and is explicitly deprioritized; do not modify root layout or suppress warnings. No database architecture/dependency changes, fixture deletion, browser automation, broad page redesign, commit/push/merge/deploy. [UX-02 record](docs/vertical-slices/UX-02-feed-post-experience.md) owns current evidence.

**Repository integration authorization (PO, 2026-12-07):** Subsequently authorized merging all agent-created branch work into `main` and permits future direct-main editing, commit and push for this personal training project. This supersedes earlier Git-only restrictions; feature scope, synthetic-data/security boundaries, pending manual checks and deployment/public-release restrictions remain in force. Standing permission is recorded in AGENTS.md.

**UX-03 authorization (PO, 2026-12-07):** UX-02 visual direction accepted at main `25d5ecd162a3a5688fe3914860e18043be283a78`. Authorizes Internship Discovery only: compact /opportunities results with desktop list/detail and conventional mobile routes, canonical /opportunities/[id] links/history, /resources search and instant URL category filters, existing public source/company/deadline information, reporting and honest states/disclosures. Preserve shared identity, home, services/DTOs/permissions, EN/MY/TH and existing fixtures. Hallmark/Astryx/LinkedIn Jobs are interaction references only. No new dependencies, database architecture, fabricated metadata, unsupported applications/social features, automated browsers, UX-04 or deployment. [UX-03 task record](docs/vertical-slices/UX-03-internship-discovery.md) owns evidence; standing repository authorization applies.

**UX-04 authorization (PO, 2026-12-07):** Independent UX-03 correction review passed at `79057d332727e63e1c106167d6da29c441caf7d1` with non-blocking notes; full manual browser acceptance remains pending. Authorizes only company directory/profile/contribute/suggest routes: compact listings/search/counts, professional profiles using available facts, approved peer experience feed with UX-02 headers/compact translation, scoped form presentation and directory-context return through strict authentication where needed. Preserve shared identity/Home/Discovery, services/DTOs/validation, publication/anonymity/moderation/source/translation boundaries and EN/MY/TH. No invented company/social metadata, dependencies, migrations, fixture deletion, automated browser tooling, unrelated pages, UX-05 or deployment. [UX-04 task record](docs/vertical-slices/UX-04-company-experiences.md) owns evidence; standing repository authorization applies.

**UX-05 authorization (PO, 2026-12-07):** Independent UX-04 review passed at `a5d3a737572097c35d080704a8a7225c2936c0a7`; retain its reading-order note for final accessibility verification. Full manual browser acceptance remains pending. Authorizes /support, /support/[id], /support/ask and /support/resources only: text-first public discussions and flat published replies, accepted safe post headers, familiar question/reply entry, contextual report/auth return without automatic submission, secondary guidelines/contacts with instant URL resource-kind filters, localized states and contextual limitations. Preserve existing shell/identity/checkpoints, services/DTOs/forms/validation, visibility/anonymity/moderation and source boundaries. Translation remains limited to company experiences. No unsupported social features/metrics, dependencies, migrations, fixture deletion, browser automation, unrelated pages, UX-06 or deployment. [UX-05 record](docs/vertical-slices/UX-05-community-support.md) owns evidence; standing repository authorization applies.

**UX-06 authorization (PO, 2026-12-07):** Independent UX-05 review passed at `03f62c974beea9cd3a2fe98c4f246a51d64db540` with non-blocking notes. Preserve all outstanding full manual acceptance, including UX-04 reading order and UX-05 disclosure/fragment focus. Authorizes this final bounded presentation stage for /protected, /my/*, /preparation/*, /auth/*, /opportunities/submit and /admin/*: compact private activity and queues, browser-local checklist/progress/resources/tips, aligned auth/contribution forms and localized accessible states. Preserve reviewed UX-01–05 shell/layouts, green identity, services/DTOs/schemas/validation, privacy/ownership/moderation/version/confirmation/translation and strict authentication boundaries. No dependencies, migrations, fixture deletion, browser automation, invented features, additional redesign stages, demo data, G1 or deployment. Standing main commit/push applies. [UX-06 record](docs/vertical-slices/UX-06-account-preparation-remaining.md) owns evidence.

**Demo Data Preparation authorization (PO, 2026-12-07):** Independent UX-06 review passed at `f7d97d054dcbb7bfeda24e64c5d272f61cdaac0a` with non-blocking notes. Close UX redesign implementation while retaining every pending manual acceptance requirement. Authorize research-informed, multilingual, fictional community examples: approximately 12 companies, 20 opportunities, 30 experiences, 15 questions, 30 replies and 12 tips. Inspect existing records/trusted actors, prepare deterministic idempotent seeds, review expected changes before execution, populate only the authorized practice project and verify public/private states, relationships, anonymity and representative EN/MY/TH rendering without unnecessary translation calls. Preserve all fixtures/cache/security boundaries; no deletion, overwrite or bulk-unpublishing of technical fixtures without explicit approval. No architecture/dependency/UI changes or new features; standing routine seed/documentation commits apply. [DEMO-01 record](docs/vertical-slices/DEMO-01-community-data.md) owns evidence and isolation notes. No G1 or deployment.

**Opportunity Feed Refinement authorization (PO, 2026-12-07):** After evaluating the populated demo, PO rejects the UX-03 split-pane opportunity layout and authorizes a single-column community post feed on /opportunities, reusing accepted Home post components/tokens. Canonical /opportunities/[id] details remain separate, with no permanent detail panel, nested scrolling or duplicate item presentation. Preserve title search, URL/history/auth context, available company attribution, summary expansion, deadline/availability limits, Details/Company/valid Original Source and reporting. Reserved example.invalid addresses are disclosed examples, not working applications. Job Resources, Home layout, backend contracts/visibility/source validation, schema, demo data and unrelated screens remain unchanged. No translation expansion, uploads, dependencies, automated browsers, G1 or deployment. Standing repository authorization applies; [refinement record](docs/vertical-slices/opportunity-feed-refinement.md) owns evidence and manual limits.

**Universal Public Content Translation authorization (PO, 2026-12-07):** Opportunity Feed Refinement independently reviewed PASS at `d4adc94`, with non-blocking/manual notes retained. Explicitly supersedes prior experience-only limits: on-demand public experience body; opportunity title/summary/requirements; question title/body; reply/tip body; company summary/industry; curated resource title/description in all public locations. Extend existing ID-only Google Basic v2/cache/quota architecture with reviewed additive migration, allowlisted type/fields and source fingerprints/visibility rechecks. Preserve originals/metadata, publication/parents/privacy, durable limits, existing caches/quota/fixtures/demo data, layouts and authentication. Default to interface language, retain EN/MY/TH selection and explicit requests, detect unknown source without persisted guesses, retain failure/original toggle. Home reserved example sources remain non-actionable. Standing commit/push applies; no dependencies, new provider, uploads, browser automation, unrelated redesign, G1 or deployment. [Task evidence](docs/vertical-slices/universal-public-translation.md) owns verification and remaining manual acceptance.

## E. Decision log and approval

| Decision | Approved choice | Status |
|---|---|---|
| PD-01 | Three primary modules (Discovery, Company Knowledge, Support), Preparation secondary, AI translation shared. | APPROVED |
| PD-02 | Discovery A+B: curated directory and community listings; C automated aggregation deferred. | APPROVED |
| PD-03 | Company A+B: admin profiles and student suggestions; C company self-management deferred. | APPROVED |
| PD-04 | Support A+B+D: discussion, guidelines, contacts; C private journal deferred. | APPROVED |
| PD-05 | Preparation A+B+C: curated learning, senior tips, readiness checklist; D full LMS excluded. | APPROVED |
| PD-06 | UI localization + C on-demand translation with caching; original retained. | APPROVED |
| PD-07 | Student/alumni and admin roles, authenticated identified/anonymous contributions, hybrid moderation, public reading. | APPROVED |
| PD-08 | Hackathon MVP and P0→P1→P2 priority order, subject to safe-demo/public-release constraints. | APPROVED |
| TS-01 | Next.js App Router. | APPROVED |
| TS-02 | Supabase PostgreSQL + SDK + Auth (Option A). | APPROVED |
| TS-03 | Tailwind CSS v4, shadcn/ui, next-intl, Lucide React, Zod, React Hook Form. | APPROVED |
| TS-04 | Google Cloud Translation Basic v2 / NMT (Option A). | APPROVED |
| TS-05 | Node.js 24 LTS, npm, ESLint, Prettier, Vitest, Supabase CLI, GitHub Actions, Vercel; HTTP/database/manual verification. | APPROVED |
| TS-06 | Compatibility policy and stack V1.0; exact version freeze after scaffold checks. | APPROVED |

Approval source: explicit PO responses on 2026-12-02 and 2026-12-03 for product/stack, and the 2026-12-05 VS-02 authorization for TD-01–TD-07 in practice scope. Minimum pre-approval for experiences is retained. Only VS-02 implementation is currently authorized; later slices require separate authorization.

**Next action:** VS-02 company read slice under its task record and explicit PO authorization. Retain accepted VS-01; do not begin VS-03. Translation-provider feasibility is deferred to VS-04. Consult task records for actual implementation and verification evidence.
