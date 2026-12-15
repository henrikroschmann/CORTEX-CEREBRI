# Continuous integration and package build

The [Cerebri CI workflow](../.github/workflows/ci.yml) runs on pushes, pull requests and manual dispatch with Ubuntu 24.04, Node pinned through .node-version (22.19.0), commit-pinned actions, read-only repository permissions, no model credentials or publishing, and a 15-minute timeout.

## Build locally

Requires Node >=22.19.0 and npm. Use `npm ci --ignore-scripts` when a reviewed lock is committed; otherwise resolve with `npm install --ignore-scripts --engine-strict`.

    npm run check
    npm test
    npm run build

The build uses native npm pack (no transpiler or bundler), parses the manifest, verifies the required inventory and hashes the tarball. Outputs in dist/:

- henrikroschmann-cortex-cerebri-0.2.0-alpha.1.tgz
- pack.json
- SHA256SUMS

Use `npm run build -- /absolute/output-directory` to choose another destination. The build stages output in a temporary directory, moves only validated artifacts, and removes staging on failure. Output filenames are versioned; do not mistake an older retained artifact for a successful current build. Check the command exit status and checksum. dist/, node_modules/ and tarballs are ignored by Git. npm lifecycle scripts are disabled in dependency install and pack.

## CI gates

1. Install exact direct @opencode/plugin 2.5.1 with scripts disabled and strict Node engines. Use npm ci with a committed lock if available; otherwise generate one and retain it.
2. Run syntax checks and the complete Node suite.
3. Run the same package build as local development, requiring all plugin and sidebar modules, eight skills, sixteen references and notices while excluding tests, evaluator docs and secrets.
4. Install the actual tarball in a clean consumer with strict engines, import the public entrypoint using the installed SDK, and test native registrations, model configuration, alias forwarding, reference availability and cleanup.
5. Check the checksum and upload the tested tarball, manifest, checksum, build identity and resolved build/consumer locks for 14 days.

Registration editors and session delivery are simulated. No live OpenCode host, model or security boundary qualification is implied.

## Reproducibility and promotion

`package-lock.json` is committed and CI installs with `npm ci`, so transitive versions are fixed. Node version and the direct SDK are pinned and engine checks are strict. A strict install that fails on dependency drift should be investigated, not bypassed. Review the lockfile diff in any change that touches it.

Use the stable check name **Build and orchestration** as a required PR check after successful qualification, with owner/admin authorization. Native OpenCode 2.5.1 qualification remains a separate gate described in [Operation Simplification](OPERATION-SIMPLIFICATION.md#native-interaction-acceptance-matrix). M1.3 is still blocked.

## Distribution

CI is callable by the manual release workflow, which publishes only the exact tested artifact using a separate write-permission job. Regular CI never publishes. See [distribution](DISTRIBUTION.md) for registry, release authorization and recovery.
