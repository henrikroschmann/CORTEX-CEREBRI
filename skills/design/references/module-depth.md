# Designing deep modules

A module is a coherent unit with behavior and a contract. Its interface is everything consumers must learn: arguments, invariants, errors, ordering, lifecycle, concurrency, configuration and performance obligations. Depth means useful behavior behind a small understandable contract, not implementation length. Locality means a decision or defect can be corrected in one owner; leverage means consumers benefit without repeating the owner's knowledge. A seam is a place behavior can be substituted; an adapter translates a particular implementation to that contract.

Apply the deletion test: imagine removing a layer and connecting consumers to the next owner. If work simply disappears, the layer may be redundant; if authorization, transaction policy or other essential knowledge spreads to callers, the layer earns its place. Check actual usages. Keep small adapters that translate a real boundary; a single adapter is a warning, not a universal ban.

Ask what knowledge escapes. Do callers repeat sequencing, map flags, reconstruct invariants, handle errors independently, or coordinate transactions? Move cohesive decisions into canonical ownership when safe. Prefer few operations with clear inputs/results to a generic configure/execute interface. Keep internal test seams private. Test observable behavior through the highest practical existing seam; retain focused lower-level tests for independently complex algorithms.

Dependency strategy:
- Pure computation or in-memory state: compose directly, usually no new substitution interface.
- Local substitutable infrastructure: use a faithful local implementation when available; internal seams may suffice.
- Owned remote service: explicit cross-process contract, failure model, transport adapter and contract tests where warranted.
- Third-party service: isolate external semantics when necessary; controlled fakes for deterministic failures plus real integration where feasible.

Example: several consumers repeat validate/reserve/save steps. A single order intake operation could own those invariants, instead of forwarding each method through an OrderManager. Do not imply atomicity across external messaging and persistence without a proven strategy.

Output: interface obligations, hidden knowledge, actual callers, dependency strategy, failure behavior, test surface and reason for each new abstraction.
