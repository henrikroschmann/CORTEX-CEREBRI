/** @jsxImportSource @opentui/solid */
// Read-only sidebar section. It asks the server plugin for state and never
// sends anything to a model or a session.
import { Plugin } from "@opencode/plugin/tui";
import { createEffect, createMemo, createSignal, For, onCleanup } from "solid-js";
import { rpcDefinition } from "../plugin/rpc.js";
import { sidebarLines } from "./model.js";

function Sidebar(props) {
  const { context, rpc } = props;
  const [loaded, setLoaded] = createSignal({});
  const rootID = () => context.data.session.root(props.sessionID);
  let sequence = 0;
  // Only the newest request may update the view.
  const refresh = async id => {
    const mine = ++sequence;
    try {
      const snapshot = await rpc.snapshot({ sessionID: id }, { location: context.data.session.get(id)?.location });
      if (mine === sequence) setLoaded({ id, snapshot });
    } catch {
      if (mine === sequence) setLoaded({ id, unavailable: true });
    }
  };
  createEffect(() => {
    const id = rootID();
    // Refetch on a session switch, an agent switch and each run start or end.
    context.data.session.get(id)?.agent;
    context.data.session.status(id);
    void refresh(id);
  });
  onCleanup(rpc.events.on("changed", event => {
    if (event.data.sessionID === rootID()) void refresh(rootID());
  }));
  onCleanup(context.data.on("server.connected", () => void refresh(rootID())));

  const lines = createMemo(() => {
    const id = rootID(), info = context.data.session.get(id), state = loaded();
    const current = state.id === id ? state : {};
    const team = context.data.session.family(id).filter(x => x !== id)
      .map(x => ({ agent: context.data.session.get(x)?.agent ?? "", running: context.data.session.status(x) === "running" }))
      .filter(x => x.agent.startsWith("cerebri-"));
    return sidebarLines({ ...current, agent: info?.agent, team,
      model: info?.model ? info.model.providerID + "/" + info.model.id : null });
  });
  const color = tone => {
    const text = context.theme.text;
    if (tone === "title") return text.base;
    if (tone === "muted") return text.muted;
    return text.feedback[tone]?.base ?? text.base;
  };
  return (
    <box flexDirection="column">
      <For each={lines()}>{line => <text fg={color(line.tone)}>{line.tone === "title" ? <b>{line.text}</b> : line.text}</text>}</For>
    </box>
  );
}

export default Plugin.define({
  id: "cortex-cerebri",
  setup(context) {
    const rpc = context.client.rpc(rpcDefinition);
    return context.ui.slot({
      append: "sidebar.content",
      render: input => <Sidebar context={context} rpc={rpc} sessionID={input.sessionID} />,
    });
  },
});
