import test from "node:test";
import assert from "node:assert/strict";
import { createLifecycle } from "../plugin/lifecycle.js";

const A="sha256:"+"a".repeat(64),B="sha256:"+"b".repeat(64);
const risk={intent:"change",clear:true,localized:true,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
const plan={type:"planned",scope:"one behavior",steps:["change one behavior"],acceptance:["observable result"],checks:[{id:"test",command:"npm test"}]};
const lead={agent:"cerebri",sessionID:"root"};
function fixture(){
 const store=new Map(),notices=[],interrupts=[];let artifact=A;
 const ctx={options:{},location:{directory:"/repo"},storage:{get:async k=>store.has(k)?JSON.parse(JSON.stringify(store.get(k))):undefined,set:async(k,v)=>store.set(k,JSON.parse(JSON.stringify(v)))},
  session:{get:async({sessionID})=>({id:sessionID,agent:sessionID==="child"?"cerebri-critic":"cerebri",...(sessionID==="child"?{parentID:"root"}:{}),location:{directory:"/repo"}}),
   synthetic:async x=>notices.push(x),interrupt:async x=>interrupts.push(x)}};
 const deps={capture:async()=>artifact,hash:()=>B,now:()=>"now"};
 return {ctx,deps,notices,interrupts,setArtifact:x=>artifact=x,create:()=>createLifecycle(ctx,deps)};
}
const visible=(messageID,text="")=>({sessionID:"root",agent:"cerebri",messages:[{role:"user",id:messageID,content:[{type:"text",text}]}],system:[]});
async function prompt(l,event){await l.onPrompt(event);await l.context(visible(event.messageID,event.prompt.text));}
async function setup(l,r=risk){
 await prompt(l,{sessionID:"root",messageID:"message",prompt:{text:"fix it"}});
 await l.route(r,lead);await l.step({type:"discovered",summary:"path",reuse:"helper"},lead);await l.step(plan,lead);
}
async function shell(l,exitCode=0,extra={}){
 const e={agent:"cerebri",sessionID:"root",tool:"shell",id:"call",input:{command:"npm test"}};
 await l.before(e);await l.after({...e,status:"completed",result:{output:{exitCode,output:"actual output",...extra}}});
}
async function launch(l){
 const e={agent:"cerebri",sessionID:"root",tool:"subagent",id:"review",input:{agent:"cerebri-critic"}};
 await l.before(e);
 const p={agent:"cerebri",sessionID:"root",action:"subagent",resources:["cerebri-critic"],effect:"allow"};await l.permission(p);assert.equal(p.effect,"allow");
 await l.after({...e,status:"completed",result:{output:{sessionID:"child",status:"running"}}});
}
test("adapter observes structured shell outputs and finishes only at idle",async()=>{
 const x=fixture(),l=x.create();await setup(l);
 await l.step({type:"candidate"},lead);await shell(l);
 assert.equal((await l.status("root")).phase,"ready");
 await l.idle({sessionID:"root",background:[{kind:"shell"}]});assert.equal((await l.status("root")).verified,false);
 await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).verified,true);
 assert.equal(x.notices.length,1);await l.idle({sessionID:"root",background:[]});assert.equal(x.notices.length,1);
});
test("adapter denies premature edits and unplanned validation commands",async()=>{
 const x=fixture(),l=x.create();await prompt(l,{sessionID:"root",messageID:"m",prompt:{text:"fix"}});
 const e={agent:"cerebri",sessionID:"root",action:"edit",resources:["src/a"],effect:"allow"};await l.permission(e);assert.equal(e.effect,"deny");
 await l.route(risk,lead);await l.step({type:"discovered",summary:"path",reuse:"helper"},lead);await l.step(plan,lead);
 await l.step({type:"candidate"},lead);
 await assert.rejects(l.before({agent:"cerebri",sessionID:"root",tool:"shell",id:"x",input:{command:"echo pass"}}));
 await assert.rejects(l.before({agent:"cerebri",sessionID:"root",tool:"shell",id:"x",input:{command:"npm test",background:true}}));
 await shell(l,0,{shellID:"background"});assert.equal((await l.status("root")).phase,"blocked");
});
test("adapter restart denies writes until explicit replan; old approval is not reused",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,consequential:true});const token=(await l.status("root")).approvalToken;
 await l.control("root","approve",token);const recovered=x.create();
 const e={agent:"cerebri",sessionID:"root",action:"edit",resources:["src/a"],effect:"allow"};await recovered.permission(e);assert.equal(e.effect,"deny");
 await recovered.control("root","resume");assert.equal((await recovered.status("root")).phase,"discover");
 await recovered.route({...risk,consequential:true},lead);await recovered.step({type:"discovered",summary:"x",reuse:"y"},lead);await recovered.step(plan,lead);
 await assert.rejects(recovered.control("root","approve",token));
});
test("adapter authenticates critic child and invalidates after review mutation",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,localized:false});await l.step({type:"candidate"},lead);await shell(l);await launch(l);
 await assert.rejects(l.review({verdict:"APPROVED",findings:[]},lead));
 await l.review({verdict:"APPROVED",findings:[]},{agent:"cerebri-critic",sessionID:"child"});
 x.setArtifact(B);await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).phase,"blocked");
});
test("adapter performs feedback then revalidation and independent review",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,localized:false});await l.step({type:"candidate"},lead);await shell(l,1);
 assert.equal((await l.status("root")).phase,"implement");
 x.setArtifact(B);await l.step({type:"candidate"},lead);await shell(l);await launch(l);
 await l.review({verdict:"APPROVED",findings:[]},{agent:"cerebri-critic",sessionID:"child"});
 await l.idle({sessionID:"root",background:[{kind:"subagent",childSessionID:"child"}]});assert.equal((await l.status("root")).verified,false);
 await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).verified,true);
});
test("owner follow-up starts a new request and cancellation stops it",async()=>{
 const x=fixture(),l=x.create();await setup(l);
 await prompt(l,{sessionID:"root",messageID:"clarify",prompt:{text:"different detail"}});
 const f=await l.status("root");assert.equal(f.id,"clarify");assert.equal(f.phase,"discover");assert.equal(f.lease,true);
 assert.equal(f.previousRequest.id,"message");assert.equal(f.plan,null);assert.equal(f.approvalToken,null);
 await l.control("root","cancel");assert.equal(x.interrupts.length,1);
 assert.equal(x.notices.at(-1).resume,false);await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).phase,"cancelled");
});
test("unrelated agent and existing denies remain untouched",async()=>{
 const x=fixture(),l=x.create();const e={agent:"build",sessionID:"root",action:"edit",effect:"allow"};await l.permission(e);assert.equal(e.effect,"allow");
 const denied={agent:"cerebri",sessionID:"root",action:"edit",effect:"deny"};await l.permission(denied);assert.equal(denied.effect,"deny");
 const worker={agent:"cerebri-implementer",sessionID:"root",action:"edit",effect:"allow"};await l.permission(worker);assert.equal(worker.effect,"deny");
});
test("command does not authorize actions before prompt admission",async()=>{
 const x=fixture(),l=x.create();await l.startCommand("root","flow","plan","request");
 await assert.rejects(l.route({...risk,intent:"plan"},lead));
 await prompt(l,{sessionID:"root",messageID:"m",prompt:{text:"request"}});
 await assert.rejects(l.route(risk,lead));await l.route({...risk,intent:"plan"},lead);
});
test("background work prevents premature idle continuation and missing verdict blocks",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,localized:false});await l.step({type:"candidate"},lead);await shell(l);await launch(l);
 await l.idle({sessionID:"root",background:[{kind:"subagent"}]});assert.equal(x.notices.length,0);
 await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).phase,"blocked");
});
test("stale candidate at check start blocks rather than authorizing shell",async()=>{
 const x=fixture(),l=x.create();await setup(l);await l.step({type:"candidate"},lead);x.setArtifact(B);
 await assert.rejects(l.before({agent:"cerebri",sessionID:"root",tool:"shell",id:"call",input:{command:"npm test"}}));
 assert.equal((await l.status("root")).phase,"blocked");
});
test("manual continuation opt-out and context restore",async()=>{
 const x=fixture();x.ctx.options.autoContinue=false;const l=x.create();await setup(l);
 await l.idle({sessionID:"root",background:[]});assert.equal(x.notices.length,0);
 const e={sessionID:"root",agent:"cerebri",system:[]};await l.context(e);assert.ok(note(e).includes('"phase":"implement"'));
});
const note=e=>e.messages.findLast(m=>m.content?.[0]?.text?.startsWith("[Cerebri workflow state")).content[0].text;
test("each request only extends the previous one, with a constant system text",async()=>{
 const x=fixture(),l=x.create(),history=[{role:"user",id:"message",content:[]}];
 const ask=async()=>{const e={sessionID:"root",agent:"cerebri",messages:structuredClone(history),system:[]};await l.context(e);return e;};
 await l.onPrompt({sessionID:"root",messageID:"message",prompt:{text:"fix it"}});
 const sent=[await ask()];assert.match(note(sent[0]),/new owner request/);
 const turn=async work=>{await work();history.push({role:"assistant",content:[]},{role:"tool",content:[]});sent.push(await ask());};
 await turn(()=>l.route({...risk,consequential:true},lead));
 await turn(()=>l.step({type:"discovered",summary:"p",reuse:"r"},lead));
 await turn(()=>l.step(plan,lead));
 for(let i=1;i<sent.length;i++){
  assert.deepEqual(sent[i].system,sent[0].system);
  assert.deepEqual(sent[i].messages.slice(0,sent[i-1].messages.length),sent[i-1].messages,"request "+i+" rewrote history");
 }
 assert.equal(sent.at(-1).messages.filter(m=>m.role==="user").length,2,"no user message is injected mid-task");
 history.push({role:"assistant",content:[]},{role:"user",id:"later",content:[]});
 assert.match(note(await ask()),/"approvalToken":"message:1"/);
 history.splice(0,history.length,{role:"user",content:[{type:"text",text:"summary"}]});
 assert.match(note(await ask()),/"phase":"approval"/);
});
test("a finished check reports the new phase in its own stored result",async()=>{
 const x=fixture(),l=x.create();await setup(l);await l.step({type:"candidate"},lead);
 const e={agent:"cerebri",sessionID:"root",tool:"shell",id:"call",input:{command:"npm test"}};
 await l.before(e);
 const after={...e,status:"completed",result:{content:"ok",output:{exitCode:0,output:"ok"}}};await l.after(after);
 assert.deepEqual(after.result.content[0],{type:"text",text:"ok"});assert.match(after.result.content[1].text,/phase: ready/);
});

async function validationBatch(l){
 await prompt(l,{sessionID:"root",messageID:"message",prompt:{text:"fix it"}});
 await l.route(risk,lead);await l.step({type:"discovered",summary:"path",reuse:"helper"},lead);
 await l.step({...plan,checks:[...plan.checks,{id:"lint",command:"npm run lint"},{id:"build",command:"npm run build"}]},lead);
 await l.step({type:"candidate"},lead);
 const events=["npm test","npm run lint","npm run build"].map((command,i)=>({...lead,tool:"shell",id:"batch"+i,input:{command}}));
 await Promise.all(events.map(e=>l.before(e)));
 return events;
}
const receipt=(e,exitCode=0,extra={})=>({...e,status:"completed",result:{output:{exitCode,output:"actual output",...extra}}});
test("concurrent native before hooks admit distinct checks and out-of-order results",async()=>{
 const x=fixture(),l=x.create(),events=await validationBatch(l);
 assert.equal((await l.status("root")).pendingChecks.length,3);
 await Promise.all([l.after(receipt(events[2])),l.after(receipt(events[0]))]);
 assert.equal((await l.status("root")).phase,"validate");
 await l.after(receipt(events[1]));assert.equal((await l.status("root")).phase,"ready");
 await l.idle({sessionID:"root",background:[]});assert.equal((await l.status("root")).verified,true);
});
test("failed parallel check does not unlock writes until batch settles",async()=>{
 const x=fixture(),l=x.create(),events=await validationBatch(l);
 await l.after(receipt(events[0],1));
 const edit={...lead,action:"edit",resources:["src/a"],effect:"allow"};await l.permission(edit);assert.equal(edit.effect,"deny");
 await l.after(receipt(events[2]));assert.equal((await l.status("root")).phase,"validate");
 await l.after(receipt(events[1]));assert.equal((await l.status("root")).phase,"implement");
 assert.equal((await l.status("root")).attempts,1);
});
test("background and missing receipts have specific diagnostics and cannot certify",async()=>{
 const x=fixture(),l=x.create(),events=await validationBatch(l);
 await l.after(receipt(events[0],0,{shellID:"background"}));
 assert.equal((await l.status("root")).phase,"validate");
 await l.after(receipt(events[1]));await l.after(receipt(events[2]));
 const f=await l.status("root");assert.equal(f.phase,"blocked");assert.match(f.reason,/background receipt/);
 const y=fixture(),m=y.create();await validationBatch(m);
 await m.idle({sessionID:"root",background:[{kind:"shell"}]});assert.equal((await m.status("root")).phase,"validate");
 await m.idle({sessionID:"root",background:[]});assert.match((await m.status("root")).reason,/test, lint, build/);
});

test("review to plan to implementation in one conversation does not inherit locks or evidence",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,intent:"review",consequential:true});
 await prompt(l,{sessionID:"root",messageID:"remaining",prompt:{text:"skip Jira verification but plan for the rest"}});
 await l.route({...risk,intent:"plan",consequential:true},lead);
 await l.step({type:"discovered",summary:"remaining work",reuse:"existing mapping"},lead);await l.step(plan,lead);
 assert.equal((await l.status("root")).phase,"ready");
 // Deliberately do not emit idle: the live report had an unfinished lifecycle.
 await prompt(l,{sessionID:"root",messageID:"execute",prompt:{text:"go ahead and execute plan"}});
 const fresh=await l.status("root");assert.equal(fresh.id,"execute");assert.equal(fresh.intentLock,"change");assert.equal(fresh.previousRequest.intent,"plan");
 assert.equal(fresh.previousRequest.plan.scope,plan.scope);assert.equal(fresh.checks.length,0);assert.equal(fresh.verified,false);
 assert.equal(fresh.phase,"implement");assert.equal(fresh.plan.scope,plan.scope);
 assert.equal(await l.context(visible("execute")),null);assert.equal((await l.status("root")).phase,"implement");
 await l.step({type:"candidate"},lead);await shell(l);assert.equal((await l.status("root")).phase,"challenge");
});
test("queued request and synthetic continuation do not replace the active workflow",async()=>{
 const x=fixture(),l=x.create();await setup(l);
 await l.onPrompt({sessionID:"root",messageID:"queued",prompt:{text:"plan another change"},delivery:"queue"});
 await l.context({sessionID:"root",agent:"cerebri",messages:[{role:"user",id:"message"},{role:"user",id:"synthetic"}],system:[]});
 assert.equal((await l.status("root")).id,"message");assert.equal((await l.status("root")).phase,"implement");
 await l.context(visible("queued"));
 assert.equal((await l.status("root")).id,"queued");assert.equal((await l.status("root")).phase,"discover");
 await l.context(visible("queued"));assert.equal((await l.status("root")).id,"queued");
});
test("explicit read-only command can supersede an unfinished request, remains read-only",async()=>{
 const x=fixture(),l=x.create();await setup(l);
 await l.startCommand("root","cmd","plan","new plan");
 await l.onPrompt({sessionID:"root",messageID:"newplan",prompt:{text:"new plan"},delivery:"queue"});
 assert.equal((await l.status("root")).id,"message");
 await l.context(visible("newplan"));
 assert.equal((await l.status("root")).intentLock,"plan");
 await assert.rejects(l.route(risk,lead));await l.route({...risk,intent:"plan"},lead);
});
test("approval is not transferred to a different plan version or new request",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,consequential:true});
 const oldToken=(await l.status("root")).approvalToken;
 await l.onPrompt({sessionID:"root",messageID:"queuedApproval",prompt:{text:"approve the plan"},delivery:"queue"});
 // Another real user message is promoted first and produces a different plan.
 await prompt(l,{sessionID:"root",messageID:"revision",prompt:{text:"change the scope"}});
 await l.route({...risk,consequential:true},lead);await l.step({type:"discovered",summary:"changed",reuse:"helper"},lead);await l.step({...plan,scope:"revised scope"},lead);
 assert.notEqual((await l.status("root")).approvalToken,oldToken);
 await l.context(visible("queuedApproval"));
 assert.equal((await l.status("root")).phase,"approval");
 await assert.rejects(l.control("root","approve",oldToken));
});
test("new visible prompt cannot unlock mutations while old validation receipts remain",async()=>{
 const x=fixture(),l=x.create(),events=await validationBatch(l);
 await prompt(l,{sessionID:"root",messageID:"next",prompt:{text:"plan something else"}});
 assert.equal((await l.status("root")).lease,false);await assert.rejects(l.route({...risk,intent:"plan"},lead));
 const edit={...lead,action:"edit",resources:["src/a"],effect:"allow"};await l.permission(edit);assert.equal(edit.effect,"deny");
 for(const event of events)await l.after(receipt(event));
 await l.context(visible("next"));assert.equal((await l.status("root")).id,"next");assert.equal((await l.status("root")).phase,"discover");
});
test("restart does not activate historical or synthetic messages, but a new real prompt does",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,intent:"plan"});const recovered=x.create();
 await recovered.context(visible("message"));assert.equal((await recovered.status("root")).lease,false);
 await prompt(recovered,{sessionID:"root",messageID:"new",prompt:{text:"execute the plan"}});
 assert.equal((await recovered.status("root")).id,"new");await recovered.route(risk,lead);
});
test("resume arguments cannot silently change intent",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,intent:"plan"});
 await assert.rejects(l.control("root","resume","change"),/same request/);
});

test("changed read-only plan artifact requires a fresh plan and actual owner approval",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,intent:"plan"});
 assert.equal((await l.status("root")).planArtifact,A);
 x.setArtifact(B);await prompt(l,{sessionID:"root",messageID:"execute",prompt:{text:"go ahead and execute plan"}});
 const fresh=await l.status("root");assert.equal(fresh.phase,"discover");assert.equal(fresh.intentLock,"change");
 await l.route(risk,lead);await l.step({type:"discovered",summary:"changed tree",reuse:"helper"},lead);await l.step(plan,lead);
 assert.equal((await l.status("root")).phase,"approval");
 await prompt(l,{sessionID:"root",messageID:"consent",prompt:{text:"go ahead"}});
 assert.equal((await l.status("root")).phase,"implement");
});
test("read-only plan without concrete checks cannot be promoted",async()=>{
 const x=fixture(),l=x.create();await prompt(l,{sessionID:"root",messageID:"p",prompt:{text:"plan"}});
 await l.route({...risk,intent:"plan"},lead);await l.step({type:"discovered",summary:"x",reuse:"y"},lead);await l.step({...plan,checks:[]},lead);
 await prompt(l,{sessionID:"root",messageID:"execute",prompt:{text:"execute the plan"}});
 assert.equal((await l.status("root")).phase,"discover");
 await l.route(risk,lead);await l.step({type:"discovered",summary:"x",reuse:"y"},lead);await l.step(plan,lead);
 assert.equal((await l.status("root")).phase,"approval");
});
test("settled validation wakes a previously visible follow-up at idle",async()=>{
 const x=fixture(),l=x.create(),events=await validationBatch(l);
 await prompt(l,{sessionID:"root",messageID:"next",prompt:{text:"plan something else"}});
 for(const event of events)await l.after(receipt(event));
 await l.idle({sessionID:"root",background:[]});
 assert.equal((await l.status("root")).id,"next");assert.equal((await l.status("root")).phase,"discover");
 assert.equal(x.notices.length,1);await l.context(visible("next"));assert.equal((await l.status("root")).id,"next");
});
test("queued approval of an old read-only plan cannot execute a replacement plan",async()=>{
 const x=fixture(),l=x.create();await setup(l,{...risk,intent:"plan"});
 await l.onPrompt({sessionID:"root",messageID:"oldConsent",prompt:{text:"execute the plan"},delivery:"queue"});
 await prompt(l,{sessionID:"root",messageID:"revision",prompt:{text:"revise the plan"}});
 await l.route({...risk,intent:"plan"},lead);await l.step({type:"discovered",summary:"x",reuse:"y"},lead);await l.step({...plan,scope:"revised"},lead);
 await l.context(visible("oldConsent"));assert.equal((await l.status("root")).phase,"ready");
 assert.equal((await l.status("root")).id,"revision");
});
test("operations are confirmed, scoped, observed and never use shell",async()=>{
 const x=fixture(),seen=[],asked=[],ran=[];let reject=false,fail=true;
 x.deps.content=async directory=>{seen.push(directory);return A;};
 x.deps.prepare=async(directory,input)=>({summary:input.action+" x",execute:async()=>{if(input.action==="push"&&fail)throw Error("no remote");ran.push(input.action);return "ok";}});
 x.ctx.permission={assert:async request=>{asked.push(request);if(reject)throw Error("rejected");}};
 const l=x.create();await prompt(l,{sessionID:"root",messageID:"ops",prompt:{text:"commit and push"}});
 await l.route({...risk,intent:"operate"},lead);
 await assert.rejects(l.operate({action:"commit"},lead),/require the operate phase/);
 await l.step({type:"discovered",summary:"branch",operations:["commit","push"]},lead);
 const shellEvent={agent:"cerebri",sessionID:"root",action:"shell",resources:["git push"],effect:"allow"};
 await l.permission(shellEvent);assert.equal(shellEvent.effect,"deny");
 await assert.rejects(l.operate({action:"pr"},lead),/outside this request/);assert.equal(asked.length,0);
 reject=true;await assert.rejects(l.operate({action:"commit"},lead),/rejected/);assert.deepEqual(ran,[]);reject=false;
 await l.operate({action:"commit"},lead);assert.deepEqual(asked.at(-1).resources,["commit x"]);assert.equal(asked.at(-1).action,"cerebri_git");
 await assert.rejects(l.operate({action:"push"},lead),/no remote/);
 await assert.rejects(l.step({type:"operated",summary:"pushed"},lead),/No successful result for: push/);
 fail=false;await l.operate({action:"push"},lead);
 await l.step({type:"operated",summary:"pushed"},lead);await l.idle({sessionID:"root",background:[]});
 const final=await l.status("root");assert.equal(final.phase,"completed");assert.equal(final.verified,false);
 assert.equal(seen.every(d=>d==="/repo"),true);
});
test("a stray operated report cannot block an unrelated workflow",async()=>{
 const x=fixture();x.deps.content=async()=>{throw Error("symlink");};
 const l=x.create();await setup(l);
 await assert.rejects(l.step({type:"operated",summary:"x"},lead),/Transition not allowed/);
 assert.equal((await l.status("root")).phase,"implement");
});

test("a check that ends in a tool error is reported without rewriting history",async()=>{
 const x=fixture(),l=x.create();await setup(l);await l.step({type:"candidate"},lead);
 const history=[{role:"user",id:"message",content:[]}],ask=async()=>{const e={sessionID:"root",agent:"cerebri",messages:structuredClone(history),system:[]};await l.context(e);return e;};
 const before=await ask();
 const call={agent:"cerebri",sessionID:"root",tool:"shell",id:"call",input:{command:"npm test"}};
 await l.before(call);await l.after({...call,status:"error",error:{message:"boom"}});
 history.push({role:"assistant",content:[]},{role:"tool",content:[]});
 const next=await ask();
 assert.match(note(next),/"phase":"blocked"/);assert.match(note(next),/tool error/);
 assert.deepEqual(next.messages.slice(0,before.messages.length),before.messages);
});
