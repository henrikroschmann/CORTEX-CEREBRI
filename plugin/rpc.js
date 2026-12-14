// Contract shared by the server plugin and the TUI. Read-only: there is no
// method that changes a workflow. Keep this file free of imports so the TUI can
// load it without the server modules.
export const rpcDefinition = Object.freeze({
  id: "cerebri",
  methods: {
    snapshot: {
      input: { type: "object", properties: { sessionID: { type: "string" } }, required: ["sessionID"], additionalProperties: false },
      output: { type: "object" },
    },
  },
  // Carries no workflow content; receivers ask for a snapshot.
  events: {
    changed: { schema: { type: "object", properties: { sessionID: { type: "string" }, revision: { type: "number" } }, required: ["sessionID", "revision"] } },
  },
});
