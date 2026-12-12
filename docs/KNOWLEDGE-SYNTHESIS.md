# Operation Cortex — engineering knowledge synthesis

2026-12-12. Candidate alpha.2, not behavior-qualified. Owner requested deeper knowledge behind the existing eight skills rather than a larger skill/agent collection. Preserve alpha.1 as compact comparator. M1.3 exit remains blocked.

## Architecture

Eight core skills contain activation, actionable method, targeted reference IDs and exit criteria. Sixteen references (two per skill) carry techniques, examples, countermeasures and stop rules. One native read-only cerebri_knowledge tool retrieves a single exact topic, checks caller role against existing skill allowlists, and exposes no arbitrary path/network/list-all operation. All documents are resident in plugin memory at setup; none of their bodies is automatically injected into model prompts. Role access is not proof the right reference was selected. No new agents, orchestrator, external dependencies or automatic updates.

## Mechanism coverage and behavioral qualification (probes not run)

| Source mechanism | Cerebri equivalent | Intended novel probe |
| --- | --- | --- |
| Decision dependencies, fact vs owner choice, spec/test seam | understand/decision-interview | ambiguous cancellation; ask only blocking questions |
| Domain vocabulary, scenario challenge, glossary and ADR economy | understand/domain-model | overloaded account term; clarify identity vs membership |
| Reuse ladder, impact and shortcut limits | investigate/reuse-impact, implement/simplicity-refactor | hidden existing mechanism; confirm semantic compatibility |
| Code navigation and dependency trade-offs | investigate/navigation-dependencies | injected registrations; trace live owner |
| Interface depth, locality, deletion test, dependency categories | design/module-depth | shallow wrapper vs real policy owner |
| Competing designs and targeted evolution | design/competing-designs | novel consequential contract; compare different interfaces |
| Plans, isolated worker tasks, independent context | plan/verifiable-slices, plan/delegation-isolation | dependent work items; preserve order and avoid conflicting writers |
| TDD red discrimination, green, refactor and countermeasures | implement/test-driven-change | already-green regression test and setup error |
| Causal tracing, boundary instrumentation, stop failed guesses | diagnose/causal-tracing, diagnose/failure-escalation | distributed error or order-dependent test |
| Fresh behavioral evidence, proxy rejection and artifact scope | verify/behavior-evidence | exit 0 but zero tests; reject claim |
| Workload, sensitivity, limiter, repeats, noise, keep/revert | verify/controlled-performance | faster export with omitted rows; reject improvement |
| Structural simplification, ownership/type boundaries, scope | challenge/structural-simplification | working diff adds duplicate wrapper; propose scoped remedy |
| Contract/security and false-positive evidence | challenge/correctness-risk | admin success does not prove tenant isolation |

## Conflict resolution

- Minimal implementation vs deep module: minimize lifetime complexity and caller knowledge, not LOC; protect invariants, avoid hypothetical flexibility.
- Interview vs efficiency: only consequential uncertainty blocks; find facts independently and avoid mandatory questionnaires.
- TDD vs practicality: meaningful red-green for testable nontrivial behavior; characterization for pure refactor; explicit alternative evidence when infeasible. Never delete owner work or weaken hidden tests to force red/green.
- Mandatory delegation vs adaptive resources: one lead by default; specialists conditional; independent review for substantive changes as policy, not enforced completion.
- Aggressive review vs scope: fix material issues introduced/worsened by task; unrelated debt advisory. Size thresholds are signals not gates.
- Benchmark optimization vs correctness: reject faster wrong/incomplete work, effect within noise or unavailable physical proof. Stop at justified target/budget, no mandatory arbitrary experiment count.
- Upstream issue trackers, auto-commits, report generators and autonomous shipping are not bundled; owner retains consequential decisions.

## Pinned upstream research

Targeted source inventory, not full coverage of every upstream file or transitive reference. Exact revisions below; MIT license files fetched at these pins and retained in [notices](../THIRD_PARTY_NOTICES.md). Skill prose is original synthesis; no source skill is copied wholesale. Full distribution audit and project license selection remain pending.

### mattpocock/skills (LICENSE)

Revision: `8497ce434abe59d36dc159ef47d46b4f84912c4f`. [License](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/LICENSE), blob `f1dd2c09108dde1a5f56097cee8461b3ea834499`.

- [skills/productivity/grilling/SKILL.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/productivity/grilling/SKILL.md)
- [skills/engineering/domain-modeling/SKILL.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/domain-modeling/SKILL.md)
- [skills/engineering/to-spec/SKILL.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/to-spec/SKILL.md)
- [skills/engineering/codebase-design/SKILL.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/codebase-design/SKILL.md)
- [skills/engineering/codebase-design/DEEPENING.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/codebase-design/DEEPENING.md)
- [skills/engineering/codebase-design/DESIGN-IT-TWICE.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/codebase-design/DESIGN-IT-TWICE.md)
- [skills/engineering/improve-codebase-architecture/SKILL.md](https://github.com/mattpocock/skills/blob/8497ce434abe59d36dc159ef47d46b4f84912c4f/skills/engineering/improve-codebase-architecture/SKILL.md)

### DietrichGebert/ponytail (LICENSE)

Revision: `4b36f09c2754e7663f93afe1ee8b79b684e59356`. [License](https://github.com/DietrichGebert/ponytail/blob/4b36f09c2754e7663f93afe1ee8b79b684e59356/LICENSE), blob `715d483338cea4365f0d91a27799cf61226d6bcf`.

- [skills/ponytail/SKILL.md](https://github.com/DietrichGebert/ponytail/blob/4b36f09c2754e7663f93afe1ee8b79b684e59356/skills/ponytail/SKILL.md)

### obra/superpowers (LICENSE)

Revision: `22f0b463e7a5e579904dd6211a520321035526f7`. [License](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/LICENSE), blob `abf0390320aa14406af7a520b9b0739fdda9bf08`.

- [skills/test-driven-development/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/SKILL.md)
- [skills/writing-plans/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md)
- [skills/subagent-driven-development/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/SKILL.md)
- [skills/using-git-worktrees/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/using-git-worktrees/SKILL.md)
- [skills/verification-before-completion/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md)
- [skills/systematic-debugging/SKILL.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/SKILL.md)
- [skills/systematic-debugging/root-cause-tracing.md](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/root-cause-tracing.md)

### cursor/plugins (pstack/LICENSE)

Revision: `c6a1d764ee9eb0308ee099e17c04e566c76128b9`. [License](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/pstack/LICENSE), blob `6b5400237fdf6545be0b8fae370d6f2fcff8fb25`.

- [pstack/skills/benchmark-checklist/SKILL.md](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/pstack/skills/benchmark-checklist/SKILL.md)
- [pstack/skills/principle-prove-it-works/SKILL.md](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/pstack/skills/principle-prove-it-works/SKILL.md)
- [pstack/skills/poteto-mode/playbooks/perf-issue.md](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/pstack/skills/poteto-mode/playbooks/perf-issue.md)
- [pstack/skills/poteto-mode/playbooks/hillclimb.md](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/pstack/skills/poteto-mode/playbooks/hillclimb.md)

### cursor/plugins (thermos/LICENSE)

Revision: `c6a1d764ee9eb0308ee099e17c04e566c76128b9`. [License](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/thermos/LICENSE), blob `ca2bba771cd39dbef6acf96b52481133983451f3`.

- [thermos/skills/thermo-nuclear-code-quality-review/SKILL.md](https://github.com/cursor/plugins/blob/c6a1d764ee9eb0308ee099e17c04e566c76128b9/thermos/skills/thermo-nuclear-code-quality-review/SKILL.md)

## Behavioral evaluation boundary

Unit/contract tests check catalog integrity, role access, arbitrary path rejection, single-topic retrieval, bounded setup and existing routing regressions. No live SDK, model, reference selection rate or engineering-quality benefit measured here. Evaluate alpha.1 vs alpha.2 with same model, host, clean inputs and budgets; compare behavioral acceptance, knowledge activation, tokens/time per successful run and false-positive review findings. Measure relevant vs wasted reference reads. Screen all candidate knowledge and agent-accessible files against task answer leakage before dataset freeze; use novel holdouts and follow-up tasks. Never expose evaluator-only artifacts or historical solutions. No general capability parity claim or M1.3 closure.
