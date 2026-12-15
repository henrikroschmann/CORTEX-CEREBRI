# Cortex Cerebri

**Think deeper. Build less. Prove more.**

Cerebri is a lead engineer for OpenCode 2.5.1. Ask a question and get a direct answer. Ask for a fix and the lead looks for existing behavior to reuse, reproduces the problem and checks the smallest complete change. For substantial work an independent critic examines the final diff and asks what can still be removed.

This is the [Operation Simplification](docs/OPERATION-SIMPLIFICATION.md) alpha. See [package.json](package.json) for the version in this checkout. It is guidance and a sidebar on top of OpenCode, not a workflow engine: nothing forces a step to happen, so the sidebar shows what actually did. Earlier `0.1.0-alpha.3.x` builds were a managed lifecycle and behave differently. Native qualification and independent review remain open.

## Work with the lead

Select `cerebri` or use `/cerebri`. The lead adapts the effort as it learns more.

- **Fast** — Answer a question or make a local change with a focused check.
- **Standard** — Trace callers, plan small slices, test the change and challenge the result.
- **Deep** — Compare designs, test failure and security boundaries and gather stronger evidence for consequential work.

Try `/cerebri-plan Trace why the importer duplicates rows. Propose a regression test.` Follow up with “Implement the first fix and leave the schema alone.” The lead reuses the plan. Use `/cerebri-review` for findings only or `/cerebri-perf` for a measured performance investigation. These are prompt shortcuts. Plan and review scope relies on agent behavior. Use native permissions for enforced restrictions.

The lead is the only Cerebri writer. An investigator traces causes, an architect compares options and a critic independently checks requirements, failure cases and unnecessary complexity. Give the critic the actual diff and check results. Missing required evidence blocks a positive verdict. OpenCode handles permissions, Git via native tools, agent switching, cancellation and recovery. CI and human decisions remain authoritative.

Eight native skills cover Understand, Investigate, Design, Plan, Implement, Diagnose, Verify and Challenge. Loading one skill brings its two focused references with it, even when the package is outside the workspace. The approach draws on Ponytail for reuse, Superpowers for the flow from understanding through tested slices, Thermonuclear for the final simplification pass, Pstack for measurement and ECC for targeted security and verification ideas. See [upstream analysis](docs/UPSTREAM-ANALYSIS.md) and [notices](THIRD_PARTY_NOTICES.md).

## Try this checkout

Use Node 22.19.0 or newer. From this checkout run the following.

```sh
npm ci --ignore-scripts --engine-strict
npm run check
npm test
npm run build
```

Merge the plugin entry from [examples/opencode.json](examples/opencode.json) into a disposable project's configuration with the absolute checkout path. Keep the checkout outside the project. Use a synthetic Git fixture with an initial commit and an approved model. Restart OpenCode. Omit default settings to keep Build as your usual agent. Optional `models` maps registered agent IDs to `provider/model[#variant]` strings. The [sidebar](docs/SIDEBAR.md) loads from the same package and shows what happened: pending approvals, running tool, skills loaded, tool counts, tokens and specialist outcomes.

## Moving from alpha.3

Finish or stop active work. Preserve your branches, dirty files, previous package and configuration. Remove autoContinue, reserved implementer model settings and shortcuts for managed approval, status, resume and cancel. Point the plugin at this checkout and start a fresh native session. Old workflow storage stays untouched and unused. To roll back, restore the previous package and configuration and restart in a fresh session. The old lifecycle documentation lives in that version's tag (`v0.1.0-alpha.3.7`), not in this tree.

## Optional Plannotator review

See the [OpenCode 2.5.1 configuration example](examples/plannotator.json). Merge entries into your existing configuration only if you trust the installed Plannotator integration. Its default plan-agent workflow hides submit_plan from the Cerebri lead. The example uses Plannotator's all-agents workflow, which also affects other primary agents. The native permission entry grants only the Cerebri lead access to submit_plan among the Cerebri roles. Keep the current agent when approving. Specify whether to implement after approval.

The lead requests native shell permission for tests and Git. Plan approval grants no shell permission. Specialists have read, glob, grep and selected skill permissions. Preserve native restrictions when customizing agents. Environment file read denials do not sandbox approved shell commands or guarantee that searches cannot reveal secrets. Keep credentials outside the fixture.
