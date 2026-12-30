# EAI M6 L2: where the lesson stands (29 Dec 2026)

## Noy decided
- 28 Dec: the plan approved. Every screen that exists in the kit is the kit's own type, whole; nothing invented. No `openTable`.
- 29 Dec: the new screens seen (stop 2); "the other screens can be built". The film is not to their taste: a films session of this lesson works by Dor's method.

## Done
- All 44 screens, the live coach (offline until the Push), the fresh-eyes round (NOY-EYES.md).
- Texts: `planning/build-content.mjs`, `screens-more.mjs`, `screens-rest.mjs`. Code: `templates/m6l2.js`, `b`, `c`, `d`, `e`, `lesson.css`.
- After any change: `node planning/build-content.mjs`, `npm run stamp --silent`, `npm run check`.

- The student agent (29 Dec): no blocker, ten important fixes, all in. New: the severity scale at the end of D6 (deck slide 21).
- A2V without its film: `caseStory`, one picture and the real case in three sentences. The film stopped until the ElevenLabs credits renew; script, pictures and a sample are ready.

## Next
1. Live since 29 Dec 2026, 15:14. Noy goes over the whole lesson and gives all notes at once: fix them in one round, test, commit.
2. 29 Dec, after the first Push: kit 0.3.38 (O2 along the whole width), no tick before the line under the heading, F1's text at 19 px, E6's hand off the legend, four sharpened coach notes after exam B. Committed, waiting for the next Push. Then kit 0.3.42: the score is final, no Start over; O4 is the kit's goals screen (five goals from deck slide 6, the fourth split in two). When nothing is open: propose "done" to Noy. In `self-study-hub/hub.json` replace the old deck link with V3's at release.
3. The film: the films session ("סרטי השיעור: מודול 6 שיעור 2") delivers to `EAI film upgrade\m6l2\film-2\lesson\`. Put the film, poster and captions in `assets/video`, set `film = true` in `planning/screens-rest.mjs` (check the length and that the captions still say the case is real or fictional), rebuild, look at A3, update the coach's A2V and A3 notes. The files there now are the old film, not committed.

## Not in this repo
- Trainer-only answers (the six cards): `Self- Study\EAI\M6L2-trainer-notes.md`. Never here, never in the coach.

## Next round, with Noy's notes
- Sync to kit 0.3.45.
- O4: drop the small line "What you leave with" above the heading; the deliverable line starts with "You leave with ...".
