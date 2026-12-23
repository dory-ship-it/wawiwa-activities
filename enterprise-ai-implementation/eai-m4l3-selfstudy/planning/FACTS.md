# EAI M4 L3 "From Need to Specification": FACTS

Stage 1, 22 Dec 2026. Sources read: the Wawiwa deck EAI-M04-L03 (30 slides, with speaker notes, in full); the lesson's
practice page `eai-m4l3-class` and home practice page `eai-m4l3-home` (their tasks and coach packs); `eai-m4l2-home`,
`eai-m4l4-class` (tasks and packs); the game README `eai-m4l2-firstbuild-game`; the lesson cards of M1 L4, M2 L3, M2 L5,
M3 L1; M3 L2's HANDOFF and screen list. Neighbour decks, the Module 4 folder, the Hebrew source deck and the lecture
summaries: `_neighbours-notes.md` (a helper's notes).

## 1. The lesson in one paragraph
Module 4 (Vibe Coding), Lesson 3 of 7. In class: 4 academic hours, 180 min with a 15 min break: about 55 min teach, 55
min guided work on the eight questions, 45 min practice. Lesson 2 built an app (an internal request tracker) from a
brief that was handed out finished. This lesson writes that brief properly: a short specification for the learner's own
case (eight questions), a first prompt derived from it, and acceptance criteria that can be checked yes or no.
Title-slide and closing line: "We do not plan everything. We do not build blind."

## 2. Goals (slide 3, word for word)
1. **A specification you can build from**: a user, a problem, one main scenario, and the boundaries of the MVP.
2. **A first prompt derived from it**: the specification is the source of truth; the prompt is the current task for the tool.
3. **Acceptance criteria you can check**: yes-or-no checks that tell you whether the build did what you specified, before anyone uses it.
Deliverable (notes, slide 3): a short specification and acceptance criteria on the participant's OWN case, not on the
shared tracker. "The tracker is only the worked example we teach on."

## 3. Key terms, as the deck words them
- Idea (what could be built) / Problem (what does not work, for a specific someone) / Value hypothesis (why the solution
  might help them) / Product (the concrete thing you build). "A feature is value only if it solves a defined problem."
- Prompt (what to build now; one task; disposable; you will write many) vs Specification (for whom, why, how and what
  not; the decisions that stay true across every prompt). "Stopping is not a delay. It is the cheapest part of the build."
- The problem space: Who / What hurts / What changes / Only then (a solution). "A good problem comes before a good idea."
- Five parts (the architecture of what you ask for; the same five as L2 slide 12): Interface (what do you see?), Data
  (what is stored?), Logic (what happens?), User (who is it for?), Feel (what should it feel like?). "If one of the parts
  is missing, the build platform will fill it in at its own discretion. That is not a failure of the tool. It is a
  decision you handed over without noticing."
- The eight questions (slide 10): 1 Who is it for? 2 Which problem? 3 What has to change? 4 What is the main scenario?
  5 What is the minimum? 6 What do they see and do? 7 Which information? 8 How will we know it works? "The answers
  together are the specification." "Each answer rests on the one before it." Cure for a bad answer: go back one question.
- Tiers: Core / Supporting / Future / Now (you build the core only). "If everything is important, nothing has been
  prioritised." Feature prioritising inside one product, NOT Module 2's initiative-level prioritisation.
- MVP: "not simply a small product. It is the smallest unit of value you can build and test. The purpose is to learn
  before you expand." A single scenario / necessary capabilities / outside this version. "Writing down what is out of
  scope is as much a decision as writing down what is in it."
- View, component, action: three different things; name each separately.
- Entity (the thing you track) and fields; for every field: type, required or not, default.
- Acceptance criteria: yes-or-no checks; edge cases. "A product is judged when things do not go to plan."
- Specification (source of truth) > Prompt (current task) > Check (does the result match the specification) > Improve
  (one small, controlled change). "When the result and the specification disagree, the specification is what you go back to."
- First prompt: three blocks in order: Context (who the user is and what the problem is), Structure (views, actions and
  data), Boundaries (what not to build yet). Boundaries is the one people leave out.
- Build order: 1 basic structure, 2 form and save, 3 list and empty state, 4 acceptance checks, 5 only then extensions.
  Each a separate prompt and a separate check. "Rounds, not leaps."
- Testing: criterion by criterion, record the gap, fix one change, test again. "Looks good" still does not mean "works correctly".
- The cycle: need, specification, build, test, fix, extend.

## 4. The worked example: the internal request tracker (everything the deck fixes about it)
- For a small team (slide 11). The same example as Lesson 2: "the room already knows what it looks like built".
- Problem, weak: "A request-management app." Precise: "We miss requests because there is no single place that collects
  what the team has to handle." (slide 13)
- Core: creating a request and viewing it. Supporting: editing, status and filtering. Future: notifications, sharing
  and a calendar link. (slide 15)
- Screens and actions (slide 17): 1 enters the request list, 2 clicks "Add request", 3 fills in the required fields,
  4 saves, 5 sees the request in the list.
- Data (slide 18): entity = a request; fields = subject, category, due date, status, priority, notes. Status: a closed
  list (Open / In progress / Done), required, default "Open". Notes: "a date stored as text looks fine on the screen
  until you try to sort by it" (from Lesson 2).
- Checks (slide 19): 1 you can create a request; 2 you cannot save without a subject; 3 the request appears in the list;
  4 the empty state is clear; 5 a past date is marked. Edge cases: no requests > show a clear empty state; a past date >
  mark it as overdue; a required field is missing > block the save and show an error.
- NOT fixed by the English deck: the tracker's answer to question 1 (who), question 3 (what has to change), the wording
  of its scenario's steps 1 and 2 ("the before", "what has to change"), and the text of its first prompt (the trainer
  writes it live). See section 9.
- Transfer (slide 27), a personal task list. Problem: "Someone misses what they meant to do, because there is no single
  place that collects it." Core: creating a task, and viewing it in one list. Not now: notifications, sharing and a
  calendar link.

## 5. Every slide in one line
| # | Slide | Teaches | How the slide lays it out | Class min |
|---|---|---|---|---|
| 1 | Title | the lesson and its line | title + quote | |
| 2 | Where we are | L2 built an app from an idea; this lesson decides what to ask for, precisely enough to check the answer | five stations M1, M2, M3, M4 L2 done, M4 L3 here | 3 |
| 3 | Objectives | three things to leave with | three cards + deliverable line | 3 |
| 4 | Section A opener | if we do not decide, the tool fills the gaps | statement + key line | 2 |
| 5 | Four distinctions | idea, problem, value hypothesis, product | four cards + foot line | 4 |
| 6 | Prompt and specification | prompt = now; spec = for whom, why, how, what not; "already started building?" | three cards + key line | 4 |
| 7 | Why stop | more precision, less rebuilding, easier to test; specify enough to know what you will check | three cards + two lines | 3 |
| 8 | The problem space | who, what hurts, what changes, only then a solution; the Module 2 link | four steps + foot | 4 |
| 9 | Five parts | interface, data, logic, user, feel; a missing part is decided by the platform | five cards + two lines | 5 |
| 10 | Eight questions | the frame; answers together = the specification | 8 numbered tiles | 4 |
| 11 | Section B opener | one running example, a transfer at the end | statement | 2 |
| 12 | Q1 Who | one central person: situation, context, goal | three cards + test line | 3 |
| 13 | Q2 Which problem | weak vs precise; a situation, not a feature | pair + quality check | 5 |
| 14 | Q3 and Q4 | outcome and ONE main scenario, five steps | five-step row | 5 |
| 15 | Scoping | core, supporting, future, now | four cards | 4 |
| 16 | Q5 Minimum | MVP = smallest unit of value you can build and test | definition + three cards | 4 |
| 17 | Q6 See and do | the scenario as screens and actions; view, component, action | five-step row | 4 |
| 18 | Q7 Information | entity, fields; type, required, default; the status example | two cards + worked example | 6 |
| 19 | Q8 Works | five checks, three edge cases | five + three cards | 6 |
| 20 | Three failures | imprecise problem, more than one scenario, MVP too wide; same cure | three cards | 3 |
| 21 | Pause and work | answer Q1 to Q4 on your own case, full sentences | four tiles | 10 (+ compare) |
| 22 | Section C opener | decisions become a focused prompt (after the break) | statement | 2 |
| 23 | Two jobs | specification, prompt, check, improve | four cards | 4 |
| 24 | First prompt | context, structure, boundaries; core only; trainer writes one live | three cards | 5 |
| 25 | Build order | five steps, each its own prompt and check | five-step row | 4 |
| 26 | Testing | criterion by criterion; why one change at a time | four steps + box | 4 |
| 27 | Transfer | the same frame on a personal task list | three cards | 3 |
| 28 | Class practice | Stage A alone 20 min, Stage B pairs 25 min | two columns | 45 |
| 29 | Homework | the one-page pack, six lines | checklist | 5 |
| 30 | Summary | three cards, the cycle, next lesson by title | three cards | 9 |

## 6. What the trainer does (from the notes)
- Slide 2: asks for one thing the platform decided unasked in the L2 homework; keeps it on the board; at slide 9 places
  it against the five parts and asks which part was left open.
- Slide 5: asks the room for an idea, then what problem it solves and for whom ("you will usually get another feature").
- Slide 6: asks the two questions on the card, two people answer. "Do not argue" that building sharpens: it sharpens the
  product you happened to start, not the one worth building.
- Slide 7: says plainly that the whole specification fits on one page (implementers, not product managers).
- Slide 12: expects a job title first; pushes once for a situation.
- Slide 13 (highest value in the block): the room rewrites one participant's problem statement out loud, from a product
  name into a moment where something goes wrong.
- Slide 14: "Expect somebody to have three. Ask which one they would keep if the other two were impossible."
- Slide 16: asks for one thing each participant is deliberately not building.
- Slide 18: works the status field, then gets type, required and default for the due-date field from the room.
- Slide 19: the difference from L2's check is the direction: there after the build, here before it.
- Slide 20: the failure expected most: the MVP that is too wide, politely phrased.
- Slide 21: 10 protected minutes; points at a sentence and asks "who exactly"; takes one weak and one strong out loud.
- Slide 24: writes a first prompt live for the tracker from the specification, in about a minute, short on purpose.
- Slide 28: audits three things: exactly one main scenario; every field has type, required, default; every criterion is
  yes or no. Debrief: one decision the platform took that nobody specified; one criterion that failed on the first pass.
  "The partner running the criteria is the part that teaches."

## 7. What learners receive, fill in and hand in
- **In the lesson (slide 21 and slide 28 Stage A)**: the eight answers on their own idea; the three tiers; the data
  model (entity, fields, type, required, default); the acceptance criteria as yes-or-no checks.
- **Stage B (pairs)**: the first prompt; build the core only, one step at a time; the partner runs the criteria; one
  decision the platform took that was never specified.
- **Practice page** `eai-m4l3-class` (live coach): five tasks: 01 the eight questions, 02 Core / Supporting / Future,
  03 the data model, 04 acceptance criteria, 05 the first prompt and what the platform decided. Save as PDF.
- **Home practice** `eai-m4l3-home` (slide 29; one pack, one page, due next session; about 60 min): 01 the
  specification, all eight answered; 02 the acceptance criteria; 03 the prompt, what you built, what you left out on
  purpose; 04 the result against the criteria, criterion by criterion, and one thing the platform decided. Save as PDF.
- Rules in both: one idea only; dummy data only; nothing personal; the pages and their coach never name a build
  platform, a price or a plan.
- The practice pack adds wording the deck does not have: "Questions 3 and 8 are the ones people skip, and they are the
  two that let you tell whether the build worked"; criteria "answerable by looking at the screen"; examples of
  non-criteria: "works well", "easy to use", "intuitive".

## 8. Tangible outputs (LRN-OBJ)
The course's own form is **"one pack, one page"**: a short specification (eight answers), with its tiers, its data
model (a small table: field, type, required, default), its acceptance criteria (a yes/no checklist) and the first
prompt. So the learner's object is a **one-page specification**, not a card and not M3 L2's table.

## 9. Gaps, and what was decided without the head of field (MAT-08)
1. **The tracker's answers to questions 1 and 3 and its first prompt are not written in the deck.** Decision: write them
   from the deck's own facts (the problem statement, the core, the five steps, the fields), keep them out of every scored
   answer, and mark them on the board as written for the lesson (MAT-09). The Hebrew source and the lecture summaries
   were checked for them: see `_neighbours-notes.md`.
2. **The due-date field's "required" and "default"** are asked of the room, never answered on a slide. Decision: the
   lesson shows only what the deck and L2 fix (a date stored as text sorts wrongly); required and default for due date
   stay the learner's own decision, never scored.
3. **Which criterion fails on a first pass** is each learner's own. For a built example the lesson uses the deck's three
   edge cases as the places a first build fails (slide 19: "do not leave the tool to invent the behaviour").
4. **No build platform is named** anywhere in the deck or the practice pages. The lesson names none either.

5. **Six fields or five.** L2's brief and its slides give the request five fields (subject, category, due date,
   priority, status); L3 slide 18 lists six (adds notes). Decision: the lesson deck wins (six); no scored answer
   depends on the count.
6. **"Core" against what L2 built.** L2's brief asked for the home screen, filters and status in the first build; L3
   slide 15 puts status and filtering in Supporting and names no tier for the home screen. Decision: one line says it
   plainly, as slide 11's notes do: Lesson 2 asked for everything at once; specified first, the first version is the
   core only. The home screen is not tiered on any screen.
7. **L2's brief "comes back in Lesson 3"** (L2 slide 15) but the L3 deck never shows it. Decision: the lesson's opening
   brings it back, word for word, with what L2's notes say it left open (layout, colours, field types, list order).
8. **L2's first prompt has four sentences** (user, goal, structure, information); L3 has three blocks (context,
   structure, boundaries). Decision: teach L3's three blocks and say in one line that Boundaries is the new one.
9. **The next lesson's name.** Slide 30 says "UX for MVPs: screens, content and ready-made components"; the L4 deck is
   "UX and UI Improvement for Internal Tools". Decision: the L4 deck's own title (MAT-16).
10. **Only in the Hebrew source**: the names behind the frame (Design Thinking, Jobs to Be Done, Lean Startup), a second
    transfer example (inquiry tracking in a small business) and a "limits of the method" slide (scope and risk set the
    depth of the specification). The English deck dropped them; the lesson follows the English deck and leaves them out.

### Questions for the head of field (forward as is)
1. M4 L3, slides 12, 14 and 24: the deck gives the request tracker a problem statement, tiers, steps, fields and checks,
   but no written answer to question 1 (who), question 3 (what has to change) and no text of the first prompt (the
   trainer writes it live). For self-study we wrote all three from the deck's own facts and L2's brief ("a team member
   who needs one place that collects everything the team has to handle"). Please confirm or send your wording.
2. M4 L3 slide 18 lists six fields (subject, category, due date, status, priority, notes); M4 L2 gives the same request
   five (no notes). Which is intended? We follow slide 18.
3. M4 L3 slide 18 notes ask the room for the due-date field's type, required flag and default. Is there an intended
   answer for "required" and "default"? We teach only the type (a date, not text) and leave the other two open.
4. M4 L3 slide 30 names the next lesson "UX for MVPs: screens, content and ready-made components"; the L4 deck is titled
   "UX and UI Improvement for Internal Tools". We use the L4 deck's title.
5. The Hebrew source deck has a "limits of the method" slide (a short specification is enough for a personal MVP or a
   small internal tool; a critical or regulated system needs a broader specification and a security review). It is not
   in the English L3 deck. Was it dropped on purpose? We left it out.

## 10. Proposal: what the self-study covers, what stays outside
- In the lesson: all of sections A, B and C; the eight answers, tiers, data model, criteria and the first prompt on the
  learner's own idea (slide 21 and Stage A, and the first step of Stage B).
- After the lesson, on the home practice page: building the core, the result against the criteria, what was left out,
  the platform's unasked decision (Stage B's build and slide 29).
- The partner's seat (running the criteria): the AI coach (COA-07), with an offline self-check of the trainer's three
  audit points.

## 11. Neighbours (short; details in `_neighbours-notes.md`)
- Before, in the hub: M3 L2 (self-study, prompt safety). Before, in the module: M4 L1 and L2 (trainer lessons). L2 gave:
  the request tracker built and published from a finished brief, the five parts, the loop of rounds, an acceptance check
  on "the core five", and a homework record whose last line is "one thing the platform decided that you had not asked for".
- After: M4 L4 (self-study) "UX and UI Improvement for Internal Tools": works on a tool built in L2 or L3: the one flow,
  an audit prompt, three fixes, one behaviour at a time, states (empty, loading, error, success). M4 L3 must not teach
  UX polish; its "empty state" stays an acceptance check only.
- Course games: The First Build (M4 L2, a lane runner through eight gates: brief, plan, data, test, rounds, improve,
  acceptance, publish). M4 L3 does not repeat a lane runner or its gates.
