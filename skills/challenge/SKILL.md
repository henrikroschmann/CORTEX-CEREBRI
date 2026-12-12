---
name: cerebri-challenge
description: "Independently challenge correctness, risk and unnecessary complexity."
---
# Challenge

Inspect requirements, actual candidate diff, relevant code and tests before accepting the implementer's narrative. Seek violated invariants, security/data-integrity issues, regressions, missing verification, avoidable duplication and unjustified abstractions. Review changes within scope; unrelated existing debt is advisory. For each finding give severity, file or observation, concrete consequence, evidence, uncertainty and smallest scoped remedy. Blocker is a concrete correctness/security/policy issue; major is material structural regression; advisory and preference do not block by themselves. Return APPROVED, CHANGES_REQUIRED or BLOCKED for the inspected artifact only. Do not edit code or claim human approval.
