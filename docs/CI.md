# Continuous integration

The [Cerebri CI workflow](../.github/workflows/ci.yml) runs on pushes, pull requests and manual dispatch. It uses Ubuntu 24.04 and Node 22.16.0, with read-only repository permissions, commit-pinned actions, no model credentials, no publishing, and a 15-minute timeout. A failure in any step fails the job; no continue-on-error gates.

## What is built and tested

1. Install the exact direct SDK dependency @opencode/plugin 2.5.1 with scripts disabled. If a checked-in lock is present, npm ci uses it; until one is committed, resolve a lock then use npm ci and retain the resolved lock with the artifact.
2. Run syntax checks and the entire native Node test suite, including real Git fingerprint and existing lifecycle, knowledge and adapter tests.
3. Build the actual npm tarball (plain ESM needs no transpilation). Validate every required core/plugin module, skill, reference and notice is packaged and exclude evaluator docs and test material.
4. Install that tarball into a clean temporary consumer, import its public entrypoint with the actual installed SDK and run a complete deterministic orchestration test. Git repository, candidate fingerprints, source writes and foreground subprocess exit codes are real; host sessions, hooks, reviewer verdicts and model decisions are simulated. The fixture checks discovery/plan permissions, failed check feedback, fresh candidate, independent critic identity, review rework, stale reviewer rejection, waiting for background work, and final gate completion.
5. Upload the tested tarball, SHA-256 manifest, pack inventory, commit/runtime identity and both dependency lockfiles for 14 days. The build never publishes to npm or deploys.

A green job means the package built, imported with the actual SDK, and these checks passed. It does NOT prove native OpenCode host activation, actual LLM tool selection, independent review quality, full security isolation or M1.3 baseline qualification.

## Local equivalent

    npm install --ignore-scripts --no-audit --no-fund
    npm run check
    npm test
    npm run build

For the isolated consumer smoke follow the workflow steps. Do not execute evaluator-only artifacts in agent workspaces.

## Reproducibility and promotion

No committed lockfile exists at initial CI creation. The direct SDK and Node are pinned; transitive resolution is not immutable across runs until a reviewed package-lock.json is committed. CI retains both actual resolved locks for inspection. Commit a reviewed build lock from a successful trusted run and keep npm ci as the enforced installation path. The consumer lock is separately retained because its dependency tree may differ.

Use the stable check name **Build and orchestration** as a required PR check after the first successful run. Branch protection is an owner/admin setting, not changed by this PR. Native OpenCode 2.5.1 runtime qualification remains a separate release gate documented in LIFECYCLE.md; it must not be relabeled as satisfied by this simulated-host suite.
