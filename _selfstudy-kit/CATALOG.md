# Screen types (CATALOG)

Every screen type the kit's engine knows: the `TEMPLATES` object in `src/engine.js`. Read from the template
code itself (`src/templates/*.js`), `src/review/words.js`, `src/tracking/describe.js` and `tools/check.mjs`
(23 Nov 2026; kit 0.2.0, 29 Nov 2026; checked again for kit 0.2.9, 3 Dec 2026; podcastStage added in 0.2.10). Where the code and this file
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
| `photo` | `{ src, position, mirror, place }`, or `false` for no photo at all. Without it: the chapter's photo. `place` says where the photo is calm, so the text block goes there (the opener on every profile from kit 0.2.0; the DM screens' own placed layouts in `profiles/dm.css`). |
| `ground` | `{ kind, side, size, tone }`: the screen's ground (section 4). Without it the template's scene decides. |
| `scene` | `"stage"` moves a decision screen (single, close) onto the Stage scene. Only `decision` reads it. |
| `styles` | Named options for this screen's look (section 3). A string or a list. |
| `tracking` | The screen's interactions (below). `[]` when nothing is sent. |
| `sources` | Where the content came from (deck slides, research). A record for the team: no kit code reads it. |
| `words` | `{ max, why }`: this screen may go over its word budget, and why. `tools/check.mjs` lists it as a WARNING. |

The engine also reads, when present: `minutes` (weight in the progress bar), `locked`, `lockedNext` and
`needLine` (what a locked Next says), `upNext`, `endOfChapter` (shows the chapter's pause marker),
`terms` (tooltip terms), `variants` (PP1 personal path: a variant per level), and most interactive types
read `ghost: { type, target, delay, showMe, auto }` for the "Show me how" hand. Kit 0.2.0: the hand plays by itself only on the
FIRST screen of its interaction type in lesson order (the slice); every later screen of that type shows "Show me how" from the
start and plays it on demand; `ghost.auto` (true or false) overrides. `lockedNext` is a 0.1.0 field: the footer button is
always "Next" (`check` warns).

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

### Word budgets (`src/review/words.js`)

- Practice screen (anything answered or filled in): at most 35 words on screen, answer options not counted.
- Presentation screen (`presentation: true`, or a presenting type): at most 45 words.
- Each hint and feedback line: at most 20 words (the review page marks it; `tools/check.mjs` fails over it).
- A key line (`keyLine`): at most 15 words, at most one per screen (`keyLineWhy` explains an exception).
- The h1 and button labels are never counted. The presenting types: title, moduleMap, goals, opener,
  deliverable, concept, keyParts, keyColumns, video, result, end, closing, and bpmn `key`.

### How to look at a type ("See it")

Open a real example in review mode, from the `wawiwa-activities` root:

- DM: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=<ID>&review=1`
- EAI: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=<ID>&review=1`

The DM lesson runs on the kit. The EAI v3 lesson still runs its own copy of the engine (it has no
`kit.json` yet), so an EAI example may differ a little from the kit's current look.

Kinds used below: **Graded** (a right answer, may be scored), **Neutral** (sent, never scored), **Not
tracked** (interactive, nothing sent; state kept in the screen's flags), **Presentation** (nothing to do).

---

## 2. The types

### Frame and presentation

#### title
- For: the opening screen (O1). Dark, the photo under its veil, no footer: programme line, h1, the quote,
  and a Start button that goes to the next screen.
- Fields: `start`* (a key of `ui.buttons`), `program`, `kicker` (shown as "program · kicker"), `sub` (line
  under the h1), `quote` (its own quote marks are drawn, so typed ones are stripped).
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: DM O1 (with style `cover-fade`), EAI O1.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=O1&review=1`

#### moduleMap
- For: "Where we are" (O2). The module's lessons as stations on a line (ARIA tabs); the open one's line in a
  card under it. Today's lesson is open on arrival.
- Fields: `stations`* `[{ id, n, kicker, title, text, status, open }]` (`status`: `done`, `today`, or another
  status named in `ui.moduleMap.status`; `open: true` = open on arrival), `eyebrow`, `line` (under the h1),
  `cue` (`false` hides the "Click to open" cue), `ghost` `{ type, target, delay }`.
- Kind: Presentation (set `presentation: true`). Words: 45 (counted per open station).
- Used: DM O2, EAI O2.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=O2&review=1`

#### goals
- For: the lesson's deliverable in a figure card and numbered goal tiles (ARIA tabs); the open goal's full
  wording in a card under the tiles.
- Fields: `deliverable`* `{ text*, label, icon }` (text: its first sentence bold), `goals`* `[{ id, label, text }]`,
  `eyebrow`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: neither pilot uses it now (EAI O3 moved to `deliverable`). No live example.

#### opener
- For: a chapter's first screen (W). **The standard (DECISIONS.md, B's look, every profile from kit 0.2.0):** a dark
  card at the side with a big number (`number`) or an icon square (`squareIcon`) beside the title, the lead line,
  the chapter's icons in a quiet row (`points` with `icon` only), on the chapter photo (`ground: full`), the photo
  sharp on the other side: `photo.place` (`left-middle` and so on) says where the photo is calm, so the card goes
  there. Builds up once. The card is about 700px wide (kit 0.2.1), so **the photo's subject must sit on the side away
  from the card** (the right ~45% with `left-middle`): check the original photo, not only the cropped screen.
- Fields: `lead`, `points` `[{ icon, title, text }]` (icons only when no point has a title: the standard),
  `end`, `number`, `squareIcon`, `label` (small line above the title, with number or squareIcon). Still
  working, not the standard: titled stops (`points[].title`, a centred card), `statement: true` (a statement
  opener: no stops, the lead large), the EAI option `opener-left` (DEPRECATED: use `photo.place`).
- Kind: Presentation (set `presentation: true`). Words: 45. Ground: `full`.
- Used: DM W3 (number), W5 (squareIcon); EAI W1 (statement), W2 (stops), W4 (`opener-left`, to move).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=W3&review=1`

#### deliverable
- For: the deliverable as two big cards on the dark blur (v2 O3), with a foot line.
- Fields: `parts`* `[{ id, icon, title, text }]`, `label` (the pill), `text` (line under the h1), `foot` `{ icon, text }`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: EAI O3, K3.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=O3&review=1`

#### concept
- For: a key idea (K1): the "Key idea" pill, h1, one line; two figure cards with drawn line art and an arrow
  between them; the evidence at the foot.
- Fields: `figures`* `[{ kind, label, caption, alt }]` (`kind`: `mess` or `lean`, the drawing), `evidence`*
  `{ text*, source, items }` (`items: [{ source, text }]` shows two source cards), `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: EAI K1.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=K1&review=1`

#### keyParts
- For: a key idea in three numbered parts on a line (K2); a toggle adds each part's case line.
- Fields: `parts`* `[{ id, title, text, case }]`, `caseToggle`* (the toggle's label), `caseLabel`, `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45 (also counted with the case lines on).
- Used: EAI K2.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=K2&review=1`

#### keyColumns
- For: a key idea as two columns, "good fit" and "poor fit" (K4), each a list of kinds with a check or cross.
- Fields: `columns`* `[{ id, kind, title, items*: [{ term, text, icon }] }]` (`kind`: `lean` = good, `mess` =
  poor; an item with `icon` gets an icon disc), `label`, `text`.
- Kind: Presentation (set `presentation: true`). Words: 45. EAI profile option: `rise-rows`.
- Used: EAI K4.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=K4&review=1`

#### twoCols
- For: a slide's two columns and one key line (DM K5).
- Fields: `cols`* `[{ id, icon, title, text }]`, `keyLine`*.
- Kind: Presentation (set `presentation: true`). Words: 35, or 45 with `presentation: true`.
- Used: DM K5.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=K5&review=1`

#### stages
- For: a slide's stages shown one by one with a "more" button, beside the slide's box or the four-node
  board (DM S35, a summary).
- Fields: `stages`* (list of strings), `more`* (a key of `ui.buttons`), `box` `{ label, keyLine, lines }` or
  `board` `{ nodes, tick }` (one of the two is required), `flow: "row"` (a row of steps; the box comes after
  the last one), `eyebrow`.
- Kind: Presentation in use (S35 has `presentation: true`; the template never unlocks Next). Words: 35, or 45
  with `presentation: true`. DM profile option: `compact`. `variant: "summary"` on S35 is not read by the code.
- Used: DM S35.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S35&review=1`

#### closing
- For: a component closes (DM K2, K3, K6): its questions or its key line beside the four-node board, whose
  node gets its check; or the deck's closing quote alone.
- Variants: `questions` (the default: numbered questions, the board, a note line), `keyline` (one large key
  line, the board), `quote` (the key line alone, no board).
- Fields: `questions`* (questions), `keyLine`* (keyline, quote), `board`* (questions, keyline) `{ nodes: [{ id, n,
  title, status }], tick }` (`status`: `done`, `now`, `next`; `tick`: the node that gets its check now), `line`.
- Kind: Presentation (set `presentation: true`). Words: 45.
- Used: DM K2 (questions), K3 (keyline), K6 (quote).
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
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S11B&review=1`,
  `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S14&review=1`

#### warmup
- For: a warm-up guess (W1): the question on a glass card over the photo, "Not scored"; any pick is fine
  and can change. Next after a pick.
- Fields: `panel`* `{ title, chip }`, `options`* `[{ id, label }]`, `feedback`* `{ verdict, text }`, `tracking`* (one
  entry), `hint`.
- Kind: Neutral `choice` (letter); a changed pick goes out as a retry. Words: 35.
- Used: neither pilot now. No live example.

#### quiz
- For: a few rounds, each its own question and options; pick, Check, one try (DM S15B).
- Fields: `situations`* `[{ id, text, trackingId, options: [{ id, label, correct, feedback }] }]`, `hint`.
- Kind: Graded `choice`, one per situation (letter). Scored-capable. Set `variant: "pair"`: the template
  ignores it, but `tools/check.mjs` reads each situation's own options only for variant `pair`.
- Look (kit 0.2.0): radio discs, no letters; the feedback card inside the panel under the answers, "Next round" as its
  action. The same for client ("Next question"), caseFile and dataTable.
- Words: 35 (options not counted).
- Used: DM S15B (three scored rounds).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S15B&review=1`

#### client
- For: a client asks, the learner picks a reply, as a chat. A wrong reply gets the client's pushback and the
  right reply in the strip (DM S17C).
- Fields: `situations`* `[{ id, text, why, trackingId, options }]` (`why`: the client's pushback), `lead`, `hint`.
- Kind: Graded `choice`, one per situation. Scored-capable. Set `variant: "pair"` (as quiz).
- Words: 35 (options not counted).
- Used: DM S17C.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S17C&review=1`

#### caseFile
- For: the case as a file on the left, the question and answers on the right; after Check the answer slide
  takes the answers' place (the case folds to its title, a button shows it again).
- Fields: `title`*, `facts`* (list), `options`*, `answer`* `{ title, bullets, keyLine, compare: { label, items },
  small }`, `eyebrow`, `factTags` `[{ icon, label }]` (one per fact: each fact as a scannable row), `second`
  (a line under the h1), `hint`, `tracking`* (one entry).
- Kind: Graded `choice` (letter). Scored-capable. Words: 35 (options not counted).
- Used: DM S20, S22, S24.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S20&review=1`

#### dataTable
- For: a slide's report table; rounds of questions answered by clicking a row (DM S30). A cell `·` is a
  "no cost" dot that shows `dotNote`.
- Fields: `head`*, `rows`* (list of rows; first cell = the row's name), `total`*, `situations`* `[{ id, text,
  column, trackingId, options }]` (option k = row k; `column` highlights a column), `keyLine` (shown after the
  last round), `dotNote`, `eyebrow`, `hint`.
- Kind: Graded `choice`, one per situation (row letter). Scored-capable. Set `variant: "pair"` (as quiz).
- Feedback: the card sits in the side panel under the round's question; its "Next round" button has its own row
  under the text (kit 0.2.5: before, they shared a row and the text ran one word a line).
- Words: 35.
- Used: DM S30.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S30&review=1`

#### poll
- For: one question with no right answer. Variants: `plain` (default, in a panel), `list` (beside the
  slide's lines), `reflect` (in a panel, as plain; the lesson's last question). `duel: true` = "this or that": two large cards.
- Fields: `options`* `[{ id, label, icon, feedback }]`, `eyebrow`, `quote`, `list`, `feedback` `{ any }`,
  `keyLine`, `after` `{ title, text, coach }` (shown after the pick), `finishes: true` (the pick finishes the
  lesson, as DM S38), `duel`, `hint`.
- Kind: Not tracked (the pick stays in the screen's flags; nothing goes to the LMS). Words: 35.
- Used: DM S26B (plain), S33 (list, duel), S38 (reflect, finishes).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S33&review=1`

### Sort and match

#### sortDeck
- For: sort cards into piles (Rise-style): one card at a time on a deck, piles below. Drag, click, or keys.
  Kit 0.2.0, two checks (the default, scored or not): nothing is judged while the cards go down; a placed card can
  be picked up and moved again; Check (kit 0.2.3: at the bottom, centred between Previous and Next, as on every
  two-Check screen) is locked until every card is placed ("Place every card to continue"). The first Check (kit
  0.2.3): the right ones stay with their tag, the wrong cards go back to the deck ("1 of 2"; nothing says where they
  belong; `ui.feedback.wrongBack`); Check locks until they are placed again. The second Check moves every card to its
  right pile (dashed, its why on click) and the feedback card says why. Once the deck is empty the feedback card
  and the piles move up into its place (kit 0.2.2: the empty deck is hidden). Keyboard: after the first Check focus
  is on the deck's card; keys 1 to n and Enter place it.
- Fields: `columns`* `[{ id, label, sub, icon, kind, width }]` (`kind`: `good` or `poor` tints), `cards`*
  `[{ id or n, text, column, tag, feedback: { correct, wrong, <columnId> } }]` (`tag`: why, shown on a card judged
  right), `band` (a plain line under the h1), `mode: "instant"` (0.1.0's per-drop judging, a card wrong twice
  moved to its pile; `check` warns), `hint`, `ghost`, `tracking`* (one entry). `feedbackBottom` is no longer read.
- Kind: Graded `matching`: the FINAL piles at the deciding Check, `"1.value,2.insight"`, sent once (mode instant:
  each card's first pile, and one retry with the final piles). Scored-capable. Words: 35 (cards not counted). EAI profile option: `tree-glow`.
- Used: DM S07 (scored); EAI S03, S04, S09, S16.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S07&review=1`

#### bpmn
- For: a process drawn as a BPMN diagram from `content.diagrams`. Variants:
  - `key`: the diagram with numbered markers and their key (a key idea).
  - `label`: drag labels onto "Drop here" targets on the diagram. Kit 0.2.0: two checks, as sortDeck (a placed
    label goes back to the tray on a click; one dropped on a taken place sends that one back); `mode: "instant"`
    keeps 0.1.0's per-drop judging. `attempts` is no longer read. Kit 0.2.3: the first Check sends the wrong labels
    back to the tray (focus on the first one); Check docks at the bottom, centred. Keyboard (kit 0.2.2): a placed
    label is a button on the diagram (Enter takes it back to the tray, where 1 to n and Enter place it).
- Fields: `diagram`* (a key of `content.diagrams`: `{ lanes, nodes, edges, alt }`).
  - key: `key`* `[{ n, marker: [x, y], text }]` (text "Name: line"), `label`, `text`.
  - label: `targets`* `[{ id, rect: [x, y, w, h], chip: [x, y], name }]`, `labels`* `[{ id, code, text, target,
    feedback: { correct, wrong } }]` (`code`: one character), `dropLabel`*, `diagramAlt`, `hint`, `ghost`, `tracking`*.
- Kind: key = Presentation (set `presentation: true`), 45 words. label = Graded `matching`, `"s.a,g.b"`
  (label code . target; the final places), 35 words (labels not counted).
- Used: EAI S05a (key), S05b (label).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S05b&review=1`

#### flags
- For: place flags on a figure card by clicking a field or step (dragging still works). Kit 0.2.0: two checks, as
  sortDeck (a click on a placed flag sends it back); `mode: "instant"` keeps 0.1.0's per-drop judging. Keyboard: every
  field or step is a button (Enter places the next flag, or takes a placed one back); a place's name says which flag
  is on it. Kit 0.2.3: the first Check sends the wrong flags back (their places free; focus on the first free place);
  Check docks at the bottom, centred. Variants:
  - `map`: a map of fields in two columns; flags go on the fields that show the risk (any order).
  - `line`: a process line of steps; a Start flag and an End flag, each its own step.
- Fields: `flags`* `[{ id, code, text, target, feedback: { <step>, other } }]`, `feedbackCorrect`*, `hint`,
  `flagLabel` (name when a flag has no text), `dragHelp` (a key of `ui.drag`), `ghost`, `tracking`*.
  - map: `map`* `[{ n, title, text, correct, feedback }]`, `context`.
  - line: `line`* `[{ n, text, icon }]`, `instructionEnd` (the h1 once Start is placed), `pair` `[{ label, text,
    tone }]` (two cards above the h1), `lead`.
- Kind: Graded. map = `choice`, the fields' numbers in order (`"4,7"`, needs `multiple: true`); line =
  `matching`, `"s.1,e.5"` (flag code . step); the final places, sent once. Words: 35 (targets and flags not counted). EAI option: `rise-line`.
- Used: EAI S12 (map), S13 (line).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S13&review=1`

### Boards and explore

#### explorer
- For: variant `tiles` only: a grid of tiles that open in place; after all are opened, an optional question
  where the tiles are the answers (one try).
- Fields: `tiles`* `[{ n, icon, title, back, correct, feedback }]`, `question` (none: opening all tiles is the
  task), `questionChip`, `questionHint`, `hint`, `ghost`, `tracking` (one entry, only with a question).
- Kind: Graded `choice` with a question (the tile's number, `"8"`); Not tracked without. Words: 35.
- Used: EAI S07.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S07&review=1`

#### bring
- For: a two-column table, "what you bring" and "what it becomes"; each right cell opens on click. Next after all.
- Fields: `head`* (two column names), `rows`* `[{ id, bring, becomes, keyLine }]` (a row's `keyLine` replaces
  `becomes`), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM O3.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=O3&review=1`

#### revealTable
- For: a slide's three-column table; the middle cell of a row opens on click. Next after all rows.
- Fields: `head`* (three names), `rows`* `[{ id, channel, does, taught, icon }]`, `keyLine`, `small`, `eyebrow`,
  `hint`, `ghost`. A row may carry `media` (kit 0.2.5, optional): a small picture beside its words once it opens,
  `{ kind: "chart", points, label?, series?: [{ points, label?, tone?, dashed? }], marker?: { at, label } }` (drawn
  from the data) or `{ kind: "drawing" | "photo", src, position? }`; `aria-hidden`, drawn in once on open. Vary it:
  every few rows something else (a chart, a drawing, a photo), then text again; never a voice clip that only reads
  the row's line.
- Kind: Not tracked. Words: 35.
- Used: DM S15 (with media on six rows, kit 0.2.5).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S15&review=1`

#### goalCards
- For: coloured cards in a row; a click opens the card's line under the row. Next after all.
- Fields: `goals`* `[{ id, n, title, tone, text, keyLine }]` (`tone`: the card's colour), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S11.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S11&review=1`

#### dimensionMap
- For: a map of icon nodes on a line with a card under the selected one, and a detail view per node
  (question, values as chips, insight). Next after all are explored.
- Fields: `dimensions`* `[{ id, n, name, icon, question, values, insight }]`, `keyLine` (under the map),
  `showList` (the list of names in the detail view), `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM K1.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=K1&review=1`

#### questionTiles
- For: question tiles, one open at a time; each answered with Yes / No, chips, or read only; a closing line after all.
- Fields: `tiles`* `[{ n, question, kind, icon, note, image, options: [{ id, label, only }], text }]` (`kind`:
  `yesno`, `chips` or `text`; `only`: a chip that clears the others), `closing`* `{ keyLine, ifMissing: { tile,
  option, text } }`, `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35 (chips not counted).
- Used: DM S05.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S05&review=1`

#### questionCards
- For: question cards, each marked "I can answer" or "Gap"; the card then shows where the answer lives.
  One card in focus at a time.
- Fields: `cards`* `[{ n, question, where }]`, `closing`* `{ keyLine, ifGap }`, `band`, `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S06.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S06&review=1`

#### checklist
- For: a slide's list as toggles ("which have you seen?"), then Done and a closing line.
- Fields: `challenges`* `[{ id, text, icon }]`, `closing`* `{ keyLine, line }`, `eyebrow`, `hint`.
- Kind: Not tracked. Words: 35.
- Used: DM S14.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S14&review=1`

#### builder
- For: a table filled column by column; one button names the next column ("Add the next column: Goal").
- Fields: `columns`* `[{ id, label, chip }]` (the first column holds the row names), `rows`* (cells), `total`*
  `{ label, value }`, `cta`* (the button text, with `{name}`), `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S17.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S17&review=1`

#### funnelCalc
- For: a funnel counted backwards from the sales the learner sets with a stepper. Next after one change.
- Fields: `stages`* `[{ n, name, sub, rate }]` (the last stage's rate is the goal rate), `stepper`* `{ label, value,
  min, max }`, `lines`*, `keyLine`, `ratesLabel`, `eyebrow`, `hint`.
- Kind: Not tracked. Words: 35.
- Used: DM S28.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S28&review=1`

#### infographic
- For: research blocks left, plan elements right, connector lines between them; clicking an element lights
  its sources. Next after `min` elements.
- Fields: `left`* `[{ id, title, sub, icon }]`, `right`* `[{ id, title, text, from }]` (`from`: left ids), `strip`*
  `{ label, items }`, `min`*, `keyLine`, `eyebrow`, `hint`, `ghost`.
- Kind: Not tracked. Words: 35.
- Used: DM S32.
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=S32&review=1`

### Media

#### video
- For: a film on the chapter photo, blurred and dark (kit 0.2.0: the default ground with no `ground`; `photo: false`
  = the dark ground alone), the player bar under it (play, time, track with stop markers, speed,
  CC, volume, transcript, full screen). At a stop the film pauses and a question panel opens; Resume after
  the answer. Next after the film ends and every stop is answered.
- Fields: `media`* `{ src*, duration*, captions*: [{ src }], poster, captionPlaces: [{ from, to, place }] }` (WebVTT
  captions; `place`: top, top-left, top-right, bottom-left), `title` (meta line and aria label), `showTitle:
  false`, `guidingQuestion` and `guidingLabel` (the "Watch for" line: still read, not the standard), `stops`
  `[{ id, t, question, options, tracking }]`, `ghost`.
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
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=V1&review=1`

#### podcast
- For: an audio player with its cover photo; the script, line by line, the line being spoken marked, opens from a
  Transcript button beside the speed button (kit 0.2.8, Noy, 2 Dec 2026, as in the video player): it opens beside
  the player and closes again; closed, the player stands alone in the middle. The slide's observations are the
  numbered lines. No seeking ahead until heard once. Next when the audio ends. A hint says "Press Transcript to read
  along", not "the transcript is beside the player".
- Fields: `media`* `{ src, cues, duration }` (`cues`: a JSON file `{ items: [{ t, end }] }`, one per script line),
  `podcast`* `{ script: [{ voice, text }] }` (`voice`: `A` or `B`), `observations`*, `eyebrow` (a pill), `cover`
  `{ src, position, alt }` (kit 0.2.0: the talk's photo over the player, DECISIONS.md "Podcast"), `hint`.
- Never audio alone. This screen is the light form: audio with a picture of the speakers. The main form is the
  `podcastStage` below (Noy, 3 Dec 2026; before it, 2 Dec, the illustrated film on a `video` screen; how to make the
  film: skill stage 06, 4a). The avatar film and points panel of 0.2.5 to 0.2.7 are out; their code is in
  Self-Study Standard/backups/podcast-dm-2026-12-02.
- Kind: Not tracked. Words: 35.
- Used: DM S26; EAI M2 L3 H3 (with a cover).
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
- See it: once a lesson uses it, `index.html?screen=<ID>&review=1`.

#### call
- For: a phone rings; the learner answers; the client's recorded call plays and its lines appear as said.
  Next when the call ends.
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
- Fields: `stage`* `{ top: { text, show }, middle: { link, help: { text } }, bottom, privacy }` (`top.show`: a
  store key shown read-only; `help.text`: "Question? Answer" as a button with a tooltip; `bottom` and
  `privacy`: privacy or note lines), `fields`* `[{ label, store, trackingId, maxLength, placeholder, multiline,
  optional, width, demo }]`, `feedback`* `{ saved, empty, unticked }`, `arrange` (`chain`: fields on one line
  with arrows; `pair`: two side by side), `saveWhenFilled` (Save primary, enabled once filled), `headAbove`,
  `checkbox` (a line to tick before Save), `caseCard` and `caseKey` (the "Your case" card), `hint`, `ghost`.
- Kind: Neutral `fill-in`, one per field (the text, trimmed to 250 characters). Words: 35.
- Used: EAI S02, S08B (chain), S12B, S17B (pair), S18B (checkbox).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S02&review=1`

#### handoff
- For: sending the learner to the workbook. Variants:
  - `brief`: what the workbook is, three steps, one screenshot.
  - (none, "open"): Open workbook (new tab), copy cards of what the learner wrote earlier (Copy, or select
    and Ctrl+C when the clipboard is blocked). Next after Open.
  - `back`: "Did you export your PDF?" Yes opens Next; Not yet shows the reopen link.
- Fields:
  - brief: `steps`* `[{ n, text }]`, `image`*, `eyebrow`, `text`, `chip`.
  - open: `handoff`* `{ href, rel }`, `copyCards`* `{ label, cards: [{ id, from, label, chip, off }] }` (`from`: the
    input screen whose fields it copies), `privacy`*, `returnLine`, `openFeedback`, `eyebrow`, `chip`, `steps`,
    `preview` `{ alt, fields, fromNotes }`, `hint`, `ghost`.
  - back: `notYetLine`, `text` (links to `@links.workbook`).
- Kind: Not tracked. brief = Presentation (set `presentation: true`), 45 words; open and back 35.
- Used: EAI S19A (brief), S19B (open), S19C (back).
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S19B&review=1`

#### workbookStop
- For: the same workbook panel each time: the workbook picture, the h1, one line, "Open the workbook" (new
  tab). First visit: Next after the button (honour system). Return visits (`presentation: true`): Next open,
  the button small with its own line.
- Fields: `image`*, `line`*, `handoff`* `{ href, rel }`, `openFeedback`, `again` (the return visit's line),
  `presentation`.
- Kind: Not tracked. Words: 35, or 45 with `presentation: true`.
- Used: DM WB0 (first), WB1 to WB4 (return).
- See it: `digital-marketing/dm-m2l2-lesson-kit/index.html?screen=WB0&review=1`

#### homeStop
- For: the home practice: a picture, the slide's instructions, a key line, the link (new tab). Next after
  the link was opened.
- Fields: `image`*, `steps`*, `handoff`* `{ href, rel }`, `eyebrow`, `keyLine`, `line`, `openFeedback`.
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
- When to choose it: a field-by-field extraction from an interview, an email or a document, where a table of
  dropdowns would be "just multiple choice" (Noy, 2 Dec 2026). Put one sentence in the source that looks right and is
  not (a solution posing as a pain), so the marking is a real decision.
- Fields: `context`* `{ lead, rest }` (the line under the h1), `notesLabel`* (the source's label), `penLabel`,
  `labels`* `[{ id, name, answer, why }]` (the markers, in order: their colours go by place, 1 to 6; `answer` the
  sentence id; `why` the line when it was missed), `targets`* `[{ id, text, card }]` (the sentences; `card` the short
  line written on the card), `card`* `{ title, sub, rows: [{ marker } or { label, value }] }` (given rows are read
  only), `model` `{ link, title, sub, close, rows: [{ label, value }] }`, `feedback`* `{ correct, retry }`, `wiped`
  (the screen-reader word for a wiped mark), `hint`.
- Kind: Graded `matching` ("pain.s3,root.s2,..."; `correctResponse` "" and the key in `key`). A placement type: two
  Checks; the first wipes the wrong marks and locks the right ones, the second sets every field. Words: 35.
- Crack: pull fields from a source into an artifact > highlight.
- Used: EAI M2 L3 I1.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=I1&review=1`

#### spotCard
- For: two to four finished cards in a row, each with its rows and one tagged field; the learner clicks the card
  whose tag is wrong, then Check. The right card shows its fix on the tag row; a line under the feedback points on.
- When to choose it: the lesson's point is that one field drives what happens next and a wrong value is caught late;
  an audit of finished work instead of sorting items into levels (Dor, 1 Dec 2026: the sort repeated a game the
  course has in the lesson that teaches it).
- Fields: `label`, `lead`* `{ bold, rest }`, `rowLabels`* `{ data, flag, run }`, `tags`* `{ <tagId>: name }`,
  `options`* `[{ id, who, label, data, flag, run, fix, correct, feedback }]` (`flag` a key of `tags`; `fix` on the
  right card once answered; every option's `feedback` says why that card is or is not it), `after`, `hint`.
- Kind: Graded `choice`, one try (the card's letter in on-screen order). Words: 35 (options not counted).
- Crack: one field drives what happens next, and a wrong value is caught late > spotCard.
- Used: EAI M2 L3 H1.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=H1&review=1`

#### voices
- For: "a scene, not a form": the case's real photo fills the stage, a name tag over each person; one person speaks
  at a time (a bubble with the line and its audio, a ring on the face, the room dimmed); the learner sorts each line
  into one of the roles; one try per line. After the lines, a sentence with two blanks uses the answers.
- When to choose it: sorting people or what they say (roles, stakeholders, objections). Repeat a simple two-way
  choice with variety and one twist (the same person in both roles: the role follows what is said), and end by using
  the answers.
- Fields: `photo`* (the scene), `people`* `[{ id, name, role, tag: [x, y], head: [x, y], ring }]` (points on the photo
  in a 1280 x 720 frame), `lines`* `[{ who, text, audio, role, bubble: [x, y], tail, feedback: { correct, wrong } }]`,
  `roles`* `{ <roleId>: label }` (two or more), `nextVoice`*, `pitchButton`*, `pitch`* `{ instruction, note, before,
  mid, after, blanks: [{ id, answer, label }], feedback: { correct, wrong } }`, `hint`.
- Kind: Graded: `tracking[0]` one `matching` for the lines ("1.pain,2.funds,..."), `tracking[1]` the sentence. Words: 35.
- Crack: sort people or what they say (roles, stakeholders, objections) > voices.
- Used: EAI M2 L3 G1.
- See it: `enterprise-ai-implementation/eai-m2l3-selfstudy/index.html?screen=G1&review=1`

#### gauge
- For: a few dimensions scored 0, 1 or 2 (or "ask" when the case does not say); a half-circle gauge's needle moves to
  the sum, a line counts the rows still open, and a time bar stretches as the score drops. When every row has an
  answer, the feedback card says what the case gives and what it leaves open.
- When to choose it: a total of small scores decides something (feasibility, risk, readiness) and the gaps the case
  leaves are part of the lesson.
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
  ("Chapter 3 · HR demo" over "2 missed", "Review Chapter 3": it opens the chapter's first screen with "Back to
  the check"). Works with or without a final check. Passed = the score at or over the pass mark. No retake button,
  no retake icon (`completion.retake` true brings "Retake now" back: the EAI pilot's older rule).
- Fields: `instruction`* (`{x}`, `{n}`, `{p}`, `{pass}`: "You got {x} of {n} right"), `passed`* and `notPassed`
  `{ chip, text }` (the chip's words: "Passed", "Not passed"), `passNote` (`{pass}`: "Pass mark: {pass}"),
  `ringAlt`* (`{p}`), `reviewLabel` (`{n}`; default `ui.result.review`), `from` (optional: the final check).
  No longer read: `missed` (no per-question stems). The row words are `ui.result.chapterRow` and `ui.result.missed`.
- Kind: Presentation (set `presentation: true`); nothing tracked. Words: 45.
- Used: DM CHKR; EAI S21R.
- See it: `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/index.html?screen=S21R&review=1`

### End

#### end
- For: the closing screen in the films' end-card style: logo, the big line, the status chip (no numbers),
  the next-step line, the homework link. Previous only, no Next.
- Fields: `instruction`* (the big line), `accent` (the word in it set in turquoise), `passed`* `{ chip }`,
  `notPassed`* `{ chip, hint }`, `sub`, `next`, `homework` `{ href }`. The standard (DECISIONS.md): B's minimal end
  (the line, the chip "Passed" / "Not passed", the home practice button when there is homework; no `sub`, no
  `next`, no retake hint) on the course photo. Passed is read as on the result screen (kit 0.2.0).
- Kind: Presentation; nothing tracked (completion is set by Finish or a `finishes` poll). Words: 45.
- Used: DM END; EAI END.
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
| `stack-bridge` | `profiles/eai.css` | with `stack` (decision `close`) | The bridge card under the question. |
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
photo under the dark title veil). A template may name its own default ground: video's is `darkblur` (kit 0.2.0), podcastStage's `deep` (kit 0.2.10). `photo: false` removes the photo on any ground.

Not ground kinds: `band` and `light` were FX5 scene looks, retired in FX8 (the engine keeps their branches,
but no template or ground asks for them). `framed` is a look of the retired FX7 composer (`.w-comp`), not a
ground.
