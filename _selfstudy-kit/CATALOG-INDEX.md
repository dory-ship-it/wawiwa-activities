# Screen types: the short index

Generated from CATALOG.md by tools/catalog-index.mjs. Read this whole; read a type's full CATALOG entry (`#### <type>`)
only once you consider it (fields, conditions, rules). Section headings are CATALOG's.

### 1. What a screen type is

### Fields every screen has

### Rules for the library as a whole

### Tracking entries

### The scoring rule

### The score line (kit 0.3.36, 0.3.37, `src/scoreline.js`, INT-23)

### Word budgets (`src/review/words.js`)

### The frame every type shares (kit 0.3.0, finished in 0.3.1)

### How to look at a type ("See it")

### 2. The types

### Frame and presentation

- **title** (eai, dm): the opening screen (O1). Dark, the photo under its veil, no footer: programme line, h1, the quote, and a Start button that goes to the next screen. The Start button is red (`.w-start` on `--wl-red`): with the logo, the …
- **moduleMap** (eai, dm): "Where we are" (O2). The module's lessons as stations on a line (ARIA tabs); the open one's line in a card under it. Today's lesson is open on arrival.
- **goals** (eai, dm): the lesson's deliverable in a figure card and numbered goal tiles (ARIA tabs); the open goal's full wording in a card under the tiles.
- **opener** (eai, dm): a chapter's first screen (W). **The standard (DECISIONS.md, B's look, every profile from kit 0.2.0):** a dark card at the side with a big number (`number`) or an icon square (`squareIcon`) beside the title, the lead lin…
- **deliverable** (eai, dm): the deliverable as two big cards on the dark blur (v2 O3), with a foot line.
- **concept** (eai, dm): a key idea (K1): the "Key idea" pill, h1, one line; two figure cards with drawn line art and an arrow between them; the evidence at the foot.
- **keyParts** (eai, dm): a key idea in three numbered parts on a line (K2); a toggle adds each part's case line.
- **keyColumns** (eai, dm): a key idea as two columns, "good fit" and "poor fit" (K4), each a list of kinds with a check or cross.
- **twoCols** (dm): a slide's two columns and one key line (DM K5).
- **stages** (dm): a slide's stages shown one by one with a "more" button, beside the slide's box or the four-node board (DM S35, a summary).
- **closing** (dm): a component closes (DM K2, K3, K6): its questions or its key line beside the four-node board, whose node gets its check; or the deck's closing quote alone.

### Choice and decision

- **decision** (eai, dm): the kit's main choice type. Graded variants: select, then Check; one try, then the right answer and why. Neutral variants (selfcheck, risk, close): a click answers. Variants: - `single`: one right answer. Three layouts:…
- **warmup** (eai, dm): a warm-up guess (W1), in the decision's one centred panel (kit 0.3.1); any pick is fine and can change. Next after a pick.
- **quiz** (dm): a few rounds, each its own question and options; pick, Check, one try (DM S15B).
- **client** (dm): a client asks, the learner picks a reply, as a chat. A wrong reply gets the client's pushback and the right reply in the strip (DM S17C).
- **caseFile** (dm): the case as a file on the left, the question and answers on the right; after Check the answer slide takes the answers' place (the case folds to its title, a button shows it again).
- **dataTable** (dm): a slide's report table; rounds of questions answered by clicking a row (DM S30). A cell `·` is a "no cost" dot that shows `dotNote`.
- **poll** (dm): one question with no right answer. Variants: `plain` (default, in a panel), `list` (beside the slide's lines), `reflect` (in a panel, as plain; the lesson's last question). `duel: true` = "this or that": two large cards.

### Sort and match

- **sortDeck** (eai, dm): sort cards into piles (Rise-style): one card at a time on a deck, piles below. Drag, click, or keys. Kit 0.2.0, two checks (the default, scored or not): nothing is judged while the cards go down; a placed card can be pi…
- **bpmn** (eai, dm): a process drawn as a BPMN diagram from `content.diagrams`. Variants: - `key`: the diagram with numbered markers and their key (a key idea). - `label`: drag labels onto "Drop here" targets on the diagram. Kit 0.2.0: two …
- **flags** (eai, dm): place flags on a figure card by clicking a field or step (dragging still works). Kit 0.2.0: two checks, as sortDeck (a click on a placed flag sends it back); `mode: "instant"` keeps 0.1.0's per-drop judging. Keyboard: e…

### Boards and explore

- **explorer** (eai, dm): variant `tiles` only: a grid of tiles that open in place; after all are opened, an optional question where the tiles are the answers (one try).
- **bring** (dm): a two-column table, "what you bring" and "what it becomes"; each right cell opens on click. Next after all.
- **revealTable** (dm): a slide's three-column table; the middle cell of a row opens on click. Next after all rows.
- **caseCard** (eai (dm: possible, not yet styled for its light grounds)): the learner's own case, built step by step through the lesson on one card (CRK-21): each step's screen opens the card where it was left, adds that step's fields, Save; the last step files it (kit 0.3.10; from EAI M2 L3'…
- **openTable** (dm, eai): RETIRED for new lessons (Noy, 28 Dec 2026: "delete this kind of screen from the kit"); the code stays only for the finished lessons that use it. "the table that opens", the new look (kit 0.3.7; DM M4 L1 O3, D4, F1; sketch t1 to t3 approved by Noy, 13 Dec 2026). The merge of bring and revealTable (CRK-09) for NEW lessons; the built lessons keep theirs.
- **goalCards** (dm): coloured cards in a row; a click opens the card's line under the row. Next after all.
- **dimensionMap** (dm): a map of icon nodes on a line with a card under the selected one, and a detail view per node (question, values as chips, insight). Next after all are explored.
- **questionTiles** (dm): question tiles, one open at a time; each answered with Yes / No, chips, or read only; a closing line after all.
- **questionCards** (dm): question cards, each marked "I can answer" or "Gap"; the card then shows where the answer lives. One card in focus at a time.
- **checklist** (dm): a slide's list as toggles ("which have you seen?"), then Done and a closing line.
- **builder** (dm): a table filled column by column; one button names the next column ("Add the next column: Goal").
- **funnelCalc** (dm): a funnel counted backwards from the sales the learner sets with a stepper. Next after one change.
- **infographic** (dm): research blocks left, plan elements right, connector lines between them; clicking an element lights its sources. Next after `min` elements.
- **revealGame** (eai, dm): a reveal game for a screen with a lot of text the learner meets for the first time (kit 0.2.11; Noy, 6 Dec 2026: not more reading and not a quiz). One panel inside the lesson frame (between the bar and Previous / Next),…

### Media

- **video** (eai, dm): a film on the chapter photo, blurred and dark (kit 0.2.0: the default ground with no `ground`; `photo: false` = the dark ground alone), the player bar under it (play, time, track with stop markers, speed, CC, volume, tr…
- **podcast** (dm): an audio player with its cover photo; the script, line by line, the line being spoken marked, opens from a Transcript button beside the speed button (kit 0.2.8, Noy, 2 Dec 2026, as in the video player): it opens beside …
- **podcastStage** (eai, dm): the illustrated two-host podcast film on a dark stage, in the three phases of a real podcast (kit 0.2.10; Noy, 3 Dec 2026, `Self- Study/Digital Marketing/M2L2-podcast-illustrated/podcast-stage-proposal.png`). **big** (t…
- **call** (dm): a phone rings; the learner answers; the client's recorded call plays and its lines appear as said. Next when the call ends.

### Workbook and handoff

- **input** (eai, dm): the learner writes in labelled fields with a counter, then Save. Values are kept under store keys for later screens (copy cards, the lesson record).
- **handoff** (eai, dm): sending the learner to the workbook. Variants: - `brief`: what the workbook is, three steps, one screenshot. - (none, "open"): Open workbook (new tab), copy cards of what the learner wrote earlier (Copy, or select
- **workbookStop** (eai, dm): the same workbook panel each time: the workbook picture, the h1, one line, "Open the workbook" (new tab). First visit: Next after the button (honour system). Return visits (`presentation: true`): Next open, the button s…
- **homeStop** (eai, dm): the home practice: a picture, the slide's instructions, a key line, the link (new tab). Next after the link was opened.

### From EAI M2 L3 (kit 0.2.9)

- **highlight** (eai): the learner fills an artifact (a card, a form) from a source by marking the source's own words with drawn highlighters: one marker per open field over the source on lined paper; a stroke follows the pointer (or a click,…
- **spotCard** (eai): two to four finished cards in a row, each with its rows and one tagged field; the learner clicks the card whose tag is wrong, then Check. The right card shows its fix on the tag row; a line under the feedback points on.
- **voices** (eai): "a scene, not a form": the case's real photo fills the stage, a name tag over each person; one person speaks at a time (a bubble with the line and its audio, a ring on the face, the room dimmed); the learner sorts each …
- **gauge** (eai): a few dimensions scored 0, 1 or 2 (or "ask" when the case does not say); a half-circle gauge's needle moves to the sum, a line counts the rows still open, and a time bar stretches as the score drops. When every row has …

### Check and result

- **check** (eai, dm): the final knowledge check: items one at a time, the question as the heading, a click only selects, "Next question" sends it with no feedback. After the last item: the score is set and the screen turns into a read-only r…
- **result** (eai, dm): the lesson's score (DECISIONS.md Option 1; kit 0.2.0): a ring with the score, the pass mark as a tick, the heading, the pass-mark line, Passed / Not passed and a line, then ONE ROW PER CHAPTER with missed scored questio…

### End

- **end** (eai, dm): the closing screen in the films' end-card style: logo, the big line, the status chip (no numbers), the next-step line, the homework link. Previous only, no Next.

### 3. Options (screen.styles)

### 4. Grounds (screen.ground)

### 5. Not in the kit yet

