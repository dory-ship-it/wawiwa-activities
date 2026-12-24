# EAI M4 L4: handoff (24 Dec 2026)

Stage 5. STOP 1 approved 23 Dec. STOP 2 (15 sample screens): Noy, 24 Dec: "the new screens look quite good"; one screen (A4) was
unclear and crowded; "you repeat the same design language a lot; I am not stepping in now because it is a sketch, but it must look
good enough and fit my kit". Both notes are fixed (below). Next: build the rest straight through to STOP 3, no stop per chapter.

## Read, in this order
This file; SKILL.md, `stages/05-build.md`, `courses/implementor.md`; BOARD.md (last section wins); `planning/build-content.mjs`; then
FACTS / CRACKS / `_neighbours-notes.md` section 2 only where a screen needs them. Load the UX skill (PRC-18, PRC-19).

## Built
All 41 screens, both films in place (B1 holds film 1 v1 until Noy's own version arrives), the walk (`tests/walk.mjs`), the coach pack
(`COACH-PACK.md`, waits for Noy's line-by-line OK, then Practice Studio and `coach.url`) and LESSON-CARD.md.

## Still to do
STOP 3: Noy's notes on the whole lesson, in one round. After it: the coach page (pack approved, Practice Studio, `coach.url`), go-live
record, SCORM upload with the module, hub done (only on her yes), films (her own film 1 replaces B1; her OK on film 2).

## Tests (24 Dec 2026, kit 0.3.29)
Passed: check, walk, test:scorm, test:review, test:coach, check-rules, `node tests/walk-wrong.mjs`, `node tests/walk-example.mjs`. test:fit: one known report, E1 "cut":
the phone window lies on purpose over a faint copy of the same page. The kit's walk-wrong and that overlap check do not know this
lesson's own types (kit gap). Small spacing warnings stay on A4, B2, C3, C4, D2, E2. Not done: a human screen-reader pass.
## Look rules from Noy's note of 24 Dec (keep for every new screen)
- The problem was: white card on dots 11 times out of 14, amber marks, no turquoise edge. Compare each screen with
  `Self-Study Standard\grounds-reference\eai-m1l4.jpg, eai-m2l3.jpg, eai-m2l5.jpg`.
- The marker is now the course turquoise (`--amber` in lesson.css points to it). App cards have the turquoise edge and soft glow.
- One thing to look at per screen; nothing lies on top of the app.
- Two halves, dark panel left and light panel right (A4) is the approved M2 L5 look; do not repeat it on every question.
- Prefer kit types for the rest (LAY-28), and vary: drawings, photos in cards, dark key ideas, not another app card.
- Grounds, replacing the BOARD table where they differ: C4, D1, E4 dark (`darkblur`); C5 light (`dots`). Never more than three of a
  kind in a row, openers counted as dark.

## Films (`C:\Users\noyam\Desktop\Wawiwa\EAI film upgrade\m4l4\`)
- Film 1 "One task, three paths": Noy rebuilds it herself in ANOTHER conversation from `film1-brief.md`. Do not touch or rebuild it. B1 gets a
  clearly marked placeholder until she brings the new one. Existing version: `film1\lesson\m4l4-three-paths-v1.mp4`.
- Film 2 "The first morning": `film2\lesson\m4l4-first-morning-v2.mp4` (with .vtt, cues, poster), 57 s. Sent to Noy; her OK not given yet.
  v2 = the line "It names the field. Before the save, not after." re-recorded with a pause (her note). v1 is kept. Use v2 in E3.
- Her note on the openings: the course's opening is a dark night wide shot with the title in the middle.
- Cost: about 500 to 2,500 ElevenLabs credits a film is normal; she approved this lesson's narration.

## Rules that still hold
Everything Noy sees in Hebrew, plain. Only this folder, and only the m4l4 entry in hub.json. Never the kit (gaps to the lessons manager
`local_84178be2-2ad5-4bd3-a01c-1bfc67885b35`), never `eai-m4l3-selfstudy`. No commit unasked, no Push, no status done without her yes.
Hub: ongoing is committed alone (6f407f2, waits for her Push); the m4l4 link, path and content changes in hub.json are uncommitted and go
in with the lesson. `Desktop\Wawiwa\.claude\launch.json` has the added `eai-m4l4` server (port 8167).

## Commands (run groups in parallel with Start-Job)
`node planning/build-content.mjs`; `npm run stamp --silent`; `npm run check --silent`; `node tools/check-overflow.mjs --only=A4,D1`;
`node tools/shots.mjs A4 D1 --out=planning/shots/<dir>`; `npm run check:rules --silent` (4 to 5 minutes, background).

## Open
Three questions for the head of field (BOARD). A human screen-reader pass. No Lesson Overview or prompt card on Drive.
