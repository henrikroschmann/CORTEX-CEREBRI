// Runs from a clean consumer containing the installed tarball and real SDK.
// Host/session scheduling is simulated. Git, file writes and child process exits are real.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, execFile } from "node:child_process";
import { promisify } from "node:util";
const run=promisify(execFile);
import plugin from "@henrikroschmann/cortex-cerebri";

function host(directory) {
  const agents=new Map(), skills=new Map(), tools=new Map(), commands=new Map(), hooks=new Map(), stored=new Map(), notices=[];
  let defaultAgent, selected="cerebri", disposed=0;
  const sessionAgents=new Map([["root","cerebri"],["child1","cerebri-critic"],["child2","cerebri-critic"]]);
  const reg=()=>({dispose:async()=>{disposed++;}});
  const transform=editor=>async fn=>{fn(editor);return reg();};
  const hook=async (name,fn)=>{assert.ok(!hooks.has(name));hooks.set(name,fn);return reg();};
  const ctx={
    location:{directory}, options:{defaultAgent:true},
    storage:{get:async k=>stored.has(k)?structuredClone(stored.get(k)):undefined,
      set:async(k,v)=>stored.set(k,structuredClone(v))},
    agent:{transform:transform({get:id=>agents.get(id),update:(id,fn)=>{const a={id};fn(a);agents.set(id,a);},
      default:id=>{defaultAgent=id;}})},
    skill:{transform:transform({get:id=>skills.get(id),add:s=>skills.set(s.id,s)})},
    tool:{transform:transform({get:id=>tools.get(id),add:t=>tools.set(t.name,t)}),hook},
    permission:{hook},
    session:{hook,get:async({sessionID})=>({id:sessionID,agent:sessionID==="root"?selected:sessionAgents.get(sessionID),
      ...(sessionID==="root"?{}:{parentID:"root"}),location:{directory}}),
      switchAgent:async({agent})=>{selected=agent;},
      prompt:async({sessionID,text,delivery})=>{await hooks.get("prompt")({sessionID,messageID:"msg1",prompt:{text},delivery});await hooks.get("context")({sessionID,agent:selected,messages:[{role:"user",id:"msg1"}],system:[]});},
      synthetic:async x=>notices.push(x),interrupt:async()=>{}},
    command:{transform:transform({add:c=>commands.set(c.name,c)})}
  };
  return {ctx,agents,skills,tools,commands,hooks,notices,defaultAgent:()=>defaultAgent,disposed:()=>disposed};
}

const lead={agent:"cerebri",sessionID:"root"};
const risk={intent:"change",clear:true,localized:false,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
const command="node check.mjs";

test("installed plugin: discovery, plan, real failed check, correction, critic rework, fresh review and delivery",async()=>{
  const directory=await mkdtemp(join(tmpdir(),"cerebri-packed-"));
  let cleanup;
  try {
    const git=(...args)=>execFileSync("git",["-C",directory,...args],{stdio:"pipe"});
    git("init","-q");git("config","user.name","CI fixture");git("config","user.email","ci@example.invalid");
    await writeFile(join(directory,"value.txt"),"wrong");
    await writeFile(join(directory,"check.mjs"),'import assert from "node:assert/strict"; import {readFileSync} from "node:fs"; assert.equal(readFileSync("value.txt","utf8"),"correct");\n');
    await writeFile(join(directory,"build.mjs"),"export const fixture = true;\n");
    git("add",".");git("commit","-qm","fixture");
    const h=host(directory);
    assert.equal(plugin.id,"cortex-cerebri");
    cleanup=await plugin.setup(h.ctx);
    assert.equal(h.defaultAgent(),"cerebri");assert.equal(h.agents.size,5);assert.equal(h.skills.size,8);
    assert.equal(h.tools.size,6);assert.equal(h.commands.size,8);
    for(const name of ["prompt","context","experimental.idle","evaluate","execute.before","execute.after"])
      assert.ok(h.hooks.has(name),name);
    const call=async(name,input={},context=lead)=>JSON.parse((await h.tools.get(name).execute(input,context)).content);
    const status=async()=>(await call("cerebri_status")).workflow;
    const step=async(type,extra={})=>call("cerebri_step",{type,...extra});
    const permitted=async(action,resources,context=lead)=>{
      const event={...context,action,resources,effect:"allow"};
      await h.hooks.get("evaluate")(event);return event.effect;
    };
    await h.commands.get("cerebri").execute({sessionID:"root",prompt:{text:"Correct value"},delivery:"queue"});
    assert.equal((await status()).phase,"discover");
    assert.equal(await permitted("edit",["value.txt"]),"deny");
    const inspected=await call("cerebri_status",{repository:true});
    assert.equal(inspected.repository.available,true);
    assert.equal(inspected.repository.clean,true);
    assert.equal(inspected.workflow.phase,"discover");
    const menu=await h.tools.get("cerebri_knowledge").execute({topic:"design"},lead);
    assert.match(menu.content,/design\/module-depth/);
    assert.match(menu.content,/design\/competing-designs/);
    await call("cerebri_route",{...risk,intent:"plan"});
    const knowledge=await h.tools.get("cerebri_knowledge").execute({topic:"design/module-depth"},lead);
    assert.match(knowledge.content,/deletion test/i);
    await step("discovered",{summary:"Read the fixture",reuse:"Use existing file and check"});
    await step("planned",{scope:"Correct fixture value",steps:["Edit value.txt"],acceptance:["Check exits zero"],checks:[{id:"fixture",command},{id:"lint",command:"node --check check.mjs"},{id:"build",command:"node --check build.mjs"}]});
    assert.equal((await status()).phase,"ready");
    assert.equal(await permitted("edit",["value.txt"]),"deny");
    await h.hooks.get("prompt")({sessionID:"root",messageID:"execute-plan",prompt:{text:"go ahead and execute plan"},delivery:"steer"});
    assert.equal((await status()).phase,"ready");
    await h.hooks.get("context")({sessionID:"root",agent:"cerebri",messages:[{role:"user",id:"msg1"},{role:"user",id:"execute-plan"}],system:[]});
    assert.equal((await status()).phase,"implement");
    assert.equal((await status()).previousRequest.intent,"plan");
    assert.equal(await permitted("edit",["value.txt"]),"allow");

    let count=0;
    const validate=async expected=>{
      await step("candidate");
      const specs=[[command,["check.mjs"]],["node --check check.mjs",["--check","check.mjs"]],["node --check build.mjs",["--check","build.mjs"]]];
      const events=specs.map(([cmd])=>({...lead,tool:"shell",id:"check"+(++count),input:{command:cmd}}));
      await Promise.all(events.map(e=>h.hooks.get("execute.before")(e)));
      assert.equal((await status()).pendingChecks.length,3);
      for(const event of events)assert.equal(await permitted("shell",[event.input.command]),"ask");
      const results=await Promise.all(specs.map(async ([,args])=>{
        try{const r=await run(process.execPath,args,{cwd:directory,encoding:"utf8",timeout:10000});return {exitCode:0,output:r.stdout+r.stderr};}
        catch(e){assert.ok(Number.isInteger(e.code));return {exitCode:e.code,output:e.stdout+e.stderr};}
      }));
      assert.equal(results[0].exitCode,expected);
      assert.equal(results[1].exitCode,0);assert.equal(results[2].exitCode,0);
      await h.hooks.get("execute.after")({...events[0],status:"completed",result:{output:results[0]}});
      assert.equal((await status()).phase,"validate");
      await h.hooks.get("execute.after")({...events[2],status:"completed",result:{output:results[2]}});
      assert.equal((await status()).phase,"validate");
      await h.hooks.get("execute.after")({...events[1],status:"completed",result:{output:results[1]}});

    };
    await validate(1);
    const failed=await status();
    assert.equal(failed.phase,"implement");assert.equal(failed.attempts,1);
    const firstDigest=failed.lastFailure.candidate;
    assert.equal(failed.lastFailure.evidence[0].exitCode,1);

    await writeFile(join(directory,"value.txt"),"correct");
    await validate(0);
    const firstSuccess=await status();
    assert.equal(firstSuccess.phase,"challenge");assert.notEqual(firstSuccess.candidate,firstDigest);
    assert.equal(firstSuccess.checks[0].exitCode,0);
    const launch=async child=>{
      const event={...lead,tool:"subagent",id:"launch-"+child,input:{agent:"cerebri-critic"}};
      await h.hooks.get("execute.before")(event);
      assert.equal(await permitted("subagent",["cerebri-critic"]),"allow");
      await h.hooks.get("execute.after")({...event,status:"completed",result:{output:{sessionID:child,status:"running"}}});
    };
    await launch("child1");
    await assert.rejects(call("cerebri_review",{verdict:"APPROVED",findings:[]}));
    await call("cerebri_review",{verdict:"CHANGES_REQUIRED",findings:[{id:"fixture-note",severity:"major",evidence:"Synthetic control requests documentation of the fixture."}]},{agent:"cerebri-critic",sessionID:"child1"});
    const rework=await status();assert.equal(rework.phase,"implement");assert.equal(rework.checks.length,0);assert.equal(rework.review,null);

    await writeFile(join(directory,"note.txt"),"Fixture contract documented");
    await validate(0);
    assert.notEqual((await status()).candidate,firstSuccess.candidate);
    await launch("child2");
    await assert.rejects(call("cerebri_review",{verdict:"APPROVED",findings:[]},{agent:"cerebri-critic",sessionID:"child1"}));
    await call("cerebri_review",{verdict:"APPROVED",findings:[]},{agent:"cerebri-critic",sessionID:"child2"});
    assert.equal((await status()).phase,"ready");
    await h.hooks.get("experimental.idle")({sessionID:"root",background:[{kind:"subagent",childSessionID:"child2"}]});
    assert.equal((await status()).verified,false);
    await h.hooks.get("experimental.idle")({sessionID:"root",background:[]});
    const done=await status();
    assert.equal(done.phase,"completed");assert.equal(done.verified,true);
    assert.equal(done.attempts,2);assert.equal(done.review.childID,"child2");
    assert.equal(done.review.artifact,done.candidate);assert.equal(done.checks.length,3);assert.ok(done.checks.every(c=>c.artifact===done.candidate&&c.exitCode===0));
    assert.equal(await permitted("edit",["value.txt"]),"deny");
    assert.equal(h.notices.length,1);
    await cleanup();cleanup=null;assert.equal(h.disposed(),10);
  } finally {try {if(cleanup)await cleanup();} finally {await rm(directory,{recursive:true,force:true});}}
});
