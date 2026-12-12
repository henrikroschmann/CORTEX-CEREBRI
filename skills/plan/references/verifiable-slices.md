# Verifiable implementation increments

Begin from accepted requirements and the selected design; do not invent features while planning. Determine dependencies, the smallest end-to-end behavior slice and its test seam. Prefer a vertical increment exercising the affected contract over a layer-by-layer checklist that creates unused infrastructure first.

A substantive slice states intent, acceptance example, files/responsibilities to inspect or change, baseline check, smallest change, regression command, dependencies, expected artifact and stop condition. Be precise about decisions already made; leave incidental implementation choices to the engineer. Cover relevant failures, migration, rollback and necessary callers; omit unrelated cleanup. For a local fix, a sentence and a check are enough.

Example: add idempotent submission. First demonstrate duplicate requests yield one stored result, then check concurrent submissions and failure/retry behavior, finally verify affected integrations. If an existing unique constraint is sufficient, use it; don't first build a generic deduplication framework.

Execute one verifiable increment at a time. If assumptions fail, revise the plan from evidence; if scope, contract or acceptance changes, return to the owner. Never mark a slice complete because a worker reports success. Inspect the artifact and checks. Reuse current plans; don't mandate a plan file, a separate agent or a commit per trivial task. Follow project workflow and owner authorization.
