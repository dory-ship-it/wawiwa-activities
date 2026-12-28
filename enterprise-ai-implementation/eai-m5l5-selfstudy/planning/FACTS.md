# M5 L5 facts: When to Use Agents vs Simpler Automation

Deck: 1NVS4WjDZgVn9E3RKcGDvenUDAZ9DnS4KCdJS5Si6LjE ("EAI-M05-L05 — Slide Deck V1"), 30 slides, read in full 27 Dec 2026. Title on slide 1: "Choosing a solution for a real organization", subtitle "When to Use Agents vs Simpler Automation" (the hub's name). The speaker notes hold only times and vendor sources.
Trainer material, guide, data pack, QA, neighbours, practice pages: `_neighbours-notes.md`.

## Goals
The deck has no goals slide. Slide 2 is the nearest: "Decide by evidence": 1 was value proven, 2 what failures we saw, 3 what a run costs, 4 when approval is needed. "Lesson 1 showed what agents can do. Today you choose what fits the organization, from evidence, cost, constraints and risk."

## The line the lesson hangs on
"An agent is not the next stage of automation. It's a price you pay when the path can't be set in advance." (slides 3, 30) "Complexity is a cost, not a medal." "The simplest option that meets the measure wins." (slide 9)

## Key terms
the four options (ready-made agent, configured agent, automation with an AI step, custom build), three routes (adopt and configure, automate, build), decides / recommends / doesn't touch, evidence sheet, Decision Matrix, inventory card, "Unclear" with a reason, switch-off question.

## Slides (what each teaches, how it breaks down, class minutes)
| # | Slide | Shape | Min |
|---|---|---|---|
| 1 | Choosing a solution for a real organization. "The more complex solution gets no bonus" | title, quote | |
| 2 | Today we don't add a layer, today we choose. Decide by evidence | four numbered | 9 |
| 3 | Need, Choice, Price: the central line | statement | 1 |
| 4 | What is already in the organization? Work suite and identity; systems of record; data rules; approvals that exist; people and skills; budget model | six cards with a question each | 5 |
| 5 | What shapes the choice: security and permissions, governance, data location, fit with systems, convenience, cost and upkeep; each: Ask / A big vendor may give / Not guaranteed | 6 x 4 table | 5 |
| 6 | Four wrong assumptions: a big company will choose a big vendor; a big vendor means it is secure (remember the Copilot case); a small vendor is risky; ready-made means no work | four quote / answer pairs | 4 |
| 7 | Two separate choices: the teaching environment was chosen for learning; the org's solution by the business case; building an agent in class doesn't make it the right solution | three lines | 1 |
| 8 | Demo: the same R03, three ways: configured process (L2) / custom agent (L6) / Copilot Studio agent + agent flow. Rows: who sets the steps; where approval is enforced; what the log shows; what drives run cost; who maintains it | 5 x 3 table | 10 |
| 9 | Buy, configure, automate or build? Option / example / choose it when | 4-row table, key line | 4 |
| 10 | The same flow in three more tools: n8n, Power Automate, Zapier, Make; which plan really stops before saving | four numbered | 2 |
| 11 | Where the approval step sits: Power Automate and Zapier | two vendor captures | 1 |
| 12 | Microsoft route: Copilot Chat; Microsoft 365 Copilot (30 USD per user a month, yearly); Copilot Studio (200 USD a month for 25,000 credits); a person in the loop (preview). "Prices and features vary" | four numbered | 2 |
| 13 | Copilot Studio agent flow: AI step next to human steps; multistage approval in preview | capture, three numbered | 1 |
| 14 | Public case, a controlled experiment: an agent managing real employees employed by the lab; recommended dismissal only after the lab prompted it; the lab, as employer, reviewed; people reviewed and delivered the termination. "An operator's report, not independent research." | four facts | 3 |
| 15 | Delegate the task, not responsibility: agent contribution / human responsibility / boundary "A recommendation is not permission to act" | three cards | 2 |
| 16 | Role-play, three categories: chooses a technical step within granted permissions; recommends, a human decides; doesn't touch. For each action write why | four numbered | 12 |
| 17 | Blank form: select an approved policy source; save a response draft; approve a budget exception; send a written warning. "No right answer without context and permission." | 4 x 3 form | |
| 18 | What justifies an agent? Steps or tools must be chosen dynamically; writing every path in advance is not possible or not worth it; flexibility is worth the complexity, cost and control | three numbered | 3 |
| 19 | Break | | 15 |
| 20 | Evidence sheet: value, failures, cost, approvals x what we saw / what we still don't know. "Don't write gut feeling in place of evidence." | 4 x 2 form | 10 |
| 21 | Decision Matrix: ready-made / configured / automation / custom build x business value, setup time, complexity, security and control, cost to run and keep, maintenance and vendor risk, evidence from Lessons 2-4. Empty cell allowed; a cell with no evidence: "Unclear" and why | 7 x 4 form | 40 |
| 22 | Three routes, one assessment: adopt and configure / automate / build. Same rubric for all three | three cards | 5 |
| 23 | Pairs: partner suggests a simpler option; does it still meet the measure; choose it or justify the extra complexity | four steps | 15 |
| 24 | "What's the simplest thing that still works? It's a quality question, not lowering ambition." | question | |
| 25 | A platform can disappear: OpenAI Agent Builder, shutdown 30 Nov 2026; Microsoft Foundry visual workflows, retirement 1 Dec 2026; AI Builder credits, end of life 1 Nov 2026; Custom GPTs being moved to plugins, no date. "What happens if this is switched off?" | four cards | 10 |
| 26 | Inventory card: owner; purpose and measure; version; where the instructions are kept; data sources; tools and permissions; status; last tested; who pays. Module 6 continues from here | nine fields | 5 |
| 27 | Agent-driven world? answers questions, uses tools, runs steps in a business process. McKinsey 2026 survey (1,719 respondents, May to June 2026): large companies 40% report scaling AI agents, up from 27%; smaller 22%, no change; about 6% get 5% or more of profit from AI | three levels, three numbers | 5 |
| 28 | Homework: evidence sheet, matrix and recommendation, confirm route, inventory card, bring 10 personal test cases to L6 | list | 4 |
| 29 | Three things to take away: an agent needs justifying; decide by evidence; no penalty for simplicity | three | 4 |
| 30 | The central line. Next: build a custom agent, when it is justified | quote | 2 |

## What students receive or answer
- Class page (Dor's, 67 min: 12 + 40 + 15), four free-text boxes: the four actions with a reason; the evidence sheet; the matrix and the route; the simpler option and the decision.
- Home page (Dor's, 60 min): the recommendation and route; the inventory card with nine ticks. Bring 10 personal test cases to Lesson 6.
- What they bring: the Agent brief (its measure, its "ready-made option considered" line), the two builds from Lessons 2 and 3, the before / after report and the gate from Lesson 4, the Lesson 1 vote.

## What the self-study covers and what the practice page does
- The lesson teaches slides 1 to 15, 18, 20 to 27 and 29 to 30, and gives "what justifies an agent" (3 minutes in class) real room, with the cut trainer content: two axes six processes, what does not justify an agent, three scenarios (TG: "for questions or self-study").
- The full matrix (40 min), the role-play form and the written challenge are done on the class practice page; the recommendation and the inventory card on the home page.
- The pairs activity needs a partner: in the lesson, the lesson itself (or the coach) suggests the simpler option.

## Decided without the head of field (27 Dec 2026)
1. Role-play: no key exists, and the deck says no right answer without context and permission. Only the bounds are ever scored: the agent never decides a budget exception or a written warning (class page coach, L2 slide 8). The rest is the learner's own view.
2. Slide 25's three dates have passed. The lesson says "announced to close on ...", never that it closed.
3. Four options and three routes: ready-made and configured together are "adopt and configure" (slides 9, 22). Said once on screen.
4. Plain automation without AI is taught as the simplest end of "automation" (L2; trainer key "Weekly reminder: traditional automation").
5. Custom build has no evidence until Lesson 6, so "Unclear, because we have not built one yet" is the right content for that cell.
6. Cost: no cost file exists. The lesson teaches "Unclear, and why". The QA's token figures are internal tests and are not shown.
7. Prices (slide 12) carry "Prices and features vary by plan, region and release" and are never scored.
8. R03 as a filled example is labelled Example. Its category key stays trainer-only.
9. Luna is named, because Lesson 1 named her and promised she returns. Only the deck's four facts.

## Questions for the head of field (nothing waits for them)
1. M5 L5, slide 25: the three dates (1 Nov, 30 Nov, 1 Dec 2026) have passed. Did each product close as announced, and should the slide change to past tense?
2. M5 L5: Lesson 1, slide 3 tells learners "Keep your answers. We come back to them in Lesson 5", but no Lesson 5 slide returns to that vote. Is the role-play on slides 16 and 17 meant to be that return?
3. M5 L5, slide 21: is there any run cost figure learners may use (tokens or price per run)? No file in the practice pack has one, so the cost row stays "Unclear" for everyone.
4. M5 L5, slide 12: Microsoft's options and prices (Copilot Chat, Microsoft 365 Copilot at 30 USD per user a month, Copilot Studio at 200 USD for 25,000 credits) are taught in class and left out of the self-study lesson, because prices change. Should they be in it too?
