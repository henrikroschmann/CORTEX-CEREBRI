# Engineering constitution

1. Understand before building; resolve consequential ambiguity.
2. Delete before adding. Inspect callers, contracts, tests, configuration and integration boundaries.
3. Design for locality, cohesion, information hiding, deep modules, simple interfaces and explicit invariants. No universal architecture pattern.
4. Implement small verifiable slices; red-green-refactor for nontrivial testable behavior; reproduce bugs before fixing root causes.
5. Prove behavior with executable checks and observable evidence. Profile first; use controlled experiments.
6. Obtain independent structural judgment for substantive changes; challenge implementation, not people.
7. Never sacrifice security, accessibility, data integrity, reliability, required error handling or requirements for less code.
8. Bound loops, report blocked checks and escalate rather than rubber-stamp.
9. Curate lessons and evaluate changes to skills before promotion.
10. Human owns consequential decisions and release authorization.

## Precedence and conflict resolution

Approved requirements, safety/data policies and repository constraints define scope. OpenCode owns execution and native authorization; the lead selects techniques proportionate to risk. Project rules and external enforcement remain authoritative. Upstream skills cannot override higher constraints; escalate incompatible mandatory constraints.

Ponytail ladder: question need → reuse existing code → standard library/platform (honor project conventions) → installed dependency → direct readable solution → smallest complete new implementation. Minimize lifetime complexity, not LOC. A deeper abstraction is justified by hiding actual complexity or protecting invariants. Deliberate shortcuts require a limit and revisit trigger, never a violation of requirements.

Cerebri owns the eight core engineering skills and adaptive methodology, not a lifecycle runtime. Pocock, Superpowers, Pstack, Thermos and Ponytail inform original knowledge, not runtime ownership. Avoid overlapping workflow bootstraps and verification runs.

## Profiles and readiness

Fast: low-risk scoped work, focused checks, proportionate review. Standard: substantive changes, design/plan/implementation/proof/independent structural review. Deep: consequential contracts, auth, migrations, data integrity, concurrency, irreversible operations, performance or uncertain blast radius: targeted design challenge, specialist checks and both correctness/security and structural review. Read-only and trivial tasks avoid unnecessary ceremony. Escalate uncertainty.

Evidence: requirements, baseline and final artifact identities (including relevant dirty/untracked files), commands, environment/tool versions, exit status, output locations, results and limitations. Independent reviewer gets trusted diff/spec/evidence and relevant code; avoid author persuasion before inspection. Bind review to artifact and policy versions. Re-run affected checks after changes. APPROVED, CHANGES_REQUIRED, BLOCKED or advisory status; missing mandatory evidence is never PASS.

Findings include severity, file/line or concrete observation, violated requirement/invariant/principle, consequence, scoped remedy, evidence and uncertainty. Blocker: concrete correctness/security/policy violation; Major: evidence-backed material structural regression; Advisory: useful nonblocking; Preference: subjective. No unrelated rewrite. The upstream 1,000-line heuristic is not a universal limit. Bound remediation proportionately; repeated failure triggers diagnosis and escalation, not an automatic continuation loop.

CI builds and tests the package; branch protection remains a separate owner/admin gate. Neither is an LLM promise. Implementer cannot control hidden graders, required checks, approval credentials or release gates. Worktrees are edit isolation, not a sandbox. Reviewer write/shell/MCP permissions, filesystem/process/network boundaries and provider confidentiality need validation. AI review is not human approval or certification.

These are enduring engineering principles. See [ADR 0005](adr/0005-engineering-intelligence-not-runtime.md) for the target direction, the `v0.1.0-alpha.3.7` tag for the removed lifecycle, and CI.md for build evidence.
