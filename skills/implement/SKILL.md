---
name: cerebri-implement
description: "Deliver the smallest complete change with behavioral tests and safe refactoring."
---
# Implement

**Activate:** Activate for authorized writable work after necessary investigation.

## Method

1. Inspect affected callers and reuse existing mechanisms. Choose the smallest complete correction.
2. For testable nontrivial behavior, establish a meaningful failing check before the fix; confirm expected failure, implement, rerun it and nearby regressions. For behavior-preserving refactors, characterize baseline first.
3. Keep changes scoped, readable and cohesive. Remove needless code instead of adding speculative wrappers/options. Preserve error handling, trust boundaries, accessibility, data integrity and contracts.
4. Refactor while checks stay green; do not weaken acceptance or edit independent graders. Report blocked checks. Inspect actual diff and required affected paths. Avoid unrelated formatting/dependencies or deleting user work. Hand off to verify and challenge as routed.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- implement/test-driven-change — Discriminating red-green tests, refactoring and countermeasures.
- implement/simplicity-refactor — Complete minimal change, scope, justified abstractions and refactors.

**Exit:** Candidate and actual evidence or explicit blockers. No autonomous release/commit/push.
