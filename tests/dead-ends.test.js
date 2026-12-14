import test from "node:test";
import assert from "node:assert/strict";
import { createLifecycle, withNext, describeForOwner } from "../plugin/lifecycle.js";

const A="sha256:"+"a".repeat(64);
const risk={intent:"change",clear:true,localized:true,consequential:true,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
const plan={type:"planned",scope:"add the check",steps:["create branch","edit","commit"],acceptance:["denied by default"],checks:[{id:"t",command:"npm test"}]};
const who={agent:"cerebri",sessionID:"s",messageID:"m",id:"c"};

function host(store=new Map()){
 const ran=[],notices=[];
 const ctx={options:{},location:{directory:"/repo"},
  storage:{get:async k=>store.has(k)?structuredClone(store.get(k)):undefined,set:async(k,v)=>store.set(k,structuredClone(v))},
  session:{get:async({sessionID})=>({id:sessionID,agent:"cerebri",location:{directory:"/repo"}}),synthetic:async x=>notices.push(x),interrupt:async()=>{}},
  permission:{assert:async()=>{}}};
 const l=createLifecycle(ctx,{capture:async()=>A,content:async()=>A,hash:()=>A,
  prepare:async(d,input)=>({summary:input.action,execute:async()=>{ran.push(input.action);return "ok";}})});
 let n=store.size*100;
 const say=async text=>{
  const messageID="m"+(++n);
  await l.onPrompt({sessionID:"s",messageID,prompt:{text}});
  const e={sessionID:"s",agent:"cerebri",messages:[{role:"user",id:messageID}],system:[]};
  await l.context(e);return l.status("s");
 };
 return {l,say,ran,notices,restart:()=>host(store)};
}
const planned=async h=>{
 await h.say("implement the doc");await h.l.route(risk,who);
 await h.l.step({type:"discovered",summary:"s",reuse:"r"},who);return h.l.step(plan,who);
};

test("the plan is written out, and 'continue' or 'yes' neither approves nor discards it",async()=>{
 const h=host(),waiting=await planned(h);
 assert.match(withNext(waiting).presentToOwner,/1\. create branch[\s\S]*npm test[\s\S]*approve/);
 assert.match(describeForOwner(waiting),/Scope: add the check/);
 for(const text of ["continue","yes","ok"]){
  const after=await h.say(text);
  assert.equal(after.phase,"approval",text);assert.equal(after.id,waiting.id,text);
 }
 assert.equal((await h.say("approve")).phase,"implement");
 const resumed=await h.say("continue");assert.equal(resumed.phase,"implement");assert.equal(resumed.id,waiting.id);
 assert.equal((await h.say("now do something else")).phase,"discover");
});
test("'continue' recovers a blocked request with the same intent",async()=>{
 const h=host(),first=await planned(h);
 await h.l.step({type:"block",reason:"stuck"},who);
 const after=await h.say("continue");
 assert.equal(after.phase,"discover");assert.equal(after.id,first.id);assert.equal(after.intentLock,"change");
});
test("a change request can branch and commit while implementing, but not push or skip the plan",async()=>{
 const h=host();await h.say("implement the doc");await h.l.route(risk,who);
 await assert.rejects(h.l.operate({action:"branch",name:"x"},who),/during implement/);
 await h.l.step({type:"discovered",summary:"s",reuse:"r"},who);await h.l.step(plan,who);await h.say("approve");
 for(const action of ["branch","stage","commit","commit"])await h.l.operate({action},who);
 assert.deepEqual(h.ran,["branch","stage","commit","commit"]);
 await assert.rejects(h.l.operate({action:"push"},who),/not available in phase implement/);
});
test("a Git-only discovery without operations says what to send",async()=>{
 const h=host();await h.say("create a branch");await h.l.route({...risk,intent:"operate",consequential:false},who);
 await assert.rejects(h.l.step({type:"discovered",summary:"s"},who),/operations:\["branch"\]/);
});
test("'approve' after a restart keeps the plan and asks again",async()=>{
 const h=host(),waiting=await planned(h),again=h.restart();
 const first=await again.say("approve");assert.equal(first.phase,"approval");assert.equal(first.id,waiting.id);
 assert.equal((await again.say("approve")).phase,"implement");
});
test("a /cerebri-plan request says how to implement, is not woken again, and then runs",async()=>{
 const h=host();
 await h.l.startCommand("s","cmd","plan","Managed Cerebri request:\nimplement the doc");
 await h.say("Managed Cerebri request:\nimplement the doc");
 await assert.rejects(h.l.route(risk,who),/execute plan/);
 await h.l.route({...risk,intent:"plan"},who);await h.l.step({type:"discovered",summary:"s",reuse:"r"},who);
 assert.match(withNext(await h.l.step(plan,who)).next,/execute plan/);
 await h.l.idle({sessionID:"s",background:[]});
 assert.equal(h.notices.at(-1).resume,false);assert.match(h.notices.at(-1).text,/execute plan/);
 const run=await h.say("continue with implementation");
 assert.equal(run.phase,"implement");assert.equal(run.intentLock,"change");
});
