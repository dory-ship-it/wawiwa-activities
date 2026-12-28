# HANDOFF: EAI M6 L1, in the middle of the build (28 Dec 2026)

Lesson: "Testing Checklists, Evaluation Workflows & Governance Models". One lesson, one session: the next session replaces this one.

## Where it stands
- STOP 1 passed on 28 Dec 2026 (the plan).
- **STOP 2 shown to Noy on 28 Dec 2026, their answer is not in yet.** The new structures are built on real content: O3 + F5 (Friday, then Monday), A4 (night shift game), B4 + B5 (comic, two endings), C3 (the lab), E4 (four people), F1 (committee). What they saw: planning/show/new-screens-1.jpg and -2.jpg, and the lesson itself.
- Built: 17 of 40 screens: O1 O2 O3 | W1 A4 | W2 B4 B5 | W3 C3 | W5 E4 | W6 F1 F5 R1 END.
- Left, 23 screens of known structures (may be built before the answer): O4 | A1 A2V A3 A5 | B1 B2 B3 BP | C1 C2 | W4 D0 D1 D2 D3 | E2 E3 E5 E6 | WB1 WB2 HS. BP joins only with the real podcast; A2V may use the plain poster until the film is ready.
- Then: film (A2V), podcast (BP: one short yes on Clara and Marcus' voices first), tests, live coach on, STOP 3.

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
- F5: the agent tried again and the system refused it. B5: "an approved way", not "a path".
- E4 heading: "Four people, one approval. Who does what?"

## Test state
- check passed; play passed on all special screens, keyboard included.
- check:overflow clean on O3, F5, A4, B5, C3, E4, F1. B4, O2, openers, R1, END: not run on the final files.
- Not run at all yet: test:fit, walk, scorm, review, the 1600 look on the last changes. tests/walk.mjs does not exist yet (model: M5 L5's).

## Decisions to keep
- 31 points, pass 70. Choice = 1 try, drag and flag = 2 Checks. The kit writes the try line; write nothing about tries or scoring on screens.
- Personal path: silent, 10 items: A3 (1), A5 (4), B2 (5) write the store M6L1_PATH; variants on D2, E2, E4, F1 only. Visible: E5 writes M6L1_MODEL (committee / center / units), F1 reads it.
- One meaning per limit everywhere: a gate = a person approves before a delete.
- 02:14 belongs to Anna's log line and the podcast only. The travel agent is never called read-only (C3's agent is another one).
- Nine tests, not ten. D2 ends with: "Stuck on the evidence? Then there is probably no control yet." E6 autonomy line: "Level 2: recommends. A person decides".
- F1 still needs the button that opens the live coach as the committee: add it with the coach (model: eai-m3l2-selfstudy, coachReview).
- workbookStop and homeStop come from the kit; the practice pages are Dor's, link only: eai-m6l1-class/ and eai-m6l1-home/.
- Kit 0.3.37. `scoreTries` on every scored type of the lesson's own, `ctx.secondTry()` on the first wrong Check of a two-Check one; no endless glow; iPhones only (LAY-49); marks hold on photos (LAY-47).
- Hub: path and content are in. The deck link still has to change to 1QoN6mNkel-XjWMNmL02dw1AIbGyosxY6LpOsGCELUPA.
- Trainer-only answers stay out of the repo: Self- Study\EAI\M6L1-trainer-notes.md.

## Rules from Noy for this work
- Never push, never delete without their OK, never stash, reset or switch branches. Commit only this lesson's files, by name (hub.json also holds other sessions' edits: stage only this lesson's lines). The Drive course folders are view only.
- Every line they see: Hebrew, short, no paths, versions or test names, gender-neutral. One question at a time.
- Never edit the kit; gaps go to the lessons manager (local_15dacd91-a254-4540-85c8-632b780f1ada), and write there only when a batch is ready for Push, when blocked, or for a kit gap.
- The live coach is built and turned on at the end without asking.
- Other sessions run heavy tests on the same computer: a few processes at a time, and stop only your own.

## Open
- For the head of field and for Dor: the lists in BOARD.md and tools/plan-data.mjs. The lesson does not wait for them.
