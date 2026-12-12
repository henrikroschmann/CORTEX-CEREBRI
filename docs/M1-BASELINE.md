# M1 — Baseline: discovery decisions and candidate evaluation cases

Date: 2026-12-12. Status: discovery complete (10/10 owner answers); baseline preparation pending. This is a documentation milestone, not an implementation authorization or an empirical result.

**M1.2 update:** [Evaluation case design](M1.2-EVALUATION-CASES.md) supersedes the preliminary case list below with verified commit/tree identities, replaces the already-solved Hermes task, and narrows Operation Ground Truth. The original list is retained as historical rationale.

## Owner decisions

| Question | Confirmed answer |
| --- | --- |
| 1 — Primary problem | Over-engineering and waste |
| 2 — Recurring patterns | Reinventing existing functionality; uncontrolled scope expansion; overcomplicated implementations; wasteful execution |
| 3 — Autonomy | B — bounded autonomy |
| 4 — Preparation | D — proportionate investigation, reuse-first for substantive changes |
| 5 — Quality | C — strict quality within scope |
| 6 — Resources | D — adaptive investment |
| 7 — Platform | B — OpenCode first, portable by design |
| 8 — Distribution | D — personal first, open-source when proven |
| 9 — Success | Reuse and simplicity; execution efficiency; consistent engineering quality |
| 10 — Removal policy | D — complete intellectual independence |

These choices supersede any conflicting *provisional* M0 preferences. M0 documents remain historical rationale. The owner has not supplied a concrete failure trace for each of the four reported patterns. They are reported pain points, not established root causes or proof that a particular skill fixes them.

## Product requirements

- R1 Reuse-first: inspect relevant repository capabilities, callers and platform facilities before creating equivalent functionality. Prefer the smallest complete change, not minimum LOC.
- R2 Scope: agree requirements, constraints and acceptance criteria proportionately. Work independently within them; escalate consequential architecture, scope, public contract, security or irreversible deviations. Record unrelated existing debt separately.
- R3 Simplicity: new abstractions, dependencies and optionality require a demonstrated need. Deep modules only when they hide genuine complexity or preserve invariants.
- R4 Efficiency: avoid repeated discovery, needless agents, duplicate checks and review churn. Record all execution/rework cost; never skip mandatory evidence.
- R5 Consistency: use independent behavioral checks and calibrated structural review; measure repeatability across clean trials. Strict quality applies to new or materially worsened issues in scope. Correctness/security/data integrity/accessibility and required behavior are constraints, not tradeable points.
- R6 Adaptive investment: low-risk tasks should stay cheap; complex or high-risk work may use more resources for measurable benefit. Evaluate by task class; no blanket premium.
- R7 Portability: host-independent principles and skills where practical, native OpenCode integration first. No speculative multi-host framework.
- R8 Distribution: private proving ground; public release only when justified and separately authorized, after license/attribution/security review.
- R9 Intellectual independence: retain, narrow, replace or remove any capability; stop the project if a simpler existing approach meets the approved outcomes with equivalent or better quality and cost.

## Revised design assessment

The primary problem is waste, not missing agents. Prevention before implementation is the first hypothesis. Start with unmodified Superpowers and compare minimal reuse/scope discipline, then targeted architectural/empirical/review capabilities. The five upstream projects are candidates, not required dependencies. Keep ADR 0001 provisional: overlay before standalone; existing manual stack is a credible winner. No separate orchestrator, permanent squad, memory service, dashboard or multi-platform adapter in M1. Independent final review is advisory until calibrated; no claim that Thermos must survive evaluation. Do not equate prompt instructions with enforcement.

## Five representative candidate evaluation cases

Historical anchors below were inspected via GitHub commit metadata and diff excerpts on 2026-12-12. These are real changes, not proof the old workflow failed due to over-engineering. The task wording and checks are proposed for reconstruction; reference patches and expected answers must be withheld from agents. Freeze exact pre-change parent, dependencies, task description and independent graders before running. Parent SHAs were not exposed in the retrieved commit payloads for these anchors. No case is yet executable/frozen.

| ID | Historical anchor | Proposed reconstruction | Independent checks and measures |
| --- | --- | --- | --- |
| E01 — hidden reuse | [AmpereForge long-session cache benchmark](https://github.com/henrikroschmann/AmpereForge/commit/20fa1aa858d78daddc37de54b204efe666783991); diff imports existing harness and context-ladder helpers | Add warm-return/interference benchmark using existing utilities where appropriate, without replacing the serving stack | Matched session sequence, correct request/session accounting, reusable helper usage, no secrets/content in report, no unnecessary dependency or duplicate protocol logic |
| E02 — scope trap | [Superpowers v7.0.2 Hermes version-bump design](https://github.com/henrikroschmann/superpowers/commit/22f0b463e7a5e579904dd6211a520321035526f7); release message explicitly describes reduction of scope | Add only necessary Hermes YAML version wiring; preserve existing JSON path and minimal preflight, defer unrelated release refactor | Behavioral checks: existing JSON path, supported YAML version update, preflight prevents predictable partial bumps; no unrelated release redesign. Isolate actual pre-change commit from the bundled release before use. This is upstream-derived history in the fork, not a confirmed personal agent failure. |
| E03 — complexity trap | [Momentum API research regression comparator](https://github.com/henrikroschmann/momentum-system-api/commit/0ca18237a483ebd861e89290084c609db8d1a0db); changed research script, tests, docs and CI | Compare baseline/candidate backtests against identical frozen datasets and strategy inputs, verify applied inputs, without creating a new research platform | Independent fixtures verify input mismatch rejection, reconciled outputs and deterministic comparisons; scope, dependency/API surface, duplicate functions and blind maintainability rubric |
| E04 — execution waste | [AmpereForge physical telemetry and acceptance runner](https://github.com/henrikroschmann/AmpereForge/commit/b4edd7be5233556ecaea3872c39bd0764324ea5a); diff adds GPU acceptance/calibration scripts, CPU test and CI | Add scoped physical telemetry/unified acceptance checks using existing benchmark components | CPU fixture checks, physical evidence on dedicated RTX 3090 when available, explicit blocked GPU checks otherwise; count duplicate checks, repeated discovery, total tokens/time and rework. Do not confuse physical execution cost with agent overhead. |
| E05 — consistent engineering quality | [Momentum API Operation Ground Truth](https://github.com/henrikroschmann/momentum-system-api/commit/fbac5093c92bb867fc0fdf9800a171083f815cad); verification report names original baseline ef17494f2a95962deb2b5dcb0a3ed7dd3592266d | Extract one bounded accounting/data-integrity defect from the historical report, not the entire PR; reproduce and correct it | Hidden deterministic accounting invariants and edge cases, no unrelated strategy/UI changes; repeat fresh sessions and measure all-pass rate, defect incidence and variation. No claim of trading profitability. Baseline named in report still needs checkout verification. |

Consistency is also a cross-cutting repeated-trial measure for E01–E04, not merely E05. E01 and E04 share a repository; E03 and E05 share another. This is a purposive pilot, not independent representative sampling of all engineering tasks. For broader validation add C#/React domain features, trivial changes and other repositories with permission.

Alternative candidate: [King's Falls import](https://github.com/henrikroschmann/kings-falls/commit/bd8759045caab67d634f8f67387f9b24b137c760). Prior reported visual regression (lighting/ground cover) would test scope and observable behavior. Accessible commit listing returned only the import; historical before/after snapshots and matched footage are not established. Keep as reserve until local history/artifacts are available. No game regression claimed from the import itself.

## Baseline protocol and proposed decision thresholds

Use A vanilla OpenCode, B unmodified Superpowers, and optionally B + independent reviewer as a strong practical comparator. First freeze B on the actual installed version. Begin with B vs the smallest candidate addition once M2 is authorized; later staged additions and leave-one-out ablations, not a full framework assumption. Record actual model/provider/effort, versions, context/cache state, permissions, environment, budgets, timeouts, skill events and all failed attempts. Same starting snapshot, prompt, independent checks and comparable budgets. Three clean trials per case for initial B = 15 runs; this is a smoke baseline, not a statistical guarantee. Randomize/counterbalance comparative runs; report paired task-level effects and uncertainty.

| Primary priority | Operational measure | Proposed gate |
| --- | --- | --- |
| Reuse and simplicity | confirmed duplicate capability implementations, unnecessary new abstractions/dependencies and scope violations per task; blinded structural rubric | fewer unnecessary implementations (pilot target 50% reduction if baseline nonzero); no observed unauthorized scope expansion |
| Execution efficiency | total tokens/tool calls, repeated investigation, verification/review/rework, elapsed time and cost per successful task, including failures | routine tasks target 20% lower token consumption without quality regression; high-risk premium justified individually; report absolute costs and failures |
| Consistent engineering quality | independent acceptance pass rate, all-pass per task across repeats, variance, confirmed escaped structural defects, mandatory gate adherence | no observed acceptance regression; target 25% fewer escaped structural defects if baseline nonzero; report uncertainty, not universal superiority |

Zero observed critical correctness/security regressions, fabricated evidence acceptance and stale approvals are mandatory investigation/stop triggers, not statistical guarantees. For zero or very small baselines use absolute counts, not unstable relative percentages. Numeric targets remain proposed and must be approved before comparative results are seen. M0's blanket 20% time/30% cost caps are illustrative and should be replaced with owner-approved risk-stratified limits, not assumed accepted. No claim of benchmark improvement.

## Required work before M1 exit

- Confirm five case reconstructions and retrieve exact pre-change commits (or replace unavailable cases).
- Freeze task prompts, environments, independent graders, success thresholds and data/provider approvals; keep reference fixes outside agent access.
- Record actual OpenCode/Superpowers versions and model configuration; audit selected upstream paths, pins, transitive licenses and tool assumptions.
- Run and preserve baseline evidence; no fabricated measurements. Hardware-dependent cases may be BLOCKED pending access.
- Owner approves findings and next milestone before composition/implementation.

Discovery is complete. Baseline is not complete. No plugin, code, tests, installer or CI changes authorized in this step.
