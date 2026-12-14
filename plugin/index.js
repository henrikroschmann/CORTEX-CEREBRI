import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Plugin, Skill, Model } from "@opencode/plugin";
import { agents, permissions, skills } from "./agents.js";

const commands = [
  ["cerebri", "Work with Cerebri", ""],
  ["cerebri-plan", "Investigate and plan", "Plan only. Keep the repository unchanged.\n"],
  ["cerebri-review", "Review a change", "Review only. Use cerebri-challenge. Do not edit.\n"],
  ["cerebri-perf", "Investigate performance", "Measure a baseline before optimizing. Use cerebri-verify.\n"],
];

async function loadSkill(name) {
  const path = fileURLToPath(new URL(`../skills/${name}/SKILL.md`, import.meta.url));
  const raw = (await readFile(path, "utf8")).replaceAll("\r\n", "\n");
  const id = "cerebri-" + name;
  const header = /^---\nname: ([\w-]+)\ndescription: (".*")\n---\n/.exec(raw);
  if (!header || header[1] !== id) throw Error("Invalid Cerebri skill: " + name);
  // Native reads outside the project are denied. Supply just this skill's
  // references with its content instead of granting external directory access.
  const body = raw.slice(header[0].length).trim();
  const refs = [...body.matchAll(/^- (references\/[a-z-]+\.md) —/gm)];
  if (refs.length !== 2) throw Error("Invalid Cerebri references: " + name);
  const articles = await Promise.all(refs.map(async ([, file]) =>
    (await readFile(join(dirname(path), file), "utf8")).trim()));
  return {
    id: Skill.ID.make(id), name: Skill.Name.make(id), description: JSON.parse(header[2]),
    path: Skill.Info.fields.path.make(path), content: [body, ...articles].join("\n\n"), autoinvoke: false,
  };
}

export default Plugin.define({
  id: "cortex-cerebri",
  async setup(ctx) {
    const { defaultAgent = false, models = {} } = ctx.options ?? {};
    if (typeof defaultAgent !== "boolean") throw Error("defaultAgent must be boolean");
    if (!models || typeof models !== "object" || Array.isArray(models) ||
        Object.entries(models).some(([id, value]) => !Object.hasOwn(agents, id) || typeof value !== "string"))
      throw Error("models must map Cerebri agents to provider/model[#variant] strings");
    const refs = new Map(Object.entries(models).map(([id, value]) => [id, Model.Ref.parse(value)]));
    const entries = await Promise.all(skills.map(loadSkill));
    const registrations = [];
    async function cleanup() {
      const failures = [];
      for (const item of registrations.splice(0).reverse()) {
        try { await item.dispose(); } catch (error) { failures.push(error); }
      }
      if (failures.length) throw new AggregateError(failures, "Cerebri cleanup failed");
    }
    try {
      registrations.push(await ctx.skill.transform(editor => {
        for (const entry of entries) {
          if (editor.get(entry.id)) throw Error("Cerebri skill ID collision: " + entry.id);
          editor.add(entry);
        }
      }));
      registrations.push(await ctx.agent.transform(editor => {
        for (const [id, role] of Object.entries(agents)) {
          if (editor.get(id)) throw Error("Cerebri agent ID collision: " + id);
          editor.update(id, agent => {
            agent.description = role.description;
            agent.mode = id === "cerebri" ? "primary" : "subagent";
            agent.instructions = role.instructions;
            agent.permissions = permissions(id, role);
            if (refs.has(id)) agent.model = refs.get(id);
          });
        }
        if (defaultAgent) editor.default("cerebri");
      }));
      registrations.push(await ctx.command.transform(editor => {
        for (const [name, description, prefix] of commands) editor.add({
          name, description,
          async execute({ sessionID, prompt, delivery }) {
            await ctx.session.switchAgent({ sessionID, agent: "cerebri" });
            await ctx.session.prompt({ ...prompt, sessionID, delivery, text: prefix + prompt.text });
          },
        });
      }));
    } catch (error) {
      try { await cleanup(); } catch (failure) { throw new AggregateError([error, failure]); }
      throw error;
    }
    return cleanup;
  },
});
