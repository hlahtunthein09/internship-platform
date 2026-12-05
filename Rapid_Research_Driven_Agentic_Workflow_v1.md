# Rapid Research-Driven Agentic Development (RRAD) — v1.0

Reusable workflow template for hackathons, prototypes, university projects, and early MVPs.

**Status:** Proposed methodology; not yet validated in a controlled hackathon trial.  
**Default mode:** 8 usable working hours, including submission. Adapt to actual event rules, team size and deadline.  
**Design basis:** ResuMate research foundation, domain modeling, Stages 1–8 technical design, Stage 9 agentic development; external references at the end.  
**Objective:** Deliver a demonstrably working, differentiated core workflow with traceable decisions and honest evidence—not a production-ready system by default.

## 0. Select a mode

| Mode | Upfront research + scope + design cap | Implementation approach | Evidence gate |
|---|---:|---|---|
| Sprint (2–4 usable hours) | 20–40 min | One thin slice; 1–3 tasks | Manual core flow, one failure case, submission rehearsal |
| Hackathon (8 usable hours) | 100 min | 3–5 bounded tasks; integrate early | Spec-derived core checks, integration smoke, targeted independent review |
| Extended prototype (2–3 days) | 15–25% of available time, adjustable | More vertical slices and user feedback | Targeted integration/negative tests; independent high-risk review |
| MVP / long-lived product | Risk-driven, not the hackathon cap | Full specifications, architecture and staged execution when warranted | Production-level gates appropriate to domain and risk |

These are suggested planning defaults, not empirically optimized ratios. Never compress away safeguards for real sensitive data, financial transactions, medical decisions or other high-impact operations. Sandbox or simulate unsafe/unverified integrations and disclose them, or cut the feature.

## 1. Execution clock — default 8-hour mode

Times are elapsed from the authorized start; use a single shared clock and honor the real submission deadline. The 8 hours are usable time, not necessarily event duration. Reserve breaks separately or reduce scope.

| Elapsed | Time | Phase | Exit artifact / gate |
|---|---:|---|---|
| 00:00–00:15 | 15m | 0 — Rules & scoring | Constraints, deadline, rubric, permitted tools, team roles |
| 00:15–00:45 | 30m | 1 — Focused research | Evidence, alternatives, one problem, one differentiator |
| 00:45–01:05 | 20m | 2 — Product & demo contract | One user journey, explicit cut list, acceptance cases |
| 01:05–01:30 | 25m | 3 — Technical design & risk spike | Stack, data/API boundary, real risky dependency probe or fallback |
| 01:30–01:40 | 10m | 4 — Plan gate | Human approval; 3–5 bounded tasks; owners; no unresolved blockers |
| 01:40–06:00 | 260m | 5 — Build & integrate | First vertical slice by H+3; final must-have integration by H+6 |
| 06:00–06:50 | 50m | 6 — Verify & freeze | Core scenarios, risks, defects, deploy/restart smoke, no new features |
| 06:50–07:40 | 50m | 7 — Demo & submit | Rehearsal, backup, disclosures, required submission links/video |
| 07:40–08:00 | 20m | 8 — Submission buffer | Confirm submission receipt; no speculative changes |

Early integration rule: get a real input → core logic → visible result running by H+3. Start deployment/integration with the first slice, not at the end. At H+4, drop optional features if the core is unstable; H+6 is feature freeze. Use the final buffer for deadline recovery, not new features. Submit earlier if rules/platform require it.

## 2. Artifact layout (small by design)

Create these only after checking event rules about prior work, templates and generated code. The reusable template is not permission to carry prebuilt project code into a competition.

```text
project/
├── AGENTS.md            # concise, provider-neutral operating rules
├── PROJECT.md           # rules + evidence + product + design + decisions
├── BUILD.md             # tasks + acceptance + evidence + demo + handoff
└── README.md            # run steps, limitations, submission (at close)
```

Do not create separate multi-page research documents, ADR sets or ExecPlans for each small task unless risk or event requirements justify it. Keep PROJECT.md and BUILD.md as living records, not duplicated transcripts. Every material claim is sourced, observed, assumed or explicitly decided.

## 3. Phase instructions

### Phase 0 — Rules & scoring (15m)

Read organizer's authoritative rules and rubric. Record track, sponsor/API requirements, start/end, team limits, AI use, pre-existing work, licenses, judging/demo length and submission artifacts. If unclear, ask organizer while proceeding only with clearly permitted work. Do not invent judging weights.

### Phase 1 — Focused research (30m)

- 5m: Identify 1–2 candidate problems, exact target user, context and outcome.
- 10m: Check one primary/official domain source and 1–2 relevant alternatives/competitors; optionally speak with a target user if available and allowed. Use the actual source, not AI-generated citations.
- 10m: Check one official technical/API source and practical constraints (availability, price/quota, permissions, integration complexity); identify the biggest uncertainty. The live technical probe occurs in Phase 3.
- 5m: Synthesize findings, choose one idea, and stop. Label untested user assumptions. No invented interviews, benchmark results or market metrics.

Evidence labels: `VERIFIED_SOURCE` (source read), `OBSERVED` (directly seen/tested), `ASSUMPTION` (unverified), `DECISION` (team-selected direction). Each source has URL/date, one useful finding, and a design consequence. If access fails, say so. Do not wait for more sources when the time cap expires; choose a lower-risk scope.

For two plausible ideas, compare rubric fit, user value, meaningful differentiation, demoability and dependency risk. Use organizer weights when given; otherwise use qualitative High/Medium/Low and choose with explicit rationale. Reject ineligible options and those whose core cannot plausibly run within the remaining build window. Do not mistake subjective scores for evidence.

### Phase 2 — Product & demo contract (20m)

Choose one primary user, one painful task, one demoable transformation and one measurable or observable outcome. Work backwards from the judge/user seeing a real result. Define 1–3 must-have capabilities, at most 2 optional ones, an explicit cut list, and 3–5 behavior-level acceptance cases (including bad input and dependency failure where applicable). Distinguish demo scope from future production scope.

### Phase 3 — Technical design & risk spike (25m)

Pick a familiar, event-permitted stack after the core flow is defined. Use the simplest architecture that meets it. Draw one small request/data flow; identify entities and API boundaries only where necessary. Probe the highest-risk dependency (actual API/auth/request/sample payload, toolchain, deployment, data access, or model response). Use synthetic or authorized non-sensitive input. Record command or observation. If the spike fails, use an allowed alternative, narrow the scope, or clearly label a simulation; do not keep debugging indefinitely. Never present a stub as a live integration.

Default safety: server-side secrets, minimal data collection, input validation, bounded calls/timeouts, honest errors, authorized access, no unnecessary persistence or public personal data. If real multi-user private data is involved, enforce session-derived ownership on the server or remove that capability. Use mocked/synthetic data for risky demo flows. Do not copy ResuMate's stack or production infrastructure by default.

### Phase 4 — Plan gate (10m)

Have the human/team approve the small PROJECT.md and BUILD.md before broad implementation. A second reader/agent, if available, checks for contradictions, infeasible dependencies, unsafe assumptions and missing acceptance cases. If unavailable, human performs a short checklist; record that independent review was NOT_RUN. Fix blockers or cut scope. Do not loop on cosmetic plan feedback. A technical spike is exploratory and not feature completion.

### Phase 5 — Build & integrate (260m)

Use the smallest vertical slices, not full horizontal backend/frontend phases. Implement the end-to-end core first; then improve the next visible behavior. For each task: PLAN → IMPLEMENT → VERIFY → CHECKPOINT. Run targeted checks and commit coherent changes once working. For teams, parallelize only independent tasks with clear interfaces and file ownership; integrate continuously. For a solo builder, one active task at a time. After two failed attempts or 15 minutes stuck without evidence of progress, stop and choose a simpler path or cut scope. Keep changes within task boundaries; no unrelated refactoring.

### Phase 6 — Verify & freeze (50m)

Freeze new features. Run acceptance cases with expected outcomes defined before implementation. Test at least one alternate input, bad input and a dependency failure if relevant. Smoke-test the actual launch/deployment target and core flow from a clean/restarted session. Verify secrets are absent from tracked changes and logs, demo data is safe and failure states are honest. Review the highest-risk change read-only first when an independent reviewer is available; fix blockers. Record actual commands/results, not test counts alone. `PASS`, `FAIL`, `NOT_RUN`, `PARTIAL` are separate states. A pass with a mock is not a real provider integration pass. Known core/security blockers must be fixed, scoped out, or the affected feature must not be presented as working.

### Phase 7 — Demo & submit (50m)

Follow the event's required format; prioritize live technical proof when rubric favors it. Show problem/context, real input, one core action, visible result, differentiator and actual implementation. Mention what is real vs mocked, limitations and what comes next if allowed. Rehearse within the time limit at least once; prepare an allowed recording/screenshots backup and known-good input. Confirm README run commands, deployment/link access and project submission artifacts. Disclose AI assistance, reuse, data provenance and licenses as rules require. Submit and verify receipt before the deadline.

### Phase 8 — Post-event (outside clock)

Capture what worked, feedback, failed assumptions and what to change. For a project that will continue, reassess domain boundaries, auth/privacy, persistence, security, test strategy, migration, operational cost and deployment. Promote validated decisions into proper canonical docs; do not confuse a hackathon prototype with production readiness.

---

# COPY INTO PROJECT.md — Project brief (fill-in template)

## A. Event / constraints
- Project / event / track: [ ]
- Start / submission deadline / usable time / team: [ ]
- Official rules URL / rubric and weights (or unknown): [ ]
- Allowed AI tools / prior work / code licenses / required technology: [ ]
- Submission format / demo time / environment: [ ]
- Safety/data restrictions: [ ]

## B. Research evidence
| ID | Claim / observation | Status | Source URL or test/date | Consequence |
|---|---|---|---|---|
| E01 | [problem evidence] | [VERIFIED_SOURCE/OBSERVED/ASSUMPTION] | [ ] | [ ] |
| E02 | [alternative/competitor] | [ ] | [ ] | [ ] |
| E03 | [technical feasibility] | [ ] | [ ] | [ ] |

- Target user + specific pain: [ ]
- Current alternative/workaround: [ ]
- Candidate ideas and rubric fit: [ ]
- Selected idea / reason / rejected alternatives: [ ]
- Biggest unverified assumption: [ ]
- One-sentence value proposition: [For USER, solves PROBLEM by METHOD, unlike ALTERNATIVE because DIFFERENCE.]

## C. Product and demo contract
- Core story: As [user], I can [action] so that [observable result].
- Golden path: [input] → [action] → [processing] → [visible output].
- Must-have: M1 [ ]; M2 [ ]; M3 [only if essential].
- Optional only after core passes: [ ]
- Explicitly out of scope: [ ]
- Success indicator (observable/testable, no invented impact metric): [ ]
- Demo data: [synthetic/authorized]; simulated parts: [ ]

| AC | Behavior | Given / When / Then (expected outcome) | Priority |
|---|---|---|---|
| AC1 | Core journey | Given [ ], when [ ], then [ ] | MUST |
| AC2 | Alternate real input | Given [ ], when [ ], then [ ] | MUST |
| AC3 | Invalid input | Given [ ], when [ ], then [ ] | MUST |
| AC4 | Provider or relevant failure | Given [ ], when [ ], then [ ] | MUST if applicable |
| AC5 | Critical domain/privacy invariant | Given [ ], when [ ], then [ ] | MUST if applicable |

## D. Technical design
- Stack / why (familiar, feasible, event-compliant): [ ]
- Runtime/deployment and integration target: [ ]
- Data flow: [UI → service → optional data/provider → UI]
- Minimal data model and ownership / retention: [ ]
- API/service contracts (inputs, outputs, errors): [ ]
- Critical invariants (e.g. no invented facts, no cross-user access): [ ]
- Highest-risk dependency and probe / actual result: [ ]
- Fallback (and what is simulated/not verified): [ ]
- Security boundary, secret handling, AI limits if applicable: [ ]
- Deferred architecture / production gaps: [ ]

## E. Decision log and approval
| Decision | Alternatives | Why / evidence | Owner | Status |
|---|---|---|---|---|
| D01 | [ ] | [ ] | [ ] | [PROPOSED/APPROVED/DEFERRED] |

- Human approval: [name/role/time or NOT_APPROVED]
- Plan review: [PASS / CHANGES_REQUIRED / NOT_RUN]; blockers: [ ]
- Changes to must-have scope require explicit human approval and update to acceptance criteria.

---

# COPY INTO BUILD.md — Task board, verification and demo

## A. Current state
- Deadline / time remaining: [ ]
- Current branch / HEAD / dirty state: [ ]
- Current task(s) and owner(s): [ ]
- Last working checkpoint / deploy URL: [ ]
- Blockers / exact next step: [ ]

## B. Task board (replace examples)
| ID | Outcome | AC | Owner | Depends on | Timebox | Status |
|---|---|---|---|---|---:|---|
| T01 | Bootable app + first core vertical slice | AC1 | [ ] | — | 80m | TODO |
| T02 | Real core dependency + alternate input path | AC1, AC2 | [ ] | T01 | 65m | TODO |
| T03 | Failure handling + critical invariant | AC3–5 | [ ] | T01, T02 | 55m | TODO |
| T04 | UX + integrated demo path / deploy | AC1–5 | [ ] | T01–03 | 60m | TODO |

Task timeboxes are sample allocations totaling 260m; replace with project-specific estimates. If the first slice requires the real dependency, include it in T01, not a fake end-to-end result; an explicitly labeled stub may be used only as an intermediate integration step. Integrate by H+3. Status: TODO / IN_PROGRESS / BLOCKED / VERIFIED / CUT. One primary owner per task.

For each task, record: outcome; files/boundaries; AC/failure intent; planned check; actual evidence; checkpoint; next step. Update this at meaningful milestones rather than after every action.

## C. Verification evidence
| AC / check | Expected | Actual / command or observation | Environment / real vs mock | Status |
|---|---|---|---|---|
| AC1 | [ ] | [ ] | [ ] | NOT_RUN |
| AC2 | [ ] | [ ] | [ ] | NOT_RUN |
| AC3 | [ ] | [ ] | [ ] | NOT_RUN |
| AC4 | [ ] | [ ] | [ ] | NOT_RUN |
| AC5 | [ ] | [ ] | [ ] | NOT_RUN |
| Clean launch / deployed smoke | [ ] | [ ] | [ ] | NOT_RUN |
| Targeted review / secrets check | [ ] | [ ] | [ ] | NOT_RUN |

- Review findings and disposition: [ ]
- Unverified functionality / limitations: [ ]
- Known-good commit and tested environment: [ ]
- Feature freeze time: [ ]
- Demo readiness: [READY / LIMITED / NOT_READY]; reason: [ ]

## D. Demo and submission
- Demo duration from rules: [ ]
- Problem and audience (brief): [ ]
- Live input and core action: [ ]
- Result and differentiator: [ ]
- Actual tech/AI contribution: [ ]
- Honest limitations and next step: [ ]
- Backup recording/screenshots (if allowed): [ ]
- README run instructions / repo / deployment / submission URL: [ ]
- AI, prior-work, licenses, data and mock disclosures: [ ]
- Rehearsal result: [ ]
- Submission confirmation and time: [ ]

---

# COPY INTO AGENTS.md — Minimal cross-agent rules

1. PROJECT.md is the approved scope and design; BUILD.md is operational state; Git/code and executed checks are evidence. Latest explicit human decisions override prior docs; update the owning document. Do not treat chat history as canonical.
2. Before work, read these files, inspect branch/HEAD/status and only relevant code. Respect task ownership; do not reset or overwrite another person's work.
3. Do not invent facts, sources, APIs, decisions, test runs or deployment results. Mark assumptions and NOT_RUN evidence. Do not expose secrets or real private data.
4. Implement only assigned bounded tasks. Plan → implement → verify → checkpoint. Prefer minimal code and familiar tools. No unrelated refactoring or speculative infrastructure. Never change acceptance criteria just to make tests pass.
5. Escalate blockers affecting scope, privacy/security, data integrity or deadline. After two failed attempts or 15 minutes without meaningful progress, stop and propose a smaller path. Human approves consequential changes.
6. Use actual integration evidence where possible. Simulated functionality must be disclosed. Independent review first pass is read-only; never self-certify high-risk work. Record what was not verified.
7. Respect elapsed-time gates, feature freeze and event rules. Update BUILD.md with evidence, Git context, blockers and exact next action when handing off. No pushes/submissions without authorization.

---

# Ready-to-use agent prompts

## Prompt 1 — Research + planning (ChatGPT / research agent)

Act as a product researcher and pragmatic software architect. Apply RRAD v1 in [MODE]. Our event brief, rubric, constraints, time budget and initial idea are [INPUT]. Read official event rules and permitted tools. Research only decision-relevant sources; compare no more than two credible ideas and two direct alternatives unless a material uncertainty requires more. Separate verified evidence, observations, assumptions and decisions. Select one demoable user journey, define a must-have/cut list and 3–5 acceptance cases, propose a minimal technical design and one highest-risk probe. Produce concise PROJECT.md and BUILD.md using the templates. Do not implement features or invent evidence. Present only consequential decisions for human approval. Keep to the phase time caps; if evidence is unavailable, flag it and proceed with a lower-risk scope. The human controls the actual clock.

## Prompt 2 — Fast independent plan review

Read PROJECT.md and BUILD.md. Perform a read-only review against official event constraints, rubric, actual time budget, core demo, dependency feasibility, acceptance criteria and safety boundaries. Return PASS or CHANGES_REQUIRED with at most five prioritized material findings and concrete fixes. Distinguish blockers from optional improvements. Do not add new feature scope or edit files. Do not claim to have run probes that you did not execute.

## Prompt 3 — Implementation (Claude Code / Codex / any coding agent)

Read AGENTS.md, PROJECT.md, BUILD.md and relevant repo state. Work only on task [T-ID] with acceptance cases [AC IDs] and timebox [minutes]. Confirm the objective and boundary briefly. Implement the smallest functioning change, run the intended checks, and record actual evidence and limitations in BUILD.md. Do not expand scope, add unnecessary infrastructure or silently weaken requirements. Stop on material blockers or two failed attempts / 15 minutes without progress. Report changed files, checks, Git state and exact next step. Commit only if authorized. Use a lightweight manual/browserless HTTP smoke test where appropriate; do not require browser automation tools.

## Prompt 4 — Independent verification + demo readiness

Read approved PROJECT.md, BUILD.md and relevant code/diff. Review the highest-risk behavior first against the original acceptance contract. Reproduce the core user journey using available real inputs and tools; verify negative cases and the actual launch/deploy path where accessible. Mark PASS, FAIL, PARTIAL or NOT_RUN with concrete evidence. Do not equate mocked tests with real integrations. Return blocking findings, non-blocking limitations and READY / LIMITED / NOT_READY for demo. Do not modify code during first pass. Keep the review within the remaining verification window; do not expand scope.

## Prompt 5 — Demo preparation

Use only verified functionality and stated limitations from PROJECT.md and BUILD.md. Prepare a demo script within the official time limit, a brief explanation of technical contribution, known-good demo data, a backup plan and required submission checklist. Label all simulations and incomplete features. Do not invent performance numbers, users, revenue or production readiness. Prioritize the actual rubric and live core flow. Human submits or explicitly authorizes submission.

---

# Methodology evaluation — run after each event

Record event/rubric, team experience/size, complexity, usable hours, actual research/planning minutes, time to first working slice, must-have AC pass count, rework minutes, demo failures, submission on time, and judge feedback/score if available. Also record material bugs and unverified claims. Compare across similar projects using a shorter or longer planning cap; differences in team, judging and complexity confound comparisons. Adjust the next template based on observed bottlenecks. Do not claim RRAD is superior without comparative evidence.

# References and provenance

- ResuMate documentation map: https://github.com/zeyarpaing/resumate/blob/main/docs/README.md
- Research foundation: https://github.com/zeyarpaing/resumate/blob/main/docs/history/RESUMATE-RESEARCH-FOUNDATION.md
- Stage 9 history: https://github.com/zeyarpaing/resumate/tree/main/docs/history/stage-9
- MLH standard hackathon rules (example; actual event rules prevail): https://github.com/MLH/mlh-policies/blob/main/standard-hackathon-rules.md
- ITKAN AI Hackathon, Nov 21 2026, judging example: https://www.itkan.one/I-Hackathon/judging
- GitHub Spec Kit agentic SDD command reference: https://github.com/github/spec-kit/blob/main/docs/reference/agentic-sdd.md
- DORA, working in small batches: https://dora.dev/capabilities/working-in-small-batches/

RRAD is a proposed adaptation of these principles, not an official method endorsed by any referenced organization. The timeboxes and artifact layout are original recommendations and require practical validation.
