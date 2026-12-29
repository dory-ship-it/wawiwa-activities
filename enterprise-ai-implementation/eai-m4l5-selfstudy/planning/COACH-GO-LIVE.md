# EAI M4 L5: the live AI coach, go-live record

Required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date").

| Field | Value |
|---|---|
| Activity | `eai-m4l5-coach`, the in-lesson chat coach of `eai-m4l5-selfstudy` ("Behind the Dashboard: Data, Layers and System Management", Enterprise AI Implementation Specialist, Module 4, Lesson 5) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l5-coach/ |
| Built from | Practice Studio `activities/eai-m4l5-coach`, config `center.coach-live.json` (the shared chat engine with the pre-send gate and `redact()`) |
| Pack | `planning/COACH-PACK.md`, approved by Noy, 27 Dec 2026 (in chat, on a Hebrew summary with the full text linked) |
| Program and center | Enterprise AI Implementation Specialist, under the EAI DPA exception; live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`) |
| Lesson side | `kit.json` `coach.url` and `coach.caseKeys` (27 fields, used only on O3, B6, D4, E4, F1, F2, F3); the labels are in `coachLines` on O1. The line about a pasted password or key (`M4L5_D5`) is never sent. Offline tips on every screen as the fallback |
| Tests | 27 Dec 2026: `test:coach`, `test:coach-live`, and the built page inside the lesson with a local stand-in for the AI service: right screen note, the learner's lines only on own-app screens, a test key in the key question not sent, a message with an email refused before sending |
| Live from | 27 Dec 2026, on the Pages site |
| First real conversations | 27 Dec 2026, on the live lesson with made-up answers: 7 questions on 5 screens, each answered in about 2 s, no page errors. C4: asked for the answer, then asked to confirm two orders: refused both times and gave a clue. A5: did not confirm a layer. B4: explained a link and a copy. D4: asked for the time, action and result in place of a guess. F3: asked the partner questions in order |
| Off switch | empty `coach.url` in `kit.json`, then `kit:sync`: the lesson falls back to its offline tips |
