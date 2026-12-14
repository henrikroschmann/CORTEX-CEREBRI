# Roadmap and owner gates

Updated 2026-12-14. The owner agreed to [ADR 0005](adr/0005-engineering-intelligence-not-runtime.md): engineering intelligence, not engineering runtime. Freeze alpha.3 feature development. Preserve the native TUI delivered by PR #11. The next candidate is provisionally 0.2; not implemented or released.

| Track | Status | Exit evidence |
| --- | --- | --- |
| M0 Genesis | Historical foundation | Charter, principles, research |
| M1 baseline / M1.3 | BLOCKED | Independent qualified cases/graders, isolated host/model/config and frozen evaluation |
| Alpha.1–3.8 | Historical/current implementation; experimental | Preserve Git history and previous packages; no professional-use recommendation |
| Operation Cerebellum (native sidebar) | Existing implementation | Retain rendering/packaging; migrate data source and requalify |
| Operation Simplification | Next implementation | Delete lifecycle and executable policy, retain skills/lead/native TUI; document actual surface reduction |
| Native qualification | Pending | Packed plugin on real OpenCode host; interaction, permissions, recovery, coexistence and sidebar cases |
| Comparative evaluation | Blocked by baseline and host gates | Matched trials, hidden graders, actual quality, cost and usability |
| Personal production use / release | Pending | Verified value, security/provider policy, license/distribution audit, reproducible installation and owner authorization |

## Next concrete work

Follow [Operation Simplification](OPERATION-SIMPLIFICATION.md) for deletion inventory, staged delivery, real-host acceptance matrix, comparative evaluation and migration. No lifecycle replacement or additional orchestration; preserve the existing TUI as a non-blocking observer. Keep native permissions and external enforcement authoritative. Evaluate any additional feature only after the minimal candidate proves its value.

## Engineering playbooks

Fast: focused understanding, direct change and verification. Standard: substantive discovery, design, plan, implementation, checks and independent Critic. Deep: consequential or empirical tasks with stronger evidence and targeted specialists. These are reasoning strategies, not permission states. Read-only work respects its scope.

Feature: discover/reuse → design → plan → TDD slices → validate → challenge. Bug: reproduce and trace cause → regression check → fix → verify. Refactor: baseline → identify seam → incremental equivalence. Performance: target/workload → profile → freeze benchmark → controlled experiments → regressions/review. Critical architecture: compare options → owner decision → bounded implementation → contracts/security/performance.

## Stop conditions

Do not claim native compatibility, safety, baseline qualification or engineering superiority from mock contracts or CI alone. Preserve evaluator-only materials outside agent workspaces. Reject faster wrong results, stale evidence and unjustified scope changes. If a smaller alternative performs equally well, remove the extra mechanism. No merge, publishing, deployment or comparative trials beyond owner-authorized gates.
