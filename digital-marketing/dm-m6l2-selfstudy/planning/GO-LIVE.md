# DM M6 L2: the live AI coach, go-live record

**Approved by Noy in the chat, 27 Dec 2026** ("בסדר, מאושר"). Goes live with the push.

| Field | Value |
|---|---|
| Activity | `dm-m6l2-coach`, the in-lesson chat coach of `dm-m6l2-selfstudy` ("Keywords and Structure", Digital Marketing Specialist, Module 6, Lesson 2) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m6l2-coach/ (after the push) |
| Built from | Practice Studio `activities/dm-m6l2-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()`, session cap 60,000. Offline build in `dist/dm-m6l2-coach__coach`. |
| Pack | `planning/COACH-PACK.md`: 39 screen notes, no answer keys. |
| Program and center | Digital Marketing Specialist. Live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`). |
| Lesson side | `kit.json` coach.url set; caseKeys empty (the lesson stores no free text). Offline tips stay as the fallback. Kit 0.3.35. |
| Live from | pending |
| First real conversation | pending, on the Pages URL after the push |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty and run kit:sync. |
