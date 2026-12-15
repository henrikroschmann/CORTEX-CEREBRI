# Operation Efficiency & Intelligence: discovery

> Historical evidence. It measured the alpha.3 managed lifecycle, which 0.2 removed ([ADR 0005](adr/0005-engineering-intelligence-not-runtime.md)). Mentions of `cerebri_route`, `cerebri_step`, `plugin/lifecycle.js` and the alpha.3 lifecycle doc refer to the `v0.1.0-alpha.3.7` tag. The numbers still support the finding that ceremony costs time on tiny tasks.

Status: change 1 implemented on a local branch; the rest **awaiting owner review**. Measured on the PR #7 branch (a9a7b26), which is not merged and not host-qualified.

## Method and limits

OpenCode 2.5.1, one local model (Qwen4-35B-A3B, llama.cpp-compatible server), containers without network, a new disposable repository per run, `--auto`. Three arms (vanilla `build` agent, `main` 6079d94, PR branch), three tasks, three runs each, interleaved. A fourth arm, `static`, is an experiment on a scratch copy (below).

The tasks are tiny: a two-file repository. Three runs give a direction, not a rate. No hosted models, long sessions, large repositories or compaction. No PR host, so "success" for the Git task means branch, source-only commit and push. The vanilla agent read the harness scripts in every Git run, so treat its Git numbers with caution.

## Results (medians)

| Task | Arm | Success | Wall s | Model requests | Uncached prompt tokens | Output tokens |
| --- | --- | --- | --- | --- | --- | --- |
| Question | vanilla | 3/3 | 4.1 | 3 | 5,527 | 370 |
| Question | main | 3/3 | 43.8 | 12 | 48,790 | 4,634 |
| Question | branch | 3/3 | 28.2 | 8 | 38,845 | 2,392 |
| Git | vanilla | 3/3 | 35.4 | 14 | 11,358 | 3,974 |
| Git | main | 0/3 | 137.8 | 15 | 51,696 | 20,369 |
| Git | branch | 3/3 | 29.7 | 11 | 32,316 | 2,781 |
| Bug fix | vanilla | 3/3 | 6.7 | 6 | 6,473 | 603 |
| Bug fix | main | 3/3 | 110.9 | 28 | 123,645 | 11,187 |
| Bug fix | branch | 3/3 | 49.9 | 13 | 69,420 | 3,888 |

- **PR #7 against main:** faster on all three tasks, and the Git task went from 0/3 to 3/3 (main: approval gate and `"True"` rejections). All three main bug runs routed `empirical: true`; all three branch runs did not.
- **Cerebri against vanilla:** no success advantage on these tasks, and about 7x slower on the question and bug fix. Tasks this small cannot show a quality benefit; they do show the cost.
- **Behavior:** when no PR tool existed, vanilla probed ports and environment variables in all three Git runs. The branch has no shell in `operate`.

## Bottlenecks, by measured weight

### 1. The system prompt changes during a request

The `context` hook appends the workflow summary to `system` on every request. When it changes, the model server's prefix cache is lost and the whole conversation is re-read. Cached tokens drop to 0 after phase changes; vanilla never does this.

Experiment: replace the dynamic text with one fixed sentence, leaving state to the `cerebri_route` and `cerebri_step` results. Each run followed a vanilla run so it started with a cold cache.

| Task | Branch wall s | Fixed prompt wall s | Uncached tokens | Success |
| --- | --- | --- | --- | --- |
| Question | 28.2 | 20.2 | 38,845 -> 9,695 | 3/3 |
| Git | 29.7 | 15.3 | 32,316 -> 9,563 | 3/3 |
| Bug fix | 49.9 | 20.0 | 69,420 -> 12,817 | 3/3 |

Cost: tool errors went from 4 to 10 across nine runs, because the experiment also removed guidance. A real change must keep the approval token, validation warnings and new-request notice, and must survive compaction. Whether hosted providers gain as much is untested.

### 2. Ceremony on read-only work

A one-line question costs 8 requests against vanilla's 3 (classify, discover, plan, report). Even with a fixed prompt it takes 20 s against 4 s.

### 3. Repeated validation

Every bug run, in both Cerebri arms, ran `npm test` twice: once while implementing and again in `validate`. Harmless here; it doubles the cost of a slow suite.

### 4. Artifact fingerprinting

About 0.09 ms per small file (warm cache, `/tmp`): 108 ms at 1,000 files, 483 ms at 5,000, 1.76 s at 19,000; 29 ms for this repository. A writable workflow takes several. It matters only for large repositories.

## Gap analysis

| Capability | Evidence from this round | Recommendation |
| --- | --- | --- |
| Engineering memory | None: one-shot tasks | Defer. First measure re-discovery across repeated tasks in a larger repository |
| Repository intelligence | None | Defer, same measurement |
| Context budget and compaction | Peak prompt 15k (40k on main) of 163,840; never compacted | Do the cache fix; defer budgeting. The host has `context` and `compaction` hooks |
| Redundant tool execution | Duplicate check run | Small fix |
| Incremental fingerprinting | Seconds only near the file ceiling | Defer |
| Selective validation | Test suite is trivial | Defer |
| Trusted critic evidence | Known gap: the lead supplies the diff. Not exercised here (fast profile) | Small correctness fix, independent of speed |
| Progress-aware continuation | No stalls in the branch arm | Defer |
| Resource budgets | Token usage is available per request | Defer |
| Model routing | One model. The `model.resolve` hook only switches within one provider | Defer |

## Proposed order

Each is one change, measured with the same tasks before and after.

| # | Change | Expected effect | Cost | Reject if |
| --- | --- | --- | --- | --- |
| 1 | Keep `system` fixed; deliver workflow state at the end of the conversation or in tool results | 28-60% less wall time here | Small, in `plugin/lifecycle.js` | Success drops, gate errors rise, or state is lost after compaction |
| 2 | Lighter read-only path: `explain` answers after `cerebri_route`, no discovery or plan steps | Question from 8 requests to about 4 | Small, in `core/lifecycle.js` | Answers get worse on a harder question set |
| 3 | Let a passing planned check on an unchanged candidate count, or tell the lead not to run it early | One fewer test run per change | Small | It weakens what `verified` means |
| 4 | Give the critic a plugin-generated diff and evidence | Better review input | Medium | A seeded-defect set shows no gain in findings |
| 5 | A benchmark with a larger repository and repeated tasks | Decides memory and repository intelligence | Medium | - |

For #1, putting state only in tool results is the simplest; appending it as the last message keeps it visible after compaction. I would try the second and compare.

## Change 1: implemented and measured

Branch `perf/stable-system-prompt`. Constant system text; state travels in tool results; plugin notes are pinned at user-message boundaries (see "Context delivery" in the alpha.3 lifecycle doc). The first attempt, appending the state to each request, got no cache hits at all and was slower than before.

Repeat with `scripts/bench/run.mjs`, three runs per cell, all 27 successful:

| Task | Vanilla wall s | Before wall s | After wall s | Uncached tokens, before -> after |
| --- | --- | --- | --- | --- |
| Question | 5.1 | 32.6 | 14.3 | 41,661 -> 9,629 |
| Git | 19.4 | 34.5 | 20.8 | 39,869 -> 10,976 |
| Bug fix | 7.4 | 56.9 | 27.1 | 84,425 -> 14,764 |

Tool errors over nine runs went from 12 to 6. Vanilla times differ from the first round (the Git task by 16 s), so compare arms within a round only. A separate traced run had 12 requests, one system prompt, no rewritten messages, and the phase line in the check result.

Not exercised: native compaction, approval in chat, a plugin restart mid-session, hosted providers. The pinned notes are in memory, so a restart costs one cache miss. The change has had no independent review.

## Before any of this

Merge or reject PR #7. Host qualification is still open: the interactive permission prompt, approval commands, compaction and a real PR host are unexercised.
