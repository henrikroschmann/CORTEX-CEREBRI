import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { lstat, readFile, realpath } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";

const run = promisify(execFile);
const utf8 = new TextDecoder("utf-8", { fatal: true });
export const hashText = value => "sha256:" + createHash("sha256").update(value).digest("hex");
const inside = (root, file) => {
  const p = relative(root, file);
  return p !== "" && !isAbsolute(p) && p !== ".." && !p.startsWith(".." + sep);
};
async function git(root, args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  const { stdout } = await run("git", ["-C", root, ...args], {
    encoding: "buffer", maxBuffer: 8 * 1024 * 1024, timeout: 15000,
    env: { ...env, GIT_OPTIONAL_LOCKS: "0" }
  });
  return stdout;
}
async function repositoryRoot(directory) {
  const root = await realpath(directory);
  const top = await realpath(utf8.decode(await git(root, ["rev-parse", "--show-toplevel"])).trimEnd());
  if (root !== top) throw Error("Lifecycle requires the session at the Git repository root");
  return root;
}

// Fixed Git invocation, never an agent-provided command or path.
// Disable fsmonitor and optional index writes; avoid nested submodule inspection.
export async function inspectRepository(directory) {
  const root = await repositoryRoot(directory);
  const raw = utf8.decode(await git(root, [
    "-c", "core.fsmonitor=false", "-c", "core.untrackedCache=false", "-c", "core.quotePath=true",
    "status", "--porcelain=v1", "--untracked-files=normal", "--ignore-submodules=dirty"
  ]));
  const limit = 16000;
  return {available:true, clean:raw.length===0, status:raw.slice(0,limit), truncated:raw.length>limit,
    note:"Repository status only; ignored files and nested submodule working-tree changes are excluded. Not validation evidence."};
}
export async function captureArtifact(directory) {
  const root = await repositoryRoot(directory);
  const head = await git(root, ["rev-parse", "--verify", "HEAD"]);
  const index = await git(root, ["ls-files", "--stage", "-z"]);
  const names = await git(root, ["ls-files", "--cached", "--others", "--exclude-standard", "-z"]);
  const paths = [...new Set(utf8.decode(names).split("\0").filter(Boolean))].sort();
  if (paths.length > 20000) throw Error("Artifact file-count ceiling exceeded");
  const h = createHash("sha256");
  let bytes = 0;
  const add = buf => { h.update(String(buf.length)); h.update(":"); h.update(buf); };
  add(Buffer.from("cerebri-artifact-v1")); add(head); add(index);
  for (const name of paths) {
    const file = resolve(root, name);
    if (!inside(root, file) || name.split("/").includes(".git")) throw Error("Invalid artifact path");
    add(Buffer.from(name));
    let before;
    try { before = await lstat(file); }
    catch (e) { if (e.code === "ENOENT") { add(Buffer.from("deleted")); continue; } throw e; }
    if (!before.isFile() || await realpath(file) !== file)
      throw Error("Artifact contains unsupported symlink, submodule or nonregular path: " + name);
    bytes += before.size;
    if (bytes > 256 * 1024 * 1024) throw Error("Artifact byte ceiling exceeded");
    const content = await readFile(file);
    const after = await lstat(file);
    if (before.size !== content.length || before.size !== after.size || before.mtimeMs !== after.mtimeMs ||
        before.ctimeMs !== after.ctimeMs || before.ino !== after.ino || before.mode !== after.mode)
      throw Error("Artifact changed during capture");
    add(Buffer.from(String(before.mode))); add(content);
  }
  if (!(await git(root, ["rev-parse", "--verify", "HEAD"])).equals(head) ||
      !(await git(root, ["ls-files", "--stage", "-z"])).equals(index) ||
      !(await git(root, ["ls-files", "--cached", "--others", "--exclude-standard", "-z"])).equals(names))
    throw Error("Repository changed during capture");
  return "sha256:" + h.digest("hex");
}
