import { roles } from "./policy.js";

// Closed catalog: callers supply topic IDs, never filesystem paths.
export const knowledgeCatalog = Object.freeze([
  {
    "skill": "understand",
    "id": "understand/decision-interview",
    "description": "Decision dependencies, acceptance examples and consequential ambiguity."
  },
  {
    "skill": "understand",
    "id": "understand/domain-model",
    "description": "Domain terms, invariants, scenarios, glossary and ADR economy."
  },
  {
    "skill": "investigate",
    "id": "investigate/reuse-impact",
    "description": "Reuse decision ladder and full change impact."
  },
  {
    "skill": "investigate",
    "id": "investigate/navigation-dependencies",
    "description": "Trace unfamiliar systems, hotspots and dependency decisions."
  },
  {
    "skill": "design",
    "id": "design/module-depth",
    "description": "Module depth, deletion test, seams and dependency classification."
  },
  {
    "skill": "design",
    "id": "design/competing-designs",
    "description": "Compare genuinely different designs and targeted architecture improvements."
  },
  {
    "skill": "plan",
    "id": "plan/verifiable-slices",
    "description": "Vertical increments and explicit verification boundaries."
  },
  {
    "skill": "plan",
    "id": "plan/delegation-isolation",
    "description": "Bounded handoffs, worktree safety, independent review."
  },
  {
    "skill": "implement",
    "id": "implement/test-driven-change",
    "description": "Discriminating red-green tests, refactoring and countermeasures."
  },
  {
    "skill": "implement",
    "id": "implement/simplicity-refactor",
    "description": "Complete minimal change, scope, justified abstractions and refactors."
  },
  {
    "skill": "diagnose",
    "id": "diagnose/causal-tracing",
    "description": "Backwards root cause tracing, boundary instrumentation and hypotheses."
  },
  {
    "skill": "diagnose",
    "id": "diagnose/failure-escalation",
    "description": "Stop speculative attempts; distinguish environment, test and architectural failure."
  },
  {
    "skill": "verify",
    "id": "verify/behavior-evidence",
    "description": "Claim-to-check mapping, real behavior, freshness and false positives."
  },
  {
    "skill": "verify",
    "id": "verify/controlled-performance",
    "description": "Benchmark design, measurement validity, repeated trials and keep/revert."
  },
  {
    "skill": "challenge",
    "id": "challenge/structural-simplification",
    "description": "Find concrete opportunities to eliminate complexity and improve ownership."
  },
  {
    "skill": "challenge",
    "id": "challenge/correctness-risk",
    "description": "Independent contract, security, state and evidence challenge."
  }
].map(Object.freeze));

export async function loadKnowledge(readText) {
  const entries = await Promise.all(knowledgeCatalog.map(async topic => {
    const filename = topic.id.split("/")[1];
    const content = await readText("skills/" + topic.skill + "/references/" + filename + ".md");
    if (typeof content !== "string" || !content.trim() || content.length > 20000)
      throw new Error("Missing, empty or oversized Cerebri knowledge: " + topic.id);
    return [topic.id, Object.freeze({ ...topic, content: content.trim() })];
  }));
  return Object.freeze(Object.fromEntries(entries));
}

export function knowledgeFor(entries, agent, input) {
  if (!Object.hasOwn(roles, agent)) throw new Error("Cerebri role required.");
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).length !== 1 || typeof input.topic !== "string")
    throw new Error("Provide one knowledge category or exact topic ID.");
  const category = input.topic;
  if (knowledgeCatalog.some(t => t.skill === category)) {
    if (!roles[agent].skills.includes(category))
      throw new Error("Knowledge category is outside this role's skill permissions.");
    const topics = knowledgeCatalog.filter(t => t.skill === category && Object.hasOwn(entries, t.id));
    return {content: "Choose one relevant reference from " + category + ":\n" +
      topics.map(t => "- " + t.id + " — " + t.description).join("\n") +
      "\nCall cerebri_knowledge again with the exact reference ID. For the core methodology use native skill cerebri-" + category + "."};
  }
  if (!Object.hasOwn(entries, category))
    throw new Error("Unknown knowledge topic. Available categories: " + roles[agent].skills.join(", ") + ". Use a category to list its reference IDs.");
  const topic = entries[category];
  if (!roles[agent].skills.includes(topic.skill))
    throw new Error("Knowledge topic is outside this role's skill permissions.");
  return topic;
}
