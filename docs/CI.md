# Continuous integration and package build

The [Cerebri CI workflow](../.github/workflows/ci.yml) runs on pushes, pull requests and manual dispatch with Ubuntu 24.04, Node pinned through .node-version (22.19.0), commit-pinned actions, read-only repository permissions, no model credentials or publishing, and a 15-minute timeout.

## Build locally

Requires Node >=22.19.0 and npm. Use `npm ci --ignore-scripts` when a reviewed lock is committed; otherwise resolve with `npm install --ignore-scripts --engine-strict`.

    npm run check
    npm test
    npm run build

The build uses native npm pack (no transpiler or bundler), parses the manifest, verifies the required inventory and hashes the tarball. Outputs in dist/:

- henrikroschmann-cortex-cerebri-0.1.0-alpha.3.2.tgz
- pack.json
- SHA256SUMS

Use `npm run build -- /absolute/output-directory` to choose another destination. The build stages output in a temporary directory, moves only validated artifacts, and removes staging on failure. Output filenames are versioned; do not mistake an older retained artifact for a successful current build. Check the command exit status and checksum. dist/, node_modules/ and tarballs are ignored by Git. npm lifecycle scripts are disabled in dependency install and pack.

## CI gates

1. Install exact direct @opencode/plugin 2.5.1 with scripts disabled and strict Node engines. Use npm ci with a committed lock if available; otherwise generate one and retain it.
2. Run syntax checks and the complete Node suite.
3. Run the same package build as local development, requiring all core/plugin modules, eight skills, sixteen references and notices while excluding tests, evaluator docs and secrets.
4. Install the actual tarball in a clean consumer with strict engines, import the public entrypoint using the installed SDK, and execute deterministic orchestration: discover/plan permissions, real failed subprocess, correction and fresh fingerprint, simulated Critic finding, rework and revalidation, stale reviewer rejection, waiting for outstanding work, completion.
5. Check the checksum and upload the tested tarball, manifest, checksum, build identity and resolved build/consumer locks for 14 days.

Real Git, file writes and subprocess exits are exercised. Host session/hook delivery, reviewer verdicts and model decisions are simulated. No live OpenCode host, model or security boundary qualification is implied.

## Historical observed evidence (alpha.3)

The [main run 49088227216](https://github.com/henrikroschmann/CORTEX-CEREBRI/actions/runs/49088227216) at commit `78a938332a53d92e86959f2e955c42c604bf5915` completed successfully on 2026-12-13. Job 150998577784 reported 54/54 Node tests, 1/1 packed orchestration test, 34 packaged files (33 required), and successful artifact upload. Artifact 16664989092 was downloaded and its ZIP SHA-256 matched GitHub metadata; the contained tarball matched its SHA256SUMS (658925798030d5036a814c2eac4a6588ca76df2d254342e9269e1ecbc40fc7ce). This is historical evidence for alpha.3, not the new revision.

The run emitted EBADENGINE warnings: @effect/platform-node 4.1.0, @effect/platform-node-shared 4.1.0 and undici 8.14.1 required Node >=22.19.0 while CI used 22.16.0. Alpha.3.1 aligns the engine declaration and CI pin and enables strict enforcement in repository and consumer installs. The old build itself did not fail. Deprecation warnings in upstream transitive dependencies also remain; do not silently override upstream dependency contracts.

## Reproducibility and promotion

No committed lockfile exists yet. The prior successful artifact contains build and consumer locks; review and commit a build lock before claiming immutable transitive resolution. CI retains newly resolved locks; it does not write to the repository or publish. Node version and direct SDK are pinned, but transitive versions can change without a checked-in lock. A strict install can fail on future dependency drift, which should be investigated rather than bypassed.

Use the stable check name **Build and orchestration** as a required PR check after successful qualification, with owner/admin authorization. Native OpenCode 2.5.1 qualification remains a separate gate in [LIFECYCLE.md](LIFECYCLE.md). M1.3 is still blocked.

## Alpha.3.2 distribution

CI is callable by the manual release workflow, which publishes only the exact tested artifact using a separate write-permission job. Regular CI never publishes. See [distribution](DISTRIBUTION.md) for registry, release authorization and recovery. The earlier alpha.3 and alpha.3.1 evidence is historical; scoped package import and build must pass fresh CI.
