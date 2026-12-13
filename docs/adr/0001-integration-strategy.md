# ADR 0001 — Start with a thin OpenCode overlay

Date: 2026-12-12. Status: Superseded for the candidate product by [ADR 0002](0002-original-native-plugin.md). Retained as historical rationale and simpler comparator.

## Context

Cerebri seeks coherent automatic engineering behavior from Pocock, Ponytail, Superpowers, Pstack and Thermo-Nuclear. Competing bootstraps, overlapping TDD/reviews and untested multi-agent assumptions create behavioral and maintenance risks. OpenCode provides agents, instructions, skills and plugins; exact installed version and compatibility unverified.

## Options

A. Existing Superpowers + manually invoked complementary skills: minimal maintenance, less consistent automatic routing. Strong baseline; retain if equivalent.

B. Thin overlay with selected adaptations and independent reviewer: preserve Superpowers execution; add explicit dispatch/completion policy without competing always-on lifecycle prompts. In overlay mode Superpowers remains execution owner; Cortex governs phase entry/exit only where supported and tested. If coherence cannot be expressed, do not pretend two bootstraps are one authority.

C. Standalone curated derivative replacing Superpowers bootstrap, preserving compatible implementation skills and host mechanisms: more control, larger maintenance/license/testing surface. Only if B demonstrably fails required behavior.

D. Custom orchestration runtime and permanent squad: rejected initially, no demonstrated need.

## Decision proposal

Evaluate B against A and unmodified Superpowers. One primary engineer, independent read-only reviewer initially advisory, elastic specialists. Use native repo documentation and trusted existing checks. No copied upstream skills or runtime components in Genesis.

## Consequences

Smaller implementation and supply-chain surface, possible limits on lifecycle integration and enforcement. Prompt-only policies are not a security boundary. Existing hooks/instructions may conflict silently. Need dependency closure, compatibility tests, protected evidence, compaction/resume tests and measured reviewer precision. Installer and runtime deferred until needed.

## Revisit criteria

If reproduced baseline shows B cannot reliably route, persist decisions, prevent competing bootstraps or obtain independent review using supported mechanisms, evaluate C against simplest workaround. If A is equally effective, abandon unnecessary integration. Custom enforcement only for documented non-bypass requirement with no simpler trusted CI/native mechanism. Owner approves superseding ADR before expansion.

References: [upstream](../UPSTREAM-ANALYSIS.md), [adversarial review](../ADVERSARIAL-REVIEW.md), [evaluation](../EVALUATION-STRATEGY.md), [constitution](../ENGINEERING-CONSTITUTION.md).
