# Native candidate evidence

Compared with PR #12 at 52f1d3775e0b0bfbb2602b0a7c8b67d239fc1d8a on Linux x64, Node 24.22.3 and npm 11.19.1. Use separate checkouts, count physical lines with wc -l over core, plugin and tui source files, and compare npm pack --dry-run --json. Tests and build scripts are excluded from runtime lines.

| Surface | Alpha checkout | Candidate |
| --- | ---: | ---: |
| Runtime lines | 1554 | 204 |
| Direct dependencies / optional UI peers | 1 / 3 | 1 / 3 |
| Custom tools / execution hooks | 6 / 6 | 0 / 0 |
| RPC methods / commands | 1 / 8 | 0 / 4 |
| Compressed bytes | 54982 | 24145 |

The remaining server code registers native skills, agents and prompt shortcuts. The TUI projects native session facts into display lines. No additional authorization mechanism runs in either entry point.

## Local observations

- Syntax checks, five Node tests, exact 32-file build inventory and SHA256SUMS verification passed. Tarball SHA-256 was 28b760eedc17ac900f521404588bb8262b2094bfc086826f3eceb15de4a73ca0. A separate clean consumer installed the tarball with strict engines and scripts disabled. All three packed registration tests passed.
- The OpenCode 2.5.1 Linux x64 release archive matched SHA-256 44fb9fb3de611c98ea42a1f5b5fc016952044f69afafd392b86f867b64291def. Used a temporary home, disposable Git root with an empty baseline commit, local installed package path and defaultAgent enabled. Standalone debug agents listed Build, Cerebri and three specialists.
- A loopback OpenAI-compatible scripted provider (mock/m) requested the native skill tool with id cerebri-implement. Initially a separate read of a packaged reference failed with external_directory denied. The final package includes both articles when the corresponding skill loads. Repeating the native run returned both articles in one completed skill call and the scripted terminal reply. No external read permission was added.
- Reopened that session with opencode --standalone --session in a 180 × 55 pseudo-terminal. The sidebar rendered Active cerebri · idle and Model mock/m. Terminal exit code was zero.

These observations cover loading and a single synthetic interaction. They do not measure model judgment. The rest of the [native matrix](OPERATION-SIMPLIFICATION.md#native-interaction-acceptance-matrix), representative models, owner platform, independent review and comparative evaluation remain outstanding. M1.3 remains blocked.
