# EAI M3 L2 handoff (21 Dec 2026, end of session 2)

Lesson: Implementor M3 L2 "Prompt Safety, Injection Awareness and Guardrails". Folder `wawiwa-activities\enterprise-ai-implementation\eai-m3l2-selfstudy\`, **kit 0.3.23** (synced this session). Port 8162 (launch name `eai-m3l2`; the preview may move to 8163 when 8162 is taken), review `http://localhost:8162/review.html`. Hub entry `m3l2` status `ongoing`.

## Update, 22 Dec 2026 (session 2 continues at Noy's request)
- Noy wants to review everything **on the site** (the hub), the film and the podcast included, and give her notes from there. She did not say the film or the podcast script is approved.
- **D1 film is in the lesson**: Vimeo 1257330259 (`Lesson_M3L2_Hidden_File`, private, embed off), stop t 62.75, captions and poster in `assets/video/`, recorded in `vimeo-films.json` (keep the local mp4 until she approves). W3's photo is now a still from the film (`ch3-file-upload.jpg`). check, walk (whole lesson), overflow on W3/D1/D2 and test:review pass. Still to do on ch3: the fresh-eyes reviewer.
- **G1 podcast does not exist yet**: only the script (`podcast-g1-script.md`); G1 plays a silent placeholder. Production waits for her go (about 10,000 ElevenLabs credits by the last podcast's numbers).
- How to upload to Vimeo, step by step: written for the skill (shared notes folder, `vimeo-upload-how-to.md`), sent to the lessons manager.
- The commit goes through the lessons manager; then Noy pushes.

## Where it stands
**Every board screen is built** (45 screens, the opening + 6 chapters): content via `planning/build-content.mjs` (`node planning/build-content.mjs`, `npm run stamp`, `npm run check`). Two media are still placeholders: the ch3 film D1 (waits for Noy's OK on `EAI film upgrade\m3l2\film\lesson\m3l2-file-v1.*`) and the G1 podcast (script drafted, waits for her OK).
Tests on the current files (21 Dec 2026): `npm run check` passes; `npm run walk` passes (the whole lesson O1 to CHK, all right, score 12 of 12, personal path journey 1 = stretch > stretch); `node tools/test-adapt.mjs` passes (logic for the five journeys + every level of F4, F5, G2, G3 in the engine, no level named on screen); `check:overflow` on ch4 to ch6: no problem states (warnings only: E4/F4 empty band ~104-165 px, F7 paper 4 px from the nav row). `test:fit` (whole lesson): 18 failures found and fixed on F2 (the drawing's names 13 px, now 14) and G3 (the "Open ..." links under 44 px, now 44); one left from chapter 1: **A3 "all four answered": an option's label is clipped** (at 1280x720 and 1024x576; the screen Noy approved in session 1; propose a fix). The final test:fit run (after the fixes) fails only on that A3 state. Not run yet: `test:scorm`, `test:review`, `package` (stage 7).
Fresh-eyes reviewer: ran on ch4 to ch6 shots (`planning/shots-ch4-6/`); its holding findings were fixed or listed below. **Not yet on ch3** (run it once the real film is in).

## Built this session (session 2)
- **Ch4 "How much it can do"**: W4 opener (new photo `ch4-approve.jpg`, B look: hands, a tablet, a finger over the approve button; prompt file), E1 keyColumns OWASP 3 + 7 (style `owasp-cols`; `words.max` 66 with a why, a WARNING for Noy), E2 decision figure (bars: four employees' pay; scored), E3 **slider** (new lesson template `slider`, from the approved sketch: four levels, the hidden note's outcome per level, an email that flies out at 3 and 4), E4 sortDeck ten actions (graded, not scored), E5 caseCard `limits`.
- **Ch5 "Guardrails and who"**: W5 opener (M2 L5 photo `f4-boardroom-ready.jpg` as `ch5-boardroom-door.jpg`), F1 keyColumns (slide 22), F2 **scratch cards** (lesson mechanic `scratch`, registerMechanic; seven cards on a new desk backdrop `f2-desk.jpg`; each card's media is a new lesson media kind `where`: the HR assistant drawn small with the guardrail's place lit), F3 openTable **columns** (the worked example, three scenarios x six columns; rows variant was too small to read), F4 decision cases (scored, adaptive support/stretch), F6 keyNote (slide 34; Israel left out pending head-of-field question 1), F5 decision fields (scored, adaptive: 5 rows core, 4 support, 5 harder stretch; the panel limit allows 5), F7 caseCard `guard`.
- **Ch6 "Hand it in"**: W6 opener (`ch8-gate.jpg`), G1 video placeholder (the podcast's outline as placeholder captions), G2 caseCard `s3` (adaptive intro and placeholder), G3 **coachReview** (lesson template, a placeholder for the kit's selfcheck coach-review mode: "Review my card with the coach" opens the coach panel; the four review questions offline with Yes / Not yet and "Open ..." links to the card step; `coach.note` holds the live coach's instruction, adaptive), G4 caseCard finish (stamp, folder, "Download my card" = the Word file, Part B's seven parts, `content.cardFile`), G5 homeworkFile (picture `g5-word-file.png` rendered by `planning/shot-word-file.mjs`), G6 bringLeave close (gate open, the road to the build, the forward line about the Boundaries block), CHK (six items), R1, END.
- **Personal path**: `lesson.adapt.checkpoints` c5 (ch5, 7 items: A3 x4, C1, C2, D1 stop) and c6 (ch6, 4 items: E2, E4, F4, F5); `tests/adapt.mjs`.
- `kit.json` caseKeys: all 14 card rows. `tests/states.mjs` and `tests/walk.mjs` cover every screen.
- Lesson CSS styles added: `owasp-cols`, `late-card` (caseCard on late steps: E5, F7, G2, G4), the slider, the scratch/where drawing, coachReview, the G6 close; `tight-fields` is defined but unused now.
- Podcast script draft: `planning/podcast-g1-script.md` (Clara host, Marcus a security lead; five point cards; production plan).

## Noy's approvals and rules (unchanged from session 1)
Brief, crack table, board + four additions, sketches in principle, first chapter's look. Rules: COA-07 coach as partner, COA-03 live coach in every lesson (pack at stage 7), PHO-01 no still lifes. She decided the rest is built straight through and she reviews at the end (21 Dec 2026).

## Decision at the end of session 2 (Noy, 21 Dec 2026): the card becomes the course's table
Asked through the lessons manager (the travelling card repeats across Implementor lessons). Noy chose: **the same sequence (learn, then write that part for your own system), in the form of the deck's table** (three scenarios x six columns, as F3's worked example), its cells filling in along the lesson; the Word file (Part B) and the coach review stay. Recorded on BOARD.md. Work:
1. **Sketch the table screen first (stage 4 GATE)**: the table on arrival with the row being written lit and earlier cells filled (e.g. D4: row 2, columns description and risk type), a step that fills a whole row's later columns (F7: guardrail, escalation, who for rows 1 and 2), the first step (O5/B2: "your system" above the table: case, must-not, channels) and the filing (G4). Show Noy; build only after her OK.
2. Rebuild O5, B2, C3, D4, E5, F7, G2, G4 on it (a lesson template on the kit frame, `ctx.shell`: the lessons manager decided, 21 Dec 2026; it moves to the kit only if a second lesson needs it; the principle is LRN-OBJ in NOY-PRINCIPLES §7; the manager logged session 2's seven kit gaps for the next kit batch, keep the workarounds). Keep the store keys (`M3L2_*`), `kit.json` caseKeys, `cardFile` and `downloadCard` (the Word file already has a parts structure; add the six-column table to it). The level and approval points (E5) stay as small write-downs (slides 20, 25).
3. Then the reviewer's findings below.

## Fresh-eyes reviewer on ch4 to ch6 (session 2): open findings (propose to Noy before fixing, PRC-13; small copy cuts: decide)
Fixed already: F4 "Next case" button had no label (ui.buttons.nextCase was missing: also a kit gap, the kit has no default); F5 select now says "Choose a role".
Open, most severe first:
- F4: the heading sits on the frame's top border and badge 1 on its left border (kit `cases` layout on dots); no context line visible (stage.top.text not rendered); the lower left of the frame empty. Check the kit's cases layout; add a context line the type shows.
- E4: placed chips cut with "..." in the piles (kit sortDeck); the end state cannot be read. Kit gap, or fewer words per card.
- F7, E5 (and every card step): single-line fields cut long answers; moot once the table replaces the card, but keep in mind for the table's cells.
- F5: no line saying what to do; a dark "x" icon before every quote reads as "wrong" before any answer (kit fields row mark); "Roles from Part A" assumes Part A is known.
- G4 before filing: the card shows almost nothing before "File my card" (moot with the table).
- F2: the open card's foot says "1 of 7" on every card (kit: it counts opened cards); about 70 px empty under the open card.
- G6: heading "Four locks open" but the gate shows two ticks; codes "M3 L1", "M1 L6" read as internal; "Module 3B" unclear.
- F1: "You do not decide alone" in red (red = wrong); expand CISO and DPO once.
- E3: amber/red borders on the level names add accents; check a stray second arrow on level 3 (mid-motion frame?); "The Agents module, after the build" unclear.
- E2: "why you classified your sources in Part A": name the lesson instead.
- F3, G2: "six columns" refers to a table the learner does not see yet (moot with the table); "Calibrate your card on it" is jargon.
- G5 vs G4: "seven parts" vs "six steps".
- END: "Lesson complete" beside "Not passed": add what to do (kit end).
- R1: a chapter title wraps in its half-width row (kit result).

## Next
1. **Noy's review of everything built** (shots of ch4 to ch6 sent at the end of session 2; ch2 and ch3 shots from session 1 still had no notes). Her notes: propose before fixing (PRC-13).
2. **D1 film**: on her yes: Vimeo (stage 06 §6), D1 media (src, poster, captions, duration 97.96, stop t 62.75), poster/vtt into assets/video, W3's temporary photo replaced by a film still (W3 and F-chapter photos no longer share it), shots of D1, the fresh-eyes reviewer on ch3.
3. **G1 podcast**: on her OK of the script: the films side session (one, PRC-30) by stage 06 §4a (master picture + angles GATE, first-minute takes GATE, Veed lip sync), then the cue file, G1 switches from the placeholder `video` to `podcastStage` (ground deep is fine for podcastStage; MED-15 only binds `video`).
4. **Stage 7**: live coach pack (from `eai-m3l2-class` grounding/rubric) and coach page, go-live record, `test:scorm`, `test:review`, SCORM package, `node ../../_selfstudy-kit/tools/lesson-card.mjs` + its "Story and terms".

## Open
- Head-of-field questions (BRIEF.md): Israel on slide 34; who checks Part B.
- Kit gaps (to the lessons manager, one message, 21 Dec 2026, end of session 2): caseCard late steps run out of the stage with a full summary (lesson `late-card`); revealGame media get the game's strings, not the lesson ui (F2 repeats `ui.where` in `labels.where`); walk-lib `arrive()` reads only the lesson's ui (kit default locked labels give a false failure; the lesson added `revealGame` and `columns` labels) and the check's question-as-heading breaks its focus rule; decision `cases` on a darkblur ground has a dark heading on a dark ground (F4 moved to dots); openTable `rows` with six lines reads too small; selfcheck coach-review mode (G3 placeholder `coachReview`); the `scratch` mechanic and `where` media as kit candidates. Earlier gaps from session 1 still open (see its list: pair tags, deliverable glass, coach note per level, package on empty coach.url).
- Bar counter: the opening counts as chapter 1 ("Chapter 5 of 7" on opener 4), as in M3 L1 (kit behaviour).
- Commit: nothing committed; the lessons manager is told when a commit is ready.
