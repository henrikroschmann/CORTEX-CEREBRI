// Pick only native display facts. Never copy session titles, messages or paths.
const specialists = new Set(["cerebri-investigator", "cerebri-architect", "cerebri-critic"]);
const label = value => typeof value === "string" && value
  ? value.replace(/[\p{Cc}\p{Cf}]/gu, "").slice(0, 60) : "unknown";

export function sessionView(session, selectedID) {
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
  for (const key of session.family(id)) {
    if (key === id || session.root(key) !== id) continue;
    const member = session.get(key);
    if (member?.location?.directory === directory && specialists.has(member.agent))
      team.push({ agent: member.agent, status: status(key) });
  }
  return {
    agent: label(root.agent), status: status(id), team,
    model: root.model ? label(root.model.providerID) + "/" + label(root.model.id) : "unknown",
  };
}
