# M5 L5 handoff: plan approved, build next

Lesson: Implementor M5 L5 "When to Use Agents vs Simpler Automation", hub course `eai`, lesson `m5l5` (status already `ongoing`, committed). Works under the lessons manager 5 ("מנהל שיעורים 5").

## Where it stands
- Stages 1 to 4 and the film script are done. **Noy approved the whole plan (STOP 1) on 27 Dec 2026**: board, new screens' sketches, film script. No changes asked.
- STOP 2 built, 27 Dec 2026, waits for Noy's OK: O3, C1, D1, E4 (plus O1, O2, three openers, END) on the kit, port 8170. Words: `planning/build-content.mjs`; types: `templates/m5l5.js`; states, play and walk in `tests/`. Shots: `node planning/tools/shoot-built.mjs <ids>`.
- `check` fails on one line only until the scored screens exist (no scored question). The hub.json path line is written but not committed (the file holds other sessions' edits): commit it at STOP 3.
- Not built: all the other screens, the film, the live coach pack.

## Read
- `FACTS.md`, `CRACKS.md`, `BOARD.md`. Real texts and layout of every frame: `tools/frames.mjs`. Film script, coverage, additions: `tools/plan-data.mjs`. Pictures: `node tools/build-plan.mjs`, then `node tools/shoot.mjs [ids]` gives `shots/`.
- `_neighbours-notes.md` and `_teaching-cases.md` hold trainer-only keys. The repo is public: never commit these two.

## Next (skill stage 5)
1. Build first the four special screens on their real content, for STOP 2: O3 (the bill), C1 (comic), D1 (path game, the moment to remember), E4 (the bill, second mode). Compare each with its sketch (`sketch-*.jpg`). Then stop and show Noy.
2. Then everything else straight through to STOP 3. No approval per chapter.
3. In parallel after the approval: the film E2V (stage 6, §3a one-world film; first test that Wan clips download) and the live coach pack for E5. The film never holds the screens.

## Settle while building
- The frames show one round of each multi-round screen. Still to write from FACTS and the deck: A1's six cards are written; A2's six "not guaranteed" lines (slide 5); A3's four rounds (slide 6); B2's six lines (slide 8); B4's four needs (slide 9); B5's five tools with their plans (slides 10 to 13, prices with "vary by plan, region and release", never scored); C3's second situation; D2's six voices (three justifications of slide 18, three that do not justify).
- Every wrong option gets its own reason. Shuffle so the right option is not always first or longest.
- D2: record six voices; the text also shows on screen.
- E1's example numbers (6 minutes, 1 of 3 runs, Decline) are mine; the 11.4 minutes is from the materials. E1, the film and E2 must use one version. E2 must not repeat the film's "feels safe" slip.
- Personal path: checkpoint after B4 (8 items); variants only on C2, E1, E4.
- Slide 25's dates: "announced", never "closed".
- Light text sits only on the dark band over the photo in A1 and D2 (contrast).
- Film key picture `img/film1.jpg` has garbled grid headings: clean them in production.
- Photos: originals in `img-src/`, used crops in `img/`.

## Rules that are easy to forget
- Noy sees only Hebrew, short and plain. Commit own files by name, never push. Never set the hub to `done`: propose it.
- Drive course folders are view only. Dor's practice pages are linked, never edited.
- Kit gaps go to the lessons manager, never edited from here.

## Open, waits for nobody
Three questions for the head of field, at the end of FACTS.md and on the plan page.

## From the lessons manager, 28 Dec 2026 (relayed, check at the source before acting)
- The live coach: built and turned on by this session once the screens are final, before STOP 3. Rules and the two exams: the skill's `agents\coach-rules.md` (read it first).
- Before building the rest: `npm run kit:sync`, then `scoreTries` on our own scored types and a hint on each sort card (kit CHANGELOG, top entry).
- Noy's notes at STOP 2 are fixed (receipts, E4 as a tower of parts); still waiting for the OK to build the rest.
