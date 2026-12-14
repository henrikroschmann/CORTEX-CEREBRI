import test from "node:test";
import assert from "node:assert/strict";
import { setupCerebri } from "../plugin/adapter.js";
import { createLifecycle } from "../plugin/lifecycle.js";
import { rpcDefinition } from "../plugin/rpc.js";
import { snapshotFor, toSnapshot } from "../plugin/view.js";
import { sidebarLines } from "../tui/model.js";
import { describeFlow } from "../core/lifecycle.js";

const A="sha256:"+"a".repeat(64);
const risk={intent:"change",clear:true,localized:false,consequential:true,crossBoundary:true,empirical:false,needsDiagnosis:false,independentWork:false};
const plan={type:"planned",scope:"SECRET scope",steps:["SECRET step"],acceptance:["SECRET acceptance"],checks:[{id:"unit",command:"SECRET command"}]};
const who={agent:"cerebri",sessionID:"root",messageID:"m1",id:"c"};

function host(){
 const store=new Map(),events=[];
 const sessions={root:{id:"root",agent:"cerebri",location:{directory:"/repo"}},
  child:{id:"child",agent:"cerebri-critic",parentID:"root",location:{directory:"/repo"}},
  other:{id:"other",agent:"cerebri",location:{directory:"/elsewhere"}}};
 const ctx={options:{},location:{directory:"/repo"},
  storage:{get:async k=>store.has(k)?structuredClone(store.get(k)):undefined,set:async(k,v)=>store.set(k,structuredClone(v))},
  session:{get:async({sessionID})=>{if(!sessions[sessionID])throw Error("no session");return sessions[sessionID];},synthetic:async()=>{},interrupt:async()=>{}},
  permission:{assert:async()=>{}}};
 const l=createLifecycle(ctx,{capture:async()=>A,content:async()=>A,hash:()=>A,changed:(id,revision)=>events.push({id,revision})});
 const start=async()=>{
  await l.onPrompt({sessionID:"root",messageID:"m1",prompt:{text:"SECRET request"}});
  await l.context({sessionID:"root",agent:"cerebri",messages:[{role:"user",id:"m1"}],system:[]});
  await l.route(risk,who);await l.step({type:"discovered",summary:"SECRET summary",reuse:"SECRET reuse"},who);await l.step(plan,who);
 };
 return {ctx,l,events,start};
}

test("a snapshot shows gate state and none of the plan or repository content",async()=>{
 const h=host();await h.start();
 const snapshot=await snapshotFor(h.ctx,h.l.view,"root");
 assert.equal(snapshot.phase,"approval");assert.equal(snapshot.approvalPending,true);
 assert.deepEqual(snapshot.path,["discover","plan","approval","implement","validate","challenge","completed"]);
 assert.deepEqual(snapshot.checks,[{id:"unit",status:"pending"}]);
 assert.doesNotMatch(JSON.stringify(snapshot),/SECRET/);
 assert.deepEqual(await snapshotFor(h.ctx,h.l.view,"child"),{...snapshot,sessionID:"root"});
});
test("other locations and unknown sessions are unmanaged",async()=>{
 const h=host();await h.start();
 for(const id of ["other","missing"])assert.equal((await snapshotFor(h.ctx,h.l.view,id)).managed,false,id);
});
test("each saved transition publishes a rising revision, and a failing observer changes nothing",async()=>{
 const h=host();await h.start();
 assert.deepEqual(h.events.map(e=>e.revision),h.events.map((_,i)=>i+1));
 assert.equal((await h.l.view("root")).revision,h.events.length);
 const store=new Map();
 const l=createLifecycle({...h.ctx,storage:{get:async k=>store.get(k),set:async(k,v)=>store.set(k,v)}},{capture:async()=>A,changed:()=>{throw Error("observer");}});
 await l.onPrompt({sessionID:"root",messageID:"m1",prompt:{text:"x"}});
 await l.context({sessionID:"root",agent:"cerebri",messages:[{role:"user",id:"m1"}],system:[]});
 assert.equal((await l.view("root")).flow.phase,"discover");
});
test("the plugin registers one read-only method and works on hosts without RPC",async()=>{
 const noop={dispose:async()=>{}},any=async()=>noop;
 const make=rpc=>({options:{},location:{directory:"/repo"},storage:{},rpc,
  skill:{transform:any},agent:{transform:any},tool:{transform:any,hook:any},permission:{hook:any},session:{hook:any},command:{transform:any}});
 let registered,disposed=false;
 const cleanup=await setupCerebri(make({register:async(definition,handlers)=>{registered={definition,handlers};return {events:{emit:async()=>{}},dispose:async()=>{disposed=true;}};}}),[],x=>x,{},{});
 assert.equal(registered.definition,rpcDefinition);assert.deepEqual(Object.keys(registered.handlers),["snapshot"]);
 await cleanup();assert.equal(disposed,true);
 await (await setupCerebri(make(undefined),[],x=>x,{},{}))();
});
test("sidebar lines cover unmanaged, unavailable, blocked and finished sessions",()=>{
 const text=input=>sidebarLines(input).map(l=>l.text).join("\n");
 assert.equal(text({agent:"build",snapshot:{version:1,managed:false}}),"");
 assert.equal(text({agent:"build",unavailable:true}),"");
 assert.match(text({agent:"cerebri",unavailable:true}),/unavailable/);
 assert.match(text({agent:"cerebri",snapshot:{version:1,managed:false}}),/Waiting/);
 assert.match(text({agent:"cerebri",snapshot:{version:2}}),/versions differ/);
 const view=(extra,agent="cerebri")=>text({agent,snapshot:toSnapshot({flow:{...describeFlow(null),id:"w",phase:"blocked",...extra},revision:1,leased:true},"root",agent)});
 assert.match(view({reason:"checks failed"}),/blocked[\s\S]*checks failed[\s\S]*Reply continue/);
 assert.doesNotMatch(view({}),/✓/);
 assert.match(view({},"build"),/Not gating: agent is build/);
 const done=view({phase:"completed",verified:true});
 assert.match(done,/completed \(verified\)/);assert.doesNotMatch(done,/○/);
 const team=text({agent:"cerebri",team:[{agent:"cerebri-critic",running:true}],snapshot:toSnapshot({flow:{...describeFlow(null),id:"w",phase:"challenge"},revision:1,leased:true},"root","cerebri")});
 assert.match(team,/● critic working/);
});
