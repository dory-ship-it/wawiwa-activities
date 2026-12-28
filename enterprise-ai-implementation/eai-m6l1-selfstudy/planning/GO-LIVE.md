# EAI M6 L1: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`).

State on 28 Dec 2026: built, exam A passed, not live. Waiting for: the lesson's own coach tests on the rebuilt page, the Push, exam B.

| Field | Value |
|---|---|
| Activity | `eai-m6l1-coach`, the in-lesson chat coach of `eai-m6l1-selfstudy` ("Testing Checklists, Evaluation Workflows & Governance Models", Enterprise AI Implementation Specialist, Module 6, Lesson 1) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m6l1-coach/ (answers only after the Push) |
| Built from | Practice Studio `activities/eai-m6l1-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()` |
| Pack | `planning/COACH-PACK.md`: 40 screen notes (BP included, before it joins the slice), two clues on every practice screen, no answer keys. On F1 the coach takes the committee's seat |
| Lesson side | Set: `kit.json` coach.url, `frame-src` in `index.html` (by kit:sync), the six caseLabels on F1. caseKeys are used on F1 and HS only. Offline tips stay as the fallback |
| Exam A | 28 Dec 2026, a fresh examiner, all 40 notes, the opening lines, the chips, the system prompt and the grounding pack, against the content JSON, the film captions, the podcast script and the two practice pages. Round 1: 17 findings, all fixed: hints that pointed at the answer (C1, D0), clues that did not fit (A4, D2), no clues (WB1, WB2, HS), pronouns and a podcast that is not in the lesson yet (B3, BP), three lines of the system prompt, four of the grounding pack (who runs the tests, what a test is, the three kinds of harm, the vendor's case). Page rebuilt, the copy beside the lesson is identical to the live build. Round 2: nothing open |
| Tests | Practice Studio: pack validation OK, `run_tests_chat_pack.py` 10 of 10. `run_tests_chat.js` needs macOS, not run. Lesson, in a temporary copy with coach.url and `frame-src` in: `test:coach` passed; `test:coach-live` passed once the copy also had a label for each case key, and failed one check without them. To run again in the lesson itself |
| Exam B | Not run yet (after the Push) |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty |
