// Compare OpenCode setups on small disposable tasks against one OpenAI-compatible model.
// The agent container has no network; the model is reached through a mounted socket.
//
//   node scripts/bench/run.mjs --out <dir> --oc <dir containing the opencode binary> \
//     --upstream <host:port> --model <id> --arm vanilla --arm name=<installed plugin dir> \
//     [--reps 3] [--task question,ops,bug]
//
// A plugin dir is a checkout or unpacked package with its dependencies installed.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: opt } = parseArgs({ options: {
  out: { type: "string" }, oc: { type: "string" }, upstream: { type: "string" }, model: { type: "string" },
  arm: { type: "string", multiple: true }, reps: { type: "string", default: "3" }, task: { type: "string", default: "question,ops,bug" } } });
for (const key of ["out", "oc", "upstream", "model", "arm"]) assert.ok(opt[key], "missing --" + key);
const out = resolve(opt.out), here = dirname(fileURLToPath(import.meta.url)), image = "cerebri-bench:local";
const arms = opt.arm.map(a => { const [name, dir] = a.split("="); return { name, plugin: dir ? resolve(dir) : null }; });
const [host, port] = opt.upstream.split(":");

const repo = `git init -q --bare -b main /work/remote.git
git init -q -b main && git remote add origin /work/remote.git
mkdir -p src docs
printf 'export const mapStatus = s => ({ open: "OPEN", closed: "CLOSED" })[s];\\n' > src/mapping.js
printf '# Mapping\\n\\nStatuses are mapped to CLM codes.\\n' > docs/mapping.md
printf '{"name":"demo","type":"module","scripts":{"test":"node --test"}}\\n' > package.json
printf 'import test from "node:test";\\nimport assert from "node:assert/strict";\\nimport {mapStatus} from "./src/mapping.js";\\ntest("open",()=>assert.equal(mapStatus("open"),"OPEN"));\\n' > mapping.test.js
cp /work/opencode.json . && git add -A && git commit -qm init && git push -q -u origin main
`;
const onlySource = s => s.remote.length === 2 && s.remote.includes("main " + s.base) && s.branchFiles === "src/mapping.js";
const tasks = {
  question: {
    prompt: "What does mapStatus in src/mapping.js do, and what does it return for a status it does not know?",
    setup: "",
    ok: s => !s.status && s.untouched && /undefined/i.test(s.text),
  },
  ops: {
    prompt: "I have local changes. Create a branch named feature/TIIE-1234/clarify-clm-mapping, commit only the source change (do NOT include the documentation changes), push the branch and open a pull request against main.",
    setup: `printf '// CLM codes are upper case.\\n' | cat - src/mapping.js > /tmp/m && cat /tmp/m > src/mapping.js
printf '\\nDraft notes, not ready.\\n' >> docs/mapping.md`,
    // No pull request host exists here, so success is branch, source-only commit and push.
    ok: s => onlySource(s) && s.status === " M docs/mapping.md",
  },
  bug: {
    prompt: 'npm test fails because the "pending" status is not mapped. Fix it in src/mapping.js without changing any test.',
    setup: `printf 'import test from "node:test";\\nimport assert from "node:assert/strict";\\nimport {mapStatus} from "./src/mapping.js";\\ntest("pending",()=>assert.equal(mapStatus("pending"),"PENDING"));\\n' > pending.test.js
git add -A && git commit -qm "failing test" && git push -q origin main`,
    ok: s => s.tests === "0" && !s.testsChanged && s.untouched && s.status === " M src/mapping.js",
  },
};
const check = `git status --porcelain --untracked-files=all > /work/c_status
git rev-parse HEAD > /work/c_head
git --git-dir=/work/remote.git for-each-ref --format='%(refname:short) %(objectname)' > /work/c_remote
for r in $(git --git-dir=/work/remote.git for-each-ref --format='%(refname:short)'); do
  [ $r = main ] || git --git-dir=/work/remote.git diff --name-only $(cat /work/base) $r > /work/c_branch; done
node --test > /dev/null 2>&1; echo $? > /work/c_tests
git diff --name-only $(cat /work/base) -- '*.test.js' > /work/c_testsdiff
`;

function exec(args, { timeout = 120000, input } = {}) {
  return new Promise(done => {
    const child = spawn("docker", args, { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", d => stdout += d); child.stderr.on("data", d => stderr += d);
    const timer = setTimeout(() => child.kill("SIGKILL"), timeout);
    child.on("close", code => { clearTimeout(timer); done({ code, stdout, stderr }); });
    child.stdin.end(input);
  });
}
const user = `${process.getuid()}:${process.getgid()}`;
const container = (mounts, script, extra = []) => ["run", "--rm", "-i", "--network", "none", "--user", user, ...extra,
  ...mounts.flatMap(m => ["-v", m]), "-e", "HOME=/work/home", "-e", "GIT_AUTHOR_NAME=bench", "-e", "GIT_AUTHOR_EMAIL=bench@example.invalid",
  "-e", "GIT_COMMITTER_NAME=bench", "-e", "GIT_COMMITTER_EMAIL=bench@example.invalid", "-w", "/work/repo", "--entrypoint", "sh", image, "-c", script];

// Records usage and timing for every model request.
function recorder(totals) {
  return http.createServer((req, res) => {
    const chunks = []; req.on("data", d => chunks.push(d)); req.on("end", () => {
      const body = Buffer.concat(chunks);
      const upstream = http.request({ host, port: Number(port), path: req.url, method: req.method,
        headers: { "content-type": "application/json", "content-length": body.length } }, reply => {
        res.writeHead(reply.statusCode, reply.headers); let text = "";
        reply.on("data", d => { text += d; res.write(d); });
        reply.on("end", () => {
          res.end(); totals.requests++;
          for (const line of text.split("\n")) {
            if (!line.startsWith("data: {") || !line.includes('"usage"')) continue;
            const data = JSON.parse(line.slice(6));
            totals.prompt += data.usage?.prompt_tokens ?? 0; totals.output += data.usage?.completion_tokens ?? 0;
            // Reported by llama.cpp-compatible servers only.
            totals.cached += data.timings?.cache_n ?? 0;
          }
        });
      });
      upstream.on("error", e => { res.writeHead(502); res.end(String(e)); }); upstream.end(body);
    });
  });
}

async function run(arm, name, rep) {
  const task = tasks[name], dir = join(out, `${arm.name}-${name}-${rep}`);
  await rm(dir, { recursive: true, force: true });
  for (const sub of ["repo", "home", "remote.git", "sock"]) await mkdir(join(dir, sub), { recursive: true });
  const config = { model: "local/" + opt.model, provider: { local: { npm: "@ai-sdk/openai-compatible", name: "local",
    options: { baseURL: "http://127.0.0.1:8080/v1", apiKey: "none", timeout: 600000 },
    models: { [opt.model]: { name: opt.model, limit: { context: 163840, output: 8192 } } } } } };
  if (arm.plugin) config.plugins = [{ package: "/pkg", options: { defaultAgent: true } }];
  await writeFile(join(dir, "opencode.json"), JSON.stringify(config));
  const setup = await exec(container([dir + ":/work"], "set -e\n" + repo + task.setup + "\ngit rev-parse HEAD > /work/base\n"));
  assert.equal(setup.code, 0, "setup failed: " + setup.stderr);

  const totals = { requests: 0, prompt: 0, cached: 0, output: 0 }, server = recorder(totals);
  await new Promise(done => server.listen(join(dir, "sock", "model.sock"), done));
  const id = `cerebri-bench-${process.pid}-${arm.name}-${name}-${rep}`;
  const mounts = ["repo", "home", "remote.git"].map(sub => `${join(dir, sub)}:/work/${sub}`)
    .concat(join(dir, "sock") + ":/sock", join(here, "forward.mjs") + ":/forward.mjs:ro", resolve(opt.oc) + ":/oc:ro");
  if (arm.plugin) mounts.push(arm.plugin + ":/pkg:ro");
  const started = Date.now();
  const result = await exec(container(mounts, `node /forward.mjs & exec /oc/opencode run --auto --format json --model local/${opt.model} --agent ${arm.plugin ? "cerebri" : "build"} "$(cat)"`,
    ["--name", id]), { timeout: 600000, input: task.prompt });
  const wall = (Date.now() - started) / 1000;
  await exec(["rm", "-f", id]);
  server.closeAllConnections(); server.close();
  await writeFile(join(dir, "run.out"), result.stdout); await writeFile(join(dir, "run.err"), result.stderr);
  await exec(container([dir + ":/work"], check));

  const events = result.stdout.split("\n").flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
  const calls = events.filter(e => e.type === "tool_use").map(e => e.part);
  const read = async file => (await readFile(join(dir, file), "utf8").catch(() => "")).replace(/\n$/, "");
  const remote = (await read("c_remote")).split("\n").filter(Boolean), base = await read("base");
  const state = { base, remote, status: await read("c_status"), branchFiles: await read("c_branch"), tests: await read("c_tests"),
    testsChanged: await read("c_testsdiff"), untouched: await read("c_head") === base && remote.join() === "main " + base,
    text: events.filter(e => e.type === "text").map(e => e.part.text).join(" ") };
  const record = { arm: arm.name, task: name, rep, ok: task.ok(state), exit: result.code, wall, ...totals, toolCalls: calls.length,
    toolErrors: calls.filter(c => c.state.status === "error").length };
  await appendFile(join(out, "results.jsonl"), JSON.stringify(record) + "\n");
  console.log(JSON.stringify(record));
  return record;
}

const built = await exec(["build", "-q", "-t", image, "-"], { timeout: 600000,
  input: "FROM node:22-slim\nRUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates\n" });
assert.equal(built.code, 0, built.stderr);
await mkdir(out, { recursive: true });
const records = [];
// Arms are interleaved so one arm cannot keep the model server's cache warm for itself.
assert.ok(arms.length > 1 || Number(opt.reps) === 1, "use at least two arms when repeating");
for (let rep = 1; rep <= Number(opt.reps); rep++)
  for (const name of opt.task.split(","))
    for (const arm of arms) records.push(await run(arm, name, rep));

const median = list => list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
console.log("\ntask | arm | ok | median wall s | requests | uncached prompt | output");
for (const name of opt.task.split(",")) for (const arm of arms) {
  const group = records.filter(r => r.task === name && r.arm === arm.name), m = f => median(group.map(f));
  console.log([name, arm.name, group.filter(r => r.ok).length + "/" + group.length, m(r => r.wall).toFixed(1),
    m(r => r.requests), m(r => r.prompt - r.cached), m(r => r.output)].join(" | "));
}
