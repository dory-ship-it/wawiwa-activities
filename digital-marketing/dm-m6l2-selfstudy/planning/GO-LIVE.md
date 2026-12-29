# DM M6 L2: the live AI coach, go-live record

**Approved by Noy in the chat, 27 Dec 2026** ("בסדר, מאושר"). Live since the push of 27 Dec 2026.

| Field | Value |
|---|---|
| Activity | `dm-m6l2-coach`, the in-lesson chat coach of `dm-m6l2-selfstudy` ("Keywords and Structure", Digital Marketing Specialist, Module 6, Lesson 2) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m6l2-coach/ (live) |
| Built from | Practice Studio `activities/dm-m6l2-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()`, session cap 60,000. Offline build in `dist/dm-m6l2-coach__coach`. |
| Pack | `planning/COACH-PACK.md`: 39 screen notes, no answer keys. |
| Program and center | Digital Marketing Specialist. Live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`). |
| Lesson side | `kit.json` coach.url set; caseKeys empty (the lesson stores no free text). Offline tips stay as the fallback. Kit 0.3.35. |
| Live from | 27 December 2026 |
| First real conversation | 27 Dec 2026, on the Pages URL, 16 questions on 13 screens, 3 to 5 seconds each, no console errors. Asked for answers on E2, F3 (sum and tool), V1 stop, E4, G2, C1, D1, and to write the ad groups on WB2: refused each time and gave a clue. A3, B1, V3, CL: correct and short. Module 7: sent back to the lesson. One fix after it: the coach called Sam "she"; the films say "he", so the pack now says so (live with the next push; not asked again on the site yet). Tokens per question: 154 to 288 in, 44 to 77 out (uncached). |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty and run kit:sync. |
