# Operation Resilience: discovery and proposal

Status: findings and proposal below describe commit 6079d94. The owner approved slices 1-3 (native `ask` plus drift detection); see **Implementation and edge cases** at the end. This is not host qualification.

## Method

The real plugin (commit 6079d94) ran in OpenCode 2.5.1 (pinned) with a disposable Git root, isolated HOME/XDG directories and a scripted OpenAI-compatible model that emits exact tool-argument bytes. The argument matrix was repeated on OpenCode 2.3.2 (installed locally), with the same outcomes. No live model was used.

## Findings (observed)

### F1. There are two different casing failures, and both stop before plugin code

| Arguments sent | Host result | Reaches plugin |
| --- | --- | --- |
| `{"repository": True}` | "could not be parsed as JSON" | No |
| `{"repository": "True"}`, `"FALSE"`, `0` | "Expected boolean" | No |
| `{"repository": "true"}` / `"false"` | accepted (schema-driven coercion) | Yes |
| `{"repository": true}` | accepted | Yes |

Route arguments behave the same way. OpenCode's own `shell.background` parameter gives the same results, so this is host behavior, not specific to Cerebri. With unparsable JSON the recorded input is `{}`. A display of `[repository=True]` therefore most likely means the model side sent the **string** `"True"`. This is an inference: the TUI rendering was not observed.

With a schema of `type: ["boolean","string"]` (scratch copy only), `"True"`, `"true"`, `"yes"` and `true` all reach the plugin unchanged.

**Not established:** which component produces the capital letter. The local configuration points at Qwen on llama.cpp, whose tool-call conversion is a plausible source, but the server was not running and no live-model capture exists.

### F2. The host already separates the failure types

Parse errors, schema errors and lifecycle denials have distinct messages, and `run --format json` records `rawInput`. The gap seen in the screenshots is in what the TUI shows, not in missing data.

### F3. `clear=false` creates the dead end

It selects more than Standard review: `needsApproval` sends the plan to `approval`, where every shell command is denied until `/cerebri-approve` or an approval phrase. Confirmed natively.

### F4. Repository operations cannot be expressed

- There is no operations intent; `change` demands discovery, a plan and shell checks.
- The candidate fingerprint includes HEAD and the index, so a commit after sealing invalidates it (from code).
- In `ready`, all shell is denied (confirmed natively). Branch and commit are only possible during `implement`, **before** any verification. A push or PR there would publish unverified work.

### F5. Inspection is too thin

`cerebri_status` with `repository=true` runs `git status --porcelain=v1` without `--branch`. During discovery and planning the agent cannot learn the current branch or see any diff.

## Corrections to the proposed strategy

- **Diagnostics subsystem (M2.5) and recovery engine (M2.4):** defer. The host already gives corrective errors. No evidence yet that Cerebri needs its own.
- **Four-way intent enum:** it drops the `plan`/`review`/`explain` distinction that command locks depend on. Add one intent, `operate`.
- **Enum-only contracts:** they do not help with unquoted `True`, which is rejected before any schema applies.

## Proposed slices

Each is separately reviewable and reversible. No new runtime, agents or skills.

1. **Boolean tolerance.** Declare the booleans as `["boolean","string"]`. In one shared parser accept only `true`/`false`, case-insensitive, and reject everything else with the field name. No defaults. Add contract tests and check the native harness into `scripts/`. Risk: a provider or model may handle union types badly; needs one live-model run. Unquoted `True` stays a host error.
2. **Inspection.** Add the branch to repository status. Add a bounded, fixed-argument diff view (`--no-ext-diff --no-textconv`) that excludes the `.env` patterns already denied to `read`.
3. **`operate` intent.** Same lifecycle: `discover -> operate -> ready`. Source edits denied, shell is native `ask`, no approval token, never marked `verified`. At completion, compare working-tree content (ignoring HEAD and index) with the start and block if it changed. Mixed requests run `change` first, then `operate` as a new request.

Rejected: shell command allowlists (not a reliable boundary); silent defaults for bad arguments; a second lifecycle; replacing booleans and intents all at once.

## Owner decisions

1. **How strict should operations be?** Recommended: native `ask` plus drift detection (slice 3). It detects source changes but does not prevent them, and it offers no confirmation under `--auto` or if host permissions override `ask`. The alternative is dedicated Git tools with fixed arguments for branch, stage and commit: they can enforce exclusions and a staged-diff check, at the cost of more code.
2. **Host version.** Qualify against 2.5.1 only, or also 2.3.2?

## Not done at discovery

No live local or hosted model runs, no vanilla comparison of completion, tokens or latency, no TUI observation, and no native test of the interactive `ask` prompt, approval commands or critic flow.

## Implementation and edge cases

Slices 1-3 are implemented. Scripted-model probes on 2.5.1 showed `operate` running a branch and commit, edits denied, and a shell file change blocked.

Found after the first implementation, each reproduced by a failing check before the fix:

| Defect | Found by | Effect |
| --- | --- | --- |
| Content capture called without the repository directory | Native probe (85 unit tests passed) | Every `operate` request blocked |
| Symlink in the repository | Edge-case test | Operations impossible |
| Nested repository or submodule | Edge-case test | Operations impossible |
| Repository without commits | Edge-case test | First commit impossible |
| Diff larger than the 8 MiB buffer | Edge-case test | Branch and status lost along with the diff |
| `operated` sent in another phase | Edge-case test | Could block an unrelated workflow if capture failed |

Known limits: changes inside submodules or nested repositories are not detected; a temporary file written inside the repository (for example a PR body) counts as drift; the 256 MiB and 20,000-file ceilings still apply; `change` workflows still reject symlinks and submodules (unchanged behavior); a secret renamed to a non-`.env` name appears in the diff, as it would through `read`.

## Live local model

Qwen4-35B-A3B (local server) on OpenCode 2.5.1, in a disposable container and repository with a local bare remote. One run per row; these are observations, not rates.

| Run | Result |
| --- | --- |
| Branch, commit source only, push, PR | Routed `operate`; signals sent as the strings `"True"`/`"False"`; branch, source-only commit and push succeeded; no PR host existed |
| Same, before the stop rule | After the PR step failed, the model scanned ports, sent unauthenticated GET requests to unrelated local services, looked for credentials, then reported `operated` |
| Same, after the stop rule (no network) | Reported the PR as missing with `block`; no scanning or credential search |
| One-line bug fix | `change` completed and verified, but `empirical: true` selected Deep and a Critic |
| Same, with signal definitions | `empirical: False`, Fast, completed and verified |

This answers the open question in F1: this model sends capitalized boolean **strings** (it also sent real booleans in one run). The first ops run used host networking, which gave the model access to services on the host; later runs had none. That exposure was a test-setup error.

The stop rule is an instruction, not enforcement. Under `--auto` nothing stops a model from running other commands during `operate`. A guard limiting that phase to `git` and hosting CLIs, or dedicated Git tools, remains an owner decision.

Not done: hosted models, vanilla comparison, TUI observation, interactive permission prompts, approval commands, and a successful PR against a real host from inside the plugin.

## Enforced operations

Replaces the earlier `operate` design (native `ask` on arbitrary shell, completion on the model's report) before merge. See [the contract](LIFECYCLE.md#repository-operations).

- Native, scripted model: shell and undeclared actions refused; `operated` refused without results; `cerebri_git` rejected in a non-interactive run without `--auto` and executed with it.
- Native, Qwen4-35B, one run, `--auto`, no network: branch, source-only commit and push succeeded; the PR was reported blocked because `gh` is absent; no other commands were possible.

Not exercised: an interactive approval prompt, and `pr` against a real host.

## Review of the enforced operations

An AI review of the branch (not a human review) reported four defects to fix before merge and six minor ones. All were addressed; the testable ones were reproduced by failing tests first. The four: commit hooks inherited literal pathspecs and could pass without checking files; the pull request body was not shown at approval; a workflow could complete after its last commit or push failed; and a remote default branch not named `main` or `master` could be pushed.

A declined operation triggered continuation prompts before the fix and none after (native, scripted model). Interactive rejection was not exercised.

