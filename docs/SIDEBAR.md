# Sidebar (Operation Cerebellum)

OpenCode loads the package's `./tui` entry in `sidebar.content`. Restart after changing the plugin. Narrow terminals may hide the sidebar.

Cerebri does not force steps, so the sidebar reports what the host observed. It never infers a pass, a phase or an approval.

```
Cerebri
Active cerebri · running
Waiting for you: shell
Model local/qwen
Branch feat/importer
Skills loaded understand, plan, implement
Tools 14 (edit 6, shell 4, read 3)
Tokens 12.3k in / 2.1k out · $0.04
critic · finished
```

| Line | Source | Notes |
| --- | --- | --- |
| Active / status | root session agent and run status | Shows Build too after switching |
| Waiting for you | pending native permission requests for the root and its specialists | Action name only, never the command or paths |
| Running | latest assistant message's running tool | Name only, never input or output. Hidden while waiting |
| Model, Branch | root session model, VCS branch | Omitted when the host gives none |
| Skills loaded | `cerebri-*` skill messages in the root session | Loading a skill is not proof its steps were done |
| Tools | tool calls in the root session by name, top three | |
| Tokens, cost | root session usage | Specialist usage is not added |
| Specialist rows | child sessions in the same directory | running, idle, finished, failed or stopped from the host's session outcome. A critic row means a critic ran, not that it approved |

Selecting a child session keeps the root context. Another directory or a missing session hides the section. Missing facts are omitted, not guessed. The view only reads host data: no RPC, stored snapshots, message text, model calls or controls, and titles, prompts, tool input and output and file paths never leave `plugin/view.js`. Use OpenCode to switch agents or cancel.

Verified on OpenCode 2.5.1 on Linux, 170 columns, with a scripted model: the rows for active agent, pending shell approval, branch, skills loaded, tool counts and model rendered in the real TUI. Native runs found two bugs the unit tests missed (branch shape, skill-load source), now fixed and covered. Not verified: specialist rows and outcomes, token and cost rows (the scripted model reports no usage), session switch, reconnect, narrow terminal, Windows, real models. Repeat the [native matrix](OPERATION-SIMPLIFICATION.md#native-interaction-acceptance-matrix) before qualification.
