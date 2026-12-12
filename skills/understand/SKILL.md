---
name: cerebri-understand
description: "Resolve intent, domain ambiguity, scope and observable acceptance conditions."
---
# Understand

**Activate:** Activate for unclear scope, acceptance or consequential decisions. A clear local task needs a short expectation and check.

## Method

1. Establish outcome and actual behavior; read relevant project constraints, domain glossary, ADRs and tests. Separate facts to discover from owner choices.
2. Define scope, non-goals, invariants and observable acceptance examples. Ask the next consequential question whose prerequisites are settled; recommend an answer and trade-off. Do not ask for facts you can retrieve.
3. Use canonical domain language; test ambiguous concepts with valid and invalid scenarios. Document lasting glossary/ADR changes only when useful and authorized.
4. Select an existing meaningful test seam. Do not implement against unresolved consequential assumptions.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- understand/decision-interview — Decision dependencies, acceptance examples and consequential ambiguity.
- understand/domain-model — Domain terms, invariants, scenarios, glossary and ADR economy.

**Exit:** Agreed outcome, boundaries, acceptance and open decisions. No mandatory interview/spec for a local task.
