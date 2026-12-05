# AGENTS.md — Student Internship Platform (RRAD)

Status: draft rules for plan review; not implementation authorization.

1. Read PROJECT.md (approved PD/TS decisions; proposed TD until PO approves) and BUILD.md (task/evidence state), then inspect actual Git branch, HEAD, dirty state and relevant code. Latest explicit PO decision overrides docs; update owning doc. Code and executed checks are evidence. Do not invent decisions, test runs, sources or deployment.
2. Do not scaffold or implement without explicit authorization. Work only on assigned bounded task and acceptance cases. Plan → implement → verify → checkpoint. Small focused changes, one owner per task; coordinate shared schema/proxy edits; no unrelated refactors or scope expansion. No pushes/PR/submissions without authorization.
3. Approved stack: Next.js 16 App Router, React 19, Supabase Auth/Postgres/SDK, SQL migrations, Tailwind v4/shadcn/ui, next-intl, Zod/RHF, Google Cloud Translation Basic v2, Node 24/npm, Vitest. Freeze exact versions after actual scaffold checks. Do not add ORM, Redis, separate backend, general AI features or browser automation without approval.
4. Treat identity and privacy as hard gates. If TD approved, application data flows through server services; deny direct anon/auth app-table grants and enable RLS. Secret key bypasses RLS; verify session/role/ownership/status server-side and use explicit safe DTOs. No author ID/private metadata in anonymous public payloads; pending/rejected/hidden experiences never public. Minimum admin approval before publish. No raw content/secrets/credentials in logs, commits, client bundles or external provider metadata. Synthetic data only until real release gate approved.
5. Translate only authorized public source by ID; no arbitrary text proxy. Keep original, label machine translation, version-key cache, enforce persistent quota, fail honestly; recheck visibility/version on return. No fake provider success. Keep locale/session integration correct and private responses uncached. Validate input and render untrusted text safely.
6. Preserve scope: P0 discover/read, safe contribution, real translation/cache; P1/P2 only after P0 review/time check. Do not weaken moderation, authorization, privacy or acceptance tests to meet time. Public release requires reporting/removal and stronger operational safeguards. No promise of internship eligibility, official academic advice or legal conclusions.
7. Stop after two failed attempts or 15 minutes without meaningful progress; record blocker and propose workaround/cut for human approval. Use lightweight HTTP/database and manual UI tests; independent review first pass read-only. Record commands/outcomes, real vs mock, PASS/FAIL/PARTIAL/NOT_RUN, known-good commit and limitations in BUILD.md. No self-certification of high-risk changes.
8. Read `docs/vertical-slices/index.md` (task registry) and the active task record under `docs/vertical-slices/` before implementation. Work on only one authorized vertical slice. The active task record is the primary implementation evidence for that slice. Stop on blockers and request independent review. Never retry a failed command without explicit PO authorization. Avoid unrelated troubleshooting, dependency upgrades, and configuration changes. Never mark a task complete without PO acceptance. A failed optional check must be reported with a proposed disposition rather than triggering uncontrolled troubleshooting.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
