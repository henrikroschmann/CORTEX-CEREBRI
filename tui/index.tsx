/** @jsxImportSource @opentui/solid */
import { Plugin } from "@opencode/plugin/tui";
import { createEffect, createMemo, For } from "solid-js";
import { sessionView } from "../plugin/view.js";
import { sidebarLines } from "./model.js";

function Sidebar(props) {
  const { context } = props;
  // Ask the host to load the facts the view reads. Failures only leave them unknown.
  createEffect(() => {
    const root = context.data.session.root(props.sessionID);
    for (const load of [context.data.session.message.sync, context.data.session.permission.sync])
      Promise.resolve().then(() => load(root)).catch(() => {});
  });
  const lines = createMemo(() => sidebarLines(sessionView(context.data, props.sessionID)));
  const color = tone => tone === "muted" ? context.theme.text.muted : context.theme.text.base;
  return (
    <box flexDirection="column">
      <For each={lines()}>{line => <text fg={color(line.tone)}>{line.tone === "title" ? <b>{line.text}</b> : line.text}</text>}</For>
    </box>
  );
}

export default Plugin.define({
  id: "cortex-cerebri",
  setup(context) {
    return context.ui.slot({
      append: "sidebar.content",
      render: input => <Sidebar context={context} sessionID={input.sessionID} />,
    });
  },
});
