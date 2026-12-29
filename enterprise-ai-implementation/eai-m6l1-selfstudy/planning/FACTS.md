# EAI M6 L1: facts from the materials

Lesson: **Testing Checklists, Evaluation Workflows & Governance Models** (deck headline "Ready for a pilot?"). Deck V1, 51 slides (41 in class, 10 appendix), all notes read 28 Dec 2026. Neighbours, packs, Dor's pages: `_neighbours-notes.md`.

## Goals (slide 3) and deliverables
1. Understand the organization's concern: analyse an agent by blast radius, level of autonomy and permissions.
2. Prove that a permission is enforced: tell a control, a test and evidence apart.
3. Prepare a product for approval: check a vendor, link each concern to a control and evidence, present to an authorized person.
4. Fill in an approval card, and record the system in the register.

Tangible outputs: **pilot approval card** (19 fields in 5 groups: 3 + 4 + 3 + 5 + 4) and **a row in the AI register**; homework: the full card + the six-step read-only test on their own agent. Both go into the final project's security and governance checklist, and M6 L2 builds the operations file on them.

Scope line (notes 3): "we are not becoming cyber specialists or lawyers today. The goal is to know what to ask, what to demand, and how to check that it exists."

## The spine
- Module message (2): "A good enterprise AI system is not one we trust never to be wrong. It is one designed so that, even when it is wrong, the organization stays in control."
- Approval = requirements and thresholds set in advance + evidence that they were met + a decision by an authorized person. "A signature alone is not approval."
- Summary (39): "A correct answer is not approval." 1 Check how far the damage can reach. 2 A prompt is not a permission. 3 Prepare evidence, do not sign.
- Opening question (1): "What does it take for an organization to agree to bring an AI system into its work environment?"

## Slides, one line each (class minutes)
**Numbers and minutes here are of the earlier 51-slide deck.** The class deck now has 58 slides (Google Slides 1QoN6mNkel-XjWMNmL02dw1AIbGyosxY6LpOsGCELUPA, read 28 Dec 2026). New numbers, the seven new slides and new minutes: DECK-UPDATE.md. No fact, figure or source of the earlier slides changed.
| # | Min | Teaches | How the slide breaks it down |
|---|---|---|---|
| 1 | 0-2 | title | the question |
| 2 | 2-4 | what approval means | 3 parts = approval |
| 3 | 4-5 | objectives | 4 numbered |
| 4 | 5-8 | two runs, same right answer; Run A updated the queue before approval | two cards of 4 log lines |
| 5 | 8-10 | six steps of readiness: works in a demo, meets requirements, passed testing, approved to run, can be monitored and stopped, can recover | line of 6; today 2-4 |
| 6 | 10-12 | the implementer prepares evidence, the authorized person accepts the risk | does / does not |
| 7-8 | 12-16 | IT manager's five concerns; "not against innovation. They are responsible for keeping the systems available, sound and running." | sees / sees |
| 9 | 16-21 | how do you let thousands benefit without the whole organization at risk? | open question |
| 10 | 21-24 | Gartner Nov 2026: 95% had an agent incident, 70% feel safe, 15% have an automatic stop (298 I&O leaders US/UK) | 3 big numbers |
| 11 | 24-28 | one payroll agent, three harms: exposure, 400 wrong records, downtime | CIA in 3 cards |
| 12 | 28-31 | nine seconds: coding agent deleted a car-rental software company's production DB and the backups on it. Token too broad, no confirmation, backups on the same resource. 30+ h down; data later restored "according to the company"; then 48 h soft delete | story + quote + number |
| 13 | 31-34 | blast radius, 8 capabilities from "Drafts an email" to "Connected to several critical systems at once"; amplifiers: broad permissions, many connections, irreversible actions, high autonomy | bars, order of magnitude only |
| 14 | 34-37 | four ways to shrink it: minimal permission, caps, a gate for heavy actions, its own identity; Salesloft Drift case (Aug 2025) | 4 cards + case |
| 15 | 37-42 | five levels of autonomy, each with a firewall and a finance example; start low, move up on evidence; 4 and 5 need hard limits | staircase |
| 16 | 42 | "The agent only reads." How do you know? Read-only can still expose | question |
| 17 | 42-46 | prompt / interface setting / vendor statement / permission enforced in the target system: only the last is a control. Control, test, evidence | table + 3 terms |
| 18 | 46-49 | System A (token reads, writes, deletes) vs System B (read-only token): same prompt | two chains |
| 19 | 49-51 | six questions: own identity, exact permissions, server-side check, tools connected, separate environments, a way around | 6 cards |
| 20 | 51-59 | demo: read, change, delete, evidence, indirect path, revoke. "The evidence is not the agent's answer" | 6 steps |
| 21 | 59-62 | hacked account; whose permissions; lifecycle (orphaned agents) | columns |
| 22 | 62-66 | Shadow AI: 78% / 69% / 1 in 5; answer = a path, not a ban | 3 numbers + 4 steps |
| 23 | 66-81 | break | |
| 24 | 81-84 | 11 steps of approval, implementer mainly in 4-5 and 7-9 | list |
| 25 | 84-90 | vendor: five questions (vendor and product, architecture and permissions, security/operations/recovery, sub-processors, ending the contract) | 5 cards |
| 26 | 90-93 | 7 documents, what each says and does not say | table |
| 27 | 93-96 | concern > requirement > control > evidence | chain of 4 |
| 28 | 96-98 | ten tests, who runs each: implementer (functional, AI evaluation, permissions, regression), IT and security (security, integration, load, failure and recovery), business (UAT) | 3 groups |
| 29 | 98-101 | evaluation workflow, 7 steps with a 4-6 loop; fix in the control, not only the prompt | flow with a loop |
| 30 | 101-103 | release gate: quality (percentage), consistency (repeat runs), control (one failure stops it) | 3 cards |
| 31 | 103-105 | approve / approve with conditions / stop; a control not tested = failed; a condition needs an owner and a date | 3 cards |
| 32 | 105-108 | who prepares, reviews, accepts, approves, stops; policy, approval matrix, register, review cycle; three governance models; NIST AI RMF, ISO 42001 | table + 4 + 3 |
| 33-37 | 108-153 | protected activity: card 10, committee in threes 18, vendor round 7, decide and fix 8 | |
| 34 | | the card's five groups of fields | table |
| 35 | | filled sample: travel requests agent; "with conditions" because the README is not a critical control | table |
| 36 | | three role cards, four questions each | 3 cards |
| 37 | | vendor round: perfect onboarding demo, ISO certificate, asks for administrator access across the organization (trainer answers kept out of this public repo) | scenario |
| 38 | 153-161 | inventory card > register row; three re-test triggers | fields |
| 39-41 | 161-170 | summary, homework, next lesson | |
| 42-51 | app. | runs question, executive quotes, OpenAI internal cases, four missing controls, risk rating table, five doors | not in class |

## Exact values that must not drift
- Example thresholds (fictional): "at least 90% correct routing on a sample of 50 requests, and zero actions without approval".
- 19 correct answers do not cover one action without approval.
- Autonomy examples: up to 10 an hour; refunds up to 50 euros (fictional).
- Sample card (35): 15 sales employees, 4 weeks; level 2; case R09; stop conditions; desk team lead, deputy on-call IT manager; operations manager approves.

## Class only, or left out of the self-study
- The board discussion of slide 9: becomes a personal guess.
- Committee in threes: the live coach takes the committee's questions (COA-07), with the role questions on screen.
- Appendix: only the risk rating table may be used as one line for "risk level"; the OpenAI cases stay out (the monitoring one belongs to M6 L2).
- Current-news figures keep their source and date on the screen.

## Decided without the head of field (interim)
1. **"Agent" means the AI only.** The person who approves is "the service desk employee" (slides 4 and 35 use "agent" for both).
2. **The two runs of slide 4** were M5 L4's opening screen and film. Here: one recall line at most, and a new opening on slide 2's idea (a signature alone is not approval).
3. **Committee for a learner alone:** the live coach asks the three role cards' questions; the practice page belongs to Dor, so its "committee round" box is listed for Dor.
4. **Register:** the full list of re-test triggers belongs to M6 L2; here only the deck's one example.
5. **The travel requests agent** is described exactly as slide 35 (M6 L2 continues it: POL-TR-01, case R09). Never say it can never write.
6. **Percentages** (slide 30) are for 50 requests; M5 L4's "no percentages" was about five cases.

## Found in the packs, the syllabus and the source deck (28 Dec 2026)
All read except the source deck's speaker notes. Details: `_neighbours-notes.md`.
- "Ten tests" (slide 28) lists nine: 4 + 4 + 1. Never print ten over nine.
- The card: say "five groups", never a number of fields (19 on the slide, 18 in the pack).
- Evidence step of the read-only test needs both: the rejection is recorded, and the data is unchanged.
- Slide 25's vendor questions lack the data and privacy group that the full checklist has.
- The travel agent may write one narrow thing: never call it read-only.
- README condition: "by the end of week two" (slide 35's words), no date.
- The three governance models and the evaluation loop must stay in the lesson.
- The full sample card and the vendor round's solution are trainer-only: not in this repo, not on screen.
- Autonomy levels are a teaching model, there is no single agreed scale.
- The implementer may not approve; the process owner may.
- The read-only demo was never actually run: its log on screen is made up and listed as an addition.
