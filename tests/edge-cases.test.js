import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile, symlink, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureContent, inspectRepository } from "../core/evidence.js";
import { prepareOperation } from "../core/operations.js";

async function repo(fn,{commit=true}={}){
 const dir=await mkdtemp(join(tmpdir(),"cerebri-edge-"));
 const git=(...a)=>execFileSync("git",["-C",dir,"-c","user.name=t","-c","user.email=t@example.invalid",...a],{stdio:"pipe"});
 try{
  git("init","-q","-b","main");await writeFile(join(dir,"a.txt"),"one\n");
  if(commit){git("add",".");git("commit","-qm","init");}
  await fn(dir,git);
 }finally{await rm(dir,{recursive:true,force:true});}
}

test("operations work in a repository with a symlink, and retargeting it is drift",()=>repo(async(dir,git)=>{
 await symlink("a.txt",join(dir,"link"));git("add",".");git("commit","-qm","link");
 const before=await captureContent(dir);
 await rm(join(dir,"link"));await symlink("missing",join(dir,"link"));
 assert.notEqual(await captureContent(dir),before);
}));
test("a nested repository does not make operations impossible",()=>repo(async(dir)=>{
 await mkdir(join(dir,"vendor"));execFileSync("git",["-C",join(dir,"vendor"),"init","-q"]);
 await writeFile(join(dir,"vendor","x"),"x");
 assert.match(await captureContent(dir),/^sha256:/);
}));
test("the first commit of a new repository is not drift",()=>repo(async(dir,git)=>{
 const before=await captureContent(dir);
 git("add",".");git("commit","-qm","first");
 assert.equal(await captureContent(dir),before);
},{commit:false}));
test("an oversized diff is reported without losing branch and status",()=>repo(async(dir)=>{
 await writeFile(join(dir,"a.txt"),"x".repeat(9*1024*1024));
 const r=await inspectRepository(dir,{diff:"unstaged"});
 assert.equal(r.branch,"main");assert.match(r.status,/a\.txt/);
 assert.equal(r.diff.available,false);
}));

const operate=async(dir,input)=>(await prepareOperation(dir,input)).execute();
test("git operations refuse flags, stray paths, secrets, unexpected staging and the default branch",()=>repo(async(dir,git)=>{
 const remote=await mkdtemp(join(tmpdir(),"cerebri-remote-"));
 try{
  execFileSync("git",["init","-q","--bare",remote]);git("remote","add","origin",remote);git("config","user.name","t");git("config","user.email","t@example.invalid");
  await writeFile(join(dir,"a.txt"),"two\n");await writeFile(join(dir,"notes.md"),"draft\n");await writeFile(join(dir,"prod.env"),"K=1\n");
  await assert.rejects(prepareOperation(dir,{action:"push"}),/default branch/);
  await assert.rejects(prepareOperation(dir,{action:"branch",name:"--orphan"}),/Invalid branch name/);
  await assert.rejects(prepareOperation(dir,{action:"branch",name:"bad..name"}),/check-ref-format/);
  for(const paths of [["."],["*"],["../x"],["missing"]])await assert.rejects(prepareOperation(dir,{action:"stage",paths}),/Not a changed file/);
  await assert.rejects(prepareOperation(dir,{action:"stage",paths:[":/"]}),/not directories/);
  await assert.rejects(prepareOperation(dir,{action:"stage",paths:["prod.env"]}),/environment file/);
  await assert.rejects(prepareOperation(dir,{action:"push",force:true}),/does not apply/);
  await operate(dir,{action:"branch",name:"feature/x"});
  // A hook that filters by glob must still see its files.
  const hook=join(dir,".git","hooks","pre-commit");
  await writeFile(hook,"#!/bin/sh\ngit diff --cached --name-only -- '*.js' | grep -q . && exit 1\nexit 0\n",{mode:0o755});
  await writeFile(join(dir,"b.js"),"bad\n");await operate(dir,{action:"stage",paths:["b.js"]});
  await assert.rejects(operate(dir,{action:"commit",message:"m",paths:["b.js"]}),/commit failed/);
  git("reset","-q","b.js");await rm(join(dir,"b.js"));await rm(hook);
  await operate(dir,{action:"stage",paths:["a.txt"]});
  git("add","notes.md");
  await assert.rejects(prepareOperation(dir,{action:"commit",message:"m",paths:["a.txt"]}),/Staged files differ/);
  git("reset","-q","notes.md");
  const pending=await prepareOperation(dir,{action:"commit",message:"m",paths:["a.txt"]});
  git("add","notes.md");await assert.rejects(pending.execute(),/Staged files differ/);git("reset","-q","notes.md");
  assert.match(await operate(dir,{action:"commit",message:"m",paths:["a.txt"]}),/^commit [0-9a-f]+/);
  await operate(dir,{action:"push"});
  assert.equal(git("ls-remote","origin","refs/heads/feature/x").toString().split("\t")[0],git("rev-parse","HEAD").toString().trim());
  git("commit","-q","--amend","-m","rewritten");
  await assert.rejects(operate(dir,{action:"push"}),/push failed/);
  await assert.rejects(prepareOperation(dir,{action:"push",remote:remote}),/Unknown remote/);
 }finally{await rm(remote,{recursive:true,force:true});}
}));
