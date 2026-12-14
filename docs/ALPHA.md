# Cerebri 0.1.0-alpha.3.8 — managed lifecycle candidate

> Historical alpha instructions. Use the [candidate guide](../README.md) for this checkout.

Experimental candidate; native-host qualification remains pending. Alpha.3.6 adds confirmed Git operations without the engineering lifecycle and keeps the request prefix stable for model caching; alpha.3.5 fixed user-request handoff and execution of unchanged plans; earlier revisions fixed concurrent validation and discovery. Owner authorized the candidate implementation while M1.3 remains blocked. No engineering superiority or production safety claim.

## Install a published package

Follow [distribution instructions](DISTRIBUTION.md) after the release succeeds. The source checkout instructions below remain available for development.

## Install in a disposable OpenCode V2 project

Prerequisites: OpenCode 2.5.1, Node 22.19.0+, npm, Git, trusted clone of this branch, approved provider configuration. Use a disposable Git repository with an existing HEAD, no credentials or production data, no competing plugins/skills or evaluator docs. Disable Superpowers and other workflow bootstraps for the Cerebri candidate. Do not change global config until smoke checks pass.

1. Clone the repository outside the target project; verify the intended commit. Run npm install --ignore-scripts --engine-strict, npm run check, npm test and npm run build. If a reviewed package-lock.json is present use npm ci instead. The direct SDK is pinned; transitive lock commitment remains pending. Build output is dist/ (tarball, pack.json, SHA256SUMS). Use npm run build -- /absolute/output-directory for an alternative destination.
2. In the disposable project's opencode.json, merge [the sample](../examples/opencode.json), replacing the absolute package path. Do not overwrite existing configuration. defaultAgent is opt-in. Start OpenCode at the target Git root.
3. Confirm five roles, eight namespaced skills, six tools (cerebri_route, cerebri_step, cerebri_review, cerebri_status, cerebri_knowledge, cerebri_git), and eight commands. Verify allowed knowledge retrieval and denial for an unrelated role. The implementer remains registered but is reserved/read-only in this alpha.
4. Start a fresh session with /cerebri <request>; exercise the full managed flow on a tiny task. The first regular prompt with Cerebri selected should also start the workflow; explicitly verify this in the host, including default-agent selection. If normal prompt admission does not create a lease, use the explicit command and report the mismatch.
5. Follow the [lifecycle smoke checklist](LIFECYCLE.md#native-host-qualification-checklist). Do not relax permissions to force success. Use a separate sandbox for untrusted code.
6. Rollback: remove only the plugin entry and default-agent selection added for this experiment, restore prior config and restart. No install script changes global files.

Optional options.models maps exact role IDs (cerebri, cerebri-architect, cerebri-investigator, cerebri-implementer, cerebri-critic) to provider/model#variant. Otherwise leave unset for host defaults/inheritance. Primary model selection is host-owned. Keep models matched for methodology comparison. options.autoContinue=false disables automatic incomplete-flow steering; ready-state completion still uses the host idle hook.

## Capabilities

- Eight original skills and sixteen focused references; role-checked cerebri_knowledge retrieves one topic. [Synthesis and pinned upstream sources](KNOWLEDGE-SYNTHESIS.md).
- One primary engineer; optional read-only architect/investigator, independent critic. No multiwriter implementation in alpha.3.
- Deterministic phase transitions, plan/approval gates, observed foreground shell exit evidence, fresh reviewer identity, bounded feedback and restart-safe replan.
- Persistent plugin storage; no separate scheduler or database. Scope semantics and check adequacy remain engineering judgment; native policy is not an OS sandbox.
- Volatile tool receipts are advisory and separate from the persisted workflow verdict.

Read [Operation Lifecycle](LIFECYCLE.md) for precise behavior, command usage, limitations and native host tests. Earlier alpha.1 and alpha.2 verification records are historical. The [historical verification record](LIFECYCLE-VERIFICATION.md) documents component checks. [CI](CI.md) records the successful alpha.3 full Node suite and packed orchestration smoke; alpha.3.1 requires its own CI result. Neither verifies live model or host execution.

No upstream package installed or skill file copied wholesale. Selected MIT notices retained in THIRD_PARTY_NOTICES.md; full distribution audit and license selection pending. Package uses scoped GitHub registry metadata and UNLICENSED pending license selection. Publication is an explicit release action. M1.3 baseline remains blocked.

Ordinary conversational follow-ups now create a new request at the primary context boundary. See [conversational handoff](LIFECYCLE.md#conversational-handoff-alpha35). The exact native host behavior is still a qualification gate.
