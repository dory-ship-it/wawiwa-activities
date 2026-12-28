# M6 L2 facts: Operational Stability: Monitoring, Incident Basics & Maintenance

Source: the lesson deck "EAI-M06-L02 EN (Design V3)", changed 28 Dec 2026, 60 slides (53 in class, 7 appendix), all text and notes read 28 Dec 2026. The older V1 (13 Dec, 55 slides) is what the hub still links to: replace the link with the lesson's release. The practice pages' slide numbers fit V3.
Trainer-only answers (the six incident cards, the privacy exercise, the debrief) are NOT here: this repo is public. They are in Noy's own folder (Self- Study\EAI\M6L2-trainer-notes.md).

## Message
- "Going live is not the end of the project. It is the first day of maintenance." (2, 51)
- Module message: a good enterprise AI system is "designed so that, even when it is wrong, the organization stays in control". (2)

## Goals (6)
1. Plan monitoring in three layers, with thresholds that end in an action.
2. Manage a basic incident: classify it, choose the right stop mechanism, come back without making it worse.
3. Plan recovery: backup, restore, rollback, fallback, with RPO and RTO.
4. Write an operations file, including which changes require approval again, and a review board.

## What the learner makes
**The operations file**, eight parts (49): 1 owners and roles, 2 metrics, 3 thresholds, 4 stop and fallback, 5 backup and restore, 6 version log, 7 changes, 8 review board. In class: 1, 3, 4, 5 first. It joins the approval card and the register row from L1 (5) and goes into the final project's security and governance checklist (52, 53). Also: the incident log (39), three metrics (14), one alert at home (52).

## Slides, one line each
| # | Min | What it teaches | Form on the slide |
|---|---|---|---|
| 1-2 | 2 | Title; the lesson message | statement |
| 3 | 2 | OpenAI: 3 Jun 2026 announced the shutdown of Agent Builder, Evals, stored prompts; 30 Nov 2026 shut down. "Not a fault and not a breach" | case, big number 6 months |
| 4 | 4 | If your agent had been built there, what would you have lost, who notices first? (usually the users: "if the user finds out first, there is no monitoring") | class question |
| 5 | 1 | Approval card + register row (from L1) > operations file (today) | three objects |
| 6 | 1 | Goals | four |
| 7 | 1 | Part A, monitoring (30 min + demo 10) | divider |
| 8 | 3 | Three layers: service health / quality of the decision / controls work as required. Tools show layer 1 alone | three columns |
| 9 | 2 | Available is not stable. R09 three runs, three wordings, same decision = stable | two cards |
| 10 | 3 | Three levels of success: technical, valid output, business correctness. Payroll request routed to IT. "The train arrived on time. At the wrong station." How to measure level 3: test set, business rules, corrections, sampling | three steps + example |
| 11 | 2 | Recording uploaded to the wrong group's page. No alert. A cheap rule catches it (compare the two names) | story + question |
| 12 | 5 | Dashboard, week 3: failed 4/612, 6 sec, 11 EUR; corrected 9/40 (last week 4/40), escalations 12%; no approval 0, blocked 2, permissions none. Continue / Investigate / Stop > Investigate | dashboard, decision |
| 13 | 2 | Word a metric: "90% accurate" vs "this week agents corrected 6 out of 50 routings checked in the IT category". Numerator, denominator, period, segment. 2 of 2 is 100% but limited evidence | before / after |
| 14 | 8 | Three metrics for your agent; "If this number goes up, what do you do tomorrow morning?" | table, own work |
| 15 | 2 | Four parts outside the agent: observability, audit logs, alerting, protecting the logs | four cards |
| 16 | 2 | Thresholds: 3, 4, 9, 16 of 40; alert above 8, stop above 15. Critical event (one action without approval, another employee's information exposed): stop at once, no average | bar chart + card |
| 17 | 10 | n8n: what is caught at each level. Unreachable sheet: caught. "Finance2" not on the list: caught because it was defined. Payroll to IT: not caught | demo, three rows |
| 18 | 1 | Part B: "The goal in an incident is not to find someone to blame. It is to stop the damage without creating new damage." | divider |
| 19 | 1 | Incident (harm happened) / hazard (could happen) / near miss (caught in time; not an OECD term) | three cards |
| 20 | 5 | Five situations: which, and what first? | pairs |
| 21 | 2 | Severity 1 to 4, a sample internal scale, no standard scale. A severe hazard can justify an immediate stop | table |
| 22 | 2 | Six roles: lead, operations and technical, process owner, security and privacy, communications, recorder. One lead; not necessarily the most senior | six cards |
| 23 | 2 | Six steps: identify, contain, check the log, fix (in the control), test again, record the lesson. "Everybody runs to step 3. Stop them at step 2." | sequence |
| 24 | 3 | Seven mechanisms: kill switch, circuit breaker, rate limit, budget cap, revocation, isolation, fallback. Gartner, November 16, 2026: 15% have automatic circuit breakers, 95% had at least one agent-related incident in 12 months (298 leaders, survey, notes only) | table |
| 25 | 2 | Partial or full: "Stop enough to contain it. No more, and no less." Partial only if planned and the steps are separate; full needs a fallback ready | two cards |
| 26 | 1 | "Which control was missing?" not "who made the mistake" | statement |
| 27 | 1 | Part C: business continuity | divider |
| 28 | 2 | Backup, restore, rollback, fallback. "Rollback fixes the behavior from now on, not the data already damaged." | four cards |
| 29-30 | 4+2 | Shift system: backup 08:00, down 10:30, detected 11:10, server 15:10, people back 17:45. RPO target 4 h, actual 2.5, met. RTO target 6 h, actual 7:15, not met. "The clock stops when the business function is back" | exercise + timeline |
| 31 | 15 | Break | |
| 32-38 | 3+30 | **Main activity**, six cards on the travel requests agent, threes (lead, operations, recorder) | cards one by one |
| 39 | 7 | The incident log, eight fields. IDs, never the content of requests | template |
| 40-41 | 1+4 | Debrief: which controls were missing, in prevention, detection, containment, recovery; how to prove each was added | four questions |
| 42 | 2 | Shared responsibility: the vendor holds the platform, you hold what you built on it. "An SLA usually promises availability, not correctness." A common split, not a legal rule | two columns |
| 43 | 1 | Part D: maintenance (12 min) | divider |
| 44 | 2 | Model lifecycle: active, legacy, deprecated, retired ("Requests fail"). Anthropic: at least 60 days' notice; example Sep 30 > Nov 30, 2026 | four stages |
| 45 | 3 | Which change needs approval again: six rows (change, test, approval) | table |
| 46 | 2 | Vendor lock-in; version pinning and its limits | two cards |
| 47 | 2 | Staged rollout: frozen set, staging, shadow run, canary, everyone; at every stage a way back; a shadow run on real data only with approval, and it acts on nothing | five steps |
| 48 | 2 | Review board: weekly sample of 10-20, monthly metrics, quarterly frozen set, after every change | table |
| 49-50 | 5+14 | Operations file, then the filled sample | own work |
| 51 | 4 | Summary, three points. "Who stops your agent while you sleep?" | three cards |
| 52-53 | 4+1 | Homework: complete, combine, build one alert; next, Module 7 | three tasks |
| 54-60 | app. | OpenAI monitoring alerts turned off (Oct 3, 2026) · Cursor "Sam" (AIID 1039, Apr 19, 2025, "allegedly") · A Tuesday morning at the service desk (version 1.4) · Air Canada (2024 BCCRT 149, $812) · version log, five things · privacy exercise | |

## Class minutes
Opening 13 · Part A 40 (with the demo 10) · Part B 19 · Part C 9 · break 15 · incident exercise 45 · responsibility 2 · Part D 12 · operations file 19 · close 9.

## Numbers that must stay the same everywhere
9 of 40 (alert above 8, stop above 15) · 4 of 612 · 6 sec · 11 EUR · 27 rows, 9 wrong, 4 approved · POL-TR-01 v1 caps the hotel at 160, draft v2 allows 190 · R09: 180 euros a night, three nights.

## Terms from earlier lessons used here (one reminder line each)
Frozen test set, R09, "an approval written in the prompt is a request" (M5) · approval card, register row, stop conditions, level 2 "recommends" (M6 L1) · KPI and guardrail metric (M2) · data classification (M3).

## Decided without the head of field
- Dates and facts are the deck's own, in its wording ("checked December 12, 2026"). Cursor stays "reportedly", as in the source.
- The lesson never explains the six class cards or shows their solutions. The class page holds only the questions, so the lesson itself reveals "what happened", one card at a time (D6), beside the page. The lesson teaches the six steps on the deck's other incident, "A Tuesday morning at the service desk" (57), whose answers the class sees.
- Rounding of roles: a learner alone holds all three roles of the class exercise; the practice page and the coach take the others' seats.

## Questions for the head of field (nothing waits)
See BOARD.md.
