import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { catalog, roles, rulesFor } from "../core/policy.js";
import { knowledgeCatalog, loadKnowledge, knowledgeFor } from "../core/knowledge.js";
const readText = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const entries = await loadKnowledge(readText);

test("eight skills and sixteen nonempty references have unique IDs", async () => {
  assert.equal(catalog.length, 8);
  assert.equal(knowledgeCatalog.length, 16);
  assert.equal(new Set(knowledgeCatalog.map(x => x.id)).size, 16);
  for (const skill of catalog) {
    const body = await readText("skills/" + skill.id + "/SKILL.md");
    const refs = knowledgeCatalog.filter(x => x.skill === skill.id);
    assert.equal(refs.length, 2);
    for (const ref of refs) {
      assert.ok(body.includes(ref.id), ref.id);
      assert.ok(entries[ref.id].content.length > 800, ref.id);
    }
    assert.ok(body.includes(JSON.stringify(skill.description)), skill.id);
  }
});
test("all role-topic pairs respect skill permission", () => {
  for (const [agent, role] of Object.entries(roles)) {
    assert.ok(rulesFor(agent, role).some(x => x.action === "cerebri_knowledge" && x.effect === "allow"));
    for (const topic of knowledgeCatalog) {
      if (role.skills.includes(topic.skill)) assert.equal(knowledgeFor(entries, agent, {topic:topic.id}), entries[topic.id]);
      else assert.throws(() => knowledgeFor(entries, agent, {topic:topic.id}), /outside/);
    }
  }
});
test("reject path traversal, prototype names, wildcards, extra fields and non-Cerebri callers", () => {
  for (const topic of ["../../.env","/etc/passwd","__proto__","constructor","*","design/*","",null])
    assert.throws(() => knowledgeFor(entries, "cerebri", {topic}));
  assert.throws(() => knowledgeFor(entries, "cerebri", {topic:"design/module-depth",path:"/etc/passwd"}));
  assert.throws(() => knowledgeFor(entries, "build", {topic:"design/module-depth"}));
  assert.throws(() => knowledgeFor(entries, "cerebri", null));
});
test("loader reads only declared package files and fails closed on missing or oversized content", async () => {
  const seen = [];
  await loadKnowledge(async path => {seen.push(path);return "fixture";});
  assert.equal(seen.length, 16);
  assert.equal(new Set(seen).size, 16);
  for (const topic of knowledgeCatalog)
    assert.ok(seen.includes("skills/" + topic.id.replace("/", "/references/") + ".md"));
  await assert.rejects(loadKnowledge(async () => ""), /Missing/);
  await assert.rejects(loadKnowledge(async () => "x".repeat(20001)), /oversized/);
  await assert.rejects(loadKnowledge(async () => {throw new Error("missing file");}), /missing file/);
});
test("retrieval returns one reference without injecting references into role prompts", () => {
  assert.equal(knowledgeFor(entries, "cerebri", {topic:"design/module-depth"}).content, entries["design/module-depth"].content);
  for (const role of Object.values(roles))
    for (const entry of Object.values(entries))
      assert.ok(!role.instructions.includes(entry.content));
});

test("category lookup lists only references without injecting bodies; respects role permissions", () => {
  const menu = knowledgeFor(entries, "cerebri", {topic:"design"}).content;
  assert.match(menu, /design\/module-depth/);
  assert.match(menu, /design\/competing-designs/);
  assert.match(menu, /cerebri-design/);
  assert.ok(!menu.includes(entries["design/module-depth"].content));
  assert.ok(!menu.includes("implement/test-driven-change"));
  assert.throws(() => knowledgeFor(entries, "cerebri-critic", {topic:"design"}), /outside/);
  assert.throws(() => knowledgeFor(entries, "cerebri", {topic:"design/unknown"}), /Available categories/);
});
