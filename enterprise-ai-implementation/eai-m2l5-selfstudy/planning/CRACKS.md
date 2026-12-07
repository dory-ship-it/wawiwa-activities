# EAI M2 L5: crack cards (stage 2)

**Revision 2, 6 Dec 2026 (Noy: rely on the skill and the kit).** Every card re-checked against stage 2 §3's table; kit types replace my invented pieces: C1 warmup only (no 100-figure drawing); C3 `stages` row (no stamp); C5 film without a stop + `dataTable` of slide 7 with a Worst column; C6 the CFO `decision` with the kit's `proof` card (no slider); C10 `keyParts`; C11 `flags` map; C12 `input` chain (no live calculation). Only C7's flip-card tiles need a sketch. BOARD.md holds the screens.

6 Dec 2026. One card per key idea from BRIEF.md "What must be kept". Types from the kit CATALOG (kit 0.2.10),
LIBRARY-DECISIONS (29 Nov / 3 Dec 2026) and EAI M2 L3's own templates. Games checked first: The Archive (sort
documents onto sensitivity levels), The Implementer's Path (five decision calls), The Seven Layers (architecture):
none touches ROI, so no sort below repeats a game. No game proposed: no idea here has many layers and many buttons
back and forth; the calculator and the range are better as one direct screen each.

The worked example's arithmetic (C5, C6, C10) follows FACTS.md "Decided without the head of field" (6 Dec 2026).

---

### C1. The Last Mile: 81 trained, 8 adopt
1. **Idea**: most employees get AI training, few adopt the tools fully; ROI work, not more training, closes the 10x gap.
2. **Hard or misread**: a percentage pair reads as trivia; the learner does not feel that the gap is their job.
3. **What makes it obvious**: the learner guesses first ("Of 100 trained employees, how many use AI fully in their work?", not scored), then 100 small figures light up: 81 lit as trained, then all but 8 dim. Their guess stays marked on the row.
4. **Why that beats text**: a guess that misses by a lot makes the gap the learner's own surprise; the dimming shows "10x" without saying it.
5. **Library type**: `warmup` (the guess) with a new reveal drawing: the approved new type **animated chart** (numbers built in front of the learner). Stage 4 sketch.
6. **Source**: slide 2 and its note ("the orienting frame for the entire lesson").

### C2. Pilot Purgatory: five causes, ROI fixes two
1. **Idea**: 88% of pilots stall for five recurring reasons; ROI work directly fixes weak governance and no KPIs; the other three need change management.
2. **Hard or misread**: five causes in a list blur together; learners think ROI is a back-office exercise.
3. **What makes it obvious**: five stalled pilots, one line each in the deck's words ("the build is technically sound but disconnected from the people who feel the pain"); the learner drags each onto "ROI work fixes it" or "Needs change management". Two land on ROI.
4. **Why that beats text**: sorting forces the learner to see that ROI is a survival skill for two causes, and not a cure for all five.
5. **Library type**: `sortDeck` (two piles, two Checks, scored). Option: the podcast stage before it (two hosts walk the five causes; the trainer note: "walk all five, the cow-path metaphor lands"). The podcast is a proposal for Noy, not a default.
6. **Source**: slide 3 and its note; Knowledge Check Q18.

### C3. The four parts of an ROI hypothesis (and how each is computed)
1. **Idea**: cost baseline, savings or uplift, investment, break-even month; without the month it is a wish list.
2. **Hard or misread**: learners stop at "it saves time" (vague ROI, "the number-one reason AI initiatives die in procurement"); they forget change management in the investment and lead with NPV.
3. **What makes it obvious**: kept from slide 4: four boxes in a row. A vague line ("This will save the finance team a lot of time") sits above them; each box the learner opens shows its formula from slide 6 and fills the line with one more fact; the fourth (break-even month) turns the "wish list" stamp into "ROI hypothesis".
4. **Why that beats text**: the learner sees the same claim turn from a wish into a case one box at a time; the missing month is visibly what keeps it a wish.
5. **Library type**: "kept from slide 4"; M2 L3's `reveal` (parts opened one by one) in a row of four. Stage 4 sketch (the stamp that changes).
6. **Source**: slides 4 and 6 and their notes; Knowledge Check Q20.

### C4. Three KPIs: leading, lagging, guardrail
1. **Idea**: every initiative gets three KPIs: leading (weekly, catches problems early), lagging (quarterly, reports the value), guardrail (continuous, catches harm).
2. **Hard or misread**: leading and lagging are easily swapped; the guardrail is skipped ("three is the magic number").
3. **What makes it obvious**: the deck's own examples as cards (automation utilization, routing accuracy, draft acceptance rate, dollars saved, hours recovered, revenue uplifted, error rate, customer complaints, CSAT), dragged into three columns. After the second Check the feedback card shows the deck's case: faster ticket triage, lower CSAT, and only the guardrail caught it.
4. **Why that beats text**: placing nine real metrics builds the three columns in the learner's hands; the CSAT case lands after the work.
5. **Library type**: `sortDeck`, three piles (scored). Kept from slide 5's three columns as the piles.
6. **Source**: slide 5 and its note; Knowledge Check Q9.

### C5. The worked example: vendor invoice processing
1. **Idea**: the four parts computed end to end on one card, with the assumptions shown and the break-even month as "the line that earns the budget".
2. **Hard or misread**: a paragraph of arithmetic; learners lose which number is which and where the buffer goes.
3. **What makes it obvious**: a short film walks the math live (the note: "Walk the math live"): the numbers multiply on screen (3 h x 800 x 12 x $80), the rework adds its 11%, the post-build cost drops, then two cumulative lines (savings and investment) draw month by month until they cross: the break-even month lights up. Before the crossing the film stops once: "When does it pay back?"
4. **Why that beats text**: numbers built in front of the learner, and a crossing they can see, carry the method; the stop makes them predict before they see.
5. **Library type**: a **film** (`video` with one stop; the course's motion film with animated charts). Heavy reading is the cue for a film (NOY-PRINCIPLES 5).
6. **Source**: slide 7 and its note; slide 6 (the four steps). Numbers: FACTS.md decisions 2 and 4.

### C6. Sensitivity: best, base, worst
1. **Idea**: one number is a wish, a range is a calibrated case; the CFO always asks "what if your time-savings assumption is half what you said?"
2. **Hard or misread**: learners present the base case as certain and have no answer to "what if you are wrong?"
3. **What makes it obvious**: the learner drags one assumption (the time saved per invoice) from "best" down to "worst" and watches the payback month and the year-one net move; at the worst setting the line still crosses inside the year. Then the CFO's question, in her voice, and the learner picks the answer that earns credibility.
4. **Why that beats text**: the learner moves the assumption themselves and sees how much (or how little) it changes the case.
5. **Library type**: the approved new type **slider** ("how much does it change"), stage 4 sketch; then `decision` single with a character (scored).
6. **Source**: slide 8 and its note; trainer guide block C; Knowledge Check Q20. Scenarios: FACTS.md decision 3.

### C7. Qualitative ROI: eight categories
1. **Idea**: some value does not reduce to dollars; eight categories where qualitative value dominates; the mistake is to skip the case.
2. **Hard or misread**: a list of eight abstract nouns; learners treat "no dollars" as "no case" ("that is the point, not the excuse").
3. **What makes it obvious**: the eight categories as flip cards (the look Noy asked for tiles in new lessons): the front is the name and an icon, the back the deck's one line. Then three pains from the case the learner already knows (Anita knows the Northeast portfolio from memory and is near retirement; Robert's two missed auto-renewals; Diana's two-person team writing listing copy for 84 properties), each placed on a category.
4. **Why that beats text**: the cards are read once; matching the case's own people to a category turns the nouns into value the learner can name.
5. **Library type**: `explorer` tiles as flip cards (the tiles' new look), then `decision` cases (scored). Stage 4 sketch for the flip look.
6. **Source**: slide 9 and its note; trainer guide block D (the three newer categories on par); NorthRiver persona cards (M2 L3 FACTS).

### C8. The three patterns: the executive sentence
1. **Idea**: "categories give you what counts; patterns give you the executive sentence": today-state, intervention, expected delta, calibrated framing.
2. **Hard or misread**: learners write a mood, not a structure, or inflate the number.
3. **What makes it obvious**: the deck's own Employee experience sentence on lined paper; the learner marks its parts with four drawn markers (Today-state, Intervention, Expected delta, Calibration), and each marked phrase lands in a memo skeleton beside it. One phrase looks like a delta and is the cost of the today-state.
4. **Why that beats text**: working on the real sentence shows the structure they will reuse ("adapt the numbers, hold the structure").
5. **Library type**: `highlight` (scored, two Checks).
6. **Source**: slide 10 and its note; booklet memo structure; Capstone Brief "Qualitative Defense".

### C9. A memo, not a slide
1. **Idea**: write the qualitative case as a one-page memo; "memos earn time in the room; slides get skimmed".
2. **Hard or misread**: learners put it on a slide.
3. **What makes it obvious**: the line lands as the key line at the close of the qualitative chapter, after C8's skeleton is filled: the skeleton folds into one page.
4. **Why that beats text**: earned after the work (NOY-PRINCIPLES 2, "a key line lands when it is earned").
5. **Library type**: the key line of C8's end state; no screen of its own.
6. **Source**: slide 9; trainer guide block D.

### C10. AI Spot: the ROI model in Copilot
1. **Idea**: build the model with Microsoft 365 Copilot in Excel from a structured prompt; know why each assumption value; run three cases and pre-commit which goes in the deck.
2. **Hard or misread**: copying the default assumptions without calibrating them to the client (the capstone rubric's "Weak").
3. **What makes it obvious**: the prompt on screen with its three assumptions underlined; a click on each opens why it is that value and when to change it ($80/hr = about 1.5 x base, calibrate to the market; 4% vendor increase, higher in volatile markets; the buffer = the production gap).
4. **Why that beats text**: the learner opens the reasons where they sit in the prompt, so the prompt becomes a checklist, not a recipe.
5. **Library type**: M2 L3's `tools3` (a prompt with parts that open) or `reveal`. The data rule (no confidential client data in consumer accounts) as its one foot line.
6. **Source**: slide 11 and its note; trainer guide front matter (data rule). Slide 11's three runs stay inside the prompt only (FACTS.md decision 3).

### C11. AI Spot: red-team before the room
1. **Idea**: give the model and the memo to an AI playing a 30-year skeptical CFO; find the three weakest assumptions and two weakest claims; repeat as CIO, legal counsel, CEO.
2. **Hard or misread**: learners use AI to agree with them; they do not know what a weak assumption looks like.
3. **What makes it obvious**: the learner plays the skeptical CFO first: an AI-drafted model of the invoice card with its assumption rows; they flag the three a CFO would attack (no buffer on the time saved, no change-management cost, a round number with no source, savings larger than the baseline). Then the prompt to run the same on their own model, and the four roles as a short row.
4. **Why that beats text**: finding the weak spots in a model teaches what to fix in their own before the room.
5. **Library type**: M2 L3's `aiFlags` (review an AI draft by flagging fields; scored, two Checks).
6. **Source**: slide 12 and its note; trainer guide stumbles ("round ROI numbers", "too round"); slide 6 ("underestimating change management is the most common error"); Knowledge Check Q21e; the home practice's warning (savings larger than the baseline).

### C12. Your ROI: the model, the memo, the weaknesses
1. **Idea**: the hands-on: one quantitative model for one card, a memo for a different card, three weak assumptions and two weak claims to fix before the capstone.
2. **Hard or misread**: alone, with no partner and maybe no Copilot, the learner does not know where to start or where the work lives.
3. **What makes it obvious**: the learner's own card (from their shortlist, named in chapter 1) on screen; they fill the four parts with their own numbers and see their buffered savings, payback month and range computed beside them; then the memo skeleton from C8; then the red-team prompt to run on both. Everything goes into one file they keep and hand in.
4. **Why that beats text**: the learner builds their own case with the method beside them, and the file is the artifact the capstone asks for.
5. **Library type**: `input` (with a live calculation: a small new piece, stage 4 sketch) and M2 L3's `fileHandoff` (one file, made in the browser). Then `homeStop` to the existing home practice.
6. **Source**: slide 13 and its note; booklet Lesson 5 worksheet; home practice page; Capstone Brief Artifact 4.

### C13. The close: floor and ceiling
1. **Idea**: "The math is the credibility floor. The story is the credibility ceiling. Neither is enough alone, and neither is optional." Bring the top three models and the memo to the next lesson.
2. **Hard or misread**: a recap instead of a forward look (the note: "Forward look, not recap").
3. **What makes it obvious**: the two halves of the lesson as two levels of one shape (the floor drawn under, the ceiling above), with the learner's own model and memo between them; then the bridge line to the next lesson.
4. **Why that beats text**: the picture holds both halves at once.
5. **Library type**: `closing` keyline variant, or M2 L3's `bridge`.
6. **Source**: slide 14 and its note; L6 slide 10 ("one-sentence ROI per" recommendation).

---

## Test of every card (stage 2 §6)
| Card | Text covered still clear | Action reveals the idea | Scored question answerable from the screen |
|---|---|---|---|
| C1 | yes (the figures dim) | yes (the guess) | not scored |
| C2 | partly (needs the cause lines) | yes | yes |
| C3 | yes (the stamp changes) | yes | not scored |
| C4 | partly (metric names) | yes | yes |
| C5 | yes (lines cross) | the stop | the stop, if scored |
| C6 | yes (the month moves) | yes | yes |
| C7 | partly | yes (the case match) | yes |
| C8 | yes | yes | yes |
| C11 | partly | yes | yes |
| C12 | yes | yes | not scored (own work) |
