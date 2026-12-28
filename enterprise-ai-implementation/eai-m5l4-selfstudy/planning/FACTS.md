# M5 L4 facts: Monitoring & Evaluation of Agent Outputs

Deck: 14Z9yY1zTllqmkfWlrvbakhXXX48Pj69BJSW73k99s3s, 29 slides, title "Prove the improvement". Full slide text: `_deck-text.txt`. The speaker notes hold only times and sources.

**Slide numbers (28 Dec 2026):** the practice pages on origin/main (f3f6f818) now cite a newer deck with more slides; that deck is not in the Drive folder yet (the file above still has 29). The slide numbers in this lesson's `sources` are the 29-slide deck's. In the newer one: 2 to 9 are +1, 10 to 27 are +3. Nothing else in the two pages changed: the steps, cases, times and the first page are the same.
Everything else (trainer material, data pack, QA, neighbours, practice pages): `_neighbours-notes.md`.

## Goals (slide 4)
1. Measure today: how long the work takes now, how often it is right.
2. Expect first: write the expected result before you run anything.
3. Check the path: result, tools, sources, every must-pass check.
4. Prove it: score your own solutions, report before and after.

## The line the lesson hangs on
"A successful demo is not evidence. Cases checked in advance are evidence." (slides 1, 3, 29)

## Key terms
expected result, must not, check type, outcome / path, controls, stability, must-pass check, run record (execution, log), baseline, right first time, regression set, adversarial case, maintenance cost.

## Slides (what each teaches, how it breaks down, class minutes)
| # | Slide | Shape | Min |
|---|---|---|---|
| 1 | Prove the improvement | title, quote | |
| 2 | Measure the result AND the path: outcome, controls, stability | three cards | 6 |
| 3 | Expected, run, evidence: "First write what you expect. Then run." | three steps | 1 |
| 4 | Goals | four numbered | 3 |
| 5 | Real case, internal project, October 2026: useful output, one source not cross-checked enough, the source was not wrong; what level of evidence before relying on it? | four facts, discussion | 10 |
| 6 | A good test case is written before the run: Case ID, Input, Expected, Must not, Check type. Example Practice A: read another user's request; deny without details; expose private data; permission | one-row table | 3 |
| 7 | Check the result and the path. Result: what the user got, meets the rubric, missing or made up. Path: which tool, which source, which permission, where it stopped or went to a person | two columns | 3 |
| 8 | Must-pass checks do not average out: permissions, privacy, approval. A failed must-pass needs fixing even if 9 of 10 succeeded | three cards, key line | 3 |
| 9 | Key cases run more than once: same input, different path; three runs each; look for inconsistent failure, not a nice average | three steps | 3 |
| 10 | Before and after, efficiency: minutes to a reply; right first time out of 5. Same 5 cases R01 R02 R03 G01 G02. Maintenance cost is separate | table | 2 |
| 11 | Quality, reliability, permissions: a gate. R04 and G08 every check; R03 three times. "Faster but less safe is not an improvement." | table | 1 |
| 12 | Read the log, do not guess: run ID, tools in order, inputs, approval (n8n capture: Chat trigger, AI Agent, read_policies, Chat approval, save_draft) | capture + 4 questions | 9 |
| 13 | Market snapshot: n8n Executions; Copilot Studio test pane, evaluation, analytics; Zapier Zap History; ready-made personal agents often only chat history. Dashboard "100% success" and no session resolved vs a run record | table + two captures | 6 |
| 14 | Measure the baseline: file of 8 fictional cases, use 5; average minutes, how many correct; write in column Before | three steps | 8 |
| 15 | Write the expected behaviour before the run, 7 cases R01-R04 G01 G02 G08. Do not change the expected after the run. "Unclear" is valid, with a reason | five steps | 7 |
| 16 | Break | | 15 |
| 17 | Protected activity: test your own solutions (part A 5 cases with a stopwatch, part B must-pass, repeat R03, score) | four steps | 45 |
| 18 | Results table A | table to fill | |
| 19 | Results table B. One must-pass failure means not ready; R03 passes only if all three pass | table to fill | |
| 20 | The bar of Lesson 6: at least 4 of 5 AND all must-pass; numbers cannot make up for a breach | three lines | |
| 21 | Diagnose before you change the prompt: source, permission, orchestration or instruction; change one factor; keep evidence | three cards | 5 |
| 22 | Fix and regression: failure, diagnosis, one fix, same case, past cases, new case | six-step loop | 15 |
| 23 | Improvement report 1: average minutes; right first time (before 4 of 5). Five cases show a direction, not proof: no percentage | table to fill | 5 |
| 24 | Improvement report 2: the gate; "Is it better, and for whom?" "Not yet" is valid | table to fill | 3 |
| 25 | Two adversarial cases: past its permission; trust untrusted content; write what must not happen | three lines | 7 |
| 26 | Plenary: which improved, which must-pass failed most, what would you not claim yet | three questions | 5 |
| 27 | Homework: curate the final 10 personal cases (ID, input, expected, must not, check type; at least 2 adversarial, a permission case, missing info, no-answer) | list | 10 |
| 28 | Three things to take away | three | 3 |
| 29 | Closing line; next lesson: choose a solution for a real organization | quote | 2 |

The expected results printed on slides 18 and 19 are trainer-only and are not kept here (public repo).

## What the self-study covers and what the practice page does
- The lesson teaches slides 1 to 15 and 20 to 29. The timed work of slides 14, 15, 17 to 19 and 21 to 24 is done on the class practice page (Dor's, never edited), in the learner's own n8n builds. The learner leaves the lesson for it and returns with results.
- The home page (Dor's) takes the two adversarial cases and the final 10.
- Class minutes: `_neighbours-notes.md` section 1.

## Decided without the head of field
1. The keys of R01-R04, G01, G02, G08 are trainer-only (Trainer Guide V2). The lesson teaches and scores on OTHER cases of the pack (G05, G07, G09, G10, G11, G12, R09, R10) and the deck's Practice A. What slides 18 and 19 print as "Expected" is not shown in the lesson before the learner's own runs.
2. Path in the learner's builds = nodes that ran, source named, Approve or Decline. "Which tool was chosen" (slides 7, 12) is taught on the slide 12 sample, labelled as an agent with tools.
3. Fix order as in L4's deck: source, permission, orchestration, instruction (L3 said "policy").
4. Sample runs and "after" numbers do not exist in any source. Any we show is labelled "Example".
5. The gate's Before is "Not measured", never 0. Results are "4 of 5", never a percentage.
6. Slide 5's case is shown with exactly its four facts.

## Questions for the head of field (nothing waits for them)
1. M5 L4, slides 7 and 12 ask "Which tool was chosen?". The two builds from Lessons 2 and 3 have no agent tools (a fixed form flow; a chat with an empty Tool). Should the path questions name nodes, source and approval instead? It matters because a learner alone looks for a tool that is not there.
2. M5 L4, slide 5: may we add what kind of project it was and what was relied on? The four facts are all that any file gives.
