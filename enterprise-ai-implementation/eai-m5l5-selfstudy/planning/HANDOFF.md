# M5 L5 handoff: the whole lesson is built, STOP 3

Lesson: Implementor M5 L5 "When to Use Agents vs Simpler Automation", hub course `eai`, lesson `m5l5` (status `ongoing`). Works under the lessons manager 5 ("מנהל שיעורים 5").

## Where it stands, 28 Dec 2026
- STOP 1 and STOP 2 approved by Noy. All 38 screens, the film (1:41) and the live coach pack are built. Noy sees the whole lesson next (STOP 3) and gives her notes on all of it.
- A fresh reviewer read every screen: `NOY-EYES.md`. Items 1 to 19 and 21 are fixed; 20 is a keyboard focus ring that shows only in the test.
- The coach answers only after the Push. Then: Exam B on the site (`GO-LIVE.md`).

## Where things are
- Words: `planning/build-content.mjs` (writes `content/m5l5.json`). Screen types: `templates/m5l5.js` (O3, C1, D1, E4 and the shared helpers), `templates/m5l5b.js` (the rest). Style: `lesson.css`.
- After a change: `node planning/build-content.mjs`, `node tools/stamp.mjs`, `npm run check`. Shots: `node planning/tools/shoot-built.mjs <ids>`. Tests: `tests/walk.mjs` (and `--wrong`), `tests/play.mjs`, `check:overflow`, `test:fit`, `test:scorm`, `test:review`. `index.html` and `src/` come from the kit: only `npm run kit:sync` writes them.
- Film sources, outside the repo: `EAI film upgrade\m5l5\film1\` (`tl.mjs`, `assets.py`, `film.html`, `render.mjs`, `sound.py`, `finish.ps1`). The lesson's copy is encoded smaller (crf 25).
- Coach: Practice Studio `activities/eai-m5l5-coach`, page `../eai-m5l5-coach/`. `M5L5_I1` (owner) is never sent to it.

## Rules that are easy to forget
- Noy sees only Hebrew, short and plain. Commit own files by name, never push. Never set the hub to `done`: propose it.
- `_neighbours-notes.md` and `_teaching-cases.md` hold trainer-only keys, and the repo is public: both are in `.gitignore`.
- Drive course folders are view only. Dor's practice pages are linked, never edited. Kit gaps go to the lessons manager.

## Open, waits for nobody
- Three questions for the head of field, at the end of `FACTS.md`.
- C1 now tells only the four facts of deck slide 14; "hiring, shifts and time off" and "kept coming late" had no source and were removed.

## Waits for kit 0.3.37 (lessons manager 5, 28 Dec 2026)
- E3 (class practice) and F4 (home practice) move from our own `goOut` to the kit's `workbookStop` and `homeStop` once the manager says to sync. Model: DM M7 L3, WB1 and HS. Until then they work with `goOut`. Do not copy dm.css.
- O2 (Where you are) gets Done / Today / Next / Later from the kit by itself.
- The pulsing turquoise outline (`.u-live`) is gone from `lesson.css`: the hand and the line under the heading show the next step.
- The film (E2V) was remade on Noy's note, 28 Dec 2026: daylight, filmed office scenes between the table passages, louder sound (-12.6 LUFS). Source: `EAI film upgrade\m5l5\film2`.

## 28 Dec 2026, after Noy's notes on the whole lesson
Fixed: A2, A3, A4, W2, B1, B4, B5, C3, D1, D2, E2, E5, F2 (and the coach's notes for B5, E2, F2). Left: E3 to the kit's workbookStop and F4 to homeStop, once kit 0.3.37 is ready to sync (the learner's lines are now copied from F2). Then: check, both walks, SCORM, overflow and fit on E3 and F4, the coach note of F4.
The content of E3 and F4 is written: scratchpad handoff-apply.mjs, run after the sync.
Done, 28 Dec: kit 0.3.37, E3 workbookStop, F4 homeStop, tries line from the kit. Dor's M5 L5 pages (f3f6f818) changed only slide numbers and grounding text; the learner's text and times are the same, so nothing in the lesson changed.

## 28 Dec 2026, student agent
Report: Standard\student-reviews\eai-m5l5-2026-12-28.md. Fixed: findings 1, 2, 4, 5, 6, 10, 11, 14, 15, 16; in words only 3, 7, 18. Open: the deck's Microsoft prices (9), a link to the matrix on F4 and a second copy button (3, 17), the menu time (8, kit), B5 with nothing to decide (12), the demo hand ends on the right answer on C3 and D2 (13, kit), the film's label at 1:11 (19), 'same rubric for all three routes' (deck slide 22).
