# EAI M3 L2 (3A.2) – neighbouring and referenced decks: notes

Read 21 Dec 2026, view only, via Google Slides `htmlpresent` (slide text + speaker notes). Wawiwa account (authuser=1).

---

## 1. EAI-M01-L03 – "Working with Language Models"

- Subtitle: "From smart personal use to the start of organizational thinking"
- Slides: 51
- Drive ID: `1lO4pNkkYog7DS3gZbI8X2a954de-3QzrOlcoaDp9_as` (Module 1 > Wawiwa > Presentations)
- Tagline / central message: "A prompt is not magic. It's a work spec."

### Slides
1. Title. "A prompt is not magic. It's a work spec."
2. Where we are: L1 Diagnose, L2 The tool, L3 How to work with it, L4 Map a process, L5 Integrative architecture, L6 Build vs Buy.
3. Opening discussion: what worked / disappointed with AI this week (patterns: most disappointments = accuracy).
4. Central message: prompt = work spec; "A language model is one more worker on the team."
5. Three deliverables: an improved prompt; a checked file output; a 9-field work template.
6. What is a prompt: "The instruction you give the model." More precise = better answer.
7. New-employee metaphor: clearer instructions = better work; still needs context, examples, verification.
8. Four working principles: 01 CONTEXT, 02 GOAL, 03 FORMAT, 04 ITERATION ("the spine of the lesson").
9. "What's wrong with this prompt?" "Write an email to the team." (which team, topic, tone, length, format, constraints).
10. Live demo 1: vague vs context prompt (customer-service team, shift-change email, calm tone, 3 action items). Notes: "role, goal, tone, format".
11. Exercise 1 (25 min): thin prompt → working prompt with the 4 principles; save in personal prompt library.
12. Demo step 1: Personalization – tell the tool who you are; "Set it once. Reuse it across every conversation."
13–21. ChatGPT screenshots: personalization / custom instructions panel, persona text in "the persona/system field", memory toggle, response style, before/after persona, model picker, Temporary Chat.
22. Your turn: set your own persona (memory on, 3-line persona prompt, ask one question).
23. Give the model a role: "You are…" (marketing advisor, meeting-notes summarizer, operations assistant). Set once at the top of a chat.
24. Ask the model to ask you questions ("ask me up to 5 questions…").
25. Ask for alternatives (3 styles, pick + refine).
26. Live demo 2: asking questions before an answer (workshop plan).
27. Break.
28. Demo step 2: Working with files – summarize, extract a table, Q&A, ask what's NOT in the doc, verify against source. "The file is working material, not a source of truth."
29. Files screenshots. Notes: ask about something not in the doc – "it didn't say I don't know. It guessed." Then "only based on the doc, cite source" – it admits.
30. Techniques for safer work with a document: answer only from the doc; cite section; ask a question you KNOW has no answer (credibility check, "the strongest"); don't assume it read everything; verify numbers and dates.
31. Exercise 2: work with your own SAFE document (summary, table, 3 answerable + 1 unanswerable question, verify).
32. Step 3: Web search (screenshots).
33–37. Deep research: plans, browses, synthesizes with sources; your turn – check 3 expected sources, "Did it hallucinate any?"
38. Advanced modes: Canvas, Documents, Artifacts.
39. "What you do NOT put into a public tool": NEVER customer details, salary or HR data, internal contracts, medical, financial, anything not approved. OK: public docs, course material, fictitious cases. "Rule: if you're not sure it's allowed, you don't upload it."
40. Six-question upload and output check: source? numbers/dates/names? law/policy/entitlement? going outside? "Does a human approver need to sign off?" input approved?
41. "It can fabricate, with confidence." Check especially numbers, sources, decisions, money, law, customers, employees.
42. Main activity: build a personal 9-field work template (deliverable #3).
43. The nine fields: task name; when used; what goes in; "What CAN'T go in"; the structured prompt; output format; what to check before use; "When a human approver is needed"; how this becomes an org process.
44. Pairs – implementer interviews user: end user, input, output, what could go wrong, knowledge source, "What should the model NEVER do alone?"
45. Plenary share-back.
46. Three take-homes: a prompt is a work spec; the model is a partner; "Every output is a draft".
47. Personal vs organizational use: org = knowledge source feeds the model, policy decides what's shareable, privacy and consistency, "Controls layered around the model", metrics.
48. Homework: extend the template with 7 org questions (incl. worst-case damage if output is wrong; "What minimum control would you add before deploying this for a team of 10?").
49. What's coming in Lesson 4 (mapping an org work process; who owns the prompt, data, outcomes).
50. Closing round.
51. Thank you.

### Link to M3 L2
The learner already holds: the prompt as a "work spec" with four principles (Context, Goal, Format, Iteration); the role prompt ("You are…") and a persona / custom-instructions field set once and reused – the closest thing to a system prompt in this deck (the word "system prompt" itself does not appear; notes say "the persona/system field"). Hallucination is taught as "It can fabricate, with confidence." plus the grounding techniques "answer only based on the document", cite the source, and the "credibility check" (a question with no answer in the doc). Data rules: never put HR/salary/customer data in a public tool. The 9-field template already has "What CAN'T go in", "What to check before use" and "When a human approver is needed", and the pairs question "What should the model NEVER do alone?" – natural seeds for guardrails. **No HR-case example prompts appear in this deck**: its examples are personal (shift-change email for a customer-service team, workshop plan, fictitious policy doc). Prompt injection is not mentioned.

---

## 2. EAI-M01-L05 – "AI Architecture, Data Flows, and Integration"

- Subtitle: "Enterprise AI architecture patterns: turning every prior deliverable into a layer"
- Slides: 46
- Drive ID: `160KlLPfZAJ_fHQpHtPMQquQVg9dOyk1Vf03_ZbCqdxg` (Module 1 > Wawiwa > Presentations)
- Tagline: "Good architecture is one that someone else can carry on without you."

### Slides
1. Title + tagline.
2. Where we are: L1 five components → L2-3 model, limits, template → L4 process map → L5 integrative architecture diagram → L6 Build vs Buy + canvas. "The controls you defined become the approval and escalation points."
3. Entry conditions: L4 process map, list of data/knowledge sources, controls and escalations; no coding needed.
4. Tagline slide: a solution living in one head "is not an organizational asset, it is an organizational risk."
5. Lesson deliverable: one architecture diagram ("Seven layers, numbered arrows, approval points, and failure paths") + one description page (ten fields, two pages max).
6. Tool vs solution: tool bought, nothing changed – a solution needs process, tool, people, data, controls.
7. Reminder: the five components (Process, Tool, People, Data, Controls).
8. Architectural-blueprint metaphor.
9. Three levels of architecture: software architect, enterprise architect, AI implementer ("where must a human stand?").
10. Working definition: "Enterprise AI architecture is the documented description of all the components that make up an AI solution, the information flows between them, and the controls that wrap around them…"
11. The colleague test (someone else explains it back).
12. What this lesson is not: no code, no servers ("reserved for Module 4").
13. The seven layers (anchor, layer names drawn as graphics) + three cross-layer concerns: Integration; Human control ("where a person must approve, check, or escalate"); Logging and monitoring. "The model is just one box of seven, not the whole solution."
14. What you built becomes layers: People → Layer 1 Users and interfaces; Process → Layer 2 Business process; Data → Layers 3-4 Data and knowledge sources; Tool → Layers 5-6-7 Retrieval, model, prompt; Controls → cross-layer human control, logging, monitoring.
15. Layer 1 (HR case): the employee who asks (primary), HR staff (receives escalations), HR manager (maintains knowledge sources). "A dignified failure path, a referral to a person rather than an invented answer, is part of the design."
16. Layer 2: the L4 map enters; where AI enters, what if AI is unavailable or wrong; "Mandatory failure path".
17. Layers 3-4: data source (operational, changing) vs knowledge source (procedures, policy); outdated knowledge source = "a quiet, dangerous problem".
18. Knowledge-source readiness: quality, accessibility, ownership; sensitivity tag public / internal / confidential / restricted.
19. Layer 6 the model: capability, cost, speed, privacy/data location, ecosystem; document so the model can be swapped.
20. **Layer 7: "from a personal prompt to system instructions"**. Personal prompt: "A bad prompt hurts one user." System instructions: "Written once, act on every interaction of every user. Bad instructions hurt everyone, every conversation." Contents: "persona, knowledge boundaries, format, escalation rules, tone". "So they have an owner, versions, and a review process."
21. Interim exercise: service-center email classification → CRM (auto) vs draft reply (waits for human approval).
22. The model does not know the organization – asked without access, it "will answer anyway, and invent."
23. Grounding: definition; "Grounding reduces hallucinations, it does not eliminate them. Human approval points are still required."
24. Embeddings in simple terms (maternity leave ↔ absence due to childbirth); knowledge quality is an org responsibility.
25. The RAG flow (question → retrieve passages → generate answer with citations); freshness, transparency, control.
26. RAG yes/no; "RAG reduces hallucinations but does not eliminate them."
27. Exercise: need RAG or not? (5 items).
28. Break.
29. **Every arrow is a question**: what passes, sensitive?, crosses org boundaries?, stored?, logged?, what if it fails?
30. Input, processing, output: input (files, API, users; format), processing (validation and control, prompt assembly "context, templates, filtering", retrieval, generation). "Most of the diagnostic, security, and cost value sits in the arrows."
31. API vs Webhook (HR case: API pulls current policy; webhook notifies when policy is updated).
32. Three integration questions: read or write ("Writing changes the world, it almost always needs human approval"); with what permissions ("Least privilege"); what if the other system is unavailable.
33. **Human control – three patterns**: Approve before action; Flag for review; Automatic escalation ("an out-of-scope question, sensitive information detected, a source unavailable, or low model confidence"). "Every architecture diagram must include at least one human approval point, preferably three."
34. **Failure paths (mandatory)**: source unavailable (stop + escalate); outdated source (warn + escalate); out-of-scope question (escalate + explain); sensitive information detected (stop + escalate); external system down (queue + escalate); ungrounded output (flag or stop).
35. Five minimal log items: input, retrieved/cited sources, output, decision (automatic/escalated/rejected, by whom), exceptions.
36. Four architecture patterns: 1 Direct assistant; 2 Knowledge-based assistant (RAG); 3 Automation; 4 Agent (preview, Module 5). "The HR case is Pattern 2 (RAG) with conditional escalation."
37. Agent preview: model chooses actions "within predefined limits, tools, permissions, and controls".
38. Documentation standard: boxes = components, numbered arrows = flows, person icon = human approval point, dashed = future step. Ten fields: name and purpose; users and interface; trigger and scope; data flow; sources; model and instructions; integration; human approval; logs and metric; open questions.
39. Central demo: build the HR diagram layer by layer (users → process → sources → RAG? → model → system instructions → arrows → approval points → failure paths).
40. **Filled description page, HR case**: Name "HR assistant, automated answers to repeat policy questions"; Users: employee (primary), HR staff (escalation), HR manager (maintenance); Sources: "4 policy documents (owner: HR manager, tag: internal), employee record (confidential)"; Human approval: "Conditional escalation, out-of-scope questions go to HR staff"; Open questions: portal interface? who updates the 2023 reimbursement policy?
41. Central activity (35 min): diagram for own case – 7 layers, ≥5 numbered arrows with the questions, ≥1 approval point with justification, ≥1 failure path, sensitivity tag per source, ≥1 open question. Privacy warning: no names, identifiers, passwords, tokens.
42. Peer review: colleague test ("What passes here? Is it sensitive? Who approves?").
43. Three takeaways: architecture = communication tool; model is one box of seven; every arrow/failure path/approval point is part of the architecture.
44. Homework: final diagram + ten-field description page; mark 2-3 build-vs-buy points.
45. Bridge to L6: model / interface / knowledge (stays in-house) / "The controls and escalations – An organizational decision. Cannot be delegated to a vendor." / integrations.
46. Connection to every lesson: L3 "The nine-field template, organizational system instructions"; L5 diagram = entry ticket to L6.

### HR case architecture as drawn (text available; the diagram itself is a graphic)
Users: employee asks (portal/chat interface open question) → process step from L4 map → retrieval (RAG) over 4 HR policy documents (internal, owned by HR manager) + employee record (confidential) → model → system instructions (persona, knowledge boundaries, format, escalation rules, tone) → answer with citations to employee. Escalation arrow: out-of-scope (and failure cases) → HR staff. HR manager maintains sources. Integrations: API to pull current policy; webhook when a policy is updated. Logging of input, sources, output, decision, exceptions. Pattern 2 (RAG) + conditional escalation.

### Link to M3 L2
This deck is where the learner meets **system instructions** as a named layer (Layer 7), with a clear contrast to personal prompts and the line "Bad instructions hurt everyone, every conversation" – the natural opening for why prompt safety matters. It already names input-side controls in "Processing: validation and control" and "prompt assembly: context, templates, filtering", sensitivity tags on every source and arrow, least privilege for integrations, three human-control patterns, and six failure paths ("sensitive information detected", "out-of-scope question", "ungrounded output"). The HR case is a RAG assistant reading 4 policy documents + a confidential employee record, escalating to HR staff: a perfect target for indirect injection (a poisoned policy document / retrieved passage) and data leakage (employee record). **Prompt injection, jailbreak and "guardrail" as words do not appear in this deck.** No Canvas here – the Implementation Canvas is in L6.

---

## 3. EAI-M01-L06 – "Build vs Buy, Structured-System Prompting, and the AI Implementation Canvas"

- Subtitle: "The closing lesson of Module 1: five deliverables become one documented decision"
- Slides: 40
- Drive ID: `1XiiVqWym_LafF5v-5_J1Q5vLVSG0uS5JhIQF3shSvPk` (Module 1 > Wawiwa > Presentations)
- Tagline: "Diagnosis does not grant permission to build. It grants permission to decide what to build."

### Slides
1. Title + tagline.
2. Where we are (L1–L5 deliverables; L6 adds "a reasoned, documented decision").
3. Opening round: the five deliverables on your desk.
4. Tagline slide.
5. Deliverable: a 12-field AI Implementation Canvas; candidate for the final project, entry to Module 2.
6. From diagnosis to decision: buy, build, configure, combine, or wait?
7. Discussion: when did you buy / build?
8. Five decision options: Buy, Build, Configure/Adapt, Hybrid, Not yet.
9. "Not every diagnosed opportunity deserves a custom build."
10. Decision matrix, 11 criteria (incl. 2 Information sensitivity, 3 Need for control, 9 Compliance / security requirements). Course framework, not a score.
11. How to read: no formula; one strong criterion can decide alone.
12–13. Live demo, HR case on the matrix: sensitivity "Medium. Internal policy (not secret) plus a sensitive employee record."; need for control "Medium-high. Wrong policy answers reach the employee directly."; compliance "external-sharing policy must be checked"; availability high.
14. Decision: Configure / adapt a RAG knowledge-assistant platform "with a light adaptation layer: escalation rules and structured behavior unique to this case."
15. Practice: classify the service-desk email case.
16. Structured systems: L3 work spec for one user → L6 "for dozens or hundreds of users… without you beside every interaction" (notes: "serve 400 employees at once").
17. **System instructions** = "a fixed frame loaded into every conversation, before the user asks anything." "They define role, boundaries, and tone, once, for everyone."
18. **Structured output** (HR template): Answer / Source: policy name + clause / Confidence: high / medium / low / Required action: answer directly / escalate to HR. Lets the system decide whether to send or route to a person.
19. Function and tool calling (concept): model asks the system for the approved source instead of guessing; preview of later modules.
20. **Behavior boundaries and escalation rules**: "What the system may answer – Only from approved sources." / "What it must not answer – Anything out of scope, or not grounded in a source." / "When it escalates – Uncertainty, sensitivity, or a question outside its domain."
21. Consistency, versions, ownership: who owns the system instructions, update on policy change, version tracking. "System instructions without an owner… rot quietly".
22. **Practice (the learner's three lines)**: "My system may answer:" / "My system must not answer:" / "My system escalates to a person when:" (starts canvas field 9).
23. Break.
24. What an implementation canvas is (1-2 pages, consolidation of earlier deliverables).
25. The 12 fields: 1 case and problem; 2 end user; 3 AS-IS summary; 4 AI intervention point; 5 AI capability; 6 data and knowledge sources + sensitivity; 7 architecture pattern; 8 Build vs Buy; **9 Structured system behavior**; **10 Human control, escalation and failure paths**; 11 success metric; 12 open questions.
26. Demo fields 1-3 (HR): ~35% of HR team time on recurring policy queries; employee / HR staffer / HR manager; query → topic check → answer or escalate.
27. Demo fields 4-7: first response before HR staffer; knowledge assistant "grounded only in approved policy"; "Leave / pension / reimbursement / overtime policy (internal); employee record (confidential)"; RAG wrapped in conditional escalation.
28. **Demo fields 8-10 (HR)**: 9 "Answers only from approved sources, cites the source, escalates when unsure, no answers outside HR scope." 10 "Escalate on sensitive/unclear questions; weekly sample review; if a source is stale, flag it and do not guess."
29. Full HR canvas in 12 fields (metric: ~35% baseline, 20% in 3 months, ≥95% accuracy; open questions: policy owners, update rate, API, external sharing).
30. What the canvas is not: not a vendor quote, not a technical spec, not a commitment.
31. Practice: inspect a weak field ("We will improve satisfaction.").
32. Main activity (45 min): fill the personal canvas; data safety – do not upload real identifying details to an external AI tool.
33. Decision defense questions (incl. "What happens when the system fails?").
34. Plenary share.
35. Field 12 open questions carry into Module 2.
36. Module 1 in six sentences (incl. "A prompt is a work spec, not magic.").
37. What you can do now.
38. Home assignment: final canvas + 3-minute pitch.
39. Bridge to Module 2: enterprise discovery.
40. Module 1 complete.

### Tables / formats the learner has
- Three-line behaviour draft: may answer / must not answer / escalates when.
- Structured-output template: Answer / Source / Confidence / Required action.
- Canvas fields 9 (structured system behaviour) and 10 (human control, escalation, failure paths) – two-column Field | HR case table.

### Link to M3 L2
M3 L2's guardrails sit directly on top of canvas fields 9 and 10. The learner already wrote "may answer / must not answer / escalates when" for their own case and saw the HR version ("Answers only from approved sources, cites the source, escalates when unsure, no answers outside HR scope"). What L6 does **not** cover: what happens when a user (or a document) tries to override those system instructions – no mention of prompt injection, jailbreak, manipulation, or output filtering. Behaviour rules here assume a cooperative user; M3 L2 can add the adversarial case ("the boundaries you wrote in field 9 – what if someone tells the assistant to ignore them?"). The structured output's "Confidence" and "Required action: escalate" fields are a ready hook for output-side guardrails. Ownership/versioning of system instructions (slide 21) links to guardrails needing an owner and review.

---

## 4. EAI-M02-L06 – "Roadmap, Pitch, and the AI Business Partner Frame" (short)

- Slides: 21
- Drive ID: `1lkiJ4mjUudjH6jRBP4sFpzk6oWLtbzXh6X5MUq84rAA` (Module 2 > Presentations)
- Tagline: "AI is the tool. Value is the goal."

### Link to Module 3 / InfoSec
- Slide 5 "Professional Responsibility: Validating AI Output": "every AI output is a draft"; the Specialist owns validation before output reaches client, committee, or production.
- Slide 6 BCG 70/20/10: 20% "Infrastructure. Security, platforms, integrations".
- **Slide 7 "Light InfoSec: Who Owns It in Different Org Sizes"**: "Every AI implementation lives or dies on the InfoSec interface. The Specialist's job is to surface the question, not to solve it. Solution work is Module 3." Large org: CISO sets policy, AIBP applies it. Mid-size: AIBP drafts "the AI-tool authorization list and the data-classification rubric", CISO approves. Small org: "temporary outsourced security review for any opportunity above 'internal' data classification". "A nameless interface is a nameless risk."
- Slide 15 AI Spot: pre-meeting Q&A simulation with a role prompt ("You are a skeptical CFO…") – red-teaming the deck (red-teaming used in the business sense, not security).
- Slide 18 Bridge to Module 4: "Pick a Quick Win from your shortlist. By Friday, you will have built it."
- Slide 19: "Module 3 (AI Security) starts next. You'll carry your shortlist forward to the Module 4 build."
- Slide 20: downstream (M3+) tools: n8n 2.0, Zapier, Copilot Studio, Agentforce, Glean.

### What the learner leaves Module 2 with
Capstone package for a fictional client: AI Opportunity Map (12–20 cards), Prioritized Shortlist (top 5), 90-Day Roadmap (3 phases + milestones), ROI hypothesis for top 3, 10-slide executive presentation; plus the AIBP frame and a named InfoSec interface.

### Link to M3 L2
Module 2 deliberately defers security: "surface the question, not to solve it. Solution work is Module 3." The learner arrives at Module 3 with a shortlist of Quick Wins they will build in M4 – M3 L2's guardrails can be applied to "the Quick Win you'll build next". No mention of prompt injection.

---

## 5. EAI-M04-L01 – "Vibe Coding Foundations and the Platform Landscape"

- Subtitle: "What Vibe Coding is, where it fits, and which family of tool and which model build with you"
- Slides: 30
- Drive ID: `18LupsdN6DHpJjhp-n05IkcMWveiy2X2UCbOwFlCHIVk` (file name "EAI-M04-L01 — Slide Deck V1 (1)", Module 4 > Wawiwa)
- Tagline: "We do not plan everything. We do not build blind."

### Slides
1. Title. Notes: 4 academic hours; first app built in L2, specification in L3.
2. Programme map: M1 vibe engineering and AI architecture, M2 needs mapping, **"Module 3 – AI security and data handling"**, M4 L1 HERE, M4 L2+ "Specification, build, UX, permissions, automations, lab". "Module 4 turns everything you mapped and secured into something a user can open." Notes: "Module 3 a ruling on what data may be used."
3. Objectives: the method and its limits; the tool landscape; a way to choose a model. Deliverable: two tools, same task, written comparison.
4. Why learn Vibe Coding: building is no longer only for programmers; the advantage has moved to problem identification.
5. Language became the work interface: describe → first version → improve in conversation. "The gap between an idea and a product has narrowed. The responsibility has not."
6. Where it meets the business: CRM/portals, automation, dashboards, task/knowledge systems, internal AI tools, customer-facing apps.
7. Opening reflection: one repeating work process (user, what repeats, outcome).
8. Section A: Vibe Coding the founding idea. "Specification, testing and responsibility remain human work, whatever the tool builds for you."
9. Definition (Karpathy quote, Feb 2025): no hand-written code, intent over syntax, a process not magic.
10. How barriers came down: code → templates → no-code → low-code → LLMs → vibe coding; none removed specification, testing, responsibility.
11. When to use it: fits prototype/MVP/small internal tool; "Care needed – Personal information and permissions."; "Not on its own – A critical system or a regulated system."; "Even when it fits – You test the result before anyone uses it."
12. Division of labour: human defines, decides, tests, is responsible; AI proposes and executes. "Responsibility is not split evenly. It stays with the human."
13. New work skills: identify a problem, ask good questions, state requirements, verify, iterate.
14. Four stages: identify a need → specify a product → build a version → test and improve (spine of Module 4).
15. Working loop: problem → user → brief → first version → test and improve.
16. A first version is not yet a product: needs usability, reliability, **security**, maintenance. Typical breaks incl. "A permission that is wrong". Notes: welcome-email automation tested on real customer records – real customers got the emails.
17. **"Before you build: privacy, permissions and security"** (the Module 3 callback): "Responsibility for what you build, and for what you put into it, stays with you." ✕ "Do not enter personal details, confidential documents or business secrets"; ☐ "Define who may view, edit and delete information"; ☐ "Test as an ordinary user and as an administrator"; ☐ "Ask what is stored, where, and for how long"; ☐ "A real system needs a professional security review"; ☐ "Note the dependency you create on the platform and on what it builds behind the scenes". Foot: **"Module 3 taught this in full. Here it is a rule you apply while building, not a new subject."** Notes: "MANDATORY READ… responsibility for the use of an AI tool sits with the user and only with the user."
18. Section B: platform landscape. "The model thinks; the platform builds." Tool chosen by need, information, control, risk.
19. Why a chat assistant is not enough: it doesn't run databases/users, permissions, screens, deployment.
20. Three families: app builders (Lovable, Base44, Replit, Bolt, v0, Bubble, Glide, Framer), code assistants (Cursor, Copilot, Claude Code, Codex), development agents (Devin). Platform neutral.
21. Timeline 2021–2026 (Copilot → ChatGPT → Lovable → Karpathy → Base44/Claude Code/Codex); Base44/Wix and Lovable figures.
22. Choosing a platform: the need; **the information** ("Whose data it is, and how sensitive it is"); the control; **the risk** ("What happens if it is wrong, and who is exposed when it is").
23. Section C: choosing the model (model vs working mode vs feature vs product).
24. Depth of work: fast reply / deep thinking / research with sources.
25. Start from the task: deliverable → information → sources required? → risk level → how will we check it?
26. Comparing tools: fit to the task, grounding ("Where were assumptions, facts or confidence added with no basis?"), usability.
27. Comparison protocol: same instruction in both tools, ask each to critique itself, improve once only.
28. Class practice: same task in two tools – "Dummy data only, no personal details and no confidential material."
29. Homework: one-page comparison note incl. one unsupported assumption/fact; no personal/confidential material.
30. Summary: method, where it fits ("Care with personal information and permissions. Not a critical or regulated system"), choosing tool/model. Next: M4 L2 "The First App: Building It in Practice".

### How it refers back to Module 3 (exact)
- Slide 2 map: "Module 3 – AI security and data handling"; "everything you mapped and secured"; notes "Module 3 a ruling on what data may be used."
- Slide 17 is the only explicit callback: privacy, permissions, security as build-time hygiene; "Module 3 taught this in full. Here it is a rule you apply while building, not a new subject."
- Slides 11, 16, 22, 28–30: personal information, permissions, sensitivity and risk as tool-choice criteria; dummy data only.
- **Not found in M4 L1**: any mention of the "risk document", "Risk and controls document", "Part B", an "entry gate", "guardrails", prompt injection, or a human-approval step. Human responsibility is framed generally ("stays with the human"), not as approval points.

### Link to M3 L2
M4 L1 assumes M3 has already taught privacy, permissions and security "in full" and reduces them to a six-item build-time checklist. It does not reuse prompt-injection or guardrail language, so M3 L2 cannot rely on M4 L1 to repeat it – M3 L2 must leave the learner with a portable, short guardrails artefact they can bring to the build. Slide 16's "A permission that is wrong" and the real-customer-email story, and slide 22's "who is exposed when it is [wrong]", are natural forward hooks.

---

## 6. EAI-M04-L03 – "From Need to Specification" (next self-study lesson in the hub)

- Subtitle: "From a mapped business need to a short specification and the first prompt you build from"
- Slides: 30
- Drive ID: `1U0PoxBxWBv2_kx0-eUaqThVnRDsAIlWljJH_f_-t_Is` (file name "EAI-M04-L03 — Slide Deck V1 (1)", Module 4 > Wawiwa)
- Tagline: "We do not plan everything. We do not build blind."

### Slides
1. Title. Notes: 180 min; specification + first prompt + yes/no acceptance criteria; **"Nothing is a legal or a security lesson here; the data rule from Module 3 still applies to everything built in the room."**
2. Where we are: M1, M2, "Module 3 – AI security and data handling", M4 L2 done (first app), M4 L3 HERE.
3. Objectives: a specification you can build from; a first prompt derived from it ("The specification is the source of truth. The prompt is the current task for the tool."); yes/no acceptance criteria.
4. Section A: "If we do not decide, the build tool fills the gaps by itself."
5. Idea vs problem vs value hypothesis vs product.
6. Prompt (what to build now, disposable) vs specification (for whom, why, how and what not).
7. Why stop: precision, less rebuilding, easier to test; "You specify enough to know what you are going to check."
8. Problem space before features (who, what hurts, what changes); link to Module 2 one level down.
9. Five parts before the prompt: interface, data, logic, user, feel – "a decision you handed over without noticing".
10. Eight questions before you build (who, problem, change, main scenario, minimum, what they see and do, which information, how we will know it works).
11. Section B: running example – internal request tracker.
12. Q1 one central person.
13. Q2 weak vs precise problem statement.
14. Q3–4 desired outcome + one main scenario (5 steps).
15. Scoping: Core / Supporting / Future (feature-level, not Module 2 portfolio).
16. Q5 MVP: smallest unit of value; write down what is out of scope.
17. Q6 screens and actions (view vs component vs action).
18. Q7 information: entity, fields; per field type, required, default (status field example).
19. Q8 acceptance criteria (5 checks) + edge cases (empty state, past date, missing required field). "do not leave the tool to invent the behaviour."
20. Three ways a short spec fails (imprecise problem, >1 main scenario, MVP too wide).
21. Pause and work: Q1–4 on own case (use a process mapped in M1 or M2).
22. Section C: from specification to build; no giant prompt.
23. Spec = source of truth; prompt = current task; check; improve one change.
24. **First prompt in three blocks: Context, Structure, Boundaries** – "The boundaries block is the one people leave out, and it is the one that stops the tool inventing scope."
25. Build order: structure → form and save → list and empty state → acceptance checks → extensions.
26. Test against the spec, one change at a time; "'Looks good' still does not mean 'works correctly'."
27. Transfer: personal task list.
28. Class practice: specify then build the core; "use dummy data throughout".
29. Homework pack (8 answers, criteria, first prompt, built vs left out, comparison, one platform decision). "Dummy data only."
30. Summary + next: UX for MVPs.

### References to Module 3 outputs
Only two: slide 2 map ("Module 3 – AI security and data handling") and the slide 1 trainer note ("the data rule from Module 3 still applies to everything built in the room"), echoed by "dummy data only" on slides 28–29. **No mention** of guardrails, approval points, the risk document / Part B, prompt injection, or security requirements inside the specification. Q7 "Which information does the system need?" and the "Boundaries" block of the first prompt are the closest natural slots for M3 L2 outputs, but the deck does not make that link.

### Link to M3 L2
M4 L3's "Boundaries" prompt block ("What not to build yet") and acceptance criteria with edge cases are structurally close to guardrails and test cases, but scope-focused, not safety-focused. M3 L2 can plant the idea that a guardrail is also a yes/no acceptance check (e.g. "The assistant refuses when a document tells it to ignore its instructions"), which the learner could later carry into M4 L3's criteria – but nothing in M4 L3 asks for it, so this would be M3 L2's own forward bridge.

---

## Cross-deck check: "Risk and controls document Part B" checked at the start of the build module?

Not found in any of the six decks read. M4 L1 (first lesson of the build module) mentions Module 3 only as "AI security and data handling", "everything you mapped and secured", the notes line "Module 3 a ruling on what data may be used", and the slide 17 build-time checklist ("Module 3 taught this in full"). No "risk document", "risk and controls document", "Part B", "entry gate" or "guardrails" wording in M4 L1 or M4 L3. Module 5 decks were not read (out of scope).

## What was not found / not read
- M1 L3 has no HR-case prompts; its examples are personal. "System prompt" as a term is not used (L3 says persona / custom instructions / role; L5 and L6 say "system instructions").
- M1 L5 slide 13's seven-layer names are drawn as graphics (text not extractable); names reconstructed from slide 14.
- No deck read here mentions prompt injection, jailbreak, or "guardrails" by name.
- Module 3 class decks (M3 L1, M3 L3) were not part of this read.
