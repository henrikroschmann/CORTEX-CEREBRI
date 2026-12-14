# Cortex Cerebri

**Engineering intelligence for coding agents.**

*Think deeper. Build less. Prove more.*

> **Next direction — Operation Simplification (0.2, not implemented):** retire the mandatory lifecycle and executable workflow policy; OpenCode owns execution. Preserve the native TUI sidebar as read-only host facts/advisory progress. See [ADR 0005](docs/adr/0005-engineering-intelligence-not-runtime.md) and [implementation contract](docs/OPERATION-SIMPLIFICATION.md). The alpha implementation described below is historical/current installed behavior, not the target architecture. Alpha.3 feature development is frozen; not recommended for professional use pending qualification.

Cerebri is an original, risk-adaptive engineering methodology implemented as a native OpenCode V2 plugin. It combines repository discovery, architectural reasoning, reuse-first simplicity, disciplined implementation, empirical verification and independent review under one managed lifecycle. It is not a Superpowers wrapper or another agent runtime.

**Status:** `0.1.0-alpha.3.8` — managed lifecycle alpha, confirmed Git operations, stable request prefix for model caching, with versioned GitHub Packages distribution. Experimental; publication requires a successful release workflow. The previous alpha.3 build passed its full Node suite and packaged orchestration smoke on GitHub Actions. Live OpenCode host qualification, the frozen evaluation baseline and comparative evidence are still outstanding. See [CI evidence](docs/CI.md).

[![Cerebri CI](https://github.com/henrikroschmann/CORTEX-CEREBRI/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/henrikroschmann/CORTEX-CEREBRI/actions/workflows/ci.yml)

## What it does

- Eight original engineering skills and sixteen focused on-demand knowledge references, informed by upstream research rather than runtime dependencies.
- Five registered agent roles: one primary engineer, optional read-only architect and investigator, independent read-only critic, and a reserved implementer. Alpha.3 deliberately permits only the lead to write.
- Adaptive Fast, Standard and Deep routing; all writable tasks require a plan and explicit verification commands.
- Persisted lifecycle, owner approval for consequential/unclear/cross-boundary plans, artifact-bound validation, independent review for substantive changes, bounded remediation and conservative restart recovery.
- Native OpenCode sessions, permission hooks, tools and plugin storage; no separate scheduler, LLM runtime, vector store or database.

## Install a released package

After the first successful release, install the scoped package `@henrikroschmann/cortex-cerebri@0.1.0-alpha.3.8` using [registry authentication and OpenCode configuration](docs/DISTRIBUTION.md). No source checkout is required. GitHub Packages requires a read token even for public packages. For contributors and local development, use the quick start below.

## Quick start

Requirements: OpenCode **2.5.1**, Node **22.19.0 or newer** (CI pins 22.19.0), npm, Git, and an approved model provider. Use a disposable Git repository with an existing HEAD. Disable other workflow plugins in that experimental configuration.

Clone Cerebri outside the target project:

```bash
git clone https://github.com/henrikroschmann/CORTEX-CEREBRI.git
cd CORTEX-CEREBRI
npm install --ignore-scripts --engine-strict
npm run check
npm test
npm run build
```

The build produces a validated tarball, pack inventory and SHA-256 manifest in `dist/`. The build command does not publish. Full installation and rollback instructions: [Alpha guide](docs/ALPHA.md).

Merge the following into the target project's `opencode.json`, replacing the absolute path; do not overwrite existing configuration:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    {
      "package": "/absolute/path/to/CORTEX-CEREBRI",
      "options": {
        "defaultAgent": true,
        "autoContinue": true
      }
    }
  ],
  "default_agent": "cerebri"
}
```

Launch OpenCode from the target Git root. Start a new session and invoke:

```text
/cerebri Fix the incorrect navigation link, reuse existing routing, and add a focused regression check.
```

Normal prompts with Cerebri selected are also implemented, pending native-host verification. Use explicit commands for the initial host smoke.

| Command | Purpose |
| --- | --- |
| `/cerebri <request>` | Start managed engineering |
| `/cerebri-plan <request>` | Read-only discovery and planning |
| `/cerebri-review <request>` | Read-only independent review |
| `/cerebri-perf <request>` | Controlled performance engineering |
| `/cerebri-approve <workflowID>:<planVersion>` | Approve exact consequential plan |
| `/cerebri-status` | Inspect persisted workflow |
| `/cerebri-resume` | Recover and replan, clearing stale evidence/approval |
| `/cerebri-cancel` | Cancel managed workflow |

## Sidebar

The OpenCode sidebar shows the current phase, what is waiting for you, checks and review. It is read-only and needs no extra configuration. See [the sidebar notes](docs/SIDEBAR.md).

## One engineering lifecycle

```mermaid
flowchart TD
    D[Discover and classify] --> P[Plan]
    P --> A{Owner decision required?}
    A -->|Yes| O[Await exact plan approval]
    O --> I[Implement]
    A -->|No| I
    I --> V[Validate sealed candidate]
    V -->|Failed check| R[Bounded remediation]
    V -->|Passed| C{Independent review required?}
    C -->|Yes| Q[Critic]
    Q -->|Material finding| R
    C -->|No| Y[Ready]
    Q -->|Approved| Y
    R -->|Budget remains| I
    R -->|Exhausted| B[Blocked]
    Y -->|Background settled and fingerprint current| F[Completed]
    Y -->|Stale artifact| B
```

This is the writable path. Requests that need only Git or hosting operations take a shorter `discover -> operate -> ready` path with confirmed, fixed-argument Git actions and no shell (see [operations](docs/LIFECYCLE.md#repository-operations)). Read-only planning/explanation finishes without writable certification; review-only requests report findings without remediation. A failed check or material review finding clears affected evidence and returns to implementation. Two remediation rounds per finding/check identifier and four globally; automatic continuation is capped at eight total and two in one stalled phase. A real new user request starts a new lifecycle in the same conversation when it becomes visible to the model. An unchanged structured read-only plan can be executed by saying “go ahead and execute plan”; an exact pending writable plan can be approved in chat. Changed or incomplete plans require fresh planning and approval. Resume recovers the same request, not a new intent. Native idle-hook scheduling is experimental.

| Profile | Planning and execution | Review |
| --- | --- | --- |
| Fast | Focused discovery, short plan, direct implementation and checks | Not mandatory |
| Standard | Proportionate design and bounded slices, behavioral/regression checks | Independent Critic |
| Deep | Consequential or empirical work; stronger analysis and evidence, optional specialists | Independent correctness/security and structural judgment |

The state machine owns gate transitions. The model supplies classification, plan, acceptance and reasoning; it cannot directly grant an approval or mark the workflow completed. Independent planned checks may run concurrently and finish out of order. Failures drain the admitted batch before remediation; dependent checks must be sequenced. A matching fingerprint and successful shell exit do not alone prove meaningful test coverage. See [lifecycle contract and limitations](docs/LIFECYCLE.md).

## Engineering knowledge

| Skill | Techniques | Upstream inspiration |
| --- | --- | --- |
| Understand | Decision interview, domain model and acceptance | Matt Pocock |
| Investigate | Reuse ladder, caller impact and dependency choices | Ponytail |
| Design | Module depth, deletion test, seams and competing designs | Pocock, Ponytail |
| Plan | Verifiable slices and bounded handoffs | Superpowers |
| Implement | Discriminating red-green tests, simplicity and refactoring | Superpowers, Ponytail |
| Diagnose | Causal tracing and failed-fix escalation | Superpowers, Pstack |
| Verify | Fresh evidence and controlled performance experiments | Pstack, Superpowers |
| Challenge | Structural simplification, correctness and risk | Thermos, Pocock |

Reference bodies are loaded one topic at a time through the role-checked `cerebri_knowledge` tool. Category requests such as `{"topic":"design"}` list exact IDs; native skills use the `cerebri-` prefix. In discovery/planning, `cerebri_status` with `{"repository":true}` provides the branch and fixed, read-only Git status, and `{"diff":"unstaged"}` or `{"diff":"staged"}` a bounded diff without `.env` files, without granting shell access. See [skills](skills/), [research synthesis and pinned sources](docs/KNOWLEDGE-SYNTHESIS.md), and [third-party notices](THIRD_PARTY_NOTICES.md).

## Architecture

| Layer | Responsibility |
| --- | --- |
| `skills/` | Original engineering methods and conditional references |
| `core/policy.js`, `core/knowledge.js` | Risk classification, role contracts and knowledge catalog |
| `core/lifecycle.js` | Deterministic phase transitions and bounded feedback |
| `core/evidence.js` | Git candidate fingerprint |
| `plugin/index.js`, `plugin/adapter.js` | Public SDK entrypoint, native registrations and hooks |
| `plugin/lifecycle.js` | Persisted workflow, phase permission gates and native continuation |
| `tests/`, `scripts/`, `.github/workflows/ci.yml` | Node tests, package validation and clean-consumer orchestration smoke |

OpenCode provides the execution runtime. Cerebri owns the engineering lifecycle and knowledge. [Current architecture decisions](docs/adr/0002-original-native-plugin.md) and [managed lifecycle ADR](docs/adr/0003-managed-lifecycle.md).

## Verification and release boundary

[GitHub Actions](https://github.com/henrikroschmann/CORTEX-CEREBRI/actions) runs syntax checks, the full Node test suite, validated package build, clean-consumer import with the actual SDK, and a deterministic orchestration test using real Git files and subprocess exits but simulated host sessions/model decisions. Successful runs retain the tarball and build evidence. [CI guide and historical run](docs/CI.md).

The fingerprint covers tracked and nonignored untracked regular files, Git HEAD/index and modes; it does not cover ignored/external state or guarantee atomicity. Phase permissions are not an OS sandbox. Shell can exercise host authority; use an isolated disposable worktree and approved provider. The Critic is a model reviewer, not human signoff. No production safety or engineering superiority claim.

## Documentation

- [Package distribution, releases and upgrades](docs/DISTRIBUTION.md)
- [Installation, configuration and rollback](docs/ALPHA.md)
- [Lifecycle, gates and native-host qualification checklist](docs/LIFECYCLE.md)
- [CI and build](docs/CI.md)
- [Vision](docs/VISION.md), [engineering constitution](docs/ENGINEERING-CONSTITUTION.md), [roadmap](docs/ROADMAP.md)
- [Knowledge synthesis](docs/KNOWLEDGE-SYNTHESIS.md), [upstream research](docs/UPSTREAM-ANALYSIS.md)
- [Evaluation strategy](docs/EVALUATION-STRATEGY.md), [baseline status](docs/M1.3-QUALIFICATION.md) — evaluator-only materials must not be exposed to candidate agents
- [Historical lifecycle verification](docs/LIFECYCLE-VERIFICATION.md), [contributor instructions](AGENTS.md)

The project will earn its complexity through evidence. If a smaller configuration performs equally well, prefer it. Public license selection and distribution audit remain open; the package is UNLICENSED pending an owner decision.
