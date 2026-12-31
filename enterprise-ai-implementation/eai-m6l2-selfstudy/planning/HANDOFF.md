# EAI M6 L2: where the lesson stands (29 Dec 2026)

## Noy decided
- 28 Dec: the plan approved. Every screen that exists in the kit is the kit's own type, whole; nothing invented. No `openTable`.
- 29 Dec: the new screens seen (stop 2); "the other screens can be built". The film is not to their taste: a films session of this lesson works by Dor's method.

## Done
- All 44 screens, the live coach (offline until the Push), the fresh-eyes round (NOY-EYES.md).
- Texts: `planning/build-content.mjs`, `screens-more.mjs`, `screens-rest.mjs`. Code: `templates/m6l2.js`, `b`, `c`, `d`, `e`, `lesson.css`.
- After any change: `node planning/build-content.mjs`, `npm run stamp --silent`, `npm run check`.

- The student agent (29 Dec): no blocker, ten important fixes, all in. New: the severity scale at the end of D6 (deck slide 21).
- A2V: the film "An answer from Sam" (1:00) is in the lesson since 30 Dec 2026, tagged fictional. The real case (Cursor, April 2025, "reportedly") is told on A3 after the learner answers.

## Next
1. Live since 29 Dec 2026, 15:14. Noy goes over the whole lesson and gives all notes at once: fix them in one round, test, commit.
2. 29 Dec, after the first Push: kit 0.3.38 (O2 along the whole width), no tick before the line under the heading, F1's text at 19 px, E6's hand off the legend, four sharpened coach notes after exam B. Committed, waiting for the next Push. Then kit 0.3.42: the score is final, no Start over; O4 is the kit's goals screen (five goals from deck slide 6, the fourth split in two). When nothing is open: propose "done" to Noy. In `self-study-hub/hub.json` replace the old deck link with V3's at release.
3. The film is in `assets/video` (from `EAI film upgrade\m6l2\film-2\lesson\`); the first film stays in `m6l2\film\lesson\`. `node planning/tools/captions.mjs` shows the captions over it.

## Not in this repo
- Trainer-only answers (the six cards): `Self- Study\EAI\M6L2-trainer-notes.md`. Never here, never in the coach.

## 30 Dec 2026: Noy's notes on the whole lesson, one round
- Kit 0.3.46. 45 screens now: TK "Take your work with you" (type `takeAway`) between F3 and HS answers Noy's "where does everything they wrote go".
- Rebuilt: B5 key board with a real key photo; C1 three photo cards; D1 one picture of the agent, seven switches in four groups, five requests that move; D2 photo and a wall of rockers; D4 is now `twoClocks`, two questions on one timeline (it was a stop clock); D6 read here, write there; E1 two photo doors; E2 three decisions (six things to sort, when to switch, what goes in the file).
- Changed: O1 short title; O4 without the small line; A1 question and message; B6 photos; C3 less text, one slim track; C4 the bottom line tells what to do; E6 Correct / Not quite, untested days marked; F1 names and icons only, the right part opens; WB1 and WB2 "Workbook time · Part N of 2", closer pictures.
- New pictures: Z-Image Turbo, seeds 602101 to 602133.

31 Dec 2026: second student agent run, after the round and the film: 0 blockers, 6 important, all fixed (report: Self-Study Standard\student-reviews\eai-m6l2-2026-12-31.md). Kit 0.3.47. F1 has a button "See the whole file" after the last question. Next: Noy's word to mark it done; the lessons manager sets hub.json.
