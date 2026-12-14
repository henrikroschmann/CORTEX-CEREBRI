# Sidebar (Operation Cerebellum)

> **0.2 target:** keep the existing native sidebar, slot, packaging and view/model separation. Replace managed lifecycle data with native session/model/team/run facts and explicitly advisory progress, never a gate. See [Operation Simplification](OPERATION-SIMPLIFICATION.md#keep-operation-cerebellum-native-tui). Existing alpha behavior below is not yet migrated. Approval, rollback and reassignment RPC controls are out of scope; use native controls.

A read-only Cerebri section in the OpenCode sidebar. Phases 1 and 2 of the brief; controls wait for owner review.

## Install

Nothing extra. A package listed under `plugins` in `opencode.json(c)` has its `./tui` entry loaded by the CLI. Update the version and restart OpenCode. The host hides the sidebar on narrow terminals.

## What it shows

Captured from the OpenCode 2.5.1 TUI, 170 columns, scripted model:

```
Cerebri
approval
change · deep profile
Lead mock/m
✓ discover
✓ plan
● approval
○ implement
○ validate
○ challenge
○ completed
Reply approve in the chat
or /cerebri-cancel
Checks 0/1
  ○ unit
Review required
```

Also: blocking reason and how to continue, recovery needed, review verdict, continuation and fix counters, active Cerebri specialists, and "Not gating" when the session's agent is not `cerebri`. Sessions Cerebri does not manage show nothing.

A blocked or paused workflow does not record where it stopped, so no step is ticked.

## Compatibility report (SDK and host 2.5.1)

| Capability | Finding |
| --- | --- |
| `./tui` package export, `.tsx` | Loaded by the host without a build step; `@opentui/solid` and `solid-js` come from the host |
| `context.ui.slot({append: "sidebar.content"})` | Works |
| `ctx.rpc.register` / `context.client.rpc` | Works. In the SDK types; not covered by the public plugin pages |
| RPC events | Work: with the run-status refetch removed, the sidebar still updated |
| `sidebar.footer`, `session.panel`, dialogs, keymap | Present in the types; not used or tried |
| `context.data.session` | Agent, model, root, family and run status |

## RPC contract (`plugin/rpc.js`)

Namespace `cerebri`.

- `snapshot({sessionID})` returns `{version: 1, sessionID, agent, managed, workflowID, revision, phase, path, intent, profile, reason, approvalPending, checks: [{id, status}], review, continuations, remediations, verified, needsRecovery}`. A child session resolves to its root. A session of another repository location returns `managed: false`.
- event `changed({sessionID, revision})`, emitted after each persisted transition. It carries no workflow content.

Fields are picked one at a time: plan text, discovery notes, check commands and output stay on the server. `reason` is cut to 300 characters and may quote model or host error text. Anyone who can reach the OpenCode server can call `snapshot`, as they can already read the session.

## Verified, and not

Verified on a real 2.5.1 host: rendering, live update through events, the approval state, and typed `approve` in the TUI, and that the 9 model requests of a session are identical with and without the sidebar. Unit tests cover the snapshot fields, location scoping, revisions and each display state.

Not verified: Windows, a narrow terminal, switching sessions, reconnecting, a running specialist, a model on a real provider, and OpenCode versions other than 2.5.1.

## Next, after review

1. Try it on Windows in real use; adjust what is shown.
2. `/cerebri-status` detail in a `session.panel`, still read-only.
3. Controls, starting with approve and cancel. These need an answer first: the RPC caller is not proven to be a person, so RPC access alone must not authorize anything. Requests would carry `workflowID` and `revision` and be refused when stale.

Model reassignment and phase rollback are not planned until the gates themselves stop trapping requests.
