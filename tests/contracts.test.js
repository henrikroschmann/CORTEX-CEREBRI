import test from "node:test";
import assert from "node:assert/strict";
import { classify, makeState, checkPermission, catalog } from "../core/policy.js";
import { setupCerebri } from "../plugin/adapter.js";
import { loadKnowledge } from "../core/knowledge.js";
async function contractTests(){
 const results=[];
 const assert=(cond,msg)=>{if(!cond)throw new Error(msg)};
 const run=async(name,fn)=>{try{await fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}};
 const base={intent:"change",clear:true,localized:true,consequential:false,crossBoundary:false,empirical:false,needsDiagnosis:false,independentWork:false};
 await run("fast has no specialists",()=>{const x=classify(base);assert(x.profile==="fast"&&!x.reviewRequired&&!x.allowedAgents.length,"fast route")});
 await run("standard requires independent critic",()=>{const x=classify({...base,localized:false});assert(x.profile==="standard"&&x.reviewRequired&&x.allowedAgents.includes("cerebri-critic"),"standard route")});
 await run("deep empirical route",()=>assert(classify({...base,empirical:true}).profile==="deep","deep"));
 await run("consequential unclear route",()=>{const x=classify({...base,consequential:true,clear:false,independentWork:true});assert(x.allowedAgents.length===3,"deep specialist routing")});
 await run("read-only plan never permits implementer",()=>{const x=classify({...base,intent:"plan",consequential:true,independentWork:true});assert(x.readOnly&&!x.allowedAgents.includes("cerebri-implementer"),"plan")});
 await run("review requires critic and not writer",()=>{const x=classify({...base,intent:"review"});assert(x.readOnly&&x.reviewRequired&&x.allowedAgents.includes("cerebri-critic")&&!x.allowedAgents.includes("cerebri-implementer"),"review")});
 await run("invalid signals rejected",()=>{let rejected=0;for(const v of [{intent:"change"},{...base,clear:"yes"},{...base,unexpected:true}]){try{classify(v)}catch{rejected++}}assert(rejected===3,"invalid")});
 await run("read-only cannot change to writable",()=>{const s=makeState();s.route("a",{...base,intent:"plan"});let denied=false;try{s.route("a",base)}catch{denied=true}assert(denied,"writable escalation")});
 await run("risk cannot downgrade until new user turn",()=>{const s=makeState();s.route("a",{...base,empirical:true});let denied=false;try{s.route("a",base)}catch{denied=true}assert(denied,"downgrade");s.reset("a");assert(s.route("a",base).profile==="fast","reset")});
 await run("session isolation and bounded receipts",()=>{const s=makeState(2,2);s.route("a",base);for(let i=0;i<3;i++)s.record({agent:"cerebri",tool:"shell",status:"completed",id:String(i),messageID:"m",sessionID:"a",input:"secret"});const v=s.status("a");assert(v.receipts.length===2&&v.dropped===1&&!v.verified&&!JSON.stringify(v).includes("secret")&&s.status("b").decision===null,"receipts");s.route("b",base);s.route("c",base);assert(s.status("a").decision===null,"eviction")});
 await run("critic permissions deny mutation and unknown actions",()=>{const s=makeState();for(const action of ["edit","shell","execute","subagent","external_directory","mcp_write","cerebri_route"]){const e={agent:"cerebri-critic",action,resources:["*"],effect:"allow"};checkPermission(e,s);assert(e.effect==="deny",action)}const e={agent:"cerebri-critic",action:"read",resources:["src/a"],effect:"allow"};checkPermission(e,s);assert(e.effect==="allow","read")});
 await run("lead requires route and restricts specialist",()=>{const s=makeState();const event=(action,resources)=>{const e={agent:"cerebri",sessionID:"a",action,resources,effect:"allow"};checkPermission(e,s);return e.effect};assert(event("edit",["src/a"])==="deny","before route");s.route("a",base);assert(event("edit",["src/a"])==="allow"&&event("shell",["npm test"])==="ask"&&event("subagent",["cerebri-critic"])==="deny","fast");s.route("a",{...base,localized:false});assert(event("subagent",["cerebri-critic"])==="allow"&&event("subagent",["general"])==="deny","standard")});
 await run("role skill allowlist and unrelated agents untouched",()=>{const s=makeState();for(const [agent,resource,expected] of [["cerebri-critic","cerebri-challenge","allow"],["cerebri-critic","cerebri-implement","deny"],["cerebri","superpowers","deny"],["build","superpowers","allow"]]){const e={agent,action:"skill",resources:[resource],effect:"allow"};checkPermission(e,s);assert(e.effect===expected,resource)}});
 await run("explicit denies preserved",()=>{const e={agent:"cerebri",action:"read",resources:[".env"],effect:"deny"};checkPermission(e,makeState());assert(e.effect==="deny","deny")});
 function mock(options={}){
  const agents=new Map(),skills=new Map(),tools=new Map(),commands=new Map(),hooks={},calls=[],disposed=[];
  const reg=name=>({dispose:async()=>disposed.push(name)});
  const storage=new Map();
  const ctx={options,location:{directory:"/fixture"},storage:{get:async k=>storage.get(k),set:async(k,v)=>storage.set(k,JSON.parse(JSON.stringify(v)))},agent:{transform:async f=>{f({get:id=>agents.get(id),update:(id,g)=>{const a={id};g(a);agents.set(id,a)},default:id=>calls.push(["default",id])});return reg("agents")}},skill:{transform:async f=>{f({get:id=>skills.get(id),add:s=>skills.set(s.id,s)});return reg("skills")}},tool:{transform:async f=>{f({get:id=>tools.get(id),add:t=>tools.set(t.name,t)});return reg("tools")},hook:async(n,f)=>{hooks[n]=f;return reg(n)}},permission:{hook:async(n,f)=>{hooks[n]=f;return reg(n)}},session:{hook:async(n,f)=>{hooks[n]=f;return reg(n)},get:async({sessionID})=>({id:sessionID,agent:"cerebri",location:{directory:"/fixture"}}),switchAgent:async x=>calls.push(["switch",x]),prompt:async x=>calls.push(["prompt",x]),synthetic:async x=>calls.push(["synthetic",x]),interrupt:async()=>{}},command:{transform:async f=>{f({add:c=>commands.set(c.name,c)});return reg("commands")}}};
  return {ctx,agents,skills,tools,commands,hooks,calls,disposed};
 }
 const deps={capture:async()=>"sha256:"+"a".repeat(64),hash:()=>"sha256:"+"b".repeat(64),newID:()=>"workflow",inspect:async path=>({available:true,clean:false,status:" M src/a\n",path})};
 const knowledge=await loadKnowledge(async path=>"Fixture knowledge for "+path);
 const entries=catalog.map(({id,description})=>({id:"cerebri-"+id,name:"cerebri-"+id,description,content:"fixture skill body",path:"/fixture/"+id+"/SKILL.md",autoinvoke:false}));
 await run("native registration, models, default opt-in and cleanup",async()=>{const m=mock({defaultAgent:true,models:{"cerebri-critic":"p/m#high"}});const cleanup=await setupCerebri(m.ctx,entries,x=>({parsed:x}),knowledge,deps);assert(m.agents.size===5&&m.skills.size===8&&m.tools.size===5&&m.commands.size===8,"counts");assert(m.agents.get("cerebri-critic").mode==="subagent"&&m.agents.get("cerebri-critic").model.parsed==="p/m#high"&&m.calls[0][1]==="cerebri","agent config");await cleanup();assert(m.disposed.length===10,"cleanup count");await cleanup();assert(m.disposed.length===10,"idempotence")});
 await run("adapter lifecycle, command attachments and receipt hook",async()=>{const m=mock();await setupCerebri(m.ctx,entries,x=>x,knowledge,deps);assert(m.calls.length===0,"default unchanged");const context={agent:"cerebri",sessionID:"s"};await m.commands.get("cerebri-plan").execute({sessionID:"s",prompt:{text:"test",files:[{uri:"file:///a"}]},delivery:"queue"});assert(m.calls[1][1].files.length===1&&m.calls[1][1].delivery==="queue","attachments");await m.hooks.prompt({sessionID:"s",messageID:"m",prompt:{text:m.calls[1][1].text}});await m.hooks.context({sessionID:"s",agent:"cerebri",messages:[{role:"user",id:"m"}],system:[]});await m.tools.get("cerebri_route").execute({...base,intent:"plan"},context);await m.hooks["execute.after"]({agent:"cerebri",tool:"read",status:"completed",id:"a",messageID:"m",sessionID:"s"});const status=JSON.parse((await m.tools.get("cerebri_status").execute({},context)).content);assert(status.receipts.receipts.length===1&&status.workflow.phase==="discover","status");await m.hooks.prompt({sessionID:"s",messageID:"m2",prompt:{text:"clarification"}});await m.hooks.context({sessionID:"s",agent:"cerebri",messages:[{role:"user",id:"m"},{role:"user",id:"m2"}],system:[]});const next=JSON.parse((await m.tools.get("cerebri_status").execute({},context)).content);assert(next.workflow.phase==="discover"&&next.workflow.id==="m2"&&next.workflow.lease,"new user request");});
 await run("registration rollback on failure",async()=>{const m=mock();m.ctx.tool.transform=async()=>{throw new Error("injected")};let rejected=false;try{await setupCerebri(m.ctx,entries,x=>x,knowledge,deps)}catch{rejected=true}assert(rejected&&m.disposed.join(",")==="agents,skills","rollback")});
 await run("invalid model configuration rejected before registration",async()=>{const m=mock({models:{build:"x/y"}});let rejected=false;try{await setupCerebri(m.ctx,entries,x=>x,knowledge,deps)}catch{rejected=true}assert(rejected&&m.agents.size===0,"bad options")});
 await run("knowledge tool retrieves one allowed topic and rejects other roles",async()=>{const m=mock();await setupCerebri(m.ctx,entries,x=>x,knowledge,deps);const tool=m.tools.get("cerebri_knowledge");const result=await tool.execute({topic:"challenge/structural-simplification"},{agent:"cerebri-critic"});assert(result.content.includes("skills/challenge/references/structural-simplification.md"),"allowed topic");let denied=0;for(const [agent,topic] of [["cerebri-critic","implement/test-driven-change"],["build","challenge/structural-simplification"],["cerebri","../../secret"]]){try{await tool.execute({topic},{agent})}catch{denied++}}assert(denied===3,"denied");});
 await run("knowledge permission and explicit denials",()=>{const s=makeState();for(const id of ["cerebri","cerebri-critic","cerebri-implementer"]){const e={agent:id,action:"cerebri_knowledge",resources:["*"],effect:"allow"};checkPermission(e,s);assert(e.effect==="allow","knowledge access");e.effect="deny";checkPermission(e,s);assert(e.effect==="deny","explicit deny");}});
 await run("read-only planning always includes plan skill",()=>{const r=classify({...base,intent:"plan"});assert(r.skills.includes("plan"),"fast plan skill");});
 await run("discovery tools are discoverable and read-only",async()=>{
   const m=mock();await setupCerebri(m.ctx,entries,x=>x,knowledge,deps);
   const context={agent:"cerebri",sessionID:"s"};
   await m.hooks.prompt({sessionID:"s",messageID:"m",prompt:{text:"plan"}});await m.hooks.context({sessionID:"s",agent:"cerebri",messages:[{role:"user",id:"m"}],system:[]});
   await m.tools.get("cerebri_route").execute({...base,intent:"plan"},context);
   const status=async input=>JSON.parse((await m.tools.get("cerebri_status").execute(input,context)).content);
   assert(!(await status({})).repository,"status opt-in");
   const result=await status({repository:true});
   assert(result.repository.available&&result.repository.path==="/fixture"&&result.workflow.phase==="discover","read-only repo status");
   const menu=await m.tools.get("cerebri_knowledge").execute({topic:"design"},context);
   assert(menu.content.includes("design/module-depth")&&menu.content.includes("design/competing-designs"),"category menu");
   const before={...context,tool:"shell",input:{command:"git status --short"}};
   let rejected=0;try{await m.hooks["execute.before"](before)}catch(e){if(String(e).includes("repository=true"))rejected++;}
   try{await status({repository:true,path:"/other"})}catch{rejected++;}
   assert(rejected===2,"shell and arbitrary path stay denied");
   assert((await status({})).workflow.phase==="discover","inspection not a phase transition");
 });
 return results;
}
for (const result of await contractTests()) test(result.name, () => assert.equal(result.pass, true, result.error));
