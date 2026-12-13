# Navigating code and choosing dependencies

Start from an observable entry point, failing test, CLI or API. Locate real dispatch and follow the call graph to where data or state changes. Read closest tests, configuration and project constraints. Use language-aware references or targeted search; verify dynamic registration, dependency injection, generated code and async handlers manually when search is incomplete. Distinguish a definition from an actual execution path.

For architectural investigation, prioritize the requested subsystem and recurring change friction (recent history if authorized). Look for behavior that requires reading several tiny modules, repeated policy branches, accidental shared state, or an interface requiring internal knowledge. Report evidence rather than a speculative rewrite.

Evaluate dependencies by responsibility and available alternatives. An external library or service should fill a concrete capability gap, have supported runtime, known contract, security/license/update implications, test strategy and rollback. A wrapper is useful only if it owns meaningful policy, translation, compatibility or a real seam. Do not add a wrapper solely because an API could change. Measure performance rather than assuming a dependency is faster.

Example: an event handler registered by a framework convention will not appear as a normal caller. Confirm registration and delivery behavior before concluding that code is unused. Trace the message contract and canonical handler instead of proposing another dispatcher.

Keep a compact map: entry → canonical owner → dependencies → observers/tests. Record missing evidence and next probe. Stop when the decision is supported. A read-only investigator proposes diagnostics; the lead executes commands under approved permissions.
