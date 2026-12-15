# 0004 — Native read-only sidebar

Status: native read-only sidebar implemented in PR #11; owner confirmed retention on 2026-12-14. [ADR 0005](0005-engineering-intelligence-not-runtime.md) amends the lifecycle-backed state source for 0.2. Preserve the native UI and presentation separation; replace lifecycle state with native facts/advisory progress. Since 0.2 the sidebar has no RPC and no lifecycle: it reads native session data directly ([SIDEBAR.md](../SIDEBAR.md)). The decision below documents alpha.3 behavior.

## Context

The owner could not see which phase a request was in, what was waiting for them or why it stopped.

## Decision

Ship a `./tui` entry in the same package. It reads a whitelisted snapshot over plugin RPC and draws it in `sidebar.content`. The lifecycle stays the only state machine. No method changes state, and rendering sends nothing to a model or session.

The domain rules stay out of the view: `plugin/view.js` decides what may leave the server, `tui/model.js` turns it into lines, `tui/index.tsx` only draws.

## Alternatives

- Read state from conversation text or tool results: not authoritative.
- A separate web page: new server, outside the terminal.
- Controls in the same step: needs a trusted way to tell a person from any RPC caller, which does not exist yet.

## Consequences

The server plugin gains a `revision` per saved transition. `tui/` depends on host-provided UI libraries, declared as optional peers so headless installs are unchanged. A host without plugin RPC runs without the sidebar.
