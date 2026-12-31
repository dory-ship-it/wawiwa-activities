# Kit changes waiting for the next kit pass

Kept by the lessons manager, the only kit writer since 13 Dec 2026. Apply them, then delete the line.
(Kit 0.3.6, 13 Dec 2026, applied the seven gaps EAI M3 L1 reported: see CHANGELOG 0.3.6.)

- **NEXT PASS: gaps DM M7 L3 reported** (kit 0.3.36, 28 Dec 2026; confirm each in the code first): (1) the decision types and dimensionMap ignore `lead` (no line under the heading), so a
  screen without the small tag warns CPY-03; (2) the opener's big number is one lower than "Chapter N of 8" in the bar (the Opening counts as chapter 1): a learner sees two numberings;
  (3) spotCard's feedback arrow points at card 1 whichever card was chosen; (4) decision `fields` gives one reason only, after the second wrong Check; (5) questionTiles has no closing line for "no yes at all".

- Left from the 0.3.36 pass (27 Dec 2026; the rest of the "NEXT PASS" gaps are done, see CHANGELOG 0.3.36):
  1. Chapter opener: the turquoise icon discs look pressable (DM M6 L2). A design decision: they are the approved look of every opener.
  2. The menu estimate gave 105 minutes where 65 is right (EAI M4 L3 set its own chapter minutes): not looked into yet.
  3. End screen, "Lesson complete" beside "Not passed": NOT a gap. Noy, 27 Dec 2026: "leave it as it is" (BRD-10 stands).
- From the sweep of Noy's notes in the lesson sessions (13 Dec 2026; full table in the manager's notes):
  (1) and (2) done in kit 0.3.10 (caseCard, LAY-38). EAI M2 L3 moves its card to caseCard at its next pass (its cardsPdf.js through registerCardFile, its tenCards through cardDoc from the kit);
  (3) an invisible layer over a button (M3 L1 O2) passed every test: in lib.mjs, for every visible button of a state,
  `elementFromPoint` at its centre must be the button or inside it (CRK-22).
- walk-wrong passes over a lesson's own types and the writing screens it cannot unlock (0.3.36); real wrong answers there need a handler from the lesson.
- From the finished lessons (27 Dec 2026): dataTable, DM M2 L2 S30: on a return the side card runs under Next.
- voices: check:overflow reports an overlap on EAI M2 L5 D2 (the voices type), known and left at the lesson's release (13 Dec 2026): look at it with M2 L5's D2 state; fix in the type or add a by-design exception with its reason.
- **NEXT PASS too: DM M4 L1 round-2 sketches Noy APPROVED, 14 Dec 2026** (dm-m4l1-selfstudy\planning\sketches\sketch2.html,
  shots b0a, b0b, b1a, o3n):
  1. FIRST (Noy repeated it on the live lesson, 14 Dec: "the main part is the questions and it still sits on the right") quiz, a centred stage look (b1a): the panel centred, about 900 px, high; a pip line ("Sentence 5 of 6") and an optional
     chip with the round's `test`; the sentence 32 px bold; three large option buttons in a row (radio disc 22 px), stacked
     when more than three or long; Check in the centred dock; the feedback card under the options in the panel; the ground
     the screen's photo blurred under a navy gradient veil.
  2. memory (b0a, b0b): (a) a strip of the items' `test` across the panel's top, each with two empty word slots; a found
     pair's words fly into their slot and it lights; (b) the dialog: the test as the big heading (36 px, teal ink), a small
     line under it (ui string "The question that tells the pair apart"), two big word cards (word 32 px, `output` 21 px), the
     media large; `example` and `mistake` behind "+ An example, and the beginner's mistake"; (c) the matched pair stays
     face up 1.2 to 1.5 s (the flight) before the dialog opens.
  3. openTable `size: "large"` (o3n; "a little bigger, less crowded"): lines 21 px, the name 23 px, taller columns that
     fill the region.
  0. FIRST (Noy, 14 Dec, W2/W3: "the photo behind, you can't see it; we've talked about it a million times"): a placed
     opener's photo is sharp (base.css ~2104 blurs .w-g-full 2.5px, brightness .9 when photo.place is set): blur 0, the
     dark gradient only under the card's side. Then a check-rules warning: no blur on a chapter opener's photo.
     Also fold into CATALOG the 14 Dec principles: LAY-41 (a platform screen rebuilt as a faithful capture; the example
     mark a quiet line under it, never a banner on it; no mark on a scene of people: figureCard's banner), LAY-42 (more than
     four examples: one at a time, big, in a known frame such as browser tabs; never a wall of tiles; photos on tiles never
     move: explorer), CRK-20 (a mechanic already used never comes back in the same look). Later: explorer "browser tabs"
     variant (DM M4 L1 C1, once its sketch is approved).
  0b. EAI M3 L1 third round (Noy, 14 Dec): (1) the ground behind a film: not the chapter photo (a face, strong colour
     confused her: "it's supposed to be in your standard"): default = the film's own poster blurred, or a plain dark ground;
     MED-15 sharpened; (2) decision selfcheck: no feedback line on every Yes / Not yet, only the fix line once all rows are
     answered; no "reopen the workbook" link when the lesson has no workbook link; (3) closing (quote / keyline) has no EAI
     look: style it for EAI (M3 L1's keyNote: the key line beside a sharp photo card on a plain ground), and check warns
     when a type is used on a profile that does not style it (LAY-33).
  0c. check.mjs keyOf(): a hook for a graded lesson template (export key(screen, tracking)), so it need not repeat its rows
     as `options` with letters (DM M4 L1 D2 searchTerms; low priority). Kit candidates later, if another lesson needs them:
     DM M4 L1's own toolTabs (browser tabs, one example at a time: LAY-42), peopleGuess, searchTerms (all on the kit frame).
  5. layout gaps from DM M4 L1 ch 4-5 (14 Dec): (a) explorer with 9 photo tiles (C1): 3 rows of 4 run 38 px (91 open)
     into the nav row: from 7 tiles up, 5 columns or a slimmer photo strip (about 60 px) and open text; (b) decision `fields`
     5 rows + bank of 5 (C3): the sheet runs under the bar and into the nav row after the first Check: a compact step as the
     quiz's (0.3.12); (c) openTable with a mark open (D4, 6 lines in a column): the callout runs 29 px into the nav row: the
     columns shrink to make room once a mark is open.
  6. more from DM M4 L1 ch 6-7 (14 Dec, low priority): decision selfcheck with 5 rows sits 0 px under the bar (compact rows
     above 3); openTable rows from 6 rows with a keyLine run into the nav row (compact rows); check-overflow "covered": skip a
     control scrolled out of its scroll container's view (E3 pageMarks).
  4. (dropped 14 Dec: Noy rejected the A3 timeline; the lesson re-sketches A3 one step at a time)
- **NEXT PASS (0.3.15): Noy's review of EAI M3 L1, 14 Dec 2026** (through its session; general notes):
  1. revealGame: "See them all" visible at the top for the whole game (not only at the end); the summary opens by itself
     after the last card; drop the 0.3.8 lock-until-opened.
  2. explorer with a question: the last flip jumped straight to the question; the learner should decide when to move on;
     the answer phase does not look like the kit's choice (headings, select motion, radio). New lessons: explorer without a
     question, then a decision single (CATALOG + a check warning on `question`); the old mode stays for built lessons.
  3. photo tiles, open side: the words low where the front's title was, the photo strip on top (grid rows auto 1fr auto,
     the row at the end): kit default.
  4. flags: a placed flag is a visual object (M3 L1's 'stamp': a red rubber stamp in the card's corner, lands with a thud,
     the line tints) and a demo hand that places one stamp on a non-answer and takes it back.
  5. keyColumns: the boxes come in one by one (M3 L1 'rows-in': a staggered rise per item): kit option.
  6. text size: card body text at least 16 px on stage screens (Noy: "the text is very small, that's a problem"): a rule
     with a check-rules warning.
  7. canvas mechanics: labels drawn bold on a dark pill (thin light canvas text reads blurry): CATALOG note.
  8. gameStage (M2 L5's, copied into M3 L1), if the kit takes it: head in the frame's head, the game as large as the
     region, no feedback line after Play.
  Tools: (a) walk-lib arrive() reads the locked-Next label from C.ui only, not ui-defaults (false "Next state wrong"); and
  for template `check` it expects the h1 to be the instruction, but check shows the first item's stem as the h1 (read it);
  (b) ui.footer.locked.tiles says "all four": use the real count; (c) test:fit reads SVG text contrast by CSS color, not
  the shape behind it.
- Lesson items found through the kit (not kit code; the owner session fixes them at its next sync or pass):
  EAI M2 L3 `templates/card.js`: the tab sits 14 px under the heading (CPY-08: 32); its templates import kit modules
  with `?v=X` (aiFlags.js loads a second copy of util.js etc.): kit 0.3.6's stamp fixes that once M2 L3 syncs.

(Kit 0.3.1, 7 Dec 2026, applied every line that stood here: warmup as the decision's panel, the ui keys check, moduleMap
format, the Crack lines, test-review, INT-18, INT-19, the chapters menu, homeStop, the media.js catch, walk-wrong. See
CHANGELOG 0.3.1.)

- kit self-test: 0.3.2 shipped `tools/test-review.mjs` with a parse error (an apostrophe inside a single-quoted string),
  so test:review crashed in every lesson. Fixed in 0.3.3. Add a `node --check` pass over every kit `src` and `tools`
  script to check.mjs (or a kit `npm test`) so a kit file that doesn't parse can never sync. (EAI M2 L5, 10 Dec 2026)
- podcastStage caption over the big film is BY DESIGN (Noy's 0.2.10 shot fix: the caption sits inside the film, as on any
  player). `check-overflow` flags "overlap: w-ps-film / w-ps-caption" in the big phases: add an exception (a caption
  inside its own film is not an overlap), the same for `.w-caption` inside `.w-player-col`. Then the DM lesson can get its
  S26 seeked-to-182 s state back. (podcast session via the old kit session, 10 Dec 2026)
- podcastStage cues: one long VTT cue wraps to 3 lines in the corner phase and runs into the Previous/Next row. Rule for
  CATALOG + MED lint in check.mjs: a podcast or film cue is at most 84 characters (warn above), and podcastStage clamps the
  caption to 2 lines as a safety net. The podcast build already writes cues of 84 characters at most.
- From the first student-agent walk (EAI M2 L5, 10 Dec 2026; report in Self-Study Standard\student-reviews):
  (a) scored screens carry no mark, so a learner can't tell which one-try items count: add a small "Scored" tag on
  graded screens (kit-wide, CPY rule);
  (b) result/end show "Not passed" with no next step: the result and end templates say what it means and what to do,
  from ui strings;
  (c) handoff copy cards (F3): a stray dash under each card title (`.w-copy-id`), and rows ending in "…" that the
  student read as cut-off text: drop the dash, and show full lines (or a clear "see the file" cue) instead of an
  ellipsis; (the "Saved" overlap was the lesson's own templates, fixed there)
  (e) flags map variant: the per-field `feedback` ("Sound: …") never shows (E2);
  (d) decision option order: check warns when the right answer has the same position, or is always the longest, in
  every round of a multi-round decision (E0).
- sortDeck 0.3.4: right after the first Check, while a wrong card flies back to the deck, it still stands in its pile and
  the column runs ~60 px past Next for about a second (DM S07: piles 476-718 against Next 657, settled 442-642). Keep the
  pile's height while the card leaves (or remove it from the flow at once), and make the kit's walk/state helpers wait
  until animations end and the piles hold still before measuring. (DM session, 10 Dec 2026)
- walk clicks too fast: the podcast pause bug (0.3.5) passed walk because puppeteer's click has no delay. Make the kit's
  walk/state helpers click with a human delay (`{ delay: 120 }`) and add a play, pause, play check on every video and
  podcastStage screen (`scratchpad` prototype: pausetest.mjs, 13 Dec 2026).
- shots with a remote (Vimeo) film sometimes catch the frame before the seek paints (DM V1 stop 1, one run in two). In
  `tools/shots.mjs` (or the states' video helpers), before `page.screenshot` wait until no `.w-video` is seeking and
  `readyState >= 2` (or await `seeked`), then the usual 450 ms. Not a learner issue. (Vimeo session, 8 Dec 2026)
- INT-04 (show what changed on the first Check: kept items badged, wrong ones flash, then "your pick / the right one") is
  built for highlight only; sortDeck, flags and decision `fields` still lack it. The student agent confirmed it on M2 L5
  B2 (sortDeck) and E2 (flags): the first Check gives no reason.

## From the EAI M3 L1 student agent (20 Dec 2026, report in Self-Study Standard\student-reviews\eai-m3l1-2026-12-20.md)
- DONE in dev for 0.3.18: caseCard summary no longer pushes Save under the stage (BLOCKER); kind `long` (textarea); one field = full width. Then tell M3 L1 to drop its lesson.css rules.
- video stops: the feedback card runs past the stop panel's bottom edge (G3 stop 2).
- coach: the demo opens on arrival and covers the task heading (O5).
- revealGame memory: the card dialog's close button is 40x40 (needs 44).
- chapter numbers: the header counts the Opening ("Chapter 3 of 8") while openers carry their own number; derive the opener's number from the chapter index.
- check: nothing before the check says scored items have one try each and the pass mark is 70.
- walk-lib false FAILs (B1/E1 revealGame lock label, CHK heading); test:fit SVG contrast alarm (already listed).
## From DM M4 L1 (Noy's notes and its student agent, 20 Dec 2026)
- DONE in dev for 0.3.18: sortDeck feedback card UNDER the piles on every sort (Noy: "for all our sort screens"); homeStop with no keyLine draws no stray turquoise rule.
- decision `fields`: the final Check shows only "Correct. Every card is in its place." and never the rows' own feedback lines. Open each row's line on the final Check (DM M4 L1 C3 worked around it with a C4 openTable screen).- DONE in dev for 0.3.18: the demo hand points and holds by default, with no press and no screen change (Noy: "only show where to click, not really click"); a typing demo still types; `act: true` opts a step back in; restore runs only after a real action. The context chip on dark grounds is white text (Noy read the aqua as not readable).
- sortDeck (EAI M3 L1 F3, student agent): the cards' own lines {correct, wrong} never reach the learner; the final Check shows only the verdict. Same fix as decision fields above: after the final Check, open the line of each card that was wrong (or every card's line). One change for both types.
- DONE in dev for 0.3.18: walk's text-cut-off check exempts the case card's one-line answers and two-line case line (by design, full text on hover).
- DONE in dev for 0.3.18: explorer takes `lead`, the line under the heading (EAI M3 L1 A3 looked empty with three cards under a lone heading).

## Left from Noy's review notes on EAI M3 L2 and DM M5 L3 (22 Dec 2026; the rest is in 0.3.25)
- GROUNDS: closed, nothing to add. The grounds are the course's usual ones and a lesson never invents one (Noy, 23 Dec; LAY-11, kit 0.3.26).
- openers: the blur even across the photo (DM W4).
- the film screen stays as it is (Noy, 22 Dec, after seeing a larger one). Do not reopen.
- the done lessons stay as they are (Noy, 22 Dec): no sync for looks or grounds. Tell her before any other sync of EAI M1 L4, M2 L5, M3 L1.
- CATALOG: add `notScored` (any screen) and the `cases` layout of 0.3.25, then rerun tools/catalog-index.mjs.

- decision `cases` on `darkblur`: the context line stays grey, 1.4:1 (DM M5 L3, 23 Dec; one line in its lesson.css fixes it there: remove it once the kit does). FIRST in the next batch: it is an accessibility fault.

## From EAI M4 L3 (23 Dec 2026)
- check and src/review/words.js read any screen field named `rounds` as the decision type's: a lesson template with its own `rounds` crashes the word count.
- tools/shots.mjs `--out`: accept an absolute path (it is joined to the lesson root).
- a lesson's own template standing on `darkblur` has no ready text styling (M4 L3 wrote a lesson style `on-dark`): offer it in the kit.
- `coachReview` is now in two lessons (M3 L2, M4 L3), with M4 L4 planning it: take it into the kit.

## From DM M5 L3, done (24 Dec 2026)
- questionTiles: a pick that differs from the answer closes with a tick beside it (solved in the lesson: templates/answerTiles.js, tiles[].answer): take that in.
- result, not passed: "Review Chapter N" lands on the chapter opener, not on the missed question.
- revealGame: the footer texts speak of pairs, wrong for the lens mechanic.

## The package test (24 Dec 2026)
- a kit tool that unpacks the zip, serves it alone with the mock LMS, visits every screen and fails on any missing file: part of stage 7 before a lesson is proposed as done (five blank packages went unnoticed). The script that did it by hand: ask the manager's notes, open-package.mjs.

## From Noy's notes of 24 Dec 2026 (each said more than once: automatic checks)
- MED-15: warn when a `video` screen carries its own `photo` (it overrides the plain dark ground; EAI M3 L1 G3, M3 L2 D1 and O4). Warn, not fail: the finished EAI M2 L3, M2 L5 and M3 L1 have it and stay as they are.
- INT-08: warn on every tab, drag, tile, input or lesson-template screen with neither `ghost.auto` nor `ghost.obvious` (Noy asked again for the hand in DM M5 L3 on ten screens and in EAI M3 L2 A3).
- a podcast placeholder must say it is the podcast, heading "Listen: ..." (EAI M3 L2 G1: she did not see that a podcast belongs there).
- a lesson ground drawn by the exercise itself must fill a wide window (DM M5 L3 G1 was cut on the right): add a wide-window shot to the walk.

## From EAI M3 L2, nearly finished version (24 Dec 2026)
- check-overflow `--only` with a list PowerShell splits checks 0 states and still says no overflow: 0 states must fail.
- the coach demo covers the heading for a few seconds (O5; also EAI M3 L1 O5).
- highlight: the first wrong Check gives no reason (C1; INT-04).
- revealGame: "See them all" is not clear enough (F2).
- sortDeck: after one wrong card it says "The wrong ones went back", counter "1 of 1": singular wording.
- test:fit: "text cut off" on F5's speech bubble because of its pointer (false alarm).

## From EAI M3 L2 build session 2 (21 Dec 2026, local_123bbe72; details in its planning/HANDOFF.md "Open")
- caseCard late steps: the 124 px summary plus three fields leaves the stage with real answers (lesson style late-card).
- revealGame: a media piece gets the game's strings, not the lesson ui; the open card's foot says "1 of 7" on every card.
- walk-lib arrive(): reads only the lesson's ui (kit-default locked labels fail falsely: revealGame, openTable columns); the check's question-as-heading breaks its focus rule (already listed).
- sortDeck: placed chips cut with "..." (end state unreadable); decision fields rows show a dark "x" before any answer.
- openTable `rows` with six lines reads too small.
- Kit candidates when a second lesson needs them: the selfcheck coach-review (M3 L2 lesson placeholder coachReview), revealGame `scratch` mechanic, media kind `where`; a table form of caseCard (M3 L2's scenario table).

## From DM M5 L3 building (21 Dec 2026, session local_82983b92), next batch
- dm frames (questionTiles, goalCards): no lead line; add lead as on explorer.
- openTable w-ot-mark 42x42 (44; the lesson sets it in lesson.css); dm.css .w-hl-note 13.5 px (14; same).
- known: highlight card 6 px from the nav row (B1).

## From the live coaches (21 Dec 2026)
- sync: add the scripts test:coach and test:coach-live to a lesson's package.json (the tools are synced, the scripts are not; EAI M2 L3).
- test-coach (SCORM part): an auto demo hand that acts on review.coachScreen (O2 moduleMap tabs) writes suspend data during the test (12 -> 13): the test should stop the ghost first, or skip a coachScreen with an auto ghost (DM M4 L1 moved its coachScreen to W1).
- test-coach-live reads ui.coach.frameTitle from the lesson's own ui only, not merged with ui-defaults (EAI M3 L1, M2 L5 failed until they added the key).

## From DM M4 L1's test:fit on 0.3.20 (21 Dec 2026), next batch
- test:fit "text over text" on revealGame memory's open pair: skip what lies under an aria-modal layer (false alarm).
- revealGame memory dialog: contrast warning; w-mp-backbtn 164x32 under 44 (w-mp-x 40x40 already listed).
- decision selfcheck (DM M4 L1 F2): "focus panel not centred".
- the top bar's step words still about 4.1:1 on light photo grounds ("Compare", "Workbook", "Practice"; ACC-01): a darker
  bar veil under the words, or a text shadow, on light grounds.
- a kit-side guard for a layout that grows past the stage after a Check (C3 fields ran 27 px under the bar before the
  lesson shortened its labels): with the fields compaction item above.

## From EAI M3 L2 building (21 Dec 2026), next batch
- decision `pair` (M3 L2 A3, four situations): with 2-3 done chips the card narrows and `.w-ans-tag` prints over the
  option title (tag on its own line in narrow cards); a done chip shows a tick even when answered wrong (a cross);
  `stage.top.text` not shown on pair. Lesson workaround: style `no-tags`.
- `deliverable` card on a photo ground is see-through glass (rgba white .07), against LAY-25: solid by default (the
  lesson's `solid-parts` uses var(--wl-rg-panel)).
- Kit candidates (second lesson using them): EAI M3 L1's `bringLeave` (with an optional question), `keyNote`,
  `homeworkFile` + `downloadCard` (copied into eai-m3l2-selfstudy/templates/m3l2.js).

## From EAI M3 L2 (21 Dec 2026, Noy: every lesson ships with the live coach, COA-03)
- coach: DONE in 0.3.22: screen.coach.note sent. Open: per personal-path level (variants merging coach.note).
- decision selfcheck: a coach-review mode ("Review my card with the coach" opens the panel, screenType review, case notes); offline it falls back to the rows.
- DONE in 0.3.22: caseLabels reads content.card.rows first.
- package/check: fail when kit.json coach.url is empty (no release without the live coach).
- Catch-up (each lesson's own session): coach page, pack, caseKeys, go-live record for dm-m4l1, dm-m5l3, eai-m2l3, eai-m2l5, eai-m3l1.

## From the 0.3.18 shots (new manager, 21 Dec 2026)
- sortDeck demo hand: while the carried card goes back up to the deck, the tree's branch lines draw over its words for about
  half a second (EAI M1 L4 S03, frame at 1.9 s). Keep the carried card above the branch lines (z-index) while it moves.
- check-overflow "covered": skip controls under an open speed menu, as under an open card (DM M2 L2 V1 "speed menu open":
  the big Play under the menu's items, by design). Known lesson-own items found at the same pass, for their next pass:
  EAI M2 L3 CPY-08 on its own types (gap under the heading 3 to 31 px), EAI M2 L5 D1 (its flip card's front button under
  the open back), EAI M1 L4 S19B "every note full" (text off stage at the maximum length).

## From DM M5 L3
- DONE in 0.3.19: highlight and spotCard dm looks (CHANGELOG 0.3.19).
- Lesson-own for now (come here if a second lesson needs them): revealGame mechanic "lens"; "Link the pages" line-matching game; stages with a Fix button and a before/after picture; quiz with a growing people figure.
- From EAI M4 L4 (24 Dec 2026): tools/walk-wrong.mjs has no hook for a lesson's own screen types and stops there (at its O5); the lesson carries its own tests/walk-wrong.mjs until the kit has the hook.
- From EAI M4 L4 (24 Dec 2026): test:fit "text over text" also counts an aria-hidden copy lying behind an opaque window on purpose (its E1). Same family as the revealGame memory false alarm above: fix both together.
- A **comic** type (CRK-26; Noy, 21 and 24 Dec 2026): not built until a lesson has a story worth it. Then: 4 to 6 pictures without text, speech bubbles as real text in the content, panels that open one by one, one action at the turn. The first lesson sketches and builds it; take it into the kit from there.
- Tests to consider, from Noy's notes on EAI M3 L2 (24 Dec 2026): objects that can be pressed in a photo scene against the photo behind them (LAY-47); an input whose table or card stays empty after saving (INT-21).
- INT-22 as a test (Noy, EAI M4 L4, 24 Dec 2026): on every arrival state, click each control that looks pressable and fail when nothing changes; list filled circles, pills and menu lines that are no control.
- caseCard with six or more saved answers squeezes their lines until letters are cut (EAI M4 L3, 24 Dec 2026): `.w-oc-dones` needs `grid-auto-rows: max-content` so the list scrolls. The lesson holds it with its own style `whole-lines` until the kit has it.
- From EAI M4 L4 (24 Dec 2026): (1) check INT-08 passes on a hand in the type's code that never plays by itself (ctx.ghost plays only on the first screen of its ghost type unless ghost.auto is true); (2) check: warn on two light dot grounds in a row (LAY-40), not only on the total; (3) check: name every caseKey with no label, which test-coach-live needs.
- From EAI M4 L3's every-screen review (24 Dec 2026; the table is in its planning/NOY-EYES.md): caseCard gives the current step no tick after Save and keeps the old first row on screen; decision's feedback pointer does not aim at the chosen card (risk, scene); the highlight's marker in use looks switched off; the flag on `flags` map has drag dots though it is clicked.
- From EAI M4 L4's and M4 L3's every-screen reviews (24 Dec 2026): the end screen shows "Lesson complete" over "Not passed" with no way back to the review; the result screen says the score three times.
- From EAI M3 L2 (27 Dec 2026), none urgent: (1) test-coach-live expects an empty note on every screen, though the coach takes notes since 0.3.22; (2) the coach's context is not sent again after an edit on the same screen (the lesson re-sends it itself in coachReview, G3); a coach beside the learner's own table could be a kit type; (3) podcastStage: the 45 s limit of fast/toEnd is too short for a 3:46 podcast, and its locked label is missing in the tests' content; (4) sortDeck counter wording; (5) check: "Next question" looks weaker when it is ready.
- From the lessons of 28 Dec 2026 (after 0.3.37): (1) one iPhone frame as a kit component, for every phone on a screen (LAY-49; Noy asked in several lessons): start from DM M7 L3 templates/iphone.js at 33e50398 (268 x 548, a real iPhone's proportions: Noy found the first size squashed), DM M8 L1 has one too; (2) a helper that places a ring or label on a photo at every window size (LAY-47): EAI M5 L5 put() in templates/m5l5b.js; (3) the demo hand that really pulls a slider and stops when the learner takes over: DM M8 L1 drag() in templates/hand.js; (4) decision.fill writes the choice into the line before Check; (5) decision.rounds: the chosen radio is filled before Check, and the quote sits above the answers (4 and 5 from DM M7 L3); (6) INT-23 leftovers: the score line moves a few px when it sits in a panel that grows, and steps left when "Show me how" appears.
- Tries line, from EAI M4 L5 (28 Dec 2026, df2b54fd; details in Self-Study Standard\TRIES-LINE.md): (1) no way to say that one screen gives two tries first and one try after; the lesson solved it in its own copy of scoreline.js, and a full sync would erase that, so take it into the kit before such a lesson syncs; (2) a lesson type that saves its state must report the second try again when the learner comes back: write it in CATALOG beside ctx.secondTry().
- From DM M7 L3's second student run (28 Dec 2026): (1) the chapter opener's big number differs from "Chapter n of 8" in the bar and in "Review Chapter n" on the result (also DM M8 L1); (2) the feedback bubble's arrow points at the first card, not the chosen one (also seen on decision in EAI M4 L3); (3) after a wrong answer with one try only the wrong pick is explained, never why the right one is right; (4) reloading a two-try screen after a wrong first try shows "Try 1 of 2" again (DM M8 L1; EAI M4 L5's copy keeps it).
- From EAI M5 L5's student run (28 Dec 2026): (1) the menu shows a chapter's minutes without the practice inside it (20 min for a chapter with a 50 min practice); (2) the demo hand ends on the last option, which can be the right answer: it must never stop on the right one.
- check-overflow counts transparent frames as an overlap with the tries line (EAI M2 L3, four screens; looked at by eye, nothing is touched): measure only what is painted.

## From DM M8 L8, 30 Dec 2026 (small, for the next kit version with other changes)
- `client`: after a wrong reply the client answers with `why`; the wrong option's own `feedback` is never shown. Show it, or drop the field from the catalogue.
- `decision`, figure variant: after Check the head moves up and the "1 try" label can lie on the context line. DM M8 L8 has a margin in its lesson.css.

## Idea from EAI M6 L2, 30 Dec 2026 (ask Noy first)
- `takeAway` (`templates/m6l2e.js`, screen TK, between the last practice and the homework): what the learner wrote in the lesson, with Copy, and save as PDF. It answers Noy's "where does everything they wrote go?" and fits every lesson with writing.

## From the uniformity round, Implementor (31 Dec 2026)
- the tries line takes one number for a whole screen (EAI M4 L5 E2, DM M4 L1 G1).
- flags `map`: a right answer gets an empty title, so no "Correct." (EAI M3 L1 G2).
- check-overflow, false alarms: the tries line over an empty corner of a sheet; CPY-08 on a line under the heading that CSS order places; an answer tag that sits on its card's edge.

## From the uniformity round, Digital Marketing (31 Dec 2026)
Each line: what happens, where it was seen, what the lesson did meanwhile.

1. `ghost: { obvious: true }` is not honoured by the kit's own types: "Show me how" still appears. M2 L2 (O3, CALL, S05, S06, S11, S15, S17, S32), M7 L3 G1. Lesson: `auto: false` plus CSS that hides the button (M2 L2).
2. revealGame charts take yellow from `--wl-md-gold`. M2 L2 K1. Lesson: overridden on `:root`.
3. revealGame buttons are under 44 px. M2 L2 K1. Lesson: CSS.
4. openTable: the marks are 42 px and ochre (`--wl-ot-mark`), and the callout pushes under the bottom bar. M4 L1 D4. Lesson: colour and spacing overridden; the 42 px stays.
5. revealTable cuts a three-line text once there is a line under the heading. M2 L2 S15. Lesson: CSS.
6. sortDeck keeps "Here are the right places." after the second miss.
7. No restart of the tries line for each item. M4 L1 G1 draws its own.
8. `cases` takes one line for every wrong pick. M5 L3 B2P. Its Check stands under the answers, not in the bottom bar. The line under the heading was dark on a dark ground (lesson CSS), and the sheet's box runs under the tries line.
9. The tries line leaves an empty place when "Show me how" goes.
10. The builder's hand points at the column title, not at the button. M2 L2 S17 (hand turned off).
11. The fields variant does not show the learner's own pick after the second miss. M2 L2 S32B.
12. Feedback "inset" in a narrow card does not wrap its button. M5 L3 G1 collapsed until the card was made taller.
13. At 200% browser zoom the whole lesson shrinks to fit, so text does not grow (all lessons).
14. test:review: the review page opens every film at once and Vimeo closes the connections past the first two, so a lesson with three films or more fails on "no console errors" (M2 L2, M6 L2). The films load one at a time. The test could ignore film requests, or the thumbnails could use the poster only.
15. test:fit and check-overflow name things that are right on the screen: absolute text on a sibling panel read against the page's ground (M5 L3 D2), a lens over the page (M5 L3 B2), a picture clipped by its frame (M7 L3 B4, M4 L1 E3), the film's speed menu over the play button (M2 L2 V1). A lesson has no way to mark a known one.

## Films left in the repo (31 Dec 2026)
- check: warn when a finished film (`temp` not true) plays from a local mp4 (MED, stage 6 section 6). Today it only checks the shape of a Vimeo link, so six EAI lessons were finished with eleven films still in the repo.
- The lessons' own walks: a film from Vimeo loses the test's fast speed when it loads (the player sets it back to 1), so the walk times out. EAI M5 L5 and M6 L1 now set it again every 300 ms; the kit's fast() already does.

## From the student agent on the two oldest lessons (31 Dec 2026; student-reviews\eai-m2l3-2026-12-31.md, dm-m2l2-2026-12-31.md)
- client (pair): the wrong option's reason reads like the right answer (DM M2 L2 S15B); decision fields: no reason after either miss (S32B); the demo hand stays on the locked button for a second after Check (S32B).
- sortDeck / cause sorting: with four or more wrong cards the button covers the feedback line (EAI M2 L3 F5).

## From the accessibility check of the brand colours (31 Dec 2026; Noy's question, 18 lessons, 2,642 screen states)
Measured before and after the colour change: every text on a plain ground and on photos, axe-core (WCAG 2.1 A and AA), and right / wrong screens in grey.
**The four points below are FIXED (31 Dec 2026, Dor asked for it). Nothing here waits for Noy.** Kit part: 0.3.49. Lesson part: in the 18 lessons themselves.
1. FIXED. Turquoise #5AB3AA as a frame or a ring on white is 2.5:1, and a part of the interface needs 3:1. It is #3E868F now wherever the frame says "selected", "now" or "write here". For a new screen: a frame that carries meaning on a light ground is `--wl-teal`, a bar that only decorates may stay `--wl-turquoise`.
2. FIXED. Faded text under 4.5:1: the waiting cards of EAI M3 L2 E1, the cut part of the form in EAI M4 L4 E1, the rows that step back in EAI M4 L5 B5. They still step back, and can be read.
3. FIXED. Meaning told by colour in the words: DM M8 L8 E3 names the answer ("Good" is the answer), DM M8 L1 C1 marks the added people with a plus and the text says so.
4. FIXED. Screen readers: radio buttons, names that left out the words on the button, lists the keyboard could not reach, two drawings with no name, a button inside a button (EAI M2 L3 F5).
Left as it is, on purpose: axe still marks the closed memory cards ("Card 1, face down"), because the hidden word is in the page. The name must not give the word away.
Small, open: when a browser blocks copying, the Copy button of the handoff screen (EAI M1 L4 S19B) shows "Ctrl+C" and its spoken name still says "Copy". The full line is read out from the strip.
Measured again after the fix: 2,600 screen states with axe-core, and every turquoise frame against the pixels beside it.
Not checked: the question screens inside films, a real screen reader, a real phone, the packages in Blossom, self-study lessons outside these 18.
