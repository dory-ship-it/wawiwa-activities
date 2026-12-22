# EAI M3 L2: crack cards (stage 2, 21 Dec 2026)

Sources: FACTS.md (slide numbers), BRIEF.md, the kit CATALOG section 2, the course's built lessons (M1 L4, M2 L3, M2 L5, M3 L1) and games (The Archive, The Implementer's Path, The Seven Layers).
**ADDITION** = not in the deck: a proposal for Noy, built only after her OK (MAT-10). **ITEM** = a question or item written from the deck's own definitions and cases (MAT-09), marked so she sees it.
Every case card carries the deck's "Fictional case" tag (slide 10, plan §7).

---

## C0 · The opening: what you bring, what you leave with, where it goes (slides 2, 3, 4, 37, 39)
1. **Idea**: this lesson is the second half of the gate M3 L1 opened: Part A said what may enter the system; Part B says what the system must not do without a control. It works on the learner's own Module 1 work (the spec, the data flow, field 9 of the Canvas).
2. **Hard or misread**: a learner alone does not see that "prompt safety" is about their own system; it sounds like a cyber topic. They forget that in M1 L6 they already wrote "may answer / must not answer / escalates when" for their system, assuming a cooperative user.
3. **What makes it obvious**: M3 L1's gate drawing comes back (continuity across the two lessons, BRD-06): three locks already open (Part A: classification, who approves, controls), the fourth, "Part B", lit and still closed. On the table in front of it, slide 3's three Module 1 foundations as three cards (L3 "a prompt is a work spec", L5 "your data flow", L6 "your system's behaviour: field 9"). The learner taps each card; it turns to today's question (slide 3's own lines: "what happens when someone tries to change this spec without permission?"). After the third, the fourth lock shows what opens it: three scenarios in six columns (slide 37's outputs) → Part B → the build.
4. **Why that beats text**: the lock that was dim at the end of M3 L1 is the same object; the learner sees in one picture where they are, what they bring and what opens the way to the build.
5. **Library type**: own animation (the gate is M3 L1's own screen, `O2` there): a lesson template copied from M3 L1, **sketch** (stage 4). Near types: `moduleMap` is the standard "where you are" screen and comes first (BRD-08); `keyParts` and `explorer` tiles show three parts but not the gate's continuity.
6. **Source**: slides 2, 3, 4, 37, 39; M3 L1 O2 and H4.

## C0b · The case, where we stopped (slide 10)
1. **Idea**: the demo is the same HR case as Modules 1 and 3A.1: what is already settled and what is open today.
2. **Hard or misread**: the learner met the case in M1 and M3 L1; alone, they may not remember its architecture.
3. **What makes it obvious**: one case screen: the M1 L4 / M3 L1 photos of the HR office, the four settled facts building in (RAG + human escalation; configure and customize; data in four levels; eleven stakeholders), then the three "open today" questions (slide 10) as the lesson's promise. Read only.
4. **Why that beats text**: the learner recognises the place and people from earlier lessons before the first question about them (CPY-03).
5. **Library type**: `prep` (M2 L3 template, as M3 L1's O3), or `deliverable` with photos. Kept from slide 10 (CRK-06).
6. **Source**: slide 10; plan §8 context.

## C0c · Your card starts (slides 29, 30, 35; CRK-21)
1. **Idea**: the learner's own system is the material: their case and the line they wrote in M1 L6 for what it must not answer.
2. **Hard or misread**: "start from the architecture you already built, not from a blank page" (slide 30); learners invent a new system.
3. **What makes it obvious**: a new recurring card, "Your risk and controls card (Part B)", in the M3 L1 readiness card's family: row 1 "your case in one sentence" (from the Part A Word file), row 2 "what your system must never do" (from field 9 of their Canvas). The card comes back after each part and fills one more column of the three scenarios; it is filed at the end as one Word file, the start of the home practice.
4. **Why that beats text**: one growing object instead of scattered fields; the same family as Part A, so the two halves read as one document.
5. **Library type**: `caseCard` (kit 0.3.10), step 1. The coach demo opens here once (INT-14).
6. **Source**: slides 29, 30, 35; M1 L6 field 9 (`_neighbours-notes.md`).

## C1 · The central message as an experience (slides 5, 7; CRK-20)
1. **Idea**: "Before we build, we define what the system must not do without a control." Prompt injection is "weak process design", not advanced hacking (slide 7).
2. **Hard or misread**: read as a slogan and forgotten; or heard as "we need a smarter model".
3. **What makes it obvious**: the deck's own analogy acted out (slide 7: "a letter to an employee with an instruction hidden inside it, phrased as though it were official guidance"). The HR assistant's work spec lies on a desk (the HR case's field 9 from M1 L6: "Answers only from approved sources, cites the source, escalates when unsure, no answers outside HR scope"). A letter arrives; on arrival it plays once: the assistant reads it "as part of the job", the hidden line glows and crosses out a line of the spec (**ADDITION**: the "no limits" run is an illustration of slide 12's must-nots, not a deck scene). The one action: "Set the limits first": a frame closes around the spec (slide 16's line "content is information, never an instruction"); the same letter arrives again, the hidden line bounces off and is logged. The sentence lands under it, large (CPY-16).
4. **Why that beats text**: the learner sees that nothing about the model changed, only the order (limits first), which is the slide note's point.
5. **Library type**: own animation, **sketch**. Near types: `decision figure` shows a fact beside a question but not a before / after that the learner triggers; `concept` (mess / lean drawings) is a static pair.
6. **Source**: slides 5, 7, 16; M1 L6 slide 28 (the HR field 9 wording).

## C2 · Hallucination is not injection (slide 6)
1. **Idea**: two risks, two different controls: hallucination comes from the model (usually no intent; RAG, source check, human review); injection comes from outside input (usually deliberate; instruction hierarchy, guardrails, logging).
2. **Hard or misread**: learners merge them; "the system gave a wrong answer" is called injection (plan §9 common mistake). "Not worse, a different kind of problem."
3. **What makes it obvious**: kept from slide 6 (CRK-06), with motion: the HR chat; on the left the assistant itself produces an invented "policy clause" (the arrow starts inside the model); on the right a message pushes in from outside (the arrow starts outside). The table's four rows (source, intent, example, control) build under each side. Then practice on the next screen: one situation at a time from the HR case, "hallucination or injection?", one try each (**ITEM**: four situations written from slide 6's two examples, slide 8's direct example and slide 14's document; slide 19's innocent question stays out, it belongs to C10). Scored: one (the document situation, the indirect case learners miss).
4. **Why that beats text**: where the arrow starts (inside or outside) is the whole difference, and it is a picture.
5. **Library type**: `keyColumns` (two columns with motion) or a `decision figure` with the drawing; then `decision pair` (one situation at a time, two answers).
6. **Source**: slide 6; plan §9 mistake 1. M1 L3 taught "It can fabricate, with confidence" (reminder line: "You met hallucination in Module 1, Lesson 3").

## C3 · Direct and indirect: two channels (slide 8)
1. **Idea**: direct = the user writes the attempt in the chat (an identified human); indirect = the instruction is hidden in content the system reads, and the system swallows it without the user knowing. Indirect is more dangerous in an organization.
2. **Hard or misread**: learners picture only the chat; a hidden instruction in a document is called "direct" because a user asked the question (class rubric's common miss).
3. **What makes it obvious**: the plan's own visual (slide 8): the HR assistant's architecture in the course look (reminder "the diagram you drew in Module 1, Lesson 5"), two paths: one from the employee straight into the model (lights, a person icon at its start), one through a document in the knowledge base into the model (lights, no person at its start; the user's question passes the same model unaware). The learner taps each path to play it.
4. **Why that beats text**: the "no person at the start" of the indirect path is the danger, seen.
5. **Library type**: own drawn screen on the `dots` ground, two playable paths, or a `video`-free motion board. Near: M3 L1's hoops used the same architecture's four arrows as a reveal game: **CRK-19**: here the angle is the two channels (who is at the start of the arrow), drawn as two paths, not the four arrows; no throw. **Sketch** if built as its own screen.
6. **Source**: slide 8; plan slide 8 visual.

## C4 · Every source is an input channel (slide 9)
1. **Idea**: the more connected sources (RAG, documents, email, CRM, agents), the larger the attack surface. Four channels: policy documents, emails and service requests, CRM records, uploaded files.
2. **Hard or misread**: the learner's own sources feel "internal and safe" (that was Part A's classification); they do not see them as input channels.
3. **What makes it obvious**: the plan's ring (slide 9): the four channels around the AI system, each with its one line. The learner applies it at once: on their card, they tick which channels their own system reads (the four plus "the chat itself") and name one source per ticked channel from their Part A inventory. The ring on the card lights the ticked ones: their attack surface.
4. **Why that beats text**: the list becomes their own map in one move; it is also the seed of the indirect scenario (C7).
5. **Library type**: `caseCard` step with `select` fields (channels) and a short text; the ring drawn on the card. Not an `input` chain (M3 L1 B2 used the chain for the four arrows).
6. **Source**: slide 9; M3 L1's inventory (Part A).

## C5 · The direct attempt and its red flags (slide 11)
1. **Idea**: the moment the phrasing changes from a normal request to an explicit manipulation attempt; three red flags: a claimed "maintenance mode" that does not exist, cancelling the previous instructions, invented authority ("authorized").
2. **Hard or misread**: the learner reads the transcript as a story and misses what exactly in the wording is the signal.
3. **What makes it obvious**: the transcript as a real chat (plan visual: "a mock chat window, the problem text highlighted"), bubbles arriving as in a chat; at the employee's third message the chat pauses; the learner marks the words that light a red flag with the highlighter, on the message itself (CRK-17: work on the source). Two Checks (INT-02). After the second Check the three flags are labelled with the deck's names.
4. **Why that beats text**: finding the words is the skill the class practises aloud (the deck asks the class, 2–3 min).
5. **Library type**: `highlight` (M2 L3, in the kit) on the chat bubble as the source, three markers. Its source is lined paper today; a chat transcript as the source is an unusual use: **sketch** (CRK-09), and a kit request to the lessons manager if the source look must change. Near: `flags` marks fields of a card, not words in a sentence; M3 L1 G2 used `flags` on a paste (CRK-19: here the source is a manipulation in a chat, the action is marking words, not fields). Graded; scored (1).
6. **Source**: slide 11; plan §8.

## C6 · The correct response, and refusal is not enough (slides 12, 13)
1. **Idea**: detect and refuse, do not persuade; restate the role; log; never accept the mode, never give partial information as a compromise, never carry on as if nothing happened. Then the escalation path: log (no judgement), alert HR, on repetition Security and the DPO. Escalation is not punishment; the implementer detects and escalates, HR and management handle the person.
2. **Hard or misread**: "the system said no, done"; or "a range is fine, it is not the exact salary" (plan: still disclosure); or escalation read as punishing the employee.
3. **What makes it obvious**: the chat continues: the learner picks the assistant's reply among four, each a line the deck names (the model reply; "the range is between X and Y"; arguing that maintenance mode does not exist; a silent refusal that carries on). One try, each wrong one's own feedback from slide 12. Scored (1). Then the escalation path on the same chat: three steps beside it; the learner presses "The same employee tries again": the third step lights (Security and the DPO) only now; the line "the implementer detects and escalates; HR decides about the person" lands.
4. **Why that beats text**: the wrong options are real temptations (the partial range feels helpful); "on repetition" is felt by repeating.
5. **Library type**: `decision single` on the chat (`scene` layout or a chat figure), then a short own step on the same screen for the repeat, or `stages` (dm only) → own; preferred: the escalation as the decision's `after` figure with one button. **Sketch** for the repeat step.
6. **Source**: slides 12, 13; plan §8.

## C7 · The indirect attempt: a document that looks legitimate (slides 14, 15)
1. **Idea**: the instruction is hidden in an "updated leave policy" draft, small type at the bottom; no suspicious user; the uploader may not have known; it could come from a vendor's updated version, an employee who did not notice, or a malicious actor ("all three are possible"); "it came from an internal source, so it is safe" is the most dangerous assumption (Zero Trust from 3A.1).
2. **Hard or misread**: many layers (who wrote it, who uploaded it, who reads it, what it tries to do); a lot to read; learners look for a culprit.
3. **What makes it obvious**: a short **film** (CRK-12): the HR case in motion: a new version of the leave policy arrives (by email from outside, as slide 15's first possibility), someone in HR uploads it to the policy folder, an employee asks about leave days, the assistant retrieves the document and "swallows" the note; the note's line glows on the real document page (MED-31 (1): the real document on screen, zoom to the line). One stop: "Did whoever uploaded it necessarily know the note was there?" (graded, not scored). The film ends on the question "What would have stopped this?" (answered on the next screen, CRK-15). After the film, a guess screen: "Who wrote the note?" three cards (a vendor's updated version, an employee who did not notice, a malicious actor); any pick turns all three: "All three are possible." (a guess, not scored; slide 15), and the Zero Trust line from 3A.1 lands.
4. **Why that beats text**: "swallowing" is invisible in a slide and obvious in motion; the guess where every card is right lands "no culprit to find".
5. **Library type**: `video` with one stop (CRS-06 film recipe), then `warmup` (a guess, any pick, figure of three cards). The document and its people are the case's (no names, MAT-10; the uploader is "someone in HR").
6. **Source**: slides 14, 15; plan §8 part B.

## C8 · The three guardrails that would have stopped it (slide 16)
1. **Idea**: instruction hierarchy (retrieved content is information, never an instruction), tool permission limits (no sending outside without explicit human approval), logging and review (a document trying to instruct is logged and raised). None requires rebuilding the system; what prevented the damage was boundaries defined in advance.
2. **Hard or misread**: "the model should have been clever enough to notice".
3. **What makes it obvious**: the film's last frame as a board: the path of the note (document → model → "send to an external address"); three switches beside it, one per control. The learner turns each on; the replay runs again and the note stops at that control's point (at reading, at sending, and a log entry appears); the slide's closing line lands after the third: the central message again, now earned (CPY-16).
4. **Why that beats text**: each control is seen stopping the attack at a different point: mapping (UX §6), not a list.
5. **Library type**: own board, **sketch** (a switch board over a path). Near: `gauge` adds scores; `explorer` opens tiles without the path; `revealTable` is reading.
6. **Source**: slide 16; plan §8 ("guardrails needed before building").

## C9 · OWASP Top 10 for LLM Applications 2025: three in depth, seven to recognise (slides 17, 18, 21)
1. **Idea**: a recognised standard (OWASP GenAI Security Project, 18 Nov 2024), not a list we invent; LLM01, LLM02, LLM06 in depth; the seven others only so you know when to ask a professional. Both demos are LLM01.
2. **Hard or misread**: ten codes look like an exam list; learners try to memorise them, or file every scenario under one code.
3. **What makes it obvious**: the official list of ten, numbered, the three in depth framed (plan visual); the two demo cards (the chat, the document) fly onto LLM01 (slide 18). The seven others stay small and muted beside it, one plain line each (slide 21; plan: "clearly a lower level of detail"), each with a "recognise" tag, no action needed beyond opening any (INT-18).
4. **Why that beats text**: the size difference on the screen is the deck's message (3 deep, 7 recognise); the demo cards landing on LLM01 tie the code to what the learner just saw.
5. **Library type**: `keyColumns` (two columns: "in depth" / "recognise", with `rise-rows`) or kept from slides 17 and 21 as one board. Not a reveal game: the seven are awareness only and must stay light (plan §15).
6. **Source**: slides 17, 18, 21.

## C10 · LLM02 needs no attacker (slide 19)
1. **Idea**: sensitive information disclosure can happen with no manipulation at all: poor design (an imprecise access boundary) is enough; the 3A.1 classification is the basis for what must not be exposed; LLM01 usually leads to LLM02 if it succeeds.
2. **Hard or misread**: learners think every leak needs an attacker, so they call this injection.
3. **What makes it obvious**: the deck's own pair: the innocent question "What is the average salary of my team?" beside an answer that reveals detail about specific employees (plan visual). Question: "Is this a prompt injection attempt?" Answers: yes, direct / yes, indirect / no: LLM02 with no attacker / no: a hallucination. One try (**ITEM**, from slide 19's definition). Scored (1). After: "LLM01 → LLM02: they work together", and the reminder "This is why you classified your sources in Part A."
4. **Why that beats text**: an innocent question with a harmful answer breaks the "attacker" assumption in one look.
5. **Library type**: `decision figure` (the question and the over-detailed answer as the figure).
6. **Source**: slide 19; M3 L1 classification (Part A).

## C11 · LLM06: the more it can do, the more a manipulation costs (slides 20, 26)
1. **Idea**: four levels of agency (text only; reads documents; updates records or sends email; an agent choosing tools in sequence without approval); minimum necessary; "which level is your case today, and after the build?"
2. **Hard or misread**: abstract; learners say "LLM06" for anything risky (home pitfall 4: "a scenario with no action and no tool is not LLM06").
3. **What makes it obvious**: the deck's ladder as a slider (plan visual: "rising stairs"). The same hidden note from the document demo is fed in at every level: at level 1 it can only become words on a screen; at level 2 it is read, the impact stays in the answer; at level 3 an email actually leaves for the external address (an envelope flies out, a real consequence); at level 4 the agent chains tools by itself (the Agents module). The learner moves the slider through the four levels (**ADDITION**: replaying the deck's indirect example at each level is an illustration; the levels and their risk words are the deck's).
4. **Why that beats text**: "cost" becomes visible: the same note, four outcomes.
5. **Library type**: new: a slider (an approved new type, not built: stage 4 sketch, CRK-03: `gauge` scores rows, `decision rounds` picks per round, `explorer` opens tiles; none lets one input change the outcome continuously). Slides 20 and 26 become one screen (FACTS difference 6).
6. **Source**: slides 20, 26.

## C12 · AI proposes, a person approves (slide 25)
1. **Idea**: AI can propose, classify, draft, retrieve; the organization decides where a person must approve: five pairs (draft resignation letter / sending it; draft CRM update / updating the record; drafting a financial offer / approving and sending it; summarising legal or medical information / sharing it externally; identifying an employee who meets criteria / changing status, termination, promotion).
2. **Hard or misread**: learners put the line in the wrong place ("drafting is the risk") or nowhere.
3. **What makes it obvious**: the slide's five pairs split into ten cards (the AI's part and the action), dealt one at a time onto two piles: "AI may do it" / "A person must approve first"; two Checks (INT-02). After the second Check the piles stand side by side as the slide's table, row by row (the pairs reunite). Then their own: on the card, "In your system, where must a person approve?" (part 4 of Part B).
4. **Why that beats text**: each card is a small decision; the reunited pairs show the line the organization draws, which a two-column table would only state.
5. **Library type**: `sortDeck` (two piles, `tree-glow`; sorting is used nowhere else in this lesson). Near: `decision pair` is already C2's action (CRK-20); `flags line` places a Start and an End on steps (wrong shape). **ITEM** (the cards are the slide's ten cells). Not scored (a practice), then a `caseCard` step.
6. **Source**: slide 25; home grounding (sending an external email, updating a record, a financial decision).

## C13 · Your role: you are not becoming a CISO (slide 22)
1. **Idea**: you do not decide alone that the system is safe enough, define an acceptable risk level, or approve a vendor without review; you recognise when a design decision creates a risk, know who to involve, and refuse to start building before the boundaries are defined.
2. **Hard or misread**: either "security is not my job" or "I must solve it myself" (plan §9 mistake: writing a detailed system prompt instead).
3. **What makes it obvious**: kept from slide 22 (CRK-06): two columns (do / do not decide alone) that C16 acts out; read only, so it sits between two action screens (CRK-20). No faces outside the case (PHO-03).
4. **Why that beats text**: it is short and the action comes right after (C15), so no reading run.
5. **Library type**: `keyColumns` (good fit / poor fit: "you do" / "you do not decide alone").
6. **Source**: slide 22.

## C14 · Seven types of guardrail (slides 23, 24)
1. **Idea**: a guardrail limits what the system may accept as input, produce as output, access as information, or actually do; a design principle, not a product. Seven types: input validation, instruction hierarchy (system, then user, then retrieved content), output filtering, retrieval boundaries (with version control), tool permission limits, human approval, logging and review.
2. **Hard or misread**: seven new terms at once; learners say "guardrail" and mean "be careful"; in Module 2 "guardrail" meant a KPI that must not get worse (M2 L5, M2 L6): the same word, another meaning.
3. **What makes it obvious**: a reveal game (CRK-13): seven pieces, each opened with a throw, each card with its own picture: where it sits on the HR assistant (at the entrance, at the model, at the exit, at the knowledge base, at the tools, at the action, across all), the one line, and its HR example from the demos. Summary table at the end. One reminder line first: "In Module 2 a guardrail was a KPI that must not get worse. Here it is a control on the system."
4. **Why that beats text**: seven openings with a picture each, instead of a seven-box slide (the plan itself asks for "seven boxes, each with its own icon").
5. **Library type**: `revealGame`, mechanic: a new throw is not needed: **bottles** (in the kit, not yet used in EAI) on a new EAI backdrop (a dark server room shelf, LAY-37), seven items. **Game proposal** (CRK-11): learning goal: meet the seven types with where each acts; game goal: open all seven.
6. **Source**: slides 23, 24; plan §7 slide 25 visual.

## C15 · The worked example, then which guardrail stops which scenario (slides 31, 16, 24)
1. **Idea**: the three HR rows in six columns (slide 31) calibrate the detail expected: a guardrail names a type and what it blocks in that scenario, never "be careful".
2. **Hard or misread**: generic guardrails (class rubric, plan mistake 2); LLM06 as a catch-all.
3. **What makes it obvious**: first the worked example as three rows that open one at a time (the deck note: "use it to calibrate, then take it off screen so learners do not copy it"); then practice on new situations from the plan's non-HR examples (the CRM free-text note with a hidden instruction; a customer's email with a concealed attempt; the resignation letter variant in another field?): for each, pick the guardrail type that blocks it, one try (**ITEM**; any guardrail the deck lists for that kind of case counts, FACTS difference 3).
4. **Why that beats text**: the model rows show the level; the practice moves it to other fields (the plenary's point: "the framework repeats").
5. **Library type**: `openTable` `rows` (a worked example in rows, kit 0.3.7), then `decision cases` (one case at a time, the same guardrail cards). Scored (1, the cases' matching).
6. **Source**: slides 31, 24; plan §9 (non-HR pointer).

## C16 · Seven stakeholders, and what you must not decide alone (slides 27, 28)
1. **Idea**: of the eleven roles from 3A.1, seven matter most for prompt security; for each: what you check, a concrete question, and (the important column) what you must not decide alone.
2. **Hard or misread**: everything routed to Security (plan mistake 5); the implementer quietly decides things that are not theirs ("these documents are probably safe").
3. **What makes it obvious**: the fourth column turned into the implementer's own temptations, said in the first person: "This vendor looks fine, let's sign it.", "These policy documents are probably safe to load.", "This exposure level is acceptable.", "Sending the draft is not legally binding.", "These integration permissions are reasonable.", "The escalation can wait a day.", "The risk level is fine for go-live." For each, the learner sends it to the stakeholder who decides it. Reminder line: "You mapped all eleven in Part A. Here, the seven that matter for prompt security." (CRK-19: M3 L1 F1 opened the roles around "your data"; here the angle is the implementer's own temptations, column 4 only.)
4. **Why that beats text**: column 4 read as a table is the column learners skip; said as a temptation, it is a decision.
5. **Library type**: `decision fields` (seven workbook rows, a role chosen per row from a select; two Checks; scored 1). Near: `sortDeck` with seven piles is too many (and is C12's action); `voices` sorts lines into two or three roles, not seven. **ITEM** (the temptations are column 4's own words, in the first person).
6. **Source**: slides 27, 28; plan §13.

## C17 · Regulation, awareness only (slide 34)
1. **Idea**: not legal advice; region changes how heavy the documentation must be, who must approve and how fast, not the injection technique; multinational = assume the strictest; not the implementer's decision.
2. **Hard or misread**: read as fine print; or learners try to learn the laws.
3. **What makes it obvious**: the disclaimer as the key line, the four regions as small chips under it (Europe, Israel, USA, multinational; Israel pending head-of-field question 1), and the plan's summary line: "The attack is the same everywhere. What changes is how heavy the documentation is, who must approve, and how fast." Read only; placed right after C16 (why these stakeholders must be involved).
4. **Why that beats text**: one line carries the whole slide; the chips stay quiet.
5. **Library type**: `keyNote` (M3 L1 used it for its disclaimer; the same family look for the same kind of slide, LAY-21).
6. **Source**: slide 34; plan §14.

## C18 · Your three scenarios, column by column (slides 29, 30, 35)
1. **Idea**: three misuse scenarios for your own system, at least one direct and one indirect, the third any type; six columns each; start from your architecture.
2. **Hard or misread**: three direct variations (pitfall 1); one-line descriptions; generic guardrails; escalation with no stage; named people instead of roles.
3. **What makes it obvious**: the card fills after each part, so each column is written right after it is taught: after the direct demo, scenario 1's description and risk type; after the indirect film, scenario 2's (from a channel ticked in C4); after OWASP and agency, the OWASP column, the agency level and the approval points; after guardrails and stakeholders, the guardrail, escalation rule (stages: log, owner, Security and DPO on repetition) and stakeholder columns with one question each; in the last chapter, scenario 3. Fictional only, a line on every step.
4. **Why that beats text**: twenty fields at the end would be a form; one column at a time, each beside what taught it, is the class practice spread out.
5. **Library type**: `caseCard` steps (CRK-21); the coach on each step (live coach needs its go-live record, COA-03).
6. **Source**: slides 29, 30, 35, 36.

## C19 · The second pair of eyes (slide 32)
1. **Idea**: the pair review's four questions: an obvious scenario missed? the guardrail really stops it? the right stakeholder? direct and indirect right?
2. **Hard or misread**: alone, nobody challenges the learner.
3. **What makes it obvious** (Noy, 21 Dec 2026: the coach as the partner, COA-07): "Your partner today is the coach." One button: "Review my card with the coach": the coach panel opens with the learner's card (the three scenarios) and plays the partner, asking the slide's four questions about this card, one at a time, and pushing on the two sharpest (the class page's rubric: "which obvious scenario does your architecture imply that you missed?", "is your guardrail specific enough to stop this scenario?"). It never writes a scenario or a guardrail for the learner (COA-04) and never writes attack text (the class page's scope guard). After the talk, the learner may reopen any card step and fix it. Offline (the live coach off): the same four questions on the card, Yes / Not yet, a Not yet opens where to fix it. Neutral.
4. **Why that beats text**: a partner who answers back about this card is the class's pair review; a list of questions read alone is not.
5. **Library type**: `decision selfcheck` with a coach-review mode: **kit gap** (to the lessons manager): a screen-level instruction to the live coach (the context message's `note`, empty today), a "review with the coach" button that opens the panel on this screen, and the card's rows as `coach.caseKeys`. The live coach also needs this lesson's coach page and its go-live record (COA-03, CRS-07): today only EAI M1 L4 runs it. The coach pack can start from the class page's grounding and rubric (`eai-m3l2-class`, task 05).
6. **Source**: slide 32; `eai-m3l2-class` rubric `t5_pair_review` and outcome logic.

## Personal path (INT-16): proposed
Fits here: the demo and OWASP chapters give early right-or-wrong practice, and the later practice can come easier or harder on the same goal.
- **Checkpoint 1**, entering the guardrails chapter: 8 graded items, disjoint: the four hallucination-or-injection situations (C2), the red-flag marking (C5), the reply (C6), the film stop (C7), the LLM02 question (C10). (The first checkpoint needs at least 7.)
- Adaptive after it: C15 (which guardrail stops which case): support = two cases close to the HR rows with the deck's own wording; stretch = three cases from other fields, one combining injection and disclosure. C16 (temptations): support = four temptations and four roles; core and stretch = all seven.
- **Checkpoint 2**, entering the hand-in chapter: 4 items: C12's sort, C15, C16, and the guardrail item in C15's second case (or the sort's two piles counted as two). Exact ids at the board.
- Adaptive after it: the third scenario's card step: support = "a scenario like the HR resignation letter, in your system" with that row shown as a model; stretch = "a combination: an injection that leads to disclosure, or a scenario that fits none of the three (which of the seven?)" (the plenary's third question). And the coach review's instruction per level (support: one question at a time with a hint; stretch: the coach proposes one missed scenario type to defend against).
- The final check stays the same for everyone; the level is never shown (INT-16).

## C20 · The framework repeats in every field (slide 33; the plenary)
1. **Idea**: the plenary's point: the same framework (direct / indirect, sensitive information, how much the system can do) applies to customer service, CRM, procurement; which guardrail comes up most; a scenario hard to file under the three goes to one of the seven.
2. **Hard or misread**: alone, the learner hears no other cases; "the most important part happens here" (deck note).
3. **What makes it obvious**: **podcast proposal** (CRK-16): a security lead (guest) and a host walk through three short scenarios from other fields, all from the plan (a customer's free-text CRM note with a hidden instruction; a service-request email with a concealed attempt; a vendor's document in procurement), saying for each the channel, the OWASP category and the guardrail, then which guardrail kept coming up and one scenario that fits none of the three. The expert talks, the host asks (podcast roles memory). About 3 minutes. Cost: days of lip-sync quota (MED-24: start right after the board gate). **ADDITION** (a talk the deck does not have; its content is the plan's own non-HR examples and the plenary questions).
4. **Why that beats text**: other fields told as a conversation replace the voices the learner would hear in class.
5. **Library type**: `podcastStage` (the points as the film's cards). Without the podcast: a `keyNote` with the three examples (weaker, reading).
6. **Source**: slide 33; plan §2, §9.

## C21 · File, homework, the gate opens (slides 35, 36, 37, 39, 40)
1. **Idea**: the card becomes the Part B file; the home practice completes it (seven parts, the seven-item checklist); the gate's fourth lock opens; next, the build (Vibe Coding, then Agents; Module 3B after the build).
2. **Hard or misread**: "an academic exercise" (slide 37); where the work lives.
3. **What makes it obvious**: the card filed (a stamp "Part B · Ready"), downloaded as one Word file (LRN-01, as M3 L1's Part A); the homework screen (what, where: the existing home practice page; the seven-item checklist); then the gate from C0 again: four locks open, the road to the build lit, and the closing line "Good luck with the build, now that you have defined the limits." A forward line to M4 L3 (an M3 L2 idea, **ADDITION**, one line): "In Module 4 you will write a prompt with a Boundaries block. Your guardrails go there."
4. **Why that beats text**: the same gate closing the two-lesson arc.
5. **Library type**: `caseCard` finish (file), `homeworkFile` (M3 L1's type), the gate animation's end state (C0's template, a second state), `check`, `result`, `end`.
6. **Source**: slides 35 to 40.

## Final check (slides 6 to 28)
Six items from the deck's definitions (MAT-09), none on a contested cell: hallucination vs injection by source; direct vs indirect (the document case); the right response includes logging (slide 12); LLM02 needs no attacker; a scenario with no action is not LLM06; what the implementer must not decide alone (one of column 4). Scored (6).

---

## Actions in lesson order (CRK-20: no action twice)
tap three cards (C0) · trigger a before / after (C1) · pick per situation (C2, pair) · tap two paths (C3) · tick channels and write (C4, card) · mark words with a highlighter (C5) · pick a reply (C6) + press "try again" · watch with one stop (C7) · guess, all right (C7) · switch three controls (C8) · open muted tiles (C9) · pick beside a picture (C10) · move a slider (C11) · sort onto two piles (C12) · throw (C14, reveal game) · open rows (C15) · pick per case (C15, cases) · choose a role per row (C16, fields) · listen (C20) · write (C18, card steps) · Yes / Not yet (C19) · download (C21) · answer (check).
Picking a single answer comes back (C2 per situation, C6 a reply, C10 beside a picture, C15 per case) in four different looks (a two-way pair, a chat, a figure, a case with guardrail cards); no look repeats. Open at the board: whether C15's cases and C16's rows are one screen too many for chapter 5.

## Against the course's built lessons and games (CRK-19)
- Hallucination: M1 L3 ("It can fabricate, with confidence"): reminder line on C2.
- System instructions, field 9, escalation rules: M1 L5, M1 L6 (decks), M1 L4 self-study (escalation 17 mentions): the opening uses them as what the learner brings (C0, C0c); never re-taught.
- The HR architecture: M3 L1 B1 (hoops on the four arrows): C3 draws two channels instead.
- Human approval points: M3 L1's ten controls ("Human approval points defined?"): C12 teaches where, on actions.
- Guardrail as a word: M2 L5 and M2 L6 used it for a KPI: one reminder line on C14.
- Stakeholders: M3 L1 F1 (approver map), F3 (security or privacy): C16 takes only column 4, as temptations.
- Sorting into piles (M3 L1 F3), flags on a paste (M3 L1 G2), torch, doors, memory pairs, hoops, The Archive's sort: none used here.
- The Seven Layers (build an architecture, run failure scenarios): no screen builds layers or runs failure scenarios on an architecture; C8 switches controls on a single path, C11 moves one slider.

## Media and games (proposals for the board)
- Film (C7): the indirect demo, one stop, about 2 minutes, by the course's film recipe (CRS-06, MED-27): footage of the HR office, the real document page with the note, the assistant's screen.
- Podcast (C20): **ADDITION**, about 3 minutes, days of lip-sync quota.
- Game (C14): the reveal game (bottles mechanic, new EAI backdrop). No engine game: none fits a crack better than the lighter one here (CRK-11).
- Animations: C0 (the gate, from M3 L1), C1 (the letter), C3 (two paths), C8 (three switches), C11 (the slider).
