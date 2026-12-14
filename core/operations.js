// Fixed-argument Git and hosting operations. The model chooses values, never
// commands or flags. Hooks configured in the repository still run.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
export const operationKinds = Object.freeze(["branch", "stage", "commit", "push", "pr"]);
const secretFile = /(^|\/)(\.env(\..*)?|[^/]*\.env(\..*)?)$/i;
const redirects = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_OBJECT_DIRECTORY", "GIT_NAMESPACE"];

async function exec(root, file, args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !redirects.includes(k)));
  try {
    const { stdout, stderr } = await run(file, args, { cwd: root, timeout: 120000, maxBuffer: 4 * 1024 * 1024,
      env: { ...env, GIT_TERMINAL_PROMPT: "0", GH_PROMPT_DISABLED: "1" } });
    return { stdout, stderr };
  } catch (e) {
    if (e.code === "ENOENT") throw Error(file + " is not installed");
    throw Error((file + " " + args.find(x => !x.startsWith("-")) + " failed: " + (e.stderr || e.message)).slice(0, 1500));
  }
}
const git = async (root, ...args) => (await exec(root, "git", ["--literal-pathspecs", ...args])).stdout;
const names = out => out.split("\0").filter(Boolean);

function line(value, label, max) {
  if (typeof value !== "string" || !value.trim() || value.length > max || value.startsWith("-") || value.includes("\0"))
    throw Error("Invalid " + label);
  return value;
}
function files(value) {
  if (!Array.isArray(value) || !value.length || value.length > 200) throw Error("paths must list 1-200 files");
  const list = value.map(p => line(p, "path", 1000));
  const secret = list.find(p => secretFile.test(p));
  if (secret) throw Error("Refusing to publish an environment file: " + secret);
  return [...new Set(list)];
}
const staged = async root => names(await git(root, "diff", "--cached", "--name-only", "--no-renames", "-z"));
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
      // Creation only: switching to an existing branch can rewrite files.
      return { summary: "create branch " + name, execute: async () => { await git(root, "switch", "-c", name); return "on " + name; } };
    }
    case "stage": {
      only("paths");
      const paths = files(input.paths);
      const changed = new Set(names(await git(root, "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all"))
        .map(entry => entry.slice(3)));
      const unknown = paths.find(p => !changed.has(p));
      if (unknown) throw Error("Not a changed file: " + unknown);
      return { summary: "git add " + paths.join(" "), execute: async () => {
        await git(root, "add", "--", ...paths);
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
      return { summary: "commit " + expected.join(" ") + ": " + message, execute: async () => {
        await verify();
        await git(root, "commit", "-m", message);
        return "commit " + (await git(root, "rev-parse", "--short", "HEAD")).trim();
      } };
    }
    case "push": {
      only("remote");
      const remote = input.remote === undefined ? "origin" : line(input.remote, "remote", 100);
      if (!(await git(root, "remote")).split("\n").includes(remote)) throw Error("Unknown remote: " + remote);
      const branch = await publishable(root, remote), url = (await git(root, "remote", "get-url", "--push", remote)).trim();
      const ref = "refs/heads/" + branch;
      // Explicit refspec and no force flag: a non-fast-forward is rejected.
      return { summary: "push " + branch + " to " + remote + " (" + url.replace(/\/\/[^/@]*@/, "//") + ")", execute: async () => {
        if (await branchName(root) !== branch) throw Error("Branch changed while awaiting approval");
        await git(root, "push", "--set-upstream", remote, ref + ":" + ref);
        return "pushed " + branch;
      } };
    }
    case "pr": {
      only("title", "body", "base");
      const title = line(input.title, "title", 300), base = line(input.base, "base branch", 200);
      const body = input.body === undefined ? "" : String(input.body).slice(0, 20000);
      const branch = await publishable(root, "origin");
      return { summary: "open pull request " + branch + " -> " + base + ": " + title, execute: async () =>
        (await exec(root, "gh", ["pr", "create", "--head", branch, "--base", base, "--title", title, "--body", body])).stdout.trim().slice(0, 500) };
    }
    default: throw Error("Unknown operation");
  }
}
