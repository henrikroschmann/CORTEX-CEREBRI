# Alternative design and architecture evolution

Use when a contract is consequential, the decision is hard to reverse, actual maintenance friction exists or multiple viable seams are plausible. Skip a formal comparison for a local change following a sound pattern.

Frame the domain problem: actual consumers, invariants, existing seams, dependencies, workload, failure modes, ownership, compatibility and tests. Read relevant ADRs. Generate two genuinely different alternatives and a direct reuse option if viable. For major uncertainty, the lead may request independent designs from eligible specialists with the same constraints but different emphasis (minimal interface, common-case ease, failure isolation). Do not require a fixed number of agents or nested delegation.

For each alternative show a small contract/usage sketch, hidden complexity, caller knowledge, ownership, dependency strategy, failure behavior, migration/rollback, test seam and drawbacks. Compare depth, locality, leverage, operating cost and future change effort. Prefer demonstrated requirements over hypothetical flexibility. Explain why the selected option beats its strongest rival and what evidence would reverse it.

For refactor proposals identify actual recurring friction: coupled changes, duplicated decisions or untestable seams. Apply the deletion test. A deeper module must eliminate repeated knowledge or protect an invariant, not merely rearrange files. Scope a behavior-preserving move and retain tests at stable seams. Retire redundant tests only with equivalent evidence, never remove independent checks.

Example: a delivery pipeline could use a canonical handler plus existing broker retries, a transport adapter with explicit error semantics, or a new coordinator. Compare replay and crash windows. If the broker already supplies reliable delivery and the handler owns idempotency, another coordinator may add failure modes without value.

Output: alternatives and usage examples, evidence, recommendation, unresolved risks and owner decisions. When uncertainty persists, use a small authorized prototype rather than commit a speculative framework.
