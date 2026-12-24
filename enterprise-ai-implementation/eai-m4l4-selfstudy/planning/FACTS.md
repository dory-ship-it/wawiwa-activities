# EAI M4 L4 "UX and UI Improvement for Internal Tools": FACTS

Stage 1, 22 Dec 2026. Read in full: the Wawiwa deck EAI-M04-L04 (30 slides, with speaker notes); the practice pages
`eai-m4l4-class` (tasks, coach pack, offline rules) and `eai-m4l4-home` (tasks). Read through notes: M4 L1, L2, L3 decks
and the module folder (`../../eai-m4l3-selfstudy/planning/_neighbours-notes.md`), M4 L3's FACTS and BOARD, the cards of
M1 L4, M2 L3, M2 L5, M3 L1, M3 L2's board. The Hebrew source, lecture 5, M4 L5 and L7: `_neighbours-notes.md` here.

## 1. The lesson in one paragraph
Module 4 (Vibe Coding), Lesson 4 of 7. In class 4 academic hours, 180 min with a 15 min break. L2 built something that
works, L3 specified it, this lesson asks whether anyone can use it. "The skill being taught is not design: it is
diagnosis." By the end the learner looks at a screen, names the fault in professional words, says who it hurts, asks an
AI tool for ONE described change, and checks it.
Title line: "A tool can be correct, attractive and infuriating at the same time."
Foot of slide 2: "Working was Lesson 2. Specified was Lesson 3. Usable is today."

## 2. Goals (slide 3, word for word)
1. **A diagnosis you can name**: hierarchy, load, feedback, consistency, states, microcopy.
2. **An audit you can run**: eight prompts that make an AI tool report before it changes anything, ranked by severity,
   with the minimal fix for each.
3. **A fix you can verify**: one described behaviour at a time, then a check on desktop, on a phone, and in the language
   your organisation uses.
Deliverable: "you will have audited a screen you built, and fixed three faults you can defend." The assessable skill is
the explanation (what was wrong, who it hurt, why the fix is better), not the screen.

## 3. Key terms and lines, as the deck words them
- UI "How does it look?" / UX "Did I succeed?" / Product "Why does it exist?". "The AI gives you the first layer almost
  free. The second and third are still your work." "Improve the design" never produces what anyone wanted.
- Five faults (slide 6): Hierarchy "what does the eye land on first?" · Primary action "where is the one important
  button?" · Consistency "does the same thing look the same?" · Load "what could be removed from this screen?" · States
  "what happens when there is no data?". "A fault named in a professional word can be fixed. 'It feels off' cannot."
- Polish (slide 7): States, Microcopy, Language and direction, Responsive, Consistency, Trust details. "Trust is
  assembled from dozens of small details, and lost with one."
- "Ask for a screen, get a screen. Plan a flow, get a tool." The expensive failures are in the gaps between screens.
- Four questions before a pixel (slide 9): who is the user / what are they trying to do / what counts as success / what
  gets in the way. No answers: go back to the specification.
- One task, three paths (slide 10): main, alternative (record exists: move them on without losing what they typed), error
  (connection drops: keep a draft, say how to continue). "At the end of every action it has to be clear what happened and
  what the next step is." Notes: "an action with no visible consequence will be done twice."
- Six situations (slide 11), each with: what the user sees / what was saved / what the next step is. "If you cannot answer
  one of these, that is not a gap in the answer. It is the finding."
- Analyse, Report, Modify. "You approve a list before anything is touched. That is the entire method." Report table:
  problem, where, who it hurts, severity, smallest change.
- Six parts of an audit prompt (slide 14): scope it, forbid changes, demand a table, rank severity, ask for the minimal
  fix, make it stop. "A prompt that asks for a list gets a list. A prompt that asks for better gets an opinion."
- Severity: blocking / damaging / cosmetic.
- Design drift (slide 18): Save (round, blue) / Update (square, purple) / Submit (still in English). "Every screen is
  fine. Together they are not a product." A design system = "the list of decisions the tool is not allowed to reinvent."
- Component; four variants: primary, secondary, danger, quiet. "'I found it on the internet' is not the same as 'I am
  allowed to use it'." Fonts are the usual trap.
- Responsive: decide from the context of use, then check the other one anyway.
- Language and direction: "Aligning the text is not the same as supporting the language."
- Six states (slide 23): loading, empty, error, success, validation, confirmation. "The empty state is the one that gets
  built last and seen first."
- Microcopy: what happened, what was kept, what to do now.
- Onboarding: signing up = completion; onboarding = first success. Test: does the first screen look different because of
  what I answered?
- The cycle: audit, report, choose, one change, verify.

## 4. The two prompts printed in full
**UX audit (slide 15)**
> Run a UX audit of this screen. Do not change any code.
> Identify problems in visual hierarchy, navigation, cognitive load, consistency, feedback and microcopy. For each problem report:
> what the problem is, and exactly where it is / why it hurts the user, in one sentence / severity: blocking / damaging / cosmetic / the smallest change that would resolve it
> Sort by severity. Do not touch anything I did not ask you to review.
> Stop and wait for my approval before making any change.

**Final polish (slide 27)**
> Run a final audit of the whole product. Do not change any code.
> Check: design system, buttons, components, icons, typography, responsive behaviour, language and direction, states, forms, microcopy, page title, link preview, favicon, error page, first-run experience, accessibility, performance and privacy signals.
> For each category report a score out of five, the three most serious findings, and the effort to fix each one.
> Then list the ten actions with the highest impact for the effort involved.
> Mark which must be fixed before handover and which can wait.
> Stop and wait for my approval.

The other six (flow, design system, responsive, language, states, microcopy) are named with their trigger on slide 16 and
said to be "in full in the Lesson Overview" and on a "prompt card". Whether their text exists: section 9.

## 5. Every slide in one line
| # | Slide | Teaches | How it is laid out | Class min |
|---|---|---|---|---|
| 1 | Title | working is not usable | title + quote | |
| 2 | Where we are | L2 working, L3 specified, today usable | five stations | 3 |
| 3 | Objectives | diagnosis, audit, verified fix | three cards | 2 |
| 4 | Section A | the AI does the surface; it does not know your user | statement | 2 |
| 5 | Three layers | UI / UX / Product; sort a real complaint live | three cards | 5 |
| 6 | Look against experience | five faults; 90 s in pairs on own build | five questions + how to run | 7 |
| 7 | Product polish | six checkable things | six chips | 6 |
| 8 | Section B | a product is a process | statement | 2 |
| 9 | Four questions | user, task, success, obstacles | four cards | 4 |
| 10 | User flow | main path and two unplanned ones | five steps + two paths | 6 |
| 11 | Practical stop | six situations on own build | six tiles | 8 to 10 |
| 12 | Section C | "improve the design" wastes the most time | statement | 2 |
| 13 | Method | analyse, report, modify | three steps | 5 |
| 14 | Anatomy | six parts; a weak request rewritten live | six cards | 5 |
| 15 | UX audit | the prompt in full | prompt block | 6 |
| 16 | Eight audits | which one, when | eight tiles | 6 + break 15 |
| 17 | Section D | consistency is one decision | statement | 2 |
| 18 | Drift | three screens, one action, three buttons | three screens + argument | 6 |
| 19 | Components | four variants; licences | two lists | 6 |
| 20 | Section E | the four places a quick tool falls over | statement | 2 |
| 21 | Responsive | phone first or desktop first | two lists | 4 |
| 22 | Language | quick fix against doing it properly | two lists | 4 |
| 23 | States | six states | six cards | 4 |
| 24 | Microcopy | four pairs | left / right pairs | 4 |
| 25 | Trust details | eight details | eight chips | 2 |
| 26 | Onboarding | first success | two lists | 2 |
| 27 | Final polish | the prompt in full | prompt block | 5 |
| 28 | Class practice | audit 20, fix 20, report 5 | two stages | 45 |
| 29 | Homework | one page | two cards | 4 |
| 30 | Summary | layers, method, polish; the cycle | three cards | 6 |

## 6. What the trainer does (notes)
- Slide 5: asks for a complaint about an internal tool at work, sorts it live into a layer. "Most complaints people call
  ugly turn out to be the second layer, and a few the third, which no amount of design will fix. That sorting is the slide."
- Slide 6: own build, not a made-up screen; rephrases whatever is said into one of the five words. "That rephrasing is
  what the lesson teaches."
- Slide 11: findings only, nothing fixed. Most common blank: the empty state.
- Slide 13: the cost argument: an unscoped request spends rounds on work nobody asked for, then more undoing it.
- Slide 14: a one-line improvement request rewritten live with the parts.
- Slide 15: the two lines people drop are the severity line and the last line.
- Slide 16: point at the first and the last: flow before screens; final polish once, at the end.
- Slide 18: cure = the design system audit: every unique colour, size and radius with a count; "the values used once are
  the drift".
- Slide 23: the states audit = a matrix of screens against the six states: present, missing or poor.
- Slide 27: it produces the page you send to whoever asked for the tool.
- Slide 28, audits three things: the prompt went in unchanged and nothing was changed on the first pass; each fix is one
  behaviour; somebody really checks phone width. "One finding somebody chose NOT to fix, with the reason... is the
  professional judgement the lesson is really assessing." No credits: still run the audit and write the note.
- Compress slides 25 and 26 before anything else.

## 7. What learners receive, fill in and hand in
- On their own build: two faults named (slide 6); six situations x three answers (slide 11).
- **Class page**: 01 the flow + before capture; 02 the report; 03 the three findings and why; 04 three requests, checked on
  laptop, phone width, language; 05 four sentences + what was not fixed.
- **Home page** (one page, due next session): 01 the report, unedited; 02 the three fixed and the exact request; 03 the
  findings not fixed and why; 04 four sentences + one line on a surprise. Before and after screenshots.
  "The unedited report and the list you chose not to fix are the two parts that matter."
- Rules: dummy data only; nothing confidential in a screenshot; no build platform, design tool, price or plan named; the
  coach never redesigns the tool and never proposes a visual style.

## 8. Tangible outputs (LRN-OBJ)
The course's own form is **the handover note**: one page with the findings as a table (problem, where, who it hurts,
severity, smallest change), each marked fixed or left with its reason, and four sentences on one fix. So the learner's
object is a findings report that becomes the handover note. Not a card, not a specification page.

## 9. Gaps, and what was decided without the head of field (MAT-08)
1. **Six of the eight prompts are not printed in the deck.** Found in full in the true Hebrew source (id 1sHgO6n1HC_0VRZdVk2T9hTkoTxlQEHFI, 53 slides), with translations: `_neighbours-notes.md` section 2. No Lesson Overview, prompt card or trainer guide was found on Drive. Adapting rules: BOARD, Decided without the head of field.
2. **"Five parts" against six.** Slide 14 has six cards; its notes say "using the five parts". Decision: six.
3. **Signing in.** Slide 10's main scenario opens with "arrives and signs in"; the tracker of L2 and L3 has no sign-in
   screen. Decision: for the tracker the path starts at the open list; the sign-in step stays in the deck's general wording.
4. **The learner's build may not exist** (no credits, no account). The class notes allow the audit alone. Decision: every
   own-work step has a "use the example tracker" fallback, so no one is stuck.
5. **The worked faults on the tracker** are not in the deck (the room uses its own builds). They are written from the
   deck's own definitions and slides 6, 18, 23, 24 (item writing, MAT-09), marked on the board.
