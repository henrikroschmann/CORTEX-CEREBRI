# ADR 0002 — Original Cerebri methodology on native OpenCode V2

Date: 2026-12-12. Accepted direction by owner in conversation; alpha implementation authorized. Supersedes provisional ADR 0001 for the candidate product, not the evaluation comparator. The M1.3 exit remains blocked; no benchmark or release authorization follows from this decision.

Own eight original skills, five native roles and one adaptive lifecycle. Upstream projects are research influences, not runtime dependencies. Use OpenCode's existing subagents, permission model, tool and skill registration and session model selection; do not fork the host or construct another runtime. Start with one lead and independent critic for substantive changes; optional specialists only when justified. Model routing is opt-in and separately evaluated.

Historical alpha.1 implementation note (runtime details superseded by [ADR 0003](0003-managed-lifecycle.md)): thin native plugin, original portable skill text. Runtime routes based on declared risk, constrains native subagent permission actions and records bounded volatile tool receipts. No trusted artifact hashing, test exit-code attestation, enforced review completion, remediation counter, durable task state or OS sandbox in this alpha. Explicit instructions request those practices but do not enforce them. Do not conflate configured permissions with filesystem/process isolation. Preserve M1 evaluator files outside agent-visible workspaces. No package publication or upstream text copying; license and attribution audit still pending.

Decision is reversible: if native configuration, Superpowers or a smaller stack performs equivalently, remove the extra implementation. Compare only after qualified frozen baseline. Owner acceptance and real host smoke precede promotion.
