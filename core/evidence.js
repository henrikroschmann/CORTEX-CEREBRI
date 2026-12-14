import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { lstat, readFile, readlink, realpath } from "node:fs/promises";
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
// Mirrors the role's .env read denial so a diff cannot reveal those files.
const secretPathspecs = [".env", "*.env", "*.env.*", ".env.*"].map(p => ":(top,exclude,glob,icase)**/" + p);
const safeConfig = ["-c", "core.fsmonitor=false", "-c", "core.untrackedCache=false", "-c", "core.quotePath=true"];
const limit = 16000;
export async function inspectRepository(directory, { diff } = {}) {
  if (diff !== undefined && diff !== "staged" && diff !== "unstaged") throw Error("diff must be staged or unstaged");
  const root = await repositoryRoot(directory);
  const lines = utf8.decode(await git(root, [...safeConfig,
    "status", "--porcelain=v1", "--branch", "--untracked-files=normal", "--ignore-submodules=dirty"
  ])).split("\n");
  const branch = lines[0].replace(/^## /, "");
  const raw = lines.slice(1).join("\n");
  const result = {available:true, branch, clean:raw.length===0, status:raw.slice(0,limit), truncated:raw.length>limit,
    note:"Repository status only; ignored files and nested submodule working-tree changes are excluded. Not validation evidence."};
  if (diff) {
    try {
      const text = (await git(root, [...safeConfig, "diff", "--no-ext-diff", "--no-textconv", "--no-color",
        "--ignore-submodules=dirty", "--submodule=short", ...(diff === "staged" ? ["--cached"] : []), "--", ":(top)", ...secretPathspecs
      ])).toString("utf8");
      result.diff = {kind:diff, available:true, text:text.slice(0,limit), truncated:text.length>limit,
        note:"Tracked changes only; untracked files and .env files are excluded."};
    } catch {
      result.diff = {kind:diff, available:false, note:"Diff too large or unavailable; read the listed files instead."};
    }
  }
  return result;
}
// contentOnly identifies working-tree files independently of HEAD and the index,
// so branch, stage and commit operations leave it unchanged. It records symlink
// targets and only the presence of submodules or nested repositories.
export const captureContent = directory => captureArtifact(directory, { contentOnly: true });
export async function captureArtifact(directory, { contentOnly = false } = {}) {
  const root = await repositoryRoot(directory);
  // A repository's first commit is an operation too, so content identity needs no HEAD.
  const head = contentOnly ? null : await git(root, ["rev-parse", "--verify", "HEAD"]);
  const index = await git(root, ["ls-files", "--stage", "-z"]);
  const names = await git(root, ["ls-files", "--cached", "--others", "--exclude-standard", "-z"]);
  const paths = [...new Set(utf8.decode(names).split("\0").filter(Boolean))].sort();
  if (paths.length > 20000) throw Error("Artifact file-count ceiling exceeded");
  const h = createHash("sha256");
  let bytes = 0;
  const add = buf => { h.update(String(buf.length)); h.update(":"); h.update(buf); };
  if (contentOnly) add(Buffer.from("cerebri-content-v1"));
  else { add(Buffer.from("cerebri-artifact-v1")); add(head); add(index); }
  for (const name of paths) {
    const file = resolve(root, name);
    if (!inside(root, file) || name.split("/").includes(".git")) throw Error("Invalid artifact path");
    let before;
    try { before = await lstat(file); }
    catch (e) {
      if (e.code !== "ENOENT") throw e;
      // A committed deletion drops out of the path list; content identity ignores both forms.
      if (!contentOnly) { add(Buffer.from(name)); add(Buffer.from("deleted")); }
      continue;
    }
    add(Buffer.from(name));
    if (contentOnly && before.isDirectory()) { add(Buffer.from("directory")); continue; }
    if (contentOnly && before.isSymbolicLink()) { add(Buffer.from("symlink")); add(Buffer.from(await readlink(file))); continue; }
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
  if ((head && !(await git(root, ["rev-parse", "--verify", "HEAD"])).equals(head)) ||
      !(await git(root, ["ls-files", "--stage", "-z"])).equals(index) ||
      !(await git(root, ["ls-files", "--cached", "--others", "--exclude-standard", "-z"])).equals(names))
    throw Error("Repository changed during capture");
  return "sha256:" + h.digest("hex");
}
