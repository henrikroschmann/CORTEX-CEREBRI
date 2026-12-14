# Correctness and risk review

Start with requirements and candidate artifact, not the author's claim. Trace changed execution paths through actual consumers and boundaries. Identify what would disprove correctness. Check relevant positive, negative, boundary, repeated and concurrent scenarios. Ensure tests exercise actual behavior; a shared wrong assumption in implementation and test is not independent proof.

For consequential changes inspect applicable surfaces: authentication/authorization and tenant isolation; validation and output encoding; secret handling/logging; transactions, idempotency, replay, retries, cancellation and race windows; migrations and rollback; error/timeout propagation; compatibility, accessibility and resource ceilings. Don't invent a vulnerability from a keyword; show a path, preconditions, impact and confidence.

Challenge evidence: what ran, against which artifact, what it measured, and what false positive could pass? A suite may silently skip cases; a benchmark may count rejected work; two systems may agree on an invalid result. Verify inputs and expected behavior independently. If evidence is stale after changes or a required environment unavailable, BLOCKED until fresh relevant evidence exists.

Example: a permission change appears correct because an administrator can access the page. That doesn't establish tenant isolation or revocation; inspect authorization at the actual server boundary and test an unauthorized identity. Do not infer security from the UI.

Separate blocker (concrete correctness/security/policy issue) from major material structural regression, advisory improvement and preference. Include path, requirement, consequence, evidence, smallest correction and uncertainty. For speculative concerns propose a discriminating check instead of blocking without basis. Lead owns remediation and reruns affected checks; critic never edits, invokes shell or grants release approval.

For code that inspects or gates a repository, try the states a tidy fixture lacks: no commits yet, detached HEAD, symlinks, submodules and nested repositories, committed deletions and renames, very large or binary files, secrets moved to a new name, and the call made in the wrong phase. A check that refuses such a repository outright is a defect unless the refusal is a stated limit. A guard that only detects a violation afterwards must be described as detection.
