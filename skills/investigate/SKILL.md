---
name: cerebri-investigate
description: "Trace existing capabilities, reuse opportunities, callers and impact before writing code."
---
# Investigate

**Activate:** Activate before substantive changes, fixes, dependency additions or architecture proposals. Inspect relevant paths even for small edits.

## Method

1. Trace real entry point, owner, callers, tests and impacted contracts. Confirm definitions are actually used.
2. Apply ordered reuse: no new code if sufficient; existing project capability; platform facility; installed dependency; direct readable solution; new abstraction only with concrete justification.
3. Check semantic compatibility, error paths, affected config/exports/fixtures, security, data, accessibility and integration. Necessary adjacent changes are in scope; unrelated debt is not.
4. Record concrete reuse candidate or reason it fails, affected paths and checks. Stop when supported; avoid whole-repo inventories and repeated searches. Escalate public contract, major dependency or scope changes.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- investigate/reuse-impact — Reuse decision ladder and full change impact.
- investigate/navigation-dependencies — Trace unfamiliar systems, hotspots and dependency decisions.

**Exit:** Grounded change boundary and reuse decision. Read-only investigators propose diagnostics rather than run shell.
