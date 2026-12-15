/** @jsxImportSource @opentui/solid */
import { Plugin } from "@opencode/plugin/tui";
import { createMemo, For } from "solid-js";
import { sessionView } from "../plugin/view.js";
import { sidebarLines } from "./model.js";

function Sidebar(props) {
  const { context } = props;
  const lines = createMemo(() => sidebarLines(sessionView(context.data.session, props.sessionID)));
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
