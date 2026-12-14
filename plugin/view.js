// What the sidebar may see. Fields are picked one by one so that plans,
// discovery notes, check commands and command output never leave the server.
const paths = {
  change: ["discover", "plan", "implement", "validate", "completed"],
  plan: ["discover", "plan", "completed"],
  explain: ["discover", "plan", "completed"],
  review: ["discover", "plan", "challenge", "completed"],
  operate: ["discover", "operate", "completed"],
};
const clip = value => typeof value === "string" ? value.slice(0, 300) : null;

export function toSnapshot({ flow, revision, leased }, sessionID, agent) {
  const base = { version: 1, sessionID, agent: agent ?? null };
  if (flow.phase === "not-started") return { ...base, managed: false };
  const decision = flow.routing, intent = decision ? flow.intentLock : null;
  const path = [...(paths[intent] ?? paths.change)];
  if (intent === "change" && decision?.reviewRequired) path.splice(path.indexOf("completed"), 0, "challenge");
  if (flow.approvalToken || flow.phase === "approval") path.splice(path.indexOf("implement"), 0, "approval");
  const pending = new Set((flow.pendingChecks ?? []).map(c => c.id));
  return {
    ...base, managed: true, workflowID: flow.id, revision, phase: flow.phase, path, intent,
    profile: flow.profile, reason: clip(flow.reason), approvalPending: flow.phase === "approval",
    checks: (flow.plan?.checks ?? []).map(c => {
      const seen = flow.checks?.find(e => e.id === c.id);
      return { id: c.id, status: seen ? (seen.exitCode === 0 ? "passed" : "failed") : pending.has(c.id) ? "running" : "pending" };
    }),
    review: flow.review?.verdict ?? (decision?.reviewRequired ? (flow.phase === "challenge" ? "due" : "required") : null),
    continuations: flow.continuations ?? 0, remediations: flow.attempts ?? 0,
    verified: flow.verified === true, needsRecovery: !leased && !["completed", "cancelled"].includes(flow.phase),
  };
}

// Sessions from another repository location are reported as unmanaged.
export async function snapshotFor(ctx, view, sessionID) {
  const get = async id => {
    const result = await ctx.session.get({ sessionID: id });
    const info = result?.data ?? result;
    return info?.id === id && info.location?.directory === ctx.location.directory ? info : null;
  };
  let info = await get(sessionID).catch(() => null);
  if (info?.parentID) info = await get(info.parentID).catch(() => null);
  if (!info) return { version: 1, sessionID, agent: null, managed: false };
  return toSnapshot(await view(info.id), info.id, info.agent);
}
