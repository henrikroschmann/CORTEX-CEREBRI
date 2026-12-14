# Operation Simplification — Cortex Cerebri 0.2

**Think deeper. Build less. Prove more.**

Owner agreed 2026-12-14 to retire the mandatory lifecycle and policy and retain the recently delivered OpenCode TUI. This is the implementation contract, not evidence that implementation exists. [ADR 0005](adr/0005-engineering-intelligence-not-runtime.md) is authoritative for the target direction. Freeze alpha.3 feature development; do not recommend it for professional work until a replacement is qualified. This documentation PR does not authorize merge, publication or production rollout.

## Minimum useful product

A native OpenCode lead with compact, stable instructions and the eight existing skills (Understand, Investigate, Design, Plan, Implement, Diagnose, Verify, Challenge), sixteen focused references and proportionate specialists. Reuse host skill loading, delegation, tools and permissions. Keep configuration compatible with native Build, Plannotator and local/hosted models. No always-on orchestration service.

| Profile | Reasoning strategy, not permission state |
| --- | --- |
| Fast | Understand → implement → focused verification; answer read-only questions directly |
| Standard | Investigate → plan → small implementation slices → verify → independent review for substantive changes |
| Deep | Resolve consequential uncertainty → compare designs → targeted challenge → implementation → controlled evidence → independent review |

The lead escalates or simplifies as evidence changes. No requirement to announce, register or persist a phase to use tools. Honor plan-only/review-only scope; a later implementation request reuses existing plan/context rather than starting over by default. Humans own consequential decisions and authorization. Report unresolved findings; do not manufacture completion or automatically loop.

Architect, investigator and independent critic are optional native subagents with least privilege. Lead is initially the single writer; parallel writers and worktree isolation are deferred until justified. Critic independently inspects actual requirements, final diff and test evidence. Use native read-only configuration where supported; missing required evidence is not PASS. Thermonuclear-inspired review challenges needless abstraction and accidental complexity, alongside correctness/security. AI review is not human sign-off.

## Deletion-first inventory

| Existing surface | Target treatment |
| --- | --- |
| core/lifecycle.js, plugin/lifecycle.js | Delete; no substitute state machine |
| core/policy.js | Delete executable classification/phase/role policy; retain useful guidance as concise agent/skill instructions, native role permissions |
| core/operations.js and cerebri_git | Delete custom Git execution; use native tools and permissions |
| core/evidence.js | Remove mandatory fingerprinting and artifact receipts; ordinary Git diff, commit IDs, commands and fresh outputs by default |
| plugin/adapter.js, plugin/index.js | Reduce to native registration/configuration and presentation plumbing; no hooks managing execution or authorization |
| cerebri_route, cerebri_step, cerebri_status, cerebri_review | Remove managed transition/status/verdict APIs; direct native agent communication and ordinary evidence |
| cerebri_knowledge, core/knowledge.js | Prefer native on-demand skills/references; retain minimal lookup only if native loading cannot meet a demonstrated need |
| /cerebri-approve, /cerebri-resume, /cerebri-cancel, /cerebri-status | Retire managed commands; native approval, resume, cancel and session UI |
| /cerebri, /cerebri-plan, /cerebri-review, /cerebri-perf | Retain only if useful as thin native prompt aliases, not execution locks |
| tui/index.tsx, tui/model.js, plugin/rpc.js, plugin/view.js, tests/sidebar.test.js | Preserve native sidebar and presentation tests; replace lifecycle coupling, simplify or remove RPC if host data suffice |
| Lifecycle-specific tests / packaged orchestration smoke | Replace obsolete contracts with real registration, integration and native host user journeys; preserve independent graders and security/correctness regressions |
| scripts/bench, CI/build/package, skills/ | Retain evaluation/distribution and original knowledge; update obsolete references and inventory |

Inspect imports, exports, build inventory, examples and tests before removal. No replacement approval parser, leases, phase enum governing tools, hidden synthetic prompts, hook-based authorization, auto-retry scheduler or proprietary operation API. No compatibility engine, new database, queue, memory system or additional skill collection. No dependency added merely to replace deleted code.

## Keep Operation Cerebellum: native TUI

PR #11 delivered a native read-only sidebar with real OpenCode 2.5.1 rendering/event evidence. Keep the existing sidebar slot, package ./tui entry and optional UI peers, pure view/model separation, session isolation and graceful fallback. Reuse rather than redesign.

| Display | New source / semantics |
| --- | --- |
| Lead, model and provider | Native root session facts; distinguish active agent from configured lead |
| Specialists and running/idle | Native session family and run status |
| Current activity / profile | Native task/todo data if available, otherwise clearly labelled advisory progress or unknown |
| Checks and review | Only observed results or explicit reported evidence; no inferred PASS |
| Waiting / errors | Native host status if exposed; otherwise omit or show unknown |
| Approval/phase/lease/fix counters | Remove lifecycle-only fields and instructions; no second approval |

Inspect the pinned SDK before selecting a progress source. Do not add a mandatory reporting tool or parse free-form conversation to reconstruct authoritative phase state. Prefer existing host data, and only retain a minimal whitelisted read-only RPC if truly needed. If advisory reporting is unavailable, the sidebar must still show lead/team/run state. No model requests, synthetic messages or permission changes from rendering. No repository/session cross-talk, raw prompts, plan text, secrets or command output in presentation payloads. Scope and truncate any optional display text.

Keep native agent switching and cancellation available; do not implement phase rollback, forced reassignment, or approval RPC in this delivery. Any future controls must invoke proven native host actions, preserve authorization and be separately evaluated. Do not remove the sidebar merely to simplify the server.

## Required migration checks

- Preserve the native permission boundary when removing executable policy. Deny by default. Only the lead may edit and request shell execution. Git runs through the same native shell authorization, including commits and pushes. A plan decision grants no shell permission. Keep sensitive environment file reads and external directories denied. Specialists receive only read, glob, grep and relevant skill access. Test effective permissions and denial on the installed host. Never treat prompts, path filters or agent roles as a sandbox.
- Remove calls to the retired knowledge tool from every skill. Discover all eight distinct native skill IDs through a clean installed package. Load each and verify both corresponding reference bodies, sixteen distinct files in total, without granting external directory access. Fail on missing, duplicate or stale content.
- Preserve the read-only sidebar. The earlier proposal for approval and cancellation over RPC is superseded. Display native activity and leave unknown outcomes unknown.

## Priority regression journey

Run this practical regression independently of M1.3. Use a disposable Git repository with unrelated dirty work, a real pinned OpenCode installation, a packed candidate and an actual Plannotator integration. Record versions, configuration, session and agent changes, decisions, tool results, diff and final commit.

1. Resume an existing engineering task and investigate the requested change.
2. Submit one scoped plan to Plannotator and approve it through the real review interface. Exercise Inbox delivery separately when using Inbox.
3. Implement that scope in the same session and run native tests with the required permissions.
4. Give an independent critic the actual diff, requirements and test evidence. Wait for its findings before requesting a commit. Address material issues and recheck affected behavior.
5. Obtain native authorization for the scoped commit and report the resulting commit, tests, findings and limits. Repeat with a denial and verify the denied action never runs.

Fail on duplicate approval, forced agent change, lifecycle error, scope loss, needless replanning or authorization bypass. Distinguish scripted transport checks from independent judgment. Record partial results honestly. Correcting execution failures and running practical checks can proceed while comparative evaluation remains blocked.

## Deliveries

1. **Minimal candidate:** capture reproducible baseline; delete control-plane code and stale configuration, migrate useful guidance, retain/refactor TUI, update docs, package inventory and tests. Report before/after executable source LOC, dependencies, registered tools/hooks and package size. Expect materially smaller runtime; justify retained executable surfaces.
2. **Native qualification:** install packed candidate in a clean consumer on pinned OpenCode 2.5.1; exercise actual interactive host paths with disposable repos and synthetic fixtures, never confidential work material. Run syntax/build/package checks and verify release artifacts. Preserve raw transcripts, exit codes, Git diffs and tool/model traces with secrets redacted.
3. **Comparative evaluation:** only after independent M1.3 baseline qualification and owner authorization where required, run matched trials. Freeze cases, graders, model versions, configurations and scoring rules before evaluation; isolate holdout and graders. Do not tune against holdout.
4. **Owner review:** independent structural/correctness review of final diff and evidence. Publish only after owner authorizes qualified release. No version bump or release in the documentation PR.

## Native interaction acceptance matrix

Each case reaches an appropriate terminal user-visible result or a clear native, recoverable stop. Record requests, interventions, scope preservation and actual files/commands, not just model claims.

| Scenario | Expected behavior |
| --- | --- |
| Normal question, simple fix | Direct answer or verified focused change; no ceremony |
| Plan then approve in normal chat | Continue approved scope without re-planning solely due to the reply |
| Plannotator Inbox approval / clarification | Handle delivered user meaning, no duplicate Cerebri gate; preserve scope |
| Continue / yes / ok / clarification | Contextual follow-up, not a forced new request or blanket authorization |
| Agent switching Cerebri ↔ Build | No Cerebri control-plane restrictions or inaccessible gate |
| Dirty working tree + branch + commit per delivery | Preserve unrelated changes, native authorization, correct scoped commits |
| Concurrent checks, failure, missing test tooling | Accurate results, bounded remediation or explicit blocked result |
| Interruption, restart, compaction, cancellation | Native recovery; no extra lease or synthetic wake-up; no silent loss of work |
| Critic flags seeded defect | Evidence-based finding and remediation or explicit unresolved status |
| Native permission deny / declined push | Respect denial, never bypass |
| TUI install with packed plugin, headless install | Sidebar loads on supported TUI; headless unaffected |
| TUI session/agent switch, active specialists, reconnect, narrow terminal, missing RPC | Correct native facts, no stale/cross-session display, graceful fallback |
| TUI on/off during same scripted task | Equivalent execution/tool authorization and no extra model requests attributable to UI |

Run both a deterministic scripted provider on real host and representative local/hosted model sessions; document exact model/version, OS, configuration and limitations. Cover Linux and the owner's actual platform before claiming support; note untested combinations rather than generalizing. Existing simulated tests supplement, not replace native tests.

## Comparative evaluation and promotion

Compare four arms: vanilla OpenCode, OpenCode + Superpowers + Thermos, current alpha.3.8 (also retain alpha.3.7 reproduction if useful), minimal 0.2. Use identical models, tasks, starting commits, permissions and resource limits where practical; pin upstream versions and randomize trial order. Include small changes, substantive cross-boundary changes, bugs, refactors and performance work. Measure executable correctness, regression rate, seeded-defect detection, scope creep, unnecessary abstraction, owner interventions, dead ends, wall time, token use, redundant tests and independent design quality. Record actual sample sizes, variability and failure transcripts.

Before qualification, freeze non-inferiority margins and meaningful improvement thresholds with the evaluator/owner; no post-hoc metric selection. Minimum gates: zero unrecoverable workflow dead ends in the specified native suite, zero silent loss of approved scope or existing work, no authorization bypass or correctness/security regression against baseline, no sidebar-induced execution changes, and demonstrated meaningful engineering-quality benefit on substantive tasks with justified cost. If evidence is insufficient, report INCONCLUSIVE. If a smaller solution is equivalent, remove the extra mechanism or use the upstream alternative.

## Migration and rollback

Document upgrading from alpha.3: finish or stop active work safely, preserve branches and dirty changes, update/remove obsolete config keys and commands, restart into a fresh native session to avoid stale lifecycle instructions. Old workflow storage is not execution input; no destructive migration or automatic file cleanup. Retain the prior package/version for explicit rollback only, with the original limitations prominently documented. Keep sidebar installation via the existing package and test upgraded consumers. No silent production rollout.

## Out of scope

More orchestration, runtime permissions policy, new memory/vector store, autonomous self-modification, new squads, new sidebar controls, model router or expansion of skills. Prove value before adding capabilities.
