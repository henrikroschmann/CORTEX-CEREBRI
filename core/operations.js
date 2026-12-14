// Fixed-argument Git and hosting operations. The model chooses values, never
// commands or flags. Hooks configured in the repository still run.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
export const operationKinds = Object.freeze(["branch", "stage", "commit", "push", "pr"]);
const secretFile = /(^|\/)[^/]*\.env(\..*)?$/i;
const templateFile = /\.env\.(example|sample|template)$/i;
const redirects = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_OBJECT_DIRECTORY", "GIT_NAMESPACE"];

async function exec(root, file, args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !redirects.includes(k)));
  try {
    const { stdout, stderr } = await run(file, args, { cwd: root, timeout: 15 * 60000, maxBuffer: 32 * 1024 * 1024,
      env: { ...env, GIT_TERMINAL_PROMPT: "0", GH_PROMPT_DISABLED: "1" } });
    return { stdout, stderr };
  } catch (e) {
    if (e.code === "ENOENT") throw Error(file + " is not installed");
    throw Error((file + " " + args.find((x, i) => !x.startsWith("-") && args[i - 1] !== "-c") + " failed: " + (e.stderr || e.message)).slice(0, 1500));
  }
}
const git = async (root, ...args) => (await exec(root, "git", args)).stdout;
// For calls made before approval: no repository-configured monitor may run.
const read = (root, ...args) => git(root, "-c", "core.fsmonitor=false", ...args);
const names = out => out.split("\0").filter(Boolean);

function line(value, label, max) {
  if (typeof value !== "string" || !value.trim() || value.length > max || value.startsWith("-") || value.includes("\0"))
    throw Error("Invalid " + label);
  return value;
}
function files(value) {
  if (!Array.isArray(value) || !value.length || value.length > 200) throw Error("paths must list 1-200 files");
  const list = value.map(p => line(p, "path", 1000));
  // git status reports a nested repository as a directory; adding it records a gitlink.
  if (list.some(p => p.endsWith("/"))) throw Error("paths must name files, not directories");
  const secret = list.find(p => secretFile.test(p) && !templateFile.test(p));
  if (secret) throw Error("Refusing to publish an environment file: " + secret);
  return [...new Set(list)];
}
const staged = async root => names(await read(root, "diff", "--cached", "--name-only", "--no-renames", "-z"));
async function branchName(root) {
  const out = await git(root, "symbolic-ref", "--quiet", "--short", "HEAD").catch(() => "");
  if (!out.trim()) throw Error("HEAD is detached");
  return out.trim();
}
async function publishable(root, remote) {
  const branch = await branchName(root);
  const head = await git(root, "symbolic-ref", "--quiet", "--short", "refs/remotes/" + remote + "/HEAD").catch(() => "");
  if (["main", "master", head.trim().slice(remote.length + 1)].includes(branch))
    throw Error("Refusing to publish the default branch " + branch + "; create a branch, or push it yourself.");
  return branch;
}

// The local origin/HEAD is often unset, so ask the remote. Runs after approval
// because reaching a remote can execute configured transport commands.
async function assertNotRemoteDefault(root, urls, branch) {
  for (const url of urls) {
    const head = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(await git(root, "ls-remote", "--symref", url, "HEAD"));
    if (head?.[1] === branch) throw Error("Refusing to publish the remote's default branch " + branch);
  }
}
// Every destination a push writes to, which need not be where the remote fetches from.
const pushUrls = async (root, remote) =>
  (await git(root, "remote", "get-url", "--push", "--all", remote)).split("\n").filter(Boolean);
const shown = urls => urls.map(u => u.replace(/\/\/[^/@]*@/, "//")).join(", ");

// Validates input and returns the exact action shown to the owner for approval.
export async function prepareOperation(root, input) {
  const only = (...keys) => {
    const extra = Object.keys(input).find(k => k !== "action" && !keys.includes(k));
    if (extra) throw Error(extra + " does not apply to " + input.action);
  };
  switch (input.action) {
    case "branch": {
      only("name");
      const name = line(input.name, "branch name", 200);
      await git(root, "check-ref-format", "--branch", name);
      if (await git(root, "rev-parse", "--verify", "--quiet", "refs/heads/" + name).catch(() => ""))
        throw Error("Branch already exists: " + name);
      // Creation only: switching to an existing branch can rewrite files.
      return { summary: "create branch " + name, execute: async () => { await git(root, "switch", "-c", name); return "on " + name; } };
    }
    case "stage": {
      only("paths");
      const paths = files(input.paths);
      const entries = names(await read(root, "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all"));
      const codes = path => entries.filter(e => e.slice(3) === path).map(e => e.slice(0, 2));
      const unknown = paths.find(p => !codes(p).length);
      if (unknown) throw Error("Not a changed file: " + unknown);
      // A staged deletion has nothing left for git add to match.
      const pending = paths.filter(p => !codes(p).every(c => c === "D "));
      return { summary: "git add " + paths.join(" "), execute: async () => {
        // Literal only here: git would pass the setting on to commit and push hooks.
        if (pending.length) await git(root, "--literal-pathspecs", "add", "--", ...pending);
        return "staged: " + (await staged(root)).join(", ");
      } };
    }
    case "commit": {
      only("message", "paths");
      const message = line(input.message, "commit message", 4000), expected = files(input.paths);
      const verify = async () => {
        const actual = await staged(root);
        if (actual.length !== expected.length || actual.some(p => !expected.includes(p)))
          throw Error("Staged files differ from paths. Staged: " + (actual.join(", ") || "none"));
      };
      await verify();
      const current = () => branchName(root).catch(() => "detached HEAD"), branch = await current();
      const tip = async () => (await git(root, "rev-parse", "--verify", "--quiet", "HEAD").catch(() => "")).trim();
      return { summary: "commit on " + branch + ": " + expected.join(" ") + ": " + message, execute: async () => {
        await verify();
        if (await current() !== branch) throw Error("Branch changed while awaiting approval");
        const before = await tip();
        // A killed or noisy hook can fail the call after the commit exists.
        try { await git(root, "commit", "-m", message); }
        catch (e) { if (await tip() === before) throw e; }
        return "commit " + (await tip()).slice(0, 8) + " on " + branch;
      } };
    }
    case "push": {
      only("remote");
      const remote = input.remote === undefined ? "origin" : line(input.remote, "remote", 100);
      if (!(await git(root, "remote")).split("\n").includes(remote)) throw Error("Unknown remote: " + remote);
      const branch = await publishable(root, remote), urls = await pushUrls(root, remote);
      const ref = "refs/heads/" + branch;
      // Explicit refspec and no force flag: a non-fast-forward is rejected.
      return { summary: "push " + branch + " to " + remote + " (" + shown(urls) + ")", execute: async () => {
        if (await branchName(root) !== branch) throw Error("Branch changed while awaiting approval");
        await assertNotRemoteDefault(root, urls, branch);
        try { await git(root, "push", "--set-upstream", remote, ref + ":" + ref); }
        catch (e) {
          // Report success only if every destination already holds this commit.
          const sha = (await git(root, "rev-parse", ref)).trim();
          for (const url of urls)
            if (!(await git(root, "ls-remote", url, ref).catch(() => "")).startsWith(sha)) throw e;
        }
        return "pushed " + branch;
      } };
    }
    case "pr": {
      only("title", "body", "base");
      const title = line(input.title, "title", 300), base = line(input.base, "base branch", 200);
      const body = input.body ?? "";
      if (typeof body !== "string" || body.length > 20000 || body.includes("\0")) throw Error("Invalid body");
      const branch = await publishable(root, "origin");
      return { summary: "open pull request " + branch + " -> " + base + ": " + title + "\n\n" + body, execute: async () => {
        await assertNotRemoteDefault(root, await pushUrls(root, "origin"), branch);
        return (await exec(root, "gh", ["pr", "create", "--head", branch, "--base", base, "--title", title, "--body", body])).stdout.trim().slice(0, 500);
      } };
    }
    default: throw Error("Unknown operation");
  }
}
