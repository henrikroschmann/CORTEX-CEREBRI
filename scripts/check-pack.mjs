import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { catalog } from "../core/policy.js";
import { knowledgeCatalog } from "../core/knowledge.js";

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
  "core/policy.js", "core/knowledge.js", "core/lifecycle.js", "core/evidence.js", "core/operations.js",
  "plugin/adapter.js", "plugin/lifecycle.js", "plugin/rpc.js", "plugin/view.js",
  pkg.exports["./tui"].replace(/^\.\//, ""), "tui/model.js", "THIRD_PARTY_NOTICES.md",
  ...catalog.map(s => "skills/" + s.id + "/SKILL.md"),
  ...knowledgeCatalog.map(s => "skills/" + s.id.replace("/", "/references/") + ".md"),
];
for (const path of required) assert.ok(paths.has(path), "missing package file: " + path);
for (const path of paths) {
  assert.ok(path === "package.json" || /^README(?:\.|$)/i.test(path) ||
    path === "THIRD_PARTY_NOTICES.md" || /^(core|plugin|skills|tui)\//.test(path),
    "unexpected packaged file: " + path);
  assert.ok(!/(^|\/)(?:\.env(?:\.|$)|node_modules|\.git|tests|docs)(?:\/|$)/.test(path),
    "excluded material in package: " + path);
}
console.log("Verified package inventory:", paths.size, "files;", required.length, "required paths.");
