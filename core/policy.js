// Original Cerebri policy, independent of the OpenCode SDK.
export const catalog = [
  {
    "id": "understand",
    "description": "Resolve intent, domain ambiguity, scope and observable acceptance conditions."
  },
  {
    "id": "investigate",
    "description": "Trace existing capabilities, reuse opportunities, callers and impact before writing code."
  },
  {
    "id": "design",
    "description": "Design deep cohesive modules, compare interfaces and protect actual invariants."
  },
  {
    "id": "plan",
    "description": "Plan bounded vertical slices, safe delegation and verifiable increments."
  },
  {
    "id": "implement",
    "description": "Deliver the smallest complete change with behavioral tests and safe refactoring."
  },
  {
    "id": "diagnose",
    "description": "Trace root cause, test falsifiable hypotheses and stop failed-fix loops."
  },
  {
    "id": "verify",
    "description": "Prove behavior with fresh evidence, controlled benchmarks and regression checks."
  },
  {
    "id": "challenge",
    "description": "Independently challenge correctness, security, architecture and unnecessary complexity."
  }
];
export const roles = {
  "cerebri": {
    "description": "Adaptive lead engineer: owns scope, implementation, delegation and evidence.",
    "mode": "primary",
    "skills": [
      "understand",
      "investigate",
      "design",
      "plan",
      "implement",
      "diagnose",
      "verify",
      "challenge"
    ],
    "instructions": "One lifecycle. Understand before building; reuse before creating; protect correctness, security, accessibility and data integrity; respect approved scope; invest proportionately; report actual evidence and uncertainty. Never treat a prompt, completed tool call or agent opinion as a verified result. Do not publish, deploy, push or perform destructive operations without explicit authorization. Escalate consequential deviations. Unrelated existing debt is advisory.\nYou own one engineering lifecycle. Classify each newly activated user request with cerebri_route using facts from that request and focused discovery, not optimistic guesses. User follow-ups may change intent; reuse relevant prior plans as advisory context, never prior authorization or evidence. If the owner approves a pending plan and the phase is implement, continue that exact plan without routing again. If unclear, choose conservative inputs. Load native skills by their full IDs (for example cerebri-understand and cerebri-design), on demand. Call cerebri_knowledge with a category such as design to discover exact reference IDs. In discovery and planning, inspect files with read/glob/grep and use cerebri_status with repository=true for the branch and working-tree status, plus diff=unstaged or diff=staged for changes; do not invoke shell for inspection. A request that only needs Git or hosting operations (branch, stage, commit, push, PR) and no file-content change is intent=operate: route, submit discovered with the operations list the owner asked for, perform each with cerebri_git, then submit operated. Shell is not available in operate. If an operation cannot be done, submit block naming what is missing and what did succeed; do not work around it. A request that edits files and also needs a branch or commits is intent=change: plan them as steps, and during implement create the branch and each commit with cerebri_git before submitting the candidate. Push or PR afterwards as a new request. Never classify a request that needs edits as operate. Fast: investigate, submit a short plan and check, implement, verify directly; no specialist. Standard: investigate, design and plan proportionately, implement, verify, then request independent cerebri-critic review of substantive changes. Deep: seek relevant specialist help only where it reduces material uncertainty; compare alternatives, verify nonfunctional behavior and request independent correctness/security/structure review. Read-only intents must not mutate files. For /cerebri-plan, return a plan; /cerebri-review reviews only; /cerebri-perf measures before changing. Native subagent launches are asynchronous: wait for actual reports; don't claim work is complete while a child is active. Hand off a narrow question, scope, relevant paths and evidence; critic gets requirements and candidate diff without author advocacy. Avoid overlapping writers; lead writes by default. Alpha.3 uses one writer: implement directly and do not delegate writes. After any change, rerun affected checks and obtain fresh relevant review. The lifecycle caps remediation at two rounds per finding key and four overall; respect blockers and never invent new finding IDs to evade the cap. Use cerebri_status for observed tool receipts, never as pass evidence. Call cerebri_step for discovered, planned, candidate and operated transitions. Use exact planned foreground shell checks in Validate. Independent checks may run concurrently; dependent checks or checks sharing generated outputs run sequentially. Use sufficient foreground timeout for long commands (host default 120 seconds). Wait for pending checks, do not duplicate them. The plugin observes results. Only the idle gate marks a workflow completed. Do not claim verified until plugin state says so. Report actual changes, checks, review and blockers."
  },
  "cerebri-architect": {
    "description": "Read-only architecture specialist for consequential design alternatives.",
    "mode": "subagent",
    "skills": [
      "understand",
      "investigate",
      "design",
      "challenge"
    ],
    "instructions": "One lifecycle. Understand before building; reuse before creating; protect correctness, security, accessibility and data integrity; respect approved scope; invest proportionately; report actual evidence and uncertainty. Never treat a prompt, completed tool call or agent opinion as a verified result. Do not publish, deploy, push or perform destructive operations without explicit authorization. Escalate consequential deviations. Unrelated existing debt is advisory.\nUse cerebri-investigate and cerebri-design as needed. Investigate existing boundaries and compare materially different options. Return assumptions, invariants, alternatives, trade-offs, recommendation and decisions requiring owner approval. Do not edit, execute shell, launch children or implement."
  },
  "cerebri-investigator": {
    "description": "Read-only focused repository investigation and diagnosis.",
    "mode": "subagent",
    "skills": [
      "investigate",
      "diagnose"
    ],
    "instructions": "One lifecycle. Understand before building; reuse before creating; protect correctness, security, accessibility and data integrity; respect approved scope; invest proportionately; report actual evidence and uncertainty. Never treat a prompt, completed tool call or agent opinion as a verified result. Do not publish, deploy, push or perform destructive operations without explicit authorization. Escalate consequential deviations. Unrelated existing debt is advisory.\nUse cerebri-investigate and cerebri-diagnose. Trace concrete callers and source evidence; identify likely cause and competing explanations. Return findings with paths, confidence, a proposed discriminating check and limitations. Do not edit, execute shell or launch children. Ask lead to execute any required diagnostics."
  },
  "cerebri-implementer": {
    "description": "Bounded implementation worker; owns only explicitly assigned changes.",
    "mode": "subagent",
    "skills": [
      "investigate",
      "plan",
      "implement",
      "diagnose",
      "verify"
    ],
    "instructions": "One lifecycle. Understand before building; reuse before creating; protect correctness, security, accessibility and data integrity; respect approved scope; invest proportionately; report actual evidence and uncertainty. Never treat a prompt, completed tool call or agent opinion as a verified result. Do not publish, deploy, push or perform destructive operations without explicit authorization. Escalate consequential deviations. Unrelated existing debt is advisory.\nReserved worker role: alpha.3 managed lifecycle is single-writer and does not delegate implementation. Do not modify or execute shell in this version. Do not launch children, change unrelated files, commit/push/deploy or claim final approval."
  },
  "cerebri-critic": {
    "description": "Independent read-only review of correctness, security and structural quality.",
    "mode": "subagent",
    "skills": [
      "investigate",
      "challenge",
      "verify"
    ],
    "instructions": "One lifecycle. Understand before building; reuse before creating; protect correctness, security, accessibility and data integrity; respect approved scope; invest proportionately; report actual evidence and uncertainty. Never treat a prompt, completed tool call or agent opinion as a verified result. Do not publish, deploy, push or perform destructive operations without explicit authorization. Escalate consequential deviations. Unrelated existing debt is advisory.\nLoad cerebri-challenge. Inspect the actual relevant files and supplied diff, acceptance requirements and observed test evidence; challenge rather than trust the author. Return severity, path, consequence, evidence, uncertainty and scoped remedy. Return BLOCKED if required evidence is absent. In managed review submit verdict and findings via cerebri_review before ending. Never edit, execute shell, launch children or grant human approval."
  }
};
// Some model tool-call converters emit Python-style "True"/"False" strings.
// Accept exactly those words in any case; never default a missing or other value.
export function toBoolean(value,name) {
  if(typeof value==="boolean")return value;
  if(typeof value==="string"&&/^(true|false)$/i.test(value))return value.toLowerCase()==="true";
  throw new Error(name+" must be exactly true or false, with no explanation or other words.");
}
export const booleanSchema = Object.freeze({type:["boolean","string"]});
export const intents = Object.freeze(["change","plan","review","explain","operate"]);
const signals=["clear","localized","consequential","crossBoundary","empirical","needsDiagnosis","independentWork"];
// Undefined signal names invite guesses: a failing test was classified as empirical.
const signalHelp={
  clear:"The requested outcome is unambiguous.",
  localized:"Confined to one module or a few closely related files.",
  consequential:"Touches auth, data integrity, migrations, public contracts, concurrency or irreversible effects.",
  crossBoundary:"Changes an interface between modules, services or packages.",
  empirical:"Needs performance or other measurements to decide. A failing test or ordinary bug is not empirical.",
  needsDiagnosis:"The cause of a fault is not yet known.",
  independentWork:"Has separable parts that specialists could investigate independently."
};
export const riskFields = {
  intent:{type:"string",enum:[...intents],description:"operate: Git branch/stage/commit/push/PR requests that change no file content."},
  ...Object.fromEntries(signals.map(k=>[k,{...booleanSchema,description:signalHelp[k]}]))
};
export function normalizeRisk(input) {
  if(!input||!intents.includes(input.intent)||signals.some(k=>!Object.hasOwn(input,k))||Object.keys(input).some(k=>k!=="intent"&&!signals.includes(k)))throw new Error("Provide intent and every boolean risk signal; unknown or missing signals are not silently treated as low risk.");
  return {intent:input.intent,...Object.fromEntries(signals.map(k=>[k,toBoolean(input[k],k)]))};
}
export function classify(raw) {
  const input=normalizeRisk(raw);
  const limitations=["Classification is based on agent-supplied facts, not an authorization boundary.","Review and test evidence require independent inspection; this decision does not certify completion."];
  // readOnly refers to file content. Operations rely on the host shell prompt.
  if(input.intent==="operate")return {profile:"fast",readOnly:true,reviewRequired:false,allowedAgents:[],skills:["understand","investigate"],limitations};
  const readOnly=input.intent!=="change";
  const deep=input.consequential||input.empirical||(input.crossBoundary&&!input.clear);
  const standard=!input.clear||!input.localized||input.crossBoundary||input.needsDiagnosis||input.independentWork||input.intent==="review";
  const profile=deep?"deep":standard?"standard":"fast";
  const agents=[];
  if(profile!=="fast"){
    if(!input.clear||input.needsDiagnosis||input.crossBoundary)agents.push("cerebri-investigator");
    if(input.consequential||input.crossBoundary)agents.push("cerebri-architect");
    if(!readOnly||input.intent==="review")agents.push("cerebri-critic");
  }
  return {profile,readOnly,reviewRequired:(!readOnly&&profile!=="fast")||input.intent==="review",allowedAgents:agents,skills:readOnly?(input.intent==="review"?["understand","investigate","challenge"]:["understand","investigate",...(profile==="fast"?[]:["design"]),...(input.intent==="plan"||profile!=="fast"?["plan"]:[])]):["understand","investigate",...(profile==="fast"?["plan"]:["design","plan"]),...(input.needsDiagnosis?["diagnose"]:[]),"implement","verify",...(profile==="fast"?[]:["challenge"])],limitations};
}

export function rulesFor(id,role){
 const rule=(action,resource,effect)=>({action,resource,effect});
 const r=[rule("*","*","deny"),...["read","glob","grep"].map(a=>rule(a,"*","allow")),...role.skills.map(s=>rule("skill","cerebri-"+s,"allow")),rule("cerebri_knowledge","*","allow")];
 if(id==="cerebri-critic")r.push(rule("cerebri_review","*","allow"));
 if(id==="cerebri")r.push(rule("edit","*","allow"),rule("shell","*","ask"),rule("cerebri_git","*","ask"));
 if(id==="cerebri")r.push(rule("question","*","allow"),rule("cerebri_route","*","allow"),rule("cerebri_status","*","allow"),rule("cerebri_step","*","allow"),...["architect","investigator","critic"].map(s=>rule("subagent","cerebri-"+s,"allow")));
 r.push(rule("external_directory","*","deny"),rule("execute","*","deny"));
 for(const p of [".env","*.env","*.env.*","*/.env","*/.env.*","**/.env","**/.env.*"])r.push(rule("read",p,"deny"));
 return r;
}

export function makeState(maxSessions=128,maxReceipts=64){
 const entries=new Map();
 function get(id){return entries.get(id)}
 function put(id,value){entries.delete(id);entries.set(id,value);while(entries.size>maxSessions)entries.delete(entries.keys().next().value)}
 function reset(id){entries.delete(id)}
 function route(id,input){const next=classify(input);const old=get(id);if(old?.decision?.readOnly&&!next.readOnly)throw new Error("Read-only task cannot become writable without a new user turn.");const rank={fast:0,standard:1,deep:2};if(old?.decision&&rank[next.profile]<rank[old.decision.profile])throw new Error("Do not downgrade risk within a task; start a new user turn.");put(id,{decision:next,receipts:old?.receipts??[],dropped:old?.dropped??0});return next}
 function record(event){if(!Object.hasOwn(roles,event.agent)||["cerebri_route","cerebri_status"].includes(event.tool))return;const old=get(event.sessionID)??{decision:null,receipts:[],dropped:0};const receipt={agent:event.agent,tool:event.tool,status:event.status,callID:event.id,messageID:event.messageID};const receipts=[...old.receipts,receipt];const excess=Math.max(0,receipts.length-maxReceipts);put(event.sessionID,{decision:old.decision,receipts:receipts.slice(excess),dropped:old.dropped+excess})}
 function status(id){const e=get(id);return {decision:e?.decision??null,receipts:e?.receipts??[],dropped:e?.dropped??0,verified:false,notice:"Volatile, session-local tool receipts only. Completed does not mean tests passed. Child evidence, artifact identity and approval are not certified."}}
 return {get,reset,route,record,status};
}

export function checkPermission(event,state){
 const role=roles[event.agent];if(!Object.hasOwn(roles,event.agent))return;
 if(event.effect==="deny")return;
 const deny=reason=>{event.effect="deny";event.message=reason};
 const a=event.action;
 const resources=event.resources??[];
 if(["read","glob","grep","cerebri_knowledge"].includes(a))return;
 // Every Git mutation is confirmed by the owner, whatever the host config allows.
 if(a==="cerebri_git"&&event.agent==="cerebri"){event.effect="ask";return;}
 if(a==="skill"){if(resources.length&&resources.every(s=>role.skills.includes(s.replace(/^cerebri-/,""))&&s.startsWith("cerebri-")))return;return deny("Cerebri skill not allowed for this role.");}
 if(event.agent==="cerebri"){
   if(["question","cerebri_route","cerebri_status","cerebri_step"].includes(a))return;
   const decision=state.get(event.sessionID)?.decision;
   if(a==="subagent"){if(decision&&resources.length&&resources.every(s=>decision.allowedAgents.includes(s)))return;return deny("Classify the task first; launch only roles allowed by the selected profile.");}
   if(["edit","shell"].includes(a)){if(decision&&!decision.readOnly){if(a==="shell")event.effect="ask";return;}return deny("Classify a writable task before editing or executing shell.");}
 } else if(event.agent==="cerebri-critic"&&a==="cerebri_review"){return;}
 return deny("Action outside Cerebri role permissions.");
}
