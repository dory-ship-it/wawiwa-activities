# EAI M6 L2: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`).

State on 29 Dec 2026: built and connected, waiting for the first Push. Exam B comes after it.

| Field | Value |
|---|---|
| Activity | `eai-m6l2-coach`, the in-lesson chat coach of `eai-m6l2-selfstudy` ("Operational Stability: Monitoring, Incident Basics & Maintenance", Enterprise AI Implementation Specialist, Module 6, Lesson 2) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m6l2-coach/ (answers only after the Push) |
| Built from | Practice Studio `activities/eai-m6l2-coach`, written by `planning/tools/coach-build.mjs` from the pack; config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()` |
| Pack | `planning/COACH-PACK.md`: 44 screen notes, two clues on every practice screen, no answer keys, no answers to the six incident messages. On F3 the coach takes the seat of the colleague on call |
| Lesson side | `kit.json` coach.url, `frame-src` in `index.html` (by kit:sync), the two caseLabels on F3. caseKeys are used on F3 and HS only. Offline tips stay as the fallback |
| Exam A | 29 Dec 2026, a fresh examiner, all 44 notes, the opening lines, the chips, the system prompt and the grounding pack, against the content JSON, the film captions, the deck facts and the two practice pages. Round 1: 12 findings and one small one, all fixed (clues that narrowed a scored choice on B4, D2, E5, F1; clues that leaned on B1, B5, C4, D4, D6; two grounding lines; the role play when the text answers everything). Round 2, another fresh reader: 5 small ones (A1, A3, B3, C4, F3), all fixed |
| Tests | Practice Studio: pack validation OK, `run_tests_chat_pack.py` 10 of 10 |
| Tests | 29 Dec 2026, after the student agent's fixes: chat pack 10 of 10 on the final notes; test:coach and test:coach-live passed earlier the same day |
| Exam B | not yet: after the Push |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty |
