import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm, symlink, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { captureArtifact, hashText, inspectRepository } from "../core/evidence.js";

test("Git fingerprint covers index, dirty, deleted and nonignored untracked content", async () => {
  const dir = await mkdtemp(join(tmpdir(), "cerebri-artifact-"));
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], { stdio: "pipe" });
  try {
    git("init", "-q"); git("config", "user.email", "fixture@example.invalid"); git("config", "user.name", "Fixture");
    await writeFile(join(dir, "src.txt"), "original"); await writeFile(join(dir, ".gitignore"), "ignored.txt\n");
    git("add", "."); git("commit", "-qm", "fixture");
    const baseline = await captureArtifact(dir);
    assert.equal(await captureArtifact(dir), baseline);
    await writeFile(join(dir, "ignored.txt"), "ignored"); assert.equal(await captureArtifact(dir), baseline);
    await writeFile(join(dir, "src.txt"), "changed"); const dirty = await captureArtifact(dir); assert.notEqual(dirty, baseline);
    git("add", "src.txt"); assert.notEqual(await captureArtifact(dir), dirty);
    await writeFile(join(dir, "new.txt"), "untracked"); const extra = await captureArtifact(dir);
    await writeFile(join(dir, "new.txt"), "changed untracked"); assert.notEqual(await captureArtifact(dir), extra);
    const before = await captureArtifact(dir); await rm(join(dir, "src.txt")); assert.notEqual(await captureArtifact(dir), before);
    await mkdir(join(dir, "nested")); await assert.rejects(captureArtifact(join(dir, "nested")), /repository root/);
    await symlink("/etc/passwd", join(dir, "link")); await assert.rejects(captureArtifact(dir), /unsupported/);
    assert.match(hashText("example"), /^sha256:[a-f0-9]{64}$/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("fixed Git status reports dirty and untracked paths without mutating index", async () => {
  const dir = await mkdtemp(join(tmpdir(), "cerebri-status-"));
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], {stdio:"pipe"});
  try {
    git("init","-q");git("config","user.email","fixture@example.invalid");git("config","user.name","Fixture");
    await writeFile(join(dir,"src.txt"),"original");git("add",".");git("commit","-qm","fixture");
    assert.equal((await inspectRepository(dir)).clean,true);
    await writeFile(join(dir,"src.txt"),"changed");await writeFile(join(dir,"new.txt"),"new");
    const before = await captureArtifact(dir);
    const result = await inspectRepository(dir);
    assert.equal(result.available,true);assert.equal(result.clean,false);
    assert.match(result.status,/ M src\.txt/);assert.match(result.status,/\?\? new\.txt/);
    assert.equal(await captureArtifact(dir),before);
    await mkdir(join(dir,"nested"));await assert.rejects(inspectRepository(join(dir,"nested")),/repository root/);
  } finally {await rm(dir,{recursive:true,force:true});}
});
