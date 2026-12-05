# VS-04 — Real Content Translation and Persistent Cache

Status: READY_FOR_REVIEW for independent implementation; real-provider AC-05/06 BLOCKED pending Google prerequisites. PO accepted VS-03 and authorized VS-04. Baseline main d7b2e6b5beedc324b7b75c5ea6fd3b1c06b45b45; initially clean. No commit/push authorized.

Plan: implement Basic v2 server adapter, ID-only translation API, persistent version/provider-keyed cache and atomic global quotas; review SQL before applying; add a separate presentation control and focused unit/real DB/HTTP checks. Initial targets en/my/th, source limit 2,000 code points, timeout 8s, fixed conservative caps 300 requests/hour (including hits) and 20,000 uncached source characters/day. Paid provider stays disabled until credential and billing/quota prerequisites are confirmed.

Prerequisite inspection (2026-12-05): no usable GOOGLE_TRANSLATION_API_KEY, Google project identifier or explicit enabled/billing/quota attestation in existing local configuration. No values printed. PO replied they will add variables later and instructed completion of independent work first. No Google service/billing/quota change or paid call authorized/executed. AC-05 and real-provider AC-06 remain blocked until actual provider verification. Mock successes belong only to tests, never production fixtures/cache.

Contract: POST /api/translate {contentType:"experience",contentId:uuid,targetLanguage:"en"|"my"|"th"}; guest allowed with same-origin JSON boundary. Approved experience plus published company required, no arbitrary text or identity metadata. Recheck visibility/version before serving same-language originals, cache hits, and fresh results; store only current visible versions. Return safe DTO/error with private,no-store. UI preserves original, labels machine translation and permits toggling back.


## Implementation and actual evidence — 2026-12-06

Server-only Google Basic v2 adapter uses fixed HTTPS endpoint, header API key, plain text, 8s timeout, bounded/validated response and no retries/logged provider payloads. Pure service orchestration + typed browser adapter remain separate from EN/MY/TH presentation. Public source is loaded by ID without author data; every return path rechecks source visibility/version. The UI also rejects a response version different from its displayed original. Concurrent misses may each call Google, but both reserve durable character budget; unique immutable cache key chooses one stored winner.

Migration `20261206000000_translation_cache.sql` adds RLS-protected translations/usage tables and service-only invoker cache/quota functions. App caps are fixed 300 requests/UTC hour and 20,000 uncached characters/UTC day; failures consume reservations conservatively. No raw content/identity is stored in usage records. Cache save checks approved source, published parent and exact content version atomically. Existing migrations/features were not modified or replayed.

| Executed verification | Actual result |
|---|---|
| Focused source review before SQL; follow-up UI/test review | PASS: independent reviewer found no unresolved material defect; stale-original UI pairing finding corrected and reviewed |
| Supabase db push explicit remote target, --skip-vault --dry-run, then --yes | PASS exit 0 each; only new VS-04 migration applied; established process-scoped DPAPI fallback reused, no login/permission/billing changes |
| `node --experimental-strip-types --test tests/translation-unit.test.mjs` | PASS 11/11 engine/provider tests with explicit fake ports/fetch only; initial Node parameter-property syntax failure corrected without dependency changes |
| Selected `--test-name-pattern="browser adapter"` regression | PASS 1/1 for stale displayed-original version rejection; earlier unchanged service/provider evidence reused |
| Reviewed `supabase db query --remote=hbmtgkpmmcttbdglqyqh --file tests/translation-db.sql --yes` | PASS exit 0: cache immutability/version isolation, pending/hidden/unpublished-parent exclusion, migration history/RLS/restricted function grants and 300/20k cap enforcement. Entire fixture/cache/quota test transaction rolled back; no fake Google cache persisted |
| `node --env-file=.env.local --env-file=.env.vs03.local tests/translation-integration.mjs` | PASS independent path, exit 0/PARTIAL overall: 7 real DB/HTTP groups for input/CSRF, nonpublic/missing denial, same-language originals, honest disabled-provider 503/no character/cache writes, ten concurrent quota increments, anon/auth direct table/RPC denial and EN/MY/TH original/control server output |
| Focused service-role store RPC with nonexistent source | PASS: function executes with real service privileges, returns null and writes no cache row |
| Installed tsc --noEmit; affected ESLint | PASS exit 0; initial unused type import warning removed. Narrow allowImportingTsExtensions enables the native Node tests without installing tooling |

Initial HTTP attempt returned ECONNREFUSED before requests completed; starting the existing app with legitimate network permission resolved it. No paid call, fake live success, unrelated troubleshooting, Vitest work, reinstall or relink. App last observed running at http://127.0.0.1:3000.

## Remaining prerequisite and focused review

PO will configure the restricted `GOOGLE_TRANSLATION_API_KEY` and confirm Basic v2 API, billing authorization and Google-side quotas. Only then set `GOOGLE_TRANSLATION_ENABLED=true` (default remains disabled). Google project ID is not required by the key-based adapter. No paid services were enabled. Prepared `tests/translation-provider.mjs --real-provider [--restart-check]` verifies real EN/MY/TH source translations, genuine durable cache hits, original integrity and optional restart; it is NOT_RUN. AC-05 and real-provider AC-06 remain BLOCKED, not accepted. Mock tests and rollback-only cache mechanics are not provider evidence.

Interactive browser/toggle behavior, bilingual linguistic quality and production proxy/deployment verification remain NOT_RUN. Global limits can be exhausted by one visitor; stronger abuse controls/cache cleanup remain public-release requirements. Original content remains readable when translation fails.

Changed: translation feature modules/API/client control, experience-card integration, guest API proxy delegation, locale dictionaries, reviewed migration, focused tests, env example, narrow TS test flag and brief active-state/task records. No new dependencies, commit/push, G0 or next slice. Return implementation for focused review pending provider prerequisites and PO acceptance.
