import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const manifest = JSON.parse(await readFile(process.argv[2], "utf8"));
assert.ok(Array.isArray(manifest) && manifest.length === 1, "exactly one packed plugin");
const [pack] = manifest;
const paths = new Set(pack.files.map(file => file.path));
const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
assert.equal(pack.name, pkg.name);
assert.equal(pack.version, pkg.version);
assert.equal(pack.filename, pkg.name.replace(/^@/, "").replace("/", "-") + "-" + pkg.version + ".tgz");
const required = [
  "package.json", pkg.exports["."].replace(/^\.\//, ""),
  "plugin/agents.js", "plugin/view.js", "README.md",
  pkg.exports["./tui"].slice(2), "tui/model.js", "THIRD_PARTY_NOTICES.md",
  "skills/challenge/SKILL.md",
  "skills/challenge/references/correctness-risk.md",
  "skills/challenge/references/structural-simplification.md",
  "skills/design/SKILL.md",
  "skills/design/references/competing-designs.md",
  "skills/design/references/module-depth.md",
  "skills/diagnose/SKILL.md",
  "skills/diagnose/references/causal-tracing.md",
  "skills/diagnose/references/failure-escalation.md",
  "skills/implement/SKILL.md",
  "skills/implement/references/simplicity-refactor.md",
  "skills/implement/references/test-driven-change.md",
  "skills/investigate/SKILL.md",
  "skills/investigate/references/navigation-dependencies.md",
  "skills/investigate/references/reuse-impact.md",
  "skills/plan/SKILL.md",
  "skills/plan/references/delegation-isolation.md",
  "skills/plan/references/verifiable-slices.md",
  "skills/understand/SKILL.md",
  "skills/understand/references/decision-interview.md",
  "skills/understand/references/domain-model.md",
  "skills/verify/SKILL.md",
  "skills/verify/references/behavior-evidence.md",
  "skills/verify/references/controlled-performance.md",
];
assert.deepEqual([...paths].sort(), required.sort(), "unexpected or missing package files");
console.log("Verified package inventory:", paths.size, "files;", required.length, "required paths.");
