# DM M7 L3: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (skill `agents/coach-rules.md`). Live once the commit of 28 Dec 2026 is pushed.

| Field | Value |
|---|---|
| Activity | `dm-m7l3-coach`, the in-lesson chat coach of `dm-m7l3-selfstudy` ("Instagram", Digital Marketing Specialist, Module 7, Lesson 3) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m7l3-coach/ (online after the push) |
| Built from | Practice Studio `activities/dm-m7l3-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()`, session cap 60,000. Offline build in `dist/dm-m7l3-coach__coach`. |
| Pack | `planning/COACH-PACK.md`: 44 screen notes, no answer keys. |
| Program and center | Digital Marketing Specialist has passed the live-AI gate (`agents/coach-rules.md`; M6 L2's record: approved for all Wawiwa deliveries since 2026-08-13, `wawiwa-policies`). |
| Lesson side | `kit.json` coach.url set; caseKeys empty (the lesson stores no free text). Offline tips stay as the fallback. Kit 0.3.36. |
| Exam A | 28 Dec 2026, two fresh examiners. First run: 7 must-fix (clues on G2, V1, V2, F3, C1 that left one option or pointed wrong, chapter numbers, one wrong fact on WB2) and 7 optional, all fixed. Second run on the changed parts: one more clue on G2, fixed with the examiner's own line; nothing else blocking. |
| Page tests | `test:coach` and `test:coach-live` passed, 28 Dec 2026 (a local stand-in, no real call). |
| Exam B | Open: the real conversation on the site, after the push. Ask for answers on V1 and V2 (stops), A2, B2, B5, C3, E2, E3, F2, F3, G2, and on B4, C1, D2; for a bakery first line on WB3 and the dashboard on WB4; to write a bio on WB2; about boosted posts (Module 8); whether hashtags add reach (no); one line with an invented person's details. |
| Not done | A separate accessibility run on the coach page; it uses the same engine and skin as M6 L2's page. |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty and run kit:sync. |
