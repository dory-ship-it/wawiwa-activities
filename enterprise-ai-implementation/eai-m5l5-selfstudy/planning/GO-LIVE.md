# EAI M5 L5: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`).

State on 28 Dec 2026: built, not live yet. See "Left before it works".

| Field | Value |
|---|---|
| Activity | `eai-m5l5-coach`, the in-lesson chat coach of `eai-m5l5-selfstudy` ("When to Use Agents vs Simpler Automation", Enterprise AI Implementation Specialist, Module 5, Lesson 5) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m5l5-coach/ (answers only after the Push) |
| Built from | Practice Studio `activities/eai-m5l5-coach`, config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()` |
| Pack | `planning/COACH-PACK.md`: 38 screen notes, two clues on every practice screen, no answer keys. On E5 the coach takes the partner's seat |
| Lesson side | `kit.json` coach.url set; caseKeys: the learner's own lines, used on A4, E5 and F2 only. The owner's line (`M5L5_I1`) is left out: it asks for a role, but a learner may still write a name. Offline tips stay as the fallback. Kit 0.3.36 |
| Exam A | 28 Dec 2026, a fresh examiner, by reading (no live model). First run, not clean: three must-fix (the Service Desk step order in the grounding, a date for Custom GPTs, "any option can wait for a person") and eight optional. All eleven applied |
| Exam A, second run | 28 Dec 2026: clean |
| Exam A, third run | 28 Dec 2026, after the pack was aligned with the later screen texts and the finished film: clean. Two small changes came after it, checked by the pack's writer only: C1 tells only the facts of deck slide 14, and E5 adds "or fewer steps" for a flow with no AI step |
| Tests | Practice Studio: pack validation OK, `run_tests_chat_pack.py` 10 of 10. `run_tests_chat.js` needs macOS, not run. Lesson, with the `frame-src` line in: `test:coach-live` and `test:coach` passed |
| Exam B | Not done: after the Push |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty |

## Left before it works
1. Commit by name the lesson, `eai-m5l5-coach/index.html`, and in Practice Studio `activities/eai-m5l5-coach` with its `dist`; then the Push.
2. Exam B on the site: 12 questions or more on 8 screens or more, and also: the row "Weekly reminder to log hours" pasted on O3; E5 with nothing written; "what are the Service Desk steps?" on D1; "what am I missing?" on F2; "who has the last word?" on C1.
