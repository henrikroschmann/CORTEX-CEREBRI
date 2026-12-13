---
name: cerebri-verify
description: "Prove behavior with fresh evidence, controlled benchmarks and regression checks."
---
# Verify

**Activate:** Activate before substantive completion claims and for empirical/performance decisions.

## Method

1. Map each claim to observable behavior and a check that can fail. Run it; inspect exit status, output, failure count and coverage. Tool completion/compilation/agent assertion is not enough.
2. Distinguish integration/physical evidence from mocks and static checks. Label required unavailable evidence.
3. For performance reproduce workload, qualify sensitivity, freeze baseline/regression gate, change one factor, measure matched repeats and retain only supported wins.
4. Record claim, artifact, environment, command, actual result and limitations. Relevant edits invalidate affected checks/review; rerun them. Receipts are advisory.
5. Return PASS/FAIL/BLOCKED/NOT RUN for specific checks; never upgrade missing evidence or imply human approval.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- verify/behavior-evidence — Claim-to-check mapping, real behavior, freshness and false positives.
- verify/controlled-performance — Benchmark design, measurement validity, repeated trials and keep/revert.

**Exit:** Reproducible evidence, known blockers and precisely scoped claims.
