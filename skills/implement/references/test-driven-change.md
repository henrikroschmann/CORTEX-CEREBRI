# Test-driven behavioral changes

Use for nontrivial testable new behavior and defect corrections. Read existing tests and conventions. Define one observable expectation at the highest useful existing seam. Include meaningful error/boundary cases. Use controlled dependencies where real boundaries are expensive, destructive or nondeterministic; mock interaction alone doesn't prove behavior.

1. RED: run a focused new test against unchanged behavior. Confirm failure is the expected missing behavior or defect, not broken setup or dependencies. If it passes, refine the test or determine whether the capability already exists.
2. GREEN: implement the simplest complete correction, preserving error paths and contracts. Run the exact failing check again, then nearby regression tests. Never weaken assertions, change expected data just to fit code or edit independent graders.
3. REFACTOR: with checks passing, simplify duplication and names within scope. Rerun affected checks. Keep behavior tests independent of implementation layout.

If production code already changed before RED, use a safe separate baseline checkout or isolated reversible control to demonstrate discrimination; never destructively reset owner changes. For pure refactors characterize behavior and check equivalence rather than invent a failing test. If executable checks are infeasible, document an alternate observable check and limits; mandatory evidence still blocked is not PASS.

Example: retry must stop at the specified limit and propagate the final error. Test a real callable that fails then succeeds, and persistent failure. Do not introduce a generic retry framework for this requirement alone.

Counter rationalizations: "too small to test" → check risk and use a focused existing check; "passes now" → prove discrimination if claiming a regression test; "manual success once" → capture exact reproduction and limits; "green suite means requirements complete" → map each requirement to evidence. Output red/green commands, observed outcomes and skipped checks.
