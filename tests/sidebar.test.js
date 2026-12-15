import test from "node:test";
import assert from "node:assert/strict";
import { sessionView } from "../plugin/view.js";
import { sidebarLines } from "../tui/model.js";

const info = (agent, directory = "/a") => ({ agent, location:{ directory }, title:"secret", prompt:"secret" });

test("child selection follows root, isolates teams and projects only display fields", () => {
  const rows = {
    a:{ ...info("cerebri"), model:{ providerID:"local", id:"m", secret:"secret" } },
    child:info("cerebri-critic"), foreign:info("cerebri-architect", "/b"),
    other:info("cerebri-investigator"), unrelated:info("custom"),
  };
  const session = {
    get:id => rows[id], family:() => Object.keys(rows),
    root:id => id === "other" ? "other" : "a",
    status:id => id === "child" ? "running" : "idle",
  };
  assert.deepEqual(sessionView(session, "child"), {
    agent:"cerebri", model:"local/m", status:"idle", team:[{ agent:"cerebri-critic", status:"running" }],
  });
  assert.equal(sessionView(session, "foreign"), null);
  rows.a = info("build");
  const lines = sidebarLines(sessionView(session, "a")).map(x => x.text);
  assert.deepEqual(lines, ["Cerebri","Active build · idle","Model unknown","critic · running"]);
  delete rows.a;
  assert.deepEqual(sidebarLines(sessionView(session, "child")), []);
});

test("unknown status stays unknown and labels are bounded single lines", () => {
  const session = {
    root:id => id, get:() => info("a\n" + "b".repeat(90)), family:() => [], status:() => undefined,
  };
  const view = sessionView(session, "a");
  assert.equal(view.status, "unknown");
  assert.equal(view.agent.length, 60);
  assert.doesNotMatch(view.agent, /\n/);
});
