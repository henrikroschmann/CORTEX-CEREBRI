import test from "node:test";
import assert from "node:assert/strict";
import { sessionView } from "../plugin/view.js";
import { sidebarLines } from "../tui/model.js";

const info = (agent, directory = "/a") => ({ agent, location:{ directory }, title:"secret", prompt:"secret" });
const text = view => sidebarLines(view).map(x => x.text);

function host(rows, extra = {}) {
  return {
    session: {
      get:id => rows[id], family:() => Object.keys(rows),
      root:id => id === "other" ? "other" : "a",
      status:id => id === "child" ? "running" : "idle",
      ...extra.session,
    },
    location: extra.location,
  };
}

test("child selection follows root, isolates teams and projects only display fields", () => {
  const rows = {
    a:{ ...info("cerebri"), model:{ providerID:"local", id:"m", secret:"secret" } },
    child:info("cerebri-critic"), foreign:info("cerebri-architect", "/b"),
    other:info("cerebri-investigator"), unrelated:info("custom"),
  };
  const data = host(rows);
  const view = sessionView(data, "child");
  assert.equal(view.agent, "cerebri");
  assert.equal(view.model, "local/m");
  assert.deepEqual(view.team, [{ agent:"cerebri-critic", status:"running" }]);
  assert.equal(JSON.stringify(view).includes("secret"), false);
  assert.equal(sessionView(data, "foreign"), null);
  rows.a = info("build");
  assert.deepEqual(text(sessionView(data, "a")), ["Cerebri","Active build · idle","Model unknown","critic · running"]);
  delete rows.a;
  assert.deepEqual(sidebarLines(sessionView(data, "child")), []);
});

test("unknown status stays unknown and labels are bounded single lines", () => {
  const data = { session:{ root:id => id, get:() => info("a\n" + "b".repeat(90)), family:() => [], status:() => undefined } };
  const view = sessionView(data, "a");
  assert.equal(view.status, "unknown");
  assert.equal(view.agent.length, 60);
  assert.doesNotMatch(view.agent, /\n/);
});

test("shows observed activity, waiting approvals, usage and specialist outcomes", () => {
  const rows = {
    a:{ ...info("cerebri"), model:{ providerID:"p", id:"m" }, tokens:{ input:12300, output:2100 }, cost:0.0412, location:{ directory:"/a" } },
    c:{ ...info("cerebri-critic"), outcome:"succeeded" },
  };
  const messages = [
    { type:"assistant", content:[
      { type:"tool", name:"skill", state:{ status:"completed", input:{ id:"cerebri-plan" }, content:[{ text:"SECRET BODY" }] } },
      { type:"tool", name:"skill", state:{ status:"completed", input:{ id:"cerebri-plan" } } },
      { type:"tool", name:"skill", state:{ status:"completed", input:{ id:"other-skill" } } },
      { type:"tool", name:"skill", state:{ status:"error", input:{ id:"cerebri-verify" } } },
      { type:"tool", name:"edit", state:{ status:"completed", input:{ path:"/secret" } } },
      { type:"tool", name:"edit", state:{ status:"completed" } },
      { type:"tool", name:"shell", state:{ status:"running", input:{ command:"echo SECRET" } } },
    ] },
  ];
  const data = host(rows, {
    session:{
      status:id => id === "a" ? "running" : "idle",
      message:{ list:id => id === "a" ? messages : [] },
      permission:{ list:id => id === "a" ? [{ action:"shell", resources:["echo SECRET"] }] : [] },
    },
    location:{ vcs:{ info:() => ({ branch:{ current:"feat/x", default:"main" } }) } },
  });
  const view = sessionView(data, "a");
  assert.equal(JSON.stringify(view).includes("SECRET"), false);
  assert.deepEqual(text(view), [
    "Cerebri", "Active cerebri · running", "Waiting for you: shell", "Model p/m", "Branch feat/x",
    "Skills loaded plan", "Tools 7 (skill 4, edit 2, shell 1)", "Tokens 12.3k in / 2.1k out · $0.04", "critic · finished",
  ]);
  data.session.permission.list = () => [];
  assert.ok(text(sessionView(data, "a")).includes("Running shell"));
});

test("missing optional host facts are omitted, never invented", () => {
  const data = host({ a:{ ...info("cerebri"), model:{ providerID:"p", id:"m" }, tokens:{ input:"x" }, cost:-1 } });
  assert.deepEqual(text(sessionView(data, "a")), ["Cerebri", "Active cerebri · idle", "Model p/m"]);
});
