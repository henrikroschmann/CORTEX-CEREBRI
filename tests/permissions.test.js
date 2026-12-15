import test from "node:test";
import assert from "node:assert/strict";
import { agents, permissions } from "../plugin/agents.js";

// Last matching rule wins: the native 2.5.1 host rejected a .env read under these rules.
// This checks rule structure. Effective enforcement is a host property, verified natively.
const glob = pattern => pattern === "*" ? /^/ : new RegExp("^" + pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&")
  .replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
const effect = (id, action, resource) => {
  const rules = permissions(id, agents[id]).filter(r => (r.action === "*" || r.action === action) && glob(r.resource).test(resource));
  return rules.at(-1)?.effect ?? "deny";
};

test("lead may read, edit and ask for shell, and delegate only to Cerebri specialists", () => {
  assert.equal(effect("cerebri", "read", "src/a.js"), "allow");
  assert.equal(effect("cerebri", "edit", "src/a.js"), "allow");
  assert.equal(effect("cerebri", "shell", "git commit -m x"), "ask");
  assert.equal(effect("cerebri", "subagent", "cerebri-critic"), "allow");
  assert.equal(effect("cerebri", "subagent", "other"), "deny");
});

test("specialists are read only and cannot edit, run shell or delegate", () => {
  for (const id of ["cerebri-investigator", "cerebri-architect", "cerebri-critic"]) {
    assert.equal(effect(id, "read", "src/a.js"), "allow");
    for (const action of ["edit", "shell", "subagent", "question", "external_directory", "submit_plan"])
      assert.equal(effect(id, action, "cerebri-critic"), "deny", id + " " + action);
  }
});

test("environment files are neither read nor edited by any Cerebri agent", () => {
  for (const id of Object.keys(agents))
    for (const action of ["read", "edit"])
      for (const path of [".env", "app/.env", "app/.env.local", "prod.env"])
        assert.equal(effect(id, action, path), "deny", id + " " + action + " " + path);
});

test("skills are limited to the roles' own namespaced skills", () => {
  assert.equal(effect("cerebri", "skill", "cerebri-plan"), "allow");
  assert.equal(effect("cerebri-critic", "skill", "cerebri-challenge"), "allow");
  assert.equal(effect("cerebri-critic", "skill", "cerebri-implement"), "deny");
  assert.equal(effect("cerebri", "skill", "unrelated"), "deny");
});
