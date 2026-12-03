# M2 L3's own screen types and the kit (3 Dec 2026, kit 0.2.9)

Noy approved finishing the template: one kit the self-study skill can build any lesson from. Each of the lesson's
26 files in `templates/` (and its `lesson.css` blocks) was sorted into:
**(a)** already in the kit: the lesson copy goes; **(b)** a general interaction: moved into the kit as a kit type;
**(c)** truly this lesson's own: it stays.
(b-next) marks general types left in the lesson for now, with the reason; move them when a second lesson needs them.

| File | Screens | Class | What happened / why |
|---|---|---|---|
| markNotes.js | I1 | **(b)** | Kit type **highlight**: mark the source's words with highlighters to fill a card. Marker colours by place, not by field id. |
| flagCheck.js | H1 | **(b)** | Kit type **spotCard**: click the one finished card whose tag is wrong. `tiers` > `tags`. |
| meeting.js | G1 | **(b)** | Kit type **voices**: "a scene, not a form"; `roles` takes any role ids (was fixed to pain / funds). |
| gauge.js | H4 | **(b)** | Kit type **gauge**: dimensions scored 0 to 2 or "ask", a gauge and a time bar. |
| film.js | (none) | **(a)** | The kit's video sets "Watch:" in bold since 0.2.0; the file was no longer registered. Removed. |
| pod.js | (none) | **(a)** | The kit's podcast has the cover photo since 0.2.0; no longer registered. Removed. |
| stamps.js | (none) | retired | The old H1 (stamping documents); replaced by spotCard (Dor's note 3, 1 Dec 2026). Removed with its CSS; in git history. |
| workedCard.js | (none) | retired | The old I1 (table with dropdowns); replaced by highlight (Noy, 2 Dec 2026). Removed with its CSS; in git history. |
| pairPlus.js | C2, E2 | (c) | A small wrapper over the kit's decision pair: the last situation also becomes a done box, and an inline link in the heading. Could be a kit option of `pair` later. |
| whys.js | F1, F2 | (b-next) | The 5-Whys shaft: a general root-cause tool. Stays for now: it shares the lesson's motion classes (`m-enter`, `m-shaft`, `m-card-field`...) with other lesson screens, so moving it means moving those too. |
| fishbone.js | F3, F5 | (b-next) | The Ishikawa diagram (learn + drag causes onto bones): general. Stays for now, same reason (`m-enter`, `m-fade`, `m-draw`, `m-flow-key`). |
| aiFlags.js | J1 | (b-next) | Review an AI draft by dragging flags onto the fields that need a fix: general, close to the kit's `flags`. Stays: it is tied to the lesson's card fields and its prompt panel. |
| tiers.js | H0 | (b-next) | Levels on an open-to-closed scale, each with a drawing: general presentation. Stays: its drawings are the lesson's art. |
| flowCompare.js | C1 | (b-next) | Two flows side by side, a tool added to the broken one: general. Uses the lesson's art. |
| gate.js | C0 | (c) | Slide 5's three ideas, one at a time, with the lesson's drawings. |
| reveal.js | E3 | (c) | Slide 8's spotlight parts opened in order; close to the kit's `stages` and `keyParts`. |
| tools3.js | F0 | (c) | Three tools with their small diagrams (the lesson's art); the kit's `keyParts` with drawings. |
| categories.js | D1 | (c) | Slide 6's five categories with photos, Process Redesign first. |
| guide.js | E1 | (c) | The use-case library: steps, its silent recording, "Open the library". |
| prep.js | O3 | (c) | "Before you start": the people of Lesson 1 and the pain the learner follows. |
| tenCards.js | B3 | (c) | Ten pains become ten cards (the lesson's idea in motion). |
| card.js | E4, G2, H5, I2 (and B3 through tenCards) | (c) | The learner's Opportunity Card built across the lesson (the stepper, the folder). |
| cardsPdf.js | I2, K1, END | (c) | The cards file (fillable PDF, made in the browser). |
| closing.js | K1, K2, K3, K4 | (c) | The closing chapter: the file hand-off, the self check, the bridge to Lesson 4. |
| endCards.js | END | (c) | The kit's end screen with the home practice in the cards file. |
| art.js | (helper) | (c) | The lesson's line drawings, used by its own types. |

Checked after the move: the 26 states of F1, F2, F3, F5, G1, H1, H4 and I1 are pixel-identical before and after
(`check` passed; walk and test:fit: see the session report).
