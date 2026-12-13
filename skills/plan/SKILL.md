---
name: cerebri-plan
description: "Plan bounded vertical slices, safe delegation and verifiable increments."
---
# Plan

**Activate:** Activate for multiple dependent changes, significant risk or delegation. A local fix needs one sentence and a check.

## Method

1. Start from accepted requirements, reuse decision and design. Identify smallest observable end-to-end slice.
2. Sequence by dependency and verifiability. State behavior, responsibility/path, check, expected outcome and stop condition. Include failures, migrations and rollback where relevant; avoid speculative tasks.
3. Delegate only when independence or parallel ownership earns coordination cost. Brief narrowly, avoid overlapping writers and wait for actual child results.
4. Revise on evidence; escalate changes to scope/acceptance. Never mark work complete from a self-report.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- plan/verifiable-slices — Vertical increments and explicit verification boundaries.
- plan/delegation-isolation — Bounded handoffs, worktree safety, independent review.

**Exit:** Executable bounded plan or concise direct path. No new scheduler or automatic publishing.
