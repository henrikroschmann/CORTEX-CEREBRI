import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Plugin, Skill, Model } from "@opencode/plugin";
import { catalog } from "../core/policy.js";
import { setupCerebri } from "./adapter.js";
import { loadKnowledge } from "../core/knowledge.js";
import { captureArtifact, captureContent, hashText, inspectRepository } from "../core/evidence.js";
import { prepareOperation } from "../core/operations.js";
import { randomUUID } from "node:crypto";

export default Plugin.define({
  id: "cortex-cerebri",
  async setup(ctx) {
    const entries = await Promise.all(catalog.map(async ({id,description}) => {
      const path = fileURLToPath(new URL("../skills/" + id + "/SKILL.md", import.meta.url));
      const raw = await readFile(path, "utf8");
      const end = raw.indexOf("\n---\n", 4);
      if (!raw.startsWith("---\n") || end < 0) throw new Error("Invalid Cerebri skill: " + id);
      return {id: Skill.ID.make("cerebri-" + id), name: Skill.Name.make("cerebri-" + id), description, path: Skill.Info.fields.path.make(path), content: raw.slice(end+5).trim(), autoinvoke: false};
    }));
    const knowledge = await loadKnowledge(relative => readFile(new URL("../" + relative, import.meta.url), "utf8"));
    return setupCerebri(ctx, entries, value => Model.Ref.parse(value), knowledge, {capture:captureArtifact,content:captureContent,hash:hashText,inspect:inspectRepository,prepare:prepareOperation,newID:randomUUID});
  },
});
