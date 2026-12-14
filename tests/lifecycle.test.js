import test from "node:test";
import assert from "node:assert/strict";
import { createFlow, transition, phasePermission, approvalToken, allChecksPassed } from "../core/lifecycle.js";

const A="sha256:"+"a".repeat(64),B="sha256:"+"b".repeat(64);
const risk={intent:"change",clear:true,localized:true,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
const plan={type:"planned",scope:"one behavior",steps:["change one behavior"],acceptance:["observable result"],checks:[{id:"test",command:"npm test"}]};
const route=(r=risk,mode=null)=>transition(createFlow("f",mode),{type:"route",risk:r});
const planned=(r=risk)=>transition(transition(route(r),{type:"discovered",summary:"traced actual path",reuse:"existing helper"}),plan);
const candidate=f=>transition(f,{type:"candidate",artifact:A});
const started=f=>transition(f,{type:"checkStarted",callID:"call",checkID:"test",command:"npm test",artifact:A});
const finished=(f,exitCode=0,artifact=A,final=true)=>transition(f,{type:"checkFinished",callID:"call",artifact,exitCode,final,outputDigest:B});
const ready=()=>finished(started(candidate(planned())));
const reviewStart=f=>transition(transition(f,{type:"reviewStarted",callID:"review",artifact:A}),{type:"reviewChild",callID:"review",childID:"child"});

test("cannot write or seal before explicit discovery and planning",()=>{
 const f=route();assert.equal(phasePermission(f,"edit"),false);assert.equal(phasePermission(f,"shell"),false);
 assert.throws(()=>candidate(f));assert.throws(()=>transition(f,plan));
 const p=planned();assert.equal(p.phase,"implement");assert.equal(phasePermission(p,"edit"),true);
});
test("consequential plan requires matching owner token",()=>{
 const f=planned({...risk,consequential:true});assert.equal(f.phase,"approval");assert.equal(phasePermission(f,"edit"),false);
 assert.throws(()=>candidate(f));assert.throws(()=>transition(f,{type:"approve",token:"wrong"}));
 assert.equal(transition(f,{type:"approve",token:approvalToken(f)}).phase,"implement");
});
test("read-only command intent cannot be relabeled writable",()=>{
 assert.throws(()=>route(risk,"plan"));
 const f=planned({...risk,intent:"plan"});assert.equal(f.phase,"ready");assert.equal(phasePermission(f,"edit"),false);
 assert.equal(transition(f,{type:"finish",background:0,artifact:null}).verified,false);
});
test("risk and approval floor survive recovery",()=>{
 let f=route({...risk,consequential:true});f=transition(f,{type:"pause"});f=transition(f,{type:"resume"});
 assert.throws(()=>transition(f,{type:"route",risk}));
 assert.throws(()=>transition(f,{type:"route",risk:{...risk,empirical:true}}));
});
test("writable plan requires explicit distinct check IDs and commands",()=>{
 const f=transition(route(),{type:"discovered",summary:"x",reuse:"y"});
 assert.throws(()=>transition(f,{...plan,checks:[]}));assert.throws(()=>transition(f,{...plan,checks:[plan.checks[0],plan.checks[0]]}));
});
test("fast flow finishes only with actual matching final check",()=>{
 const f=ready();assert.equal(f.phase,"ready");assert.equal(allChecksPassed(f),true);
 assert.throws(()=>transition(f,{type:"finish",background:1,artifact:A}));
 const done=transition(f,{type:"finish",background:0,artifact:A,at:"now"});assert.equal(done.phase,"completed");assert.equal(done.verified,true);
});
test("unmatched or background result cannot satisfy a gate",()=>{
 const f=started(candidate(planned()));assert.throws(()=>transition(f,{type:"checkFinished",callID:"other"}));
 assert.equal(finished(f,0,A,false).phase,"blocked");
 assert.equal(transition(f,{type:"checkFinished",callID:"call",artifact:A,final:true,exitCode:null}).phase,"blocked");
});
test("candidate mutation invalidates validation and delivery",()=>{
 assert.equal(finished(started(candidate(planned())),0,B).phase,"blocked");
 assert.equal(transition(ready(),{type:"finish",background:0,artifact:B}).phase,"blocked");
});
test("same failed check bounded to two remediation attempts; failure preserved",()=>{
 let f=candidate(planned());
 f=finished(started(f),1);assert.equal(f.phase,"implement");assert.equal(f.attempts,1);assert.equal(f.evidence.length,0);
 assert.equal(f.lastFailure.evidence[0].exitCode,1);
 f=finished(started(candidate(f)),1);assert.equal(f.attempts,2);
 f=finished(started(candidate(f)),1);assert.equal(f.phase,"blocked");
});
test("standard requires independent critic and exact child identity",()=>{
 const f=finished(started(candidate(planned({...risk,localized:false}))));
 assert.equal(f.phase,"challenge");assert.throws(()=>transition(f,{type:"finish",background:0,artifact:A}));
 const r=reviewStart(f);assert.throws(()=>transition(r,{type:"reviewResult",childID:"lead",artifact:A,verdict:"APPROVED",findings:[]}));
 assert.throws(()=>transition(r,{type:"reviewResult",childID:"child",artifact:A,verdict:"APPROVED",findings:[{id:"bug",severity:"blocker",evidence:"incorrect"}]}));
 const good=transition(r,{type:"reviewResult",childID:"child",artifact:A,verdict:"APPROVED",findings:[]});
 assert.equal(transition(good,{type:"finish",background:0,artifact:A}).verified,true);
});
test("review findings force fresh checks and fresh review",()=>{
 const f=reviewStart(finished(started(candidate(planned({...risk,localized:false})))));
 const bad=transition(f,{type:"reviewResult",childID:"child",artifact:A,verdict:"CHANGES_REQUIRED",findings:[{id:"duplicate",severity:"major",evidence:"same rule repeated"}]});
 assert.equal(bad.phase,"implement");assert.equal(bad.review,null);assert.equal(bad.evidence.length,0);assert.equal(bad.lastFailure.review.verdict,"CHANGES_REQUIRED");
 assert.equal(finished(started(candidate(bad))).phase,"challenge");
});
test("global budget prevents renamed findings from looping",()=>{
 let f=planned({...risk,localized:false});
 for(let i=0;i<5;i++){
   f=reviewStart(finished(started(candidate(f))));
   f=transition(f,{type:"reviewResult",childID:"child",artifact:A,verdict:"CHANGES_REQUIRED",findings:[{id:"finding"+i,severity:"major",evidence:"material issue"}]});
 }
 assert.equal(f.phase,"blocked");assert.equal(f.attempts,4);
});
test("specialist phases and single writer",()=>{
 const f=route({...risk,localized:false,independentWork:true,needsDiagnosis:true});
 assert.equal(phasePermission(f,"subagent",["cerebri-investigator"]),true);
 assert.equal(phasePermission(f,"subagent",["cerebri-critic"]),false);
 assert.equal(phasePermission(f,"subagent",["cerebri-implementer"]),false);
});
test("bounded idle continuation, pause, cancellation",()=>{
 let f=route();f=transition(f,{type:"idle",background:1});assert.equal(f.continuations,0);
 f=transition(f,{type:"idle",background:0});f=transition(f,{type:"idle",background:0});f=transition(f,{type:"idle",background:0});
 assert.equal(f.phase,"blocked");f=transition(f,{type:"resume"});assert.equal(f.phase,"discover");
 f=transition(f,{type:"cancel"});assert.equal(f.phase,"cancelled");assert.equal(phasePermission(f,"edit"),false);
});
test("read-only review reports findings without writable certification",()=>{
 let f=transition(route({...risk,intent:"review"}),{type:"discovered",summary:"read",reuse:"existing"});
 f=transition(f,{...plan,checks:[],artifact:A});f=reviewStart(f);
 f=transition(f,{type:"reviewResult",childID:"child",artifact:A,verdict:"CHANGES_REQUIRED",findings:[{id:"bug",severity:"major",evidence:"issue"}]});
 assert.equal(f.phase,"ready");assert.equal(transition(f,{type:"finish",artifact:A,background:0}).verified,false);
});
test("two checks require two actual successful results",()=>{
 let f=transition(route(),{type:"discovered",summary:"x",reuse:"y"});
 f=candidate(transition(f,{...plan,checks:[...plan.checks,{id:"lint",command:"npm run lint"}]}));
 f=finished(started(f));assert.equal(f.phase,"validate");assert.equal(allChecksPassed(f),false);
 f=transition(f,{type:"checkStarted",callID:"second",checkID:"lint",command:"npm run lint",artifact:A});
 f=transition(f,{type:"checkFinished",callID:"second",artifact:A,exitCode:0,final:true,outputDigest:B});
 assert.equal(f.phase,"ready");
});
test("review launch is not accidentally denied during native permission assertion",()=>{
 const f=finished(started(candidate(planned({...risk,localized:false}))));
 const launch=transition(f,{type:"reviewStarted",callID:"review",artifact:A});
 assert.equal(phasePermission(launch,"subagent",["cerebri-critic"]),true);
 assert.throws(()=>transition(launch,{type:"reviewStarted",callID:"duplicate",artifact:A}));
 assert.throws(()=>transition(launch,{type:"reviewChild",callID:"other",childID:"child"}));
});

function batch(){
 let f=transition(route(),{type:"discovered",summary:"x",reuse:"y"});
 return candidate(transition(f,{...plan,checks:[...plan.checks,{id:"lint",command:"npm run lint"},{id:"build",command:"npm run build"}]}));
}
const begin=(f,key,command)=>transition(f,{type:"checkStarted",callID:key,checkID:key,command,artifact:A});
const end=(f,key,exitCode=0,artifact=A,final=true)=>transition(f,{type:"checkFinished",callID:key,artifact,exitCode,final,outputDigest:B});
const admitBatch=()=>begin(begin(begin(batch(),"test","npm test"),"lint","npm run lint"),"build","npm run build");
test("three planned checks may overlap and finish out of order",()=>{
 let f=admitBatch();assert.equal(f.pendingChecks.length,3);
 f=end(f,"build");assert.equal(f.phase,"validate");assert.equal(f.pendingChecks.length,2);
 f=end(f,"test");assert.equal(f.phase,"validate");assert.equal(allChecksPassed(f),false);
 f=end(f,"lint");assert.equal(f.pendingChecks.length,0);assert.equal(f.phase,"ready");assert.equal(allChecksPassed(f),true);
 assert.equal(transition(f,{type:"finish",artifact:A,background:0}).verified,true);
});
test("duplicate or unplanned check is rejected without disturbing admitted work",()=>{
 let f=begin(batch(),"test","npm test");
 assert.throws(()=>transition(f,{type:"checkStarted",callID:"duplicate",checkID:"test",command:"npm test",artifact:A}));
 assert.throws(()=>begin(f,"unknown","echo green"));
 assert.equal(f.pendingChecks.length,1);f=end(f,"test");
 assert.throws(()=>begin(f,"test","npm test"));assert.equal(f.phase,"validate");
});
test("multiple failures drain all pending checks before one remediation round",()=>{
 let f=admitBatch();f=end(f,"test",1);assert.equal(f.phase,"validate");assert.equal(phasePermission(f,"edit"),false);
 f=end(f,"lint",2);assert.equal(f.phase,"validate");assert.equal(f.attempts,0);
 f=end(f,"build");assert.equal(f.phase,"implement");assert.equal(f.attempts,1);
 assert.equal(f.remediation.includes("check:test"),true);assert.equal(f.remediation.includes("check:lint"),true);
 assert.equal(f.evidence.length,0);assert.equal(f.lastFailure.evidence.length,3);
});
test("stale or nonfinal result drains batch without permitting remediation or delivery",()=>{
 for(const stale of [true,false]){
   let f=admitBatch();f=end(f,"test",0,stale?B:A,stale);
   assert.equal(f.phase,"validate");assert.equal(phasePermission(f,"edit"),false);
   f=end(f,"lint",1);assert.equal(f.phase,"validate");
   f=end(f,"build");assert.equal(f.phase,"blocked");assert.equal(f.verified,false);assert.equal(f.attempts,0);
 }
});
test("stale start cannot clear other outstanding checks",()=>{
 let f=begin(batch(),"test","npm test");
 f=transition(f,{type:"checkStarted",callID:"lint",checkID:"lint",command:"npm run lint",artifact:B});
 assert.equal(f.pendingChecks.length,1);assert.equal(f.phase,"validate");
 f=end(f,"test");assert.equal(f.phase,"blocked");
});
test("legacy single pending receipt migrates and remains matched",()=>{
 let f=begin(batch(),"test","npm test");
 f.pendingCheck=f.pendingChecks[0];delete f.pendingChecks;delete f.validationIssue;
 f=end(f,"test");assert.equal(f.pendingChecks.length,0);assert.equal(f.evidence.length,1);
 assert.equal(Object.hasOwn(f,"pendingCheck"),false);
});
