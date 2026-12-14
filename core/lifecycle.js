import { classify, normalizeRisk, intents } from "./policy.js";
import { operationKinds } from "./operations.js";

export const terminal = phase => ["completed","blocked","cancelled"].includes(phase);
const clone = value => JSON.parse(JSON.stringify(value));
const requirePhase = (f,...phases) => {if(!phases.includes(f.phase))throw Error("Transition not allowed in "+f.phase);};
const text = (value,label,max=2000) => {
  if(typeof value!=="string"||!value.trim()||value.length>max)throw Error("Invalid "+label);
  return value.trim();
};
const list = (value,label) => {
  if(!Array.isArray(value)||!value.length||value.length>20)throw Error("Invalid "+label);
  return value.map(x=>text(x,label));
};
const id = value => {
  if(typeof value!=="string"||! /^[A-Za-z0-9._-]{1,80}$/.test(value))throw Error("Invalid identifier");
  return value;
};
const digest = value => {
  if(typeof value!=="string"||! /^sha256:[a-f0-9]{64}$/.test(value))throw Error("Missing candidate digest");
  return value;
};
const material = finding => ["blocker","major"].includes(finding.severity);

export function createFlow(workflowID,intentLock=null) {
  id(workflowID);
  if(intentLock!==null&&!intents.includes(intentLock))throw Error("Invalid intent");
  return {version:1,id:workflowID,intentLock,promptID:null,previousRequest:null,phase:"discover",risk:null,decision:null,floor:null,
    discovery:null,baseline:null,operation:null,requested:[],receipts:[],plan:null,planVersion:0,planArtifact:null,forceApproval:false,approval:null,candidate:null,evidence:[],
    review:null,reviewChild:null,reviewLaunch:null,pendingChecks:[],validationIssue:null,remediation:[],attempts:0,
    continuations:0,idlePhase:null,idleCount:0,reason:null,lastFailure:null,verified:false,verifiedAt:null};
}
function invalidate(f) {
  f.candidate=null;f.planArtifact=null;f.evidence=[];f.review=null;f.reviewChild=null;f.reviewLaunch=null;
  f.pendingChecks=[];f.validationIssue=null;f.verified=false;f.verifiedAt=null;
}
function block(f,reason) {
  f.phase="blocked";f.reason=reason;f.pendingChecks=[];f.verified=false;return f;
}
function remediate(f,keys,reason) {
  const unique=[...new Set(keys)];
  f.lastFailure={candidate:f.candidate,evidence:f.evidence,review:f.review,reason};
  if(f.decision.readOnly||f.attempts>=4||unique.some(k=>f.remediation.filter(x=>x===k).length>=2))
    return block(f,"Remediation stopped: "+reason);
  f.attempts++;f.remediation.push(...unique);invalidate(f);f.phase="implement";f.reason=reason;
  return f;
}
function parsePlan(input,readOnly) {
  if(!Array.isArray(input.checks)||input.checks.length>16||(!readOnly&&!input.checks.length))
    throw Error("Writable plans require 1–16 explicit shell checks");
  const checks=input.checks.map(x=>({id:id(x.id),command:text(x.command,"command",1000)}));
  if(new Set(checks.map(x=>x.id)).size!==checks.length||new Set(checks.map(x=>x.command)).size!==checks.length)
    throw Error("Check IDs and commands must be unique");
  return {scope:text(input.scope,"scope"),steps:list(input.steps,"steps"),acceptance:list(input.acceptance,"acceptance"),checks};
}
export const approvalToken=f=>f.id+":"+f.planVersion;
const needsApproval=f=>f.forceApproval||f.risk.consequential||!f.risk.clear||f.risk.crossBoundary;
export const pendingChecks = f => f.pendingChecks ?? (f.pendingCheck ? [f.pendingCheck] : []);
export function allChecksPassed(f) {
  return !pendingChecks(f).length&&!f.validationIssue&&!!f.candidate&&!!f.plan?.checks.length&&f.plan.checks.every(c=>f.evidence.some(e=>
    e.id===c.id&&e.command===c.command&&e.artifact===f.candidate&&e.exitCode===0&&e.final===true));
}

export function transition(previous,event) {
  const f=clone(previous);
  f.pendingChecks=pendingChecks(f);delete f.pendingCheck;f.validationIssue??=null;
  switch(event.type) {
    case "route": {
      requirePhase(f,"discover");
      const risk=normalizeRisk(event.risk),d=classify(risk);
      if(f.intentLock&&risk.intent!==f.intentLock)throw Error("Command intent is locked: this request is "+f.intentLock+". Route with intent "+f.intentLock+
        (f.intentLock==="plan"?", finish the plan, then tell the owner to send 'execute plan' as a normal message (no slash command) to implement it.":", or tell the owner to send a normal message to start a different kind of request."));
      if(f.floor){
        const rank={fast:0,standard:1,deep:2};
        if(rank[d.profile]<rank[f.floor.profile]||(f.floor.readOnly&&!d.readOnly)||
           (f.floor.approvalRequired&&!(f.forceApproval||risk.consequential||!risk.clear||risk.crossBoundary)))
          throw Error("Cannot lower risk or approval requirement within this workflow");
      }
      f.risk=risk;f.decision=d;
      f.floor={profile:d.profile,readOnly:d.readOnly,approvalRequired:risk.intent!=="operate"&&!!needsApproval(f)};
      f.intentLock??=risk.intent;return f;
    }
    case "discovered":
      requirePhase(f,"discover");if(!f.decision)throw Error("Classify before discovery exit");
      // A Git-only request has no code-reuse decision to record.
      f.discovery={summary:text(event.summary,"discovery"),
        reuse:text(f.risk.intent==="operate"?event.reuse??"not applicable":event.reuse,"reuse decision")};
      if(f.risk.intent==="operate"){
        if(!Array.isArray(event.operations)||!event.operations.length)
          throw Error('A Git-only request needs operations in discovered, for example operations:["branch"]. Allowed: '+operationKinds.join(", ")+".");
        const requested=[...new Set(list(event.operations,"operations"))];
        if(requested.some(x=>!operationKinds.includes(x)))throw Error("Unknown operation; use "+operationKinds.join(", "));
        f.requested=requested;f.receipts=[];f.baseline=digest(event.artifact);f.phase="operate";return f;
      }
      f.phase="plan";return f;
    case "operationResult":
      requirePhase(f,"operate");
      if(!f.requested.includes(event.action))throw Error("Operation is outside this request: "+event.action);
      // A call rejected before anything ran does not undo an earlier success.
      if(event.rejected===true&&f.receipts.some(r=>r.action===event.action&&r.ok))return f;
      // Latest outcome per action, in the order they happened.
      f.receipts=f.receipts.filter(r=>r.action!==event.action).concat({action:event.action,ok:event.ok===true,
        declined:event.declined===true,detail:String(event.detail).slice(0,500)});
      return f;
    case "operated":
      requirePhase(f,"operate");
      // Completion rests on observed results, not on the model's report.
      const missing=f.requested.filter(a=>!f.receipts.some(r=>r.action===a&&r.ok));
      if(missing.length)throw Error("No successful result for: "+missing.join(", ")+". Run it with cerebri_git, or submit block.");
      const at=action=>f.receipts.findIndex(r=>r.action===action);
      if(f.requested.includes("push")&&f.requested.includes("commit")&&at("push")<at("commit"))
        throw Error("The latest commit is not pushed. Push again, or submit block.");
      f.operation=text(event.summary,"operation summary");
      if(event.artifact!==f.baseline)return block(f,"Working-tree content changed during operations; files written inside the repository count. Inspect git status.");
      f.phase="ready";return f;
    case "planned":
      requirePhase(f,"plan");f.plan=parsePlan(event,f.decision.readOnly);f.planVersion++;
      f.approval=null;invalidate(f);
      if(f.risk.intent==="review"){f.candidate=digest(event.artifact);f.phase="challenge";return f;}
      if(f.decision.readOnly){if(f.risk.intent==="plan"&&event.artifact)f.planArtifact=digest(event.artifact);f.phase="ready";return f;}
      f.phase=needsApproval(f)?"approval":"implement";return f;
    case "approve":
      requirePhase(f,"approval");
      if(event.token!==approvalToken(f))throw Error("Approval token does not match the current plan");
      f.approval={planVersion:f.planVersion,token:event.token};f.phase="implement";return f;
    case "candidate":
      requirePhase(f,"implement");if(!f.plan)throw Error("Missing plan");
      if(needsApproval(f)&&f.approval?.planVersion!==f.planVersion)throw Error("Owner approval missing");
      invalidate(f);f.candidate=digest(event.artifact);f.phase="validate";return f;
    case "checkStarted": {
      requirePhase(f,"validate");
      if(f.validationIssue)throw Error("Validation cannot admit more checks: "+f.validationIssue);
      if(!f.plan.checks.some(c=>c.id===event.checkID&&c.command===event.command))throw Error("Command not in plan");
      const callID=id(event.callID);
      if(f.pendingChecks.some(c=>c.callID===callID||c.id===event.checkID))
        throw Error("This planned check is already running; wait for its result.");
      if(f.evidence.some(e=>e.id===event.checkID))
        throw Error("This planned check already has a result for the current candidate.");
      if(event.artifact!==f.candidate){
        f.validationIssue="Candidate changed before verification: "+event.checkID;
        return f.pendingChecks.length?f:block(f,f.validationIssue);
      }
      f.pendingChecks.push({callID,id:event.checkID,command:event.command,artifact:event.artifact});
      return f;
    }
    case "checkFinished": {
      requirePhase(f,"validate");
      const pending=f.pendingChecks.find(c=>c.callID===event.callID);
      if(!pending)throw Error("Unmatched check result");
      f.pendingChecks=f.pendingChecks.filter(c=>c.callID!==event.callID);
      if(event.artifact!==pending.artifact||event.artifact!==f.candidate)
        f.validationIssue="Candidate changed during verification: "+pending.id+"; replan before continuing";
      else if(event.final!==true||!Number.isInteger(event.exitCode))
        f.validationIssue??="No final foreground shell result for "+pending.id+
          (event.detail?": "+text(event.detail,"result detail",500):"");
      else {
        const result={id:pending.id,command:pending.command,callID:pending.callID,artifact:pending.artifact,
          exitCode:event.exitCode,final:true,outputDigest:digest(event.outputDigest)};
        f.evidence=f.evidence.filter(x=>x.id!==pending.id).concat(result);
      }
      // Review and remediation must wait for every admitted check to settle.
      if(f.pendingChecks.length)return f;
      if(f.validationIssue)return block(f,f.validationIssue);
      const failures=f.evidence.filter(e=>e.exitCode!==0);
      if(failures.length)return remediate(f,failures.map(e=>"check:"+e.id),"Checks failed: "+failures.map(e=>e.id).join(", "));
      if(allChecksPassed(f))f.phase=f.decision.reviewRequired?"challenge":"ready";
      return f;
    }
    case "reviewStarted":
      requirePhase(f,"challenge");
      if(f.reviewLaunch||f.reviewChild)throw Error("Review already launched for this candidate");
      if(event.artifact!==f.candidate)return block(f,"Candidate changed before review");
      f.reviewLaunch=id(event.callID);return f;
    case "reviewChild":
      requirePhase(f,"challenge");
      if(!f.reviewLaunch||f.reviewLaunch!==event.callID||f.reviewChild)throw Error("Unmatched reviewer launch");
      f.reviewChild=id(event.childID);return f;
    case "reviewResult": {
      requirePhase(f,"challenge");
      if(!f.reviewChild||event.childID!==f.reviewChild)throw Error("Review must come from registered critic child");
      if(event.artifact!==f.candidate)return block(f,"Candidate changed during review");
      if(!["APPROVED","CHANGES_REQUIRED","BLOCKED"].includes(event.verdict)||!Array.isArray(event.findings)||event.findings.length>20)
        throw Error("Invalid review verdict");
      const findings=event.findings.map(x=>{
        if(!["blocker","major","advisory","preference"].includes(x.severity))throw Error("Invalid severity");
        return {id:id(x.id),severity:x.severity,evidence:text(x.evidence,"finding evidence")};
      });
      if(new Set(findings.map(x=>x.id)).size!==findings.length)throw Error("Duplicate finding IDs");
      const blockers=findings.filter(material);
      if(event.verdict==="APPROVED"&&blockers.length)throw Error("Approval contradicts material findings");
      if(event.verdict==="CHANGES_REQUIRED"&&!blockers.length)throw Error("Changes required needs a material finding");
      f.review={childID:event.childID,artifact:event.artifact,verdict:event.verdict,findings};
      if(event.verdict==="BLOCKED")return block(f,"Independent review blocked");
      if(event.verdict==="CHANGES_REQUIRED"&&!f.decision.readOnly)
        return remediate(f,blockers.map(x=>"review:"+x.id),"Critic: "+blockers.map(x=>x.id+" "+x.evidence).join("; ").slice(0,2000));
      f.phase="ready";return f;
    }
    case "finish":
      requirePhase(f,"ready");if(event.background!==0)throw Error("Background work remains");
      if(f.candidate&&event.artifact!==f.candidate)return block(f,"Candidate changed before delivery");
      if(f.risk.intent==="operate"&&event.artifact!==f.baseline)return block(f,"Working-tree content changed during operations; files written inside the repository count. Inspect git status.");
      if(!f.decision.readOnly&&(!allChecksPassed(f)||
          (f.decision.reviewRequired&&(f.review?.verdict!=="APPROVED"||f.review.artifact!==f.candidate))))
        throw Error("Required verification or review missing");
      if(f.risk.intent==="review"&&f.review?.artifact!==f.candidate)throw Error("Review missing");
      f.phase="completed";f.verified=!f.decision.readOnly;f.verifiedAt=event.at??null;f.reason=null;return f;
    case "pause":
      if(terminal(f.phase)||f.phase==="paused")return f;
      f.phase="paused";f.reason=event.reason??"Paused";invalidate(f);f.approval=null;return f;
    case "resume":
      requirePhase(f,"paused","blocked");invalidate(f);f.approval=null;f.plan=null;f.discovery=null;f.risk=null;f.decision=null;
      f.baseline=null;f.operation=null;f.requested=[];f.receipts=[];f.phase="discover";f.reason=null;f.idlePhase=null;f.idleCount=0;return f;
    case "cancel":
      if(f.phase==="completed")throw Error("Completed workflow cannot be cancelled");
      invalidate(f);f.phase="cancelled";f.reason="Owner cancelled";return f;
    case "block":
      if(terminal(f.phase))return f;return block(f,text(event.reason,"block reason"));
    case "idle":
      if(terminal(f.phase)||["approval","paused","ready"].includes(f.phase)||event.background!==0)return f;
      if(f.idlePhase===f.phase)f.idleCount++;else{f.idlePhase=f.phase;f.idleCount=1;}
      if(f.continuations>=8||f.idleCount>2)return block(f,"Automatic continuation budget exhausted");
      f.continuations++;return f;
    default: throw Error("Unknown lifecycle event");
  }
}

// Host-only handoff. Never called by a model tool. A read-only plan may be
// executed only after explicit user consent, against the same captured tree.
export function executeReadOnlyPlan(previous,workflowID,artifact) {
  requirePhase(previous,"ready","completed");
  if(previous.risk?.intent!=="plan"||!previous.decision?.readOnly||
      !previous.plan?.checks?.length||!previous.discovery||
      !previous.planArtifact||previous.planArtifact!==artifact||previous.id===workflowID)
    throw Error("Read-only plan cannot be executed unchanged");
  digest(artifact);
  let next=createFlow(workflowID,"change");
  next.promptID=workflowID;
  next.previousRequest={id:previous.id,phase:previous.phase,intent:"plan",plan:previous.plan};
  next=transition(next,{type:"route",risk:{...previous.risk,intent:"change"}});
  next=transition(next,{type:"discovered",...previous.discovery});
  next=transition(next,{type:"planned",...previous.plan});
  if(next.phase==="approval")next=transition(next,{type:"approve",token:approvalToken(next)});
  return next;
}
export function phasePermission(f,action,resources=[]) {
  if(!f||terminal(f.phase)||["paused","approval","ready"].includes(f.phase))return false;
  if(action==="edit")return f.phase==="implement"&&!f.decision?.readOnly;
  if(action==="shell")return ["implement","validate"].includes(f.phase)&&!f.decision?.readOnly;
  if(action==="subagent")return !!f.decision&&resources.length>0&&resources.every(role=>
    f.decision.allowedAgents.includes(role)&&(
      (["cerebri-architect","cerebri-investigator"].includes(role)&&["discover","plan"].includes(f.phase))||
      (role==="cerebri-critic"&&f.phase==="challenge"&&!f.reviewChild)
    ));
  return true;
}
export function describeFlow(f) {
  if(!f)return {phase:"not-started",verified:false};
  return {id:f.id,phase:f.phase,intentLock:f.intentLock,previousRequest:f.previousRequest??null,profile:f.decision?.profile??null,routing:f.decision,scope:f.plan?.scope??null,
    plan:f.plan,operation:f.operation??null,requested:f.requested??[],receipts:f.receipts??[],planArtifact:f.planArtifact??null,approvalToken:f.phase==="approval"?approvalToken(f):null,
    candidate:f.candidate,checks:f.evidence,pendingChecks:pendingChecks(f),validationIssue:f.validationIssue??null,review:f.review,lastFailure:f.lastFailure,attempts:f.attempts,
    continuations:f.continuations,reason:f.reason,verified:f.verified,verifiedAt:f.verifiedAt,
    limitation:"Verified means planned foreground shell exits and applicable critic gate observed on a matching tracked/nonignored snapshot at completion; not independent test coverage, security or human release approval."};
}
