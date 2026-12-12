# Reuse-first investigation

## Choose in order
First ask whether the outcome needs new code at all. Could existing configuration, a command or deletion solve the actual problem? Search by domain behavior and contract rather than a guessed class name. Then evaluate existing project capabilities, platform facilities, already installed dependencies, a direct readable solution, and finally a new abstraction or dependency. At every step require semantic compatibility and complete acceptance, including error behavior. A familiar name is not proof of reuse.

Inspect the implementation and actual callers before choosing. For a defect, trace shared ownership instead of patching each symptom. Map affected entry points, public types, consumers, persistence, config, exports, tests, fixtures, migrations and external contracts where relevant. Check trust boundaries, data exposure/loss, ordering, concurrency, error propagation and accessibility. Necessary adjacent changes belong in scope; unrelated debt does not.

Record candidate path/symbol, contract, real usages, what fits and what doesn't. Stop when you have sufficient evidence; don't inventory the entire repository. New dependencies need concrete justification including maintenance, license, security and compatibility.

Example: a service already has a parser that validates an identifier according to its domain rules. Reuse it rather than add a factory and wrapper. But a parser for a superficially similar identifier from a different domain may reject valid inputs; compare contracts before consolidating.

Minimize lifetime complexity, not LOC. A small change that duplicates a business invariant is more expensive than a slightly larger correction at the canonical owner. Never cut required validation, security, accessibility, data integrity or failure handling.

Output: reuse candidate and decision, actual owner and callers, impacted contracts, required checks, scoped change, unrelated findings.
