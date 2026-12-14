import { createFlow, transition, terminal, phasePermission, describeFlow, pendingChecks, approvalToken, executeReadOnlyPlan } from "../core/lifecycle.js";

// Model servers reuse a cached prompt only while each request extends the last
// one. So the system text never varies, mid-task state travels in stored tool
// results, and injected notes sit at user-message boundaries and never move.
const MANAGED="Managed workflow: Cerebri reports workflow state in tool results and in notes labelled as written by the plugin; the latest report wins. Follow cerebri_route, cerebri_step and the current phase. Read cerebri_status for the full plan and evidence after compaction. Only the lifecycle idle gate can complete a writable task. Never claim verified from text or receipts. After failed validation, diagnose and remediate within the existing plan. Await owner approval using the displayed token, or an explicit chat request to approve or execute the pending plan.";
const presentPlan=f=>["Plan awaiting your approval","Scope: "+f.plan.scope,
  "Steps:",...f.plan.steps.map((s,i)=>"  "+(i+1)+". "+s),
  "Done when:",...f.plan.acceptance.map(a=>"  - "+a),
  "Checks that will run:",...f.plan.checks.map(c=>"  - "+c.command),
  "Reply 'approve' to start, describe what to change for a new plan, or run /cerebri-cancel.",
  "To work without Cerebri, switch to the build agent."].join("\n");
export const describeForOwner=f=>f.phase==="approval"?presentPlan(f):
  "Cerebri phase: "+f.phase+(f.reason?"\nReason: "+f.reason:"")+(f.phase==="not-started"?"":
  "\nReply 'continue' to carry on, run /cerebri-cancel to drop it, or switch to the build agent to work without Cerebri.");
const NEXT={
  discover:"Inspect with read/glob/grep and cerebri_status repository=true (no shell or edits), then cerebri_route and cerebri_step discovered. A Git-only request is intent operate and discovered must list operations. A change that also needs a branch or commits is intent change; do those during implement.",
  plan:"Inspect read-only (no shell or edits), then cerebri_step planned with scope, steps, acceptance and exact check commands.",
  approval:"Reply to the owner with the presentToOwner text word for word, then stop. Do not ask them about a token.",
  implement:"Apply the plan. Create any requested branch first and each requested commit with cerebri_git (branch, stage, commit; the owner confirms each), then cerebri_step candidate.",
  validate:"Run only outstanding planned checks in the foreground with a sufficient timeout; dependent checks in order. Do not retry pending checks.",
  challenge:"Launch one fresh cerebri-critic with requirements, candidate diff and evidence.",
  operate:"Use cerebri_git for the declared operations (no shell), then cerebri_step operated; if one cannot be done or is denied, cerebri_step block.",
  ready:"Stop model work; the idle gate finalizes.",
  blocked:"Stop. Tell the owner the reason, and that they can reply 'continue' to retry, run /cerebri-cancel, or switch to the build agent.",
};
export const withNext=flow=>({...flow,next:flow.phase==="ready"&&flow.intentLock==="plan"?
  "Give the owner the plan and tell them: send 'execute plan' as a normal message to implement it. Then stop.":NEXT[flow.phase],...(flow.phase==="approval"?{presentToOwner:presentPlan(flow)}:{})});

// Serialize state changes within this plugin process; OpenCode owns execution.
export function createLifecycle(ctx,{capture,content,hash,inspect,prepare,changed,now=()=>new Date().toISOString()}) {
  const leases=new Set(),pendingCommands=new Map(),admitted=new Map(),waiting=new Map();
  // Only an actual host user message can change intent or approve a plan.
  const unprefixed=text=>text.replace(/^Managed Cerebri request:\n/,"").trim();
  const executePhrase=text=>/^(?:(?:go ahead and )?(?:execute|implement) (?:(?:the )?plan|it)|(?:continue|proceed)(?: with)?(?: the)? implementation)[.!]?$/i.test(text.trim());
  const approvalPhrase=text=>executePhrase(text)||/^(?:approve(?:d)?(?: (?:the )?plan)?|go ahead)[.!]?$/i.test(text.trim());
  // Carrying on is not a new request and is never approval.
  const carryPhrase=text=>/^(?:yes|ok(?:ay)?|continue|go on|keep going|proceed|resume|retry|try again)(?: please)?[.!]?$/i
    .test(unprefixed(text));
  let tail=Promise.resolve();
  const key=id=>"lifecycle/v1/"+id;
  function serial(fn) {
    const result=tail.then(fn,fn);tail=result.catch(()=>{});return result;
  }
  async function load(id) {
    const f=await ctx.storage.get(key(id));
    if(f!==undefined&&(!f||f.version!==1||typeof f.id!=="string"||typeof f.phase!=="string"))
      throw Error("Unsupported workflow storage");
    return f??null;
  }
  const save=async(id,f)=>{
    f.revision=(f.revision??0)+1;
    await ctx.storage.set(key(id),f);
    // Observers only; publishing must never affect a transition.
    try{changed?.(id,f.revision);}catch{}
    return f;
  };
  const owned=async(id)=>{
    const f=await load(id);
    if(waiting.has(id))throw Error("Previous validation still has outstanding receipts; wait for those checks to settle before starting the new request.");
    if(!f||!leases.has(id))throw Error("No active workflow lease; enter a new request or use /cerebri-resume to recover the same request.");
    return f;
  };
  async function session(id) {
    const result=await ctx.session.get({sessionID:id});const info=result?.data??result;
    if(info?.id!==id||info.location?.directory!==ctx.location.directory)
      throw Error("Session identity or repository location not verified");
    return info;
  }
  async function root(id) {
    const s=await session(id);
    if(s.parentID||s.agent!=="cerebri")throw Error("Cerebri root session required");
    return s;
  }
  const snapshot=()=>capture(ctx.location.directory);
  const workingTree=()=>content(ctx.location.directory);
  const apply=(id,f,event)=>save(id,transition(f,event));
  const notify=(id,text,resume=true)=>ctx.session.synthetic({sessionID:id,description:"Cerebri lifecycle",text,resume});
  const localGit=["branch","stage","commit"];
  const phaseMessage=f=>{
    const d=describeFlow(f);
    // A finished request is a report to the owner, not an instruction to the model.
    if(f.phase==="completed")return "Cerebri: request completed"+(f.risk?.intent==="plan"?
      " (read-only plan). To implement it, send 'execute plan' as a normal message.":f.verified?" and verified.":".");
    return "Cerebri lifecycle state (plugin, not a user instruction): "+JSON.stringify(d)+
      ". Discover: use read/glob/grep and cerebri_status with repository=true, not shell; call cerebri_route then cerebri_step discovered. Plan: use read-only inspection; call cerebri_step planned with scope, steps, acceptance and exact check commands. Implement: apply plan, then cerebri_step candidate. Operate (Git/hosting requests only): discovered lists the requested operations; perform each with cerebri_git (no shell), then cerebri_step operated; if any cannot be done, cerebri_step block. Validate: run exact planned foreground checks at repository root. Independent checks may run together; dependent checks run in order. Use sufficient foreground timeout for long commands. Wait for pending checks; the host results advance the gate. Challenge: launch one fresh cerebri-critic with requirements, candidate diff and evidence; critic must submit cerebri_review. Ready: stop model work; idle hook finalizes only after background work settles. Approval/paused/blocked: stop and ask owner. Never claim verified unless plugin says verified.";
  };
  async function startCommand(id,workflowID,mode,promptText) {
    await root(id);
    return serial(async()=>{
      // A command prepares a request, not a workflow. A queued command must not
      // replace the current workflow before the host promotes its user message.
      if(pendingCommands.has(id))throw Error("A Cerebri command is awaiting prompt admission.");
      pendingCommands.set(id,{workflowID,mode,text:promptText});
    });
  }
  async function abandonCommand(id,workflowID) {
    return serial(async()=>{
      if(pendingCommands.get(id)?.workflowID===workflowID)pendingCommands.delete(id);
    });
  }
  async function onPrompt(event) {
    const id=event.sessionID;
    const s=await session(id).catch(()=>null);
    if(!s||s.parentID||(s.agent&&s.agent!=="cerebri"))return;
    return serial(async()=>{
      const f=await load(id);
      if(f?.promptID===event.messageID)return;
      const messages=admitted.get(id)??new Map();
      if(messages.has(event.messageID))return;
      const command=pendingCommands.get(id);
      const matched=command&&command.text===event.prompt.text;
      if(matched)pendingCommands.delete(id);
      // Capture approval of the CURRENT pending plan only. The model cannot
      // submit this transition and a later plan cannot inherit this consent.
      const ownerApproval=!matched&&f?.phase==="approval"&&leases.has(id)&&
        !waiting.has(id)&&approvalPhrase(event.prompt.text)?approvalToken(f):null;
      // /cerebri-plan locks a request read-only; /cerebri itself carries no lock.
      const ownerExecution=!(matched&&command.mode)&&f?.risk?.intent==="plan"&&["ready","completed"].includes(f.phase)&&f.plan&&
        approvalPhrase(unprefixed(event.prompt.text))?approvalToken(f):null;
      // After a restart there is no lease to approve against: keep the plan and ask again.
      const carryOn=!(matched&&command.mode)&&(carryPhrase(event.prompt.text)||
        (!ownerApproval&&f?.phase==="approval"&&approvalPhrase(event.prompt.text)));
      messages.set(event.messageID,{mode:matched?command.mode:null,ownerApproval,ownerExecution,carryOn});
      admitted.set(id,messages);
    });
  }
  async function activatePrompt(event) {
    const id=event.sessionID;
    const s=await session(id).catch(()=>null);
    if(!s||s.parentID||s.agent!=="cerebri")return null;
    return serial(async()=>{
      const messages=admitted.get(id);
      if(!messages?.size)return null;
      // The pinned primary context includes the stored user message ID.
      // Synthetic, assistant, tool and historical messages cannot grant a lease.
      const visible=(event.messages??[]).filter(m=>m.role==="user"&&messages.has(m.id));
      if(!visible.length)return null;
      const latest=visible.at(-1),request=messages.get(latest.id),f=await load(id);
      if(f&&pendingChecks(f).length){
        // Keep receipts matchable; deny new mutations/transitions until settled.
        waiting.set(id,latest.id);return "waiting";
      }
      waiting.delete(id);
      for(const m of visible)messages.delete(m.id);
      if(!messages.size)admitted.delete(id);
      if(request.ownerApproval){
        if(!f||f.phase!=="approval"||!leases.has(id)||approvalToken(f)!==request.ownerApproval)
          return "stale-approval";
        const next=transition(f,{type:"approve",token:request.ownerApproval});
        next.promptID=latest.id;await save(id,next);return "approved";
      }
      // Only a complete, unchanged structured plan is eligible for direct
      // execution. Ordinary owner requests still start a fresh lifecycle.
      if(request.ownerExecution){
        if(!f||approvalToken(f)!==request.ownerExecution||f.risk?.intent!=="plan"||
           !["ready","completed"].includes(f.phase))return "stale-approval";
        if(leases.has(id)&&f.planArtifact&&f.plan?.checks?.length){
          const artifact=await snapshot().catch(()=>null);
          if(artifact===f.planArtifact){
            const next=executeReadOnlyPlan(f,latest.id,artifact);
            await save(id,next);leases.add(id);return "executing-plan";
          }
        }
      }
      if(request.carryOn&&f&&!["completed","cancelled"].includes(f.phase)){
        // A bare "continue" keeps the request; a blocked one is recovered as /cerebri-resume would.
        const next=["blocked","paused"].includes(f.phase)?transition(f,{type:"resume"}):{...f};
        next.promptID=latest.id;await save(id,next);leases.add(id);return "continued";
      }
      // A real new user request gets its own identity and a clean authorization
      // and evidence state. Keep just the prior plan as advisory context.
      const next=createFlow(latest.id,request.ownerExecution?"change":request.mode);
      if(request.ownerExecution)next.forceApproval=true;
      next.promptID=latest.id;
      if(f)next.previousRequest={id:f.id,phase:f.phase,intent:f.intentLock,plan:f.plan};
      await save(id,next);leases.add(id);return "new";
    });
  }
  async function route(input,context) {
    await root(context.sessionID);
    return serial(async()=>describeFlow(await apply(context.sessionID,await owned(context.sessionID),{type:"route",risk:input})));
  }
  async function step(input,context) {
    await root(context.sessionID);
    return serial(async()=>{
      const f=await owned(context.sessionID);
      if(!["discovered","planned","candidate","operated","block"].includes(input.type))throw Error("Unsupported model transition");
      let event={...input};
      // Never accept model-provided artifact identity or approval.
      if(input.type==="planned"&&f.risk?.intent==="plan"){
        // Best effort: planning remains useful even where a tree cannot be sealed.
        event.artifact=await snapshot().catch(()=>null);
      }else if((input.type==="discovered"&&f.risk?.intent==="operate")||(input.type==="operated"&&f.phase==="operate")){
        try{event.artifact=await workingTree();}
        catch(e){return describeFlow(await apply(context.sessionID,f,{type:"block",reason:"Cannot capture working tree: "+String(e).slice(0,1000)}));}
      }else if(input.type==="candidate"||(input.type==="planned"&&f.risk?.intent==="review")){
        try{event.artifact=await snapshot();}
        catch(e){return describeFlow(await apply(context.sessionID,f,{type:"block",reason:"Cannot capture candidate: "+String(e).slice(0,1000)}));}
      }
      return describeFlow(await apply(context.sessionID,f,event));
    });
  }
  // One Git operation at a time per session. The state lock is not held while the owner decides.
  const queues=new Map();
  function operate(input,context) {
    const id=context.sessionID;
    const result=(queues.get(id)??Promise.resolve()).then(()=>performOperation(input,context));
    const settled=result.catch(()=>{}).then(()=>{if(queues.get(id)===settled)queues.delete(id);});
    queues.set(id,settled);return result;
  }
  async function performOperation(input,context) {
    const id=context.sessionID;
    await root(id);
    const current=async()=>{
      const f=await serial(()=>owned(id));
      // A change request makes its own branch and commits while implementing.
      // Publishing stays separate so unverified work is not pushed.
      if(f.phase==="implement"&&localGit.includes(input.action))return f;
      if(f.phase!=="operate")throw Error(["discover","plan","approval"].includes(f.phase)&&f.intentLock!=="operate"?
        "Not yet: in a change request, branch and commit during implement, after the plan. Put them in the plan steps and submit cerebri_step "+(f.phase==="discover"?"discovered":"planned")+".":
        "Git operation "+input.action+" is not available in phase "+f.phase+"."+(["validate","challenge"].includes(f.phase)?" Commit before submitting the candidate; push or open a PR as a new request after completion.":""));
      if(!f.requested.includes(input.action))throw Error("Operation is outside this request: "+input.action);
      return f;
    };
    const started=await current(),workflow=started.id;
    // A declined or failed branch must not let the commit land where the owner did not intend.
    if(input.action==="commit"&&started.phase==="operate"&&started.requested.includes("branch")&&!started.receipts.some(r=>r.action==="branch"&&r.ok))
      throw Error("Create the requested branch before committing, or submit block.");
    const record=(ok,detail,flags={})=>serial(async()=>{
      const f=await load(id);
      if(f?.id===workflow&&f.phase==="operate")await apply(id,f,{type:"operationResult",action:input.action,ok,detail,...flags});
    });
    let operation;
    try{operation=await prepare(ctx.location.directory,input);}
    catch(e){await record(false,e.message,{rejected:true});throw e;}
    try{
      await ctx.permission.assert({sessionID:id,agent:context.agent,action:"cerebri_git",resources:[operation.summary],
        source:{type:"tool",messageID:context.messageID,id:context.id}});
    }catch(e){
      // Rethrown unchanged so the host can end the step.
      // The host wraps a rejection that carries feedback, or a configured deny, in a tool error.
      const declined=/^Permission\.(Declined|Corrected)Error$/.test(e?.error?._tag??e?._tag);
      await record(false,declined?"Owner declined":"Permission request failed: "+(e?._tag??e?.message),{declined});throw e;
    }
    if((await current()).id!==workflow)throw Error("The request changed while awaiting approval");
    let detail;
    try{detail=await operation.execute();}
    catch(e){await record(false,e.message);throw e;}
    await record(true,detail);
    return {action:input.action,result:detail};
  }
  async function status(id) {
    return serial(async()=>{
      const f=await load(id);
      return {...describeFlow(f),lease:leases.has(id)&&!waiting.has(id),
        recovery:waiting.has(id)?"Previous validation receipts are outstanding; wait for them before the new request can start.":f&&!terminal(f.phase)&&!leases.has(id)?"Enter a new request, or use /cerebri-resume to recover the same request.":null};
    });
  }
  // For observers: no session check here, the caller scopes the request.
  async function view(id) {
    return serial(async()=>{
      const f=await load(id);
      return {flow:describeFlow(f),revision:f?.revision??0,leased:leases.has(id)&&!waiting.has(id)};
    });
  }
  async function repositoryStatus(id,options) {
    await root(id);
    try { return await inspect(ctx.location.directory,options); }
    catch { return {available:false, clean:null, status:"", truncated:false,
      note:"Git status unavailable at the session repository root. Continue read-only file investigation; do not bypass shell restrictions."}; }
  }
  async function control(id,action,token) {
    await root(id);
    if(action==="resume"&&token)throw Error("Resume recovers the same request and intent. Enter your revised request normally or use /cerebri-plan or /cerebri instead.");
    // Stop existing work before granting a fresh recovery lease.
    if(action==="resume")await ctx.session.interrupt({sessionID:id,resume:false});
    const f=await serial(async()=>{
      let current=await load(id);if(!current)throw Error("No workflow");
      if(action==="resume"){
        if(!["paused","blocked"].includes(current.phase)){
          if(terminal(current.phase))throw Error("Terminal workflow; start a new one");
          current=transition(current,{type:"pause",reason:"Explicit recovery"});
        }
        pendingCommands.delete(id);admitted.delete(id);waiting.delete(id);
        const next=await apply(id,current,{type:"resume"});leases.add(id);return next;
      }
      if(action==="approve"){
        if(!leases.has(id)||waiting.has(id))throw Error("No active approval lease; recover the request before approving.");
        return apply(id,current,{type:"approve",token});
      }
      if(action==="cancel"){
        const next=await apply(id,current,{type:"cancel"});leases.delete(id);pendingCommands.delete(id);admitted.delete(id);waiting.delete(id);return next;
      }
      throw Error("Unknown owner control");
    });
    if(action==="cancel"){
      await ctx.session.interrupt({sessionID:id,resume:false});await notify(id,phaseMessage(f),false);
    }else await notify(id,phaseMessage(f));
    return describeFlow(f);
  }
  async function permission(event) {
    if(event.effect==="deny")return;
    if(event.agent==="cerebri-implementer"&&["edit","shell"].includes(event.action)){
      event.effect="deny";event.message="Alpha.3 is single-writer: only the managed lead writes.";return;
    }
    if(event.agent!=="cerebri"||!["edit","shell","subagent"].includes(event.action))return;
    let allowed=false;
    try{
      await root(event.sessionID);
      allowed=await serial(async()=>phasePermission(await owned(event.sessionID),event.action,event.resources));
    }catch{}
    if(!allowed){event.effect="deny";event.message=event.action==="shell"?"Shell is restricted by the lifecycle. For Git status or diff use cerebri_status with repository=true (and diff=unstaged or staged); use read/glob/grep for code investigation.":"Lifecycle phase, lease or role does not permit this action.";}
    else if(event.action==="shell")event.effect="ask";
  }
  async function before(event) {
    if(event.agent!=="cerebri"||!["shell","subagent","edit","write","apply_patch"].includes(event.tool))return;
    await root(event.sessionID);
    return serial(async()=>{
      const id=event.sessionID,f=await owned(id),input=event.input??{};
      const action=["edit","write","apply_patch"].includes(event.tool)?"edit":event.tool;
      if(!phasePermission(f,action,action==="subagent"?[input.agent]:[]))
        throw Error("Tool is not permitted in phase "+f.phase+(action==="shell"?" . For Git status or diff use cerebri_status with repository=true; use read/glob/grep for code investigation.":""));
      if(event.tool==="shell"&&f.phase==="validate"){
        const check=f.plan.checks.find(c=>c.command===input.command);
        if(!check||input.background===true||(input.workdir!==undefined&&input.workdir!==ctx.location.directory))
          throw Error("Run only exact foreground planned checks at the Git root in validation");
        const artifact=await snapshot().catch(()=>null);
        const next=await apply(id,f,{type:"checkStarted",callID:event.id,checkID:check.id,command:check.command,artifact});
        if(next.validationIssue)throw Error(next.validationIssue);
      }else if(event.tool==="subagent"&&input.agent==="cerebri-critic"){
        if(input.sessionID)throw Error("Independent review requires a fresh child");
        const artifact=await snapshot().catch(()=>null);
        const next=await apply(id,f,{type:"reviewStarted",callID:event.id,artifact});
        if(next.phase==="blocked")throw Error(next.reason);
      }
    });
  }
  async function after(event) {
    if(event.agent!=="cerebri"||!["shell","subagent"].includes(event.tool))return;
    return serial(async()=>{
      const id=event.sessionID,f=await load(id);
      if(!f||!leases.has(id)||terminal(f.phase)||f.phase==="paused")return;
      if(event.tool==="shell"&&f.phase==="validate"&&pendingChecks(f).some(c=>c.callID===event.id)){
        const result=event.status==="completed"?event.result?.output:null;
        const final=!!result&&!result.shellID&&!result.signal&&!result.killed&&Number.isInteger(result.exitCode)&&typeof result.output==="string";
        const detail=final?null:event.status!=="completed"?"host reported a tool error":
          result?.shellID?"command returned a background receipt; use a sufficient foreground timeout":
          result?.signal||result?.killed?"command was interrupted or killed":
          !result?"host did not provide structured shell output":
          !Number.isInteger(result.exitCode)?"host did not provide a numeric exit code":"host did not provide output text";
        const artifact=await snapshot().catch(()=>null);
        const after=await apply(id,f,{type:"checkFinished",callID:event.id,artifact,final,exitCode:result?.exitCode??null,detail,
          outputDigest:hash(typeof result?.output==="string"?result.output:"")});
        if(event.status==="completed"&&event.result){
          const content=event.result.content??JSON.stringify(event.result.output);
          event.result={...event.result,content:[...(typeof content==="string"?[{type:"text",text:content}]:content),{type:"text",
            text:"[Cerebri] phase: "+after.phase+(after.reason?"; "+after.reason:"")+(after.validationIssue?"; "+after.validationIssue:"")+(pendingChecks(after).length?"; other checks still pending":"")+". "+(NEXT[after.phase]??"")}]};
        // A failed call has no result to carry it; the next request gets a note instead.
        }else unreported.add(id);
      }else if(event.tool==="subagent"&&f.phase==="challenge"&&f.reviewLaunch===event.id&&!f.reviewChild&&event.input?.agent==="cerebri-critic"){
        const childID=event.status==="completed"?event.result?.output?.sessionID:null;
        if(!childID)await apply(id,f,{type:"block",reason:"Critic launch failed or returned no child identity"});
        else await apply(id,f,{type:"reviewChild",callID:event.id,childID});
      }
    });
  }
  async function review(input,context) {
    const child=await session(context.sessionID);
    if(context.agent!=="cerebri-critic"||child.agent!=="cerebri-critic"||!child.parentID)
      throw Error("Only a native critic child can submit review");
    await root(child.parentID);
    return serial(async()=>{
      const f=await owned(child.parentID);
      const result=await apply(child.parentID,f,{type:"reviewResult",childID:child.id,artifact:await snapshot().catch(()=>null),
        verdict:input.verdict,findings:input.findings});
      return describeFlow(result);
    });
  }
  const notes=new Map(),unreported=new Set();
  async function context(event) {
    if(event.agent!=="cerebri")return;
    const activation=await activatePrompt(event);
    const f=await status(event.sessionID);
    const lines=[];
    if(activation==="new")lines.push("A new owner request is active in this conversation. Classify the latest real user request, not the prior intent. Reuse relevant prior discovery and plan from cerebri_status; revise only what the owner changed. Prior plans are advisory, not inherited approval or verification.");
    if(activation==="executing-plan")lines.push("The owner explicitly requested execution of the unchanged, previously completed read-only plan. Its scope and exact checks are now the writable plan. Implement directly within that plan; do not reclassify, generate another plan or ask for approval again.");
    if(activation==="approved")lines.push("The owner explicitly approved the exact pending plan in chat. Continue implementation within that plan; do not reclassify or submit a different plan.");
    if(activation==="continued")lines.push("The owner asked you to carry on with the current request. Do not treat it as a new or smaller task, and do not treat it as plan approval."+(f.phase==="approval"?" Show the plan below again and ask for approval:\n"+presentPlan(f):""));
    if(activation==="stale-approval")lines.push("The owner approval referred to a different plan version. Do not treat it as approval of the current plan; present the current gate.");
    // Keep the note compact. Full plan/evidence is available via cerebri_status.
    const summary={id:f.id??null,phase:f.phase,profile:f.profile??null,intentLock:f.intentLock??null,lease:f.lease,
      scope:f.scope??null,candidate:f.candidate??null,approvalToken:f.approvalToken??null,
      outstandingChecks:f.plan?.checks.filter(c=>!f.checks.some(e=>e.id===c.id)&&!f.pendingChecks?.some(p=>p.id===c.id)).map(c=>c.id)??[],
      pendingChecks:f.pendingChecks?.map(c=>c.id)??[],validationIssue:f.validationIssue??null,
      reason:f.reason??null,verified:f.verified,recovery:f.recovery};
    const state="Managed workflow: "+JSON.stringify(summary)+(NEXT[f.phase]?"\n"+NEXT[f.phase]:"");
    const history=event.messages??=[];
    const head=JSON.stringify(history[0]??null);
    let seen=notes.get(event.sessionID);
    // Compaction or a rewritten history invalidates the pinned positions.
    if(!seen||seen.head!==head||seen.pinned.at(-1)?.index>history.length)seen={head,pinned:[],state:null};
    const failed=unreported.delete(event.sessionID);
    // "waiting" repeats on every request until old checks settle; it is not news.
    if((activation&&activation!=="waiting")||failed||!seen.pinned.length||(history.at(-1)?.role==="user"&&seen.state!==state)){
      seen.pinned.push({index:history.length,message:{role:"user",content:[{type:"text",text:
        "[Cerebri workflow state, written by the plugin and not by the owner. Do not reply to this note.]\n"+[...lines,state].join("\n")}]}});
      seen.state=state;
    }
    notes.set(event.sessionID,seen);
    for(const {index,message} of [...seen.pinned].reverse())history.splice(index,0,structuredClone(message));
    event.system.push({type:"text",text:MANAGED});
    return activation;
  }
  async function idle(event) {
    const id=event.sessionID;
    if(event.background?.length!==0||!leases.has(id))return;
    const s=await session(id).catch(()=>null);
    if(!s||s.parentID||s.agent!=="cerebri")return;
    // A prior primary context already established this real user message is
    // visible. If the last receipt arrived just before idle, wake the new
    // request once rather than leaving it waiting for another manual prompt.
    if(waiting.has(id)){
      const prior=await serial(()=>load(id));
      if(prior&&!pendingChecks(prior).length){
        const activation=await activatePrompt({sessionID:id,messages:[{role:"user",id:waiting.get(id)}]});
        const current=await status(id);
        if(activation==="new"||activation==="executing-plan"||activation==="approved"){
          await notify(id,"The previous checks have settled. Process the admitted owner request. Current workflow: "+JSON.stringify(current));
          return;
        }
      }
    }
    const next=await serial(async()=>{
      const f=await load(id);
      if(!f||!leases.has(id)||terminal(f.phase)||["approval","paused"].includes(f.phase))return null;
      if(waiting.has(id)){
        if(pendingChecks(f).length){waiting.delete(id);admitted.delete(id);return apply(id,f,{type:"block",reason:"Host became idle with unresolved previous validation receipts; recover or start a new request."});}
        return null; // next primary context activates the promoted request; never continue the old plan
      }
      const declined=f.phase==="operate"&&f.receipts?.find(r=>r.declined);
      if(declined)return apply(id,f,{type:"block",reason:"Owner declined "+declined.action+"; ask again if it is still wanted."});
      if(f.phase==="ready"){
        const artifact=f.risk?.intent==="operate"?await workingTree().catch(()=>null):
          f.candidate?await snapshot().catch(()=>null):null;
        return apply(id,f,{type:"finish",artifact,background:0,at:now()});
      }
      if(pendingChecks(f).length){
        return apply(id,f,{type:"block",reason:"Host became idle without final shell receipts for: "+pendingChecks(f).map(c=>c.id).join(", ")});
      }
      if(f.reviewLaunch&&f.phase==="challenge"){
        return apply(id,f,{type:"block",reason:"Background work settled without required critic verdict"});
      }
      if(ctx.options?.autoContinue===false)return null;
      return apply(id,f,{type:"idle",background:0});
    });
    if(next&&!(next.phase==="blocked"&&next.receipts?.some(r=>r.declined))){
      const current=await status(id);
      if(current.id===next.id&&current.phase===next.phase&&current.continuations===next.continuations&&current.lease)
        await notify(id,phaseMessage(next),next.phase!=="completed");
    }
  }
  return {view,startCommand,abandonCommand,onPrompt,route,step,operate,status,repositoryStatus,control,permission,before,after,review,context,idle};
}
