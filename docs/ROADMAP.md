# Roadmap and owner gates

Owner approved original native candidate implementation in an experimental branch (ADR 0002). M1 remains blocked; no later milestone is certified complete.

| Milestone | Work | Exit evidence |
| --- | --- | --- |
| M0 Genesis | charter, constitution, upstream analysis, adversarial review, evaluation protocol, provisional ADR | documents committed, links checked, unresolved assumptions explicit; owner approval to proceed |
| M1 Baseline | discovery interview; five real failure cases; freeze tasks/graders/versions/budgets; baseline; dependency/license audit | reproducible baseline, approved evaluation criteria and pinned inventory; owner go/no-go |
| M2 Composition | original cohesive skill contracts and roles; upstream mechanisms as research; independent review | matched smoke runs for feature, bug, refactor; no competing authority; review calibration |
| M3 Native integration | necessary default routing, bootstrap/handoff, permission controls, commands, evidence recording, bounded loops, install/uninstall prototype | automatic behavior, interruption recovery, isolated config and tested reviewer restrictions |
| M4 Validation | comparative trials, ablations, hidden graders, changeability, failure injection, independent review and trusted CI design | results against predeclared thresholds; explicit retained/removed components; owner decides mandatory review and overlay vs derivative |
| M5 Release | audited license/attribution, pinning, versioning, reproducible install/update/rollback/doctor, security/provider policy | reproducible release, no unresolved blockers, owner approves distribution |

## Playbooks (design only)

Fast: low-risk scoped change, reuse-first, focused checks, proportionate review. Standard: substantive change, discovery/design, plan, test-driven implementation, empirical validation, independent structural review. Deep: high risk/uncertainty, competing designs where useful, ADR/owner decisions, specialist checks and both Thermos review axes. Read-only/trivial: no full ceremony.

Feature: discover → design → plan → TDD slices → end-to-end proof → structural review. Bug: reproduce → diagnose root cause → regression test → fix → verify → review. Refactor: baseline → identify seam → incremental restructuring → equivalence checks → review. Performance: target/workload → profile → freeze benchmark → controlled experiments → retain measured wins/revert failures → regressions/review. Critical architecture: model domain → compare alternatives → owner ADR → plan → implement → contracts/security/performance → dual review → owner approval.

One primary engineer and independent reviewer; optional worker/investigator/architect when useful. Model routing later experiment, not hardcoded IDs. Local model may suit exploration/implementation but capacity and quality must be measured; cloud only with approved data/provider. Repository docs, glossary and ADRs are memory baseline. Working/episodic/semantic/procedural categories useful later; no vector store or self-modification initially.

## Open decisions

Primary pain and examples, autonomy, latency/cost, owner gate semantics, installed OpenCode build, approved model/data policy, baseline fixtures and graders, upstream pins/licenses, private vs public distribution, package/trademark availability. M0 author chose provisional overlay and illustrative thresholds, not final owner-approved architecture.

## Stop conditions

M0 was documentation only. Owner authorized alpha implementation as a separate experimental branch while M1 is blocked; do not run comparative trials or promote the alpha until the relevant gates pass. Remove capabilities lacking measured utility or introducing unacceptable risk. Standalone/custom runtime requires specific evidence that native overlay is insufficient. Advanced infrastructure out of scope until separate ADR and owner approval.

Next: qualify the native alpha on the pinned host, close M1.3 baseline blockers, then measure matched trials. No merge or release authorization.
