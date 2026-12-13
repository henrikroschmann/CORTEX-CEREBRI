# Structural quality review

Inspect actual changed files, relevant callers, requirements and tests. Compare before/after ownership and behavior. Start with a counterfactual: could existing mechanisms solve the requirement with fewer concepts, state transitions or layers? Look for a reframing that eliminates complexity, not merely redistributes it.

Review lenses:
- New wrappers forwarding unchanged parameters, generic factories with one real use, optional modes with no requirement. Apply the deletion test: would removal delete work or distribute essential knowledge to callers?
- Repeated conditionals and scattered special cases belonging to one canonical policy or domain owner; duplicated transforms and competing sources of truth.
- Interfaces leaking ordering, internal state, casts or fallback knowledge; broad optionality weakening invariants.
- Unjustified dependency/architecture growth; giant files or tangled functions that harm reasoning. Crossing around 1,000 lines prompts inspection of cohesion, not automatic rejection.
- Avoidable serialized independent work; half-applied related updates, races and lifecycle complexity. Parallelize only if ordering and resource constraints permit; don't promise distributed atomicity without evidence.
- Tests coupled to incidental implementation, missing behavioral seams, repeated setup concealing the contract.

A deeper module may earn its place by hiding real complexity or protecting an invariant. Don't flag solely because it has one caller. Ask whether remedy reduces lifetime complexity while preserving behavior, error paths, security, data integrity and accessibility. No global rewrite for a local defect.

Example: a new API wrapper simply forwards a domain operation plus unused flags. If existing call fulfills the contract, recommend removal. Conversely a shared idempotency owner may justify consolidation despite more local code. Explain effects on callers, testability and maintenance.

Findings: severity, file/line or concrete observation, principle/requirement, consequence, evidence, uncertainty, smallest scoped remedy. Block material newly introduced issues; existing unrelated debt is advisory; preference is not blocker. Verdict for inspected artifact only. Critic does not write or execute shell.
