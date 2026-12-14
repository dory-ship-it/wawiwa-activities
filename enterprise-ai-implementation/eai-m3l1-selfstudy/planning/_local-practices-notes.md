# EAI M3 L1: local practices, read 10 Dec 2026 (read only)

Sources read: `wawiwa-activities/enterprise-ai-implementation/` folders `eai-m3l1-class`, `eai-m3l1-home`
(index.html + grounding/activity.json, grounding_pack.md, coach_prompts.md), `eai-m3l1-archive-game`
(README.md) and its Godot source `wawiwa-games/godot-warehouse/main.gd`, `eai-m3l2-class`, `eai-m3l2-home`,
`eai-m4l1-class`, `eai-m4l1-home`, `m2l6-pitch-aibp`, `m2l6-homework-capstone`; the mapping sheet
`Self- Study/EAI/EAI_self_study_mapping_M1-M7.xlsx`; the M1 L4 self-study kit and the M2 L3 / L5 self-study
planning files for the cast.

Both M3 L1 practices are "coached_tasks" pages: free-text answers, a "Check with AI Coach" button per task
(live proxy coach grounded on the pack, with an offline rubric fallback), "Build my personal path",
"Save as PDF", "Download blank PDF". There are NO multiple-choice items and NO answer keys; correctness is
defined by the rubric checks and the offline coach messages, quoted below. Source authority for both:
SME content booklet by **Guy Rafael Yona** (file `מודול_3A_-_שיעור_1_-_Zero_Trust_ואבטחת_מידע_ארגונית (1).docx`)
and the deck **EAI-M03-L01 Slide Deck V2** (class) / **V4** (home). Program name on the pages:
"Enterprise AI Implementation Specialist", "Module 3 — AI Security", "L1 — Zero Trust AI Security
Principles and Data Handling". Note: the M3 L2 pages call this lesson **3A.1** (and M3 L2 = 3A.2).

---

## 1. eai-m3l1-class (class practice) — full detail

- Title (h1): **"Class practice — now it's your turn, on your case"**
- Lead: "Module 3 · AI Security · Lesson 1 · Stage A 30 min, Stage B 20 min" (activity.json: 50 minutes).
- Warning box: "Make sure you have access to your Canvas and your Module 2 findings. Warning: the practice is
  at the description level only — no real files are uploaded to any AI tool."
- Source deck slides: 37-39 (practice), Tool 1 on 11-16, Tool 3 on 30-31.
- The case: the learner's **own personal case** ("Work on your personal case, following these steps:"),
  built from the Module 1 Canvas + Module 1 L5 architecture + Module 2 findings. No company or character.

### Stage A — individual work (30 min)

**01 Data-source inventory**
- Instruction: "Take out the Module 1 Canvas + Module 2 findings. List every source the solution touches."
- Placeholder: "One source per line. Description only, no real file names."
- Rubric checks: "names more than one source"; "sources trace to the Module 1 architecture rather than being
  invented"; "includes at least one non-document source (user input, process data, or model output)".
- Common miss: "Lists only uploaded documents and forgets the user's typed question and the model's answer (slide 7)."
- Offline coach: fewer than 2 lines → "Only one source so far. Walk every arrow of your Module 1 architecture
  and add the rest. Where to review this: the architecture-revisited slide, slide 8." / no non-document source →
  "Your inventory is documents only. The user's typed question and the model's own answer are data too, and
  the answer gets logged. Add them and classify them. Where to review this: slide 7, the five data types." /
  pass → "Several sources, and you have gone beyond documents. Next, give each one a level and a one-sentence
  reason in task 02."

**02 Classification & rationale**
- Instruction: "For each source: a level + one sentence of reasoning. Identify the data owner — not just the
  process owner."
- Aid line: "The four levels: public, internal, confidential, restricted."
- Placeholder: "Source — level — why — data owner (role, not a person's name)"
- Rubric checks: "uses the four level names: public, internal, confidential, restricted"; "gives a reason per
  source, not just a label"; "names a data owner"; "distinguishes the data owner from the process owner".
- Common miss: "Everything is labelled Internal, or the person interviewed in Module 2 is written in as the data owner."
- Offline coach: no level names → "No level names yet. Use the four from the summary table: public, internal,
  confidential, restricted. Where to review this: slide 16, the slide to photograph." / only Internal →
  "Everything is Internal, which is the most common mistake in this practice. Check each source for a hidden
  Confidential element: a routine employee question can contain medical information. Where to review this:
  slides 13 and 14." / no owner → "You have levels but no data owner. Name who is formally accountable for each
  source, and remember that is not always the person you interviewed in Module 2. Where to review this:
  slide 24." / no reason → "The labels are there but the reasoning is not. One sentence per source saying why
  that level, otherwise the classification cannot be defended. Where to review this: slide 16." / pass →
  "Levels, reasons and an owner. Carry this straight into Part A of the readiness document, one line per source."

**03 Stakeholders**
- Instruction: "Mark which stakeholders you must consult, and the concrete question for each."
- Placeholder: "Role — the one question you would ask them"
- Rubric checks: "names roles rather than real people"; "includes InfoSec/CISO or DPO where confidential or
  personal data is involved"; "carries a concrete question per stakeholder".
- Common miss: "One generic 'ask IT' with no question, or no escalation point named at all."
- Offline coach: no "?" → "...Each stakeholder needs one concrete question, for example asking the data owner
  who approves documents before they enter RAG. Where to review this: slides 23 to 29." / confidential or
  personal in 02 but no InfoSec/DPO → "...Confidential and above needs the data owner plus InfoSec or the DPO,
  and the exposure level is not yours to accept. Where to review this: slide 26." / pass → "Roles with real
  questions attached. Keep them as role titles rather than names when this goes into the homework."

**04 Controls**
- Instruction: "Fill at least five checklist items; note what is already in place vs. still open."
- Ten checkboxes (Practical Tool 3, slide 30), verbatim:
  1. Data classification completed for every source
  2. Data owner identified for every source
  3. User roles identified
  4. Allowed / forbidden data clearly defined
  5. External tool/vendor use has been checked
  6. Human approval points defined
  7. Logging and access recording planned
  8. Model output handling defined
  9. Escalation path to InfoSec/DPO exists
  10. No real identifying data used in testing
- Placeholder: "Item — in place / still open — who owns it"
- Rubric checks: "at least five of the ten items addressed"; "separates what is already in place from what is
  still open"; "does not claim an item is done without saying who does it".
- Common miss: "All ten marked done, which means the checklist was not really applied."
- Offline coach: all 10 ticked → "All ten ticked usually means the checklist was not really applied. Which of
  these has a named owner and a date? Mark the rest as still open, because the open ones are what you carry
  into Part A. Where to review this: slide 30." / fewer than 5 → "You are at N of the five items..." / nothing
  open → "You have items but nothing marked as still open. Naming an open question is a control; hiding it is a
  risk. The homework needs at least three. Where to review this: slides 30 and 41." / pass → "Five or more
  items, with the open ones named. That is the core of Part A."

### Stage B — pairs (20 min)

**05 Swap cases with a partner**
- Instruction: "Challenge each other's classifications. Find one hidden Confidential item. List the
  stakeholders still to consult."
- Field label: "What changed after the swap"; placeholder: "What your partner challenged, the hidden
  Confidential item you found, and who is still to consult"
- Rubric: "reports something the partner changed or challenged"; "names the hidden Confidential item found, or
  says honestly that none was found". Common miss: "Confirms the partner agreed with everything, which usually
  means the challenge did not happen."
- Offline coach (agree/no change) → "If your partner agreed with everything, the challenge probably did not
  happen. Ask them to pick your least defensible level and argue the opposite. The task also asks for one
  hidden Confidential item. Where to review this: slide 39."
- (Mapping sheet: in self-study "Pair practice becomes individual work".)

### Personal path (outcome_logic, review targets)
- t2 < 2 distinct levels → "Re-open the summary table on slide 16 and re-sort your inventory. If every source
  really is one level, write the sentence that proves it for the two you are least sure about." (C1)
- no data owner / owner = process owner → "Separate the two roles for at least one source before the homework.
  Ask who is formally accountable for the source, then ask who approves its use." (C2)
- t1 no user input/process data/model output → "Add the model's own answer to the inventory and classify it.
  It is data, and it is logged." (C5)
- t3 no InfoSec/CISO/DPO while confidential/personal in t2 → "Add the escalation point. Confidential and above
  needs the data owner plus InfoSec or the DPO, and you must not decide the exposure level alone." (C3)
- t4 < 5 items → "Fill the remaining items to five before you leave the room..." (C4)
- all pass → "You have what Part A needs. Write the one-sentence rationale for every source, then list your
  three open questions. Those are the entry condition to the build modules." (C4)
- Lesson map: C1 four-level classification, Tool 1 (slides 11-16; summary table slide 16); C2 business process
  owner vs data owner (slide 24); C3 eleven-role stakeholder map, Tool 2 (slides 23-29); C4 minimum controls,
  Tool 3 (slide 30) and what must not be uploaded (slide 31); C5 every arrow in your architecture is a security
  question (slide 8), incl. the model's own output (slide 7); C6 M1 L5 architecture and data-flow map;
  C7 M2 stakeholder interviews and process mapping.
- Optional further reading (both pages): NIST **Zero Trust Architecture, SP 800-207**; NSA/CISA/FBI **AI Data
  Security: Best Practices for Securing Data Used to Train and Operate AI Systems** (May 2025; "an AI system's
  output carries the level of its input"); ICO **Guidance on AI and data protection**; OWASP Gen AI Security
  Project **Top 10 for LLM and Gen AI applications** ("sensitive information disclosure").

### Grounding pack content (the lesson facts the coach uses, same in both practices)
- **Anchor sentence (slide 5):** "In enterprise AI, we never assume data is safe to use just because it is
  reachable. Reachable is a technical fact. Permitted is an organizational decision." (Deck notes file: also on
  slides 1 and 43.)
- **Practical Tool 1 — the four levels (slides 11-16; slide 16 = summary table, "the slide to photograph"):**

| Level | Definition | Public AI tool? | Approval needed | Controls |
|---|---|---|---|---|
| Public | Authorized for external release | Yes, usually | Usually not | Minimal |
| Internal | Internal use only | Depends, check first | Process owner / IT | Org-limited access |
| Confidential | Leak would cause harm | No, not without approval | Data owner + InfoSec / DPO | Access control + logging |
| Restricted | Critical damage if exposed | No, never | Senior + InfoSec | Strict control + audit |

- Level-slide warnings: a doc that looks like "internal policy only" may be Internal rather than Public if it
  was never formally published (slide 12); **most of the HR case sits at Internal (slide 13)**; Confidential is
  tied to the Module 2 examples: the CRM process, finance approvals, specific employee data (slide 14); at
  Restricted the implementer should not hold the data at all without close oversight (slide 15).
- **Five data-source types (slide 7):** user input, internal documents, process data, customer/employee data,
  the model's own output. Typed questions can contain identifiers; the model's answer is data and gets logged.
- **Every arrow is a security question (slide 8):** what is in the request, who authorized the retrieved source,
  where is the answer logged, who reviews the escalation and where does that record live. ("A full inventory
  walks all four arrows.")
- **Data owner vs process owner (slide 24):** process owner cares about time, service quality, efficiency; data
  owner is formally accountable for a source and approves its use; not always the same person; talking to the
  process manager in Module 2 was not approval; "The HR manager owns the process but not necessarily the data record."
- **Practical Tool 2 — eleven-role stakeholder map (slides 23-29):** deciding roles: data owner (may this source
  be used at all); Information Security / CISO (slide 26: central escalation point, asks what happens if this
  leaks, must approve a new AI tool for Internal data and above, expects a vendor security attestation, a
  data-flow description and an access-logging plan); Privacy / DPO (lawful basis). Process owner holds the
  business need; IT / system owners the integration risk; Legal, Procurement, Risk "enter by case"; HR, Customer
  Service, Finance, senior management are situational. (The packs never list the eleven as one numbered list;
  the names above add up to 12 labels, so check the deck slides 23-29 for the exact eleven.)
- **Practical Tool 3 — ten minimum controls (slide 30):** the ten listed in task 04.
- **Never upload without explicit approval (slide 31):** personal identifiers; employee data of any kind;
  customer data; confidential contracts; financial records; legal documents; medical information of any kind;
  passwords, API keys, tokens; source code and system internals; anything the learner cannot classify with
  confidence. ("If you are not sure it is allowed, it does not go up.")
- **Three mistakes (slide 39):** 1 Everything is internal (a routine employee question can contain medical
  information); 2 Process owner = data owner; 3 Forgetting the model output. Home adds 4 Deleting the open
  questions (Trainer Guide): "An open question that is named and owned is a control; an open question that is
  hidden is a risk."
- **Scope guard:** not legal advice (slide 21); coach never interprets law, names vendors/products/prices, or
  says an exposure level is acceptable; description level only (slide 37).
- Regulation named in the mapping sheet's topic list (not in the practice packs): GDPR, EU AI Act, NIST AI RMF;
  "Zero Trust (NIST SP 800-207) and six principles" (the six are not in the practice packs; see deck/FACTS.md).

---

## 2. eai-m3l1-home (home practice) — full detail

- Title (h1): **"Information Security & Privacy Readiness Document: Part A"**
- Lead: "Module 3 · AI Security · Lesson 1 · Home practice, on your own"
- Goal line: "Goal: one document that centralizes everything you need to know before moving to the build phase."
- Lead 2: "Part A is the first half of the Module 3A control gate. The build modules do not start without it."
- Warning: "Work on a fictional case, or on your own case at an abstract description level only. No real
  employee name, ID number, financial figure or contract excerpt. Describe data types generally, for example
  "leave-policy document" rather than its contents, and do not upload real files to any AI tool as part of the
  assignment."
- Source deck slides 40-41 (brief + submission checklist), the gate on slide 42.
- Six sections (slide 40), each a free-text field + coach:

**01 Case reminder** — "3–4 sentences: problem, users, architecture, Build vs Buy." Placeholder: "The problem,
the users, the architecture from Module 1, and whether you decided Build or Buy." Rubric: covers all four; stays
at reminder length; no real names, figures or documents. Common miss: Build vs Buy left out, or the case
retold at length. Coach: "The Build vs Buy decision is missing. Whoever reads this document needs to know
whether the data is going into something you build or something you buy, because the approvals differ."

**02 Full data-source inventory** — "Every source the solution touches, a deep mapping." Aid: "Not just 5–8 as
in the class practice: here a full and as-deep-as-possible mapping is required." Rubric: clearly fuller than
class list; every arrow of the M1 architecture walked; at least one non-document source; each line described
generally. Offline coach threshold: fewer than **8** lines → "You have N sources. Part A asks for more than the
5-8 of the class practice: walk all four arrows of your Module 1 architecture... slide 8."

**03 Full classification table** — "Level + data owner + public-tool decision per source." Aid: "The
public-tool decision, per source: permitted in a public AI tool as-is / requires approval (and from whom) /
entirely forbidden at this stage." Placeholder: "Source — level — why — data owner (role, not a person's name)
— public-tool decision". Rubric adds the public-tool decision per source. Common miss: "Everything is labelled
Internal, the process owner is written in as the data owner, or a source 'requires approval' with nobody named
to give it." Coach (missing decision): "...An approval with nobody named is not a decision. Where to review
this: slides 16 and 31."

**04 Stakeholder consultation map** — "Who approves what, and the concrete question for each." Placeholder:
"Role — the one question you would ask them, or "not relevant to my case"". Rubric: full eleven-role list
considered, "not relevant to my case" recorded where true; roles not people; InfoSec/CISO or DPO wherever
confidential/personal data; one concrete question per relevant stakeholder. Common miss: "Only the people
already interviewed in Module 2 appear, and no escalation point is named."

**05 Minimum-controls checklist** — instruction: "These are the controls that have to be in place before
anything gets built. You are not ticking them off now: at this stage there is no system to check them against.
Read them, then write which ones your case already answers, which are still open, and who would own each."
Shows the same ten items as a read-only list. Rubric: at least five of ten in prose; separates answered vs
open; owner by role for at least one open item. Common miss: "Claims everything is covered, or lists the items
back without saying which are open and who would own them."

**06 Open questions** — "At least three, to resolve before building." Aid: "For each, who is expected to answer
it: security, privacy, legal, IT or other." Placeholder: "The question — who should answer it". Rubric: ≥3;
each a real unresolved decision; each names who answers. Coach (pass): "Do not delete any of them before
submitting; they are the honest part of the document."

**CHECKLIST — "Before you submit"** (slide 41, the acceptance standard), six checkboxes verbatim:
1. Every data source from the Module 1 architecture appears in the inventory
2. Each source has a classification level with a written explanation
3. Every relevant stakeholder from the full list was checked (even if "not relevant to my case")
4. At least 3 open questions are documented
5. The document contains NO real identifying data of employees, customers, vendors or contracts
6. The data owner is named for each source (not only the process owner)

- **The gate (slide 42):** "All of Module 3A is a control gate before moving into the build modules. Part A is
  the first half of it; Part B is built in Lesson 3A.2 on prompt security. Vibe Coding and Agents start only
  after the gate is passed. The document is therefore an entry condition, not a write-up."
- Final personal-path line when all pass: "Mark your document against the submission checklist on slide 41
  line by line, against what is written rather than what you intended. Then save it: this is the first half of
  the gate, and Part B follows in Lesson 3A.2." (C7)
- Lesson map adds: C6 the anchor (slide 5); C7 brief + submission checklist (slides 40-41) and gate (slide 42);
  C8 M1 L5 architecture; C9 M2 interviews; C10 M1 implementation canvas (problem, users, Build vs Buy).

---

## 3. eai-m3l1-archive-game — "The Archive"

- README: "Keyboard game for EAI Module 3 Lesson 1 (data classification): the Wawiwa robot pushes 8 documents
  onto the PUBLIC / INTERNAL / CONFIDENTIAL / RESTRICTED pads (the four levels and definitions of Practical
  Tool 1, slide 16)." Godot 4.7 web export; fixed 16:9 stage; ~21.8 MB gzip; touch = floating joystick +
  fullscreen button; keyboard WASD/arrows. No coach, chat or PDF in the game. Source:
  `wawiwa-games/godot-warehouse/main.gd`.
- **Four pads (exact labels and hints):** PUBLIC — "Authorized for external release" (teal #5AB3AA);
  INTERNAL — "Internal use only" (#3d7fb8); CONFIDENTIAL — "Leak would cause harm" (gold #F4B41A);
  RESTRICTED — "Critical damage if exposed" (red #EE3124).
- **Eight documents and correct pad, with the feedback line shown on a correct drop:**

| Document | Correct level | Feedback |
|---|---|---|
| Press release | PUBLIC | "Authorized for external release." |
| Job ad | PUBLIC | "It is published on purpose." |
| Team wiki | INTERNAL | "For internal use only." |
| Org chart | INTERNAL | "Internal, even if it looks harmless: it was never published." |
| Pricing deck | CONFIDENTIAL | "A leak would cause harm. Needs the data owner's approval." |
| Salaries | CONFIDENTIAL | "Specific employee data: a leak would cause harm." |
| Customer IDs | RESTRICTED | "Critical damage if exposed. Never goes into a public AI tool." |
| API keys | RESTRICTED | "Passwords and keys never go into an AI system." |

- Correct toast: "<Document> → <LEVEL>"; wrong toast: "Not <LEVEL>" + "Ask: who is allowed to see "<Document>"?"
- Wall title: "TAG IT BEFORE THE AI READS IT". Intro card: kicker "MODULE 3 · DATA HANDLING", title "The Archive";
  "WHAT YOU LEARN: Before data goes into an AI system, every source gets one of four levels: public, internal,
  confidential or restricted." "YOUR GOAL: Push all 8 documents onto the pad with the right level. You have 90
  seconds." (TIME_LIMIT 90 s). HUD "Tag every document ⏱ m:ss". Outro: "ALL DONE" / "TIME'S UP", "All 8
  documents tagged" or "N of 8 tagged", "STILL ON THE FLOOR" list, "WHY IT MATTERS: With every source tagged, the
  AI can only show each person what they are allowed to see."
- Repo rule (wawiwa-games CLAUDE.md): use the lesson's exact terms; M1 sensitivity tags said "regulated", M3
  says "restricted".
- Note for the build: the game's Salaries = Confidential and Customer IDs = Restricted. The class pack ties
  "specific employee data" to Confidential (slide 14). Keep the self-study consistent with these.

---

## 4. M3 L2 (Prompt Safety, Injection Awareness and Guardrails) — summary

**Class** ("Class practice — now it's your turn, on your case"; Stage A 30 / B 15 / C 30 min). Opens: "Take out
your Canvas from Module 1 and your opportunity-discovery output from Module 2. **If you worked on 3A.1, take out
the data classification and the stakeholder map from there as well.**" Task 01: three misuse / Prompt Injection
scenarios for the learner's own system (≥1 direct, ≥1 indirect). Tasks 02-04: a six-column table per scenario
(Scenario description | Risk type | OWASP category | Guardrail required | Escalation rule | Stakeholder to
review). Stage B pair review (missed scenario? guardrail really stops it? right stakeholder? direct vs indirect
confused?). Stage C plenary. Expected output: the table, "the direct basis for the home practice".
Teaches: hallucination ≠ injection; direct vs indirect (four indirect channels: policy documents, emails/service
requests, CRM free-text notes, uploaded files); OWASP Top 10 for LLM Applications 2025 (LLM01 Prompt Injection,
LLM02 Sensitive Information Disclosure, LLM06 Excessive Agency in depth; other seven awareness); seven guardrail
types (input validation, instruction hierarchy, output filtering, retrieval boundaries, tool permission limits,
human approval, logging and review); capability ladder; **seven of the eleven 3A.1 stakeholders** (Security /
CISO, IT / system owner, Data owner, Privacy / DPO, Legal / Compliance, Business process owner, Procurement /
Vendors).

**Home** ("Risk and controls document before building: Part B"): case reminder; three injection scenarios with
full classification; guardrails table; human approval points; escalation map; questions for stakeholders; final
readiness checklist (yes/no): "Were guardrails defined?", "Is it known who approves sensitive actions?", "Is it
known to whom we escalate?", **"Has the relevant data been classified (from 3A.1)?"**, **"Are the relevant
stakeholders known?"**. Submit e.g. "Risk_and_Controls_[your case name].docx"; checked by the build-module trainer.

**What M3 L2 assumes from M3 L1:**
- The four-level classification of the learner's own sources exists ("the 3A.1 classification is the basis for
  what must not be exposed"; LLM02). An honest "no" on that checklist line "sends the learner back to Lesson 1".
- The eleven-role stakeholder map exists (L2 narrows it to seven).
- Zero Trust idea: the indirect demo's leave-policy doc was "classified as internal" but its contents were never
  checked line by line — "exactly what Zero Trust from 3A.1 warns against".
- The fictional **HR case** continues: "a services organization of roughly 400 employees, an HR assistant with
  RAG and human escalation, Build vs Buy settled as configure and customize, data classified and stakeholders
  mapped in 3A.1." Demo scenarios: a teammate's salary request with a fake "IT maintenance mode"; a hidden
  instruction in an "updated leave policy" doc to send a month of salary and leave questions to an external
  address; a resignation letter the system may draft but not send. Escalation: log → alert HR → on repetition
  Information Security and the DPO.
- Part A → Part B: both halves form the Module 3A gate before Vibe Coding (M4) and Agents (M5).

---

## 5. M4 L1 (Vibe Coding Foundations and the Platform Landscape) — summary

- **Class** "Class practice: the same task in two tools" (Stage A 20 min, Stage B 25 min): choose one real work
  task, deliverable and reader; write one prompt and run it unchanged in two AI chat assistants; record what
  differed; one improvement round in both (name the defect); score Fit / Grounding / Usability and a
  two-sentence verdict ("a winner for this task only").
- **Home** "Home practice: finish the comparison and write the note" (one page, four fields): the prompt and
  both unedited results; the improved prompt; the comparison table and conclusion; "One thing with no basis behind it".
- Security link: only build-time hygiene: "Dummy data only. No personal details and no confidential material,
  in either tool." (grounding cites slide 17, build-time hygiene). No reference to classification levels, Zero
  Trust, Part A/B or the gate in the practice text itself.

---

## 6. M2 L6 (end of Module 2, class lesson before M3 L1) — summary

- **m2l6-pitch-aibp** ("Module 2 · Lesson 6 — Pitch, Roadmap & the Specialist / AIBP Frame"; "AI is the tool.
  Value is the goal."): (1) executive deck plan: top 3 opportunities for ROI (from L5), Phase 1 named owner and
  Pain Owner per Quick Win, three KPIs (leading / lagging / guardrail), three hardest CFO questions, mock-review
  slot (5 min present + 15 min Q&A); required slides: Cover, Vision, two Findings, two Recommendations, two
  Roadmap, Costs, Next Steps. Roles by name: the Implementation Specialist (external/transitional consultant)
  and the AIBP (named in-house AI Business Partner). (2) AIBP self-assessment on the Sacred Triangle (domain
  expertise, tech literacy, peer coaching, 1-5 with evidence) + 100-word development plan "before Module 7".
  (3) self-debrief after the mock review.
- **m2l6-homework-capstone** ("Capstone Production (14-Day Window)"; 12–20 hours; capstone = 60% of the module
  grade): milestones Days 1–3 Opportunity Map (12–20 cards), 4–6 prioritized shortlist, 7–9 ROI model in Excel
  with Copilot (three opportunities, sensitivity), 10–12 90-day roadmap + 10-slide executive deck, 13–14 AI Q&A
  rehearsal ("Skeptical-CFO red team") and mock review. Workspace link: `../m2-mini-project/`.
- Case in Module 2: the **NorthRiver Holdings** (real estate) persona cards, or the learner's own case. The
  mapping sheet lists M2 L6's topics incl. "Validating AI output, 70/20/10, light InfoSec".
- Hook for M3 L1: the learner arrives with a capstone (opportunities, ROI, roadmap, deck). M3 L1 practices do not
  cite the capstone; they ask for the **Module 1 Canvas / M1 L5 architecture + Module 2 findings
  (interviews and process mapping)**. The "Pain Owner"/process owner from M2 is exactly who M3 L1 says is
  *not necessarily* the data owner.

---

## 7. Mapping sheet rows (EAI_self_study_mapping_M1-M7.xlsx, sheet "Lessons EN")

Columns: Lesson code | Module | Lesson name | Main topics | Delivery mode | Reason | Builds on / learner output |
Wawiwa rating (schedule draft)

- **M2 L5** ROI: Quantitative and Qualitative — **Self-study**. Reason: "Quantitative content with a worked
  example that each learner can do at their own pace." Builds on: "Uses the prioritized opportunities from M2
  L4. Output: ROI and memo." Rating: Possible.
- **M2 L6** Roadmap, Pitch, and the AI Business Partner Frame — **Instructor-led**. Topics include "Validating AI
  output, 70/20/10, light InfoSec". Reason: "The executive pitch and module capstone need an audience and
  feedback." Output: "Pulls M2 together. Output: 10-slide executive deck (capstone, 60% of module grade)."
  Rating: Not Recommended.
- **M3 L1** Zero Trust AI Security Principles and Data Handling — **Self-study**. Topics: Why AI changes the
  data-risk profile / Zero Trust (NIST SP 800-207) and six principles / Data classification / Regulatory
  awareness: GDPR, EU AI Act, NIST AI RMF / Stakeholder map: data owner, IT, CISO, DPO, Legal / Minimum controls
  before building / HR case demo and class practice / Homework: Security & Privacy Readiness Document A.
  Reason: "Security is knowledge transfer with examples, a natural fit for self-study (videos, real cases). Pair
  practice becomes individual work." Builds on: "HR case. Output: Security & Privacy Readiness Document, Part A."
  Rating: Not Recommended.
- **M3 L2** Prompt Safety, Injection Awareness and Guardrails — **Self-study**. Reason: "Conceptual with clear
  examples. The three misuse scenarios can be written alone." Builds on: "Continues Part A from M3 L1. Output:
  risks and controls, Part B." Rating: Possible.
- **M4 L1** Vibe Coding Foundations and the Platform Landscape — **Instructor-led**. Reason: "First Vibe Coding
  lesson, a new topic that is better opened in class." Output: "Module start. Output: two-tool comparison note."
  Rating: Not Recommended.
- Relevant rules from the sheet: "A new topic opens in class. Self-study comes in a later lesson, where learners
  add a layer to a deliverable they already started." "Avoid a long stretch without the instructor: the first
  two lessons of Module 4 are instructor-led after the Module 3 self-study lessons." "Self-study should be
  interactive (games, video, short questions), not long text." Open point: self-study runs are M3 L1-L2,
  M4 L3-L5, M5 L4-L5, M6 L1-L2. M6 L1 "Builds on Module 3 (security)". Totals: 11 self-study / 20 instructor-led
  of 31 lessons.
- Note: M3 L1 is a new topic (security) yet mapped self-study, which bends the "new topic opens in class" rule;
  the reason given is knowledge transfer.

---

## 8. Case and cast across the course

- **HR case (Module 1, carried into Module 3):** fictional, unnamed **services company / services organization
  of about 400 employees**. HR gets **about 90 requests a month, most of them repeat questions** (vacation days,
  pension, expenses, overtime), arriving by WhatsApp, email and in person, no system. Roles in the M1 L4 map:
  **Employee**, **HR staff**, **HR manager** (escalation when beyond policy; owner of the four policies).
  Baseline ~35% of HR time on repeat questions, target 20% within 3 months. Sources tagged: policies =
  internal; an employee's personal or financial details = confidential. The solution (per M3 L2): an HR
  assistant with RAG and human escalation, Build vs Buy = configure and customize. **No company name** appears
  anywhere.
- **"Dana, HR director (fictional)"** and "a chatbot on the HR inbox... live next month" were invented in the M1
  L4 self-study (S01), flagged as unsourced (FL1) and then **removed in v2 ("Dana and the chatbot request
  removed", 9 Nov 2026)**; images/prompts remain in the kit. She does not appear in any M3 page. (Separately, a
  customer "Dana Cohen" appears in the M1 L2 insurance case; unrelated.)
- **NorthRiver Holdings** (real estate, Module 2 persona cards): CEO **Eli Tannenbaum**; **Sarah Chen**, CFO (her
  analyst **Henrik**); **Marcus Holloway**, Head of Property Operations (regional manager **Anita**); **Diana
  Vasquez**, Director of Leasing and Sales; **Robert Pak**, General Counsel; **Lin Zhao**, Head of IT. Used in M2
  L2-L5. Not used in any M3 page.
- **M3 practices:** the class and home pages use the **learner's own case** (or "a fictional case"), with no
  characters. The deck and the M3 L2 pages use the **fictional HR case** from Module 1 as the demo. So: same HR
  case as Module 1, not NorthRiver, and no named character.
- Memory note to respect: no Israeli names; generic names only if a character is needed.
