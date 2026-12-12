import { roles, riskFields, rulesFor, makeState, checkPermission } from "../core/policy.js";
import { knowledgeFor } from "../core/knowledge.js";
export async function setupCerebri(ctx,skillEntries,parseModel,knowledge){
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
  await register(ctx.skill.transform(editor=>{for(const entry of skillEntries){if(editor.get(entry.id))throw new Error("Cerebri skill ID collision: "+entry.id);editor.add(entry);}}));
  await register(ctx.agent.transform(editor=>{for(const [id,role] of Object.entries(roles)){if(editor.get(id))throw new Error("Cerebri agent ID collision: "+id);editor.update(id,agent=>{agent.description=role.description;agent.mode=role.mode;agent.instructions=role.instructions+"\nEach Cerebri skill lists optional reference topic IDs. Use cerebri_knowledge for one relevant topic when its trigger applies; do not load the entire library. Apply reuse and scope discipline continuously; retrieval is not evidence that a technique was followed.";agent.permissions=rulesFor(id,role);if(parsedModels[id])agent.model=parsedModels[id];});}if(opts.defaultAgent===true)editor.default("cerebri");}));
  await register(ctx.tool.transform(editor=>{
    for(const name of ["cerebri_route","cerebri_status","cerebri_knowledge"])if(editor.get(name))throw new Error("Cerebri tool ID collision: "+name);
    editor.add({
      name:"cerebri_knowledge",
      description:"Read one original Cerebri engineering reference by exact topic ID from a permitted skill. Do not request paths or load all topics.",
      input:{type:"object",properties:{topic:{type:"string"}},required:["topic"],additionalProperties:false},
      options:{codemode:false},
      execute:async(input,context)=>({content:knowledgeFor(knowledge,context.agent,input).content}),
    });
    editor.add({name:"cerebri_route",description:"Classify the current engineering task and select the permitted specialist roles. Supply all risk signals.",input:{type:"object",properties:riskFields,required:Object.keys(riskFields),additionalProperties:false},options:{codemode:false},execute:async(input,context)=>{if(context.agent!=="cerebri")throw new Error("Only Cerebri lead can classify a task.");return {content:JSON.stringify(state.route(context.sessionID,input))};}});
    editor.add({name:"cerebri_status",description:"Show current task routing and observed local tool receipts; not a verification verdict.",input:{type:"object",properties:{},additionalProperties:false},options:{codemode:false},execute:async(_,context)=>{if(context.agent!=="cerebri")throw new Error("Only Cerebri lead can read task status.");return {content:JSON.stringify(state.status(context.sessionID))};}});
  }));
  await register(ctx.permission.hook("evaluate",event=>checkPermission(event,state)));
  await register(ctx.session.hook("prompt",event=>state.reset(event.sessionID)));
  await register(ctx.tool.hook("execute.after",event=>state.record(event)));
  await register(ctx.command.transform(editor=>{
   const commands=[
    ["cerebri","Start adaptive engineering","Work on this engineering request. Classify the task first."],
    ["cerebri-plan","Read-only investigation and plan","This is a read-only planning request. Classify intent as plan; do not edit or execute shell."],
    ["cerebri-review","Read-only independent review","This is a read-only review request. Classify intent as review, inspect the candidate and obtain critic findings; do not edit or execute shell."],
    ["cerebri-perf","Controlled performance engineering","Investigate performance. Mark empirical=true; establish baseline and obtain approval for consequential changes before optimizing."],
    ["cerebri-status","Inspect current task receipts","Report observed task status and evidence limits. Do not edit or execute shell."]
   ];
   for(const [name,description,instruction] of commands)editor.add({name,description,execute:async({sessionID,prompt,delivery})=>{await ctx.session.switchAgent({sessionID,agent:"cerebri"});if(name==="cerebri-status"){const current=state.status(sessionID);await ctx.session.prompt({...prompt,sessionID,delivery,text:instruction+"\n\nPrior observed status (not a verdict): "+JSON.stringify(current)+"\n\n"+prompt.text});}else await ctx.session.prompt({...prompt,sessionID,delivery,text:instruction+"\n\n"+prompt.text});}});
  }));
 }catch(e){try{await cleanup()}catch(cleanupError){throw new AggregateError([e,cleanupError],"Cerebri setup and cleanup failed")}throw e;}
 return cleanup;
}
