# Screen types (CATALOG)

Every screen type the kit's engine knows: the `TEMPLATES` object in `src/engine.js`. Read from the template
code itself (`src/templates/*.js`), `src/review/words.js`, `src/tracking/describe.js` and `tools/check.mjs`
(23 Nov 2026; kit 0.2.0, 29 Nov 2026; checked again for kit 0.2.9, 3 Dec 2026; podcastStage added in 0.2.10; revealGame in 0.2.11; the one frame in 0.3.0, 7 Dec 2026; the rest of the frame, the decision
variants figure, table and scene, the per-type rules from CATALOG-ADDITIONS.md and a Crack and Profiles line on every
type in 0.3.1, 7 Dec 2026). Where the code and this file
disagree, the code wins.

## 1. What a screen type is

A lesson is one content JSON (`kit.json` "content"). Each screen in it is one object. Its `template` names
the screen type; the template draws the screen from the object's fields and decides what Next waits for.
A lesson may add its own types (kit.json `"templates"`: module paths); none of the two pilots does. EAI M2 L3
has its own (its `planning/KIT-PORT.md` says which stay and why); four of them moved into the kit in 0.2.9.

### Fields every screen has

`*` = required.

| Field | What it holds |
| --- | --- |
| `id`* | The screen id (`S11B`, `K1`). Used in the review URL and in interaction ids. |
| `template`* | A key of `TEMPLATES` (below). |
| `variant` | The sub-type, for the types that have variants. The engine also uses it to pick the locked Next label (`ui.footer.locked[variant]`). |
| `chapter`* | The chapter id. Gives the bar its chapter and steps, and the default photo. |
| `step` | `{ verb, icon }`: this screen's step in the top bar. `{ join: true }`: shares the step of the screen before it. |
| `instruction`* | The h1. Never counted in the word budget. Some types rewrite it (see each entry). |
| `presentation` | `true`: the screen is done on arrival and Next never locks. Types that never unlock Next themselves need it. |
| `hint` | The hint line, given to the feedback band (for screen readers: no Hint link on screen, STANDARD 1.5). Counted as a feedback line. |
| `coach` | `{ kind, tip }`. `kind` picks the AI coach panel's opening line (`practice` by default; the pilots use `hello`, `idea`, `practice`, `workbook`, `review`, `own`; `locked` locks the coach, as on the final check). `tip` answers the chip "What do I do here?". |
| `photo` | `{ src, position, mirror, place }`, or `false` for no photo at all. Without it: the chapter's photo. `place` says where the photo is calm, so the text block goes there (the opener on every profile from kit 0.2.0; the DM screens' own placed layouts in `profiles/dm.css`). Kit 0.3.0: the placed veil (dark on one side, the photo almost sharp on the other) is only for the opener, title and end layouts; every other darkblur or blur screen keeps the uniform veil and blur. Put `place` on the opener's photo only (STANDARD 1.9). |
| `ground` | `{ kind, side, size, tone }`: the screen's ground (section 4). Without it the template's scene decides. |
| `scene` | `"stage"` moves a decision screen (single, close) onto the Stage scene. Only `decision` reads it. |
| `styles` | Named options for this screen's look (section 3). A string or a list. |
| `tracking` | The screen's interactions (below). `[]` when nothing is sent. |
| `sources` | Where the content came from (deck slides, research). A record for the team: no kit code reads it. |
| `words` | `{ max, why }`: this screen may go over its word budget, and why. `tools/check.mjs` lists it as a WARNING. |
| `taughtBy` | The screen id (or a list of ids) that taught what a scored screen asks: learn before practice (INT-11). `check` warns on a scored screen without it, or with an id that is not earlier in the slice. |

The engine also reads, when present: `minutes` (weight in the progress bar), `locked`, `lockedNext` and
`needLine` (what a locked Next says), `upNext`, `endOfChapter` (shows the chapter's pause marker),
`terms` (tooltip terms), `variants` (PP1 personal path: a variant per level), and most interactive types
read `ghost: { type, target, delay, showMe, auto, obvious }` for the "Show me how" hand. The kit plays the hand on the first
screen of each interaction type in lesson order. Every later screen where the move is not obvious sets `ghost.auto: true`
(INT-08); `ghost.obvious: true` marks a screen where it is not needed, so `check` can tell the two apart. `lockedNext` is a 0.1.0 field: the footer button is
always "Next" (`check` warns).

A chapter (`content.chapters[]`: `id`, `title`, `photo`, `screens`, `inSlice`, `pauseMarker`) may set **`minutes`** (a
number): its time in the chapters menu ("65 min"), which also weighs the progress bar. Without it the kit estimates
the chapter (kit 0.3.2, `src/estimate.js`: the screens weighted by type, the workbook parts, the films' length x 1.5 and
2 a stop, rounded to 5, at least 5; calibrated on Nofar's measured DM M2 L2 times). `node tools/estimate-time.mjs`
prints the table. A lesson sets `minutes` only where the estimate is wrong. The menu is the only place a chapter's time
shows, never on screen chrome, the top bar or a heading (CPY-06).

### Rules for the library as a whole

- **One rule for every merge or new look** (LIBRARY-DECISIONS, 29 Nov 2026): never change what is already built in a lesson.
  New looks and merges apply in the kit and to new lessons only.
- **The chapters menu** scrolls when the chapters are many, and marks the chapter being viewed: a turquoise edge, its
  title bold, and "You are here" (`ui.menu.here`; kit 0.3.2 dropped 0.3.1's "Now: <step>", Noy: it read as part of the
  minutes). Kit 0.3.2:
  each chapter's time at the row's end, "65 min", small, in the secondary text colour (`ui.menu.minutes`,
  `ui.menu.minutesLabel` for screen readers): the chapter's `minutes` or the kit's estimate (above). An engine behaviour
  every profile keeps.
- **Every rule a lesson must meet** is in `Self-Study Standard\STANDARD.md` (Core, with ids); this file cites the ids
  ("Two Checks (INT-02)") instead of restating them. `npm run check` and `node tools/check-rules.mjs` print the id of
  each rule they fail.
- **Every type** has a "Crack:" line (the shape of the idea it fits, so the skill's stage 02 table reads from here) and a
  "Profiles:" line (the course profiles whose CSS styles it, LAY-33: `check` warns when a screen's type has no look on
  the lesson's profile).

### Tracking entries

`tracking: [{ id, type, correctResponse, scored, bloom, result }]`

- `id`: `<idPrefix><screen>_<n>`, for example `M2L2_S07_1` (a final `b` for a check item's second version).
- `type`: `choice`, `matching` or `fill-in`.
- `correctResponse`: the key in the response encoding of that type (each entry says which). `null` when
  neutral. `tools/check.mjs` (function `keyOf`) recomputes it from the content and fails on a mismatch.
- `scored`: `true` or `false`. `bloom`: `Remember`, `Understand`, `Apply`, `Analyze`, `Evaluate`, `Create`.
- `result`: `graded` (there is a right answer) or `neutral` (any answer is fine).
- `multiple: true` is required on a `choice` whose key has more than one answer (`"a,c"`).
- Screens with several questions (rounds, situations, rows, check items) declare every id here and point
  to it with `trackingId` on the round. A film's stops carry their own `tracking` object.

### The scoring rule

A tracking entry with `result: "graded"` and `scored: true`, on a screen in the lesson's slice, counts
toward the lesson score: the questions along the lesson, including film stops. Each counts by its first
and only answer (one attempt). Score = right answers out of scored questions, 0 to 100. Pass mark 70 (Noy, 29 Nov 2026).
A `neutral` entry never counts (`tools/check.mjs` fails if one is marked scored). Every lesson needs at
least one scored question. Older options the EAI pilot still uses: `completion.scoredScreens` (count only
those screens), `completion.pointsPerItem` (points per right answer, capped at 100), `completion.retake`.

### The score line (kit 0.3.36, 0.3.37, `src/scoreline.js`, INT-23)

Every scored screen says which try the learner is on, in one place, the head's top right: "Try 1 of 2", and after a first wrong
Check "Try 2 of 2"; "1 try" where there is one. Small, quiet and still. It stays on the try that was used, and a revisit shows
the same. A heading that stands in a panel: the panel's top right corner. "Show me how", a tag or a counter
at the head's right end: on its row, to its left. A screen outside the score has none. The engine draws it from `tracking` and the lesson's score; there is nothing to write.
- No sentence about the score or the tries anywhere else on the screen, and no small label ("Practice", "Scored", "Not
  scored": the kit takes those out). `check` names a screen that has one. Keep one small label at most in the head, the example's name.
- A placement type (sortDeck, flags, highlight, bpmn `label`, decision `fields`) gives 2 tries, every other graded type 1, for
  each question it asks. On a film the line shows while a question stands open. Neutral screens have no line.
- A type of the lesson's own: `scoreTries` in the content: 1, 2, "each" (one try for each question) or "first" (the learner may
  go on trying, the first answer is scored: "1 try" until it, then no line). **A type with two Checks
  calls `ctx.secondTry()` in its first wrong Check**: "the second try starts now" (`ctx.triesLeft()`, its name in 0.3.36, still
  works). `check` warns when a scored one has no `scoreTries`.
- A type that asks several interactions one after another calls `ctx.scoreOf(trackingId)` when each one comes on screen: the
  line is that interaction's own, with its own tries, and goes away on one that is not scored. `ctx.scoreOf(null)`: none on screen now.
- `scoreLine: false`: no line. The words: `ui.score.one`, `ui.score.of` ("Try {i} of {n}"). `scoreNote` and `scoreLeft` (0.3.36) are gone.

### Word budgets (`src/review/words.js`)

- Practice screen (anything answered or filled in): at most 35 words on screen, answer options not counted.
- Presentation screen (`presentation: true`, or a presenting type): at most 45 words.
- Each hint and feedback line: at most 20 words (the review page marks it; `tools/check.mjs` fails over it).
- A key line (`keyLine`): at most 15 words, at most one per screen (`keyLineWhy` explains an exception).
- The h1 and button labels are never counted. The presenting types: title, moduleMap, goals, opener,
  deliverable, concept, keyParts, keyColumns, video, result, end, closing, and bpmn `key`.

### The frame every type shares (kit 0.3.0, finished in 0.3.1)

Every screen is one head and one body region (`src/templates/stage.js` `frame()` and `head()`; base.css "kit 0.3.0").

- **The head**, in one order: the eyebrow pill (optional; the key-idea pill on presentation types), the context line
  (a tag above the h1, one style: `context` on the types that have it), the h1, the action line under it (optional).
  Its tools ("Show me how", a count) sit in its right slot. One left edge for every type: `--d-edge` (64 px at 1280).
- **Three h1 sizes**: `--wl-h1-focus` (56.32 px) for a presentation head on the ground; `--wl-h1-panel` (38.4 px) for
  a head in a panel or beside a photo; kit 0.3.4: `--wl-h1-stage` (33.28 px, the 0.2.10 task heading) for a task drawn on
  the ground with no panel around it (`frame({ work: 'ground' })`, and decision `cases`). A profile may set its own values
  (the DM profile keeps its HS1 38 px on sort and panel headings).
- **The body region** starts 32 px under the head's real bottom (a grid row-gap, `--wl-head-gap`; never a fixed top)
  and ends 24 px above the nav row (`--wl-frame-bottom`). A body shorter than its region is centred in it, except a task
  on the ground (kit 0.3.4, `main[data-work="ground"]`): its work area is top-anchored 32 px under the head (the head row
  at least 48 px, as high as its tools, so the work never moves), one block with its feedback card attached (INT-19).

| Frame | Types |
| --- | --- |
| focus (h1 56) | moduleMap, goals, deliverable, concept, keyParts, keyColumns, bpmn `key` |
| stage, task on the ground (kit 0.3.4: `work: 'ground'`, h1 33.28, top-anchored) | sortDeck, explorer, flags, highlight, gauge, spotCard, bpmn `label`; decision `cases` (its own column, the same heading, from the frame's top) |
| panel (h1 38, the type's own sheet) | decision (its 0.3.0 variants), input, handoff, check, result: 32 px under the heading block and the context tag from the base, for every profile |
| stage, DM (kit 0.3.1, `dm.js` dmFrame) | bring, questionTiles, questionCards, dimensionMap, goalCards, closing `questions`, checklist, revealTable, quiz, client, stages, builder, twoCols, podcast, funnelCalc, dataTable, infographic, call: the frame's head (the eyebrow as the context tag), the DM h1 at 38 px, each type's inside unchanged; the feedback card in the flow under the body (INT-19) |
| stage, no head row (kit 0.3.1) | poll, caseFile, homeStop (their h1 inside their own panel, 32 px over the answers), revealGame (the game at its approved 0.2.11 size: 12 px under the bar, 24 px from the sides, 14 px over the nav row; its task line inside it, 8 px between the h1 and its hint line) |
| panel with an aside (kit 0.3.1; 0.3.2) | decision `figure`, `table`, `scene`; warmup (one centred panel, or the figure beside it). Kit 0.3.2: decision `figure` and warmup with a figure: the figure and the panel side by side over the whole region, the same height, top and bottom aligned, half each; the question 26 px; the answers stacked |
| own frame, by design | title, opener, end and the DM closing `keyline` / `quote` (placed hero frames: the column on the photo's calm side, 32 px under the small h1), video (heading at main y 40, the frame 699 x 393 at y 123, fixed since 0.2.8: a one-line "Watch:" heading is 52 px over the frame; a two-line heading fails CPY-27 and CPY-08 together), podcastStage (its stage panel at `--ps-top`, 32 px under a two-line heading), voices (the task panel on the photo-led scene; its foot is the frame's, 24 px over the nav row), workbookStop (its centred sheet, 32 px from the h1 to its line) |

**A lesson's own template** uses the same frame: `ctx.shell({ head, body, aside, panel, kind, feedback, extra })`.
`head` is `{ eyebrow, icon, context, action, tools }` (or an element from `head()`); `body` an element or a list;
`panel: 'light' | 'dark'` puts the head, body and feedback card in one centred panel (with `aside` beside it), none
keeps the frame on the ground (`kind: 'stage'`, default, or `'focus'`); `feedback: true` adds the standard feedback card;
`extra` holds parts placed on purpose (the Check dock, live regions). It returns `{ main, head, body, panel }`. A lesson
template also exports its words on the template object, `words(screen, { opt, content })`, returning `[[name, [strings]]]`
(or one list): `src/review/words.js` counts it like a kit type (`tools/check.mjs` warns on a lesson template without it).
Never patch a kit head or body from lesson.css (`roomy-head`, a deck's top, `.w-video-head`, `.w-frame`).

**The photo's place and the veil (kit 0.3.1).** The sideways veil (dark on the text's side, the photo sharper on the
other) is for the opener, title and end, and for a screen whose own content moves to the photo's calm side
(`main[data-photo-side]`, set by the template: stage.js `placedSide(ctx)`; the DM closing key line and quote, twoCols,
quiz, the poll's one panel, and the soft one-panel case). A centred task screen always gets the uniform veil, whatever
its photo's `place` says.

### How to look at a type ("See it")

Open a real example in review mode, from the `wawiwa-activities` root:

- DM: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=<ID>&review=1`
- EAI: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=<ID>&review=1`

The DM lesson runs on the kit. The EAI v3 lesson still runs its own copy of the engine (it has no
`kit.json` yet), so an EAI example may differ a little from the kit's current look.

Kinds used below: **Graded** (a right answer, may be scored), **Neutral** (sent, never scored), **Not
tracked** (interactive, nothing sent; state kept in the screen's flags), **Presentation** (nothing to do).

---

## 2. The types

### Frame and presentation

#### title
- For: the opening screen (O1). Dark, the photo under its veil, no footer: programme line, h1, the quote,
  and a Start button that goes to the next screen. The Start button is red (`.w-start` on `--wl-red`): with the logo, the
  one allowed red (LAY-12; kit 0.3.2, Noy 8 Dec 2026).
- The photo (kit 0.3.9, BRD-02): the course's own cover, always: leave `photo` out (the kit's `assets/covers/<profile>.jpg`,
  framed as the approved titles; DM fades it in from the right). Never a new photo. The next screen is `moduleMap`; the
  lesson's own opening (a film, bring, goals) comes after it. `npm run check` fails otherwise.
- Crack: the lesson opens: the course, the lesson, its one promise (a frame screen) > title.
- Profiles: eai, dm.
- Fields: `start`* (a key of `ui.buttons`), `program`, `kicker` (shown as "program · kicker"), `sub` (line
  under the h1), `quote` (its own quote marks are drawn, so typed ones are stripped).
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: DM O1 (with style `cover-fade`), EAI O1.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=O1&review=1`

#### moduleMap
- For: "Where we are" (O2). The module's lessons as stations on a line (ARIA tabs); the open one's line in a
  card under it. Today's lesson is open on arrival.
- Crack: where this lesson sits in the module, and what it continues (a frame screen) > moduleMap.
- Profiles: eai, dm.
- Fields: `stations`* `[{ id, n, kicker, title, text, status, open }]` (`status`: `done`, `today`, or another
  status named in `ui.moduleMap.status`; `open: true` = open on arrival), `eyebrow`, `line` (under the h1),
  `cue` (`false` hides the "Click to open" cue), `ghost` `{ type, target, delay }`.
- Kind: Presentation (set `presentation: true`). Words: 45 (counted per open station).
- Used: DM O2, EAI O2.
- Rules: "Where you are" has three approved variants; the content picks one (BRD-08): A (an instruction heading, "Lesson N" +
  title stations, then a deliverable screen), B (a status sentence, numbered stations, then a bring screen), C (a status
  sentence, six stations, then a prep field). The heading says what the learner does today ("Today you choose which searches to pay for"),
  never which lesson or format this is ("Lesson 2 of Module 6 is a self-study lesson"; Noy, 27 Dec 2026). DM M5 L3 still has the old wording: do not copy it. Choose by how much it matters to see where we stand, and whether the lesson
  continues something from another lesson or a process across lessons.
- Kit 0.3.46 (Noy, 30 Dec 2026): **no status word in the open line.** Never "Done", "Today", "Next" or "Later" at its start: the
  discs and the small "Today" chip show it, and a screen reader still hears it. Write `text` as a sentence of its own ("Your
  business page on Facebook."); an older text that starts with one of these words and ":", "." or "," loses it. A done lesson
  keeps its number, with a check on the disc's corner.
- Kit 0.3.46: **the axis is as long as its stations.** Two to four stations stand as far apart as five do, in the middle; the card
  under them has the same width in every lesson. A station of the module before or after only when it matters to today's
  lesson, never to fill the line.
- Kit 0.3.1 (KIT-FIX-PLAN A5): the stations, their width, the done and to-come lines and the caret are computed from the
  number of stations and today's (`intro.js` mapGeometry): up to 215 px apart; more stations share the card's 1075 px.
  No lesson CSS for six stations. `station.format`: "Self-study" on the self-study lessons only (BRD-07), a small tag under the
  title. Other stations get none: never "With the trainer".
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=O2&review=1`

#### goals
- For: the lesson's deliverable in a figure card and numbered goal tiles (ARIA tabs); the open goal's full
  wording in a card under the tiles.
- Crack: what the learner makes today, with its goals (a frame screen) > goals.
- Profiles: eai, dm.
- Fields: `deliverable`* `{ text*, label, icon }` (text: its first sentence bold), `goals`* `[{ id, label, text }]`,
  `eyebrow`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: neither pilot uses it now (EAI O3 moved to `deliverable`). No live example.
- Rules: A kit frame type, kept as a frame screen (LIBRARY-DECISIONS).

#### opener
- For: a chapter's first screen (W). **The standard (DECISIONS.md, B's look, every profile from kit 0.2.0):** a dark
  card at the side with a big number (`number`) or an icon square (`squareIcon`) beside the title, the lead line,
  the chapter's icons in a quiet row (`points` with `icon` only), on the chapter photo (`ground: full`), the photo
  sharp on the other side: `photo.place` (`left-middle` and so on) says where the photo is calm, so the card goes
  there. Builds up once. The card is about 700px wide (kit 0.2.1), so **the photo's subject must sit on the side away
  from the card** (the right ~45% with `left-middle`): check the original photo, not only the cropped screen.
- Crack: a chapter starts (a frame screen) > opener.
- Profiles: eai, dm.
- Fields: `lead`, `points` `[{ icon, title, text }]` (icons only when no point has a title: the standard),
  `end`, `number`, `squareIcon`, `label` (small line above the title, with number or squareIcon). Still
  working, not the standard: titled stops (`points[].title`, a centred card), `statement: true` (a statement
  opener: no stops, the lead large), the EAI option `opener-left` (DEPRECATED: use `photo.place`).
- Kind: Presentation (set `presentation: true`). Words: 45. Ground: `full`.
- Used: DM W3 (number), W5 (squareIcon); EAI W1 (statement), W2 (stops), W4 (`opener-left`, to move).
- Rules: The standard (BRD-05).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=W3&review=1`

#### deliverable
- For: the deliverable as two big cards on the dark blur (v2 O3), with a foot line.
- Crack: the deliverable in two parts (a frame screen) > deliverable.
- Profiles: eai, dm.
- Fields: `parts`* `[{ id, icon, title, text }]`, `label` (the pill), `text` (line under the h1), `foot` `{ icon, text }`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: EAI O3, K3.
- Rules: A kit frame type, kept as a frame screen (LIBRARY-DECISIONS).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=O3&review=1`

#### concept
- For: a key idea (K1): the "Key idea" pill, h1, one line; two figure cards with drawn line art and an arrow
  between them; the evidence at the foot.
- Crack: a framework of parts > concept.
- Profiles: eai, dm.
- Fields: `figures`* `[{ kind, label, caption, alt }]` (`kind`: `mess` or `lean`, the drawing), `evidence`*
  `{ text*, source, items }` (`items: [{ source, text }]` shows two source cards), `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: EAI K1.
- Rules: Three approved variants, chosen by the crack (BRD-09): see closing.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=K1&review=1`

#### keyParts
- For: a key idea in three numbered parts on a line (K2); a toggle adds each part's case line.
- Crack: a framework of parts > keyParts.
- Profiles: eai, dm.
- Fields: `parts`* `[{ id, title, text, case }]`, `caseToggle`* (the toggle's label), `caseLabel`, `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45 (also counted with the case lines on).
- Used: EAI K2.
- Rules: Three approved variants, chosen by the crack (BRD-09): see closing. Kit 0.3.1: the toggle's label says what a press does
  (`caseToggle` while the cases are hidden, `caseToggleOpen`, default `ui.keyParts.hide`, while they show; aria-expanded).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=K2&review=1`

#### keyColumns
- For: a key idea as two columns, "good fit" and "poor fit" (K4), each a list of kinds with a check or cross.
- Crack: a framework of parts (good fit against poor fit) > keyColumns.
- Profiles: eai, dm.
- Fields: `columns`* `[{ id, kind, title, items*: [{ term, text, icon }] }]` (`kind`: `lean` = good, `mess` =
  poor; an item with `icon` gets an icon disc), `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45. EAI profile option: `rise-rows`.
- Used: EAI K4.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=K4&review=1`

#### twoCols
- For: a slide's two columns and one key line (DM K5).
- Crack: a framework of parts (two columns and a key line) > twoCols.
- Profiles: dm.
- Fields: `cols`* `[{ id, icon, title, text }]`, `keyLine`*.
- Kind: Presentation (set `presentation: true`). Words: 35, or 45 with `presentation: true`.
- Used: DM K5.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=K5&review=1`

#### stages
- For: a slide's stages shown one by one with a "more" button, beside the slide's box or the four-node
  board (DM S35, a summary).
- Crack: a framework of parts shown one by one > stages.
- Profiles: dm.
- Fields: `stages`* (list of strings), `more`* (a key of `ui.buttons`), `box` `{ label, keyLine, lines }` or
  `board` `{ nodes, tick }` (one of the two is required), `flow: "row"` (a row of steps; the box comes after
  the last one; at most four stages: six wrap to two rows and push the box off the stage, use the list, kit 0.3.12, DM M4 L1 A3), `eyebrow`.
- Kind: Presentation in use (S35 has `presentation: true`; the template never unlocks Next). Words: 35, or 45
  with `presentation: true`. DM profile option: `compact`. `variant: "summary"` on S35 is not read by the code.
- Used: DM S35.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S35&review=1`

#### closing
- For: a component closes (DM K2, K3, K6): its questions or its key line beside the four-node board, whose
  node gets its check; or the deck's closing quote alone.
- Crack: a component's summary > closing.
- Profiles: dm.
- Variants: `questions` (the default: numbered questions, the board, a note line), `keyline` (one large key
  line, the board), `quote` (the key line alone, no board).
- Fields: `questions`* (questions), `keyLine`* (keyline, quote), `board`* (questions, keyline) `{ nodes: [{ id, n,
  title, status }], tick }` (`status`: `done`, `now`, `next`; `tick`: the node that gets its check now), `line`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: DM K2 (questions), K3 (keyline), K6 (quote).
- Rules: Key idea and summary screens have three approved variants, chosen by the crack (BRD-09): A (a "Key idea" pill on key-idea
  screens), B (chapter closings with a key line, and a lesson summary revealed sentence by sentence), C (topic labels, a
  bridge to the next lesson). A screen with a sub-heading uses B's closing layout: a small h1 line over a big key line (CPY-20).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=K3&review=1`

### Choice and decision

#### decision
- For: the kit's main choice type. Graded variants: select, then Check; one try, then the right answer
  and why. Neutral variants (selfcheck, risk, close): a click answers. Variants:
  - `single`: one right answer. Three layouts: a character's quote on Stage (`stage.top.kind: "character"`),
    a case card on the photo (`scene: "stage"`), or a Focus panel. `onePanel: true` puts the case and the
    question in one panel.
  - `multi`: pick N of four (2 x 2), Check locked until N are picked.
  - `pair`: one situation at a time in a raised card, two answers; "Next situation".
  - `rounds`: the rules as three icon cards (the answers); one map line per round; "Next round".
  - `fill`: a workbook page with a blank; the chosen line drops into it.
  - `metric`: four metrics; three slots (baseline, target, date) light up for the chosen one.
  - `selfcheck`: neutral; questions as a checklist with Yes / Not yet; a fix line if any is Not yet.
  - `risk`: neutral; read the options (name and line), pick any one.
  - `cases`: one case at a time, the same option cards; "Next case"; one matching interaction.
  - `fields`: workbook rows, a card chosen in each from a select; Check after all rows.
  - `close`: two steps: a neutral takeaway pick, then homework link, "Download my lesson record", "Finish lesson".
  - Kit 0.3.1, the one standard panel with a part beside it (KIT-FIX-PLAN A4): `figure`, `table`, `scene`. Each keeps the
    standard panel (the context tag, the heading, the answers stacked, Check in the band row, the feedback card attached
    under the answers), centred in the frame's region. `neutral: true` (or a neutral tracking entry): a guess, any pick,
    changeable, no Check (warmup's flow).
    - `figure`: a picture of the fact beside the panel: `figure` `{ kind: "image" | "bars" | "people", kicker, title,
      caption, alt, src, position, bars: [{ label, value, tone: "teal" | "navy" | "muted", mark }], unit, total, lit, keep,
      cols, legend: [lit, rest], after: { title, mark, caption } }` (`after`: what the figure says once answered; `mark`
      underlines part of the title). Kit 0.3.2 (Noy, 8 Dec 2026, EAI M2 L5 O3's approved look): the figure and the panel
      share the region side by side, the same height, top and bottom aligned, half each (the figure big); the question at
      question size (26 px); the answers stacked, one a row, never two by two; the feedback card in the panel under them.
      Five answers: the figure takes 44 % and the question 23 px; more than five: no figure.
    - `table`: the table's rows are the answers: `table` `{ head: [column names] }` and each option's `cells` (`label`
      names the row for the review and the LMS). The column names line up over the cells in every state.
    - `scene`: a photo and one speech line beside the panel: `speaker` `{ photo: { src, position, alt }, name, role, line }`.
    - Their default ground is darkblur (the chapter photo, blurred and dark). Sample screens: the kit's sheets of 7 Dec 2026.
- Crack: judge a case or a situation (single, stage, character, pair, rounds, cases); a picture, a table or a person to read first (figure, table, scene) > decision.
- Profiles: eai, dm.
- Fields, shared: `options` `[{ id, label, correct, feedback, sub, icon, term }]`, `hint`, `stage.top`
  `{ text, eyebrow, highlight }` (the context line; `highlight` is set in bold).
  - single: `stage`*, `options`*, `onePanel`, `scene`, `band` (an explain band), `visual` `{ from, to, away, alt }`,
    `proof` `{ eyebrow, figure, text }` (a big-number card shown once solved). Character layout: `stage.top`
    `{ kind: "character", character, bubbles, label, context }` and `content.characters[character]`.
  - multi: `select`* (how many), `options`*, `stage`* (`top.text`, `bottom.action`: a `ui.buttons` key for
    Check), `feedbackCorrect`, `cases` `[{ image, label }]` (thumbnails above the cards).
  - pair: `situations`* `[{ id, text, hint, image, doneLabel, trackingId, options: [{ id, label, sub, preview,
    correct, feedback }] }]` (`preview`: `table` or `lanes` mini drawing).
  - rounds: `options`* `[{ id, label, icon, sub }]`, `rules`* `{ items }` (short names on the cards), `rounds`*
    `[{ id, badge, line, correct, feedback: { <optionId>: text }, trackingId }]`.
  - fill: `situation`* `{ text, icon }`, `fieldRows`* `[{ label, value, prefilled }]`, `options`*.
  - metric: `field`* `{ label }`, `slots`* `[{ id, label }]` (ids `baseline`, `target`, `date` get icons),
    `options`* with `checks: { <slotId>: true }`, `slotsTitle`, `slotsAfterChoice`, `context`, `band`.
  - selfcheck: `rows`* `[{ id, text, icon, feedback: { yes, notYet }, trackingId }]`, `choices`* (`["yes",
    "notYet"]`, `ui.buttons` keys), `link`* (a `ui.buttons` key; opens `@links.workbook`), `fixLine`, `stage.top.text`.
  - risk: `options`*, `strip` (the note line), `link`, `todayChip` (on options with `today: true`), `stage.top.text`.
  - cases: `cards`* `[{ id or n, text, column, feedback: { correct, wrong } }]`, `options`* (the column ids). A choice
    per case: one try per case (it picks, it places nothing).
  - fields: `cards`* `[{ id or n, text, column, feedback: { correct } }]`, `columns`* `[{ id, label, sub, n }]`
    (the rows), `header` (a chip), `bank: false` (no lettered list; each row one question), `join` (words between
    item and select), `choose` (the select's empty label). A placement type (kit 0.2.0): always two checks (kit
    0.2.3: the first empties the wrong rows, no red mark, and locks the right ones, nothing says which card belongs
    where, `ui.feedback.wrongCleared`; the second sets the right cards; Check docks at the bottom, centred), scored or not; only the deciding Check is sent. `attempts` is no longer read. The lettered list
    (A to D) is the one place letters stay: they tie the cards to the selects.
  - close: `options`*, `step2`* `{ bridge: { icon, text }, homework: { text, href }, instruction, feedback:
    { download, finishConfirm }, confirmFinish }`, `record` (which screens feed the lesson record).
- Tracking and encoding:
  - Graded `choice`, letter of the option in on-screen order (`"b"`): single, fill, metric, pair (one per
    situation), rounds (one per round). multi: letters joined (`"a,c"`), with `multiple: true`.
  - Graded `matching`, `"card.column"` pairs: cases and fields (`"1.map,2.metric"`).
  - Neutral `choice`: selfcheck (one per row), risk, close.
- Words: 35 (options not counted). Style `case-heading` fits a screen with a case line over the question.
- Used: DM S11B (single, scored), S32B (fields, scored); EAI S01, S20B (risk), S06 (pair), S08 (rounds),
  S10 (fill), S11 (metric), S14 (multi), S15, S18 (single), S17 (cases), S18A (fields), S20 (selfcheck), S22 (close).
- Rules: One try (INT-01); every wrong option has its own feedback. `cases` stays a one-try choice between cases: the merge
  into sortDeck applies only when many items are sorted (LIBRARY-DECISIONS). Kit 0.3.3: `cases` sits in the frame's body
  region; with five answers its heading must stay on one line (up to about 30 characters). `fields` is a placement type: two Checks
  (INT-02, INT-03); show what changed (INT-04) is not built for it yet.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S11B&review=1`,
  `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S14&review=1`

#### warmup
- For: a warm-up guess (W1), in the decision's one centred panel (kit 0.3.1); any pick is fine
  and can change. Next after a pick.
- Crack: a personal view or a guess, not scored > warmup.
- Profiles: eai, dm.
- Fields: `panel`* `{ title, chip }`, `options`* `[{ id, label }]`, `feedback`* `{ verdict, text }`, `tracking`* (one
  entry), `hint`.
- Kind: Neutral `choice` (letter); a changed pick goes out as a retry. Words: 35.
- Used: EAI M2 L5 O3 (with a figure; it was the lesson's own guessFigure until 0.3.1).
- Rules: Kit 0.3.1 (LAY-30; pilot R10, R12): the decision's look, one centred light panel (the tag as its context line, "Not
  scored" in the head's right slot, the guesses stacked, the feedback card under them), or with `figure` the decision figure
  variant beside it (kit 0.3.2: the same height, aligned, half each, the question 26 px, the guesses stacked, as decision `figure`). Never two cards pinned to the top. Its ui strings
  `ui.warmup.prompt` and `ui.warmup.guess` are in `ui-defaults.json` (pilot G16; `check` 20 fails on a missing ui key, TST-15).
- Fields (0.3.1): `panel` `{ title, chip, text, foot }`, `figure` (as decision `figure`), the rest as before. Default ground: darkblur.

#### quiz
- For: a few rounds, each its own question and options; pick, Check, one try (DM S15B).
- Crack: several short questions in a row > quiz.
- Profiles: dm.
- Fields: `situations`* `[{ id, text, trackingId, options: [{ id, label, correct, feedback }] }]`, `hint`.
- Kind: Graded `choice`, one per situation (letter). Scored-capable. Set `variant: "pair"`: the template
  ignores it, but `tools/check.mjs` reads each situation's own options only for variant `pair`.
- Look (kit 0.2.0): radio discs, no letters; the feedback card inside the panel under the answers, "Next round" as its
  action. The same for client ("Next question"), caseFile and dataTable.
- Words: 35 (options not counted).
- Used: DM S15B (three scored rounds).
- Rules: One try (INT-01); every wrong option has its own feedback. Situations: `pair`, `pairPlus` and quiz count as one type
  (LIBRARY-DECISIONS).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S15B&review=1`

#### client
- For: a client asks, the learner picks a reply, as a chat. A wrong reply gets the client's pushback and the
  right reply in the strip (DM S17C).
- Crack: a client conversation > client.
- Profiles: dm.
- Fields: `situations`* `[{ id, text, why, trackingId, options }]` (`why`: the client's pushback), `lead`, `hint`.
- Kind: Graded `choice`, one per situation. Scored-capable. Set `variant: "pair"` (as quiz).
- Words: 35 (options not counted).
- Used: DM S17C.
- Rules: One try (INT-01); every wrong option has its own feedback.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S17C&review=1`

#### caseFile
- For: the case as a file on the left, the question and answers on the right; after Check the answer slide
  takes the answers' place (the case folds to its title, a button shows it again).
- Crack: judge a case or a situation > caseFile.
- Profiles: dm.
- Fields: `title`*, `facts`* (list), `options`*, `answer`* `{ title, bullets, keyLine, compare: { label, items },
  small }`, `eyebrow`, `factTags` `[{ icon, label }]` (one per fact: each fact as a scannable row), `second`
  (a line under the h1), `hint`, `tracking`* (one entry).
- Kind: Graded `choice` (letter). Scored-capable. Words: 35 (options not counted).
- Used: DM S20, S22, S24.
- Rules: One try (INT-01); every wrong option has its own feedback.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S20&review=1`

#### dataTable
- For: a slide's report table; rounds of questions answered by clicking a row (DM S30). A cell `·` is a
  "no cost" dot that shows `dotNote`.
- Crack: read a report or a number table > dataTable.
- Profiles: dm.
- Fields: `head`*, `rows`* (list of rows; first cell = the row's name), `total`*, `situations`* `[{ id, text,
  column, trackingId, options }]` (option k = row k; `column` highlights a column), `keyLine` (shown after the
  last round), `dotNote`, `eyebrow`, `hint`.
- Kind: Graded `choice`, one per situation (row letter). Scored-capable. Set `variant: "pair"` (as quiz).
- Feedback: the card sits in the side panel under the round's question; its "Next round" button has its own row
  under the text (kit 0.2.5: before, they shared a row and the text ran one word a line).
- Words: 35.
- Used: DM S30.
- Rules: One try (INT-01); every wrong option has its own feedback.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S30&review=1`

#### poll
- For: one question with no right answer. Variants: `plain` (default, in a panel), `list` (beside the
  slide's lines), `reflect` (in a panel, as plain; the lesson's last question). `duel: true` = "this or that": two large cards.
- Crack: a personal view, no right answer > poll.
- Profiles: dm.
- Fields: `options`* `[{ id, label, icon, feedback }]`, `eyebrow`, `quote`, `list`, `feedback` `{ any }`,
  `keyLine`, `after` `{ title, text, coach }` (shown after the pick), `finishes: true` (the pick finishes the
  lesson, as DM S38), `duel`, `hint`.
- Kind: Not tracked (the pick stays in the screen's flags; nothing goes to the LMS). Words: 35.
- Used: DM S26B (plain), S33 (list, duel), S38 (reflect, finishes).
- Rules: The screen says there is no right answer, or that it asks for a personal view (CRK-10). Includes the "duel" form.
  Kit 0.3.1 (INT-19): the feedback card is attached under the answers, in the panel.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S33&review=1`

### Sort and match

#### sortDeck
- For: sort cards into piles (Rise-style): one card at a time on a deck, piles below. Drag, click, or keys.
  Kit 0.2.0, two checks (the default, scored or not): nothing is judged while the cards go down; a placed card can
  be picked up and moved again; Check (kit 0.2.3: at the bottom, centred between Previous and Next, as on every
  two-Check screen) is locked until every card is placed ("Place every card to continue"). The first Check (kit
  0.2.3): the right ones stay with their tag, the wrong cards go back to the deck ("1 of 2"; nothing says where they
  belong). Kit 0.3.36: the card on top shows its `hint` ("Not quite. Try again." and what to look at), changing with the card;
  a card with none keeps `ui.feedback.wrongBack`. Check locks until they are placed again. The second Check moves every card to its
  right pile (dashed, its why on click) and the feedback card says why. Kit 0.3.4 (as 0.2.10): the deck right under the
  head, then the feedback card's place (kept for the tallest feedback card the screen can show, so the piles stay still
  when a Check fills it), then the piles (176 px high), 14 px apart, top-anchored; once the deck is empty the feedback
  card's place and the piles move up under the head (the piles 104 px under it). When they are taller than the region the
  feedback card's place shrinks to its card, then the piles go dense, then tight (no tags), then the deck gives back the
  room it keeps for its tallest card. Keyboard: after the first Check focus is on the deck's card; keys 1 to n and Enter place it.
- Crack: sort items into categories > sortDeck.
- Profiles: eai, dm.
- Fields: `columns`* `[{ id, label, sub, icon, kind, width }]` (`kind`: `good` or `poor` tints), `cards`*
  `[{ id or n, text, column, tag, hint, feedback: { correct, wrong, <columnId> } }]` (`tag`: why, shown on a card judged
  right; `hint`: shown before the last try, so it never names the pile: at most 20 words, what to look at; `feedback` waits for the last
  Check), `band` (the head's action line under the h1), `context` (kit 0.3.0: the tag above the h1), `mode: "instant"` (0.1.0's per-drop judging, a card wrong twice
  moved to its pile; `check` warns), `hint`, `ghost`, `tracking`* (one entry). `feedbackBottom` is no longer read.
- Kind: Graded `matching`: the FINAL piles at the deciding Check, `"1.value,2.insight"`, sent once (mode instant:
  each card's first pile, and one retry with the final piles). Scored-capable. Words: 35 (cards not counted). EAI profile option: `tree-glow`.
- Used: DM S07 (scored); EAI S03, S04, S09, S16.
- Rules: A placement type: two Checks (INT-02, INT-03); show what changed (INT-04) is not built for it yet. Rise-style: the deck
  centred, the piles lower with space between (Noy, 8 Nov 2026). It also takes the merged "cases / fields" (a card into a
  row) when many items are sorted. Kit 0.3.3: the deck's counter ("1 of 6") sits on a small white chip, so it reads on any
  photo ground (LAY-26).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S07&review=1`

#### bpmn
- For: a process drawn as a BPMN diagram from `content.diagrams`. Variants:
  - `key`: the diagram with numbered markers and their key (a key idea).
  - `label`: drag labels onto "Drop here" targets on the diagram. Kit 0.2.0: two checks, as sortDeck (a placed
    label goes back to the tray on a click; one dropped on a taken place sends that one back); `mode: "instant"`
    keeps 0.1.0's per-drop judging. `attempts` is no longer read. Kit 0.2.3: the first Check sends the wrong labels
    back to the tray (focus on the first one); Check docks at the bottom, centred. Keyboard (kit 0.2.2): a placed
    label is a button on the diagram (Enter takes it back to the tray, where 1 to n and Enter place it).
- Crack: mark what is wrong on a process (`label`); a process as a framework of parts (`key`) > bpmn.
- Profiles: eai, dm.
- Fields: `diagram`* (a key of `content.diagrams`: `{ lanes, nodes, edges, alt }`).
  - key: `key`* `[{ n, marker: [x, y], text }]` (text "Name: line"), `label`, `text`.
  - label: `targets`* `[{ id, rect: [x, y, w, h], chip: [x, y], name }]`, `labels`* `[{ id, code, text, target,
    feedback: { correct, wrong } }]` (`code`: one character), `dropLabel`*, `diagramAlt`, `hint`, `ghost`, `tracking`*.
- Kind: key = Presentation (set `presentation: true`), 45 words. label = Graded `matching`, `"s.a,g.b"`
  (label code . target; the final places), 35 words (labels not counted).
- Used: EAI S05a (key), S05b (label).
- Rules: `label` is a placement type: two Checks (INT-02, INT-03). Aim for the fishbone's clarity; the M1 L4 S05b example
  reads less clearly (LIBRARY-DECISIONS). Kit 0.3.3: the lane rows are the drawing's ground (`.w-bpmn-lanes`, one layer),
  so a marker or a placed label may sit across a lane's line; a `key` marker that lands on a step, a node's label or a
  branch label moves up just clear of it (below it if there is no room above), so `marker` only needs to be near its part.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S05b&review=1`

#### flags
- For: place flags on a figure card by clicking a field or step (dragging still works). Kit 0.2.0: two checks, as
  sortDeck (a click on a placed flag sends it back); `mode: "instant"` keeps 0.1.0's per-drop judging. Keyboard: every
  field or step is a button (Enter places the next flag, or takes a placed one back); a place's name says which flag
  is on it. Kit 0.2.3: the first Check sends the wrong flags back (their places free; focus on the first free place);
  Check docks at the bottom, centred. Variants:
  - `map`: a map of fields in two columns; flags go on the fields that show the risk (any order).
  - `line`: a process line of steps; a Start flag and an End flag, each its own step.
- Crack: mark what is wrong on a document, a card or a process > flags.
- Profiles: eai, dm.
- Fields: `flags`* `[{ id, code, text, target, feedback: { <step>, other } }]`, `feedbackCorrect`*, `hint`,
  `flagLabel` (name when a flag has no text), `dragHelp` (a key of `ui.drag`), `ghost`, `tracking`*.
  - map: `map`* `[{ n, title, text, correct, feedback }]`, `context`, `wrongBack` (kit 0.3.36: the line after a first wrong Check, for
     cards that are clicked: "The wrong ones were cleared. Choose again, then Check.").
  - line: `line`* `[{ n, text, icon }]`, `instructionEnd` (the h1 once Start is placed), `pair` `[{ label, text,
    tone }]` (two cards; kit 0.3.0: at the top of the body region, under the head), `lead` (the head's action line).
  - Kit 0.3.0, the stage frame: `context` is the tag above the h1; the count and "Show me how" sit in the head's right slot.
- Kind: Graded. map = `choice`, the fields' numbers in order (`"4,7"`, needs `multiple: true`); line =
  `matching`, `"s.1,e.5"` (flag code . step); the final places, sent once. Words: 35 (targets and flags not counted). EAI option: `rise-line`.
- Used: EAI S12 (map), S13 (line).
- Rules: A placement type: two Checks (INT-02, INT-03); show what changed (INT-04) is not built for it yet. Kit 0.3.1: no flag
  counter; the locked Check says "Place every flag first" (`ui.flags.placeAll`).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S13&review=1`

### Boards and explore

#### explorer
- For: variant `tiles` only: a grid of tiles that open in place; after all are opened, an optional question
  where the tiles are the answers (one try).
- Crack: a slide's table or columns that open (tiles) > explorer.
- Profiles: eai, dm.
- Fields: `tiles`* `[{ n, icon, title, back, photo, correct, feedback }]`, `question` (none: opening all tiles is the
  task), `questionChip`, `questionHint`, `hint`, `ghost`, `tracking` (one entry, only with a question), `context`
  (kit 0.3.0: the tag above the h1). `photo` (kit 0.3.4, optional): a path in the lesson's assets, or `{ src, position }`
  (`position`: the CSS object-position). A closed tile shows it as its upper part (92 px, edge to edge, cover, under the
  tile's rounded top), its title on the card under it; an open tile keeps it as a 40 px strip over its title and text (so
  does the question phase). No word sits on the photo (ACC-01; the done check is a solid disc); it is hidden from screen
  readers (the title says it). Both looks (flip, `plain-tiles`: the round icon steps out). One photo family per screen,
  none twice (`check` lists them); about 640 px wide is enough. Kit 0.3.4, a task on the ground: "Show me how" in the
  head's right slot, the tiles from the top of the body region, their feedback card under them.
- Kind: Graded `choice` with a question (the tile's number, `"8"`); Not tracked without. Words: 35.
- Feedback (kit 0.3.6, INT-01): a wrong pick shows that tile's own `feedback` (why it is not the answer), also after the
  last try under "Not quite. Here is the right answer." with the right tile marked; so every wrong tile needs a
  `feedback` that says why it is not it, and the right tile's says why it is.
- Used: EAI S07 (with photos from kit 0.3.4), EAI M2 L5 D1, EAI M3 L1 B3.
- Rules: explorer tiles, questionTiles and goalCards are merged into one tiles type; for new lessons it looks like flip cards
  (LIBRARY-DECISIONS; CRK-09). Kit 0.3.1: the flip look is the default (the option `plain-tiles` keeps the old one), no
  "3 of 8 opened" counter; an opened tile keeps its check and reopens on a click, a tap, Enter or Space (INT-18). Kit 0.3.3:
  a closed flip tile has a solid colour under its gradient (contrast checks read the tile), and an open tile's title keeps
  24 px clear of its check badge.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S07&review=1`

#### bring
- For: a two-column table, "what you bring" and "what it becomes"; each right cell opens on click. Next after all.
- Crack: a slide's table that opens (what you bring, what it becomes) > bring.
- Profiles: dm.
- Fields: `head`* (two column names), `rows`* `[{ id, bring, becomes, keyLine }]` (a row's `keyLine` replaces
  `becomes`), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM O3.
- Rules: Merged with revealTable into one "table that opens" (CRK-09); see revealTable.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=O3&review=1`

#### revealTable
- For: a slide's three-column table; the middle cell of a row opens on click. Next after all rows.
- Crack: a slide's table or columns that open > revealTable.
- Profiles: dm.
- Fields: `head`* (three names), `rows`* `[{ id, channel, does, taught, icon }]`, `keyLine`, `small`, `eyebrow`,
  `hint`, `ghost`. A row may carry `media` (kit 0.2.5, optional): a small picture beside its words once it opens,
  `{ kind: "chart", points, label?, series?: [{ points, label?, tone?, dashed? }], marker?: { at, label } }` (drawn
  from the data) or `{ kind: "drawing" | "photo", src, position? }`; `aria-hidden`, drawn in once on open. Vary it:
  every few rows something else (a chart, a drawing, a photo), then text again; never a voice clip that only reads
  the row's line.
- Kind: Not tracked. Words: 35.
- Used: DM S15 (with media on six rows, kit 0.2.5).
- Rules: revealTable and bring are merged into one "table that opens": Noy likes the idea, not the look; the new look for
  new lessons was `openTable` (kit 0.3.7, CRK-09; retired 28 Dec 2026). Rows with media follow LAY-27. An opened row stays open (INT-18).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S15&review=1`

#### caseCard
- For: the learner's own case, built step by step through the lesson on one card (CRK-21): each step's screen opens the
  card where it was left, adds that step's fields, Save; the last step files it (kit 0.3.10; from EAI M2 L3's Opportunity
  Card, approved round 3, 25 Nov 2026, and EAI M3 L1's readiness card).
- Crack: the learner applies each chapter to their own case, and the case must feel like one growing thing > caseCard.
- Profiles: eai (dm: possible, not yet styled for its light grounds).
- Fields: `content.card` `{ title, back, painLabel, painFallback, steps: [{ id, label, rows }], rows: [{ id, label, store
  }], library: { label }, saveNote }` (shared by every card screen; the first step's first row is the case shown in the
  box). A screen: `cardStep`* (a step id), `intro` (the line over the card; default `card.back`), `instruction`* (the h1),
  `fill` `[{ row, kind: text | select, options, placeholder, maxLength, trackingId, library }]`, `save` (a `ui.buttons`
  key), `note`, `feedback` `{ saved, empty }`, `hint`, `finish` `{ stamp: { small, big }, folder, title, line, button,
  open, done, note }` (the last step; `button` only when the lesson registers its file maker: `registerCardFile(fn)` from
  its own module). Style `card-return`: a card already started comes in where it stays.
- Look: the head in the flow (the small line, the h1 with its turquoise rule), the card 32 px under it; the tab, the steps
  column (no block of its own, LAY-36), the paper. base.css `w-oc-`. `cardDoc()`, `folder()` exported for a lesson's own
  screen that shows the card (EAI M2 L3 tenCards).
- Kind: Not scored; each field is tracked as its own interaction (`trackingId`, result neutral). Words: the line, the
  fields' labels, the note (35).
- Used: EAI M3 L1 B2, D4 (moving to it); EAI M2 L3 E4, G2, H5, I2 (its own `card.js` until its next pass).

#### openTable
RETIRED for new lessons (Noy, 28 Dec 2026: "delete this kind of screen from the kit"); the code stays only for the finished lessons that use it. 

- For: "the table that opens", the new look (kit 0.3.7; DM M4 L1 O3, D4, F1; sketch t1 to t3 approved by Noy, 13 Dec
  2026). The merge of bring and revealTable (CRK-09) for NEW lessons; the built lessons keep theirs.
- Crack: a slide's table or columns that open (what you bring, what today adds, what it feeds; feed, decide, measure) >
  openTable; a worked example in rows > openTable `rows`.
- Profiles: dm, eai.
- Fields: `variant` (`columns` default, `rows`), `columns`* (or `rows`*) `[{ id, n, name, count, lines, open }]` (`lines`:
  strings or `{ lead, text }`, the lead bold; `count`: the closed card's line, default "{n} things"; `open: true`: open on
  arrival), `marks` `[{ id, column, title, lines: [a, b] }]` (a line may be `{ text, lead }`: the lead bold after it),
  `keyLine` (under the table once all are open), `instruction`*, `context`, `lead`, `hint`, `ghost`, `labels`, `ground`
  (any: light, or `deep` / plain / darkblur).
- Look: columns side by side with chevrons; closed: a solid pale card (never dashed, LAY-29), "+" disc, name, count; open:
  white, the number and name in a header, its lines; the newest open column has the teal top edge. A mark: the amber "!"
  on its column's header; its callout under the table from that column to the right edge, its pointer at the column.
  Rows: the same family, one row per item (closed: "+", name, count; open: the name left, the lines in a row right).
  2 to 4 columns, 2 to 9 rows. The columns fill the region and give room to the callout and key line, never below their
  own lines. Look: base.css `w-ot-`, tokens `--wl-ot-*`; strings `ui.openTable`.
- Kind: Not tracked; Next after every column (row) and every mark. Words: 35 (a table kept word for word from the slide
  states its own `words` allowance, as the DM lessons do).
- Used: DM M4 L1 O3, D4, F1 (being built).
- See it: the test copy screens T37A, T37B, T37R (kit 0.3.7 CHANGELOG); DM M4 L1 once built.

#### goalCards
- For: coloured cards in a row; a click opens the card's line under the row. Next after all.
- Crack: a slide's table or columns that open (goal cards) > goalCards.
- Profiles: dm.
- Fields: `goals`* `[{ id, n, title, tone, text, keyLine }]` (`tone`: the card's colour), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S11.
- Rules: Merged with explorer tiles and questionTiles into one tiles type (CRK-09). An opened card keeps its tick and reopens its
  line (INT-18).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S11&review=1`

#### dimensionMap
- For: a map of icon nodes on a line with a card under the selected one, and a detail view per node
  (question, values as chips, insight). Next after all are explored.
- Crack: a map of dimensions or areas > dimensionMap.
- Profiles: dm.
- Fields: `dimensions`* `[{ id, n, name, icon, question, values, insight }]`, `keyLine` (under the map),
  `showList` (the list of names in the detail view), `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM K1 until 6 Dec 2026 (K1 is now the bottle range: `revealGame` below).
- Rules: A visited dimension keeps its badge and reopens from the map (INT-18).
- See it: no screen uses it now; `index.html?screen=<ID>&review=1` once one does.

#### questionTiles
- For: question tiles, one open at a time; each answered with Yes / No, chips, or read only; a closing line after all.
- Crack: several short questions in a row > questionTiles.
- Profiles: dm.
- Fields: `tiles`* `[{ n, question, kind, icon, note, image, options: [{ id, label, only }], text }]` (`kind`:
  `yesno`, `chips` or `text`; `only`: a chip that clears the others), `closing`* `{ keyLine, ifMissing: { tile,
  option, text } }`, `eyebrow`, `hint`, `ghost`.
- Kit 0.3.24: `figure` `{ src, alt, caption }` (optional): the thing the tiles ask about, large at the left, the tiles in one
  column at the right; an open tile's own `image` takes its place. A chips tile's `text` is the answer to compare with, shown after the choice.
- Kind: Not tracked. Words: 35 (chips not counted).
- Used: DM S05.
- Rules: Merged with explorer tiles and goalCards into one tiles type (CRK-09). An answered tile keeps its check and summary and
  reopens on a click, a tap or the keys (INT-18).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S05&review=1`

#### questionCards
- For: question cards, each marked "I can answer" or "Gap"; the card then shows where the answer lives.
  One card in focus at a time.
- Crack: readiness or a self-check > questionCards.
- Profiles: dm.
- Fields: `cards`* `[{ n, question, where }]`, `closing`* `{ keyLine, ifGap }`, `band`, `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S06.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S06&review=1`

#### checklist
- For: a slide's list as toggles ("which have you seen?"), then Done and a closing line.
- Crack: readiness or a self-check > checklist.
- Profiles: dm.
- Fields: `challenges`* `[{ id, text, icon }]`, `closing`* `{ keyLine, line }`, `eyebrow`, `hint`.
- Kind: Not tracked. Words: 35.
- Used: DM S14.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S14&review=1`

#### builder
- For: a table filled column by column; one button names the next column ("Add the next column: Goal").
- Crack: a table built column by column (only when really needed: CRK-09) > builder.
- Profiles: dm.
- Fields: `columns`* `[{ id, label, chip }]` (the first column holds the row names), `rows`* (cells), `total`*
  `{ label, value }`, `cta`* (the button text, with `{name}`), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S17.
- Rules: Kept, only when really needed: Noy finds it very confusing (CRK-09).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S17&review=1`

#### funnelCalc
- For: a funnel counted backwards from the sales the learner sets with a stepper. Next after one change.
- Crack: numbers that follow from a goal > funnelCalc.
- Profiles: dm.
- Fields: `stages`* `[{ n, name, sub, rate }]` (the last stage's rate is the goal rate), `stepper`* `{ label, value,
  min, max }`, `lines`*, `keyLine`, `ratesLabel`, `eyebrow`, `hint`.
- Kind: Not tracked. Words: 35.
- Used: DM S28.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S28&review=1`

#### infographic
- For: research blocks left, plan elements right, connector lines between them; clicking an element lights
  its sources. Next after `min` elements.
- Crack: links from sources to a plan > infographic.
- Profiles: dm.
- Fields: `left`* `[{ id, title, sub, icon }]`, `right`* `[{ id, title, text, from }]` (`from`: left ids), `strip`*
  `{ label, items }`, `min`*, `keyLine`, `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S32.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S32&review=1`

#### revealGame
- For: a reveal game for a screen with a lot of text the learner meets for the first time (kit 0.2.11; Noy, 6 Dec
  2026: not more reading and not a quiz). One panel inside the lesson frame (between the bar and Previous / Next), its
  task line and progress ("3 of 8", a dot per item) inside it. Play opens the next piece: the mechanic's open moment
  (bottles: drag the ball, aim along the dotted arc, let go; the bottle shatters), then the piece's card, a dialog over
  the game (Escape closes it) with its name, one media piece (a different kind on every card) and its parts. After the
  last piece the card offers the summary table of all of them; the practice is on the next screen. A miss says so and
  costs nothing. Every item has a key button (a focus ring on it; Enter plays the open moment, or opens the card again
  once open). The canvas is drawn at the device's pixel ratio (sharp on every screen). The opened ids are kept in the
  screen's flags (resume keeps them); Next when every piece is open. With `prefers-reduced-motion`: no wobble, no
  flight, the card at once.
- Profiles: eai, dm.
- Fields: `items`* `[{ id*, name*, n, icon, text, media, ...part keys }]` (2 to 12; `n` is shown before the name,
  "01 · Traffic volume"; `icon` the card's badge), `parts` `[{ key*, label, icon, as: "chips", tone: "key" }]` (the
  card's tiles in order, each showing `item[key]`; `as: "chips"` shows a list as chips; `tone: "key"` is the lit tile;
  without `parts` the card shows the item's `text`), `summary` `{ title, icon, cols: [{ key, label }] }` (the table's
  columns, `name` or a part key, lists joined with commas; without it: name and the last part), `keyLine` (under the
  table), `mechanic` (`"bottles"`, the default; `"memory"`, kit 0.3.7, below), `backdrop` `{ src, alt }` (the game's
  picture, drawn to the panel's height), `rail` `{ y, from, to }` or `slots` `[{ x, y }]` (where the items stand, in
  the mechanic's canvas units, 1232 x 552 for bottles: on the backdrop's plank; without them the mechanic spaces them
  itself), `labels` (this screen's strings over `ui.revealGame`, e.g. `back`, `seeAll`, `open`, `miss`), `hint`,
  `instruction`* (the task line in the panel), `ground` (default `darkblur`).
- Media (`item.media`, `src/media.js`, any type may reuse it): `{ kind, alt, label, ... }`, kind `bars` (`title`,
  `bars: [[label, 0..100]]`), `searches` (`title`, `rows: [[term, figure, width]]`), `picture` (`you`, `them`), `map`
  (`title`), `feed`, `calendar` (`title`, `them`, `you`), `animation` (`words` (4), `end`; a small replay arrow),
  `narration` (`src`, `length`, `note`; Listen, Pause, Resume, Listen again; stopped when the card closes). The charts
  say "(example)". `label` names the kind for the record and is not shown (Noy, 6 Dec 2026: a "Chart" pill looked like
  a button); the card carries it as `data-kind`.
- Mapping from DM M2 L2's own `bottleRange`: `dimensions` > `items` (same fields), `question` / `values` / `insight`
  stay on the items and become `parts` (`values` with `as: "chips"`, `insight` with `tone: "key"`, the labels from
  `ui.dm`), `range.bg` > `backdrop.src`, the fixed plank (x 248 to 990, y 333) > `rail`, `rangeUi` > `labels`
  (`throwAt` > `open`; `table` and `cols` > `summary`), `locked: "bottleRange"` > the template's own key
  (`ui.footer.locked.revealGame`), the classes `br-*` > `w-rg-*` (`w-md-*` for the media), `data-dim` > `data-item`,
  the actions `rangeBack` / `rangeDone` > `revealBack` / `revealDone`, the lesson's `--br-*` tokens > `--wl-rg-*` and
  `--wl-md-*`.
- Next (kit 0.3.8): after every item is open AND the summary was seen once (the last card leads to it; the summary
  button pulses until used; the line beside Next names it). INT-17.
- **Mechanic `memory`** (kit 0.3.7; DM M4 L1 B0, sketch approved 13 Dec 2026): memory pairs. For a few pairs of terms
  that are confused with each other (2 to 6 pairs). Each item: `faces` `[word, word]`* (the two cards), `n`, `name`, `test`
  (the question that tells them apart), `pair` `[{ kicker, word, output, example }, x2]` (the dialog's two columns),
  `media` (one piece, any kind, `image` for a real picture), `mistake` (the beginner's mistake strip), `words` and `line`
  (the summary column). Screen: `instruction`*, `context`, `lead`, `summary` `{ heading, title, top, head, text }` (item
  keys; defaults test, words, line), `keyLine`, `labels` over `ui.revealGame.memory`. Words: the board counts the faces;
  each dialog counts as a presentation view (45): keep the two examples to one line each. The ground is the chapter
  photo dark and blurred (default). Look: base.css `w-mp-`, tokens `--wl-mp-*`.
- A DOM mechanic: a module exporting `{ dom: true, mount(ctx, { ui, list, parts }) }` owns the whole screen (frame, cards,
  dialog, summary, flags 'v' for the found ids, completion).
- A new mechanic (claw, balloons, capsules, scratch cards): one module in `src/reveal/<name>.js` exporting `{ size,
  slots(n), keyBox(item), create(api) }` (`src/reveal/bottles.js` documents each), added to `MECHANICS` in
  `src/templates/revealGame.js` (or `registerMechanic` from a lesson's own template module). It draws the canvas and
  plays the open moment, then calls `api.reveal(item, delay)`; the items, progress, cards, media, summary, keyboard,
  flags and completion are shared.
- Look: `src/base.css`, the `w-rg-` block (the panel, the task and progress, the keys, the card, the table) and the
  `w-md-` block (the media); tokens `--wl-rg-*` (card and bottles) and `--wl-md-*` (media) in `src/tokens.css`, so a
  profile can give DM and EAI their own colours. Strings: `ui.revealGame` (+ `ui.revealGame.bottles`), `ui.media`,
  `footer.locked.revealGame` / `footer.need.revealGame`, `footer.needLeft` / `needLeft1` in `src/ui-defaults.json`.
- When to choose it: the slide is a list of new terms or dimensions, each with its own text (a question, values,
  what it means), too much to read at once and new to the learner. The game turns the reading into a sequence of small
  openings, each with something to look at; the full table comes at the end as the summary. Not for content the
  learner already knows (a quiz or a sort checks that), not for a process (`video`), not for points to argue
  (`podcastStage`). Follow it with the practice on the next screen.
- Crack: a lot of new text met for the first time > revealGame (then the practice on the next screen).
- Kind: Not tracked (presentation for the word budget: 45; one view per card, the summary table repeats the cards'
  words and is not counted again). `npm run check` (12d) fails on an unknown media kind, a missing narration or
  backdrop file, duplicate ids, fewer than 2 or more than 12 items, an item with none of the parts.
- Used: DM M2 L2 K1 (the bottle range; proved on a test copy at kit 0.2.11, the live lesson still runs its own
  `bottleRange` until it moves).
- Rules: Mechanics Noy liked, for the next ones: a claw machine, darts at balloons, a capsule machine, scratch cards, pinball,
  fishing, memory pairs (Noy, 6 Dec 2026). The rule is CRK-13. Kit 0.3.1 (INT-18): an opened item stays on the range as
  done and reopens its card on a click or tap on it, its shards or its name tag (the mechanic's `openBox`), or its key.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=K1&review=1` (the lesson's own version until it
  syncs to 0.2.11).

### Media

#### video
- For: a film on the chapter photo, blurred and dark (kit 0.2.0: the default ground with no `ground`; `photo: false`
  = the dark ground alone), the player bar under it (play, time, track with stop markers, speed,
  CC, volume, transcript, full screen). At a stop the film pauses and a question panel opens; Resume after
  the answer. Next after the film ends and every stop is answered.
- Crack: a process, or an idea with many layers and a lot to read > video.
- Profiles: eai, dm.
- Fields: `media`* `{ src*, duration*, captions*: [{ src }], poster, captionPlaces: [{ from, to, place }] }` (WebVTT
  captions; `place`: top, top-left, top-right, bottom-left), `title` (meta line and aria label), `showTitle:
  false`, `guidingQuestion` and `guidingLabel` (the "Watch for" line: still read, not the standard), `stops`
  `[{ id, t, question, options, tracking }]`, `ghost`.
- Vimeo (kit 0.3.2, Noy's decision): `media.src` may be a Vimeo progressive link
  (`https://player.vimeo.com/progressive_redirect/playback/...`); the kit's own player plays it unchanged (the CSP's
  media-src allows player.vimeo.com and *.vimeocdn.com). The captions (VTT) and `poster` stay local files, and `check`
  requires them. Also for `podcastStage`.
- Heading (Noy, 2 Dec 2026): every film's h1 is "**Watch:** <short topic>": a few words of what the film is about, not a
  question; the kit sets the lead before the colon in bold and the topic regular (any "Word: rest" heading gets that
  form). A film without stops is normal.
- Fixed place and size (kit 0.2.8): the heading keeps one place high under the bar and one type size in every state;
  the frame keeps one size (about 699 x 393 at y 204 on the 1280 stage) whether it is closed, the transcript is open or
  a stop is open; it only slides left when a panel opens. A topic longer than the frame wraps inside the heading
  block and never moves the frame.
- Kind: the film is not tracked; each stop is Graded `choice` (letter), scored-capable. Words: 45 (a stop's
  question counted with its options).
- Used: DM VK1, S16 (no stops), V1, V2 (two scored stops each); EAI V1, V2 (graded, not scored).
- Rules: The heading is CPY-27 ("Watch: <short topic>"); its fixed place and size MED-14; its ground MED-15. `guidingQuestion`
  and `guidingLabel` (the old "Watch for" line) are not the standard. A demo film with `silent: true` gets `defaultSpeed:
  0.75` (MED-16). The speed control is a gear-icon menu (MED-30).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=V1&review=1`

#### podcast
- For: an audio player with its cover photo; the script, line by line, the line being spoken marked, opens from a
  Transcript button beside the speed button (kit 0.2.8, Noy, 2 Dec 2026, as in the video player): it opens beside
  the player and closes again; closed, the player stands alone in the middle. The slide's observations are the
  numbered lines. No seeking ahead until heard once. Next when the audio ends. A hint says "Press Transcript to read
  along", not "the transcript is beside the player".
- Crack: a slide of discussion points, as the light form (a player and its script) > podcast.
- Profiles: dm.
- Fields: `media`* `{ src, cues, duration }` (`cues`: a JSON file `{ items: [{ t, end }] }`, one per script line),
  `podcast`* `{ script: [{ voice, text }] }` (`voice`: `A` or `B`), `observations`*, `eyebrow` (a pill), `cover`
  `{ src, position, alt }` (kit 0.2.0: the talk's photo over the player, DECISIONS.md "Podcast"), `hint`.
- Never audio alone. This screen is the light form: audio with a picture of the speakers. The main form is the
  `podcastStage` below (Noy, 3 Dec 2026; before it, 2 Dec, the illustrated film on a `video` screen; how to make the
  film: skill stage 06, 4a). The avatar film and points panel of 0.2.5 to 0.2.7 are out; their code is in
  Self-Study Standard/backups/podcast-dm-2026-12-02.
- Kind: Not tracked. Words: 35.
- Used: DM S26; EAI M2 L3 H3 (with a cover).
- Rules: The light form (MED-17); its heading "**Listen:** <short topic>" (CPY-27).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S26&review=1`

#### podcastStage
- For: the illustrated two-host podcast film on a dark stage, in the three phases of a real podcast (kit 0.2.10; Noy,
  3 Dec 2026, `Self- Study/Digital Marketing/M2L2-podcast-illustrated/podcast-stage-proposal.png`). **big** (the open):
  the film fills the stage area. **corner** (the talk): the film shrinks to a small 16:9 tile at the right, a speaker
  name pill on it and the player under it (play, the track with a tick per point, speed, CC, Transcript); the stage
  panel shows one tile per point (heard ones lit, the rest dim). While a point is being discussed its tile grows into
  a big card in the middle (number, name, one sentence, its drawing) over the blurred tiles, and shrinks back into its
  tile when its span ends; points with no gap go card to card. **big** again (the close): the thank-you and the end
  card. Everything follows the film's time (every frame while it plays, and on seek, speed and pause), so it is right at
  every speed and after any seek. Captions from the VTT under the stage, never over the card; the Transcript button
  beside speed lists the cue file's lines, the one being said marked. A lit tile plays from its point; no moving
  ahead of what was heard until the film was heard once. The film never plays by itself; Next when it ends.
- Profiles: eai, dm.
- Fields: `media`* `{ src*, poster*, captions*: [{ lang, label, src }], cues*, duration* }`, `title` (the film's name
  for screen readers), `eyebrow` (a pill at the right of the heading), `instruction`* ("**Watch:** <short topic>", the
  lead set bold as in `video`), `hint` (screen readers only), `ground` (default `deep`, the dark radial ground).
  Nothing is typed in the content beyond these: the cue file (`media.cues`) holds `{ duration, title, speakers: { A,
  B }, modes: [{ t, mode: "big" | "corner" }], points: [{ n, name, text, icon, t, end }], items: [{ t, end, voice,
  speaker, text }] }`; `icon` is a drawing's path from the cue file's folder; the pill shows `speakers[voice]` as
  written (write it in capitals there if the film's look wants them). `npm run check` fails when a file is missing,
  `media.duration` differs from the cue file's, the modes or points are out of order or overlap, or a drawing is
  missing.
- Look: `src/base.css` (the `w-ps-` block, every profile), tokens `--wl-ps-*` in `src/tokens.css`, Space Grotesk and
  Manrope (`src/fonts.css`, the film's own type). Motion: the film 0.6 s, a card 0.45 s, ease-out; a crossfade with
  `prefers-reduced-motion`.
- When to choose it: the slide is a list of discussion points or observations worth arguing about, and the lesson
  makes a talk of them (two hosts, a host and a guest) instead of a list: the point stays on screen, big, while it is
  argued. Not for a film that teaches a process (that is `video`) or for audio with a cover photo (`podcast`).
- Crack: a slide of discussion points or observations > podcastStage.
- Kind: Not tracked (presentation for the word budget: 45; the points are the film's own cards and are not counted).
- Used: the DM M2 L2 test copy (S26, kit 0.2.10, not the live lesson yet).
- Rules: The look (MED-20): the big card's name in Space Grotesk 600 teal, its sentence in Manrope 600 cream at 40 px, a teal
  edge and glow; tiles are dark glass with a teal number chip; the stage panel has a thin teal edge, radius 24; one tile per
  point (S26: 7, as 4 + 3); a click on a lit tile seeks to its point (INT-18); the heading sits above the stage as usual;
  captions under the stage, never over the card.
- See it: once a lesson uses it, `index.html?screen=<ID>&review=1`.

#### call
- For: a phone rings; the learner answers; the client's recorded call plays and its lines appear as said.
  Next when the call ends.
- Crack: a client conversation (the client calls) > call.
- Profiles: dm.
- Fields: `media`* `{ src, ring, cues }`, `call`* `{ caller, image: { src }, script }` (script lines are the
  captions, not counted), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Sound: the ring is a sound effect (`ctx.sound`, src/sfx.js): only on this screen, started on the learner's first
  click or key when the browser refused it, silent while the bar's sound button is muted. A lesson with this type
  needs `ui.sound: { mute, unmute }` (the button's name and its "on" tooltip). The call itself is content: not muted.
- Used: DM CALL.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=CALL&review=1`

### Workbook and handoff

#### input
- For: the learner writes in labelled fields with a counter, then Save. Values are kept under store keys
  for later screens (copy cards, the lesson record).
- Crack: the learner writes about their own case > input.
- Profiles: eai, dm.
- Fields: `stage`* `{ top: { text, show }, middle: { link, help: { text } }, bottom, privacy }` (`top.show`: a
  store key shown read-only; `help.text`: "Question? Answer" as a button with a tooltip; `bottom` and
  `privacy`: privacy or note lines), `fields`* `[{ label, store, trackingId, maxLength, placeholder, multiline,
  optional, width, demo }]`, `feedback`* `{ saved, empty, unticked }`, `arrange` (`chain`: fields on one line
  with arrows; `pair`: two side by side), `saveWhenFilled` (Save primary, enabled once filled), `headAbove`,
  `checkbox` (a line to tick before Save), `caseCard` and `caseKey` (the "Your case" card), `hint`, `ghost`.
- Kind: Neutral `fill-in`, one per field (the text, trimmed to 250 characters). Words: 35.
- Used: EAI S02, S08B (chain), S12B, S17B (pair), S18B (checkbox).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S02&review=1`

#### handoff
- For: sending the learner to the workbook. Variants:
  - `brief`: what the workbook is, three steps, one screenshot.
  - (none, "open"): Open workbook (new tab), copy cards of what the learner wrote earlier (Copy, or select
    and Ctrl+C when the clipboard is blocked). Next after Open.
  - `back`: "Did you export your PDF?" Yes opens Next; Not yet shows the reopen link.
- Crack: the learner writes about their own case, then the workbook > handoff.
- Profiles: eai, dm.
- Fields:
  - brief: `steps`* `[{ n, text }]`, `image`*, `eyebrow`, `text`, `chip`.
  - open: `handoff`* `{ href, rel }`, `copyCards`* `{ label, cards: [{ id, from, label, chip, off }] }` (`from`: the
    input screen whose fields it copies), `privacy`*, `returnLine`, `openFeedback`, `eyebrow`, `chip`, `steps`,
    `preview` `{ alt, fields, fromNotes }`, `hint`, `ghost`.
  - back: `notYetLine`, `text` (links to `@links.workbook`).
- Kind: Not tracked. brief = Presentation (set `presentation: true`), 45 words; open and back 35.
- Used: EAI S19A (brief), S19B (open), S19C (back).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S19B&review=1`

#### workbookStop
- For: the same workbook panel each time: the workbook picture, the h1, one line, "Open the workbook" (new
  tab). First visit: Next after the button (honour system). Return visits (`presentation: true`): Next open,
  the button small with its own line.
- Crack: the learner writes about their own case in the workbook > workbookStop.
- Profiles: eai, dm.
- When to choose it: every time the lesson sends the learner to the class workbook or the class practice page, in every
  course (LAY-21). One screen per part ("Workbook time · Part 2 of 4"); `presentation: true` when the page is already open.
  More to do than one or two sentences can say: the steps are on the page itself, not here. A lesson never builds its own
  hand-off screen for the class workbook or the home practice (kit 0.3.37; `check` warns).
- Fields: `image`* (a screenshot of the page's top: it stands inside the laptop), `line`*, `handoff`* `{ href, rel }`,
  `openFeedback`, `again` (the return visit's line), `presentation`, `openLabel` (the button's own words, "Open the practice
  page"; default `ui.buttons.openWorkbook`).
- Grounds: any of the course's: darkblur (soft or not), blur (DM), dots.
- Kind: Not tracked. Words: 35, or 45 with `presentation: true`.
- Used: DM WB0 (first), WB1 to WB4 (return).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=WB0&review=1`

#### homeStop
- For: the home practice: a picture, the slide's instructions, a key line, the link (new tab). Next after
  the link was opened.
- Crack: the home practice > homeStop.
- Profiles: eai, dm.
- When to choose it: the one screen near the lesson's end that sends the learner to the home practice, in every course
  (LAY-21): what to do there, in three to five short steps, and what to bring to the next lesson (`keyLine`). For the class
  workbook choose workbookStop. A lesson never builds its own hand-off screen for either (kit 0.3.37; `check` warns).
- Fields: `image`* (a screenshot of the page's top), `steps`*, `handoff`* `{ href, rel }`, `eyebrow`, `keyLine`, `line`,
  `openFeedback`, `openLabel` (the button's own words; default `ui.buttons.openHomework`), `locked: "homeStop"` (the line of
  the locked Next).
- Grounds: any of the course's: darkblur (soft or not), blur (DM), dots.
- Kind: Not tracked. Words: 35.
- Used: DM S36.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S36&review=1`

### From EAI M2 L3 (kit 0.2.9)

Four types first built as EAI M2 L3's own and approved by Noy, moved into the kit so any lesson can choose them.
Their look is in the Implementor profile (`profiles/eai.css`); a DM lesson that chooses one adds its look to
`dm.css`. Each says **when to choose it**, for the crack stage of a lesson plan.

#### highlight
- For: the learner fills an artifact (a card, a form) from a source by marking the source's own words with drawn
  highlighters: one marker per open field over the source on lined paper; a stroke follows the pointer (or a click,
  or Enter); the marked sentence lands in its row of the card beside it. A model card can open over the learner's.
- Profiles: eai.
- When to choose it: a field-by-field extraction from an interview, an email or a document, where a table of
  dropdowns would be "just multiple choice" (Noy, 2 Dec 2026). Put one sentence in the source that looks right and is
  not (a solution posing as a pain), so the marking is a real decision.
- Frame (kit 0.3.0, stage): `context.lead` is the tag above the h1, `context.rest` the action line under it (it steps
  out with the markers after a last Check with more than one wrong field, so the whys keep their room); "Show me how"
  sits in the head's right slot, as on sortDeck (it was at the end of the marker row).
- Fields: `context`* `{ lead, rest }`, `notesLabel`* (the source's label), `penLabel`,
  `labels`* `[{ id, name, answer, why }]` (the markers, in order: their colours go by place, 1 to 6; `answer` the
  sentence id; `why` the line when it was missed), `targets`* `[{ id, text, card }]` (the sentences; `card` the short
  line written on the card), `card`* `{ title, sub, rows: [{ marker } or { label, value }] }` (given rows are read
  only), `model` `{ link, title, sub, close, rows: [{ label, value }] }`, `feedback`* `{ correct }` (`retry` is no
  longer read since 0.2.12), `wiped` (the screen-reader word for a wiped mark), `hint`. Kit strings: `ui.highlight`
  (`kept`, `again`, `and`, `markAgain`, `keptSr`, `was`, `right`) in `src/ui-defaults.json`.
- Kind: Graded `matching` ("pain.s3,root.s2,..."; `correctResponse` "" and the key in `key`). A placement type: two
  Checks. The first locks every right mark where it shows (a check badge and a solid edge on the words and on the
  card, its pen used) and flashes each wrong one red for 0.6 s before wiping it; its row says "Mark again" with its
  marker lit, and the feedback names what to redo. The second sets every field: a wrong last pick struck through
  above the right words, each wrong field's why in the feedback, the right sentence pulsing once. Coming back: the same final state, no motion
  (kit 0.2.12, Noy, 6 Dec 2026). Words: 35.
- Crack: pull fields from a source into an artifact > highlight.
- Used: EAI M2 L3 I1.
- Rules: A placement type: two Checks (INT-02, INT-03); it shows what changed (INT-04) since 0.2.12. It replaces `stamps` (it
  repeated The Archive game) and `workedCard` (dropdowns: "just multiple choice"), retired 3 Dec 2026.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=I1&review=1`

#### spotCard
- For: two to four finished cards in a row, each with its rows and one tagged field; the learner clicks the card
  whose tag is wrong, then Check. The right card shows its fix on the tag row; a line under the feedback points on.
- Profiles: eai.
- When to choose it: the lesson's point is that one field drives what happens next and a wrong value is caught late;
  an audit of finished work instead of sorting items into levels (Dor, 1 Dec 2026: the sort repeated a game the
  course has in the lesson that teaches it).
- Frame (kit 0.3.0, stage): `label` the key pill, the h1 (38 px, was 42), `lead` the action line.
- Fields: `label`, `lead`* `{ bold, rest }`, `rowLabels`* `{ data, flag, run }`, `tags`* `{ <tagId>: name }`,
  `options`* `[{ id, who, label, data, flag, run, fix, correct, feedback }]` (`flag` a key of `tags`; `fix` on the
  right card once answered; every option's `feedback` says why that card is or is not it), `after`, `hint`.
- Kind: Graded `choice`, one try (the card's letter in on-screen order). Words: 35 (options not counted).
- Crack: one field drives what happens next, and a wrong value is caught late > spotCard.
- Used: EAI M2 L3 H1.
- Rules: One try (INT-01); every wrong option has its own feedback.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=H1&review=1`

#### voices
- For: "a scene, not a form": the case's real photo fills the stage, a name tag over each person; one person speaks
  at a time (a bubble with the line and its audio, a ring on the face, the room dimmed); the learner sorts each line
  into one of the roles; one try per line. After the lines, a sentence with two blanks uses the answers.
- Profiles: eai.
- When to choose it: sorting people or what they say (roles, stakeholders, objections). Repeat a simple two-way
  choice with variety and one twist (the same person in both roles: the role follows what is said), and end by using
  the answers.
- Fields: `photo`* (the scene), `people`* `[{ id, name, role, tag: [x, y], head: [x, y], ring }]` (points on the photo
  in a 1280 x 720 frame), `lines`* `[{ who, text, audio, role, bubble: [x, y], tail, feedback: { correct, wrong } }]`,
  `roles`* `{ <roleId>: label }` (two or more), `nextVoice`*, `pitchButton`*, `pitch`* `{ instruction, note, before,
  mid, after, blanks: [{ id, answer, label }], feedback: { correct, wrong } }`, `hint`, `sound` `{ play, stop }` (kit 0.3.36:
  the bubble's one button is a play or a stop icon with no word on it; these are its names for a screen reader).
- Kind: Graded: `tracking[0]` one `matching` for the lines ("1.pain,2.funds,..."), `tracking[1]` the sentence. Words: 35.
- Crack: sort people or what they say (roles, stakeholders, objections) > voices.
- Used: EAI M2 L3 G1.
- Rules: "A scene, not a form" (CRK-18; was "meeting").
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=G1&review=1`

#### gauge
- For: a few dimensions scored 0, 1 or 2 (or "ask" when the case does not say); a half-circle gauge's needle moves to
  the sum, a line counts the rows still open, and a time bar stretches as the score drops. When every row has an
  answer, the feedback card says what the case gives and what it leaves open.
- Profiles: eai.
- When to choose it: a total of small scores decides something (feasibility, risk, readiness) and the gaps the case
  leaves are part of the lesson.
- Frame (kit 0.3.0, stage): `label` the key pill, the h1 (38 px, was 56), `why` the action line; in the region the
  "rows still open" line steps out once the feedback card shows.
- Fields: `label`, `why`, `oppLabel`, `opportunity`*, `ask`* (the "ask" choice's label), `rows`* `[{ id, name,
  question, fact, expect }]` (`expect` 0, 1, 2 or "ask"), `max`, `scoreLabel`, `openLine` ({n}), `timeLabel`, `ticks`
  [from, to], `scale`, `keyLine`, `feedback`* `{ done, off }`, `hint`.
- Kind: Neutral `fill-in` ("api:ask,bulk:1,..."), never scored. Words: 35.
- Crack: small scores add up to a decision (feasibility, risk, readiness), gaps included > gauge.
- Used: EAI M2 L3 H4.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=H4&review=1`

### Check and result

#### check
- For: the final knowledge check: items one at a time, the question as the heading, a click only selects,
  "Next question" sends it with no feedback. After the last item: the score is set and the screen turns into
  a read-only review with each answer's feedback.
- Crack: the lesson's final check (several short questions) > check.
- Profiles: eai, dm.
- Fields: `items`* `[{ id, kind, stem, instruction, hint, options, tiles, select, trackingId, b }]`. A choice item:
  `stem` and `options: [{ id, label, correct, feedback }]`. A tiles item (`kind: "tiles"`): `instruction`,
  `tiles: [{ n, text, correct, feedback }]`, `select` (how many). `b`: a second version for a retake (own
  `trackingId`). Choice items show a radio disc (kit 0.2.0; no letters). Screen: `instruction` (the small "what to do" line above the stem; an item's `hint` replaces
  it), `reviewInstruction`*, `shuffleOnRetake`.
- Kind: Graded. Choice items send the option's `id`, so option ids must be `a`, `b`, `c`, `d` in on-screen
  order (the key is computed as letters). Tiles send numbers (`"3,6"`). Scored-capable. Words: 35 per item
  (options not counted). Set `coach.kind: "locked"` to lock the coach here.
- Used: DM CHK (five scored items); EAI S21 (six items, the only scored screen there).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=CHK&review=1`

#### result
- For: the lesson's score (DECISIONS.md Option 1; kit 0.2.0): a ring with the score, the pass mark as a tick, the
  heading, the pass-mark line, Passed / Not passed and a line, then ONE ROW PER CHAPTER with missed scored questions
  ("Chapter 3 · HR demo" over "2 missed", "Review Chapter 3": kit 0.3.36, it opens the first question missed there, with the learner's own answer, and "Back to
  the check"; the chapter's first screen when the miss is in the final check). Works with or without a final check. Passed = the score at or over the pass mark. No retake button,
  no retake icon (`completion.retake` true brings "Retake now" back: the EAI pilot's older rule).
- Crack: the score at the end (a frame screen) > result.
- Profiles: eai, dm.
- Fields: `instruction`* (`{x}`, `{n}`, `{p}`, `{pass}`: "You got {x} of {n} right"), `passed`* and `notPassed`
  `{ chip, text }` (the chip's words: "Passed", "Not passed"), `passNote` (`{pass}`: "Pass mark: {pass}"),
  `ringAlt`* (`{p}`), `reviewLabel` (`{n}`; default `ui.result.review`), `from` (optional: the final check).
  No longer read: `missed` (no per-question stems). The row words are `ui.result.chapterRow` and `ui.result.missed`.
- Kind: Presentation (set `presentation: true`); nothing tracked. Words: 45.
- Used: DM CHKR; EAI S21R.
- Rules: The standard (SCO-03). Kit 0.3.1 (pilot G25): the missed-chapter rows fit, never a scroll inside: one column up to four,
  two columns up to eight, past eight seven rows and "and N more" (`ui.result.andMore`).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-kit/index.html?screen=S21R&review=1`

### End

#### end
- For: the closing screen in the films' end-card style: logo, the big line, the status chip (no numbers),
  the next-step line, the homework link. Previous only, no Next.
- Crack: the lesson ends (a frame screen) > end.
- Profiles: eai, dm.
- Fields: `instruction`* (the big line), `accent` (the word in it set in turquoise), `passed`* `{ chip }`,
  `notPassed`* `{ chip, hint }`, `sub`, `next`, `homework` `{ href }`. The standard (DECISIONS.md): B's minimal end
  (the line, the chip "Passed" / "Not passed", the home practice button when there is homework; no `sub`, no
  `next`, no retake hint) on the course photo. Passed is read as on the result screen (kit 0.2.0).
- Kind: Presentation; nothing tracked (completion is set by Finish or a `finishes` poll). Words: 45.
- Used: DM END; EAI END.
- Rules: The standard (BRD-10).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=END&review=1`

---

## 3. Options (screen.styles)

A screen's special look is a named option in its content: `"styles": ["case-heading"]`. The engine puts the
names on the stage (`data-styles`), and the CSS matches `[data-styles~="name"]`.
**No stylesheet may style a screen by its id** (`tools/check.mjs` fails on it); the engine's `data-screen`
is for tests and the review tools only.

| Option | Where it lives | Fits | What it does |
| --- | --- | --- | --- |
| `case-heading` | `src/base.css` (all profiles) | a question with a case line over it | One weight for both: the case line in ink, the question just under it in teal ink and a little smaller. |
| `compact` | `profiles/dm.css` | `stages` | Tighter stage cards, for four long sentences. |
| `rise-line` | `profiles/eai.css` | `flags`, variant `line` | The process line draws, then its steps rise one by one. |
| `rise-rows` | `profiles/eai.css` | `keyColumns` | The good-fit row, then the poor-fit row, rise in turn. |
| `opener-left` | `profiles/eai.css` | `opener` | DEPRECATED (kit 0.2.0: B's opener with `photo.place` is in the base). The card on the left so the photo shows on the right; the veil darker on the card's side; photo at 5 px blur. |
| `tree-glow` | `profiles/eai.css` | `sortDeck` on the `dots` ground | A glow behind the deck, and a branching line from the card to the two piles. |
| `soft-panel` | `profiles/eai.css` | a right-hand sheet | The soft ground's centred, glowing panel without the soft tone. |
| `stack` | `profiles/eai.css` | soft tone (`ground.tone: "soft"`) | Two blocks stacked in reading order in the middle. |
| `stack-bridge` | `profiles/eai.css` | with `stack` (decision `close`) | The bridge card under the question. Kit 0.3.3: the stack stays 8 px clear of the bar and the nav row. |
| `stack-pair` | `profiles/eai.css` | with `stack` (decision `single` with `proof`) | The proof beside the question after the right answer, as a pair. |
| `cover-fade` | the lesson's `lesson.css` (DM) | `title` | The near-square cover photo at the right, fading into the dark ground. |

A lesson's own options live in its `lesson.css`, named and described in its header, never by screen id.
In use now: DM O1 `cover-fade`, DM S11B `case-heading`, DM S35 `compact`. The EAI options carry the EAI v3
screen they came from (`[S13]` and so on in the header of `profiles/eai.css`); the EAI v3 lesson itself does
not name them yet, as it is not on the kit.

---

## 4. Grounds (screen.ground)

`ground: { kind, side, size, tone }`, read by `setScene` in `src/zones.js` and styled in `src/base.css`.
The photo is the screen's `photo` or its chapter's. The template's scene still sets text colours and panels.

| `kind` | What it is |
| --- | --- |
| `full` | The photo sharp under everything, the bar included (the bar turns translucent). Openers use it. |
| `half` | The photo on one side (`side: "left"` or `"right"`, 44% wide; `size: "narrow"` = 30%), a light ivory ground on the other, where the task sits. |
| `blur` | The light wash: the photo washed out under a light veil (the Focus look). |
| `darkblur` | The photo blurred under a dark veil. With `tone: "soft"`: a lighter veil, and the task in one centred panel lit at its edge. |
| `split` | The left 44% the photo, blurred and dark; the rest a light ivory ground. |
| `dots` | No photo: the stone ground with a dot grid. |
| `deep` | No photo: the podcast stage's dark radial ground (#143A4F to #0F2B3C to #0A1F2C, tokens `--wl-ps-ground-*`; kit 0.2.10). `podcastStage`'s default. |

Without `ground`, the template's scene decides: `focus` (the default: the light wash), `stage` (the photo
sharp under the bar: decision with a character or `scene: "stage"`, warmup, opener, handoff `back`), `title` and `end` (the
photo under the dark title veil). A template may name its own default ground: video's is `darkblur` (kit 0.2.0), podcastStage's `deep` (kit 0.2.10), revealGame's, warmup's and decision `figure` / `table` / `scene`'s `darkblur` (kit 0.3.1). `photo: false` removes the photo on any ground.

On the Implementor (`eai`) profile the light wash (`blur`, or the `focus` scene's default) is never the ground (LAY-34):
`check` warns on an `eai` screen with no ground that falls back to it, and on ground `blur`; name `darkblur`, or `dots` for
a board drawn on the ground (LAY-25). Half and split grounds stay; the task is centred in its own area (LAY-02). The top
band and framed photos are retired (LAY-11).

Not ground kinds: `band` and `light` were FX5 scene looks, retired in FX8 (the engine keeps their branches,
but no template or ground asks for them). `framed` is a look of the retired FX7 composer (`.w-comp`), not a
ground.

---

## 5. Not in the kit yet

- **Game** (an engine game, LIBRARY-DECISIONS #9, Noy, 1 Dec 2026): proposed only where it is right for the crack (CRK-11).
  Made only with `wawiwa-content-os:wawiwa-games`: Godot web, the Wawiwa robot, no coach or PDF inside the game, one learning
  goal and one game goal, the lesson's exact terms.
- **Approved new types, not built** (29 Nov 2026; each gets a sketch first, CRK-09):
  1. Put in order (sequence): steps in a process.
  2. Slider: cost against benefit, "how much does it change".
  3. Before / after with a drag line.
  4. Hotspot on a picture or screenshot.
  5. Branching scenario: a decision, a consequence, another decision (2 to 3 steps).
  6. Animated chart: change over time, numbers built in front of the learner.
  7. Match with lines: pairs.
  8. Timeline: events in order, each point opens.
  Not now: writing practice with the AI coach.
- **EAI M2 L3's own types** still to port (KIT-FIX-PLAN A6): whys, fishbone, aiFlags, tiers, flowCompare, and the frame and
  handoff screens prep, fileHandoff, bridge, reveal, tools3. Two of M2 L3's lesson-only looks have their rule here already:
  `bridge` only when needed, `tenCards` only for very particular content (its animation is good; CRK-09).
