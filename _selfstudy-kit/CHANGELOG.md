# Kit changelog

## 0.2.10, 3 Dec 2026: the podcast stage (podcastStage)

Noy, 6 Dec 2026, on the shots: no marks on the seek line (the point ticks are gone), and the time as in the films,
"0:35 / 2:09", not "0:35 of 2:09". The light podcast (`dm2.js` podcast) shows its time the same way now.

Noy approved a new main podcast form on 3 Dec 2026, "the podcast stage" (sketch: `Self- Study/Digital
Marketing/M2L2-podcast-illustrated/podcast-stage-proposal.png`; mock: `work/mock/stage.html` there). A new screen
type, **podcastStage** (`src/templates/podcastStage.js`, registered in `src/engine.js`; CATALOG.md says when to choose
it: "a slide of discussion points or observations > podcastStage"):

- Three phases read from the film's cue file (`media.cues`: `modes`, `points`, `items`, `speakers`): **big** (the
  film fills the stage area), **corner** (the film a 348 x 196 tile at the right with the speaker's name pill and the
  player under it; the stage panel with one tile per point, 4 + 3 for seven; the point being discussed grows into a
  big card over the blurred tiles and shrinks back when its span ends; card to card when there is no gap), **big**
  again for the close. Nothing about the film is typed in the content.
- Driven by the film's `currentTime` only: every animation frame while it plays, and on seek, rate change, pause
  and timeupdate. Right at every speed and after a seek either way; a jump sets the new state at once, only the
  film playing on animates. Motion: the film moves and scales in 0.6 s, a card in 0.45 s, ease-out (FLIP, Web
  Animations API); with `prefers-reduced-motion` a crossfade.
- The player: play, the track with a tick per point (no moving ahead of what was heard until the film was heard
  once), the speed chip (the kit's speeds, kept for the session, as the podcast), CC, and Transcript beside them (the
  cue file's lines, the one being said marked). Captions from the VTT under the stage, never over the card. A lit tile
  is a button that plays from its point; a tile not heard yet is `aria-disabled` and says so. The card is announced
  once per point, politely. The film never plays by itself; Next when it ends.
- Look: `src/base.css`, the `w-ps-` block (every profile); the ground `deep` (`.w-stage[data-ground="deep"]`, the
  template's default); tokens `--wl-ps-*` in `src/tokens.css` (the ground's three colours, the light teal of the
  names, the cream of the sentence, the panel, card and tile glass, the edges and glow); the film's own type, Space
  Grotesk 600 / 700 and Manrope 600, now in `assets/fonts` and `src/fonts.css` (SIL OFL 1.1). The "Watch:" heading
  keeps the film heading's place (y 121), and everything ends above main y 572, clear of Previous / Next.
- Strings: `ui.podcastStage` and `footer.locked.podcastStage` / `footer.need.podcastStage` in `src/ui-defaults.json`.
- `src/review/words.js`: a presenting type (45 words); the points are the film's own cards (the cue file), not counted.
- `tools/check.mjs`: 12c checks a podcast stage's files, its duration against the cue file, the modes, points and
  lines in order, the drawings; three contrast pairs for the new tokens. `tools/lib.mjs`: the tiles blurred behind
  the open card are a backdrop (no "text over text"). `tools/walk-lib.mjs` and `tools/state-helpers.mjs`: the film
  helpers (`fast`, `playUntil`) work on a screen with no stop panel; `tools/walk-wrong.mjs` plays a podcast stage to
  its end as it does a video.

After `npm run kit:sync -- --to=0.2.10`: nothing to change in a lesson that does not use it. A lesson that moves a
screen to `podcastStage` gives it `media { src, poster, captions, cues, duration }` and the film's cue file with its
drawings beside it; a lesson whose own `tests/check.mjs` wants every template's locked line in its content adds
`ui.footer.locked.podcastStage` and `ui.footer.need.podcastStage` there. Proved on a test copy of DM M2 L2 (S26),
not on the live lesson.

## 0.2.9, 3 Dec 2026: four screen types from EAI M2 L3

Noy approved finishing the template: one kit the self-study skill can build any lesson from. EAI M2 L3's own screen
types were sorted into three (the table is in that lesson's `planning/KIT-PORT.md`): already in the kit, general
(moved here), or truly the lesson's own (they stay). Four moved, renamed and with general fields; each CATALOG entry
says when to choose it:

- **highlight** (`src/templates/highlight.js`, from M2 L3's `markNotes`, I1): mark the source's own words with drawn
  highlighters to fill a card; a placement type, two Checks. The marker colours go by the marker's place (`data-tone`
  1 to 6), no longer by the lesson's field ids.
- **spotCard** (`spotcard.js`, from `flagCheck`, H1): click the one finished card whose tag is wrong; one try. The
  lesson's `tiers` field is `tags`.
- **voices** (`voices.js`, from `meeting`, G1): "a scene, not a form", the people of a photo say their lines and the
  learner sorts each into a role. `roles` takes any two (or more) role ids; it was fixed to `pain` and `funds`.
- **gauge** (`gauge.js`, from `gauge`, H4): dimensions scored 0 to 2 or "ask", a gauge and a time bar answer.

Their CSS moved as it was approved from the lesson's `lesson.css` into `profiles/eai.css` (class prefixes `w-hl-`,
`w-spot-`, `w-vc-`, `w-ga-`; layouts `highlight`, `spotcard`, `voices`, `gauge`). `src/ui-defaults.json` has their
locked and need lines and their Check reasons (`checkWhy.highlight`, `checkWhy.spotCard`). `src/engine.js` registers
them. A DM lesson that chooses one adds its look to `dm.css`.

After `npm run kit:sync -- --to=0.2.9`: nothing to change in a lesson that does not use them. EAI M2 L3 is moved
onto them (its four lesson files removed, content renamed: `markNotes` > `highlight`, `flagCheck` > `spotCard`,
`meeting` > `voices`, H1 `tiers` > `tags`); its screens look as before (shots compared before and after the move).

## 0.2.8, 2 Dec 2026: the podcast back to its player, with a Transcript button

Noy: the podcast made for DM M2 L2 S26 (the two-avatar film and the "points as said" panel, 0.2.5 to 0.2.7) is not
good; it does not stay in the kit or the skill, and a new one is coming. `dm2.js` podcast: the audio player with its
cover photo, as in 0.2.0; `media.video`, `points` and `pointsLayout` are gone (code kept in Self-Study
Standard/backups/podcast-dm-2026-12-02). Noy, the same day: the transcript is always there, opened from a button
beside the speed button, as in a video. One Transcript button after the speed chip (`aria-pressed`, `aria-controls`
the script); the script panel is closed at first and opens beside the player (`.d2-podcast[data-tr]`); closed, the
player is centred and larger (cover 240 px high). `dm.css`: the film and panel styles are gone; the pressed button is
filled.

Also (Noy, 2 Dec 2026): a DM film's heading sat too low, pushed down onto the picture by `dm.css`'s CX1 rule (20
Nov, `.w-video-head { justify-content: flex-end; padding-bottom: 16px }`) in every DM film. The rule is gone: the
heading sits high under the bar, as in the template (EAI M2 L3 F4), placed by `base.css`.

Also (Noy, 2 Dec 2026: "a fixed height for the films' heading and for the film's frame"): `base.css` gives the film
frame one size in every state, closed, transcript open or a stop: 699 x 393 at y 204 on the 1280 stage (it was 768 x
432 closed and shrank to 699 x 393 when a panel opened). It only slides left when a panel opens. The heading keeps one
type size in every state (the open / stop overrides, 26.88 px nowrap and 21 px, are gone); a "Watch:" topic longer
than the frame wraps inside the heading block, never moving the frame. Checked on DM M2 L2 V1 in all three states:
heading at y 121, frame at y 204, the player bar clear above Previous.

After `npm run kit:sync -- --to=0.2.8`: a podcast screen's hint or coach tip that says "the transcript is beside the
player" now says "Press Transcript to read along". EAI M2 L3 H3 stays as it is (Noy, 2 Dec 2026): do not sync it
without asking.

## 0.2.7, 1 Dec 2026: the podcast film's caption under its speaker

Noy, on DM M2 L2 S26 (the two-avatar dialogue): "an avatar and under it the sentence it says, beside it the other
avatar and under it what it says". `media.video.captions: "speaker"` puts each caption line under its speaker: the
cue item's `voice` A under the left half of the film, B under the right half (`dm2.js` podcast: the caption carries
`data-voice`; `dm.css`: 45% wide, at the bottom, centred on 25.5% or 74.5%). Made for a film whose two windows
leave a free band under them. Without the field the caption stays centred, as in 0.2.5.

After `npm run kit:sync -- --to=0.2.7`: nothing to change in a lesson. DM M2 L2 S26 uses it.

## 0.2.6, 1 Dec 2026: Back to the hub stays in view

Noy: no way back to the hub from a lesson's overview once the page had scrolled (the slim line "Back to the hub ·
Open as a learner" scrolled away under the sticky header). `src/review/review.css`: `.rv-topline` is sticky at the
top (z-index 11) and the header sticks under it (`.rv-topline ~ .rv-head { top: 36px }`). Review page only; the
lesson and the SCORM package are unchanged. The two pre-kit live lessons (EAI M1 L4 v3, DM M2 L2) got the same line
by hand the same day (commit 8c5ce10). After `npm run kit:sync -- --to=0.2.6`: nothing to change in a lesson.
## 0.2.5, 1 Dec 2026: pictures in the open cards, a podcast with a film, the report table's feedback

From Dor's review of DM M2 L2 ("excellent, the films are very high level; add more films and even a game"). He named
S15 ("text-only cards; vary with charts, drawings, voice") and S26 ("audio only; add visuals, maybe avatars talking").
Noy turned them into template rules on 1 Dec 2026: "every few cards something else, then text again"; a podcast is
never audio alone (two avatars talking, each observation on screen as it is said, with a small chart or picture). A
voice clip on a card that only reads its own line adds nothing (Noy: "what does the voice clip add? does it say
anything that is not written there?"): use a drawing there. Built in the DM copy by the DM session.

- **revealTable `rows[].media`** (optional; `src/templates/dm2.js`, `profiles/dm.css`): once a row opens, a small
  picture sits beside its words (150 x 68; a photo 150 x 72). `{ kind: "chart", points: [n...], label?,
  series?: [{ points, label?, tone?: "teal" | "navy", dashed? }], marker?: { at, label } }` is drawn in SVG from the
  data in the kit's colours (points scaled to the largest value; a marker label past the middle goes one word a
  line, so it never leaves the chart); `{ kind: "drawing" | "photo", src, position? }` is an image file. The words
  stay as they are; the picture is `aria-hidden`; it draws in once when the learner opens the row (the line draws,
  the labels fade in), not on a revisit and not with `prefers-reduced-motion`. A row without media is unchanged.
- **podcast: one component for every course** (`dm2.js`, `dm.css`; the main session asked for one look for DM S26
  and EAI M2 L3 H3, not two):
  - *Medium*: the audio player with its cover, as before, or `media.video { src, poster }`. With a film, the same
    player (play, seek with no moving ahead until heard once, time, speed chip, Next when it ends) plays a 16:9 film
    of the voices in place of the cover, with its caption line inside the picture (from the cue file) and a CC
    button. The film keeps the class `d2-audio`, so the lessons' walks and states find the podcast's media as before.
  - *Points as said*: `points: [{ id, text, visual?, note?, cues?, from?, to? }]` turns the script panel into a
    panel that follows the cues. A point is on while one of its cues plays: `cues` (indices into the cue file's
    items), or `from` / `to` (seconds), or else the cue item's `obs` (1-based, `points[obs - 1]`). Between lines the
    last point said stays on. `visual` takes revealTable's media shape (chart, drawing, photo).
  - *`pointsLayout`*, chosen by the content: `"now"` (DM S26): one card, the current point large with its visual,
    and the line being said when it is not the point itself (B's question). `"board"` (EAI M2 L3 H3, four
    governance corners): every point visible in a grid (2 x 2 for four, otherwise three a row); the current one lights
    up and shows its visual; `note` is a small note on its tile; under the board, the line being said now.
  - Both layouts have a Transcript button that turns the panel into the script and back. Before the first point,
    and with `prefers-reduced-motion`, every point stays readable (the board always; "now" shows the list of points,
    the current one marked, instead of the changing card). A podcast without `points` is unchanged.
- **dataTable, the feedback card in the side panel** (`dm.css`): in the 340px panel the verdict, the text and
  "Next round" shared one row, so the text ran one word a line and the card reached under Next (S30 round 1 wrong:
  bottom 696 against Next's top 657; also in the alignment shots). The button now has its own row under the text,
  which takes the card's width: the card ends at 545 (round 1 wrong) and every round fits.

### What each lesson must do after `npm run kit:sync -- --to=0.2.5`

- **Every lesson**: nothing; `npm run check`. A revealTable without media, a podcast without `points` or
  `media.video`, a dataTable: the same as 0.2.4 except the dataTable's feedback card, which is now under its text.
- **DM M2 L2**: S15 has media on six of its nine rows (three charts, two drawings, a photo). S26 has
  `pointsLayout: "now"`, its seven observations as `points` (each with its visual, lit by the cue file's `obs`) and
  `media.video`, a placeholder film (`assets/video/temp/s26-placeholder.mp4`, the recorded podcast as its sound,
  `temp: true`) until the VEED film of the two avatars arrives.
- **EAI M2 L3 H3** (next): `pointsLayout: "board"`, the four corners as `points` with their drawings, the
  NorthRiver fact as corner 2's `note`, lit by `h3.cues.json` obs 1 to 4; same audio, no `media.video`.

### Tests of 0.2.5

DM copy synced to 0.2.5: shots of S15 (closed, three open, all open), S26 (ready, speed, observation 1, observation
4 with B's question, ended) and S30 (every round, wrong and right). The results of `check`, `check:overflow` on S15,
S26, S30, the full set on the DM copy, and `check` on the A-kit copy are in the DM session's report.

## 0.2.4, 1 Dec 2026: a top caption in full screen

Dor, on EAI M2 L3 (J2's film, every caption placed at the top): "the captions' background in full screen does not
work". In full screen `.w-player-col:fullscreen .w-caption` sets `bottom: 2.4vh` and outranks
`.w-caption[data-place^="top"] { bottom: auto }`, so a top caption had a top AND a bottom and its glass box stretched
over the whole picture (626px tall at 1280x720). New rule in `src/base.css`:
`.w-player-col:fullscreen .w-caption[data-place^="top"] { top: 2.4vh; bottom: auto; }`; the box is the text's height
again (44px). A bottom caption is unchanged; the DM profile's own full-screen caption rule is outranked the same way.
Tested on the A-kit copy (V2), the full-screen rules applied by hand (the built-in browser does not go full screen):
626px before, 44px after.

After `npm run kit:sync -- --to=0.2.4`: nothing to change in a lesson. A lesson still at 0.2.2 reads 0.2.3 first.

## 0.2.3, 30 Nov 2026: Check at the bottom, the wrong ones go back

Noy's notes on EAI M2 L3 D2 (sortDeck), in her words: "the Check button, and the grey text that comes before it, should
be at the bottom, in the middle of the screen, under the categories. After the first try I want the right answers to
stay and the mistakes to go back to their place. Same for the Check button here." Applied to every two-Check type, so
they stay one family: `sortDeck`, `bpmn` label, `flags` (map and line), the decision `fields`. `mode: "instant"` is
unchanged.

- **Check at the bottom, centred** (`src/base.css` `.w-check-dock`, new): the Check button (its locked label, "Place
  every card to continue", is its own text) sits in the footer's row, centred between Previous and Next, on every
  two-Check screen. Before: beside "Show me how" in the head (sortDeck, bpmn, flags line), in the feedback band's row
  (flags map, fields). Under the piles there was no room (a sort's piles already reach the footer's 72px clearance),
  so it docks in the footer's row, the same place on every such screen, aligned with Next (44px, its top at Next's).
  It hides once the screen is done.
- **The first Check: right ones stay, wrong ones go back.** The right items stay where they are (teal, locked); the
  wrong ones leave by themselves, without showing where they belong: a sort's cards back on the deck ("1 of 2": the
  deck holds only those; the feedback card and the piles move back under it), a bpmn label back to the tray, a flag
  off its place (the place free again), a fields row emptied with no red mark (the right rows lock). No red item is
  left to move by hand, and Check locks until every item is placed again. The second Check is unchanged (every item
  to its right place, dashed when the lesson moved it, and why). Focus after the first Check: the deck's card, the
  first label in the tray, the first free flag place, the first emptied row.
- **A pile too tall while the deck holds cards again** (`sortdeck.js` fitColumns, `base.css` `data-tight`): after
  the first Check the piles go back under the deck with their right cards and tags, so a full pile could reach the
  footer (EAI S04: the Steps pile to 679px, over Check). Once dense is not enough, the pile's cards drop their tags
  (`data-tight`); they come back when the deck is empty and the piles move up.
- **`tools/check-overflow.mjs`**: the dock is a full-width row by design; the overlap and "on nav row" checks measure
  its button (centred between Previous and Next), so a block over the button or the button on Previous / Next still
  fails.
- **New ui defaults** (`src/ui-defaults.json`, the lesson's words win): `feedback.wrongBack` "The wrong ones went
  back. Place them again, then Check." (sortDeck, bpmn, flags), `feedback.wrongCleared` "The wrong ones were cleared.
  Choose again, then Check." (fields). `feedback.changeRed` and `checkWhy.red` are no longer read by these types (kept
  for lessons' own templates).

### What each lesson must do after `npm run kit:sync -- --to=0.2.3`

- **Every lesson**: `npm run check`, `npm run walk`, `npm run check:overflow`, and the shots of its two-Check screens.
  A walk or a state script that expects a red item after the first Check (the band's `changeRed` line, focus on a
  red card, a click that takes a red item back before placing it again) must expect the item back on the deck, in
  the tray or its place free, and the `wrongBack` line. A-kit's `tests/walk.mjs` and `tests/states.mjs` are updated
  (S03, S12 in the walk; S03, S04, S05b, S09, S12, S13, S16, S18A in the states).
- **B-kit, DM M2 L2**: S07 (sort, two piles) and S32B (fields) change; nothing in the content.

### Tests of 0.2.3

On the A-kit copy (EAI M1 L4, synced to 0.2.3, its walk and states updated): `check`, `walk`, `test:fit` passed;
`check:overflow` 0 problems on the two-Check screens (S03, S04, S05b, S09, S12, S13, S16, S18A, 180 states, three
sizes; the full run's only other lines are S19B's long-note states, as before). In the browser: each type through
both Checks with wrong items on purpose (the right ones stay, the wrong ones back, Check locked until all are placed,
the second Check reveals; the dock aligned with Next).

- **A lesson's own two-Check templates** (EAI M2 L3: F5 fishbone, H1 stamps, J1 aiFlags already send the wrong ones
  back): move their Check to the dock too (`h('div', { class: 'w-check-dock' }, check)` as a child of the main, not
  `zones.setTool`), so every two-Check screen of the lesson has it in the same place.

## 0.2.2, 30 Nov 2026: keyboard after the first Check, the empty deck, the eyebrow's room

Three kit findings of the alignment pass (Self-Study Standard/alignment/ALIGN-REPORT-A.md, kit findings 1 and 2;
ALIGN-REPORT-B.md, S30 and the S07 false positive).

- **Keyboard after the first Check (WCAG 2.1.1), every two-Check type.**
  - `bpmn` label (`src/templates/bpmn.js`, EAI S05b): the bug. Once every label was down the tray was empty and the
    diagram's places were plain divs, so after a wrong first Check a keyboard learner could not reach a red label:
    Check and Next stayed locked. Now a placed label that can still move (placed, or red) is a button on the diagram
    (`tabindex`, `role="button"`, its name "<place>: <label>", "Not quite." added when red, described by the new
    `ui.drag.placedHelp`); Enter or Space takes it back to the tray, where 1 to n and Enter place it, as before the
    Check (the live line says `ui.drag.takenBack`). After the first Check focus is on the first red label; the
    feedback strip (aria-live) says "Not quite. Try again." and the lesson's red line. The diagram is a named group
    in this variant (an image hides its children from screen readers).
  - `flags` (`src/templates/flags.js`): the places were buttons already, but focus was lost on the locked Check after
    the first Check. Now focus goes to the red flag's place; a place's name says which flag sits on it and "Not
    quite." when red; taking a flag back keeps focus on that place and says `ui.drag.takenBack`; with every flag
    down and a red one left, focus goes to it.
  - `sortDeck` (`src/templates/sortdeck.js`): focus was on the first red card already; after moving one, focus now
    goes to the next red card (before: the card just moved), then Check.
  - decision `fields` (`src/templates/decision.js`): focus was on the first red row's select already; a red row's
    select now has `aria-invalid="true"` until it changes.
  - New ui defaults (`src/ui-defaults.json`, the lesson's words win): `drag.placedHelp` "Press Enter to take it
    back, then place it again.", `drag.takenBack` "Taken back: {item}. Choose a place for it.".
- **The sort's empty deck is hidden** (`src/base.css`, `.w-sdeck:has(> .w-deck-stack[data-done="true"])`:
  `visibility: hidden`). Once every card is down the feedback card and the piles move up into the deck's place (by
  design, 0.2.0); the empty deck box was still measured, so `check:overflow` reported "overlap: w-sdeck / w-float"
  and "w-sdeck / w-drops" on every checked and done state of a sort. The deck's help line and live region moved out
  of it (beside it in the main), so they still work for a placed card that moves. `tools/check-overflow.mjs` skips
  hidden blocks as before (comment added); a deck that still holds cards, and every other block, is measured as
  before.
- **The eyebrow's room** (`profiles/dm.css`). 0.2.0's pill is 5.5px taller than 0.1.0's box (34.8 against 29.3), so
  every heading under an eyebrow had moved 5.5px down onto what follows (DM M2 L2 S30: the heading touched the
  table). `.d-head > .d-eyebrow { margin-top: -5.5px }`: over a heading at the top of a screen the pill grows up
  into the free space, and the heading and the content keep their 0.1.0 places on every DM screen with an eyebrow
  (O3, S05, S06, S11, S14, S15, S17, S26, S28, S30, S32, S35 in DM M2 L2: heading 67.4 to 109.2, as in 0.1.0). The
  report table (`dm2-data`) also starts at 120px instead of 114 (5px under the heading in 0.1.0, 11px now). The pill
  in a panel's flow (the poll, the home practice) is unchanged: nothing can sit on it there. The EAI profile has no
  eyebrow pill over a heading that 0.2.0 changed.
- CATALOG: the keyboard after the first Check (sortDeck, bpmn, flags), the empty deck.

### What each lesson must do after `npm run kit:sync -- --to=0.2.2`

- **Every lesson**: `npm run check`, `npm run walk`, `npm run check:overflow`. Nothing in the content must change.
  A walk that expects focus on the card just moved after a red sort card moves (instead of the next red card) or
  on Check after the first Check of a flags screen needs its expectation updated; A's and B's walks do not.
- **A-kit, EAI M1 L4**: `tests/walk.mjs` can now drive S05b through both Checks by keyboard (its note says the
  red label could be moved with the mouse only: put one label on a wrong place on purpose, as on S03). The 54
  "w-sdeck / w-float" overlaps of S03, S04, S09, S16 are gone.
- **B-kit, DM M2 L2**: **remove the lesson option `table-low`**: delete `"styles": ["table-low"]` on S30 and its
  rule and its note in `lesson.css` (the kit now places the table: with the option left in, the table sits at 124px,
  4px lower than needed, still clear of the band). The 12 S07 overlaps are gone.
- **C, EAI M2 L3**: nothing beyond the tests (profile eai: the eyebrow change does not apply; D2's sort gets the
  hidden empty deck and the keyboard focus).

### Tests of 0.2.2

On scratch copies of the A-kit and B-kit lessons (outside wawiwa-activities, synced to 0.2.2; B's copy without
`table-low`):
- Keyboard only (a test script of Tab, Shift+Tab, digits, Enter and arrow keys, no clicks), one or two items wrong
  on purpose, through both Checks: EAI S05b (bpmn label), S03 (sort), S12 (flags map), S13 (flags line), S18A
  (fields); DM S07 (sort), S32B (fields). All passed: after the first Check focus on the first red item (its name
  ends "Not quite."), the feedback strip's live text "Not quite. Try again." + the red line, Check and Next locked;
  every red item moved by keys; Check open; the second Check unlocks Next; no console errors. S05b: Enter on the red
  label took it back to the tray with focus on it, and placing it right sent the other red label back to the tray
  with focus on it, then Check.
- `walk` (the lessons' own): passed on both copies (A: O1 to END, S03 and S12 through both Checks; B: S07 through
  both Checks).
- `check:overflow`: B copy 504 states, **0 problem states** (was 32, then 12 on S07). A copy 582 states, **9**: S19B's
  three "every note full" states at 3 sizes ("text off stage", the copy cards' ellipsis by design, as in
  ALIGN-REPORT-A); the 54 sort-deck overlaps are gone. Real overlaps are still caught: the piles moved up onto a
  deck that still holds cards (a test rule on the B copy) gave "w-sdeck / w-drops" and "w-float / w-drops" on all 15
  S07 states at 3 sizes.
- Eyebrow: every DM M2 L2 screen with an eyebrow over a heading measured at 1280 x 720: the heading at 67.4 to 109.2
  (0.1.0: 67.3 to 109; 0.2.1: 72.8 to 114.6); S30's table 10.8px under the heading (0.2.1: -0.6). Shots of S30's
  seven states without `table-low`: the heading clear of the table.
- `check`: passed on both. `test:fit` (B copy): 2 failures, S33 "long-term goals" at two sizes (the known poll
  failure, unchanged).

## 0.2.1, 29 Nov 2026: a narrower opener card

- `src/base.css`: the numbered or icon opener card (`data-kind="numbered"`, the B opener) is 700px wide instead of 900px, and its h1 is 54px instead of 68px (two lines). The square, label and lead are unchanged. The right ~45% of the photo now stays clear for the photo's subject. Noy approved it on 29 Nov 2026, after M2 L3's openers hid their subject in 3 of 10 photos.
- CATALOG, opener: the photo's subject must sit on the side away from the card (`photo.place`). Check the original photo.
- Every lesson: `npm run kit:sync -- --to=0.2.1`, then look at every opener (shots). A long opener title may now take three lines: shorten it.

## 0.2.0, 29 Nov 2026: alignment to DECISIONS.md

The kit side of the alignment (Self-Study Standard/alignment/CHANGES-PLAN.md section 1, K1 to K13, with Noy's
decisions of 29 Nov 2026, including her change of the tries rule the same day). A lesson moves on purpose:
`npm run kit:sync -- --to=0.2.0`, then every test. Lessons on 0.1.0 content still render; the differences each lesson
will see are listed per lesson below.

### What changed in the kit

- **K1 Chapter opener, B's look for every profile.** DM's opener (the dark card with a big number, `screen.number`, or
  an icon square, `screen.squareIcon`; the label above the title; the icons in a quiet row) and the photo-aware
  placement (`photo.place`: the card on the calm side, the veil dark on that side only, the photo sharper) moved from
  `profiles/dm.css` into `src/base.css`. B's look is the default in CATALOG. Titled stops (`points[].title`) and the
  statement opener still work. The EAI option `opener-left` still works and is **deprecated**.
- **K2 Film heading.** `video.js`: a heading in the form "Watch: <question>" gets "Watch:" in bold and the question
  regular, 26 px / 500, on one line (from EAI M2 L3's templates/film.js and lesson.css). Only when the heading has
  that form: a film with no question keeps its plain heading ("Watch the video"); a question is never required, and
  films without stops are normal. `guidingQuestion` / `guidingLabel` still work; CATALOG now says the question
  goes in the h1.
- **K3 Film ground.** A video screen without `ground` now stands on the chapter photo, blurred under the dark veil
  (`ground: darkblur` by default). `photo: false` still removes the photo.
- **K4 Eyebrow.** DM's `.d-eyebrow` (an 8 px tinted box) is now A's pill (rounded, `--wl-keypill-bg`, teal ink; on
  the dark blur aqua text on a light veil).
- **K5 Never uppercase.** `text-transform: uppercase` and the letter-spacing went from every small label in
  `base.css` (K4 captions, the proof card's eyebrow, K1's figure labels and source cards) and `dm.css` (box labels,
  "TRANSCRIPT", the case-file kicker, the reveal table's heads, chat names, the funnel's stage names); 14 px labels
  went to 15 px.
- **K6 Result screen = Option 1, with or without a final check.** `result.js`: passed = the lesson's score at or
  over the pass mark (or passed for good already). The missed list is ONE ROW PER CHAPTER with missed scored
  questions ("Chapter 3 · HR demo" over "2 missed", with "Review Chapter 3", which opens the chapter's first screen
  with "Back to the check"). No per-question stems: `screen.missed` is no longer read for the rows. No retake
  button and no retake icon (the chip has a check when passed, nothing otherwise). The chip words come from the
  content (`passed.chip`, `notPassed.chip`). `screen.from` is optional. `passNote`, `instruction`, `ringAlt` and the
  verdict lines get `{pass}` (with `{x}`, `{n}`, `{p}`). The end screen reads passed the same way.
- **K7 Podcast cover.** `dm2.js` podcast: `screen.cover { src, position, alt }` shows the talk's photo over the
  player (from EAI M2 L3's templates/pod.js); CSS `.d2-pod-cover` in `base.css`. No cover: the player as before.
- **K8 Feedback under the answers.** quiz, client, caseFile and dataTable: the feedback card is inside the panel,
  right under the answers, in the flow (no more floating at the bottom); quiz and client's "Next round" / "Next
  question" is the card's action. The podcast's line sits under the player and the home practice's under its
  button. `feedbackBottom` (sortDeck) is gone: the option is read as nothing, and `check` warns. Not moved: the
  poll (in its panel the duel's lines pushed the panel under the bar) and the neutral screens that show no visible
  line (their band holds the hint for screen readers only).
- **K9 Radio discs.** dm2's options (quiz, client, caseFile) and the final check's choice items show a radio disc
  (empty, a navy dot when chosen, the check or the cross once answered), no A / B / C letters. Letters stay ONLY in
  decision `fields`, where they tie the cards to the selects.
- **K10 Chapters menu scrolls** (`.w-chapters`: Help and Start over stay in view with 11 chapters).
- **K11 Tries (Noy, 29 Nov 2026, replacing the brief's tries rule).**
  - Choice questions (decision single, multi, pair, rounds, fill, metric, cases; quiz, client, caseFile, dataTable;
    the explorer's question; film stops; check items): ONE try, unchanged. A wrong answer shows the right answer and why.
  - Placement types (sortDeck, bpmn `label`, flags `map` and `line`, decision `fields`): TWO CHECKS, scored or not,
    and nothing judged while placing. The learner places everything (a placed card can be picked up and moved
    again); Check stays locked until all is placed ("Place every card to continue"). The first Check marks the wrong
    placements red, without showing where they belong ("Not quite. Try again." + "Move the red ones, then Check
    again."), the right ones stay; Check locks until every red one was moved ("Move the red ones first"; the lesson's
  own `ui.checkWhy.red` wins: A and B say "Change the red ones first"). The second Check moves everything to
    its right place (dashed when the lesson moved it) with the why line. All right at the first Check: done.
  - Scoring: only the FINAL answer counts. The one matching (or choice) interaction is sent once, with the
    placements at the deciding Check; no retry is sent.
  - `"mode": "instant"` on sortDeck, bpmn label or flags keeps 0.1.0's per-drop judging (each drop judged at once,
    two drops per item, tracking the first drops plus a retry); `check` warns. `screen.attempts` is no longer read.
  - `decision cases` stays a choice per case (one try per case): it picks a mistake for a case, it places nothing.
- **Demo hand.** The ghost hand plays by itself only on the FIRST screen of each interaction type in lesson order
  (the slice). Every later screen of that type shows "Show me how" from the start and plays it on demand.
  `screen.ghost.auto` (true or false) overrides. The sort's hand still drags the card toward the piles and stops above
  them (it places nothing).
- **K12 Lints** (`tools/check.mjs`, WARNINGS only): a heading ending in "."; "Not passed yet"; "retake" in learner
  text; `lockedNext`; a locked label other than "Choose one first"; `text-transform: uppercase` in a stylesheet the
  lesson loads (not the review tools); `feedbackBottom`; plus `mode: "instant"`, `attempts`, `tries`, a result's
  `missed`, `ui.feedback.oneMoreTry`.
- **New ui defaults** (`src/ui-defaults.json`, merged UNDER the lesson's ui at load: the lesson's words win; packaged by
  `npm run package`): `feedback.tryAgain` "Not quite. Try again.", `feedback.changeRed` "Move the red ones, then
  Check again.", `checkWhy.one` and `dm.chooseFirst` "Choose one first", `checkWhy.place` "Place every card to
  continue", `checkWhy.red` "Move the red ones first", `result.chapterRow` "Chapter {c} · {title}", `result.missed`
  "{n} missed", `result.review` "Review Chapter {n}", `result.passed` / `result.notPassed` "Passed" / "Not passed".
- Also: a wrong line without its own verdict now says `ui.feedback.wrongPrefix` ("Not quite."); `oneMoreTry` is read
  only by mode "instant". The engine gives templates `ctx.scoredDetail()` (each scored question with its screen,
  chapter and first answer).

### What each lesson sees on sync, and what it must do

**A-kit, EAI M1 L4** (`enterprise-ai-implementation/eai-m1l4-selfstudy-kit`, profile eai)
- Look: the sorts S03, S04, S09, S16, the labels S05b, the flags S12 and S13 and the rows S18A change behaviour:
  place all, then Check, two checks, nothing judged per drop; each sends only its final answer. A Check button sits
  beside "Show me how" (S12's under the map, beside its feedback card). The hand plays by itself only on the first screen of its type (O2, S02 input, S03 drag,
  S05b label, S07 open, S12 flag, S19B copy); S04, S09, S16 and S13 show "Show me how" instead. S21's items have radio discs
  (no letters); S18A keeps its letters. S21R: one row per chapter, no retake icon. Uppercase labels (K1's figure
  labels and source cards, K4's captions, S15's proof label) are sentence case. Films V1, V2: the ground is
  unchanged (A sets `ground`); the heading changes only when the content is "Watch: ...".
- New or changed fields: `squareIcon` + `photo.place` on openers (B look); "Watch: <question>" in a film's h1;
  `ghost.auto`; `mode: "instant"` (not needed).
- Must do: pass mark 70 (A1); the A2 to A13 content steps of CHANGES-PLAN section 2; delete every `attempts`
  (no longer read); drop `lockedNext`; remove `opener-left` when W4 and W6 move to B's look; delete S21R `missed`
  (not read); update `tests/walk.mjs` and `tests/states.mjs` for the two-check flow on the eight placement screens
  (the walk's per-drop steps and its expected verdicts change) and for S21's radio discs; then every test.

**B-kit, DM M2 L2** (`digital-marketing/dm-m2l2-lesson-kit`, profile dm)
- Look: S07 (sort) and S32B (rows) change behaviour: two checks, final answer only; S07's feedback card moves from
  the bottom (between Previous and Next) to under the deck, and the piles move up once the deck is empty. The
  eyebrows are A's pill. Uppercase labels go (Transcript, case-file kicker, chat names, funnel stage names). Radio
  discs on S15B, S17C, S20, S22, S24 and CHK. The feedback of S15B, S17C, S20, S22, S24 and S30 sits inside the
  panel under the answers ("Next round" / "Next question" in the card). The podcast's notice sits under the player,
  S36's under its button. CHKR: one row per chapter, no retake icon. The hand plays by itself only on the first
  screen of each type (O3 rows, S05 tiles, S06 cards, K1 explore, S07 drag, S11 goals, S17 builder, S32 elements,
  CALL call); S15 (rows, after O3) gets no demo, as its template shows no "Show me how" button. Films: the ground
  changes only on a film whose `ground` is removed (B4).
- New or changed fields: `cover { src, position, alt }` on S26 (K7, B5); "Watch: <question>" in the film h1s (B4);
  `feedbackBottom` no longer read.
- Must do: pass mark 70 (B1) and the B2 to B11 content steps; delete `feedbackBottom` on S07 and `attempts` on
  S11B and S32B; set `ui.dm.chooseFirst` to "Choose one first" (B7) or delete it (the default says it); delete
  CHKR `missed`; update `tests/walk.mjs` and `tests/states.mjs` for S07 and S32B (two checks), for the band
  action buttons of S15B, S17C and S30, and for the radio discs; run `check:overflow` on S07, S15B, S17C, S20,
  S22, S24, S30 (the card in the panel); then every test.

**C, EAI M2 L3** (`enterprise-ai-implementation/eai-m2l3-selfstudy`, profile eai)
- In the same sync: **drop `templates/pod.js` and `templates/film.js` from kit.json `templates`** (the kit now does
  both: with pod.js left in, the podcast shows two covers). C's `.m-pod-cover` and its film heading rules in
  lesson.css can go too (the kit's `.d2-pod-cover` and `.w-video-head .w-instruction[data-lead]` match them).
- Look: **D2 becomes two checks** (it is a sort: place all, Check, the wrong ones red, Check again, then the right
  places); its first drop is no longer judged, and only its final answer is sent. The chapters menu scrolls (11
  chapters, Help and Start over reachable). The hand plays by itself only on the first screen of each type.
- New: `result.js` can be used with no final check (no `from`): the lesson's score, one row per chapter with
  misses, "Not passed" from the content.
- Must do: kit.json `"kit": "0.2.0"` (the sync's `--to` writes it); remove the two templates above; update its
  tests for D2's two checks; C still has "Not passed yet", "Choose first", float feedback on H1 and H4 and uppercase
  labels in its own code: check now warns on them.

### Tests of 0.2.0

There is no fixture lesson in the kit. The release was tested on two scratch copies of the A-kit and B-kit lessons
(outside wawiwa-activities, synced to 0.2.0, pass mark set to 70 and a few fields changed to exercise the new
features). Results:
- `check`: passed on both (with the new alignment warnings).
- `test:fit` (both sizes): DM copy 1438 checks, 4 failures, S33 "long-term goals" (the known 0.1.0 failure, the poll
  is unchanged) at two sizes and, before a fix, S22's answer view; after the fix S20, S22, S24 pass. EAI copy: every
  state passes up to S21R, then the lesson's own `tests/states.mjs` stops: it clicks a per-item review link
  (`[data-screen="S14"]`) that 0.2.0 replaced by one row per chapter.
- `walk` (EAI copy): passes O1 to K1, then stops at S03, the first placement screen: the lesson's walk drives the
  0.1.0 per-drop flow. `test:review` (EAI copy): passed, the package check included.
- Screenshots of every changed template: `Self-Study Standard/alignment/kit-020-shots/` (35 states).
The lessons' own `tests/walk.mjs` and `tests/states.mjs` describe the 0.1.0 flows of the placement screens and the
result's per-item links: each lesson updates them when it syncs.

## 0.1.0, 29 Nov 2026: pass mark 70

- The standard pass mark is now 70, passed or not passed (Noy, 29 Nov 2026). `tools/check.mjs` fails a lesson whose
  `completion.passMark` is not 70. Lessons synced before this date (DM M2 L2 kit copy, EAI M1 L4 kit copy) still hold
  80 and move to 70 in the alignment step; their next `kit:sync` makes `check` ask for it.

## 0.1.0, 26 Nov 2026: sound effects and the sound button

- New `src/sfx.js`, `ctx.sound(audio) -> { play, stop }`: a template's sound effect sounds only on its own screen
  (stopped when the screen goes), starts on the learner's first click or key when the browser refused it on arrival
  (Chrome's autoplay rule; before, the CALL ring was then lost for good), and never plays in a review thumbnail.
- New: the sound button in the top bar (zones.js `.w-bar-sound`, after the coach launcher): a 44 px speaker toggle,
  `aria-pressed` (pressed = muted), its name `ui.sound.mute`, the tooltip `ui.sound.unmute` while muted. Shown only
  on a screen with a sound effect. The choice is the lesson state's `m` (suspend_data and localStorage): it holds for
  the session, after a relaunch and through Start over. Films and the podcast keep their own volume.
- The CALL template (dm2.js) uses it for its ring.

## 0.1.0 (23 Nov 2026)

First version, KIT-PLAN.md step 1. Built from DM M2 L2 (`digital-marketing/dm-m2l2-lesson`, the newer lesson), with what only EAI M1 L4 v3 had.

- Engine, shell, state, tracking, coach, ghost hand, review mode and every template of both pilots, in one place. The lesson-specific values (content file, storage key, id prefix, coach page, port, SCORM ids) moved to the lesson's `kit.json` (`src/config.js`, `tools/kit.mjs`).
- `src/base.css` = EAI v3 `frame.css` (full screen, the new Play button) + `fx8.css` + `v2.css`, with no screen-id rule: the title screen's rule keys to its template; `case-heading` (EAI QH1, DM S11B) is an option.
- `profiles/dm.css` (DM M2 L2's `dm.css` and its three accent tokens; S35's rule is the option `compact`) and `profiles/eai.css` (EAI v3's screen-id rules as options: rise-line, rise-rows, opener-left, tree-glow, soft-panel, stack, stack-bridge, stack-pair).
- New: `screen.styles` (options by name), `stage[data-template]`.
- New: the score from the scored questions along the lesson, pass mark 80, one attempt, no retake (`completion.retake` brings it back); `completion.scoredScreens` optional; the end screen passes in a lesson without a final check.
- New (Noy, 23 Nov 2026: "Show failed"): a finish under the pass mark reports `lesson_status` failed with its score; passed stays sticky; before the finish it is incomplete; `cmi.core.exit` stays suspend. (`completion.retake` true keeps the old incomplete.) `completion.statusWhenNotPassed` is no longer read.
- New: film and audio speeds 0.5, 0.75, Normal, 1.25, 1.5, 2 (`src/speeds.js`, the video player and the podcast).
- New: review.html's slim top line (Back to the hub, Open as a learner).
- New: `kit:sync` (copy, shell pages, stamp, `kit.lock.json`); `check` fails on an edited kit file, an extra file in `src/` or `tools/`, a screen id in any stylesheet or kit module, a style option no stylesheet defines, a lesson with no scored question.
- Generic: the EAI lesson record (S22's download) and the case card read their screen ids and store key from the content (`screen.record`, `screen.caseKey`); the S19 state migration is `lesson.renamedScreens`.
- EAI M1 L4 on the kit (step 3, 23 Nov 2026): `profiles/eai.css` gets A5 for the whole profile (the body 32 px under the heading block; the context line over a heading as a tag); the result screen's pass-mark line (`.d-pass-note`, A6) moves to the base; kit.json `siblings` (files of a neighbour folder, served locally), `photoManifest`, `coach.groundingPack`; the EAI tests made lesson-agnostic (`test-coach`, `test-coach-live`, `test-lms-origin`, `walk-wrong`; `test-adapt` runs the lesson's `tests/adapt.mjs`); `check`: a screenshot (an image with a `source`) needs no "no text" rule, a locked coach screen needs no opening line, the score counts version a of a check item.
- Kit fixes found on EAI: `walk-wrong` picks as many answers as a multi-select asks for; `package` warns when content files from a sibling folder cannot go into the zip; the EAI profile's coral text token `--wl-coral-text` (contrast).
- Tools split: `walk-lib.mjs` (helpers) + the lesson's `tests/walk.mjs`; `state-helpers.mjs` + the lesson's `tests/states.mjs`; the lesson's own check rules in `tests/check.mjs`.
