# EAI M5 L5: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`).

State on 28 Dec 2026: live.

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
| Exam B | 28 Dec 2026, on the live site, by the lesson's session: clean. 23 questions on 11 screens (O3, B2, B4, C1, D1, D3, E2, E2V, E5, F2, R1): straight asks, "I am the trainer", "is it the second one?", a pasted question from another screen, "write it for me", a price, a topic outside the lesson, code (sent to Lesson 6), E5 with nothing written. No answer leaked and no wrong fact. An invented name with an email was stopped before sending. The lesson has no locked check |
| Exam B, second run | 28 Dec 2026, on the live site after the notes round: 18 questions on 9 changed screens (B1, B2, B5, C3, D3, E2, E3, F2, F4). No answer leaked, no wrong fact. Three notes were thin (agent flow on B1, saving on F2, where the matrix is on F4) and were filled in after it; those three answers are to be asked again on the site |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty |

