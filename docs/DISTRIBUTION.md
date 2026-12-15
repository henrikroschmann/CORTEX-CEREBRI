# Distribution and releases

> Historical alpha instructions. Use the [candidate guide](../README.md) for this checkout.

Package: `@henrikroschmann/cortex-cerebri`. Registry: https://npm.pkg.github.com. Candidate version: `0.1.0-alpha.3.8`. This is a package-distribution candidate; availability must be confirmed by a successful release run. The plugin runtime ID remains cortex-cerebri; the alpha.3.5 revision fixes conversational request handoff.

## Install on another machine after publishing

GitHub's npm registry requires authentication, including public npm packages. Create a classic GitHub personal access token with read:packages only (plus any repository access required by GitHub); use a short expiration. Do not commit credentials, paste tokens into agent prompts or grant write/delete scopes to consumer machines.

Add the following scope mapping to your user npm configuration (~/.npmrc on Linux/macOS); preserve existing entries:

    @henrikroschmann:registry=https://npm.pkg.github.com
    //npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}

Set GITHUB_PACKAGES_TOKEN securely in the environment of the OpenCode server (not in repository files or shell history). Confirm with npm view @henrikroschmann/cortex-cerebri@0.1.0-alpha.3.8 version. The pinned OpenCode version's registry/auth handling must be checked on the actual host; a successful npm query alone does not establish that the plugin loader honors the configuration.

Replace the old local-path plugin entry in OpenCode global config rather than add a duplicate. Example:

```json
{
  "plugins": [
    {
      "package": "@henrikroschmann/cortex-cerebri@0.1.0-alpha.3.8",
      "options": {
        "defaultAgent": true,
        "autoContinue": true
      }
    }
  ],
  "default_agent": "cerebri"
}
```

Restart OpenCode from a disposable Git root, check the plugin and run /cerebri-status and a small managed task. Exact version pins are recommended. Upgrade by replacing the pin and repeating the smoke; rollback by restoring the previous known-good pin or local path. Do not configure both versions simultaneously.

If registry installation is unsuitable, use a verified GitHub release tarball, install it with npm into a dedicated local directory, and configure the installed package's directory as a local plugin path. This avoids cloning; verify SHA256SUMS first. OpenCode plugin add does not accept tarball targets directly. Public Git repository installation is another fallback (when visibility is confirmed).

## Maintainer release procedure

1. Merge reviewed changes and ensure the main CI job passes.
2. On main, select Actions → Publish Cerebri alpha → Run workflow, enter the exact package.json version. CLI equivalent: gh workflow run release.yml --ref main -f version=0.1.0-alpha.3.8.
3. The workflow rejects non-main refs, forks, non-alpha versions and version/registry mismatches. It calls the existing CI workflow and uses the exact tested tarball from that run, not a second build. The publishing job has packages:write and contents:write; validation jobs have read-only repository permissions.
4. Publish using the repository GITHUB_TOKEN (no long-lived write token); verify registry integrity against the pack manifest, then create a GitHub prerelease and version tag with the tarball/checksum attached. Only the alpha npm distribution tag is used. Do not promote to latest until qualification.
5. Check the package and release pages and install the exact version on a second machine. A package version cannot be overwritten. If publication succeeds but prerelease creation fails, verify the registry digest and create the missing GitHub prerelease with the original successful artifact and commit; do not blindly rerun publication.

GitHub Packages defaults to private package visibility even if the linked repository is public. Review package settings and explicitly decide whether to make the package public; public visibility is irreversible. This workflow does not change repository or package visibility. The owner has authorized package distribution, not selection of a public source license: package metadata uses UNLICENSED pending an explicit license decision. Retain all third-party notices. Do not advertise as open source until the owner selects a license and completes the distribution audit.

A reviewed transitive lockfile remains outstanding. The release build records the resolved locks as CI evidence; no claim of identical future dependency resolution. The release does not establish live host qualification or engineering superiority.

References: [GitHub npm registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry), [OpenCode plugins](https://opencode.ai/docs/plugins), [CI](CI.md), [lifecycle](LIFECYCLE.md).
