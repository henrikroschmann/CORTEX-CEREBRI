# Cerebri 0.1.0-alpha.2 — first native integration

Status: experimental branch, not published, not host-qualified. The owner authorized implementation while M1 remains blocked. This is a candidate for later comparative evaluation, not evidence that Cerebri is better.

## Install in a disposable OpenCode V2 project

Prerequisites: OpenCode 2.5.1, Node 22+, a trusted clone of this branch, approved provider configuration. Use a disposable repository with no credentials, no production data, no competing plugins/skills or evaluator docs. Disable Superpowers and other workflow bootstraps for the Cerebri candidate. Do not modify the global configuration until the smoke checks pass.

1. Clone the alpha branch outside the target project; verify its commit. Run npm install --ignore-scripts in the clone (SDK is pinned, transitive lock not generated here), npm test and npm run check. Inspect dependency/lock changes before trusting them.
2. In the disposable project's opencode.json, merge the sample examples/opencode.json, replacing the absolute package path. Do not overwrite existing config. The plugin registers the five agents and eight namespaced skills. defaultAgent is opt-in; explicit config also selects Cerebri.
3. Start OpenCode, verify version and list available agents/skills/commands. Confirm all eight cerebri-* skills and five roles are present once. Start a new session; existing sessions retain their chosen agent. Use /cerebri with a small task. Verify actual route tool and native subagent behavior via host traces. No automatic external actions.
4. Try /cerebri-plan and /cerebri-review in disposable projects. Verify read-only route prevents lead edit/shell and critic cannot edit, run shell or launch children. Test external path, Code Mode, MCP, secret reads, session overrides, tool hooks, new turns and native subagent completion. Do not run sensitive or destructive probes on a real project. Report host mismatches, don't weaken permissions to make a smoke pass.
5. Rollback: remove only the plugin entry and default-agent selection added for this experiment, restore prior config and restart. No install script changes global files.

Optional options.models maps exact role IDs (cerebri, cerebri-architect, cerebri-investigator, cerebri-implementer, cerebri-critic) to provider/model#variant. Otherwise leave unset for host defaults/inheritance. Primary session model selection remains the host's responsibility. Do not introduce mixed models into methodology comparison.

## Implemented behavior

- Eight standalone original Markdown skills, registered on demand, no external skill dependencies. Role prompts and contracts are in core/policy.js, not duplicated in agent Markdown files.
- Five native agent roles; explicit allowlists and permission hook. Reviewer/architect/investigator deny write, shell, delegation, MCP and external-directory actions. Lead and worker shell requires user approval. Agent-provided classification controls lead write/shell and allowed native specialists; it is not owner authorization or a security boundary. Unknown actions are denied for Cerebri roles; unrelated agents untouched. Worker scope is instruction-level, not a path sandbox.
- cerebri_route classifies fast/standard/deep based on explicit structured facts; read-only cannot become writable or risk downgrade in same tracked turn. Native role delegation remains model-driven, not a mandatory scheduler. The route decision suggests required review; it does not force the model to request it or prevent a false textual claim. Lead must call route before edits or shell. Route state resets on prompt and is bounded, in-memory only; restart/eviction loses state, requiring classification again. Child sessions do not share parent's receipt list. A background child must finish before the lead can claim its work is done.
- cerebri_status returns bounded tool receipts without command input/output. A completed receipt does not prove a command succeeded or a test passed. Status explicitly returns verified=false. /cerebri-status captures prior status before sending a new prompt; the prompt hook resets current in-memory state. Command wrappers preserve attachments and delivery, switch selected agent using native API.
- Permission rules deny Code Mode and external directories, allow named skills only. Shell still has host authority; OS containment is mandatory for untrusted code. Permission hooks may be affected by other plugins or absent agent identity; use isolated config and validate actual host behavior. Sensitive file patterns are basic guards, not comprehensive secret detection. No unsupported API claims.

## Verification

The dependency-free contract suite exercises actual core/adapter functions with mocked native registration/hook interfaces: risk classification, escalation, session isolation/eviction, permission policies, roles/skills/commands, model overrides, attachment preservation and rollback. It is not a real SDK integration test. A code-mode execution ran the same authored functions and mock test cases prior to commit; see docs/ALPHA-VERIFICATION.md. Run npm test locally to exercise the emitted modules. No OpenCode binary, real model, installed SDK, full OS sandbox, artifact-bound approvals, live plugin loading, baseline or comparative results verified in this environment. No npm lock generated; full transitive dependency reproducibility pending.

## Research attribution

Original skill prose and implementation were authored for Cerebri, informed by the architectural ideas in Matt Pocock's skills, Superpowers, Ponytail, Pstack and Thermos. See UPSTREAM-ANALYSIS.md for upstream links. No upstream package installed or skill file copied. License/notice audit is required before public distribution. Package private=true; no publication.

Pinned host contract references: [server plugin API](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/services/site/src/docs/content/build/plugins/server.mdx), [plugin loading](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/services/site/src/docs/content/build/plugins/index.mdx), [permissions](https://github.com/anomalyco/opencode/blob/d98c6c183c72d0f9aa66108721b2a27c04936df2/services/site/src/docs/content/permissions.mdx). Native SDK contract inspected at exact commit; no SDK typecheck or runtime test performed.


## Alpha.2 knowledge expansion

Eight expanded skills and sixteen on-demand references. The third tool, cerebri_knowledge, accepts an exact topic ID and checks role access. No automatic reference injection; source notices and pins in [knowledge synthesis](KNOWLEDGE-SYNTHESIS.md). Verify real host registration, allowed retrieval and denial for an unrelated role before use. Run npm test and npm run check; see [knowledge verification](KNOWLEDGE-VERIFICATION.md). Earlier alpha.1 verification is historical. No benchmark or host qualification claim.
