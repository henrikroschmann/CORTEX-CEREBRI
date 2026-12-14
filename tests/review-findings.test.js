import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, writeFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { prepareOperation } from "../core/operations.js";
import { createFlow, transition } from "../core/lifecycle.js";
import { createLifecycle } from "../plugin/lifecycle.js";
import { inspectRepository } from "../core/evidence.js";

const A="sha256:"+"a".repeat(64);
const risk={intent:"operate",clear:true,localized:true,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
const operate=async(dir,input)=>(await prepareOperation(dir,input)).execute();

async function repo(fn){
 const dir=await mkdtemp(join(tmpdir(),"cerebri-review-"));
 const remote=await mkdtemp(join(tmpdir(),"cerebri-review-remote-"));
 const git=(...a)=>execFileSync("git",["-C",dir,"-c","user.name=t","-c","user.email=t@example.invalid",...a],{stdio:"pipe"});
 try{
  execFileSync("git",["init","-q","--bare","-b","develop",remote]);
  git("init","-q","-b","develop");await writeFile(join(dir,"a.txt"),"one\n");git("add",".");git("commit","-qm","init");
  git("remote","add","origin",remote);
  await fn(dir,git);
 }finally{await rm(dir,{recursive:true,force:true});await rm(remote,{recursive:true,force:true});}
}

test("the pull request body is part of what the owner approves",()=>repo(async(dir,git)=>{
 git("checkout","-qb","feature/x");
 const pr={action:"pr",base:"develop",title:"t",body:"line one\nSECOND LINE"};
 assert.match((await prepareOperation(dir,pr)).summary,/SECOND LINE/);
 await assert.rejects(prepareOperation(dir,{...pr,body:"x".repeat(20001)}),/Invalid body/);
}));
test("a remote default branch of any name is refused without a local origin/HEAD",()=>repo(async(dir,git)=>{
 git("push","-q","origin","develop");await writeFile(join(dir,"a.txt"),"two\n");git("commit","-qam","more");
 await assert.rejects(operate(dir,{action:"push"}),/default branch develop/);
}));
test("a first push to an empty remote still works",()=>repo(async(dir,git)=>{
 git("checkout","-qb","feature/x");assert.equal(await operate(dir,{action:"push"}),"pushed feature/x");
}));
test("an already staged deletion can be listed, and env templates can be published",()=>repo(async(dir,git)=>{
 await writeFile(join(dir,"gone.txt"),"x\n");git("add",".");git("commit","-qm","g");git("rm","-q","gone.txt");
 await writeFile(join(dir,"a.txt"),"two\n");await writeFile(join(dir,".env.example"),"K=\n");
 assert.match(await operate(dir,{action:"stage",paths:["gone.txt","a.txt",".env.example"]}),/gone\.txt/);
 assert.match(await operate(dir,{action:"stage",paths:["gone.txt"]}),/gone\.txt/);
 for(const p of [".env",".env.local","prod.env",".env.example.local"])
  await assert.rejects(prepareOperation(dir,{action:"stage",paths:[p]}),/environment file/);
}));
test("preparing an operation does not run a configured fsmonitor",()=>repo(async(dir,git)=>{
 const marker=join(dir,".git","ran"),monitor=join(dir,".git","mon.sh");
 await writeFile(monitor,"#!/bin/sh\ntouch '"+marker+"'\n",{mode:0o755});
 await writeFile(join(dir,"a.txt"),"two\n");git("config","core.fsmonitor",monitor);
 await prepareOperation(dir,{action:"stage",paths:["a.txt"]});
 assert.equal(existsSync(marker),false);
}));

test("a later failure or an unpushed commit prevents completion",()=>{
 let f=transition(createFlow("w"),{type:"route",risk});
 f=transition(f,{type:"discovered",summary:"s",artifact:A,operations:["stage","commit","push"]});
 const report=(...results)=>transition(results.reduce((s,[action,ok])=>transition(s,{type:"operationResult",action,ok,detail:"d"}),f),
  {type:"operated",summary:"x",artifact:A});
 assert.throws(()=>report(["stage",true],["stage",false],["commit",true],["push",true]),/No successful result for: stage/);
 assert.throws(()=>report(["stage",true],["commit",true],["push",true],["commit",true],["push",false]),/push/);
 assert.throws(()=>report(["stage",true],["commit",true],["push",true],["commit",true]),/not pushed/);
 assert.equal(report(["stage",true],["commit",true],["push",false],["push",true]).phase,"ready");
});

function host(assertPermission){
 const store=new Map(),notices=[];
 const ctx={options:{},location:{directory:"/repo"},
  storage:{get:async k=>store.has(k)?structuredClone(store.get(k)):undefined,set:async(k,v)=>store.set(k,structuredClone(v))},
  session:{get:async({sessionID})=>({id:sessionID,agent:"cerebri",location:{directory:"/repo"}}),
   synthetic:async x=>notices.push(x),interrupt:async()=>{}},
  permission:{assert:assertPermission}};
 const lifecycle=createLifecycle(ctx,{content:async()=>A,hash:()=>A,prepare:async(d,input)=>({summary:input.action,execute:async()=>"ok"})});
 const start=async sessionID=>{
  const who={agent:"cerebri",sessionID},messageID="m-"+sessionID;
  await lifecycle.onPrompt({sessionID,messageID,prompt:{text:"push"}});
  await lifecycle.context({sessionID,agent:"cerebri",messages:[{role:"user",id:messageID}],system:[]});
  await lifecycle.route(risk,who);await lifecycle.step({type:"discovered",summary:"s",operations:["push"]},who);
  return who;
 };
 return {lifecycle,notices,start};
}
test("a declined operation is not re-prompted by auto-continuation",async()=>{
 const h=host(async()=>{throw Object.assign(Error("declined"),{_tag:"Permission.DeclinedError"});}),who=await h.start("root");
 await assert.rejects(h.lifecycle.operate({action:"push"},who),/declined/);
 await h.lifecycle.idle({sessionID:"root",background:[]});
 const status=await h.lifecycle.status("root");
 assert.equal(status.phase,"blocked");assert.match(status.reason,/declined/i);assert.equal(h.notices.length,0);
});
test("an unanswered prompt does not stall another session",async()=>{
 let release;
 const h=host(({sessionID})=>sessionID==="root"?new Promise(r=>{release=r;}):Promise.resolve());
 const one=await h.start("root"),two=await h.start("second");
 const first=h.lifecycle.operate({action:"push"},one);
 const other=await Promise.race([h.lifecycle.operate({action:"push"},two),new Promise(r=>setTimeout(()=>r("stalled"),500))]);
 assert.notEqual(other,"stalled");release();await first;
});

test("a rejected repeat call keeps an earlier success, an executed failure does not",()=>{
 let f=transition(createFlow("w"),{type:"route",risk});
 f=transition(f,{type:"discovered",summary:"s",artifact:A,operations:["commit"]});
 const result=(ok,extra)=>f=transition(f,{type:"operationResult",action:"commit",ok,detail:"d",...extra});
 result(true);result(false,{rejected:true});assert.equal(f.receipts[0].ok,true);
 result(false);assert.equal(f.receipts[0].ok,false);
});
test("a commit names its branch and is refused if the branch changes before it runs",()=>repo(async(dir,git)=>{
 await writeFile(join(dir,"a.txt"),"two\n");git("add",".");
 const op=await prepareOperation(dir,{action:"commit",message:"m",paths:["a.txt"]});
 assert.match(op.summary,/^commit on develop:/);
 git("checkout","-qb","other");await assert.rejects(op.execute(),/Branch changed/);
 await assert.rejects(prepareOperation(dir,{action:"branch",name:"other"}),/already exists/);
}));
test("an env file inside a submodule does not appear in the diff",()=>repo(async(dir,git)=>{
 const sub=join(dir,"sub"),inner=(...a)=>execFileSync("git",["-C",sub,"-c","user.name=t","-c","user.email=t@example.invalid",...a],{stdio:"pipe"});
 await mkdir(sub);execFileSync("git",["init","-q",sub]);await writeFile(join(sub,".env"),"K=1\n");inner("add","-f",".env");inner("commit","-qm","a");
 git("add","sub");git("commit","-qm","s");await writeFile(join(sub,".env"),"K=SENSITIVE\n");inner("commit","-qam","b");
 git("config","diff.submodule","diff");
 assert.doesNotMatch((await inspectRepository(dir,{diff:"unstaged"})).diff.text,/SENSITIVE/);
}));
test("every push destination is shown and checked for its default branch",()=>repo(async(dir,git)=>{
 const first=join(dir,".git","first.git"),second=join(dir,".git","second.git");
 execFileSync("git",["init","-q","--bare","-b","main",first]);execFileSync("git",["init","-q","--bare","-b","feature/x",second]);
 git("remote","set-url","--push","origin",first);git("remote","set-url","--add","--push","origin",second);
 git("push","-q",second,"develop:feature/x");git("checkout","-qb","feature/x");
 await writeFile(join(dir,"a.txt"),"two\n");git("commit","-qam","two");
 const op=await prepareOperation(dir,{action:"push"});
 assert.ok(op.summary.includes(first)&&op.summary.includes(second));
 await assert.rejects(op.execute(),/default branch feature\/x/);
}));
test("a nested repository cannot be staged",()=>repo(async dir=>{
 execFileSync("git",["init","-q",join(dir,"vendor")]);await writeFile(join(dir,"vendor","f"),"x\n");
 await assert.rejects(prepareOperation(dir,{action:"stage",paths:["vendor/"]}),/not directories/);
}));
test("only an owner rejection is recorded as declined, and commit waits for the branch",async()=>{
 for(const [tag,declined,wrapped] of [["Permission.DeclinedError",true],["Permission.CorrectedError",true,true],["Permission.BlockedError",false,true],["TransportError",false]]){
  const h=host(async()=>{throw Object.assign(Error("no"),wrapped?{_tag:"Tool.Error",error:{_tag:tag}}:{_tag:tag});});const who=await h.start("s-"+tag);
  await assert.rejects(h.lifecycle.operate({action:"push"},{...who,messageID:"m",id:"c"}));
  assert.equal((await h.lifecycle.status(who.sessionID)).receipts[0].declined,declined,tag);
 }
});
