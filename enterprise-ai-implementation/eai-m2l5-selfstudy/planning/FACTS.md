# EAI M2 L5: ROI, Quantitative and Qualitative (fact sheet)

Stage 1 of the `wawiwa-self-study` skill, 6 Dec 2026. Read view only in Noy's Chrome (Wawiwa account):
the lesson deck EAI-M02-L05 (14 slides with speaker notes, `htmlpresent`), the Module 2 Trainer Guide V3
(front matter, the Lesson 4 end, the whole Lesson 5 block, the Lesson 6 home practice, the across-the-week
stumbles), the Class Practice Booklet V4 (intro and the whole Lesson 5 worksheet, the start of Lesson 6),
the Knowledge Check V2 with its key, the Detailed Outline V3 (outcomes, Lesson 5 in full, the capstone list)
and the Capstone Brief V4 (Artifact 4, the rubric's ROI rows, the V2 / V3 / V4 addenda). The decks of L4
(15 slides) and L6 (21 slides) in full, with notes. Local: the class page `m2l5-roi` and the home practice
`m2l5-homework-roi` in `wawiwa-activities/enterprise-ai-implementation/`, and the M2 L3 fact sheet and
lesson (`eai-m2l3-selfstudy`) for L1 to L3 and the NorthRiver case.
Not read: the full module deck V4 (the lesson decks hold the same slides), the "Sample ROI workbook"
the trainer guide names as instructor reference (not in the Module 2 folder list).

## The lesson in one line
Turn each shortlisted opportunity into "a number a CFO will sign and a story a COO will repeat" (slide 2):
the four-part quantitative ROI with three KPIs and a best / base / worst range, and a one-page qualitative
memo where the value does not reduce to dollars, both red-teamed before the room.

## Goals (outline T5.1 to T5.7, trainer guide, deck)
By the end the learner can:
1. Explain why ROI work matters: the Last Mile gap (about 81% trained, about 8% adopt fully; a 10x gap).
2. Name the five Pilot Purgatory causes (88% of pilots stall) and the two ROI work addresses directly (weak governance, no KPIs).
3. Build an ROI hypothesis from its four parts: cost baseline, savings or uplift, investment, break-even (payback) month.
4. Set three KPIs per initiative: leading (weekly), lagging (quarterly), guardrail (continuous).
5. Compute quantitative ROI end to end on a worked example, with a 25 to 30% demo-to-production buffer.
6. Show a range, not a number: best / base / worst, and answer "what if you are wrong?"
7. Frame qualitative ROI: eight categories, three story patterns (risk, employee experience, optionality), a one-page memo.
8. Use AI as the working method: Microsoft 365 Copilot in Excel for the model, an AI skeptical-CFO red team before the room.
9. Produce: one quantitative ROI model, one qualitative memo for a different opportunity, a list of the three weakest assumptions and two weakest claims to fix.

Anchor (trainer guide): **"Pain in dollars. Opportunity in months. Action with a name."**
Closing line (slide 14): **"The math is the credibility floor. The story is the credibility ceiling."**
Bookend on the title: "AI is the tool. Value is the goal."

## Key terms
ROI hypothesis · cost baseline · loaded labor rate (about 1.5 x base) · rework · savings or uplift ·
investment (build + license + change management) · break-even month / payback month · NPV (not the headline) ·
demo-to-production buffer · leading / lagging / guardrail KPI · sensitivity analysis (best / base / worst) ·
qualitative ROI · the eight categories · the three patterns · today-state / intervention / expected delta ·
red-team · Last Mile · Pilot Purgatory · paving the cow path.

## Every slide in one line (what it teaches, how it breaks it down)
1. Title. "From 'we should do this' to the math, the story, and the case for action under executive scrutiny." Quote "AI is the tool. Value is the goal." **Title.**
2. The Last Mile: 81% trained, 8% adopt fully, a 10x gap; it closes through ROI work, not more training; "a number a CFO will sign and a story a COO will repeat". Note: the orienting frame for the whole lesson. **Big number pair (81 / 8), then the job.**
3. Pilot Purgatory, 88% of pilots stall, five causes (flawed process / cow path, IT-led with no business owner, no change management, weak governance, no KPIs); ROI work addresses 4 and 5, the other three depend on change management (Module 7 per the deck). Note: "the most important slide of L5"; "the cow-path metaphor lands". **Five causes, two highlighted.**
4. Anatomy of an ROI hypothesis: four boxes in a row, COST BASELINE (hours x rate + licenses + errors) / SAVINGS or UPLIFT / INVESTMENT (build + run) / BREAK-EVEN MONTH (when cumulative savings > investment). Line: "If you cannot tell the CFO when this pays for itself, you do not have an ROI hypothesis. You have a wish list." Note: "brutal about specificity"; "vague ROI is the number-one reason AI initiatives die in procurement". **Four boxes, one line.**
5. Three KPIs that survive a CFO review: three columns, LEADING weekly (catches problems early: utilization, routing accuracy, draft acceptance) / LAGGING quarterly (reports the value: dollars saved, hours recovered, revenue) / GUARDRAIL continuous (catches harm: error rate, complaints, CSAT, secondary metric drops). "Three is the magic number. One is too easy to game. Five is too many to track." Note: faster ticket triage, lower CSAT: the guardrail catches it. **Three columns.**
6. How to compute quantitative ROI: the four components as steps, with what each holds (baseline: hours x headcount x loaded labor + rework + tooling, e.g. 3 h x 800 invoices x $80 = $192K a month; savings with a 25 to 30% buffer; investment: build + license + change management, "underestimating change management is the most common error"; payback: lead the deck with the payback month, not the lifetime NPV). Note: pause after each component, ask for an example of each. **Four numbered steps.**
7. Worked example, vendor invoice processing: baseline 3 x 800 x 12 x 80 = $2,304,000 + 11% rework (about $253,000) = $2.56M a year; OCR + LLM extraction cuts it to 0.5 h per invoice ("estimate, with 25 percent buffer"), post-build $384,000, savings about $2.18M; investment 4 weeks build at $20K + $60K licenses a year + $40K training and change management = $120K year one, $60K recurring; payback month 2, year-one net about $2.06M; KPIs: weekly invoice throughput per FTE / dollars saved / approval error rate must not exceed 2%. Note: walk it live, show the assumptions, "the break-even month is the line that earns the budget". **A worked example, five labelled parts.**
8. Sensitivity, best / base / worst: best = 90th-percentile execution; base = 50th, the honest expected outcome; worst = 10th, key assumptions miss by half. The CFO question: "What if your time-savings assumption is half what you said?" Headline = base case, footnote = the band. "One number is a wish. A range is a calibrated case." **Three scenarios and the question.**
9. Qualitative ROI, eight categories (risk reduction, employee experience, burnout reduction, brand reputation, learning velocity, optionality, innovation signaling, error reduction), one line each; write it as a one-page memo, "memos earn time in the room; slides get skimmed". Note: juniors inflate or skip; seniors write a calibrated memo. **List of eight.**
10. Three patterns for the qualitative story ("categories give you what counts; patterns give you the executive sentence"): Risk reduction (one data leak a year at about $2M, down to one in three years; best case $4M avoided over five years, worst still positive), Employee experience (22% turnover, $30K per replacement, drop 4 to 6 points over 18 months; "the morale case is the multiplier"), Optionality (cost-neutral alone, unlocks Phase 2 in 8 weeks instead of 6 months; base case $0). "Adapt the numbers, hold the structure." Note: each shows today-state, intervention, expected delta, calibrated framing. **Three quoted examples.**
11. AI Spot, ROI modeling with Microsoft 365 Copilot in Excel: the prompt (3-year model, $80/hr, 4% vendor increase, 30% build-cost buffer; output cumulative savings, cumulative investment, break-even month); why each assumption value; run three cases (Base / Expected with the 30% buffer / Worst: savings 20% below), pre-commit which goes in the deck; iterate with labor cost +/- 20%. **Prompt + assumption logic + three runs.**
12. AI Spot, red-team your ROI before the room: the skeptical 30-year CFO prompt (three weakest assumptions, two weakest memo claims, the toughest pushback for each); repeat as skeptical CIO, legal counsel, CEO; "the room becomes execution, not improv". **Prompt + role rotation.**
13. Hands-on: phase 1 (60 min) a full quantitative model in Excel with Copilot for one card; phase 2 (30 min) a one-page memo for a different card using one of the three patterns; phase 3 (30 min) pair up as skeptic: three weakest assumptions, two weakest claims, on a worksheet. Note: "the mock-CFO challenge is the most valuable part of the lesson". **Three timed phases.**
14. Close: "The math is the credibility floor. The story is the credibility ceiling. Neither is enough alone, and neither is optional." Bring the top-three ROI models and the memo; tomorrow, the ten slides. **Bridge to L6.**

## What the trainer does in class (trainer guide, 240 min)
A Open, Last Mile, Pilot Purgatory (30) · B ROI anatomy + three KPIs (30) · C quantitative walkthrough + sensitivity (35) · D qualitative + three patterns (30) · E AI Spots, Copilot ROI model + red team (30), demonstrated twice because the hands-on depends on it · F class practice (75) · G debrief and close (10).
Stresses: use the actual numbers of the worked example; "what if you are wrong?" and the calibrated worst case earn credibility, not the base case; the three newer categories (burnout, innovation signaling, error reduction) are on par with the first five; the memo is a memo, not a slide.
Across the week (stumbles): round ROI numbers from over-reliance on AI ("push to specificity"); skipping the qualitative memo because it "doesn't reduce to dollars" ("that is the point, not the excuse"); office hours: "my ROI numbers feel too round" (probably not realistic).
Data rule on every AI Spot: no confidential client data in consumer AI accounts; enterprise Copilot / Gemini / ChatGPT Enterprise / Claude for Enterprise, or anonymize.
Required in class: Microsoft 365 Copilot in Excel for every student; the booklet's ROI worksheet; a sample ROI workbook (instructor reference).

## What students receive or answer
- **Class worksheet** (booklet V4, Lesson 5): the ROI components reference; phase 1 fields (opportunity, Pain Owner, baseline lines, savings lines with the 25% buffer, investment lines, payback month, year-one net, three KPIs, best / base / worst with payback month and year-one net); phase 2 memo (pattern: circle one of eight; today-state, intervention, expected delta, why the dollars do not capture the value, the case for action); phase 3 mock CFO (three weakest assumptions, two weakest claims).
- **Existing class page** `m2l5-roi` (Rise embed): the same worksheet as fields, copy and print.
- **Existing home practice** `m2l5-homework-roi`: a small ROI calculator (baseline, savings, investment; it shows savings after a 25% buffer, payback, and a worst-to-best band at 50% / 90% of savings), three KPIs, a second model, the memo (350 to 500 words), the skeptical-CFO prompt, "what you would change", a "Bring to Lesson 6" checklist; export a PDF and upload it to Blossom (Module 2 > Lesson 5 homework). Trainer guide: "Build ROI models for the remaining two top-3 opportunities. Write the qualitative memo if not done in class. Bring all three for Lesson 6."
- **Knowledge check** (module, 22 items): Lesson 5 is behind Q9 (the three KPIs and why all three), Q18 (three of the five Pilot Purgatory causes), Q20 (the four components, the discovery data each needs, why a calibrated worst case beats a confident base case), Q21 (e: ROI number fabrication: "where in the source data does this number come from?"). Q17 (70/20/10) is L6.
- **Capstone** Artifact 4, ROI Hypothesis (15% of the capstone): the top three, each with baseline, savings with an assumption sheet, investment, break-even month, three KPIs, sensitivity with a named key variable; an Excel workbook with working formulas. Plus the Qualitative ROI Memo (one page, one of eight patterns, rubric "Qualitative Defense"). Rubric: "Specific $ number with auditable assumption sheet"; "Best/base/worst case with named key variable"; weak = "assumptions copied from the slide template without calibration to the client".

## Where the learner's material comes from
- **Their shortlist**: L4 (class) closes with "Bring your top five with full card detail"; L5's own slides ask for the top three ROI models. The cards come from L3 (self-study, the PDF of ten cards plus five from its home practice), each with Pain Owner, Effort and Value.
- **The case**: NorthRiver Holdings (real estate), the persona cards from L1: Sarah Chen (CFO, Henrik her analyst), Marcus Holloway (property ops, Anita), Diana Vasquez (leasing), Robert Pak (general counsel), Lin Zhao (IT); CEO Eli Tannenbaum's mandate (board meeting in the third week of June). M2 L3's self-study tells its story through Robert's contract card and the Boston heating failure.
- **Numbers**: the persona cards hold some (14-day close, $40k missed renewal, 2 to 3 hours a week on the contract scan, 30 contracts waiting); most ROI inputs (rates, volumes) are the learner's assumptions, "calibrate to your client's market".

## The module around it
- **L4, Prioritization (class)**: "Light the trade-offs. Don't pick the answer."; Value vs Effort (business owns value, technical owns effort; effort = build weeks + integration + change load); RICE / ICE / MoSCoW; Quick Wins / Strategic / Next Bets; the heat map; the four plays; AI Spots (rubric scoring, weighted voting, heat map, tie-breaker memo: "You edit, sign your name"); the Center of Excellence. Closes: "Bring your top five with full card detail tomorrow."
- **L6, Roadmap and pitch (class)**: AIBP vs Champion, the Sacred Triangle, validating AI output ("Every ROI number against the source data"), BCG 70/20/10, InfoSec owners, the phased roadmap, SSoT, the 10-slide pattern (slides 5 to 6: "top 5 opportunities with one-sentence ROI per"; slide 9: "the investment ask, with break-even"), **"Three translations that earn budget"** (pain in dollars: "$340k/year of finance time on invoice processing"; opportunity in months: "live in 8 weeks, ROI in month 7"; action with owner), handling the room, the pre-meeting Q&A simulation ("You red-teamed your ROI numbers in Lesson 5. Now do the same for the full deck."). It needs from L5: the top-three ROI models and the memo.
- So L5 is the step from "which" (L4) to "how much and why" (L6's one-sentence ROI and break-even).

## Class vs self-study (proposal)
The mapping makes the whole lesson self-study.
- **Into the lesson**: every concept (slides 2 to 12), the trainer's anchors, the worked example walked step by step, and a guided first model on the learner's own card.
- **Changed for learning alone**: the live Copilot demo becomes a short guided screen (the prompt and why each assumption); the pair mock-CFO challenge becomes the AI red team the deck already teaches (slide 12), run on the learner's own model and memo, plus an on-screen "skeptical CFO" practice.
- **Into a file the learner keeps** (outside the lesson): the quantitative model, the memo, the red-team notes.
- **Left to the home practice, unchanged**: models for the other two of the top three, the memo if not done, the red team on each.

## Contradictions and gaps found (sorted in BRIEF.md)
1. **Change-management module**: slide 3 and L4 slide 14 say Module 7; the trainer guide says Module 6; the outline's table names M6 "AI Transformation and Change Leadership". Minor: the lesson says "a later module" without a number.
2. **Which number the buffer touches**: slide 6, the booklet and the knowledge check put the 25 (to 30)% buffer on the savings; slide 11 puts a 30% buffer on build-cost estimates. Critical for any scored number.
3. **The three scenarios**: slide 8 and the booklet: best (90th) / base (50th) / worst (10th, key assumptions miss by half); slide 11: Base / Expected (the 30% build buffer) / Worst (savings 20% below); the capstone V4 refinement says "base, expected, or worst". Critical for a scored question on "worst case".
4. **The worked example's payback**: year-one investment $120K against about $182K of savings a month reaches break-even in month 1 if savings start at once; the deck says month 2 (it does not say why; a 4-week build before savings start would explain it). Year-one net ($2.18M - $120K = $2.06M) counts twelve months of savings. And "0.5 hours (estimate, with 25 percent buffer)": is the buffer already inside the 0.5? Critical if the lesson walks the arithmetic.
5. **Top five or top three**: L4 asks for "top five with full card detail" for L5; L5 and the capstone model the top three. Minor: the lesson says "your shortlist" and models the top three.
6. **Five or eight categories**: slide 9's note says "the five categories"; the slide, the booklet, the trainer guide and the capstone say eight, on par. Minor: eight.
7. **The invoice card's size**: L3 slide 17's card OP-014 (vendor invoice processing) says High, $340k a year, and L6 slide 11 repeats $340k; the L5 worked example (also vendor invoice processing) has a $2.56M baseline. Minor if the lesson never says it is the same card (the deck does not).
8. **Burnout**: slide 10 says "burnout prevention", slide 9 "burnout reduction". Minor: "burnout reduction".
9. **Copilot at home**: the hands-on needs Microsoft 365 Copilot in Excel; a learner alone may not have it. Learning design, for Noy.

## Decided without the head of field (Noy, 6 Dec 2026: the answers rarely come; decide from the materials)
Order of sources: the lesson deck's dedicated slide, then what the learner actually uses (the booklet worksheet, the knowledge-check key, the home practice page), then other slides and the trainer guide. The contested detail never becomes a scored answer.
- **2. The buffer.** Two buffers, each where its slide puts it: 25% on the expected savings (slide 6, booklet, KC Q20, outline, capstone, home practice: the learner's own model uses this), and the Copilot prompt keeps its own "30 percent buffer on build-cost estimates" verbatim (slide 11, a prompt the learner copies). They do not contradict: one is the demo-to-production gap in results, the other in build cost. No scored item asks which number the buffer goes on.
- **3. The three scenarios.** Best / base / worst as slide 8 and the booklet define them (worst = the key assumption misses by half; the home practice page computes worst at 50% and best at 90% of savings). Slide 11's Base / Expected / Worst stays as the Copilot prompt's own run settings, shown only inside the prompt. The CFO question in C3 is slide 8's own ("half what you said"), so it matches.
- **4. The worked example.** The deck's numbers as the deck gives them. The 25% buffer is read as already inside "0.5 hours (estimate, with 25 percent buffer)": the savings then come to 2,304,000 + 253,000 - 384,000 = about $2.17M, the deck's "roughly $2.18M". Payback in month 2 is shown with the 4-week build in month 1 (no savings yet) and savings from month 2, the reading that fits the deck. Year-one net (about $2.06M) is not derived on screen and not asked; the lesson leads with the break-even month, as the deck says to.
