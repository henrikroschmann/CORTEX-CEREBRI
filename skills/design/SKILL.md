---
name: cerebri-design
description: "Design deep cohesive modules, compare interfaces and protect actual invariants."
---
# Design

**Activate:** Activate for new interfaces, consequential behavior, cross-boundary changes or actual architecture friction. Skip formal design if local pattern suffices.

## Method

1. Identify canonical owner, callers, domain invariants, dependencies, errors and compatibility. Contract includes more than a type signature.
2. Assess depth (behavior behind interface), locality (where changes concentrate) and leverage (what consumers gain). Use the deletion test: would removing a layer eliminate needless work or distribute essential knowledge?
3. Choose simplest justified seam and dependency/test strategy. Prefer observable behavior at existing seams; do not expose internals solely for mocks.
4. When uncertainty is material, compare genuinely different designs including direct reuse. Delegate independent alternatives only if helpful. Explain trade-offs and what would reverse the choice. Obtain owner approval for consequential decisions.

## On-demand knowledge

Call cerebri_knowledge with a single exact topic ID when its trigger applies. Do not load all references by default.

- design/module-depth — Module depth, deletion test, seams and dependency classification.
- design/competing-designs — Compare genuinely different designs and targeted architecture improvements.

**Exit:** Chosen design, contract/invariants, test seam, rejected alternatives and unresolved risks.
