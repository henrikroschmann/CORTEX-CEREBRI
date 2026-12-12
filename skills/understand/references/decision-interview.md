# Decision interview and executable specification

## Resolve choices, not trivia
Read project constraints, relevant tests, domain language and accepted ADRs first. Separate discoverable facts from decisions that belong to the owner. If code and the owner's description conflict, show both and ask which behavior is intended. For a clear local fix, state the expectation and proceed; do not conduct a design interview.

Map the decision dependencies: outcome → actors and scope → invariants and error behavior → contracts and migration → verification. Ask only unresolved questions whose prerequisites are settled. Recommend an answer, explain the trade-off and what would change it. Ask one high-impact question at a time unless independent choices are easier together. Do not interrogate hypothetical features.

Specify the problem in user language, concrete success conditions, non-goals, constraints and open decisions. For each acceptance example specify given state, action and observable result, including relevant rejection or boundary cases. Existing tests describe current behavior; they cannot overrule an authorized new requirement. Prefer an existing test seam high enough to observe the real contract.

Example: partial order cancellation needs decisions about quantities already shipped, stock restoration and refunds. If a buyer cancels two units from an order with three reserved and one shipped, define exactly which quantities may change and how repeated requests behave. Do not build a generic state engine or invent refund policy.

For reversible detail, state the assumption and continue. Consequential unknowns block implementation. Output a brief scope/acceptance agreement and remaining decisions; use existing spec conventions. Never publish to an issue tracker or modify files during a read-only task without authorization.
