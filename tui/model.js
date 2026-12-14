// Turns a server snapshot and host session facts into sidebar lines. No JSX
// here so that every case can be tested without a terminal.
const marks = { passed: "✓", failed: "✗", running: "…", pending: "○" };

export function sidebarLines({ snapshot, unavailable, agent, model, team = [] }) {
  const line = (text, tone = "base") => ({ text, tone });
  const lead = agent === "cerebri";
  if (unavailable) return lead ? [line("Cerebri", "title"), line("Status unavailable", "muted")] : [];
  if (!snapshot) return [];
  if (snapshot.version !== 1) return [line("Cerebri", "title"), line("Sidebar and plugin versions differ", "warning")];
  if (!snapshot.managed) return lead ? [line("Cerebri", "title"), line("Waiting for a request", "muted")] : [];

  const out = [line("Cerebri", "title")];
  if (!lead) out.push(line("Not gating: agent is " + (agent ?? "unknown"), "muted"));
  const { phase, path } = snapshot;
  const tone = phase === "blocked" ? "error" : phase === "completed" ? "success" : ["approval", "paused"].includes(phase) ? "warning" : "base";
  out.push(line(phase + (snapshot.verified ? " (verified)" : ""), tone));
  if (snapshot.intent) out.push(line(snapshot.intent + " · " + snapshot.profile + " profile", "muted"));
  if (model) out.push(line("Lead " + model, "muted"));

  // "ready" sits between the last gate and completion. A blocked or paused
  // workflow does not record where it stopped, so no step is claimed as done.
  const at = phase === "ready" ? path.indexOf("completed") : phase === "completed" ? path.length : path.indexOf(phase);
  if (at >= 0) for (const [i, step] of path.entries())
    out.push(line((i < at ? "✓ " : i === at ? "● " : "○ ") + step, i === at ? "base" : "muted"));

  if (snapshot.approvalPending) out.push(line("Reply approve in the chat", "warning"), line("or /cerebri-cancel", "muted"));
  if (snapshot.reason && phase !== "completed") out.push(line(snapshot.reason, phase === "blocked" ? "error" : "muted"));
  if (phase === "blocked") out.push(line("Reply continue, or /cerebri-cancel", "muted"));
  if (snapshot.needsRecovery) out.push(line("Needs a reply or /cerebri-resume", "warning"));
  if (snapshot.checks.length) {
    out.push(line("Checks " + snapshot.checks.filter(c => c.status === "passed").length + "/" + snapshot.checks.length, "muted"));
    for (const c of snapshot.checks) out.push(line("  " + marks[c.status] + " " + c.id, c.status === "failed" ? "error" : "muted"));
  }
  if (snapshot.review) out.push(line("Review " + snapshot.review.toLowerCase(), "muted"));
  for (const member of team)
    out.push(line((member.running ? "● " : "○ ") + member.agent.replace(/^cerebri-/, "") + (member.running ? " working" : " idle"), "muted"));
  if (snapshot.continuations || snapshot.remediations)
    out.push(line("Continued " + snapshot.continuations + "/8 · fixes " + snapshot.remediations + "/4", "muted"));
  return out;
}
