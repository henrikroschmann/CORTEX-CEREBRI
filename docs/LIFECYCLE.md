# Operation Lifecycle — alpha.3

> Historical alpha instructions. Use the [candidate guide](../README.md) for this checkout.

Lifecycle contract updated for alpha.3.8. Experimental native integration candidate. Not host-qualified. M1.3 baseline blockers remain. One active workflow per real user request within a root Cerebri session; the plugin owns transitions, OpenCode owns execution. No external scheduler, new model client or new agent roles.

## Start and operate

Select Cerebri and enter a request or explicitly invoke:

    /cerebri Fix the incorrect navigation link, preserve existing routing, and add a focused regression check.

Use /cerebri-plan for locked read-only planning and /cerebri-review for locked read-only review. /cerebri-perf requests empirical classification (the empirical risk signal is agent-reported). Every writable workflow must submit discovery (summary/reuse), a plan (scope, ordered steps, acceptance, explicit distinct shell check IDs/commands), then a candidate. Fast uses a one-slice plan; Standard/Deep require a fresh Critic after mandatory checks. Consequential/unclear/cross-boundary plans stop in approval: the owner uses /cerebri-approve <workflowID>:<planVersion>, using the exact token shown by status. A command boundary assumes trusted host UI/API invocation; it is not an authentication sandbox. No model tool can directly approve or finish.

Ordinary user follow-ups no longer pause the conversation or inherit an earlier intent lock. The prompt hook records genuine user message IDs; the primary context hook activates a new lifecycle only when a recorded user message is visible. Queued or synthetic messages do not prematurely replace the active workflow. Each new request receives a new ID, fresh risk classification, no inherited approval or verification, and the preceding plan as advisory context. Explicit command modes remain locked for that request only. /cerebri-resume recovers the same request and intent, clears evidence and approval, and preserves its risk floor and retry budget. /cerebri-cancel marks cancelled, calls native interrupt, and queues a non-resuming notice. /cerebri-status queues a non-resuming snapshot, also available via cerebri_status; whether it is visible immediately in the host must be tested. Start-command prompts retain files and delivery mode and may supersede an unfinished request; the new lease is granted only at primary context activation. If earlier validation receipts are outstanding, new mutations remain denied until they settle; unresolved receipts at idle block rather than falsely certify. Use only a disposable Git root in this alpha.

Model calls: cerebri_route classifies; cerebri_step accepts discovered, planned, candidate, operated, block only; cerebri_git performs declared Git operations; cerebri_review accepts verdict/findings from a registered native critic child. The primary agent may still produce inaccurate text; plugin state is authoritative, not prose. The primary agent is the single writer for this alpha: implementer role remains registered but write/shell and its delegation are denied in the managed flow. Architect/investigator may advise before implementation. This avoids unqualified multiwriter races. Before planning and in approval, source edits and shell are denied; read-only investigation uses native read/grep/glob and optionally cerebri_status with {"repository":true} for the branch and fixed Git working-tree status, or {"diff":"unstaged"}/{"diff":"staged"} for a bounded tracked-file diff that excludes .env files. This runs a fixed argument-vector Git command at the verified session root with optional index writes disabled and no model-provided commands/paths. It excludes ignored files and nested submodule working-tree changes, bounds output, and reports unavailable status without blocking the workflow. It is not validation evidence. Knowledge category requests (e.g. {"topic":"design"}) list permitted exact reference IDs; exact IDs return one reference. Native skill IDs use the cerebri- prefix. During implementation shell remains native permission-asked. In Validate exact planned foreground shell commands only, no arbitrary cwd/background; host tool before/after hooks capture candidate identity and structured shell exit status. Alpha.3.4 admits distinct planned foreground checks concurrently, tracks each native call ID and accepts out-of-order results. Independent checks may overlap; dependencies or shared generated outputs must be sequenced by the lead. Duplicate/unplanned calls are rejected without clearing other receipts. A failure remains in validation until all admitted calls settle, then all failed IDs consume one remediation round together. No review or implementation while checks remain pending. A stale snapshot or nonfinal/background result blocks after admitted receipts settle rather than certifying; missing final receipts at host idle identify the affected check IDs. Use sufficient foreground timeout for long builds/tests; the pinned host defaults to 120 seconds and can return a background receipt on timeout. Status lists pending checks and invalid evidence reason. Legacy single pending receipt is readable, but restart still requires explicit recovery. If a planned command generates nonignored files it changes the candidate and blocks; configure legitimate generated outputs appropriately, never hide relevant source changes in ignores.

## State and feedback

discover -> plan -> approval (when required) -> implement -> validate -> challenge (when required) -> ready -> completed.

A failed check or material Critic finding returns to implementation, invalidates all check/review evidence and requires fresh candidate, checks and review. Two remediation rounds per exact finding/check key; four globally, including renamed findings. The last failing candidate, evidence, verdict and reason remain in workflow status. Missing evidence, stale snapshot, exhausted budget, missing reviewer result or incomplete background command blocks. Read-only plan/explanation completes without a verified flag; read-only review reports findings without remediation or writable certification.

The experimental idle hook waits for host background list to be empty, advances ready to completed after fresh fingerprint, and uses synthetic messages for bounded continuation (eight global and two same-phase attempts; opt out via options.autoContinue=false). No polling; cancellation denies new managed mutations. Host interruption/failure may not fire idle, so explicit recovery is required. Completion notification is a synthetic message and may trigger one final model response; terminal state prohibits managed mutations. The host can still produce early natural-language text, so only persisted lifecycle status represents the gate outcome.

## Repository operations

Branch, stage, commit, push and PR requests that change no file content are classified `intent: "operate"`: `discover -> operate -> ready -> completed`. No plan, checks or Critic. Shell, edits and delegation are denied.

`discovered` declares the requested `operations`. The lead performs each with `cerebri_git`, a fixed-argument tool:

| Action | Limits |
| --- | --- |
| `branch` | Creates a new branch; never switches to an existing one |
| `stage` | Named changed files only; no directories, globs or environment files (`.env.example`, `.sample` and `.template` are allowed) |
| `commit` | `paths` must equal the staged files and the branch must be the one shown, both checked again after approval; waits for a declared `branch` to succeed |
| `push` | Current branch to a configured remote; no force; the approval lists every push URL; refuses `main`, `master` and, checked against each push URL after approval, its default branch |
| `pr` | `gh pr create` for the current non-default branch on `origin`; the approval shows title and body; needs an installed, authenticated `gh` |

Actions outside the declared list are refused. Each call goes to the native `ask` permission with the exact action, even if host configuration allows everything; a non-interactive run without `--auto` rejects it. `operated` is accepted only when the latest result of every declared action is a success (a repeat call rejected before running does not replace an earlier success) and any declared push followed the last commit; otherwise the lead submits `block`. A declined operation blocks at host idle instead of being prompted again. The result is never `verified`.

Limits: `--auto` approves without asking. The declared list is the model's reading of the request, so the approval prompt is where the owner checks it. Repository hooks and Git configuration still execute. A remote or PR action has no rollback. A content fingerprint taken at discovery exit is compared at `operated` and at delivery, so a hook that changes files blocks. A request that needs edits and publishing is two requests; branch and commits belong to the first. This is not OS isolation, and `change` workflows still have permission-asked shell.

## Tool arguments

Boolean parameters accept `true`/`false` as booleans or as strings in any case, because some model tool-call converters emit `"True"`. Every other value is rejected. Unquoted `True` is invalid JSON and the host rejects it before Cerebri runs. See [the discovery report](RESILIENCE-DISCOVERY.md).

## Evidence and limits

Artifact fingerprint hashes Git HEAD, index, mode and bytes for tracked + nonignored untracked regular files, deletion markers and path list. No shell is invoked by capture; Git plumbing uses execFile. Requires existing HEAD, Git root, UTF-8 paths, no symlinks/submodules/nonregular files, <=20k files and <=256 MiB content. Ignored files, external dependencies, running services, environment and transient mutations restored between snapshots are not covered. No atomic snapshot or security boundary; run on an isolated worktree with one writer. Full rehash can be expensive.

Native shell exit 0 only attests an observed command exited 0; it does not prove meaningful test discovery or comprehensive acceptance. The plan is agent-authored and exact commands recorded; check adequacy and scope semantics remain judgment/owner responsibilities. Output digest hashes returned output (possibly truncated), not the full external log. Reviewer identity comes from host child identity and registered launch, not model text. If child submits before parent launch receipt, it is rejected; real host ordering must be qualified. The lead supplies requirements and actual diff to the critic; this version does not independently supply a trusted diff through a separate tool. Review is an independent model judgment, not human signoff. A completed verdict is historical at verifiedAt and the recorded fingerprint, not perpetual approval of later changes.

## Approval, continuing and ways out

At the approval gate the plan is written out (scope, steps, acceptance, checks). `approve`, `approve plan`, `go ahead` or `execute plan` approves it. A bare `continue`, `yes`, `ok`, `proceed` or `retry` keeps the current request and never approves; on a blocked request it recovers it like `/cerebri-resume`. After a restart, approval is asked for once more. A finished `/cerebri-plan` request is implemented by sending `execute plan`, `implement the plan`, `continue with implementation`, `approve` or `go ahead` as a normal message. Completion notices do not resume the model. Any other message starts a new request. `/cerebri-cancel` drops the request; the `build` agent is not gated by Cerebri.

A change request may create its branch and commits with `cerebri_git` during `implement`, each confirmed by the owner. These commits precede validation. Push and PR remain a separate request.

## Context delivery

Model servers reuse a cached prompt only while each request extends the previous one, and some cannot reuse a partial prefix at all. Therefore:

- The system prompt addition is one constant text.
- Mid-task state travels in stored tool results: `cerebri_route` and `cerebri_step` return the state with a `next` hint, and a finished planned check appends the new phase to its own result.
- A plugin-labelled note is injected only for a new request, when no note survives (start, restart, compaction), or when state changed and the last message is a user message. Each note is re-inserted at the same position on every later request; notes are held in memory and are not stored in the session.

Do not move changing state into the system prompt or append it to each request. Both were measured to discard the whole cache.

## Persistence and authorization limits

Plugin storage keys lifecycle/v1/<sessionID>, serialized within one process. Lease and pending message admission are process-local: after restart no managed writes from replayed history or synthetic messages. Recover with /cerebri-resume or submit a genuine new request. An already queued but unpromoted message may need resubmission after restart. No distributed compare-and-swap, automatic cross-process recovery, atomic filesystem lock or automatic child cancellation guarantee. User control commands assume trusted host command invocation; malicious processes, other agents/plugins and shell authority can bypass policy outside the managed flow. Native permission before/after timing, cancellation race, synthetic admission, read-only command boundary, structured shell results and actual storage must be exercised on the pinned host. Scope is recorded, not a path-level OS allowlist. Classification of ordinary prompts and adequacy of the plan remain model judgment. No model-granted approval, release, push or deployment automation. The experimental idle hook is present in pinned SDK source but host behavior untested. Do not use on sensitive repositories until real host and sandbox qualification.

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

## Conversational handoff (alpha.3.5)

- “Skip Jira verification but plan for the rest” after a review starts a new read-only planning request; the earlier review lock is not inherited.
- “Go ahead and execute plan” or “execute the plan” is an explicit execution request when the current request is a structured read-only plan in ready/completed state. The plugin binds it to the current plan version at prompt admission. If the plan has concrete check commands, an active lease, and its captured Git fingerprint is unchanged at activation, create a new writable lifecycle with the exact previous plan, same risk signals (reclassified for writable intent), and new owner authorization. No prior check or review evidence transfers. Plan snapshot capture is best effort; its absence, changed tree, restart or missing concrete checks requires fresh writable planning and explicit approval. The previously approved scope is not silently rewritten.
- At a pending writable approval gate, exact English chat phrases “approve plan”, “approve the plan”, “go ahead”, “execute the plan” and “go ahead and execute plan” (with optional terminal punctuation) authorize only the plan token captured from the active gate when the actual user prompt was admitted. A stale token or replaced plan cannot authorize execution. Other natural-language requests are classified as new tasks, not automatically approved. The explicit approval command remains available.
- Actual user identity here means trusted native user-message admission, not arbitrary model text, a pasted status or a synthetic notice. The plugin cannot independently authenticate the human beyond the host's session/command trust model. The context message ID and native admission order still require live-host testing.
- To interrupt in-flight work, use /cerebri-cancel or the host stop control. This is not a guarantee of cancellation of independent background processes or other writers.

The captured plan fingerprint has the same coverage and limits as candidate evidence (including ignored/external state exclusions and non-atomic capture). A complete plan may still be technically inadequate; the owner and independent Critic remain responsible for scope and quality. Writable implementation still must validate and obtain the applicable fresh review before completion. Only the exact prior structured plan can be promoted; broader or modified instructions start a new workflow.
