# HANDOFF: EAI M6 L2 (28 Dec 2026)

Lesson: "Operational Stability: Monitoring, Incident Basics & Maintenance". One lesson, one session: the next session replaces this one.

## Where it stands
- STOP 1 passed: Noy approved the plan on 28 Dec 2026, one note, fixed in the plan (O2, see BOARD.md).
- Built for STOP 2 (28 Dec 2026): the opening (O1 to O4), the six chapter openers, and one working sample of every new structure: O3, C3, C4, B3, D4, D1, D2, B5, E3, D6. Shown to Noy; wait for the OK before STOP 3 work on them.
- After the OK: the other screens, from tools/frames.mjs. planning/screens-more.mjs already holds the texts of A3, B4, C2 and E5 and the final ORDER (not wired in yet); the looks "phone" and "chat" of `rounds` still have to be drawn.
- The film A2V is finished (29 Dec 2026, 1:22): "EAI film upgrade\m6l2\film\lesson" holds the film, captions and poster. Shown to Noy in the chat; still to upload to Vimeo and to wire into the lesson.

## How the lesson is built
- Every word: planning/build-content.mjs writes content/m6l2.json. Types: templates/m6l2.js (helpers, O3, C3, C4), m6l2b.js (B3, D4, B5, E3), m6l2c.js (D1, rounds, D6). Looks: lesson.css.
- After a change: `node planning/build-content.mjs`, `npm run stamp`, `npm run check` (read stderr too: a crash in the check once looked like a pass). Until R1 or END exists the check fails on "completion" only.
- Look: `node planning/tools/look.mjs C3 D4`; beside M6 L1: `node planning/tools/side.mjs O1 O2`; overflow in shares, in the background: `powershell -File planning\tools\overflow-all.ps1 "C3,D4" 9` (always name the screens); mouse: `node tests/play.mjs --only=C3`; walk: `node tests/walk.mjs`.
- Field names the kit reads for itself, so never use them for something else: stops, rounds, options, cards, map, tiles, flags, legend.

## Read, in this order
1. The skill: SKILL.md, stages/05-build.md, courses/implementor.md, the NOY-PRINCIPLES sections it lists; the learning UX skill.
2. Here: BOARD.md, FACTS.md, CRACKS.md, `_neighbours-notes.md`; tools/frames.mjs holds the real text of every screen and tools/plan-data.mjs the film script. Look: show/1-all-screens.jpg, show/2-special-screens.jpg.
3. M6 L1 as built, never its drawings: eai-m6l1-selfstudy/planning/HANDOFF.md ("How the lesson is built"), content/m6l1.json (the final approval card and wording), templates/m6l1.js.

## Standards come from the kit, never from the drawings (Noy, 28 Dec 2026)
Noy, with the approval to build: "take the standard principles from the kit and don't invent things. It is strange that you did not know these from the start." The plan had drawn "Where you are" by hand and lost its label, its tags and what came before. So:
- Every screen whose model is "kit", and every kit type inside another screen, is built from the kit's type and its CATALOG entry, copied from the newest built lesson of the course (M6 L1), whole: label, tags, status words, footer, buttons, hand, feedback, tries. This holds for O1, O2, O4, W1 to W6, A2V, C2, WB1, WB2, HS, R1 and END. The drawing gives only the content; where the two differ, the kit wins.
- Before writing a type of the lesson's own, check CATALOG-INDEX and the album of approved screens again. The three special screens and the new structures keep the kit's frame, grounds, fonts, colours, buttons, hand and feedback strip too.
- Before STOP 2, put each kit screen next to the same screen in M6 L1 and look for what is missing.

## New structures for STOP 2
O3 (the window and the board, four seasons), C3 (the service desk game, the moment to remember), C4 (the video call), B3 (drag two lines, then play the weeks), D4 (run the day, stop the clock), D1 with D2 (switches on a map), B5 (take four keys), E3 (choose a stage), D6 (messages one at a time). Models for the others: the "model" of each screen in BOARD.md.

## Decisions to keep
- 29 points (A3 1, A4 3, B4 5, C2 5, D2 5, D5 2, E5 4, F1 4), pass 70. Check the count against the kit: M6 L1's sortDeck counts as one point.
- One silent personal path: checkpoint after B4 (9 items); variants only on C3, D3, E3, F3.
- E4 was planned on the kit's open table. Noy (28 Dec 2026) wants it gone from new lessons, so E4 is a chat window like D6: the messages on the left, the answer of the clicked one beside them.
- C3: the track never names the next step ("Your move") before it is done. It must stay possible to go back to 09:18.
- D3: requests came in yesterday, backup at 09:00, version 1.4 changed two of them at 09:16, one more came at 09:31. That order is what makes the restore right.
- D6 shows what happened, one card at a time (slides 33 to 38), and never a solution. The questions and the log are on Dor's page.
- F3: the coach plays the colleague on call. Offline: three self-check questions.
- "Agent" is the AI only. No personal names, only roles, except Sam (the bot).
- No podcast and no comic (both are in M6 L1). One film: A2V, the picture is planning/img/film1.jpg.
- The kit writes the status words, the tries line and the scores. Write none of them.
- Pictures: planning/img (ch1 to ch6, sd, jun, oct, dec, p1 to p6, film1), made for this lesson.
- Trainer-only answers stay out of the repo: Self- Study\EAI\M6L2-trainer-notes.md.

## Rules from Noy for this work
- Never push, never delete without their OK, never stash, reset or switch branches. Commit only this lesson's files, by name.
- Every line they see: Hebrew, short, no paths, versions or test names, gender-neutral. One question at a time.
- Never edit the kit; gaps go to the lessons manager (local_15dacd91-a254-4540-85c8-632b780f1ada), and write there only when a batch is ready for Push, when blocked, or for a kit gap.
- Two or three browsers side by side in tests, no more. Stop only your own programs.
- The live coach is built and turned on at the end without asking. The student agent runs before the lesson is shown as a whole. "Done" is only proposed.

## Open
- The hub still links the older deck: replace the link at release (FACTS.md, line 3).
- The travel agent's approval card is on none of Dor's practice pages, so O4 only says: use the travel requests agent.
- For the head of field and for Dor: the lists in BOARD.md. The lesson does not wait for them.
