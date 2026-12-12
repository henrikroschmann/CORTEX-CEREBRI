# Controlled performance engineering

Start with the observed bottleneck and target (latency percentile, throughput, memory, startup). Choose realistic workload dimensions: data size, concurrency, cache state, hardware, duration. Reproduce the complaint; if the fixture can't distinguish easier from harder cases or is dominated by unrelated work, fix measurement first. Freeze command, workload, versions, flags, warmup/cache policy, output validation, error counting and regression gate. Record a green baseline and matched repeats to estimate noise.

Measurement integrity:
- Profile separately from timed runs. Identify actual limiter and source path; ensure the load generator isn't saturated.
- Compare equivalent production settings and tuned configurations; separate configuration from implementation improvements.
- Verify completed work and correctness, not a no-op, cached proxy, fast rejection or dropped requests. Count failures, retries and useful units.
- Check physical plausibility (bandwidth, cores, time contribution). Removing 10% of elapsed time cannot double end-to-end speed.
- Alternate baseline/candidate when possible; match warm/cold state. Start with five repeats per side for material claims where feasible; report median/range and relevant tails. Effect within noise is inconclusive. Measure user-visible behavior alongside microbenchmarks.
- Record contention, versions, resolution and unavailable evidence.

Generate trace-based hypotheses, cheapest first: eliminate unused work, avoid repeated work, reduce work, defer safe work, move work off the critical path, parallelize independent work, then optimize implementation. Preserve ordering, consistency, security and resource ceilings.

For sustained optimization agree target, attempts/budget and stop criteria. Log hypothesis, change, before/after, repeated metric, work/error counts, tests, keep/revert and notes. One change at a time; don't stack untested changes. Accept only beyond noise with green required checks and no meaningful regression. Safely revert only your failed experiment. If stalled revisit limiter or escalate; never relax target to declare success. Specialist delegation is optional.

Example: an export appears faster after reducing output rows. Validate row count/content and identical input first; match caches and repeat end-to-end timing. A faster wrong export fails. Output measurements, uncertainty, retained/rejected changes and regression evidence.
