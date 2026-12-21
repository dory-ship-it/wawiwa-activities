# Lesson card: M2L5 "ROI: Quantitative and Qualitative"

Enterprise AI Implementation Specialist, Module 2. Kit 0.3.20, profile eai. Content content/m2l5.json.
Written by tools/lesson-card.mjs (2026-12-21); the next lesson reads this card instead of the content.

## Chapters and screens

- **Opening** (photo o1-course-cover.jpg)
  - O1 title: ROI: Quantitative and Qualitative
  - O2 moduleMap: Your second self-study lesson
  - O3 warmup: Of 100 employees, 81 get AI training. How many use the tools fully in their work?
  - O4 deliverable: Two things for the executive room
  - O5 prep: Open your cards and your shortlist
- **The ROI hypothesis** (photo ch2-empty-training-room.jpg)
  - W2 opener: From a wish to a case
  - A2 categories: Why 88% of AI pilots stall
  - B1 wishCard: Turn the wish into an ROI hypothesis
  - A3 sortDeck: Drag each cause of a stalled pilot to what fixes it
  - B2a tools3: Three KPIs that survive a CFO review
  - B2k kpiBoard: Move through all six weeks, then answer
  - B2 sortDeck: Drag each KPI of the invoice case to its kind [scored 1]
- **Do the math** (photo ch3-hands-invoices.jpg)
  - W3 opener: Four numbers, one month
  - C1 video: Watch: the invoice case, line by line
  - C1b breakEven: Move the sliders and watch the month
  - C2 rowTable: Click a row to answer each question [scored 3]
  - C3 gameStage: Fill the four boxes on the way to the CFO
- **When value is not dollars** (photo ch4-two-colleagues.jpg)
  - W4 opener: When value is not dollars
  - D1 valueCards: Turn every card
  - D2 voices: Listen to each one: which value would a fix bring? [scored 1]
  - D2b keyParts: Every executive sentence has four parts
  - D3 highlight: Mark the four parts of this sentence [scored 1]
- **Before the room** (photo ch5-before-the-room.jpg)
  - W5 opener: Before the room
  - V2 video: Watch: Copilot builds the model
  - E1 promptNotes: Click the underlined parts of the prompt
  - E0 cfoRoom: What do you answer? [scored 3]
  - E2 flags.map: Click the three weakest lines to flag them [scored 1]
- **Your ROI model** (photo ch6-hands-model.jpg)
  - W6 opener: Your ROI
  - G1 roiBuilder: Write the cost baseline of your top opportunity
  - G2 roiBuilder: Now find your break-even month
  - G3 kpiTiles: Name the three KPIs of your opportunity
- **Your memo** (photo ch7-writing-memo.jpg)
  - W7 opener: Your memo
  - H2 memoPage: Start your one-page memo
  - H3 promptRun: Run the prompt on your case, then write what it found
  - F3 handoff: Open your home practice and paste your work
  - F4 closeOpener: The math is the credibility floor. The story is the ceiling
  - R1 result: You got {x} of {n} right
  - END end: Lesson complete

## Films, podcasts and voices

- C1 video: The invoice case, line by line (https://player.vimeo.com/progressive_redirect/playback/1253…)
- D2 voices: Listen to each one: which value would a fix bring?
- V2 video: Copilot builds the model (https://player.vimeo.com/progressive_redirect/playback/1253…)

## Interaction mix

opener 6, sortDeck 2, video 2, roiBuilder 2, title 1, moduleMap 1, warmup 1, deliverable 1, prep 1, categories 1, wishCard 1, tools3 1, kpiBoard 1, breakEven 1, rowTable 1, gameStage 1, valueCards 1, voices 1, keyParts 1, highlight 1, promptNotes 1, cfoRoom 1, flags.map 1, kpiTiles 1, memoPage 1, promptRun 1, handoff 1, closeOpener 1, result 1, end 1

Scored items: 10; pass mark 70.

## Story and terms
- The case: NorthRiver Holdings (real estate) from Lesson 1. On screen: Sarah Chen, CFO (the CFO room, E0: three questions, her voice), and the team meeting in D2 (Sarah, Diana from leasing, Henrik from finance, Marcus from property ops with Anita's know-how, Lin from IT; four of them speak).
- The running example: vendor invoice processing (deck slide 7). The baseline is 3 h x 800 x 12 x $80 + 11% rework = $2.56M a year. Savings are about $2.18M (the 0.5 h estimate has the 25% buffer inside). The investment is $120K ($20K build, $60K licenses, $40K training and change management). Break-even falls in month 2. Its KPIs: invoices per person each week, dollars saved, approval errors under 2%. B2k's KPI board uses a support-ticket routing tool.
- Key terms as taught:
  - the Last Mile (81 trained / 8 adopt); Pilot Purgatory (88%, five causes, ROI fixes governance and KPIs);
  - the ROI hypothesis (cost baseline, savings or uplift, investment, break-even month: "or you have a wish list");
  - leading / lagging / guardrail KPIs; best / base / worst ("headline = base case, footnote = the band"); one buffer rule: inside the estimates (25% on hours with the tool, 30% on build);
  - eight qualitative categories; three patterns (risk reduction, employee experience, optionality); the executive sentence's four parts (today-state, intervention, expected delta, calibration);
  - Copilot in Excel model prompt; skeptical-CFO red team.
- The learner hands in: their own top opportunity's model (G1 baseline, G2 break-even, G3 three KPIs), a one-page memo started for a different opportunity (H2), and red-team notes (H3). All go into the home practice m2l5-homework-roi (PDF to Blossom), which adds two more models.
- The next lesson (L6, roadmap and pitch) should not re-teach the four ROI parts, the KPIs, the range or the red team. It uses them: "pain in dollars, opportunity in months, action with a name", and the one-sentence ROI per opportunity and the break-even month on the investment slide.
- Also in the lesson: a game (C3 "The Break-even Run", Godot on Dor's runner) and the live AI coach (eai-m2l5-coach).
