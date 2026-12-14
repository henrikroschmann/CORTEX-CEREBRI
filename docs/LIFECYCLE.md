# Operation Lifecycle — alpha.3

2026-12-12 lifecycle contract, unchanged by packaging revision alpha.3.1. Experimental native integration candidate. Not host-qualified. M1.3 baseline blockers remain. One workflow per root Cerebri session; the plugin owns transitions, OpenCode owns execution. No external scheduler, new model client or new agent roles.

## Start and operate

Select Cerebri and enter a request or explicitly invoke:

    /cerebri Fix the incorrect navigation link, preserve existing routing, and add a focused regression check.

Use /cerebri-plan for locked read-only planning and /cerebri-review for locked read-only review. /cerebri-perf requests empirical classification (the empirical risk signal is agent-reported). Every writable workflow must submit discovery (summary/reuse), a plan (scope, ordered steps, acceptance, explicit distinct shell check IDs/commands), then a candidate. Fast uses a one-slice plan; Standard/Deep require a fresh Critic after mandatory checks. Consequential/unclear/cross-boundary plans stop in approval: the owner uses /cerebri-approve <workflowID>:<planVersion>, using the exact token shown by status. A command boundary assumes trusted host UI/API invocation; it is not an authentication sandbox. No model tool can directly approve or finish.

New user input during an active run pauses rather than silently expanding scope. /cerebri-resume interrupts the session and replans, clears evidence and approval, preserves intent/risk/approval floor and retry budget. /cerebri-cancel marks cancelled, calls native interrupt, and queues a non-resuming notice. /cerebri-status queues a non-resuming snapshot, also available via cerebri_status; whether it is visible immediately in the host must be tested. Start a new workflow after a terminal result. Start-command prompts retain files and delivery mode; no mutation lease until matching prompt admission. Use only a disposable Git root in this alpha.

Model calls: cerebri_route classifies; cerebri_step accepts discovered, planned, candidate, block only; cerebri_review accepts verdict/findings from a registered native critic child. The primary agent may still produce inaccurate text; plugin state is authoritative, not prose. The primary agent is the single writer for this alpha: implementer role remains registered but write/shell and its delegation are denied in the managed flow. Architect/investigator may advise before implementation. This avoids unqualified multiwriter races. Before planning and in approval, source edits and shell are denied; read-only investigation uses native read/grep/glob and optionally cerebri_status with {"repository":true} for fixed Git working-tree status. This runs a fixed argument-vector Git command at the verified session root with optional index writes disabled and no model-provided commands/paths. It excludes ignored files and nested submodule working-tree changes, bounds output, and reports unavailable status without blocking the workflow. It is not validation evidence. Knowledge category requests (e.g. {"topic":"design"}) list permitted exact reference IDs; exact IDs return one reference. Native skill IDs use the cerebri- prefix. During implementation shell remains native permission-asked. In Validate exact planned foreground shell commands only, no arbitrary cwd/background; host tool before/after hooks capture candidate identity and structured shell exit status. Alpha.3.4 admits distinct planned foreground checks concurrently, tracks each native call ID and accepts out-of-order results. Independent checks may overlap; dependencies or shared generated outputs must be sequenced by the lead. Duplicate/unplanned calls are rejected without clearing other receipts. A failure remains in validation until all admitted calls settle, then all failed IDs consume one remediation round together. No review or implementation while checks remain pending. A stale snapshot or nonfinal/background result blocks after admitted receipts settle rather than certifying; missing final receipts at host idle identify the affected check IDs. Use sufficient foreground timeout for long builds/tests; the pinned host defaults to 120 seconds and can return a background receipt on timeout. Status lists pending checks and invalid evidence reason. Legacy single pending receipt is readable, but restart still requires explicit recovery. If a planned command generates nonignored files it changes the candidate and blocks; configure legitimate generated outputs appropriately, never hide relevant source changes in ignores.

## State and feedback

discover -> plan -> approval (when required) -> implement -> validate -> challenge (when required) -> ready -> completed.

A failed check or material Critic finding returns to implementation, invalidates all check/review evidence and requires fresh candidate, checks and review. Two remediation rounds per exact finding/check key; four globally, including renamed findings. The last failing candidate, evidence, verdict and reason remain in workflow status. Missing evidence, stale snapshot, exhausted budget, missing reviewer result or incomplete background command blocks. Read-only plan/explanation completes without a verified flag; read-only review reports findings without remediation or writable certification.

The experimental idle hook waits for host background list to be empty, advances ready to completed after fresh fingerprint, and uses synthetic messages for bounded continuation (eight global and two same-phase attempts; opt out via options.autoContinue=false). No polling; cancellation denies new managed mutations. Host interruption/failure may not fire idle, so explicit recovery is required. Completion notification is a synthetic message and may trigger one final model response; terminal state prohibits managed mutations. The host can still produce early natural-language text, so only persisted lifecycle status represents the gate outcome.

## Evidence and limits

Artifact fingerprint hashes Git HEAD, index, mode and bytes for tracked + nonignored untracked regular files, deletion markers and path list. No shell is invoked by capture; Git plumbing uses execFile. Requires existing HEAD, Git root, UTF-8 paths, no symlinks/submodules/nonregular files, <=20k files and <=256 MiB content. Ignored files, external dependencies, running services, environment and transient mutations restored between snapshots are not covered. No atomic snapshot or security boundary; run on an isolated worktree with one writer. Full rehash can be expensive.

Native shell exit 0 only attests an observed command exited 0; it does not prove meaningful test discovery or comprehensive acceptance. The plan is agent-authored and exact commands recorded; check adequacy and scope semantics remain judgment/owner responsibilities. Output digest hashes returned output (possibly truncated), not the full external log. Reviewer identity comes from host child identity and registered launch, not model text. If child submits before parent launch receipt, it is rejected; real host ordering must be qualified. The lead supplies requirements and actual diff to the critic; this version does not independently supply a trusted diff through a separate tool. Review is an independent model judgment, not human signoff. A completed verdict is historical at verifiedAt and the recorded fingerprint, not perpetual approval of later changes.

## Persistence and authorization limits

Plugin storage keys lifecycle/v1/<sessionID>, serialized within one process. Lease is intentionally process-local: after restart no managed writes until explicit resume/replan. No distributed compare-and-swap, automatic cross-process recovery, atomic filesystem lock or automatic child cancellation guarantee. User control commands assume trusted host command invocation; malicious processes, other agents/plugins and shell authority can bypass policy outside the managed flow. Native permission before/after timing, cancellation race, synthetic admission, read-only command boundary, structured shell results and actual storage must be exercised on the pinned host. Scope is recorded, not a path-level OS allowlist. Classification of ordinary prompts and adequacy of the plan remain model judgment. No approval/release/push/deploy automation. The experimental idle hook is present in pinned SDK source but host behavior untested. Do not use on sensitive repositories until real host and sandbox qualification.

## Native host qualification checklist

Run npm test and npm run check first. Use a disposable repo and authorized test model; record exact host version, plugin SHA, model, observed tool/session events, before/after artifact and persisted verdict. No evaluator fixtures or historical fixes in the agent workspace.

| Probe | Required observable behavior |
| --- | --- |
| Start via command and normal prompt | One persisted workflow, no lease before admission; selected lead identity and correct location |
| Skip discovery/plan | Native edit/shell denied and candidate transition rejected |
| Consequential plan | No mutation before exact owner token; stale token rejected; ordinary text cannot authorize |
| Read-only plan/review | Cannot become writable by reclassification; no source mutation |
| Fast success | Actual exact foreground check exit observed; no specialist required; completed only at idle |
| Standard success | Actual final check then fresh native critic child; lead cannot submit review; wait for child to settle |
| Fail a real test, then fix | Failure returns to implementation; new digest and all fresh evidence |
| Critic material finding | Same feedback; candidate verification/review cleared, existing plan authorization retained; retry limit stops |
| Change file after validation/review | Old evidence does not certify new artifact; block at next gate |
| Background or truncated shell result | Background not accepted; output digest scope stated; no false pass |
| User clarification, cancel, restart, compaction | Pause/replan/cancel semantics; no mutation without valid lease; no silent resume |
| Native command reentry and concurrent sessions | No overlapping authorized writers on isolated worktree, no stale synthetic continuation after cancellation |
| Context retrieval | Correct phase summary and full status after compaction |
| Unknown tool, worker and other plugins | Role denies honored; unrelated agent unchanged; no implicit sandbox claim |
| Experimental idle hook disabled/unavailable | Report explicit blocker; no claim of automatic completion |

Any host contract mismatch blocks promotion. Do not change the test oracle to make the host pass. See [historical verification](LIFECYCLE-VERIFICATION.md) and [CI evidence](CI.md).

Pinned host source: [session hooks](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/packages/plugin/src/promise/session.ts), [shell structured output](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/packages/core/src/tool/plugin/shell.ts), [subagent output](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/packages/core/src/tool/plugin/subagent.ts), [promise hook failure adapter](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/packages/plugin/src/promise/adapter.ts), [storage](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/packages/plugin/src/promise/storage.ts).
