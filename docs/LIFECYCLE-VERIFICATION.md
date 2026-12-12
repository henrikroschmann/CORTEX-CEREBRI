# Alpha.3 lifecycle verification

Executed generated core, adapter and controller bodies with explicit imports in V8, mock storage/session/tool registry and injected fingerprint/hash. No real OpenCode host. Real Node/Git evidence test executed separately (Node 22.16.0, Git 2.47.3, temporary repository). Verified both source and test blob identities against GitHub: core/evidence.js 1e384bcac73d3cfe987aa3da5e1fe2cd3ab45483, tests/evidence.test.js 1d7718449bacf606effa72a78df7bf189080396f. One real Node test passed; it covers staged, modified, deleted and nonignored untracked content, ignored file exclusion, stable hash, root constraint and symlink rejection. Existing knowledge filesystem tests not rerun here.

- PASS — fast has no specialists
- PASS — standard requires independent critic
- PASS — deep empirical route
- PASS — consequential unclear route
- PASS — read-only plan never permits implementer
- PASS — review requires critic and not writer
- PASS — invalid signals rejected
- PASS — read-only cannot change to writable
- PASS — risk cannot downgrade until new user turn
- PASS — session isolation and bounded receipts
- PASS — critic permissions deny mutation and unknown actions
- PASS — lead requires route and restricts specialist
- PASS — role skill allowlist and unrelated agents untouched
- PASS — explicit denies preserved
- PASS — native registration, models, default opt-in and cleanup
- PASS — adapter lifecycle, command attachments and receipt hook
- PASS — registration rollback on failure
- PASS — invalid model configuration rejected before registration
- PASS — knowledge tool retrieves one allowed topic and rejects other roles
- PASS — knowledge permission and explicit denials
- PASS — cannot write or seal before explicit discovery and planning
- PASS — consequential plan requires matching owner token
- PASS — read-only command intent cannot be relabeled writable
- PASS — risk and approval floor survive recovery
- PASS — writable plan requires explicit distinct check IDs and commands
- PASS — fast flow finishes only with actual matching final check
- PASS — unmatched or background result cannot satisfy a gate
- PASS — candidate mutation invalidates validation and delivery
- PASS — same failed check bounded to two remediation attempts; failure preserved
- PASS — standard requires independent critic and exact child identity
- PASS — review findings force fresh checks and fresh review
- PASS — global budget prevents renamed findings from looping
- PASS — specialist phases and single writer
- PASS — bounded idle continuation, pause, cancellation
- PASS — read-only review reports findings without writable certification
- PASS — two checks require two actual successful results
- PASS — review launch is not accidentally denied during native permission assertion
- PASS — unrelated agent and existing denies remain untouched
- PASS — command does not authorize actions before prompt admission
- PASS — manual continuation opt-out and context restore
- PASS — stale candidate at check start blocks rather than authorizing shell
- PASS — owner clarification pauses and cancellation interrupts without resuming
- PASS — adapter denies premature edits and unplanned validation commands
- PASS — adapter observes structured shell outputs and finishes only at idle
- PASS — adapter restart denies writes until explicit replan; old approval is not reused
- PASS — background work prevents premature idle continuation and missing verdict blocks
- PASS — adapter authenticates critic child and invalidates after review mutation
- PASS — adapter performs feedback then revalidation and independent review

Total: 48/48 V8 core/adapter contract checks, plus 1/1 real Node/Git filesystem test. Core 17/17 rerun after final routing-status addition. Not full npm test; existing knowledge filesystem suite not rerun. No OpenCode binary, installed SDK, actual host hooks, model execution or OS sandbox tested. No baseline trial or release gate closure. See LIFECYCLE.md for native smoke tests. M1.3 remains blocked.
