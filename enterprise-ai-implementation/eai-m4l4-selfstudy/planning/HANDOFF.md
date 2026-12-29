# EAI M4 L4: handoff (24 Dec 2026)

Stage 5. STOP 1 approved 23 Dec. STOP 2 (15 sample screens): Noy, 24 Dec: "the new screens look quite good"; one screen (A4) was
unclear and crowded; "you repeat the same design language a lot; I am not stepping in now because it is a sketch, but it must look
good enough and fit my kit". Both notes are fixed (below). Next: build the rest straight through to STOP 3, no stop per chapter.

## Read, in this order
This file; SKILL.md, `stages/05-build.md`, `courses/implementor.md`; BOARD.md (last section wins); `planning/build-content.mjs`; then
FACTS / CRACKS / `_neighbours-notes.md` section 2 only where a screen needs them. Load the UX skill (PRC-18, PRC-19).

## Built
All 41 screens, both new films in place (B1 = three-paths v2, approved by Noy 24 Dec; E3 = first-morning v3, she has not watched it yet), the walk (`tests/walk.mjs`), the coach pack
(`COACH-PACK.md`, waits for Noy's line-by-line OK, then Practice Studio and `coach.url`) and LESSON-CARD.md.

## Still to do
Noy's first notes (24 Dec, O2 to O5) are fixed, and the same notes were applied to all 41 screens: plain headings, one glowing target and the
hand on every screen that needs it, static things no longer look like buttons, no two light grounds in a row, no caption under the mock-ups.
Next: her notes from chapter 2 on. The live coach is live and was tried on 27 Dec (`COACH-GO-LIVE.md`). Then SCORM upload with the module, hub done (only on her yes), her OK on film 2 (v3).
CRK-03 is settled with the lessons manager (`ownTypesSeen` holds the wording). All 41 screens were reviewed: `NOY-EYES.md` (TST-16).
Tests of 24 Dec on this build: check, walk, scorm, all-wrong, example, review, coach, coach-live, layout rules, overflow and fit on the changed screens.

## Films (`C:\Users\noyam\Desktop\Wawiwa\EAI film upgrade\m4l4\`)
- Film 1 "One task, three paths": v2, 77.5 s, in B1, approved. Film 2 "The first morning": v3, 72.5 s, in E3, not reviewed yet. Both made in Noy's films
  session. The older files (film 1 v1, film 2 v2) stay in assets/video, unused; delete only on Noy's yes (PRC-35).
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

27 Dec 2026: Noy's notes on O3, O5, B3, C1, C2, C3, C6 fixed, and the same faults in the later screens (list in NOY-EYES.md). Known and left: E1 'cut' shows a hidden copy of the page behind the phone on purpose (test-fit reports text over text); F5 cuts very long own text at two lines. Open: her notes on the rest of the lesson, her OK on film 2, SCORM zip not rebuilt, and COACH-PACK.md / the coach pack still describe the old O3 list.

27 Dec 2026, evening: the student agent took the whole lesson; its findings are fixed (report: Self-Study Standard\student-reviews\eai-m4l4-2026-12-27.md). Open in the kit: review links open the chapter opener; END says Lesson complete when not passed. COACH-PACK.md still describes the old O3 list and the old F3 (coach first).

27 Dec 2026, night: kit 0.3.33. tests/walk-wrong.mjs also opens every missed question again (our own types): the learner's own wrong answer shows, never Correct.

27 Dec 2026: R1 and END have no Start over line (one attempt, SCO-02; Noy: the not-passed end stays as in the other lessons).

27 Dec 2026: O3, O5, B4 rewritten after Noy asked for an explanation of the lesson (NOY-EYES.md). The coach pack still describes the older O3, B4 and F3.

27 Dec 2026: Noy asked to mark the lesson done. Coach notes O3, B4, F1, F3 brought up to date. Left: SCORM upload with the module; Noy did not say she watched film 2 (v3).
