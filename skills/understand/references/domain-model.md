# Domain reasoning

Read existing glossary, context boundaries and ADRs. Map each ambiguous term to its context, owner, identity, lifecycle and invariants. Use the same language in discussion, contracts, code and tests. Do not merge distinct business concepts because they happen to have similar fields.

Challenge each changed rule with concrete scenarios: who may act, when, how many, what if a request repeats, what is irreversible, and which invalid transitions must fail? Distinguish an invariant (always holds), a policy (may vary), and implementation detail. Inspect existing callers/tests for conflicting definitions; escalate rather than silently redefining the domain.

Example: a user identity, an organization and its membership are different concepts. Removing membership revokes organization authorization but should not erase the user's identity. Represent that relationship at the canonical owner, not necessarily a new service. Probe multiple organizations, revocation and unique membership.

A glossary describes business meaning, not implementation details. Use existing documentation conventions; add settled terms only when useful and authorized. Record an ADR for a consequential, non-obvious trade-off with a real alternative and meaningful reversal cost. Include context, alternatives, decision, consequences and a revisit condition. Mark proposed versus accepted; do not overwrite existing decisions silently.

Output: precise terms and examples, invariant list, conflicts, decision owner and remaining ambiguity. For tasks that do not alter domain language, read the glossary and stop.
