# Causal debugging

Do not start by editing the failure site. Establish expected/actual behavior, error/stack, version/environment, recent changes and repeatability. If reproduction fails, narrow conditions or gather more data. Trace relevant data and control flow backward: which value violated an invariant, where it was created, what caller supplied it, what earlier state made it possible? Compare a known-working path and identify concrete differences.

For multiple components identify the first boundary at which observed behavior diverges. Use correlation IDs, redacted inputs/outputs, version and state transitions where appropriate. Log presence/shape rather than secrets or personal data. Add narrow temporary instrumentation only within approved scope, remove it afterward. Read-only roles ask the lead to execute diagnostic commands. For intermittent failures record rate, seeds, timing, load and order; one non-reproduction is not a fix.

State one falsifiable hypothesis: mechanism, supporting and contradicting evidence, smallest discriminating test, expected result. Run that check before changing production behavior. If false, discard the hypothesis; don't stack guesses.

Example: a message consumer processes duplicate deliveries. Compare delivery IDs, handler entry, transaction commit and acknowledgement. If deliveries share a logical ID, the broker may be working correctly; inspect idempotency ownership and crash/retry behavior rather than inserting sleeps.

After identifying cause, create a regression reproduction, fix the canonical owner once and verify symptom plus regressions. Defensive validation at a trust boundary may be appropriate but does not replace fixing the origin. Output causal chain, discriminating evidence, root cause or unknown, scoped fix and limits.
