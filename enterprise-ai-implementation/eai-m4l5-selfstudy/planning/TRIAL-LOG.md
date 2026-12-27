# Trial log: the short draft skill on EAI M4 L5

Where the draft was unclear, missing something, or contradicted a rule. Newest stop last.

## Up to stop 1 (24 Dec 2026)

**Unclear**
1. What Noy gets first: the draft says a few lines on the lesson; the full stage 1 wants a complete brief in the chat, a facts file and reference shots. Followed the draft.
2. "Every lesson has a game or a podcast" against "only when the idea needs it". Took one investigation game (the log), no podcast.
3. "No action returns as another idea's main moment": does it span the lessons next door? Took it as yes, for M4 L3 and M4 L4.
4. Whether chapter photos are made before stop 1. Made them, because dark screens cannot be judged without them.
5. Number of screens: no guide. Came out at 39; may be long.

**Missing**
6. The draft says to know the previous lesson from its card. M4 L3 has no card, and a card does not list interactions. Its plan board and M4 L4's had to be read to avoid repeats.
7. DM M2 L2, one of the three models, has no approved-screens sheet. Used its grounds sheet instead.
8. No word on a source that is promised and not found (here: the L5 handout and QA card).
9. No tool for a clickable board. The viewer, frame shooter and click check in `tools/` were written for this lesson; they could serve every stop 1.
10. No way to time a script. Used words / 2.4 + 2 s a row for the course voice; a first guess was short by up to 5 s in a row.

**Contradicts a rule**
11. A clickable board before anything is built, against Noy's 22 Dec note against hand-drawn pages. Drew the frames with the course's own colours, fonts, bar and grounds, and said on the page that they are not built screens.

**Own slips the draft did not catch** (found by looking, before Noy)
- Five frames ran out of their cards; captions crossed in one; the film's thread left the wrong field; cards hid each other's text; a button floated. An automatic overflow check found only the first kind.

**Noy's notes at stop 1:** approved first time. Count: 0 notes, 0 repeats.

## Stop 2 (24 Dec 2026): six built screens, A1, B4, C2, C3, D4, E2

**Unclear**
12. "Every new kind of screen" against "5 or 6 screens". The plan has about 15 new kinds. Took the six that move most; left out A3, B1, B2, B3, B6, C1, D1, D2, E4.
13. The kit allows one new screen type a lesson, more only once Noy has seen them built. The draft does not say how to note that. All six are new types.

**Missing**
14. The kit's check fails on a stop 2 slice for things that cannot be there yet (title, map, end screen). No word on which failures to expect.
15. The usable height for a screen's body is not given (about 400 px, 380 with feedback). Five of the six screens ran over it in the first round.
16. The step word in the top bar must come from the kit's list. Found only from a warning.

**Own slips caught by looking, before Noy**
- The Save button was cut; the last table row hid behind the frame; the feedback sat under the Check button; a glow on one log line gave the answer away; an empty server box.

- A fresh reader (an agent that had not seen the plan) found eleven more: the system "performed six" though the user did one, a due date that vanished, "Confirmation email sent, failed", marks that disappeared. All fixed.
- The walk found touch targets of 33 to 41 px. Fixed. Left on purpose: the refused order on C2 stands between two panels, which the overlap check reports.

**Noy's notes at stop 2 (27 Dec 2026):** did not understand the six screens; the interactions were not clear, not structured enough, and must be very intuitive. Count: 1 note, and it repeats an old one ("clear what can be pressed", the first of the five).

## After stop 2 (27 Dec 2026): the whole lesson

**What the note showed about the draft**
17. The draft says what a screen must have (one glow, a hand, a plain heading) but not how a screen talks from step to step. All six passed every line of it and were still not understood.
18. One way for every interaction fixed it, written once in `templates/m4l5.js` as `guide()`: the line under the heading always says the one thing to do now, one thing glows, one strip at the foot says what happened and holds the one button that goes on. Worth a line in the draft.
19. The six had more than one way to do a thing (drag or two buttons, typing or an example, two panels asking at once). One way per step was easier for everyone.
20. A test that found real gaps: `tests/hands.mjs` now follows the glow alone and reads nothing. If it can finish a screen, there is always something lit to press.
21. Showing six screens out of their order made them harder to read: no opening, no chapter, no screen before. A run of screens in order may be a better stop 2.
22. A fresh first-time learner (an agent, pictures only, no explanation) found 25 points on the 26 task screens. The ones that mattered: a tool that "changed" something after it was told not to; a one to many drawing that read the wrong way round; words never taught ("an event to count"); a question with no place to answer. No check could have found these. Worth being a fixed step before every stop.

**Noy's notes at stop 3 (27 Dec 2026):** "quite all right"; a little design is missing; many yellow parts that do not belong to the kit. Count: 2 notes. The colours repeat an old one (only the course's own look); the missing design is a repeat too (empty panels).
23. The draft says no new grounds, but not that a drawn product or a highlight must stay in the course's colours. The lesson brought its own amber, cream and green, and no check caught it.
24. The student agent found things my own checks and the picture-only reader did not: a right learner marked wrong (C4), a picture that says the opposite of the words (C2), a question that no longer fits after an answer (B6). The draft should send the lesson to it before stop 3, not after.
25. Scored screens did not say how many tries there are. The draft and the kit say nothing about it.
26. A second pair of eyes named three design gaps: no real pictures inside work screens, small text in tables, a last chapter that is a run of forms. The draft's look rules do not ask for any of these.
27. Noy: the lesson lacked the kit's usual hand, and a screen that asks to connect did not look like connecting (1 round, 2 notes, both on understanding what to do). The draft should say: the shown gesture must look like the verb in the question (connect = lines), and the kit's own hand is used, never a drawn copy.

28. Films in and the lesson approved by Noy, 27 Dec 2026: no notes in this round. A film's own example had become a scored question (the missing invoice): compare every film with the questions after it.
