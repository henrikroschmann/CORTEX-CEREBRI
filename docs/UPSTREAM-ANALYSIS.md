# Upstream analysis

Research date: 2026-12-12. Preliminary source inventory, not completed transitive dependency/license audit. Moving branch references are not dependency locks. M1 must record immutable revisions, file hashes, full dependency closure, tool assumptions, redistribution rights and installed OpenCode compatibility.

| Source | Candidate adoption | Exclude/defer initially | Risk |
| --- | --- | --- | --- |
| [Superpowers](https://github.com/obra/superpowers) | writing-plans, TDD, systematic-debugging, worktrees, executing-plans, subagent-driven-development, task review, verification-before-completion | duplicate final review, competing bootstrap in standalone mode | Native OpenCode install documented; inline execution vs per-task subagents differ in cost. Inspect references; retain bootstrap in overlay unless tested replacement. |
| [Matt Pocock](https://github.com/mattpocock/skills) | grill-with-docs, domain-modeling, codebase-design, prototype, improve-codebase-architecture, to-spec, retro | duplicate TDD, implement/implement-spec, separate code-review workflow | Shared glossary/ADR conventions, setup and references; verify issue tracker assumptions and preserve dependencies. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | simplicity ladder, impact analysis, debt annotations, skipped-check disclosure | task-to-PR, duplicate review/audit, band/board, duplicate hooks | Core skill preserves safety; native plugin injects every turn; adapt core rather than independently inject. |
| [Pstack](https://github.com/cursor/plugins/tree/main/pstack) | prove-it-works, hillclimb, performance/refactoring playbooks, competing-design exploration when useful | poteto-mode orchestration, default model roles, autonomous shipping | Cursor assumptions need porting; inspect verification and model-routing contracts. |
| [Thermos](https://github.com/cursor/plugins/tree/main/thermos) | independent thermo-nuclear code-quality review; correctness/security review for high risk | autonomous merge or competing review orchestration | Current inventory lists both disciplines; verify paths, explicit invocation and read-only adapter. |
| [ECC](https://github.com/affaan-m/ECC) | future targeted security, verification, eval or learning capabilities | wholesale install, hooks, memory and duplicate TDD | README describes beta OpenCode support with capability differences. No initial dependency. |
| [ptask](https://github.com/glipari/ptask) | None | All | pthread real-time scheduling library, not Pstack. |

## Direct source references

- [Superpowers README](https://github.com/obra/superpowers/blob/main/README.md), [OpenCode installation](https://github.com/obra/superpowers/blob/main/.opencode/INSTALL.md): lifecycle and supported host integration.
- [Matt Pocock README](https://github.com/mattpocock/skills/blob/main/README.md): design vocabulary, glossary/ADR conventions and dependencies.
- [Ponytail core](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md), [installation](https://github.com/DietrichGebert/ponytail/blob/main/INSTALL.md), [benchmark](https://github.com/DietrichGebert/ponytail/blob/main/benchmarks/results/2026-10-07-agentic.md).
- [Pstack README](https://github.com/cursor/plugins/blob/main/pstack/README.md), [hillclimb](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/hillclimb.md), [manifest](https://github.com/cursor/plugins/blob/main/pstack/plugin.json).
- [Original Thermo-Nuclear quality skill](https://github.com/cursor/plugins/blob/main/cursor-team-kit/skills/thermo-nuclear-code-quality-review/SKILL.md): structural simplification, boundary cleanliness, unjustified file growth and avoidable indirection. Check current Thermos counterpart before locking.
- [OpenCode skills](https://opencode.ai/docs/skills/), [agents](https://opencode.ai/docs/agents/), [config](https://opencode.ai/docs/config/), [instructions](https://opencode.ai/docs/instructions/). Native mechanisms exist; V1/V2 syntax, hooks, compaction, permissions and model identifiers must be smoke-tested against installed release.

## Ponytail benchmark

Upstream reports 39 tasks, five trials per arm, three arms (585 Claude Code sessions), Opus 5.5, 2026-10-07. Reported reductions vs no skill: code 53%, time 41%, output tokens 45%, cost 26%; risky logic with tests 98% vs 68%, tests catching injected bugs 66% vs 46%. Only 18 tasks had hidden executable correctness checks; some completeness assessments were model-judged; six security tasks passed in all arms. Author-reported, not independently reproduced, not a comparison against Superpowers or OpenCode. No transfer claim.

## Guidance and standards

- [Anthropic effective agents](https://www.anthropic.com/research/building-effective-agents) and [OpenAI practical guide](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/): recommendations favor simpler orchestration before complexity.
- [Google Research scaling agent systems](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/): experimental task-dependent effects, not a coding-specific guarantee.
- [Anthropic agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents): repeatable trials and appropriate graders.
- [NIST SSDF SP 800-218 v1.1](https://csrc.nist.gov/pubs/sp/800/218/final): secure-development guidance, including review and executable testing; no compliance claim.
- [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches): required checks, independent reviews and stale approval controls. Availability depends on plan/configuration.
- [SLSA](https://slsa.dev/) and [DORA](https://dora.dev/) future provenance and delivery measurement references; specific mappings require later review.

## Dependency and attribution policy

MIT is indicated upstream for candidate sources; verify actual license for each adopted file/transitive dependency before copying. No third-party skill text bundled in M0. Proposed MIT distribution license subject to owner approval and audit; no license selected here. Pin revision/digest, source path, attribution, license notice, patch rationale and regression tests. Avoid auto-updates. Executable plugins carry supply-chain risks distinct from skills; audit hooks, network, tools and credentials. Use isolated config. Do not blindly install all frameworks.
