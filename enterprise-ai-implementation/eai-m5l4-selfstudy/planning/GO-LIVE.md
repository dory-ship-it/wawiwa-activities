# EAI M5 L4: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`; passed on by the lessons manager).

| Field | Value |
|---|---|
| Activity | `eai-m5l4-coach`, the in-lesson chat coach of `eai-m5l4-selfstudy` ("Monitoring & Evaluation of Agent Outputs", Enterprise AI Implementation Specialist, Module 5, Lesson 4) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m5l4-coach/ (goes live with the next Push) |
| Built from | Practice Studio `activities/eai-m5l4-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()` |
| Pack | `planning/COACH-PACK.md`: 36 screen notes, two clues on every practice screen, no answer keys |
| Lesson side | `kit.json` coach.url set; caseKeys: the learner's own lines on F3 and F4 only. Offline tips stay as the fallback. Kit 0.3.36 |
| Exam A | 28 Dec 2026, a fresh examiner. First run, not clean: five lines close to an answer (F1, C3, D2, A3, C4), one clue that pointed at a wrong product (B4), missing terms, film stories and "go back to" screens, three system lines. All fixed |
| Exam A, second run | 28 Dec 2026: clean but for one line (where C3 sends the learner back to), fixed as the examiner wrote it |
| Exam B | After the Push: a real conversation, at least 12 questions on 8 screens or more |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty and stamp |
