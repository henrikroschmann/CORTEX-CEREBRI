const compact = n => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);

export function sidebarLines(view) {
  if (!view) return [];
  const { agent, status, model, team, waiting = [], branch, skills = [], tools = 0, top = [], current } = view;
  const lines = [
    { text: "Cerebri", tone: "title" },
    { text: "Active " + agent + " · " + status, tone: "base" },
  ];
  if (waiting.length) lines.push({ text: "Waiting for you: " + waiting.join(", "), tone: "base" });
  else if (current) lines.push({ text: "Running " + current, tone: "base" });
  lines.push({ text: "Model " + model, tone: "muted" });
  if (branch) lines.push({ text: "Branch " + branch, tone: "muted" });
  if (skills.length) lines.push({ text: "Skills loaded " + skills.join(", "), tone: "muted" });
  if (tools) lines.push({ text: "Tools " + tools + " (" + top.map(([n, c]) => n + " " + c).join(", ") + ")", tone: "muted" });
  if (view.tokensIn !== undefined && view.tokensOut !== undefined && view.tokensIn + view.tokensOut > 0) {
    const cost = view.cost ? " · $" + view.cost.toFixed(2) : "";
    lines.push({ text: "Tokens " + compact(view.tokensIn) + " in / " + compact(view.tokensOut) + " out" + cost, tone: "muted" });
  }
  for (const member of team)
    lines.push({ text: member.agent.slice("cerebri-".length) + " · " + member.status, tone: "muted" });
  return lines;
}
