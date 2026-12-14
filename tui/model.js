export function sidebarLines(view) {
  if (!view) return [];
  const { agent, status, model, team } = view;
  return [
    { text: "Cerebri", tone: "title" },
    { text: "Active " + agent + " · " + status, tone: "base" },
    { text: "Model " + model, tone: "muted" },
    ...team.map(member => ({
      text: member.agent.slice("cerebri-".length) + " · " + member.status, tone: "muted",
    })),
  ];
}
