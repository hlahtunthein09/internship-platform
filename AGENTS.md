# Student Internship Platform — agent instructions

Build a functional synthetic hackathon prototype incrementally: discovery, company knowledge, safe contributions and public-source translation. PROJECT.md owns the approved product specification; IMPLEMENTATION_PLAN.md owns feature order; docs/vertical-slices/index.md tracks current progress. Read the active feature and relevant code/decisions. Historical BUILD.md and reports are references; preserve research, approved decisions and historical evidence.

## Architecture and conventions

Use the existing Next.js 16 App Router / React 19, Supabase Auth/Postgres/SDK, SQL migrations, Tailwind v4/shadcn/ui, next-intl, Zod/RHF, Google Translation Basic v2, Node 24/npm and Vitest stack. Retain root app/, lib/features/ and cookie-based locales. Reuse installed dependencies, configured credentials, persistent CLI login and linked practice project hbmtgkpmmcttbdglqyqh. Do not reinstall, upgrade, relink or repeat infrastructure checks without a concrete blocker. Available execution tools: Supabase CLI, Node and SDK; no psql, Docker or extra database client needed.

For authorized tasks, automatically reuse the existing CLI authentication fallback if needed: clear a stale process SUPABASE_ACCESS_TOKEN override, then use the existing Windows-encrypted PAT at $HOME/.supabase-hackathon-token if persistent login fails. Recover it in memory with DPAPI, keep it process-scoped and remove it afterward; never print it, relink, generate tokens or change permissions. The short reusable procedure is in supabase/seeds/VS-02-EXECUTION.md. Legitimate sandbox permissions still apply; no renewed PO approval is needed for this established fallback.

## Security and domain invariants

- Synthetic data only. Never expose credentials, private author mappings or private content in logs, commits, client payloads or external metadata.
- App data flows through server services and explicit safe DTOs. Enable RLS and deny direct PUBLIC/anon/authenticated app-table grants. Privileged clients bypass RLS: enforce session, role, ownership and visibility server-side.
- Public companies must be published; public experiences must be approved with a published parent. Anonymous output excludes author IDs/private metadata. Named attribution uses a public snapshot. Render untrusted text as text. No promises of internship eligibility, official academic advice or legal outcomes.
- Translate authorized public source IDs only; preserve and label originals, version persistent cache, enforce durable quota and recheck visibility/version on return. Fail honestly.
- Review migration/seed changes before execution. Never modify applied migrations, invent Auth records, choose arbitrary users, use real user data or blindly retry ambiguous database writes. Use supported Auth admin APIs for dedicated synthetic accounts with trusted designation.

## Simple feature cycle and autonomy

Plan briefly, implement a functional path, review security/database changes, verify relevant behavior and update the existing task record/registry. Work on one active feature. Keep necessary changes proportional; visual refinement is deferred. Reuse unchanged successful evidence, preserve deferred Vitest troubleshooting and distinguish PASS/FAIL/PARTIAL/BLOCKED/NOT_RUN/DEFERRED. HTTP status alone is insufficient; streamed source is not final browser rendering.

Within the active feature and designated practice project, independently implement UI/services/database changes, execute reviewed migrations and synthetic seeds, manage demo accounts/fixtures, start/stop the app, run tests and fix routine errors. Retry safe operations only with a concrete changed condition, at most two recovery attempts; avoid identical failed operations. Stop affected security/access-blocked operations and continue independent work where safe. Respect sandbox restrictions.

Ask PO only for material product decisions, destructive actions, security issues, external billing commitments or access blockers requiring human action. No per-command/test/UUID approvals. VS-01 through VS-03 are accepted for the controlled prototype; VS-04 is authorized and active. No commit, push, submission or deployment without authorization. Public release requires stronger reporting, moderation and operational safeguards.

**Standing repository authorization (PO, 2026-12-07):** This is the PO's personal training project. The agent may merge its existing feature branches into `main`, work directly on `main`, commit and push routine authorized changes without renewed per-command approval. Preserve existing work and security/domain invariants. This does not authorize unrelated product scope, destructive data operations, credential disclosure or deployment/public release. Existing manual acceptance limits remain evidence-dependent.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
