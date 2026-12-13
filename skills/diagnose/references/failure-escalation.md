# Failed-fix escalation

After a failed correction record symptom, hypothesis, change, actual result and what it disproved. Remove only your unsuccessful experiment safely; don't reset user changes or stack unmeasured fixes. Return to investigation before attempting another correction. After two failed remediation attempts for the same finding, stop automatically retrying and escalate with evidence and a different diagnostic approach. This is a behavioral rule, not a runtime counter.

Classify the failure:
- Setup/toolchain: check versions, configuration, working directory, dependencies and external services; a broken test runner is not a product bug.
- Test pollution: isolate order-dependent cases; compare single case vs suite, shared state and cleanup; bisect cheaply when possible.
- Contract mismatch: inspect actual expected input/output, version compatibility and canonical invariants.
- Architecture/state: repeated fixes expose coupled ownership, ordering, concurrency or transactional boundaries. Reconsider design; don't automatically broaden the task.
- Observation: verify the probe actually observes intended behavior; a stale log or mock can mislead.

Example: a test fails only after another suite. Run alone and with preceding suite, narrow the shared state and reproduce the order. Fix shared-state lifecycle rather than tolerate a wrong assertion. If no reliable reproduction, report uncertainty.

Escalation output: original observed failure, attempts and negative evidence, competing explanations, required missing data, risk of another fix, recommendation and owner decision. No hidden retries, fabricated causes or unrelated cleanup.
