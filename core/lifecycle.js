import { classify } from "./policy.js";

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
  if(![null,"change","plan","review","explain"].includes(intentLock))throw Error("Invalid intent");
  return {version:1,id:workflowID,intentLock,phase:"discover",risk:null,decision:null,floor:null,
    discovery:null,plan:null,planVersion:0,approval:null,candidate:null,evidence:[],
    review:null,reviewChild:null,reviewLaunch:null,pendingCheck:null,remediation:[],attempts:0,
    continuations:0,idlePhase:null,idleCount:0,reason:null,lastFailure:null,verified:false,verifiedAt:null};
}
function invalidate(f) {
  f.candidate=null;f.evidence=[];f.review=null;f.reviewChild=null;f.reviewLaunch=null;
  f.pendingCheck=null;f.verified=false;f.verifiedAt=null;
}
function block(f,reason) {
  f.phase="blocked";f.reason=reason;f.pendingCheck=null;f.verified=false;return f;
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
const needsApproval=f=>f.risk.consequential||!f.risk.clear||f.risk.crossBoundary;
export function allChecksPassed(f) {
  return !!f.candidate&&!!f.plan?.checks.length&&f.plan.checks.every(c=>f.evidence.some(e=>
    e.id===c.id&&e.command===c.command&&e.artifact===f.candidate&&e.exitCode===0&&e.final===true));
}

export function transition(previous,event) {
  const f=clone(previous);
  switch(event.type) {
    case "route": {
      requirePhase(f,"discover");
      const d=classify(event.risk);
      if(f.intentLock&&event.risk.intent!==f.intentLock)throw Error("Command intent is locked");
      if(f.floor){
        const rank={fast:0,standard:1,deep:2};
        if(rank[d.profile]<rank[f.floor.profile]||(f.floor.readOnly&&!d.readOnly)||
           (f.floor.approvalRequired&&!(event.risk.consequential||!event.risk.clear||event.risk.crossBoundary)))
          throw Error("Cannot lower risk or approval requirement within this workflow");
      }
      f.risk=clone(event.risk);f.decision=d;
      f.floor={profile:d.profile,readOnly:d.readOnly,approvalRequired:!!needsApproval(f)};
      f.intentLock??=event.risk.intent;return f;
    }
    case "discovered":
      requirePhase(f,"discover");if(!f.decision)throw Error("Classify before discovery exit");
      f.discovery={summary:text(event.summary,"discovery"),reuse:text(event.reuse,"reuse decision")};
      f.phase="plan";return f;
    case "planned":
      requirePhase(f,"plan");f.plan=parsePlan(event,f.decision.readOnly);f.planVersion++;
      f.approval=null;invalidate(f);
      if(f.risk.intent==="review"){f.candidate=digest(event.artifact);f.phase="challenge";return f;}
      if(f.decision.readOnly){f.phase="ready";return f;}
      f.phase=needsApproval(f)?"approval":"implement";return f;
    case "approve":
      requirePhase(f,"approval");
      if(event.token!==approvalToken(f))throw Error("Approval token does not match the current plan");
      f.approval={planVersion:f.planVersion,token:event.token};f.phase="implement";return f;
    case "candidate":
      requirePhase(f,"implement");if(!f.plan)throw Error("Missing plan");
      if(needsApproval(f)&&f.approval?.planVersion!==f.planVersion)throw Error("Owner approval missing");
      invalidate(f);f.candidate=digest(event.artifact);f.phase="validate";return f;
    case "checkStarted":
      requirePhase(f,"validate");if(f.pendingCheck)throw Error("Validation command already pending");
      if(event.artifact!==f.candidate)return block(f,"Candidate changed before verification");
      if(!f.plan.checks.some(c=>c.id===event.checkID&&c.command===event.command))throw Error("Command not in plan");
      f.pendingCheck={callID:id(event.callID),id:event.checkID,command:event.command,artifact:event.artifact};
      return f;
    case "checkFinished": {
      requirePhase(f,"validate");const pending=f.pendingCheck;
      if(!pending||pending.callID!==event.callID)throw Error("Unmatched check result");
      f.pendingCheck=null;
      if(event.artifact!==pending.artifact||event.artifact!==f.candidate)
        return block(f,"Candidate changed during verification; replan before continuing");
      if(event.final!==true||!Number.isInteger(event.exitCode))return block(f,"No final foreground shell result");
      const result={id:pending.id,command:pending.command,callID:pending.callID,artifact:pending.artifact,
        exitCode:event.exitCode,final:true,outputDigest:digest(event.outputDigest)};
      f.evidence=f.evidence.filter(x=>x.id!==pending.id).concat(result);
      if(result.exitCode!==0)return remediate(f,["check:"+result.id],"Check failed: "+result.id);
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
      f.phase="discover";f.reason=null;f.idlePhase=null;f.idleCount=0;return f;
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
  return {id:f.id,phase:f.phase,profile:f.decision?.profile??null,routing:f.decision,scope:f.plan?.scope??null,
    plan:f.plan,approvalToken:f.phase==="approval"?approvalToken(f):null,
    candidate:f.candidate,checks:f.evidence,review:f.review,lastFailure:f.lastFailure,attempts:f.attempts,
    continuations:f.continuations,reason:f.reason,verified:f.verified,verifiedAt:f.verifiedAt,
    limitation:"Verified means planned foreground shell exits and applicable critic gate observed on a matching tracked/nonignored snapshot at completion; not independent test coverage, security or human release approval."};
}
