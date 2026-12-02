# Dor's review of M2 L3 (1 Dec 2026): findings and proposals

Status: proposals sent to Noy, waiting for her OK. Nothing in the lesson is changed yet except the kit sync (0.2.4).

## 1. Chapter 7 (G1, "Who hurts?"): kept as it is

What makes it work, proposed as a template principle (to the main session after Noy's OK):

> **A scene, not a form.** Where the learner sorts people or what they say (roles, stakeholders, objections), the
> decision happens inside a scene of the case: the real meeting photo, each person tagged on it, their own voice saying
> one line, a ring on the speaker. One simple two-way choice, repeated with variety and one twist (Sarah appears twice,
> once in each role: "the role follows what is said"), and it ends by using the answers (the executive sentence).

## 2. DM template rules, chapter by chapter (ranked)

| # | Where | Rule | Proposal |
|---|---|---|---|
| 1 | H3 podcast | Never audio alone | **Noy, 2 Dec 2026: H3 stays as it is** (she likes the cover with the two speakers; a picture already makes it more than audio). The board below went to the kit as one option; her kit notes (transcript opens beside the speed button, as in a video; a podcast may have avatars, a plain picture or the board) went to the main session. Earlier note, kept for the record: **Built by the kit, not here** (main session, 1 Dec 2026): kit 0.2.5 adds a cue-driven `points` panel to the podcast; H3 uses `pointsLayout: "board"` after the sync. This lesson supplies the four corner texts, the drawings and the cue mapping. The design: the transcript panel becomes the four corners as a 2x2 board: each corner lights at its cue (`h3.cues.json` obs 1 to 4) with a small drawing; the NorthRiver fact (Lin's AI policy in legal review) appears as a note on corner 2; the line being said shows under the board; "Full transcript" opens the whole text. Same audio. Built in code, no new media. |
| 2 | H1 stamps | Do not repeat an activity (Dor note 3) | See section 3. |
| 3 | I1 workedCard | Heavy reading: film or game | Optional: a ~45 s film walking OP-014 from Henrik's pain to the finished card, before I1. Chapter 9 has no film; the table is the lesson's heaviest read. Costs a film session and Noy's review. Recommended: leave for now. **Noy, 2 Dec 2026: left as it is** (my proposal from Dor's general rule, not a note of Dor's). **Later the same day, via the main session, Noy asked for a code proposal**: Robert's card on the left builds field by field (filled rows, the current row lit, the rest dimmed); on the right the current field: OP-014's line ("Henrik's card: ...") and Robert's three answers as cards (no dropdowns). A pick drops into the card and the next field lights; the two given fields fill themselves. One Check after the fifth pick marks every row, the right answer under a wrong one; same scored item and key. Sketch: scratchpad `i1/I1-sketch-half.png`, `I1-sketch-checked.png`. Noy: "nice, but it is just multiple choice"; she chose direction 2 with a real highlighter. **Sketch v2** (`i1/I1-marker-drawing.png`, `I1-marker-done.png`): heading "Mark Robert's words for his card"; Robert's interview notes on lined paper (six sentences from his persona card: 800 contracts in SharePoint; nobody tagged them; two auto-renewals, one cost $40k; a distractor "Everyone says legal should get an AI tool too" (ours, a solution not a pain); pull out the dates and warn before each renewal; no AI reviewing our clauses); four drawn highlighters (Pain, Root cause, Opportunity, Do not); dragging a marker over a sentence draws a marker stroke and copies it into Robert's card on the right. Category and Sensitivity shown filled on the card (practised in ch5 and ch8). Placement rule: two Checks, the final one scored, one matching item. Once checked, the feedback card takes the markers' place. Build note: drop "Last year" (not in the persona card). **Built 2 Dec 2026** (Noy: "yes, build it"; and "keep the heading and context line as before, change only the instruction"): `templates/markNotes.js`, styles at the end of `lesson.css`, I1 in the content (old screen in `planning/I1-workedcard-before-2dec.json`, `workedCard.js` stays unused). Heading "Help Robert finish his card", lead unchanged, rest "Four fields are open: mark his words in the notes."; card sub "You finish it", model sub "A finished card: your model" kept. Feedback under the notes (room above Previous). Tests updated (`walk.mjs` by keyboard, `states.mjs` five states). Fallback if she prefers a film: a ~45-60 s film before I1 (script, voice, motion in the films session, her review). |
| - | Cards that open | Vary the kinds | Checked: E3 (drawings, then a chart with a guess), F0 (three drawings), H0 (four drawings, a set of four), D1 (photos, the cards do not open). No change. |
| - | Films per chapter | About one per reading-heavy chapter | Films: B1 (ch2), E1 demo (ch5), F4 (ch6), J2 (ch10). Chapter 8, the longest, gets its media moment from the new H3 board. Chapter 9: item 3. |
| - | Voices | Real, not a narrator | G1: one voice per speaker, short spoken lines. B1, F4: narrated story films by design. H3 voice A is the course's narration voice; keep (optional re-voice later). |
| - | Games | Only where right for the crack | None proposed. The one game that fits this lesson's content (sorting data by level) already exists in M3 L1. |

## 3. Chapter 8 and The Archive (M3 L1)

- **Who teaches data sensitivity**: M3 L1. Its Practical Tool 1 (deck EAI-M03-L01, five "Data classification" slides
  and a summary) defines each level, its examples, whether a public AI tool is allowed, who approves and the controls;
  its class and home practices classify every data source of the learner's case. The Archive sits there on purpose
  (wawiwa-games: "place the game in the lesson that teaches its topic"; README: "the four levels and definitions of
  Practical Tool 1").
- **M2 L3** has one slide (14): the four levels as one field on the Opportunity Card, with the message "the flag drives
  tool choice and procurement timeline" and the note "many opportunities die on data sensitivity ... legal will kill in
  week 6".
- **The overlap**: H1 (click a stamp for 6 documents, 4 levels) is the same activity as The Archive (push 8 documents
  onto 4 pads). The learner would sort documents by level twice.
- **Proposal**: M2 L3 keeps slide 14's job, not M3 L1's. H0 (the four levels, kept from slide 14) and H5 (tag your own
  card) stay. H1 becomes "Week 6": three NorthRiver cards with their flag and where they run; the learner clicks the
  card legal will stop (Diana's lead routing: tenants' contact details tagged Internal, should be Confidential). One
  try, still scored (one item, like the stamps). The feedback ends with a forward pointer: "Module 3 teaches how to
  classify every data source." The three examples are chosen so both decks agree on them (marketing copy Public,
  customer data Confidential, contracts Confidential).
- **Built 2 Dec 2026** (Noy approved): template `templates/flagCheck.js`, styles at the end of `lesson.css`, H1 in the
  content (tracking `M2L3_H1_1` now a graded `choice`, key "b"; the old stamps screen kept in
  `planning/H1-stamps-before-2dec.json`, `stamps.js` stays unused). Noy, same day: "week 6" is from the trainer's note
  only, the learner never meets it, so the screen speaks generally: heading "Click the card with the wrong flag", lead
  "Legal reads every card before work starts. A wrong flag stops the project, and it is found late.", step "Wrong flag".
  Full tests not run yet.

### Question for the head of field (to forward as is)

EAI M2 L3 (slide 14, "AI Readiness: Data Sensitivity Classification") and EAI M3 L1 (Practical Tool 1, the four
"Data classification" slides and their summary) both teach the four levels, but they put different data at the top
level:
- M2 L3 slide 14: Restricted = "PII, PHI, payment data, trade secrets. On-prem or compliant cloud only. Legal review
  required." Its note: "A finance team's invoice OCR is restricted (PII + financial)." Confidential = customer data,
  contracts, financials, HR records.
- M3 L1: Restricted = "a security-architecture diagram, logs with sensitive content, credentials, board-level
  material". Confidential = "a CRM record with customer details, a sales forecast, a legal contract, specific employee
  data". Internal = "no sensitive personal identifiers".
- Also inside M2 L3: slide 14's note puts invoice OCR at Restricted, slide 17's model card (OP-014) at Confidential.

A learner who learns "personal and payment data = Restricted" in M2 L3 meets a different line in M3 L1 and in The
Archive. Which line is right, and should slide 14 follow M3 L1? Until there is an answer, the M2 L3 self-study keeps
slide 14's wording on H0 and its proposed scored task uses only examples both decks agree on.

## 5. Full tests, 2 Dec 2026

check, walk (score 15 of 16, passed), test:fit, test:review passed; test:scorm passed on the H1 build (rerun after the
E1 fix pending at the time of writing). `tests/walk.mjs` and `tests/states.mjs` updated for the new H1.
check:overflow: two finds.
- E1 (new since the kit's taller player bar): "Open the library" reached the Previous / Next row. Fixed in `lesson.css`
  (the film 620 px wide instead of 660, its top still level with the heading). Gone on the rerun.
- G1 (known before this round, `planning/test-overflow.log`): the meeting panel's box reaches the nav row at all three
  sizes. Left as it is: Dor asked to keep chapter 7 unchanged; to look at later if Noy wants.

## 4. Captions in full screen (J2)

Kit synced to 0.2.4, then 0.2.6 (the podcast `points` panel of 0.2.5 included; `check` passed), on 1 Dec 2026 (`.w-player-col:fullscreen .w-caption[data-place^="top"]` is in `src/base.css`).
Out of full screen in Noy's Chrome, J2's top caption box is 38 px tall (the text's height). Full screen cannot be
opened from automation; Noy presses it once, then the box is measured.
