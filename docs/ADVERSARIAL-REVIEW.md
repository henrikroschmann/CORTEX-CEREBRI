# Pre-development challenge

> Historical, written before development. Its lifecycle option was built in alpha.3 and removed in 0.2 ([ADR 0005](adr/0005-engineering-intelligence-not-runtime.md)).

Ten exercises, proposed analysis rather than empirical results. Consultant interview remains open.

## 1. Rival test

| Weak assumption | Failure | Warning signs | Strengthening |
| --- | --- | --- | --- |
| Good skills compose into better behavior | conflicting design/minimality/plan/review rules | duplicate activation, reopened decisions, growing prompts, scope creep | one authority, explicit phase boundaries, pin and test behavior |
| More agents and ceremony improve quality | duplicated work and fragmented context | repeated reads, slow trivial tasks, redundant reports, GPU queue | one engineer, elastic specialists only when isolation/parallelism/judgment helps |
| Strict reviewer guarantees quality | false approval or endless aesthetic refactoring | stale evidence, repeated findings, weakened tests, few actual defects | independent tests, calibrated review, bounded loops, CI/owner gate |

Competitive alternative: one strong agent with Superpowers, excellent repository docs, deterministic checks and independent reviewer. Beat this, not a deliberately weak baseline.

## 2. Roundtable (simulated)

Principal architect favors domain modelling and deep modules before implementation; AI researcher demands controlled trials; SRE favors operational simplicity and native CI. Architect argues overlay may not control the correct phase; researcher requires evidence of the constraint; SRE would remove anything without benefit. Consensus: one authority, independent verification, smallest integration and measurable value. Disagreement: lifecycle ownership. Prefer overlay provisionally; standalone only after a demonstrated constraint.

## 3. Backward planner

Desired finish: sustained voluntary use across real repos and improved quality at reasonable cost. Work backward: reliable install/rollback → validated methodology → minimal working composition → controlled experiments → reproducible baseline and actual pain points. Today collect five real historical failures and independent checks.

## 4. Blind spots

Behavioral dependencies may conflict silently despite syntactically valid skills; test precedence, tool assumptions and update regressions. Architecture is not LOC: measure changeability with withheld realistic follow-up requirements. Context engineering: reviewer needs spec/evidence without author bias; preserve decisions after compaction and record actual skill loads. Task mix matters; small fixes, domain changes, performance and architecture differ. Human review capacity does not scale automatically. Same-family models may share failure modes; different models can confound evaluation and expose data. Worktrees are not a security sandbox.

Most useful question: Which recurring failure of your existing OpenCode/Superpowers workflow would you fix first, and what real example demonstrates it?

## 5. Failure forecast (hypothetical June 2027, ranked judgment)

| Rank | Failure | Preventive action this week |
| --- | --- | --- |
| 1 | Framework building displaced product delivery | gather five real failures; set scope ceiling |
| 2 | Competing instructions caused inconsistency | define responsibility and precedence |
| 3 | Bureaucracy made daily use unattractive | test fast, standard, deep routes |
| 4 | Reviews gave false confidence | independent checks and calibrated rubric |
| 5 | Upstream churn consumed maintenance time | pin components, minimal patches, regression tests |

Track usage outside Cortex; stop if simpler stack suffices.

## 6. Consultant interview

Ask one question per turn; adapt next question and do not invent answers. Areas: primary pain point/example; desired outcome; autonomy; interventions; quality bar; budget/latency; portability; distribution; success metric; willingness to remove capabilities. First question above; all answers pending. They may change ADR, profiles and thresholds.

## 7. Three levels

Child: LEGO robot chooses right expert and checks model, not more pieces. Beginner: coding assistant picks design, implementation and verification based on risk. Expert: versioned behavioral capabilities composed into risk-adaptive lifecycle, separating probabilistic reasoning from trusted checks and evidence contracts. Analogy: compiler passes chosen for value and semantics, but LLM reasoning is not deterministic.

## 8. Scorecard (subjective, not measured)

| Priority (weight %) | A manual stack | B overlay | C standalone |
| --- | --- | --- | --- |
| Correctness potential (25) | 7 | 8 | 8 |
| Maintainability (20) | 7 | 8 | 8 |
| Usability (20) | 8 | 8 | 6 |
| Lifecycle ownership (15) | 4 | 8 | 9 |
| Reproducibility (10) | 5 | 7 | 8 |
| Low maintenance burden (10) | 9 | 8 | 4 |
| Weighted result | 6.75 | 7.90 | 7.35 |

A wins if manual composition suffices; B if native mechanisms enable coherent automatic behavior; C if tested lifecycle limitations justify cost. Weights provisional; scores are beliefs, not evidence.

## 9. Sharp edit

Understand, design, build, prove, challenge, ship. One primary agent; delegate by need. Use existing tools. Protect requirements and evidence. Compare against Superpowers; remove ineffective components. See VISION.md. This trims speculative scope, not an exact 30% word reduction.

## 10. 80/20 pilot

Suggested 30-day cadence (not commitment): days 1–7 gather cases, snapshot, define hidden tests, repeat baselines, inspect upstream, decide problem. Days 8–14 isolated config, precedence, incremental design and simplicity, implementation preservation, empirical checks and reviewer. Days 15–21 test routing/features/bugs/refactors/performance, inject failures, remove duplication. Days 22–28 matched trials, blind assessment, follow-up changeability, cost, install/rollback and compaction. Days 29–30 report and owner go/no-go. Track correctness, changeability, defects, human time, cost per success and sustained usage; avoid vanity LOC, cherry-picking and self-grading.

## Decision rule

Every added component must state observed problem, why existing mechanisms fail, simplest alternative, testable improvement hypothesis and removal criterion. Use rival/roundtable/premortem for consequential ADRs, not every typo. No technical architecture approval from simulations alone.
