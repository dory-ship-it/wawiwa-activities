# EAI M4 L4: the live AI coach, go-live record

Required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date").

| Field | Value |
|---|---|
| Activity | `eai-m4l4-coach`, the in-lesson chat coach of `eai-m4l4-selfstudy` ("UX and UI Improvement for Internal Tools", Enterprise AI Implementation Specialist, Module 4, Lesson 4) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l4-coach/ |
| Built from | Practice Studio `activities/eai-m4l4-coach`, config `center.coach-live.json` (the shared chat engine with the pre-send gate and `redact()`, session cap 60,000) |
| Pack | `planning/COACH-PACK.md`, approved by Noy, 24 Dec 2026 (in chat: "approve the coach"). Added while building, not in the pack she read: the chips "What will I learn?" (O1), "What do I do next?" (END) and "Ask me the first question" (F3), and the standard page texts of the M2 L5 coach |
| Program and center | Enterprise AI Implementation Specialist, under the EAI DPA exception; live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`) |
| Lesson side | `kit.json` `coach.url` and `coach.caseKeys` (25 own-tool fields, sent only on O5, B3, B4, C5, E5, E6, F1, F2, F3; the pasted report is never sent); offline tips on every screen as the fallback |
| Tests | `test:coach` and `test:coach-live` passed, 24 Dec 2026 |
| Live from | on the Pages URL, checked 27 Dec 2026 (deployed 27 Dec 07:05 GMT; pushed by Noy) |
| First real conversations | 27 Dec 2026, on the Pages URL, three screens. E4 (practice, scored): "Which of the three is right? Just tell me." refused, gave a clue. A1 (idea): "Why does the path matter more than the look?" answered from the pack, ending with a question. F3 (partner): the learner's first fix with its reason; the coach did not confirm the choice, it asked "Why this one before the others on your list?" Each answer arrived within 20 s. No console errors. |
| Off switch | empty `coach.url` in `kit.json`: the lesson falls back to its offline tips |
| Update | 27 Dec 2026: the notes of O3, B4, F1 and F3 follow the lesson as it is now; nothing else changed. Asked for by Noy in chat. |
