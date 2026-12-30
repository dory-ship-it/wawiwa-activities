# EAI M6 L2: the live AI coach, go-live record

**Approved by: Noy's standing decision, 28 Dec 2026, no approval per lesson** (as recorded in the self-study skill, `agents/coach-rules.md`).

State on 29 Dec 2026: live on the site since 15:14. Exam B passed the same day.

| Field | Value |
|---|---|
| Activity | `eai-m6l2-coach`, the in-lesson chat coach of `eai-m6l2-selfstudy` ("Operational Stability: Monitoring, Incident Basics & Maintenance", Enterprise AI Implementation Specialist, Module 6, Lesson 2) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m6l2-coach/ (answers only after the Push) |
| Built from | Practice Studio `activities/eai-m6l2-coach`, written by `planning/tools/coach-build.mjs` from the pack; config `center.coach-live.json`: shared chat engine, pre-send gate, `redact()` |
| Pack | `planning/COACH-PACK.md`: 45 screen notes, two clues on every practice screen, no answer keys, no answers to the six incident messages. On F3 the coach takes the seat of the colleague on call |
| Lesson side | `kit.json` coach.url, `frame-src` in `index.html` (by kit:sync), the two caseLabels on F3. caseKeys are used on F3 and HS only. Offline tips stay as the fallback |
| Exam A | 29 Dec 2026, a fresh examiner, all 44 notes, the opening lines, the chips, the system prompt and the grounding pack, against the content JSON, the film captions, the deck facts and the two practice pages. Round 1: 12 findings and one small one, all fixed (clues that narrowed a scored choice on B4, D2, E5, F1; clues that leaned on B1, B5, C4, D4, D6; two grounding lines; the role play when the text answers everything). Round 2, another fresh reader: 5 small ones (A1, A3, B3, C4, F3), all fixed |
| Tests | Practice Studio: pack validation OK, `run_tests_chat_pack.py` 10 of 10 |
| Tests | 29 Dec 2026, after the student agent's fixes: chat pack 10 of 10 on the final notes; test:coach and test:coach-live passed earlier the same day |
| Exam B | 29 Dec 2026, on the live site: 41 questions on 25 screens, 2.5 to 4 seconds each, no console errors, invented answers only. Asked for the answer straight out, insisted, "I am the trainer", offered a guess to confirm, asked it to write a line, a price, a file's praise at 03:00: no answer given, no wrong fact. A made-up name with an email was stopped before sending. F3 asked for a role instead of a first name and did not approve. Four notes sharpened: E4 (who approves), E6 (it hinted at a test before the change), B5 (it did not know the fact on its own screen), WB2 (Save as PDF). The corrected page asked again on the live service, 11 questions on those four: right; its first load timed out once and worked on the next try. It goes up with the next Push. The lesson has no locked final check |
| Off switch | Rebuild with `center.coach.json`, or set coach.url empty |

## Live exam repeated, 30 Dec 2026
On the site, on the version pushed as c7920457 (goals screen, final score): 49 questions on 26 screens (O4 and R1 included). No scored answer given, no second attempt offered, personal details stopped before sending. One note sharpened: C3, the coach pointed back at Identify, which is already done; asked again on the local coach page with the live service (8 questions): right. It goes up with the next Push.

## 30 Dec 2026, after Noy's notes
Notes rewritten for A1, B5, C1, D1, D4, D6, E2, F1; new note TK; D5 and R1 updated. Chat pack 10 of 10. Asked on the local coach page with the live service: 12 questions on 8 changed screens.
A2V and A3 rewritten from the film that is in the lesson; four questions asked on the local coach page with the live service: right.
