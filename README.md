# CORTEX CEREBRI

**Engineering intelligence for coding agents.**

*Think deeper. Build less. Prove more.*

Cerebri is a proposed, risk-adaptive software engineering methodology for OpenCode. It combines architectural thinking, simplicity, disciplined implementation, empirical verification and independent review under one lifecycle.

**Status: M1 Baseline — partial grader qualification; environment freeze blocked.** No installer, runtime, skills package or validated performance claims exist yet. See [M1 discovery](docs/M1-BASELINE.md), [M1.2 evaluation case design](docs/M1.2-EVALUATION-CASES.md) and [M1.3 partial qualification](docs/M1.3-QUALIFICATION.md). No implementation authorized.

## Engineering disciplines

| Source | Intended contribution |
| --- | --- |
| [Matt Pocock](https://github.com/mattpocock/skills) | Domain modelling and deep modules |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Reuse-first, smallest complete change |
| [Superpowers](https://github.com/obra/superpowers) | Planning, TDD, debugging and implementation |
| [Pstack](https://github.com/cursor/plugins/tree/main/pstack) | Evidence and controlled experiments |
| [Thermos](https://github.com/cursor/plugins/tree/main/thermos) | Independent correctness and structural review |

Understand → Architect → Plan → Implement → Prove → Challenge → Ship. Scale ceremony to risk; keep one workflow authority. The initial hypothesis is a thin overlay on Superpowers, not a new execution engine.

## Genesis documents

- [Vision and scope](docs/VISION.md)
- [Engineering constitution](docs/ENGINEERING-CONSTITUTION.md)
- [Upstream capability analysis](docs/UPSTREAM-ANALYSIS.md)
- [Adversarial review and discovery](docs/ADVERSARIAL-REVIEW.md)
- [Evaluation strategy](docs/EVALUATION-STRATEGY.md)
- [Roadmap and owner gates](docs/ROADMAP.md)
- [ADR 0001: integration strategy](docs/adr/0001-integration-strategy.md)
- [Agent contributor instructions](AGENTS.md)

## Success criterion

Demonstrably improve engineering outcomes relative to unmodified Superpowers without disproportionate overhead or maintenance. Remove capabilities that fail to justify their existence.

No claims of upstream benchmark transfer, security certification or industry-standard compliance are made. License selection and upstream notices must be settled before distributing adapted material.
