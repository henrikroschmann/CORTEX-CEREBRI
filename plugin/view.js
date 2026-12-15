// Pick only native display facts. Never copy titles, prompts, tool input or output, or file paths.
const specialists = new Set(["cerebri-investigator", "cerebri-architect", "cerebri-critic"]);
const label = value => typeof value === "string" && value
  ? value.replace(/[\p{Cc}\p{Cf}]/gu, "").slice(0, 60) : "unknown";
const count = value => Number.isFinite(value) && value >= 0 ? value : undefined;
const outcomes = { succeeded: "finished", failed: "failed", interrupted: "stopped" };

function activity(messages) {
  const skills = [];
  const tools = {};
  let total = 0;
  let current;
  for (const message of messages) {
    if (message.type !== "assistant") continue;
    current = undefined;
    for (const part of message.content ?? []) {
      if (part.type !== "tool") continue;
      total++;
      const name = label(part.name);
      const id = part.name === "skill" ? part.state?.input?.id : undefined;
      if (typeof id === "string" && id.startsWith("cerebri-") && part.state?.status !== "error") {
        const skill = label(id.slice("cerebri-".length));
        if (!skills.includes(skill)) skills.push(skill);
      }
      tools[name] = (tools[name] ?? 0) + 1;
      if (part.state?.status === "running" || part.state?.status === "streaming") current = name;
    }
  }
  const top = Object.entries(tools).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
  return { skills, tools: total, top, current };
}

// data is the native TUI data context. Optional facts are omitted when the host does not provide them.
export function sessionView(data, selectedID) {
  const session = data.session;
  const id = session.root(selectedID);
  const root = session.get(id);
  const selected = session.get(selectedID);
  const directory = root?.location?.directory;
  if (!directory || !selected || selected.location?.directory !== directory) return null;
  const status = key => {
    const value = session.status(key);
    return value === "running" || value === "idle" ? value : "unknown";
  };
  const team = [];
  const family = [id];
  for (const key of session.family(id)) {
    if (key === id || session.root(key) !== id) continue;
    const member = session.get(key);
    if (member?.location?.directory === directory && specialists.has(member.agent)) {
      family.push(key);
      const state = status(key);
      team.push({
        agent: member.agent,
        status: state === "idle" && outcomes[member.outcome] ? outcomes[member.outcome] : state,
      });
    }
  }
  const waiting = new Set();
  for (const key of family)
    for (const request of session.permission?.list(key) ?? []) waiting.add(label(request.action));
  const branch = data.location?.vcs?.info(root.location)?.branch?.current;
  const tokens = root.tokens;
  return {
    agent: label(root.agent), status: status(id), team,
    model: root.model ? label(root.model.providerID) + "/" + label(root.model.id) : "unknown",
    waiting: [...waiting].sort(),
    branch: typeof branch === "string" && branch ? label(branch) : undefined,
    ...activity(session.message?.list(id) ?? []),
    tokensIn: count(tokens?.input), tokensOut: count(tokens?.output), cost: count(root.cost),
  };
}
