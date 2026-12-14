import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classify, toBoolean } from "../core/policy.js";
import { createFlow, transition, phasePermission } from "../core/lifecycle.js";
import { captureArtifact, captureContent, inspectRepository } from "../core/evidence.js";

const A="sha256:"+"a".repeat(64),B="sha256:"+"b".repeat(64);
const risk={intent:"change",clear:true,localized:true,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};

test("only true/false words are accepted, in any case",()=>{
 for(const v of [true,"true","True","TRUE"])assert.equal(toBoolean(v,"x"),true);
 for(const v of [false,"false","False","FALSE"])assert.equal(toBoolean(v,"x"),false);
 for(const v of ["yes","no",""," true",0,1,null,undefined,[],{}])assert.throws(()=>toBoolean(v,"x"),/x must be exactly true or false/);
});
test("string signals are stored as booleans so False cannot act truthy",()=>{
 const strings=Object.fromEntries(Object.entries(risk).map(([k,v])=>[k,typeof v==="boolean"?(v?"True":"False"):v]));
 assert.equal(classify(strings).profile,"fast");
 const f=transition(createFlow("w"),{type:"route",risk:strings});
 assert.deepEqual(f.risk,risk);assert.equal(f.floor.approvalRequired,false);
 const {clear,...missing}=risk;
 assert.throws(()=>classify(missing),/every boolean/);
 assert.throws(()=>classify({...risk,clear:"maybe"}),/clear must be exactly true or false/);
});

function operating(extra={}){
 let f=transition(createFlow("w"),{type:"route",risk:{...risk,intent:"operate",clear:false,consequential:true,...extra}});
 return transition(f,{type:"discovered",summary:"branch",reuse:"git",artifact:A,operations:["commit"]});
}
const done=f=>transition(f,{type:"operationResult",action:"commit",ok:true,detail:"commit abc"});
test("operate needs no plan or approval, has no shell or edits, never verifies",()=>{
 let f=operating();
 assert.equal(f.phase,"operate");
 assert.equal(phasePermission(f,"shell"),false);
 assert.equal(phasePermission(f,"edit"),false);
 assert.equal(phasePermission(f,"subagent",["cerebri-critic"]),false);
 assert.throws(()=>transition(f,{type:"candidate",artifact:A}));
 assert.throws(()=>transition(f,{type:"operated",summary:"committed",artifact:A}),/No successful result for: commit/);
 assert.throws(()=>transition(f,{type:"operationResult",action:"push",ok:true,detail:""}),/outside this request/);
 const failed=transition(f,{type:"operationResult",action:"commit",ok:false,detail:"hook"});
 assert.throws(()=>transition(failed,{type:"operated",summary:"x",artifact:A}),/No successful result/);
 f=transition(done(f),{type:"operated",summary:"committed",artifact:A});
 assert.equal(f.phase,"ready");assert.equal(phasePermission(f,"shell"),false);
 f=transition(f,{type:"finish",artifact:A,background:0});
 assert.equal(f.phase,"completed");assert.equal(f.verified,false);
});
test("operate blocks when file content drifts, at report or at delivery",()=>{
 assert.equal(transition(done(operating()),{type:"operated",summary:"x",artifact:B}).phase,"blocked");
 const ready=transition(done(operating()),{type:"operated",summary:"x",artifact:A});
 assert.equal(transition(ready,{type:"finish",artifact:B,background:0}).phase,"blocked");
});
test("a change request cannot be reclassified as operate after it was routed",()=>{
 let f=transition(createFlow("w"),{type:"route",risk});
 assert.throws(()=>transition(f,{type:"route",risk:{...risk,intent:"operate"}}),/intent is locked/);
});

async function repo(){
 const dir=await mkdtemp(join(tmpdir(),"cerebri-ops-"));
 const git=(...a)=>execFileSync("git",["-C",dir,"-c","user.name=t","-c","user.email=t@example.invalid",...a],{stdio:"pipe"});
 git("init","-q","-b","main");
 await writeFile(join(dir,"a.txt"),"one\n");await writeFile(join(dir,"gone.txt"),"bye\n");
 await writeFile(join(dir,".env"),"TOKEN=old\n");await writeFile(join(dir,"prod.ENV"),"K=old\n");
 git("add","-f",".");git("commit","-qm","init");
 return {dir,git};
}
test("content identity survives branch, stage and commit, including a deletion, but not edits",async()=>{
 const {dir,git}=await repo();
 try{
  await writeFile(join(dir,"a.txt"),"two\n");await writeFile(join(dir,"new.txt"),"n\n");await rm(join(dir,"gone.txt"));
  const content=await captureContent(dir),artifact=await captureArtifact(dir);
  git("checkout","-qb","feature/x");git("add","-A");git("commit","-qm","work");
  assert.equal(await captureContent(dir),content);
  assert.notEqual(await captureArtifact(dir),artifact);
  await writeFile(join(dir,"a.txt"),"three\n");
  assert.notEqual(await captureContent(dir),content);
  await rm(join(dir,"new.txt"));assert.notEqual(await captureContent(dir),content);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test("inspection reports the branch and diffs without .env content",async()=>{
 const {dir,git}=await repo();
 try{
  assert.equal((await inspectRepository(dir)).branch,"main");
  assert.equal((await inspectRepository(dir)).clean,true);
  await writeFile(join(dir,"a.txt"),"two\n");
  await writeFile(join(dir,".env"),"TOKEN=SECRET1\n");await writeFile(join(dir,"prod.ENV"),"K=SECRET2\n");
  const unstaged=(await inspectRepository(dir,{diff:"unstaged"})).diff.text;
  assert.match(unstaged,/\+two/);assert.doesNotMatch(unstaged,/SECRET/);
  assert.equal((await inspectRepository(dir,{diff:"staged"})).diff.text,"");
  git("mv",".env","renamed.env");git("add","-A");
  const staged=(await inspectRepository(dir,{diff:"staged"})).diff.text;
  assert.match(staged,/\+two/);assert.doesNotMatch(staged,/SECRET/);
  await assert.rejects(inspectRepository(dir,{diff:"HEAD~1"}),/staged or unstaged/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
