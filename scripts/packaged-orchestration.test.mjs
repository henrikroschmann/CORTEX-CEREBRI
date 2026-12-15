import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import plugin from "@henrikroschmann/cortex-cerebri";

function host(options = {}) {
  const agents = new Map([["build", { instructions: "original" }]]);
  const skills = new Map(), commands = new Map(), disposed = [], calls = [];
  const transform = (name, editor) => ({
    async transform(fn) {
      fn(editor);
      return { dispose() { disposed.push(name); } };
    },
  });
  const ctx = {
    options,
    skill: transform("skill", { get: id => skills.get(id), add: s => skills.set(s.id, s) }),
    agent: transform("agent", {
      get: id => agents.get(id),
      update(id, fn) { const agent = {}; fn(agent); agents.set(id, agent); },
      default(id) { calls.push(id); },
    }),
    command: transform("command", { add: c => commands.set(c.name, c) }),
    session: {
      async switchAgent(input) { calls.push(input); },
      async prompt(input) { calls.push(input); },
    },
  };
  return { ctx, agents, skills, commands, disposed, calls };
}

test("native registration needs no tool, permission, storage, hook or RPC APIs", async () => {
  const h = host();
  const dispose = await plugin.setup(h.ctx);
  assert.deepEqual(h.calls, []);
  assert.equal(h.agents.get("build").instructions, "original");
  assert.deepEqual([...h.agents.keys()].sort(), ["build","cerebri","cerebri-architect","cerebri-critic","cerebri-investigator"]);
  for (const [id, agent] of h.agents) {
    if (id === "build") continue;
    assert.equal(agent.mode, id === "cerebri" ? "primary" : "subagent");
    assert.doesNotMatch(agent.instructions, /cerebri_|lifecycle/);
  }
  assert.equal(h.skills.size, 8);
  for (const skill of h.skills.values()) assert.equal(skill.id, skill.name);
  await dispose();
  assert.deepEqual(h.disposed, ["command","agent","skill"]);
});

test("opt-in lead and model, one native prompt per alias with original session and attachments", async () => {
  const h = host({ defaultAgent:true, models:{ cerebri:"mock/m" } });
  await plugin.setup(h.ctx);
  assert.ok(h.agents.get("cerebri").model);
  assert.deepEqual(h.calls.splice(0), ["cerebri"]);
  assert.deepEqual([...h.commands.keys()].sort(), ["cerebri","cerebri-perf","cerebri-plan","cerebri-review"]);
  for (const command of h.commands.values()) {
    const prompt = { text:"inspect this", files:["fixture"] };
    await command.execute({ sessionID:"s", prompt, delivery:"queue" });
    const [agent, message] = h.calls.splice(0, 2);
    assert.deepEqual(agent, { sessionID:"s", agent:"cerebri" });
    assert.ok(message.text.endsWith(prompt.text));
    assert.deepEqual(message, { ...prompt, text:message.text, sessionID:"s", delivery:"queue" });
    assert.deepEqual(h.calls, []);
  }
});

test("invalid options and ID collisions fail without replacing existing agents", async () => {
  for (const options of [{defaultAgent:1}, {models:{build:"x/y"}}, {models:null}])
    await assert.rejects(plugin.setup(host(options).ctx));
  const h = host();
  h.agents.set("cerebri", {});
  await assert.rejects(plugin.setup(h.ctx), /collision/);
  assert.deepEqual(h.disposed, ["skill"]);
});

test("native defaults keep Git behind shell consent and specialists read-only", async () => {
  const h = host();
  await plugin.setup(h.ctx);
  for (const [id, agent] of h.agents) {
    if (id === "build") continue;
    const rules = agent.permissions;
    assert.deepEqual(rules[0], {action:"*", resource:"*", effect:"deny"});
    const grants = rules.filter(rule => rule.effect !== "deny");
    const allowed = ["read", "glob", "grep", "skill"];
    if (id === "cerebri") allowed.push("edit", "shell", "question", "subagent");
    assert.deepEqual(new Set(grants.map(rule => rule.action)), new Set(allowed));
    assert.deepEqual(grants.filter(rule => rule.action === "shell"), id === "cerebri"
      ? [{action:"shell", resource:"*", effect:"ask"}] : []);
    const reads = rules.filter(rule => rule.action === "read");
    assert.deepEqual(reads[0], {action:"read", resource:"*", effect:"allow"});
    assert.ok(reads.slice(1).every(rule => rule.effect === "deny"));
    for (const pattern of [".env", "*.env", "*.env.*", "**/.env", "**/.env.*"])
      assert.ok(reads.some(rule => rule.resource === pattern), id + " missing " + pattern);
    for (const rule of grants.filter(rule => rule.action === "skill"))
      assert.ok(h.skills.has(rule.resource));
  }
});

test("each native skill delivers exactly its own two distinct installed articles", async () => {
  const h = host();
  await plugin.setup(h.ctx);
  const articles = new Set();
  for (const name of ["understand","investigate","design","plan","implement","diagnose","verify","challenge"]) {
    const skill = h.skills.get("cerebri-" + name);
    assert.ok(skill, name);
    assert.doesNotMatch(skill.content, /cerebri_knowledge/);
    const refs = [...skill.content.matchAll(/references\/[a-z-]+\.md/g)];
    assert.equal(refs.length, 2);
    for (const [ref] of refs) {
      const body = (await readFile(join(dirname(skill.path), ref), "utf8")).trim();
      assert.ok(body && !articles.has(body), "empty or duplicate reference " + ref);
      articles.add(body);
      assert.deepEqual([...h.skills.values()].filter(s => s.content.includes(body)).map(s => s.id), [skill.id]);
    }
  }
  assert.equal(articles.size, 16);
});
