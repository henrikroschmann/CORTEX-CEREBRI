# Evidence-based verification

Before asserting a result, write the precise claim and identify the observable check that could falsify it. Run the relevant command on the candidate artifact under the intended environment; inspect exit status, output, failure count and scope. Tool completion, green linter, compilation, file existence, source inspection or another agent's summary does not prove a stronger behavioral claim. Exit 0 can report failures or zero executed tests; inspect discovery and results.

Map acceptance conditions to checks and regression coverage. Prefer actual feature, integration or contract execution where available. Use independent fixtures for deterministic error paths, distinguish simulated from physical evidence, label untested boundaries. Verify the observation method if output is unexpected. Never edit hidden graders, bypass required checks or suppress failures. Record known baseline failures separately with evidence.

Test the real boundary at least once. A test that supplies its own fake for a dependency also supplies the fake's assumptions: a callback that ignores its arguments passes even when production omits them. For a plugin, adapter or integration, run the real host or service in a disposable workspace and replace only the nondeterministic part, such as a scripted model that emits exact bytes. Then run the real nondeterministic part and report the two results separately. A harness failure (unreachable endpoint, script that never started) is NOT RUN, not evidence about the product.

Evidence record: claim, artifact identity including relevant dirty/untracked changes, environment/tool versions, exact command/workload, exit code, relevant output or path, timestamp, verdict, limitations. For a bug verify original symptom or red/green control. For delegated work inspect actual diff and rerun applicable checks. Re-read requirements; tests alone don't establish every acceptance condition.

Review and evidence apply to the inspected artifact. Subsequent relevant changes invalidate affected checks and review; rerun them and report which evidence is fresh. If artifact identity can't be established, say so. Current Cerebri receipts don't contain trusted exit codes or artifact hashes; status is not approval.

Use PASS for a specific check that ran and met its criterion, FAIL for contradicted behavior, BLOCKED when required check cannot run, NOT RUN for an optional omitted check. Example: a simulated hardware driver proves how the calling code handles error responses, not real device timing or reliability. Report those separately.
