# Simplicity during implementation

Use investigate/reuse-impact before adding capabilities. Ask whether each new type, helper, configuration flag, generic option or dependency earns its existence. Keep native data shapes and project conventions unless a domain invariant or real boundary requires translation. Prefer deletion and direct readable code. A deeper module is justified if it prevents callers from sharing dangerous knowledge. Do not optimize LOC at the cost of clarity, duplication or correctness.

Check all affected callers, imports, config, fixtures and tests. Preserve validation at trust boundaries, transactional behavior, error propagation, accessibility and existing contracts. Reuse logging, retries, cancellation and authorization mechanisms. Avoid future flexibility nobody asked for; a compatibility option needs actual requirements, verification of both modes and a removal condition when applicable.

For refactoring, characterize current behavior, identify the reason (duplication, misplaced invariant, test friction), then take small behavior-preserving steps. Inspect diff and test public behavior after each. Separate behavior fixes from opportunistic restructuring where possible. If two concepts evolve independently, don't merge them simply because the code looks similar. An acceptable shortcut records its limit and revisit trigger; don't disguise security/correctness gaps as debt.

Example: a view needs existing formatting behavior. Reuse the canonical formatter. A new wrapper adding no policy is unnecessary. If different consumers have independently implemented one mandatory rounding rule, move it to the correct existing owner after confirming semantics.

Before handoff read the actual diff; account for every changed responsibility, remove stray scaffolding/debugging, verify affected paths and avoid staging or reverting unrelated work. Report what was deliberately not built and why. Code inspection alone is not completion evidence.
