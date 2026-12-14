import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile, symlink, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureContent, inspectRepository } from "../core/evidence.js";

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
