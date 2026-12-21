# EAI M3 L1: the lesson board (stage 3, draft 10 Dec 2026)

**Status: approved by Noy on 10 Dec 2026**, with one change: short chapter titles (CPY-29): Opening · 1 "Reachable, not allowed" · 2 "Every arrow" · 3 "Four levels" · 4 "Rules by region" · 5 "Who approves" · 6 "The HR case" · 7 "Hand in". She asked to build the Opening and chapters 1 and 2 first. Open: with the Opening counted, the lesson has 8 chapters (BRD-03 asks 5 to 7); proposal for later: merge chapter 4 into chapter 5 ("Rules and approvers").
Earlier: Noy approved on 10 Dec 2026, before the board: the additions and proposals in principle (the scenes, the paste, the opening gate, the torch, the hoop game, the recurring card, the demo film), with **a sketch first for every heavy screen** (games, animations, scenes; stage 4). Films run in their own session (PRC-30): the demo film session started 10 Dec 2026.

Sources: FACTS.md, CRACKS.md (C-numbers below), the crack table in Hebrew (CRACK-TABLE.md). Ids are working ids. "Sketch" = waits for a stage 4 sketch. Grounds: `full` (chapter photo, opener), `darkblur` (the chapter photo blurred and dark), `dots`, `deep` (dark radial), drawn (the screen's own drawing on a dark ground). No light wash (LAY-34).
The case: "the HR case from Module 1" (no names, MAT-10); introduced on O3 before any question (CPY-03, BRD-24); every later case screen names it in its context line.
The learner's thread: **the readiness card** (C1c), saved in the lesson state, back at the end of chapters 2, 3, 5, 6, a lock on the gate opening with each tool; downloaded as one file on H2 (LRN-01).

---

## Frame (before chapter 1)
- **O1** `title`: program line, "Zero Trust AI Security Principles and Data Handling", sub "Data readiness and security before the build", the quote (slide 1). Photo: the course cover (`o1-course-cover.jpg`, as M2 L3). Not scored.
- **O2** own animation, **sketch** (C1): the road M1 → M2 → gate → Build; the case folder (tick what you have: Canvas, AS-IS map, M1 L5 architecture, M1 L4 field 5 "sources, owner, sensitivity" lit "you already started this", M2 interviews and stakeholders); slide 4's question (Yes / Not sure / No, no right answer, not scored); the folder rolls to the gate: "Reachable ✓ Permitted ?"; three locks named Classification / Who approves / Controls (= Part A today), a dim fourth "Part B, next lesson". Ground: drawn, dark. Slides 2, 3, 4, 39, 41, 42. Tracking: the slide 4 answer, neutral.
- **O3** `prep` (M2 L3 sibling) (C1b): "The HR case from Module 1, where we stopped": four facts build in (a services company, about 400 employees; HR loses time on repeat questions: leave, pension, expenses, overtime; the answer from Module 1: an HR assistant that answers from the policy documents and passes unusual cases to a person, configured on an existing platform; Module 2 interviewed the HR manager and IT). Photos from M1 L4: `l4/v2/ch4-w3-hr-desk.jpg`, `l4/s04-three-channels.jpg` (the three channels). Slide 32. Not scored.
- **O4** `input` + the card (C1c): "Your readiness card": your case in one sentence (store `M3L1_CASE`, coach case key); the empty card shows its sections. The coach demo opens here once (INT-14). Ground: dots. Context: "Your own case, from Modules 1 and 2."
Media: one animation (O2), the case's photos (O3). Minutes: about 15.

## Chapter 1. Reachable is not permitted (slides 5, 6)
Job: the lesson's one sentence, discovered, and Zero Trust taken out of "we don't trust you".
- **W1** `opener` (number 1): lead "In enterprise AI, being able to reach data is not the same as being allowed to use it." Photo **new** (A look): a hand with a torch in a dark records room, the beam on a shelf of folders, subject right. Ground full.
- **A1** `warmup` (C3): "Have you ever pasted something from your case into a public AI tool without thinking twice?" (plan, slide 1 notes). Not scored; no right answer. Ground darkblur (W1). Context: "Before the sentence the lesson hangs on."
- **A2** own animation, **sketch** (C3): the HR company's shared drive in the dark; the learner moves the torch (the HR assistant's access): leave policy, pension policy, published FAQ, an employee's question, an employee record, the chat log light up as reachable; each tag "Permitted? Not asked yet" except the published FAQ; counter reachable 6, permitted 1; the sentence assembles (slide 5). Ground drawn. Context: "The HR case: what can the assistant reach?" Taught by: itself (learn). Not scored.
- **A3** `explorer` tiles, flip, no question (C4): three "does not mean" cards flip to what Zero Trust does mean; slide 6's two columns complete at the end. Ground dots. Not scored.
Media: one animation, one photo. Minutes: about 10.

## Chapter 2. Every arrow is a security question (slides 7 to 10)
Job: the data an AI system really handles, on the learner's own diagram, and the six principles that answer it.
- **W2** `opener` (number 2): lead "The question you type and the answer you get are data too." Photo reused from M1 L4: `l4/v2/ch1-s02-typing-case.jpg` (an employee typing a question), subject checked right (PHO-05; else an "-opener" variant).
- **B1** `revealGame` with a new **hoop** throw, **sketch** (C5): reminder line "The diagram you drew in Module 1, Lesson 5"; four hoops on a dark wall (dark glass, turquoise rims), 1 to 4; each card: the HR assistant's architecture small with that arrow lit, the step, the data on it, the security question (slide 8); summary: the diagram with all four questions. Kit work through the kit session (PRC-22). Not scored. Context: "The HR case's assistant, arrow by arrow."
- **B2** `input` `arrange: chain` (C6): your own four arrows: what the user types / what it retrieves / what it answers / where it is kept or escalated → the card's "Sources" section. Ground dots. Context: "Now your case." Taught by B1. Card returns (section 1 filled).
- **B3** `explorer` tiles, flip, with its question (C7): the founding line (slide 9, NIST SP 800-207 as a mindset); six principles, #4 and #6 lit; question: "Not 'he's from HR so he's allowed' but 'what does this task need?'. Which principle is this?" → 4. **Scored** (1). Taught by: its own tiles. Ground darkblur (W2).
Media: one game, one photo. Minutes: about 15.

## Chapter 3. Tool 1: four levels, and what must not go in (slides 11 to 16, 30)
Job: classify, with "who must sign" as the new angle; the forbidden list tried on a real paste. (Slide 30 moves up here, beside the "Public AI tool?" column it belongs to; the controls list of slide 29 stays with the demo.)
- **W3** `opener` (number 3): lead "Practical tool 1. One level per source, and a reason." Photo **new** (B look): a bright office side view, a filing cabinet with four drawers, the lowest one locked, a teal glow on its lock, subject right.
- **D1** own screen, **sketch** (C8): reminder line "You tagged these four in Module 1 and flagged them in Module 2"; four doors that grow heavier; each opens to its card (definition, example, Public AI tool?, approval needed) and adds its signatures (none / process owner or IT / data owner + InfoSec or DPO / senior + InfoSec, stop); the slide 16 table as the last frame, kept. Ground drawn. Not scored.
- **D2** `decision` `figure`, two rounds, **sketch** for the snapping (C10): the HR case's leave-policy document alone (→ Internal), then the employee's question snaps on, "I'm pregnant and want to know about maternity leave" (→ Confidential); the line "together, more sensitive than either alone". **Scored** (the second round, 1); the first round graded, not scored. Taught by D1. Context: "The HR case: one document, one question."
- **D3** game stop (C9): "The Archive": push 8 documents onto the four pads in 90 s; opened in a new tab from a screen with its cover and one line; Next after it was opened. Not scored. Ground: the game's own still.
- **G1** `keyColumns` one column, kept from slide 30 (C17): the ten things never uploaded without approval, the last line lit ("anything you cannot classify with confidence"); "Download the pocket card". Ground dots. Not scored.
- **G2** `flags` `map` (C17, ADDITION approved in principle): a prompt about to be pasted into a public AI tool (an employee's name, an email, a sick-leave note, an API key, a line from the published policy); flag what must not go in; reminder "In Module 2 an AI scanned your notes. Here you are the scan." **Scored** (1). Taught by G1. Photo darkblur: `l4/v2/ch6-s18-redact.jpg` (M1 L4). Context: "Someone in the HR team, before pasting."
- **D4** `input` → the card (C20 step 02): per source from B2, a level + one sentence; starts from "field 5 of your M1 L4 process frame". Card returns (section 2 filled), **lock 1 opens**. Ground dots.
Media: the game, two photos, one drawn screen. Minutes: about 25.

## Chapter 4. Rules differ by region (slides 17 to 21)
Job: awareness, not expertise; the one distinction worth landing; the disclaimer.
- **W4** `opener` (number 4): lead "Know that a rule may apply, and who to ask. Not the clause." Photo **new** (A look): a world map on a dark glass wall with thin turquoise network lines, a person's hand pointing at Europe, subject right.
- **E1** `revealGame` (bottles) (C11): six pieces: GDPR, Controller and Processor, DPIA, the EU AI Act's four tiers, the USA, Asia-Pacific (the fine, up to 4% or €20M, inside the GDPR piece), each with its own media (map, a drawing, the scale, the figure); summary table. Not scored. Backdrop **new** in the course's look.
- **E2** `decision` `figure` (C12): "The HR assistant runs on an external vendor's platform. In GDPR terms, the vendor is…" (Processor); the Controller → Processor drawing beside it. **Scored** (1). Taught by E1. Context: "The HR case."
- **E3** `closing` `keyline` (EAI look, LAY-33) (C13): the disclaimer (slide 20) as the key line; under it "Later in the course: the NIST AI RMF. Today: classify, map, set controls." (slide 21). Ground darkblur (W4). Not scored.
Media: a game, one photo. Minutes: about 10.

## Chapter 5. Tool 2: who must approve (slides 22 to 28)
Job: the eleven roles around "your data"; process owner ≠ data owner; CISO ≠ DPO.
- **W5** `opener` (number 5): lead "Practical tool 2. Not 'is it worth it?' but 'who must approve it?'." Photo **new** (B look): the HR company's meeting room from the side, empty chairs around a table, a laptop with a teal glow, subject right (the same room as F3).
- **F1** `dimensionMap` (EAI look, **sketch**) (C14): "Your data" in the middle, the roles around it, the four situational ones on an outer ring; each node opens: cares about / ask / must not decide alone / the HR link. Not scored. Ground dots.
- **F2** `decision` `scene` (C15, ADDITION): reminder "In Module 1 you wrote the HR manager as owner of each source; in Module 2 you named a Pain Owner. Today: who owns the data?"; the HR manager (photo from M1 L4, `l4/v2/ch4-w3-people-phone.jpg`) says: "I own this process. Go ahead and connect the employee records." Is that approval? **Scored** (1). Taught by F1. Context: "The HR case, the day after the interview."
- **F3** `voices`, **sketch** (C16, ADDITION): the meeting photo **new** (the HR company's people around the table, tags: CISO, DPO, IT, Legal, Procurement, HR manager); each says one of the deck's ask lines (recorded voices); sort: security (CISO) or privacy (DPO); twist: the retention question is privacy; the sentence with two blanks. **Scored** (2). Taught by F1. Context: "The HR case: the people you add to the Module 2 list."
- **F4** `input` → the card (C20 step 03): the data owner per source (not the process owner), the stakeholders you must consult and one question each. Card returns (section 3), **lock 2 opens**. Ground dots.
Media: the scene with voices, two photos. Minutes: about 20.

## Chapter 6. The HR case, step by step (slides 29, 31 to 35)
Job: the demo as the model, then the ten controls tried on it, then on your case.
- **W6** `opener` (number 6): lead "From the Canvas to data readiness, on the HR case." Photo reused from M1 L4: `l4/md1/ch4-hr-demo.jpg`.
- **G3** `video` (C18): "**Watch:** the HR case, step by step"; about 3 minutes; two stops at the traps (graded, not scored). Made in the film session; poster placeholder until then (MED-24). Ground darkblur (W6).
- **Film check (13 Dec 2026, Noy asked the lesson to approve the film's fit):** m3l1-demo-v2, 3:20, stops at 95.1 s (the general question: Internal with an identifier) and 137.4 s (who joins the Module 2 list). Content = slides 31 to 35 and the plan's combination line; no contested cell; both stops taught earlier (D1, D2 in ch3; F1 to F3 in ch5). Echoes D2's maternity-leave combination in one sentence (a recap, after D2, fine). Quality OK. Two consequences for this chapter: G4 must not restate slide 35's open questions (CRK-15), and the film ends "Now take the same four steps to your own case", so the next screen should be the learner's own case. Proposal for Noy at the ch6 build: G4 becomes the ten controls on the learner's own case (in place / partly / not yet / ask), feeding G5, instead of a second HR exercise.
- **G4** `gauge` (C19): the ten controls (slide 29) as rows on the HR case: in place / partly / not yet / ask, from what the film showed; the closing card: human escalation is already there; the three open questions of slide 35. Not scored. Taught by G3. Ground dots. Context: "The HR case: what is in place, what is open."
- **G5** `input` → the card (C20 step 04): at least five controls on your case, each in place or open and who owns it; at least three open questions. Card returns (section 4), **lock 3 opens**. Ground dots.
Media: the film, one photo. Minutes: about 20.

## Chapter 7. Check and hand in (slides 38 to 44)
Job: the second pair of eyes, the file, the homework, the gate, the check.
- **W7** `opener` (number 7): lead "Three tools, one gate." Photo **new** (A look): a gate in a dark corridor, half open, turquoise light beyond it, subject right.
- **H1** `decision` `selfcheck` (C21): three questions on your own card (a source above Internal? a data owner who is not the person you interviewed? the model's answer in the inventory?), Yes / Not yet, a fix line on Not yet. Neutral. Ground darkblur (W7).
- **H2** `fileHandoff` (M2 L3 sibling) (C22): your readiness card as one file (download); "No real identifying data" line. Ground dots.
- **H3** `homeStop`-style (C22): the homework, Part A: what (six parts, slide 39), where (the home practice page, `eai-m3l1-home`, opened in a new tab), how to hand it in, the six-item checklist (slide 40). BRD-21.
- **H4** `bridge` (M2 L3 sibling) (C22): the gate again, three locks open, Part B next (slides 41, 42): "Next lesson: prompt security, injection, the system prompt."
- **CHK** `check`: six items from the deck's definitions (MAT-09), none on a contested cell: the anchor principle (least privilege), Internal's approval, Restricted's "never", process owner ≠ data owner, CISO vs DPO, what must not be uploaded. **Scored** (6).
- **R1** `result`; **END** `end`: the quote (slide 43), Passed / Not passed, the homework button (BRD-10).
Media: one photo. Minutes: about 30.

---

## Score (SCO-01 to SCO-04)
Scored: B3 (1), D2 (1), G2 (1), E2 (1), F2 (1), F3 (2), CHK (6) = 13 items, spread over chapters 2 to 7; pass 70; one attempt; R1 after CHK. The film stops and the first round of D2 are graded, not scored.

## Personal path (INT-16)
**No personal path.** Before chapter 3 there are only 1 or 2 scored items (the first checkpoint needs at least 7), and most of the practice is the learner's own case in the card, which has no easier or harder form.

## Media budget (BRD-19)
One film (G3), one scene with real voices (F3), the case's people on screen in at least two chapters (O3, F2, F3, G3), two reveal games (B1 hoop, E1 bottles), The Archive, three animations (O2, A2, D1), photos on most learn screens. No podcast (no slide of discussion points, CRK-16).

## Sketches for stage 4 (heavy or new; Noy: a sketch first)
O2 the gate, A2 the torch, B1 the hoop game, D1 the doors, D2 the snapping, F1 the map in the EAI look, F3 the scene.

## Coverage (MAT-13)
1 O1 · 2 O2 · 3–4 O2, O3 · 5 A2 · 6 A3 · 7–8 B1, B2 · 9–10 B3 · 11–16 D1 (16 kept), D2, D3, D4 · 17–19 E1 · 18 E2 · 20–21 E3 · 22, 24–28 F1 · 23 F2 · 25–26 F3 (also 34) · 29 G4 · 30 G1, G2 · 31–35 G3, G4 · 36–37 B2, D4, F4, G5 · 38 H1 · 39–40 H2, H3 · 41–42 O2, H4 · 43 END · 44 R1, CHK.

## Class coverage (MAT-14; lesson plan §6, 180 min)
| Class part | Min | In the lesson | To the home practice | Why |
|---|---|---|---|---|
| 1 Opening and bridge | 10 | O2, O3, O4 | – | the continuity is the opening (BRD-06) |
| 2 Why AI changes data risk | 15 | Ch 2 (B1, B2) | – | |
| 3 Zero Trust as a habit | 15 | A2, A3, B3 | – | |
| 4 Four levels | 20 | Ch 3 (D1 to D3) | – | |
| 5 Regulation | 15 | Ch 4 | – | awareness only |
| 6 Stakeholder map | 20 | Ch 5 | – | |
| 7 Central demo | 15 | G3 (film) | – | |
| 8 Controls and the forbidden list | 10 | G1, G2, G4 | – | |
| 9 Personal practice | 30 | B2, D4, F4, G5 (the card) | the full inventory (8+ sources) and all eleven roles | Part A asks for more than class |
| 10 Pair review | 15 | H1 self-check | – | mapping sheet: pair work becomes individual |
| 11 Plenary | 10 | – | – | no group alone; the common mistakes are in H1 |
| 12 Summary, homework | 5 | H2 to H4, END | Part A | |

## Decided without the head of field (MAT-08)
- The deck wins every contradiction (FACTS "Differences"): principle 6 "Assume breach" (B3), the deck's ten controls (G4, G5), the deck's ten forbidden items (G1, G2), the deck's level examples (D1), five data types (B1), no Israel content (E1).
- No scored item on the model output's level, the escalation identifiers, or the general question's "depends vs no" (D2 uses the plan's sensitive question, which is Confidential in the plan and the source deck, and the deck's "Internal" for the policy).
- The four levels as taught in M2 L3 differ (head-of-field question 1): the lesson follows this deck and adds a reminder line only.
- Questions sent: BRIEF.md, four, in English.

## The mix against the previous lesson (BRD-20; M2 L5 in the hub)
M2 L5 most used: its own calculators (roiBuilder ×2), voices, highlight, keyParts, warmup, handoff, video. This lesson: input ×5 (the card), explorer ×2, decision ×4 (figure, scene, selfcheck), revealGame ×2, own animations ×3, dimensionMap, voices, flags, gauge, video, check. Swapped: no highlight, no keyParts, no calculator; kept voices (new content: CISO vs DPO).

## Checklist (stage 3)
1 each line with type, content, ground, scored, crack, taught-by, context ✓ · 2 learn before practice ✓ · 3 title first, end last, an opener per chapter, 7 chapters of 2+ screens ✓ · 4 no two choice screens in a row (A1 → A2, D2 → D3, F2 → F3 voices, H1 → H2) ✓; flat grounds at most 2 in a row (B2 → B3 darkblur; D4 dots after G2 photo; F4 dots after F3 photo) ✓ · 5 photos planned per screen, M1 L4 reused where the case is the same; new ones listed ✓ · 6 media per chapter, mix compared, no personal path ✓ · 7 score spread, pass 70, result, end ✓ · 8 coverage, class coverage; board page in Hebrew in chat; wait ✓
Estimated time: about 2 hours 15 minutes (chapters 10, 15, 25, 10, 20, 20, 30, plus the frame 15). The class lesson is 3 hours with 55 minutes of practice.

## Build 3 (14 Dec 2026): board chapters 4 to 6 (lesson ch5 to ch7)
- Built: W4, E2, E3 (keyColumns: the disclaimer and later/today), W5, F2, F4 (card: approvers), W6, G3 (Vimeo 1254919460, stops shortened to the word budget), G4 + G4b (the ten controls as two self-checks of five, on the learner's own case, as the film check proposed), G5 (card: controls).
- Chapter titles: "Rules by region", "Who approves", "The HR case" (CPY-29).
- Waiting for Noy's sketch approval: E1 (proposed: memory pairs, not bottles; the hoops already throw a ball), F1 (hub and spokes, a lesson template: the kit's dimensionMap draws a line), F3 (the room raises five questions; the learner sends each to InfoSec or the DPO; real voices and a new meeting photo from a media session).
- Photos: W4 generated (ch5-world-map.jpg), W5 M2 L5 f4-boardroom-ready, F2 M1 L4 people-phone, W6 M1 L4 md1 ch4-hr-demo.

## Student-agent fixes (21 Dec 2026)
- G1's pocket-card download is dropped on purpose: the forbidden list is in the homework's Word file and on G1/G2 (Noy approved fixing the student-agent list).
- The Archive: the Restricted crate 'Customer IDs' became 'Security diagram' (customer data is Confidential in the deck).
