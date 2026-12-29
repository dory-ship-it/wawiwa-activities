# M6 L1: what changed in the deck, and what the plan must change (28 Dec 2026)

**New deck:** "EAI-M06-L01 EN (Design V3)", Google Slides `1QoN6mNkel-XjWMNmL02dw1AIbGyosxY6LpOsGCELUPA`. **58 slides: 48 in class, 10 appendix.** All text and speaker notes were read; the pictures were not viewed.
**Old deck** (the plan's source, and still the hub's link): `1OWF7W1ZNYej9YjOcBubP309ptGq96iZGE3NivmxCkZs`, 51 slides, unchanged.

**In short:** seven slides were added, none removed or moved. No figure, source, definition or named case in the 51 old slides changed. What changed there: American spelling, American dates, one OWASP number, class minutes, one label, and short "Say" and "Ask" lines in the notes. Practice answers in the notes stay out of this file.

## (a) Old > new slide number
| Old | New | Old | New | Old | New | Old | New |
|---|---|---|---|---|---|---|---|
| 1-12 | same | 20 | 22 | 28 | 33 | 36 | 42 |
| **new** | **13** | **new** | **23** | 29 | 34 | **new** | **43** |
| 13 | 14 | **new** | **24** | 30 | 35 | 37 | 44 |
| 14 | 15 | 21 | 25 | 31 | 36 | 38 | 45 |
| 15 | 16 | 22 | 26 | 32 | 37 | 39 | 46 |
| **new** | **17** | 23 | 27 | **new** | **38** | 40 | 47 |
| 16 | 18 | 24 | 28 | 33 | 39 | 41 | 48 |
| 17 | 19 | 25 | 29 | 34 | 40 | 42-50 | 49-57 |
| 18 | 20 | 26 | 30 | 35 | 41 | 51 | 58 |
| 19 | 21 | 27 | 31 | | | | |
| | | **new** | **32** | | | | |

The numbers on the practice pages (commit `f3f6f818`) match this deck.

## (b) The seven new slides
None of them brings a new figure, outside source or dated fact.

| # | Min | Idea | Key content |
|---|---|---|---|
| 13 | 5, pairs | "Order them from the smallest damage to the largest" | Six agent jobs: drafts emails, manages permissions, updates customer details, sends emails, deletes and restores databases, summarizes meetings. For each: "what is the worst that can happen, and can you undo it?" A suggested order is in the notes (trainer only) |
| 17 | 5, alone | "And your agent?" | 1 What level is it at today, "by what it is able to do, not by what you asked it to do". 2 The worst thing it can do, in one sentence. 3 What you would have to show to move it up a level, "something that can be checked". Example answer in the notes (trainer only) |
| 23 | 8, pairs | "Now you: try to break 'view only'" | New sheet, three rows of invented data; share as Viewer only; the partner tries to change a cell, delete a row, make a copy; write what was rejected and what was not, "and who rejected it: the person, or the system?" No real information, no system of your organization. Results in the notes (trainer only) |
| 24 | 1 | "An agent that only reads can still take information out" | "Read-only protects the data from being changed. Not from being copied." Notes: so limit what it may read too (data classification, Module 3) |
| 32 | 4, alone | "Now you: one concern, all the way to evidence" | The learner's own chain. Concern: what are people in your organization afraid of? Requirement: what must not happen? Control: what in the system stops it? Evidence: what will you show, and a screenshot of what? "Stuck on the evidence? Then there is probably no control yet." Example in the notes (trainer only) |
| 38 | 2 | "Where does the decision sit?" | Central committee: "Consistent, and sometimes slow". Center of excellence: "One team supports everyone, with a representative in every unit". Every unit decides for itself: "Under one policy. Fast, and it takes discipline". Every model needs four things: a policy, an approver, a register, a date for the next review. No right model (notes). Notes also name NIST AI RMF 1.0 and ISO/IEC 42001:2023, already on slide 37 |
| 43 | 17, with the three rounds | "The rules of the committee" | 1 "Show me where this comes from" beats "Are you sure?" 2 Stopping is a professional decision, not a failure of the person who presents. 3 Every round ends in writing: the decision, the reason in one sentence, the conditions, what stays open |

## (c) What changed in the old slides, and where the plan uses it

### Learner texts to change
| Screen | Old | New | Why |
|---|---|---|---|
| B1, level 1 | "Agent summarises" | "Agent summarizes" | American spelling (16) |
| B2, third card | "Summarises alerts" | "Summarizes alerts" | American spelling (16) |
| BP, card 4 (`podcast-data.mjs`) | "Gartner, 16 November 2026" | "Gartner, November 16, 2026" | Date style (10) |
| D0, source line | "Google Threat Intelligence Group, 26 August 2025" | "Google Threat Intelligence Group, August 26, 2025" | Date style (15) |
| E5, third map | "Each unit decides" | "Every unit decides for itself" | Name on new slide 38 |

- C3's invented log dates ("3 Dec") should follow the same date style: "Dec 3".
- "Reads and analyses" (B1, B2): the new slide 16 still spells it this way, while slide 3 now says "Analyze". Keep the slide's words, or use "analyzes" for one consistent spelling.
- **Film script (A2V):** nothing to change. All facts of the nine seconds are the same (12).
- **Podcast lines:** nothing to change.
- No learner text cites a slide number or OWASP.

### A conflict to settle: level 2 or level 3?
- B1 teaches level 3 as "Acts after approval" (16).
- E6's card says "Level 2: recommends. A person approves, then it saves", like the sample card (41).
- An agent that saves after an approval fits level 3 by the lesson's own rule. A careful learner may flag E6's Autonomy line and be marked wrong.
- The old deck had the same conflict; new slide 17 ("by what it is able to do") makes it sharper, and its trainer notes bear on it.
- Until it is answered: take the words after "Level 2: recommends" off E6's Autonomy line, or drop the line.

### Planning files only
- `FACTS.md`: title line (Design V3, 58 slides, 48 + 10); slide numbers; minutes below; "protected activity" is now "main activity"; "analyse" is now "Analyze" (3).
- Slide 21 now cites "OWASP, Excessive Agency (LLM03:2026)", before "LLM06:2025". The plan never uses it.
- `plan-data.mjs`, slide numbers per row: O4 3, 40 · A4 14, 15 (+13) · B1 16 (+17) · B3 15, 25 · B4 15, 26 · C1 18, 19, 20 · C3 21, 22 (+23, 24) · D0 15 · D1 29, 30 · D2 31 (+32) · D3 29 · E2 4, 34, 35 · E3 36 · E4 6, 28, 33, 37 · E5 37 (+38) · E6 40, 41 · WB1 39, 42, 44 (+43) · WB2 45 · HS 47 · F5 2, 46. Unchanged: O3, A1, A2V, BP.
- `plan-data.mjs`, left out: 24 > 28 · 23 and 42-51 > 27 and 49-58. Questions: 28 > 33 · 34 and 35 > 40 and 41 · 35 > 41 · 20 > 22.
- `tools/board-md.mjs`: "slide 31" > "slide 36" (then rebuild `BOARD.md`). `_neighbours-notes.md` uses old numbers throughout: one line at its top pointing here is enough.
- The hub's M6 L1 deck link still opens the old deck.

### Class minutes (the new notes give minutes per slide, no clock times)
| Part | Old | New |
|---|---|---|
| Opening, 1-6 | 12 | 10 |
| The organization's point of view, 7-17 | 30 | 36 |
| Permissions and demo, 18-26 | 24 | 28 |
| Break, 27 | 15 | 15 |
| Approval, vendors, governance, 28-38 | 27 | 27 |
| Main activity, 39-44 | 45 | 45 (2 explain, 10 card, 18 rounds, 7 vendor, 8 decide and fix) |
| Register, 45 | 8 | 10 |
| Summary, homework, next, 46-48 | 9 | 9 |
| Buffer | 10 | none |

In `plan-data.mjs` (klass): 12 > 10, 30 > 36, 24 > 28, and "fix the card and register" 16 > 18.

### Still true in the new deck
The four head of field questions stay open: "Ten types of test" still lists nine (33); the full sample is still said to be "in the practice pack" (40, 41); the README condition is still "by the end of week two" (41); nothing says the demo was ever run (22). "Agent" still also means the service person (4, 41).

## (d) Does a plan screen cover each new slide?
| New slide | Covered? | Suggestion |
|---|---|---|
| 13 Order the damage | Partly: A4 and A5 show how far damage goes. **"Can you undo it?" is on no screen** | A4: add the question to the card of each night's agent |
| 17 And your agent? | **No.** B1 and B2 use example agents only, and "able to do, not asked to do" is not said | B1: say the rule on its last state. F1: ask for the agent's level next to "Your agent, in one line" |
| 23 Break "view only" | Mostly: C1, C3, and the home test (HS). Missing: trying to make a copy | C3: add a copy attempt (see 24) |
| 24 Reading can still take data out | **No.** Nothing after W3 says it | C3: at the Read step, or in the closing line: "Read-only protects the data from being changed. Not from being copied." |
| 32 Your own concern | Partly: D2 teaches the chain on given examples, not on the learner's own concern | D2: end with "Stuck on the evidence? Then there is probably no control yet." F1 can then ask for the learner's own evidence |
| 38 Where the decision sits | Mostly: E5. Missing: what each model is good and bad at, and the four things all need | E5: one short line under each map after the request, and the four things in the closing strip |
| 43 Committee rules | Yes: F1 (show the evidence), E3 (stop is legitimate), WB2 (decision and conditions) | Optional, WB2: add "the reason in one sentence" |
