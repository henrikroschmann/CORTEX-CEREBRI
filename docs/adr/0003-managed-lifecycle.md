# ADR 0003 — Managed native lifecycle

> Superseded for the next candidate by [ADR 0005](0005-engineering-intelligence-not-runtime.md), 2026-12-14. Retained as historical record of the alpha design; not a target requirement.

Accepted implementation direction in owner conversation, experimental alpha.3. Native OpenCode sessions remain the runtime; a deterministic state machine owns discovery/plan/implementation/validation/review/completion transitions and bounded remediation. Persist via native plugin storage; observe structured shell results and fingerprint current candidate. Single writer until host and worktree isolation qualified. Reviewer gate independent of author identity, not human approval. Owner approval token scoped to immutable plan version; after restart explicit replan. Avoid external scheduler, database and agent expansion.

Alternatives: prompt-only workflow (too easy to skip phases); external workflow orchestration (duplicates host runtime); native state machine (selected, reversible, experimental hook dependency). No proof that the added lifecycle improves engineering quality or cost. Reject if a simpler configuration achieves equivalent outcomes. M1.3 baseline blockers and runtime qualification remain. See [Operation Lifecycle](../LIFECYCLE.md) for exact limitations and evidence.
