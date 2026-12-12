---
name: cerebri-diagnose
description: "Trace root cause, test falsifiable hypotheses and stop failed-fix loops."
---
# Diagnose

**Activate:** Activate for unexpected behavior, test failures, regressions or repeated failed fixes.

## Method

1. Establish expected/actual behavior, error, environment and reproduction; distinguish setup failure.
2. Trace symptom backward to first invalid value/state. Compare working paths, boundaries and recent changes. Avoid sensitive logs.
3. Form one falsifiable hypothesis and run the smallest discriminating check under approved permissions. Do not stack guesses.
4. Reproduce regression, correct canonical owner and verify symptom/regressions. On failed attempt, record what it disproved and reinvestigate. After two failed attempts for the same finding stop and escalate; cap is not runtime-enforced.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- diagnose/causal-tracing — Backwards root cause tracing, boundary instrumentation and hypotheses.
- diagnose/failure-escalation — Stop speculative attempts; distinguish environment, test and architectural failure.

**Exit:** Supported root cause and scoped fix, or uncertainty/blocker. Read-only roles propose checks for lead.
