# Lesson card: M3L1 "Zero Trust AI Security Principles and Data Handling"

Enterprise AI Implementation Specialist, Module 3. Kit 0.3.23, profile eai. Content content/m3l1.json.
Written by tools/lesson-card.mjs (2026-12-21); the next lesson reads this card instead of the content.

## Chapters and screens

- **Opening** (photo o1-course-cover.jpg)
  - O1 title: Zero Trust AI Security Principles and Data Handling
  - O2 moduleMap: The stop before the build
  - O3 bringLeave: What you bring, what you leave with
  - O4 keyParts: The HR case from Module 1
  - O5 input: Your own case, in one sentence
- **Reachable, not allowed** (photo ch1-shield.jpg)
  - W1 opener: Reachable, not allowed
  - A1 warmup: Have you ever pasted something from your case into a public AI tool without thinking twic…
  - A2 torch: What can the assistant reach?
  - A3 explorer.tiles: Zero Trust is not distrust of people
- **Every arrow** (photo ch2-typing-question.jpg)
  - W2 opener: Every arrow
  - B1 revealGame: Every arrow is a security question
  - B2 caseCard.build: Walk the four arrows of your own solution
  - B3 explorer.tiles: Six Zero Trust principles
  - B4 decision.single: Which principle is this? [scored 1]
- **Four levels** (photo ch3-levels.jpg)
  - W3 opener: Four levels
  - D1 doors: Four levels: what does it take to pass?
  - D2 decision.pair: Harmless alone, sensitive together [scored 1]
  - D3 gameStage: The Archive: tag every document
  - G1 keyColumns: Never paste these without approval
  - G2 flags.map: Flag what must not go in [scored 1]
  - D4 caseCard.build: Give each of your sources a level
- **Rules by region** (photo ch5-world-map.jpg)
  - W4 opener: Rules by region
  - E1 revealGame: Find five pairs: a word and its meaning
  - E2 decision.single: In GDPR terms, the vendor is... [scored 1]
  - E3 keyNote: This lesson is not legal advice
- **Who approves** (photo ch6-hr-manager.jpg)
  - W5 opener: Who approves
  - F1 approverMap: Who must approve your data?
  - F2 decision.single: Is that approval to use the data? [scored 1]
  - F3 sortDeck: Drag each question to the desk it belongs to [scored 1]
  - F4 caseCard.build: Name who approves your data
- **The HR case** (photo ch7-hr-demo.jpg)
  - W6 opener: The HR case
  - G3 video: Watch: the HR case, step by step
  - G4 decision.selfcheck: Ten controls, part 1
  - G4b decision.selfcheck: Ten controls, part 2
  - G5 caseCard.build: Write your controls
- **Hand it in** (photo ch8-gate.jpg)
  - W7 opener: Hand it in
  - H2 caseCard.build: Add your open questions, then file your card
  - H1 decision.selfcheck: Check your card for three common mistakes
  - H3 homeworkFile: Finish your Readiness Document
  - H4 keyNote: Next lesson: prompt security
  - CHK check: Choose one answer. [scored 6]
  - R1 result: You got {x} of {n} right
  - END end: Lesson complete

## Films, podcasts and voices

- G3 video: The HR case, step by step (https://player.vimeo.com/progressive_redirect/playback/1254…)

## Interaction mix

opener 7, caseCard.build 5, decision.single 3, decision.selfcheck 3, explorer.tiles 2, revealGame 2, keyNote 2, title 1, moduleMap 1, bringLeave 1, keyParts 1, input 1, warmup 1, torch 1, doors 1, decision.pair 1, gameStage 1, keyColumns 1, flags.map 1, approverMap 1, sortDeck 1, video 1, homeworkFile 1, check 1, result 1, end 1

Scored items: 12; pass mark 70.

## Story and terms
- **The case:** the course's HR case from Module 1. A fictional services company with about 400 employees gets about 90 repeated HR requests a month (leave, pension, expenses, overtime). The solution is an HR assistant with RAG and human escalation, built on an existing platform. People are named by role only (the HR manager, IT, an employee), never by name. G2's fictional "Anna Lee, employee no. 4471" is the one exception, a line in an example request.
- **The running example:** the HR assistant's four arrows:
  1. the question comes in;
  2. it reads a source;
  3. it answers;
  4. it is kept or escalated.
  The HR sources are the leave policy (Internal), the pension policy (Internal), an employee's question, an employee record (Confidential), the chat log, and the published FAQ (Public). The trap is the combination: the policy joined to a maternity-leave message is Confidential.
- **Key terms, as taught:**
  - "Reachable is not permitted."
  - Zero Trust is not distrust of people.
  - The six principles, anchored on 4 (dynamic least privilege: "what does this task need?") and 6 (assume breach).
  - Four levels (Public, Internal, Confidential, Restricted), each decided by two things: may it go into a public AI tool, and who approves.
  - GDPR Controller vs Processor (the vendor is the Processor), DPIA, and the EU AI Act, all at awareness level, with "not legal advice".
  - Eleven roles. The process owner is not the data owner, and the CISO (security) is not the DPO (privacy).
  - Ten minimum controls, each in place or open.
  - "Never paste without approval": a list of ten.
- **Three practical tools:**
  1. Classification.
  2. Who approves.
  3. Minimum controls.
- **The learner hands in:** a readiness card filled along the lesson in six parts (case, sources from the four arrows, level plus public-AI-tool decision, owners and approvers, controls, at least three open questions). They download it as a Word file and complete it as the homework, the Information Security & Privacy Readiness Document, **Part A**, handed in on the course site. No real identifying data anywhere.
- **The game:** The Archive (v2), where documents go onto the four level pads.
- **The next lesson (M3 L2) should not repeat:**
  - the four levels;
  - the eleven roles;
  - the ten controls;
  - the HR source classification.
  It builds on them: Zero Trust moves from "access is not trusted because it is internal" to "text is not trusted because its source looks legitimate". Its homework is Part B, on prompt security, injection and the system prompt.
