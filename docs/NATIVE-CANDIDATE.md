# Native candidate evidence

Compared with PR #12 at 52f1d3775e0b0bfbb2602b0a7c8b67d239fc1d8a on Linux x64, Node 24.22.3 and npm 11.19.1. Use separate checkouts, count physical lines with wc -l over core, plugin and tui source files, and compare npm pack --dry-run --json. Tests and build scripts are excluded from runtime lines.

| Surface | Alpha checkout | Candidate |
| --- | ---: | ---: |
| Runtime lines | 1554 | 204 |
| Direct dependencies / optional UI peers | 1 / 3 | 1 / 3 |
| Custom tools / execution hooks | 6 / 6 | 0 / 0 |
| RPC methods / commands | 1 / 8 | 0 / 4 |
| Compressed bytes | 54982 | 24540 |

The remaining server code registers native skills, agents and prompt shortcuts. The TUI projects native session facts into display lines. No additional authorization mechanism runs in either entry point.

## Local observations

- Syntax checks, seven Node tests, exact 32-file build inventory and SHA256SUMS verification passed. Tarball SHA-256 was 3bf8ada3806208fed45a8bc6c9d251e0510b8c8da2e4e9328183ad5146747e1d. A separate clean consumer installed the tarball with strict engines and scripts disabled. All five packed registration tests passed.
- The OpenCode 2.5.1 Linux x64 release archive matched SHA-256 44fb9fb3de611c98ea42a1f5b5fc016952044f69afafd392b86f867b64291def. Used a temporary home, disposable Git root with an empty baseline commit, local installed package path and defaultAgent enabled. Standalone debug agents listed Build, Cerebri and three specialists.
- A loopback OpenAI-compatible scripted provider (mock/m) requested the native skill tool with id cerebri-implement. Initially a separate read of a packaged reference failed with external_directory denied. The final package includes both articles when the corresponding skill loads. Repeating the native run returned both articles in one completed skill call and the scripted terminal reply. No external read permission was added.
- Reopened that session with opencode --standalone --session in a 180 × 55 pseudo-terminal. The sidebar rendered Active cerebri · idle and Model mock/m. Terminal exit code was zero.

The single-skill and sidebar probes above used the initial candidate at cfa10cd. The following checks used the revised package. They do not measure model judgment. The rest of the [native matrix](OPERATION-SIMPLIFICATION.md#native-interaction-acceptance-matrix), representative models, owner platform, independent review and comparative evaluation remain outstanding. M1.3 remains blocked.

## Practical Plannotator regression

Used OpenCode 2.5.1 and @plannotator/opencode 0.29.31 on Linux with the [example settings](../examples/plannotator.json), both packages installed by local path, Cerebri selected as default, a temporary home and a scripted loopback OpenAI-compatible provider (mock/m). No auto-approve flag. The test driver submitted the synthetic decision through Plannotator's embedded review API. It did not use a human-operated Inbox.

1. With the default Cerebri permissions, the Plannotator reminder appeared but submit_plan was absent. Adding only the lead's native submit_plan permission exposed the tool. A separate noninteractive run with the initial candidate stopped on shell permission rejection after plan approval. No test or commit ran in that attempt.
2. Started a fixture session and resumed the same ID in the terminal. The lead read value.cjs and submitted one plan. Plannotator returned Plan approved! once. The next tool edited the export from 1 to 2. No replan or switch was requested.
3. Selected Allow once for node test.cjs && git diff -- value.cjs. The diff was returned, demonstrating the test exited successfully. The critic received the requirements and diff. Its available tools were glob, grep, read and skill. It read the implementation and test. The first exploratory script requested a commit before the background result arrived. On the revised run the script waited, and the lead received the critic result before requesting the commit.
4. Selected Allow once for git commit scoped to value.cjs. Fixture commit fb0ebf9 changed only that file. Unrelated untracked work remained. The terminal reported the test, critic result and commit. The provider scripted the ordering and verdict. This tests transport and native authorization, without establishing how a reasoning model would behave.
5. In separate sessions the native skill tool delivered all eight IDs and all sixteen distinct installed reference bodies exactly once. A read of a synthetic .env returned permission.rejected. These are specific observations, not proof of filesystem isolation.

Still open are human Inbox approval and clarification, independent model and human review, denial of a push, remaining native matrix cases and other platforms. None of these probes used comparative cases or graders.

## Update after owner review

The sidebar now also shows pending approvals, the running tool, loaded skills, tool counts, usage and specialist outcomes, all from host data ([SIDEBAR.md](SIDEBAR.md)). `package-lock.json` is committed. Environment files can no longer be edited by Cerebri agents either, and `tests/permissions.test.js` checks the rule structure. These changes have unit tests only. They have not been run in a native host.
