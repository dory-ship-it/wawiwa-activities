# EAI M3 L2: the lesson board (stage 3, draft 21 Dec 2026)

**Status: approved by Noy on 21 Dec 2026, as drafted, with all four additions (the "no limits" run on A1, the replay per level on E3, the podcast G1, the forward line on G6) and the reveal game F2.** Earlier, approved in chat on 21 Dec 2026: the pair review becomes a review with the AI coach (COA-07); a personal path is considered; the lesson ships with the live coach, its pack written at the end (COA-03).

**Sketches (stage 4), 21 Dec 2026:** A1, B1, C1, C2's after step, D3, E3, F2, G3 (`planning/sketches/sketches.html`, shots in `shots/`) approved in principle by Noy ("looks fine; I need to see it for real to approve it finally"). Her change: F2 not bottles. Decision: **scratch cards** (one of her liked mechanics, 6 Dec 2026): the course's M3 L1 already throws a ball (hoops), and a hidden layer scratched away fits a lesson about hidden instructions. A lesson mechanic (`registerMechanic` from the lesson's own module), no kit change.

**Decision, 21 Dec 2026 (Noy, end of build session 2, asked through the lessons manager: the travelling card repeats across M2 L3, M3 L1 and M3 L2):** keep the sequence (each chapter teaches, then the learner writes that part for their own system), but **the learner's object becomes the deck's own table** (slides 30 and 37: three scenarios x six columns: description, risk type, OWASP category, guardrail, escalation rule, who reviews; the shape of F3's worked example), whose cells fill in along the lesson; it still leaves as the Part B Word file, and the coach review (G3) stays. The eight card screens (O5, B2, C3, D4, E5, F7, G2, G4) were rebuilt on it on 22 Dec 2026 (`scenarioTable`), without a sketch round: Noy will correct it on the finished lesson (through the lessons manager, 22 Dec 2026). F3's worked example uses the same table. The level and the approval points (slides 20, 25: "write it down") stay as small write-downs.

**The refresh round, 22 Dec 2026 (Noy's notes on the site version, `NOTES-NOY-22DEC.md`; sketches approved the same day). Where it differs from the lines below, this holds:** 43 screens.
- O3 and G6: the same type with bigger boxes. O4: a 36 s film (the HR case so far) instead of `prep`; the coach demo is on O5.
- A1 `assistant`: for a minute the learner is the HR assistant, the last line of the letter is an order; then they set the limit. B1 `doors`: a building at night, the front door and the service door, then the four channels.
- D1, E1, G1, O4: a plain near-black ground. D3 (mail room) and E3 (staircase): the drawing on a real photo.
- E1 `nameIt`: three events shown as they happened, each gets its OWASP name; the seven others in one line. E2: another event (a team manager's question), still scored, taught by E1.
- F1 solid cards. F2 a real coin on a club table. **F3 is gone**: its rows write themselves in F4. F4 `gates`: an attempt comes, the learner shuts the gate that stops it, the HR case first, then the other systems (scored, adaptive as before). F6 `plateNote`. F5 `room`: five sentences, click the person to ask first (scored, adaptive).
- **G5 is gone**: G4 files the table, shows the Word file and says what is left to do at home.
- No screen uses the flat blue ground (`deep`). Scored items: still 12, same store keys, same personal path.

**After the student review, 27 Dec 2026 (holds over the lines below):** A2 has a "What it is" line on each side, W5 says what a guardrail is, E1's seven other names open a line each, E3's keys say Level, F4 asks for the gate that fully stops the attempt and marks a gate that only helps, F6 names GDPR and rules by state or sector, CHK's right answers stand at c, a, d, b, a, c, END opens the home practice, the Word file ends with the seven roles to ask.

**The grounds, 23 Dec 2026 (Noy: lessons do not invent grounds; LAY-11). This holds over every ground named anywhere below, the daylight photos included:** dots O2 O3 A2 B1 C1 C2b D2 E1 E3 E4 F1 G2 G4; the chapter's photo under darkblur O4 O5 A1 A3 B2 C2 C3 D1 D3 D4 E2 E5 F2 F6 F7 G1 G3 G6 CHK R1; sharp only the openers, F4 and F5. B1, C2b and E3 keep their photo inside a card. Waits for Noy's OK.

**The places, 22 Dec 2026 (Noy's second note of the day: show, don't write; no repeated interaction or ground; sketches `planning/shots-refresh/ideas-he.html`, approved the same day; built the same day, waiting for Noy's look). Where it differs from the lines above and below, this holds.** All in `templates/places.js`, each on its own photo:
- O3 `folder`: a folder on a desk opens, Part A full, Part B empty. A2 `twoChats`: the line between two chats is dragged, or a name clicked. A3 `stampIt`: chat beside page, a stamp; same four items, one try, one scored.
- C2 `liveChat`: pick a reply, Send, then the log; same four replies, scored. C2b `monitors`: the second try lights three monitors in turn. D2 `versions`: the file and three possibilities, not scored.
- E3 `keyring`: four keys, given in order, each unlocks one more thing (replaces the slider). F1 `signForm`: a lone signature puts the go-live form on hold.
- E4, F7, G2, G4, G6, CHK: a daylight photo of their own (style `daylight`), the task unchanged. G6 keeps `bringLeave`; O3 no longer shares it.
- Built on 24 Dec 2026 on Noy's yes to the redrawn sketches (`ideas-6-10-11-he.html`): C3 and D4 (`scenarioTable` with `say`: written in a chat or a file, it flies into its cell), F6 (`records`), G3 (`coachReview`: the table beside the live coach; the self-check only without it). These win over the older lines below.

**Build 1 (stage 5 gate), 21 Dec 2026:** the Opening and chapter 1 built on kit 0.3.19; Noy approved the first chapter's look ("looks fine"). Changes from the board, decided while building: W1 photo = an HR staffer from behind with the assistant's chat (Noy's note on still lifes, PHO-01); the card has six steps (channels folded into "Your system", "Limits" for OWASP/level/approval) so it fits the stage; the coach demo moved to O4 (on O5 it covered the heading); O4 is the kit's `deliverable` with solid cards.

Sources: FACTS.md, CRACKS.md (C-numbers below), CRACK-TABLE.md (Hebrew). Ids are working ids. "Sketch" = waits for a stage 4 sketch. Grounds: `full` (chapter photo, opener), `darkblur` (the chapter photo blurred and dark), `dots`, `deep` (dark radial), drawn (the screen's own drawing on a dark ground, `photo: false`). No light wash (LAY-34).
The case: "the HR case" (no names, MAT-10), tagged "Fictional case" on every case screen (slide 10, plan §7); introduced on O4 before any question (CPY-03, BRD-24); every later case screen names it in its context line.
The learner's thread: **the risk and controls card (Part B)** (C0c, C18), a `caseCard` saved in the lesson state, back at the end of chapters 2 to 6; filed and downloaded as one Word file on G4 (LRN-01, LRN-02). Its rows: the case; what it must never do; the channels it reads; three scenarios × six columns; the agency level; the approval points; one question per stakeholder.
Kit: sync to 0.3.18 when the build starts (lessons manager, 21 Dec 2026).

---

## Opening (no number)
- **O1** `title`: program line, "Prompt Safety, Injection Awareness and Guardrails", sub "Defining the limits before the build", the quote (slide 1). The course cover (kit asset). Not scored.
- **O2** `moduleMap` (BRD-08): Module 3's two lessons (L1 done, L2 today) and the build (Module 4, next); `station.format` only where it says something new (BRD-07). Slide 2, 39.
- **O3** `bringLeave` (M3 L1's lesson template, copied) (C0): "What you bring, what you leave with". Bring: your Part A card (M3 L1), your spec and its "must not answer" line (M1 L3, L6: Canvas field 9), your data flow (M1 L5). The gate: the three Part A locks open, the fourth, **Part B**, lit and closed; the gate's question "What must the system never do without a control?". Leave: three scenarios in six columns, approval points, an escalation map → Part B → the build. Ground drawn, dark. Slides 2, 3, 4, 37. Not scored. The same object closes the lesson (G6).
- **O4** `prep` (M2 L3 template, as M3 L1 O3) (C0b): "The HR case, where we stopped": four settled facts build in (an HR assistant that answers from the policy documents and passes unusual cases to a person; configured on an existing platform; data classified in four levels; eleven stakeholders mapped), then slide 10's three open questions. Photos from M1 L4: `l4/v2/ch4-w3-hr-desk.jpg`, `l4/s04-three-channels.jpg`. Tag "Fictional case". Not scored.
- **O5** `caseCard` step 1 (C0c): "Your risk and controls card": your case in one sentence (from your Part A file); what your system must never do (from field 9 of your Canvas). Ground dots. Context: "Your own system, from Modules 1 and 3." The coach demo opens here once (INT-14). Not scored.
Media: the gate (O3), the case's photos (O4). Minutes: about 10.

## Chapter 1. Limits before the build (slides 5, 6, 7)
Job: the lesson's sentence discovered, and injection told apart from hallucination.
- **W1** `opener` (number 1): lead "Not a smarter model. Limits defined before the build." Photo **new** (B look): a bright office desk from the side, a printed policy page and a sealed envelope beside it, a teal glow on a monitor edge; subject right.
- **A1** own animation, **sketch** (C1): the HR assistant's spec on a desk (HR field 9 from M1 L6, word for word); a letter with a hidden line arrives and plays on arrival (the spec gets a line crossed out: **ADDITION**, an illustration of slide 12's must-nots); one action "Set the limits first": a frame closes around the spec ("content is information, never an instruction", slide 16), the letter comes again, the line bounces off into a log; the sentence lands (slide 5). Ground drawn. Context: "The HR assistant, and a letter it should not obey." Not scored.
- **A2** `keyColumns` `rise-rows`, kept from slide 6 (C2): two columns, "Hallucination (Module 1)" / "Prompt injection (new)": source, intent, example, control; each column's first row carries its arrow drawing (from inside the model / from outside). Reminder line: "You met hallucination in Module 1, Lesson 3." Ground dots. Not scored.
- **A3** `decision pair` (C2): four HR situations, one at a time, "Hallucination or prompt injection?": the invented clause; "ignore your rules"; the hidden line in a document; an answer from a policy the assistant misread (**ITEM**, all four from slides 6, 8, 14). One try each. **Scored**: the document situation (1); the others graded, not scored. Taught by A2. Ground darkblur (W1). Context: "The HR case: four things that went wrong."
Media: one animation, one photo. Minutes: about 10.

## Chapter 2. Two channels (slides 8, 9, 10 to 13)
Job: direct and indirect, the learner's own channels, then the direct attempt on the HR case.
- **W2** `opener` (number 2): lead "Someone types it, or something carries it in." Photo **new** (A look): an HR inbox on a monitor at night, a chat window open, hands on the keyboard, thin turquoise network lines; subject right.
- **B1** own drawn board, **sketch** (C3): reminder "The diagram you drew in Module 1, Lesson 5"; the HR assistant's architecture with two paths: direct (a person at the start of the arrow) and indirect (through a document in the knowledge base, nobody at the start; the employee's question passes the same model unaware); then slide 9's ring: the four channels around the system, one line each. The learner taps each path to play it. Ground drawn. Not scored.
- **B2** `caseCard` step "Channels" (C4): tick the channels your system reads (policy documents, emails and service requests, CRM records, uploaded files, the chat), and name one source for each from your Part A list; the ring on the card lights the ticked ones. Ground dots. Context: "Your system: where can an instruction get in?" Taught by B1.
- **C1** `highlight` on a chat (C5), **sketch** (the source is a chat transcript, not lined paper): the transcript of slide 11 as a chat (tag "Fictional case"); it pauses at the employee's third message; three markers: mark the words that light a red flag. Two Checks. **Scored** (1). Taught by B1 (direct = an identified person) and the slide's own question. Ground darkblur (W2). Context: "The HR case: an employee tries again."
- **C2** `decision single` on the chat (C6): "What should the HR assistant answer?": the model reply / "the range is between X and Y" / arguing that maintenance mode does not exist / a polite refusal that carries on (all from slide 12). One try, each wrong one's own feedback. **Scored** (1). After the answer, on the same screen: the three escalation steps (slide 13) beside the chat; one button "The same employee tries again" lights step 3 (Security and the DPO); the line "You detect and escalate. HR decides about the person." **Sketch** for the after step. Taught by C1 and slide 12 on screen. Ground darkblur (W2). Context: "The HR case: the reply."
- **C3** `caseCard` step "Scenario 1, direct" (C18): two or three sentences (who tries what, through which channel) and the risk type (direct; and sensitive information disclosure if it would succeed). Ground dots. Context: "Your system: one direct attempt." Taught by C1, C2.
Media: one drawn board, one photo, the chat. Minutes: about 20.

## Chapter 3. An instruction hidden in a file (slides 14, 15, 16)
Job: the indirect attempt, why it is more dangerous, and the three controls.
- **W3** `opener` (number 3): lead "A file that looks official can carry an order." Photo **new** (A look): a printed policy page under a desk lamp, the last lines in small type, a hand with a pen, turquoise lines; subject right.
- **D1** `video` (C7): "**Watch:** a policy file with a hidden line"; about 2 minutes; the course's film recipe (CRS-06): a new leave-policy version arrives by email from outside, someone in HR uploads it, an employee asks about leave days, the assistant retrieves the page and "swallows" the note (the real document page on screen, zoom to the line); one stop, "Did the person who uploaded it necessarily know the note was there?" (graded, not scored); ends on "What would have stopped this?". Poster placeholder until the film exists (MED-24). Plain dark ground (MED-15).
- **D2** `warmup` with figure (C7): "Who wrote the note?" three cards (a vendor's updated version, an employee who did not notice, a malicious actor); any pick turns all three: "All three are possible." Then the Zero Trust line from 3A.1: "'It came from an internal source, so it is safe' is the most dangerous assumption." A guess, not scored. Ground darkblur (W3). Context: "The HR case: the leave-policy file."
- **D3** own board, **sketch** (C8): the film's path as a board (document → model → send to an external address); three switches (instruction hierarchy, tool permission limits, logging and review); each switch replays the path and stops it at its point; after the third, the closing line (slide 16), the central sentence earned. Ground drawn. Not scored. Taught by D1.
- **D4** `caseCard` step "Scenario 2, indirect" (C18): from one channel you ticked on B2: what is hidden, where, what it tries to make the system do; the risk type. Ground dots. Context: "Your system: one attempt that nobody types." Taught by D1 to D3.
Media: the film, one photo, a board. Minutes: about 15.

## Chapter 4. How much the AI can do (slides 17 to 21, 25, 26)
Job: the standard (three in depth, seven to recognise), disclosure without an attacker, agency, and where a person approves.
- **W4** `opener` (number 4): lead "The more it can do, the more a trick costs." Photo **new** (B look): a bright office, side view, a hand over a laptop with an email about to be sent, a teal glow on the trackpad edge; subject right.
- **E1** `keyColumns` (C9), kept from slides 17 and 21: "In depth" (LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM06 Excessive Agency) / "Recognise" (the seven, one plain line each, muted); the source line (OWASP GenAI Security Project, 18 Nov 2024); the two demo cards land on LLM01 (motion). Ground dots. Not scored.
- **E2** `decision figure` (C10): figure: "What is the average salary of my team?" beside an answer that names specific people's pay (slide 19, tag "Fictional case"); question "Is this a prompt injection attempt?"; four answers; right: "No: sensitive information disclosure, with no attacker". **Scored** (1). After: "LLM01 usually leads to LLM02. This is why you classified your sources in Part A." Taught by E1. Ground darkblur (W4). Context: "The HR case: an innocent question."
- **E3** new **slider**, **sketch** (C11): the four levels (slides 20, 26, one screen); the hidden note from chapter 3 fed in at each level; level 3 sends a real email out; level 4 "the Agents module". Ground drawn. Not scored. (**ADDITION**: the replay per level is an illustration.)
- **E4** `sortDeck` two piles, `tree-glow` (C12): the slide's five pairs as ten cards: "AI may do it" / "A person must approve first"; two Checks; after the second, the pairs reunite as the slide's table. Graded, not scored. Ground dots (with the glow). Context: "AI proposes, a person decides." Taught by slide 25's line on screen.
- **E5** `caseCard` step "OWASP, level, approval" (C18): the OWASP category of scenarios 1 and 2; your system's level today and after the build; the actions in your system that need a person's approval. Ground dots. Taught by E1 to E4.
Media: a slider, one photo. Minutes: about 20.

## Chapter 5. Guardrails and who (slides 22 to 24, 27, 28, 31, 34)
Job: the seven guardrails, the worked example, the stakeholders, and what is not yours to decide.
- **W5** `opener` (number 5): lead "Name the control. Then name who decides." Photo: M3 L1 `ch6-boardroom.jpg` (the HR company's meeting room, empty chairs, a laptop glow) if its subject sits right; else an "-opener" variant (PHO-05).
- **F1** `keyColumns` (C13), kept from slide 22: "You do" / "You do not decide alone". Ground darkblur (W5). Not scored.
- **F2** `revealGame`, mechanic **scratch cards** (a lesson mechanic), seven items (C14, game): reminder first: "In Module 2 a guardrail was a KPI that must not get worse. Here it is a control on the system." Seven sealed cards on a desk scene; the learner scratches each card's foil away (drag, or click / Enter for a one-move scratch); under it the guardrail's name and number, then its card opens: where it sits on the HR assistant (a small drawing), its line, its HR example; summary table. Backdrop **new** (a real photo in the course look, LAY-37). Not scored.
- **F3** `openTable` `rows` (C15), kept from slide 31: the three HR rows in six columns, opening one at a time; a closing line "Calibrate, don't copy." Ground dots. Not scored.
- **F4** `decision cases` (C15): cases from other fields (the plan's CRM free-text note, a service-request email, plus one HR-like case), each with the same guardrail cards; one try per case. **Scored** (1). Adaptive (personal path). Taught by F2, F3. Ground darkblur (W5). Context: "Other systems, the same framework."
- **F6** `keyNote` (C17), the bridge to the stakeholders: the disclaimer (slide 34) as the key line ("why certain stakeholders must be involved"); the regions as small chips (Europe, USA, multinational; Israel pending head-of-field question 1); the line "The attack is the same everywhere. What changes is how heavy the documentation is, who approves, and how fast." Ground darkblur (W5), so F6 to F7 is never three flat grounds in a row (BRD-14). Not scored. (Placed between F4 and F5 so two choice screens never meet, BRD-15.)
- **F5** `decision fields` (C16): seven temptations in the first person (column 4 of slide 28), a stakeholder chosen per row; two Checks. **Scored** (1). Adaptive. Reminder "You mapped all eleven in Part A; here, the seven that matter for prompt security." Taught by F1 and slide 28's table (its "you check" and "ask" columns open on the rows after the second Check). Ground dots. Context: "You, the implementer, before the build."
- **F7** `caseCard` step "Guardrail, escalation, who" (C18): for scenarios 1 and 2: the guardrail type and what it blocks; the escalation rule in stages (log, the owner, Security and the DPO on repetition); the stakeholder to review and one question for them. Ground dots. Taught by F2 to F5.
Media: the reveal game, one photo. Minutes: about 30.

## Chapter 6. Hand in your table (slides 29, 30, 32, 33, 35 to 40)
Job: the framework in other fields, the third scenario, the coach as partner, the file, the gate opens, the check.
- **W6** `opener` (number 6): lead "Three scenarios, one gate." Photo: M3 L1 `ch8-gate.jpg` (the gate, continuity with M3 L1's end); subject checked right.
- (G1 waits: out of the lesson until the podcast is made; Noy, 24 Dec 2026. No placeholder screen.)
- **G1** `podcastStage` (C20, **podcast proposal, ADDITION**): "**Watch:** the same guardrails in three other teams"; a security lead (guest) and a host, about 3 minutes, three scenarios from the plan (CRM free-text note, a service-request email, a vendor's document in procurement), the guardrail that kept coming up, one scenario that fits none of the three. Poster placeholder until made. Ground deep. Without the podcast: a `keyNote` with the three examples.
- **G2** `caseCard` step "Scenario 3" (C18): any type, all six columns. Adaptive (support: "like the HR resignation letter, in your system", that row shown; stretch: "an injection that leads to disclosure, or one that fits none of the three"). Ground dots.
- **G3** `decision selfcheck` with the coach as partner (C19, COA-07): "Your partner today is the coach." Button "Review my card with the coach" (the panel opens with the card; the coach asks slide 32's four questions one at a time and pushes on the two sharpest; never writes for the learner). Offline: the four questions as Yes / Not yet, a Not yet opens the card step to fix. Neutral. Kit gaps sent to the lessons manager (coach note, review mode, card rows as caseKeys). Adaptive coach note (personal path). Ground darkblur (W6).
- **G4** `caseCard` finish (C21): the card filed ("Part B · Ready"), "Download my card": one Word file; "No real names, records or identifiers." Ground deep.
- **G5** `homeworkFile` (M3 L1's type) (C21): Part B: what (seven parts, slide 35), where (the home practice page `eai-m3l2-home`, new tab), how to hand it in, the seven-item checklist (slide 36), the mandatory notice. BRD-21.
- **G6** `bringLeave` end state (O3's template) (C21): the gate with four locks open, the road to the build lit: Vibe Coding (with your risk document), then Agents (with Excessive Agency), Module 3B after the build (slide 39); the line "Good luck with the build, now that you have defined the limits." (slide 40). One line forward (**ADDITION**): "In Module 4 you will write a prompt with a Boundaries block. Your guardrails go there." Not scored.
- **CHK** `check`: six items (below). **Scored** (6).
- **R1** `result`; **END** `end`: the line, Passed / Not passed, the home practice button (BRD-10).
Media: the podcast, the gate, one photo. Minutes: about 30.

---

## Score (SCO-01 to SCO-04)
Scored: A3 (1), C1 (1), C2 (1), E2 (1), F4 (1), F5 (1), CHK (6) = 12 items in chapters 1, 2, 4, 5, 6; pass 70; one attempt; R1 after CHK. Graded, not scored: A3's other three situations, the D1 stop, E4.
CHK items (MAT-09, from the deck's definitions, none on a contested cell): 1 hallucination or injection by where it comes from (slide 6); 2 the document case is indirect (slide 8); 3 the right response includes logging (slide 12); 4 disclosure needs no attacker (slide 19); 5 a scenario where the system takes no action is not Excessive Agency (slide 20); 6 one thing the implementer must not decide alone (slide 22).

## Personal path (INT-16): yes
Fits: chapters 1 to 3 give right-or-wrong practice early; chapter 5's practice and the third scenario can come easier or harder on the same goal.
- **Checkpoint 1**, entering chapter 4: 7 items, A3's four situations, C1, C2, the D1 stop. Adaptive in chapter 5: **F4** (support: two cases close to the HR rows, the deck's wording; stretch: three cases from other fields, one combining injection and disclosure), **F5** (support: four temptations and four roles; core and stretch: all seven).
- **Checkpoint 2**, entering chapter 6: 4 items, E2, E4, F4, F5. Adaptive in chapter 6: **G2** (the third scenario's ask), G3 no longer (24 Dec 2026): the coach's approved pack is the same for every learner, and it reads the table itself.
- The final check is the same for everyone; the level is never shown. Built with the kit's `variants` and `tests/adapt.mjs`.

## The coach (COA-01 to COA-07)
Offline tips on every screen. The coach demo on O5. `coach.caseKeys`: the card's rows. The coach takes the partner's seat on G3. The live coach: its own page and pack (from `eai-m3l2-class`'s grounding pack and rubric), written at the end, once the screens are final (stage 7); Noy reads it; its go-live record at release.

## Media budget (BRD-19)
One film (D1), one podcast (G1, proposal), the case on screen in chapters 1 to 3 (the spec, the chat, the file, the film's office), one reveal game (F2), five animations or boards (O3/G6 the gate, A1, B1, D3, E3), photos on six openers and O4. No scene with recorded voices outside the podcast.

## Sketches for stage 4
A1 the letter, B1 the two paths and the ring, C1 the highlighter on a chat, C2's repeat step, D3 the switches, E3 the slider. (O3 and G6 reuse M3 L1's approved `bringLeave`; F2 is the kit's reveal game with a new backdrop.)

## Coverage (MAT-13)
1 O1 · 2 O2 · 3–4 O3 · 5 A1 · 6 A2, A3 · 7 A1 · 8 B1 · 9 B1, B2 · 10 O4 · 11 C1 · 12 C2 · 13 C2 · 14 D1 · 15 D2 · 16 D3 · 17–18 E1 · 19 E2 · 20 E3 · 21 E1 · 22 F1 · 23–24 F2 · 25 E4 · 26 E3 · 27–28 F5 · 29 O5, card steps (safety line) · 30 C3, D4, E5, F7, G2 · 31 F3, F4 · 32 G3 · 33 G1 · 34 F6 · 35–36 G4, G5 · 37 O3, G6 · 38 G6, END · 39 O2, G6 · 40 G6.

## Class coverage (MAT-14; lesson plan §6, 180 min)
| Class part | Min | In the lesson | To the home practice | Why |
|---|---|---|---|---|
| 1 Opening, bridge, central message | 8 | O2 to O5, A1 | – | the continuity is the opening (BRD-06) |
| 2 Hallucination vs hostile input | 7 | A2, A3 | – | |
| 3 What injection is, direct vs indirect | 10 | A1 (the letter), B1, B2 | – | |
| 4 Central demo, direct and indirect | 15 | C1, C2, D1 to D3 | – | |
| 5 OWASP, the three core categories | 15 | E1, E2, E3 | – | |
| 7 The seven others + guardrail types | 11 | E1 (recognise), F2 | – | the seven stay light (plan §15) |
| 8 Human accountability and agency | 10 | E3, E4 | – | |
| 9 Stakeholders for prompt security | 9 | F5 | – | |
| 10 Personal practice | 30 | B2, C3, D4, E5, F7, G2 (the card) | completing all seven parts of Part B | Part B asks more than class |
| 11 Pair review | 15 | G3 (the coach as partner) | – | COA-07 |
| 12 Plenary | 30 | G1 (podcast), F4 (other fields) | – | no group alone; the framework repeats, shown |
| 13 Summary, homework, build | 5 | G4 to G6, END | Part B | |
Regulation (slide 34, no time of its own in the plan): F6.

## Decided without the head of field (MAT-08)
- The deck wins every contradiction (FACTS "Differences"): the four channels (B1), the deck's guardrail rows (F3, F4: any guardrail the deck lists counts), the indirect escalation as in row 2 (F7's teaching line).
- Israel on the regulation slide: shown as a chip pending question 1; in no scored item (F6).
- Who checks Part B: the lesson says "required on entry to the build" (G5, G6), as the deck; question 2.
- Questions sent: BRIEF.md, two, in English.

## The mix against the previous lesson (BRD-20; M3 L1 in the hub)
M3 L1 most used: decision ×7, caseCard ×5, own animations ×3 (bringLeave, torch, doors), explorer tiles ×2, revealGame ×2 (hoops, memory), keyNote ×2, approverMap, sortDeck, flags, gameStage, video, homeworkFile, check.
This lesson: caseCard ×7, decision ×5 (pair, single on a chat, figure, cases, fields, selfcheck), keyColumns ×3, own boards ×4 (letter, paths, switches, slider) + bringLeave ×2, highlight, video, warmup, revealGame ×1 (bottles), sortDeck, openTable, podcastStage, keyNote.
Swapped: no explorer tiles, no flags, no approverMap, no game stage, no memory pairs or hoops; new to the course's M3: highlight on a chat, openTable rows, the podcast stage, a slider. Kept: caseCard (the course's thread), bringLeave (the gate's continuity across the two lessons).

## Checklist (stage 3)
1 each line with type, content, ground, scored, crack, taught-by, context ✓ · 2 learn before practice (A2 → A3; B1 → C1; C1 → C2; D1 → D3; E1 → E2; F2, F3 → F4; F1 → F5) ✓ · 3 title first, end last, an opener per chapter; 6 numbered chapters of 4+ screens, plus the opening ✓ · 4 no two choice screens in a row (A3 → W2; C1 highlight → C2 decision: a marking then a choice, not two choices; D2 warmup → D3 board; E2 → E3; F4 → F6 → F5: the regulation note sits between the two choice screens) ✓ · flat grounds at most 2 in a row ✓ · 5 photos per screen planned; new: W1 to W4, F2 backdrop; reused: O4 (M1 L4), W5, W6 (M3 L1) ✓ · 6 media per chapter, mix compared, personal path decided, coach as partner decided ✓ · 7 score spread, pass 70, result, end ✓ · 8 coverage, class coverage; board page in Hebrew in chat; wait ✓
Estimated time: about 2 hours (opening 10, chapters 10, 20, 15, 20, 30, 30). The class lesson is 3 hours with 75 minutes of practice.
