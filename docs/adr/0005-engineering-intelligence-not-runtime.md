# ADR 0005 — Engineering intelligence, not engineering runtime

Status: owner-agreed direction, 2026-12-14; implementation candidate available, qualification pending. Supersedes [ADR 0003](0003-managed-lifecycle.md) for the next candidate, provisionally 0.2. Amends the state-source decision in [ADR 0004](0004-native-sidebar.md), retaining the native TUI. Existing alpha releases are unchanged.

**Think deeper. Build less. Prove more.**

## Context

The original goal is better engineering judgment, not another execution engine. PRs #4–#10 repeatedly repaired discovery permissions, validation receipt ordering, conversational handoff, Git operations, caching and lifecycle dead ends. In alpha.3.7, the reported Plannotator Inbox approval arrived wrapped in text, failed exact approval matching and could be treated as a fresh request. Switching to Build left lifecycle instructions in context while status access was restricted to the lead. These are control-plane integration failures, not evidence that engineering skills are ineffective. The owner's interactive report and source inspection support this diagnosis; not every failure has been independently reproduced, and alpha.3.8 is not qualified.

The [efficiency study](../EFFICIENCY-DISCOVERY.md) found equal success (9/9 each) for vanilla and optimized Cerebri on three tiny tasks, with median question/bug-fix times of 5.1/7.4 s versus 14.3/27.1 s. Git was 19.4 versus 20.8 s. Three repetitions per task, one local model, no substantive quality comparison. CI's simulated host does not establish real conversational compatibility.

## Decision

Remove the mandatory lifecycle and executable workflow policy, not merely hide them behind a flag. OpenCode is the sole execution authority. Cerebri owns engineering knowledge, proportionate reasoning strategies and evidence-oriented guidance. Native permissions, owner decisions, repository constraints, CI and branch protection remain authoritative. Never weaken or bypass them.

| Cerebri owns | OpenCode / external authority owns |
| --- | --- |
| Original skills, constitution and focused references | Sessions, message routing, context, tool execution, cancellation and recovery |
| Adaptive Fast / Standard / Deep reasoning | Permission decisions and native authorization |
| Lead guidance and optional specialist instructions | Native agent and subagent execution |
| Evidence and independent review guidance | Actual test execution, Git, CI, branch protection and human release authorization |
| Native sidebar presentation of host facts and advisory progress | User interaction and approval delivery |

Cerebri must not parse conversational approvals, intercept prompts to infer task identities, synchronize leases, deny tools by phase, schedule synthetic continuation or impose a proprietary Git interface. Approval through a supported host interaction must not require a second Cerebri approval. If consequential scope is ambiguous, ask for clarification; never silently infer authorization for a different scope.

Retain the existing TUI sidebar (PR #11 / Operation Cerebellum), its native slot, presentation separation, packaging and tests where applicable. Replace its lifecycle-backed snapshot with host session/agent/model/team/run facts and optional explicitly advisory task progress. Unknown progress stays unknown. The display is not an authority and must not inject prompts, block work, or infer approval/verification from activity. Do not retain a lifecycle just to populate the UI.

## Alternatives and trade-offs

- Patch the state machine: rejected as the default strategy because it preserves duplicate authority.
- Keep it behind a mode flag: rejected for 0.2; dual paths retain maintenance obligations without proven benefit.
- Native skills and agent instructions: selected. Models can skip instructions; mitigate via observable tests, independent review, owner decisions and external enforcement.
- Vanilla OpenCode or Superpowers plus Thermos: valid alternatives and explicit baselines. Adopt the simpler solution if equivalent.

Independent review is model judgment, not a security guarantee or human approval. A thin native plugin may register static agents/skills and the sidebar if necessary; prefer native files and conventions where adequate. Any new executable mechanism must demonstrate an otherwise unmet requirement before adoption.

## Consequences

Deletion-first implementation; breaking compatibility with managed commands and persisted state. Preserve old releases/history for rollback, not a dual runtime. Existing working trees and branches are never modified by migration. The replacement must not claim verification without evidence. See [Operation Simplification](../OPERATION-SIMPLIFICATION.md) for delivery, migration, test matrix and exit criteria. No release or comparative superiority claim is made by this documentation change.
