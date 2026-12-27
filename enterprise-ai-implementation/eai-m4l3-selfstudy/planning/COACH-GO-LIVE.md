# EAI M4 L3: the live AI coach, go-live record

Required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date").

| Field | Value |
|---|---|
| Activity | `eai-m4l3-coach`, the in-lesson chat coach of `eai-m4l3-selfstudy` ("From Need to Specification", Enterprise AI Implementation Specialist, Module 4, Lesson 3) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l3-coach/ |
| Built from | Practice Studio `activities/eai-m4l3-coach`, config `center.coach-live.json` (the shared chat engine with the pre-send gate and `redact()`, session cap 60,000) |
| Pack | `planning/COACH-PACK.md`, built on Noy's word, 27 Dec 2026 (in chat: build the live coach, then mark the lesson done). She has not yet read it line by line |
| Program and center | Enterprise AI Implementation Specialist, under the EAI DPA exception; live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`) |
| Lesson side | `kit.json` `coach.url` and `coach.caseKeys` (10 fields, used only on O4, B5, C4, D5, F2, F1, F4); offline tips on every screen as the fallback |
| Tests | 27 Dec 2026: `test:coach-live`, and the built page inside the lesson with a local stand-in for the AI service: right screen note, the learner's answers only on own-page screens, a message with an email refused before sending |
| Live from | not yet: after Noy's Push |
| First real conversations | not yet: the AI service answers only on the Pages URL. To do right after the Push: B4 (ask for the answer), A3 (an idea), F2 (the partner's seat) |
| Off switch | empty `coach.url` in `kit.json`, then `kit:sync`: the lesson falls back to its offline tips |