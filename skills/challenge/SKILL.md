---
name: cerebri-challenge
description: "Independently challenge correctness, security, architecture and unnecessary complexity."
---
# Challenge

**Activate:** Activate for independent review of substantive changes, consequential decisions or explicit reviews.

## Method

1. Read requirements, actual candidate diff, relevant callers and observed checks. Establish artifact identity and scope.
2. Seek a simpler formulation: removable layers, repeated policy, wrong ownership, leaked knowledge, optionality, state/branch growth and unjustified dependencies. Distinguish valuable deep modules from pass-through wrappers.
3. Challenge correctness, failures, trust boundaries and evidence; Deep risk warrants structural and correctness/security lenses.
4. Provide severity, location, requirement/principle, concrete consequence, evidence, uncertainty and smallest scoped remedy. Existing unrelated debt advisory; preferences not blockers.
5. Return APPROVED, CHANGES_REQUIRED or BLOCKED for inspected artifact only. Missing mandatory evidence blocks approval; later relevant changes invalidate it. Critic does not edit, execute shell or authorize release.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- challenge/structural-simplification — Find concrete opportunities to eliminate complexity and improve ownership.
- challenge/correctness-risk — Independent contract, security, state and evidence challenge.

**Exit:** Independent actionable verdict and remaining uncertainty. No unrelated rewrite.
