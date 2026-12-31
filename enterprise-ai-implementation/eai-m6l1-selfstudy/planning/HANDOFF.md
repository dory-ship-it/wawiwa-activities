# HANDOFF: EAI M6 L1 (28 Dec 2026)

Lesson: "Testing Checklists, Evaluation Workflows & Governance Models". One lesson, one session: the next session replaces this one.

## Where it stands
- STOP 1 (the plan) and STOP 2 (the new structures) passed on 28 Dec 2026, no notes.
- Built: 39 of 40 screens, the film A2V with them. Texts: planning/screens-more.mjs (the later 23) and build-content.mjs.
- Missing: BP, the podcast. It joins by itself when assets/video/m6l1-podcast.json exists (the fields podcastStage needs: media with src, poster, captions, cues, duration). Noy likes the voices, but Clara and Marcus are already in M3 L2, so the cast is new: Julia (host) and Victor (guest), other room (28 Dec 2026). A moving sample goes to Noy first (planning/show/podcast-sample.mp4), then the full production. Work: film-work\eai-m6l1\podcast (stills3, clips3, voice3). 29 Dec 2026: Noy approved Julia and Victor. Lines 1 to 11 are finished (planning/show/podcast-draft.mp4). Lines 12 to 18 (about 1,000 credits) wait for the monthly renewal of the ElevenLabs credits: Noy chose to wait, 29 Dec 2026. Never press Generate while the site says the workspace limit is reached; check the balance first. Then: prompts.md, "How to finish"; then assets/video/m6l1-podcast.json, build, the coach note of BP against the recording, tests. Status: film-work\eai-m6l1\podcast\prompts.md, last note.
- The film: made in EAI film upgrade/m6l1/film (README there). Its times sit in assets/video/m6l1-nine-seconds.json.
- Fresh eyes on every built screen: done, planning/NOY-EYES.md round 3. Student agent: done, both blockers and the important points fixed (Self-Study Standard\student-reviews\eai-m6l1-2026-12-28.md).
- Live coach: built, connected, exam A passed. It answers only after the Push; then exam B (planning/GO-LIVE.md).

## Read, in this order
1. The skill: SKILL.md, stages/05-build.md, courses/implementor.md, the NOY-PRINCIPLES sections it lists; the learning UX skill.
2. Here: BOARD.md, FACTS.md, NOY-EYES.md; planning/build-content.mjs (every built screen's texts); templates/m6l1.js (helpers and the way of working), templates/m6l1b.js; lesson.css.
3. tools/frames.mjs: the real texts of the screens that are left (built screens: build-content.mjs wins). Film script: tools/plan-data.mjs. Podcast script: tools/podcast-data.mjs.

## How the lesson is built
- `node planning/build-content.mjs`, then `npm run stamp`, then `npm run check`. Port 8171 (launch.json: eai-m6l1).
- Own types share one way of working (from M5 L5): `guide()` with G.now(lead, element), G.say(text, kind, [label, fn]), G.end(text); the line under the heading always says what to do now. `photoLayer` + `onPhoto` keep marks on a photo at every window size.
- No inline style attributes in HTML strings (CSP), no hex in src: colours are `--m6-*` in lesson.css.
- CSS trap: `.u :is(p, ul...)` and `.u button` reset margin and padding, so own rules on p, h2 and button need the prefix `.u .x`.
- Every state is in tests/states.mjs; every special screen is played with a real mouse in tests/play.mjs (add the new ones).
- Fast look: `node planning/tools/look.mjs [--w=1600 --h=720] [--motion] [--cols=2] [--only=arrival,end] A4 F1` gives sheets in planning/shots-look. The hand in stills is the demo hand, not a fault.
- `check:overflow` is slow (A4 about ten minutes): run it in the background, two screens per process.
- Models in other lessons: M5 L5 templates/m5l5b.js `rounds` (A3, A5, D3, E3) and `sixVoices` (D1); M5 L4 `testBench` (E2); M2 L3 `flowCompare` (E5) and `fishbone.sort` (B2); M3 L1 warmup and doors (B3, D0, C1); kit: deliverable, sortDeck (C2), flags (E6), workbookStop, homeStop, video, podcastStage.

## Changed after the fresh-eyes review (keep it so)
- A4 night 2 is "Cleans up records": the gate saves it, because it asks before a delete. Night 3 changes settings, so the gate never asks. (GAME-A4.md shows the earlier night 2.)
- C3 questions: "What proves that the system refused?", with "Last change" as one more wrong option; the log keeps the earlier line; the way around is an "export tool".
- F1: a second promise is "Still a promise", never "An honest answer"; the desk team lead's answer is marked "Clear owner".
- F1 judges evidence: the operations manager needs two numbers (one on the second answer), IT a result with an attempt or a record, the desk lead's role wins over "not sure".
- E6: a line that was flagged and can stay says why.
- F5: the agent tried again and the system refused it. B5: "an approved way", not "a path".
- E4 heading: "Four people, one approval. Who does what?"

## Test state (28 Dec 2026)
- check, play (real mouse and keyboard, every special screen), walk (right answers: 26 of 26; other answers: does not pass) passed.
- check:overflow: planning/tools/overflow-all.ps1 runs it on groups, two processes at a time, in the background.
- A real lesson-long listen to the film and the podcast: nobody has done it yet.

## Decisions to keep
- 26 points (A3 1, A5 4, B2 5, C2 1, C3 3, D3 4, E3 4, E6 4), pass 70. The board counted 31; the kit gives the six cards of C2 one point together. Choice = 1 try, drag and flag = 2 Checks. The kit writes the try line; write nothing about tries or scoring on screens.
- Personal path: silent, 10 items: A3 (1), A5 (4), B2 (5) write the store M6L1_PATH; variants on D2, E2, E4, F1 only. Visible: E5 writes M6L1_MODEL (committee / center / units), F1 reads it.
- One meaning per limit everywhere: a gate = a person approves before a delete.
- 02:14 belongs to Anna's log line and the podcast only. The travel agent is never called read-only (C3's agent is another one).
- Nine tests, not ten. D2 ends with: "Stuck on the evidence? Then there is probably no control yet." E6 has a Task line, not an Autonomy line (the travel agent's level waits for the head of field).
- F1 end: "Copy my answers", and "Practice with the live committee" when kit.json coach.url is set.
- workbookStop and homeStop come from the kit; the practice pages are Dor's, link only: eai-m6l1-class/ and eai-m6l1-home/.
- Kit 0.3.37. `scoreTries` on every scored type of the lesson's own, `ctx.secondTry()` on the first wrong Check of a two-Check one; no endless glow; iPhones only (LAY-49); marks hold on photos (LAY-47).
- Hub: path, content and the deck link are in.
- Trainer-only answers stay out of the repo: Self- Study\EAI\M6L1-trainer-notes.md.

## Rules from Noy for this work
- Never push, never delete without their OK, never stash, reset or switch branches. Commit only this lesson's files, by name (hub.json also holds other sessions' edits: stage only this lesson's lines). The Drive course folders are view only.
- Every line they see: Hebrew, short, no paths, versions or test names, gender-neutral. One question at a time.
- Never edit the kit; gaps go to the lessons manager (local_15dacd91-a254-4540-85c8-632b780f1ada), and write there only when a batch is ready for Push, when blocked, or for a kit gap.
- The live coach is built and turned on at the end without asking.
- Other sessions run heavy tests on the same computer: a few processes at a time, and stop only your own.

## Open
- For the head of field and for Dor: the lists in BOARD.md and tools/plan-data.mjs. The lesson does not wait for them.

## Round 1 of Noy's notes (29 Dec 2026)
A5: a photo per report. B1: photos instead of icons. E3: the agent's file with a photo and the decision as a stamp. E6: a Send back button on every line, four places that fill, the committee's photo. Photos: PHOTOS-ROUND-1.md. Coach note of E6 follows the new action.

## Round 3 (30 Dec 2026)
- Kit 0.3.46. O4 without the small line above the heading; the deliverable line starts with "You leave with". The strip under the practice (templates/m6l1.js, say()) has the kit's one feedback look: grey card, round icon.
- The podcast BP is in, on the kit's podcastStage (big, then the film at the right and the cards at the left, then big). Noy saw the whole film and approved it on 30 Dec 2026. No credits were needed: lines 12 to 18 come from the first full recording of 28 Dec (same voices and words), without the two old names (film-work/eai-m6l1/podcast/work/join-take2.ps1).
- Done in the hub on Noy's word (30 Dec 2026), and live with the podcast. The live coach was asked on BP on 31 Dec: one misleading answer (an agent's access when a person leaves), its note is corrected and checked; it goes up with the next Push.
- Left: Blossom with the module.
