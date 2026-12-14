import { roles, riskFields, rulesFor, makeState, checkPermission, booleanSchema, toBoolean } from "../core/policy.js";
import { knowledgeFor, knowledgeCatalog } from "../core/knowledge.js";
import { createLifecycle, withNext, describeForOwner } from "./lifecycle.js";
import { operationKinds } from "../core/operations.js";
import { rpcDefinition } from "./rpc.js";
import { snapshotFor } from "./view.js";
export async function setupCerebri(ctx,skillEntries,parseModel,knowledge,dependencies){
 let publish;
 const lifecycle=createLifecycle(ctx,{...dependencies,changed:(sessionID,revision)=>publish?.(sessionID,revision)});
 const state=makeState();
 const regs=[];
 const opts=ctx.options??{};
 const models=opts.models??{};
 if(typeof models!=="object"||models===null||Array.isArray(models)||Object.keys(models).some(id=>!Object.hasOwn(roles,id)||typeof models[id]!=="string"))throw new Error("Cerebri models must map registered agent IDs to provider/model[#variant] strings.");
 if(opts.defaultAgent!==undefined&&typeof opts.defaultAgent!=="boolean")throw new Error("defaultAgent must be boolean.");
 const parsedModels=Object.fromEntries(Object.entries(models).map(([id,value])=>[id,parseModel(value)]));
 const register=async promise=>{const r=await promise;regs.push(r);};
 const cleanup=async()=>{const failures=[];for(const r of regs.reverse()){try{await r.dispose()}catch(e){failures.push(e)}}regs.length=0;if(failures.length)throw new AggregateError(failures,"Cerebri registration cleanup failed");};
 try{
  // The sidebar is optional: a host without plugin RPC still gets the engineering gates.
  if(ctx.rpc){
    const rpc=await ctx.rpc.register(rpcDefinition,{snapshot:({sessionID})=>snapshotFor(ctx,lifecycle.view,sessionID)});
    regs.push(rpc);
    publish=(sessionID,revision)=>{rpc.events.emit("changed",{sessionID,revision}).catch(()=>{});};
  }
  await register(ctx.skill.transform(editor=>{for(const entry of skillEntries){if(editor.get(entry.id))throw new Error("Cerebri skill ID collision: "+entry.id);editor.add(entry);}}));
  await register(ctx.agent.transform(editor=>{for(const [id,role] of Object.entries(roles)){if(editor.get(id))throw new Error("Cerebri agent ID collision: "+id);editor.update(id,agent=>{agent.description=role.description;agent.mode=role.mode;agent.instructions=role.instructions+"\nUse native skill IDs with the cerebri- prefix. Call cerebri_knowledge with a permitted category (e.g. design) to list its exact reference IDs, or with an exact ID to retrieve one reference. Do not load the entire library. Apply reuse and scope discipline continuously; retrieval is not evidence that a technique was followed.";agent.permissions=rulesFor(id,role);if(parsedModels[id])agent.model=parsedModels[id];});}if(opts.defaultAgent===true)editor.default("cerebri");}));
  await register(ctx.tool.transform(editor=>{
    for(const name of ["cerebri_route","cerebri_status","cerebri_knowledge","cerebri_step","cerebri_review","cerebri_git"])if(editor.get(name))throw new Error("Cerebri tool ID collision: "+name);
    editor.add({
      name:"cerebri_knowledge",
      description:"List reference IDs by permitted category (e.g. design), or retrieve one reference by exact topic ID. No arbitrary paths.",
      input:{type:"object",properties:{topic:{type:"string",enum:[...new Set(knowledgeCatalog.map(t=>t.skill)),...knowledgeCatalog.map(t=>t.id)]}},required:["topic"],additionalProperties:false},
      options:{codemode:false},
      execute:async(input,context)=>({content:knowledgeFor(knowledge,context.agent,input).content}),
    });
    editor.add({name:"cerebri_route",description:"Classify the current engineering task and select the permitted specialist roles. Supply all risk signals.",input:{type:"object",properties:riskFields,required:Object.keys(riskFields),additionalProperties:false},options:{codemode:false},execute:async(input,context)=>{if(context.agent!=="cerebri")throw new Error("Only Cerebri lead can classify a task.");return {content:JSON.stringify(withNext(await lifecycle.route(input,context)))};}});
    editor.add({name:"cerebri_status",description:"Show persisted lifecycle, gate evidence and advisory receipts. repository=true adds read-only branch and working-tree status; diff=unstaged or staged adds a bounded tracked-file diff. Use these instead of shell Git during discovery/planning.",input:{type:"object",properties:{repository:{...booleanSchema,description:"true to include branch and working-tree status."},diff:{type:"string",enum:["unstaged","staged"]}},additionalProperties:false},options:{codemode:false},execute:async(input,context)=>{if(context.agent!=="cerebri")throw new Error("Only Cerebri lead can read task status.");if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).some(k=>k!=="repository"&&k!=="diff")||(input.diff!==undefined&&!["unstaged","staged"].includes(input.diff)))throw new Error("Status accepts only optional repository (true/false) and diff (unstaged/staged).");const repository=(Object.hasOwn(input,"repository")&&toBoolean(input.repository,"repository"))||input.diff!==undefined;return {content:JSON.stringify({workflow:await lifecycle.status(context.sessionID),receipts:state.status(context.sessionID),...(repository?{repository:await lifecycle.repositoryStatus(context.sessionID,{diff:input.diff})}:{})})};}});
    const string={type:"string"};
    editor.add({name:"cerebri_git",description:"Perform one Git/hosting operation; the owner confirms each. In a change request: branch, stage and commit during implement. In an operate request: any declared operation. branch: name (creates it). stage: paths (changed files). commit: message and paths (must equal the staged files). push: optional remote (current non-default branch, never forced). pr: title, base, optional body (needs gh).",input:{type:"object",properties:{action:{type:"string",enum:[...operationKinds]},name:string,paths:{type:"array",items:string},message:string,remote:string,title:string,body:string,base:string},required:["action"],additionalProperties:false},options:{codemode:false},execute:async(input,context)=>{if(context.agent!=="cerebri")throw new Error("Lead only");return {content:JSON.stringify(await lifecycle.operate(input,context))};}});
    editor.add({name:"cerebri_step",description:"Submit one lifecycle phase output. discovered: summary,reuse (and for operate, operations). planned: scope,steps,acceptance,checks (id,command). candidate: seal current changes. operated: summary; accepted only when every declared operation succeeded. block: reason, including any operation that could not be done. No model approval or completion transition.",input:{type:"object",properties:{type:{type:"string",enum:["discovered","planned","candidate","operated","block"]},summary:string,reuse:string,scope:string,steps:{type:"array",items:string},acceptance:{type:"array",items:string},checks:{type:"array",items:{type:"object",properties:{id:string,command:string},required:["id","command"],additionalProperties:false}},reason:string,operations:{type:"array",items:{type:"string",enum:[...operationKinds]}}},required:["type"],additionalProperties:false},options:{codemode:false},execute:async(input,context)=>{if(context.agent!=="cerebri")throw Error("Lead only");return {content:JSON.stringify(withNext(await lifecycle.step(input,context)))};}});
    editor.add({name:"cerebri_review",description:"Submit independent critic verdict for the registered parent candidate. Each finding needs stable ID, severity and concrete evidence.",input:{type:"object",properties:{verdict:{type:"string",enum:["APPROVED","CHANGES_REQUIRED","BLOCKED"]},findings:{type:"array",items:{type:"object",properties:{id:string,severity:{type:"string",enum:["blocker","major","advisory","preference"]},evidence:string},required:["id","severity","evidence"],additionalProperties:false}}},required:["verdict","findings"],additionalProperties:false},options:{codemode:false},execute:async(input,context)=>({content:JSON.stringify(await lifecycle.review(input,context))})});
  }));
  await register(ctx.permission.hook("evaluate",async event=>{
    // Durable phase gates replace the old volatile route gate for lead mutations and delegation.
    if(event.agent==="cerebri"&&["edit","shell","subagent"].includes(event.action))await lifecycle.permission(event);
    else checkPermission(event,state);
  }));
  await register(ctx.session.hook("prompt",event=>lifecycle.onPrompt(event)));
  await register(ctx.session.hook("context",async event=>{if(["new","executing-plan"].includes(await lifecycle.context(event)))state.reset(event.sessionID);}));
  await register(ctx.session.hook("experimental.idle",event=>lifecycle.idle(event)));
  await register(ctx.tool.hook("execute.before",event=>lifecycle.before(event)));
  await register(ctx.tool.hook("execute.after",async event=>{state.record(event);await lifecycle.after(event);}));
  await register(ctx.command.transform(editor=>{
   const commands=[
    ["cerebri","Start managed engineering",null],
    ["cerebri-plan","Read-only investigation and plan","plan"],
    ["cerebri-review","Read-only independent review","review"],
    ["cerebri-perf","Controlled performance engineering","change"]
   ];
   for(const [name,description,mode] of commands)editor.add({name,description,execute:async({sessionID,prompt,delivery})=>{
     await ctx.session.switchAgent({sessionID,agent:"cerebri"});
     const text=(name==="cerebri-perf"?"Classify empirical=true; measure before optimizing.\n":"")+"Managed Cerebri request:\n"+prompt.text;
     const workflowID=dependencies.newID();
     await lifecycle.startCommand(sessionID,workflowID,mode,text);
     try{await ctx.session.prompt({...prompt,sessionID,delivery,text});}
     catch(e){await lifecycle.abandonCommand(sessionID,workflowID);throw e;}
   }});
   for(const [name,description,action] of [["cerebri-approve","Approve exact current plan token","approve"],["cerebri-resume","Recover/replan existing workflow","resume"],["cerebri-cancel","Cancel managed workflow","cancel"]])
     editor.add({name,description,execute:async({sessionID,prompt})=>{await lifecycle.control(sessionID,action,prompt.text.trim());}});
   editor.add({name:"cerebri-status",description:"Inspect persisted workflow without changing it",execute:async({sessionID})=>{
     const status=await lifecycle.status(sessionID);
     await ctx.session.synthetic({sessionID,text:describeForOwner(status),description:"Cerebri status",resume:false});
   }});
  }));
 }catch(e){try{await cleanup()}catch(cleanupError){throw new AggregateError([e,cleanupError],"Cerebri setup and cleanup failed")}throw e;}
 return cleanup;
}
