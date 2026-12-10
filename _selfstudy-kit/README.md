# The self-study kit

The shared code of Wawiwa's code-built self-study lessons: a fixed 16:9 stage (1280 x 720, scaled like a Storyline player), one content JSON per lesson, SCORM 1.2 for Blossom, GitHub Pages for Rise. This folder is the **only place shared code is edited**. A lesson holds its words, its pictures and films, its own look, and a copy of the kit.

Plan and rules: `Desktop\Wawiwa\Self- Study\Self-Study Standard\KIT-PLAN.md` and `STANDARD.md`. Screen types: [CATALOG.md](CATALOG.md). What changed: [CHANGELOG.md](CHANGELOG.md).

## What is in the kit

| Path | What it holds |
|---|---|
| `src/` | the engine (`engine.js`: stage, routing, Next / Previous, scoring, finish), shell (`zones.js`, `menu.js`), state and its SCORM-safe codec (`state.js`), tracking (`tracking/`, SCORM 1.2 and local), the coach (`coach/`, offline tips and the live coach frame), the ghost hand (`ghost.js`), tooltips, drag, the personal path (`adapt.js`), film and audio speeds (`speeds.js`), the lesson's settings (`config.js`, from the lesson's `kit.json`), the card media registry (`media.js`, kit 0.2.11: charts, picture, map, feed, calendar, animation, narration, for any type) |
| `src/templates/` | every screen type of both pilots (EAI M1 L4 and DM M2 L2): see CATALOG.md |
| `src/reveal/` | the reveal game's mechanics, one module each (`bottles.js`, kit 0.2.11): the canvas drawing and the open moment of `revealGame` |
| `src/ui-defaults.json` | the kit's default learner strings (kit 0.2.0), merged UNDER the lesson's `ui` at load: the lesson's words win; a string only a newer kit needs comes from here |
| `src/tokens.css`, `src/fonts.css`, `src/base.css` | tokens (the only hex values), self-hosted fonts, the layout and ground kit. **No rule names a screen id.** |
| `src/review/` | review mode (`?review=1`), the review page (`review.html`), the word counter. Never in the SCORM package |
| `profiles/` | one file per course: its tokens and look, and the options its lessons may choose. `dm.css` (Digital Marketing), `eai.css` (Implementor) |
| `shell/` | `index.html` and `review.html`, filled from the lesson's `kit.json` and content by `kit:sync` |
| `assets/` | the fonts and the Wawiwa logo |
| `tools/` | `check`, `stamp`, `serve`, `test-fit`, `check-overflow`, `walk` (+ `walk-lib`), `test-review`, `shots`, `states` (+ `state-helpers`), `test-coach`, `test-coach-live` (+ `coach-stub.html`), `test-adapt`, `test-lms-origin`, `walk-wrong`, `package-scorm`, the SCORM mock, `sync`, `estimate-time` (kit 0.3.2: each chapter's estimated minutes, from `src/estimate.js`) |

## A lesson on the kit

```
<lesson>/
  kit.json          which kit version and profile, and the lesson's own settings (below)
  kit.lock.json     written by kit:sync: every kit file and its hash
  content/<x>.json  every word the learner sees (a chapter's optional `minutes`: its time in the chapters menu; without
                    it the kit estimates it, kit 0.3.2: node tools/estimate-time.mjs prints the table)
  lesson.css        this lesson's own look, as named options (screen.styles), never by screen id
  templates/        only screen types this lesson invents (none in DM M2 L2)
  tests/            states.mjs (its screen states), walk.mjs (its keyboard walk), check.mjs (its own rules), adapt.mjs (personal path), review.mjs (optional)
  assets/           photos, films, audio
  src/, tools/, index.html, review.html, assets/fonts, assets/logo   the kit's copy: never edit
```

`kit.json` (the DM copy as the example):

```json
{
  "kit": "0.2.0", "profile": "dm",
  "id": "dm-m2l2-lesson", "scormId": "dm-m2l2-selfstudy", "code": "M2L2",
  "content": "content/m2l2.json",
  "storageKey": "wawiwa.dm.m2l2.lesson", "idPrefix": "M2L2_", "port": 8141,
  "hub": { "course": "dm", "lesson": "m2l2" },
  "coach": { "url": "https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m2l2-coach/", "caseKeys": [] },
  "review": { "coachScreen": "S06" },
  "templates": []
}
```

| Field | What it does |
|---|---|
| `kit`, `profile` | the kit version the lesson is synced at, and its course profile (`profiles/<profile>.css`) |
| `id`, `scormId` | the SCORM zip name (`dist/<id>-scorm12.zip`) and the manifest's identifier (`wawiwa-<scormId>`) |
| `code`, `idPrefix` | the lesson code (review page title, the per-browser keys `<code>-speed`, `<code>-review-notes`) and the interaction id prefix (`M2L2_S07_1`) |
| `content`, `storageKey`, `port` | the content file, the localStorage key outside an LMS, the local server's port |
| `hub` | the lesson's page in the team hub: review.html's "Back to the hub" opens `../../self-study-hub/#/<course>/<lesson>` |
| `coach.url`, `coach.caseKeys` | the live coach page (empty: offline tips only; framed only after the live-AI gate in wawiwa-policies) and the store keys of the learner's own case fields sent to it |
| `review.coachScreen`, `review.coachNote` | the screen review.html shows the coach states on, and the line under that row |
| `templates` | the lesson's own screen-type modules (paths from the lesson root) |
| `siblings` | folders next to the lesson whose files the content names as `../<folder>/...` (the old EAI M1 L4 v3 loaded its films from `../eai-m1l4-selfstudy-v2/`; both drafts were archived on 10 Dec 2026 and films now play from Vimeo); the local server maps them. They are not in the SCORM zip |
| `photoManifest` | the lesson's photo record (generator, settings, prompt, seed, crop: STANDARD 1.9); with it a final photo needs no `source` of its own |
| `coach.groundingPack` | the coach pack's grounding file, checked by test:coach |

### Get the kit, update the kit

```powershell
npm run kit:sync
```

It copies `src/`, the profile, `tools/`, the fonts and logo, writes `index.html` and `review.html`, stamps the lesson and writes `kit.lock.json`. It stops if a kit file was edited inside the lesson. To move a lesson to a newer kit, on purpose, then run every test:

```powershell
npm run kit:sync -- --to=0.2.0
```

A fix to shared code is made here, in `_selfstudy-kit`, the version in `package.json` goes up, and each lesson syncs when its owner chooses. A live lesson never changes by itself. `npm run check` fails if a kit file in a lesson differs from its lock, or if `src/` or `tools/` hold a file that is not the kit's.

### The tests (from the lesson's folder)

| Command | What it checks |
|---|---|
| `npm run check` | content, word budgets, dashes, icons, tokens and contrast, image slots, tracking, the score, the coach, the version stamp, no screen id in any stylesheet or kit module, the kit copy unedited, the lesson's own rules (`tests/check.mjs`) |
| `npm run test:fit` | every screen in every state at 1280 x 720 and 1024 x 576 (`-- --all`: wide windows too); the menu; the coach panel (offline, `live=0`) |
| `npm run check:overflow` | every state at three sizes: nothing out of its panel, no overlap, nothing on the nav row (long: run it in the background, or `-- --only=S05,K1`) |
| `npm run check:rules` | the designer's rules with their ids (`tools/check-rules.mjs`): the content lints, then every state at 1280 x 720 (heading gap, empty quarters and bands, the bar and nav row, orphan words, contrast on photos), then one pass with motion on (`-- --layout`, `-- --content`, `-- --only=B2,F3`, `-- --no-motion`). A lesson's package.json: `"check:rules": "node tools/check-rules.mjs"` (kit 0.3.1) |
| `npm run walk` | the lesson's keyboard walk (`tests/walk.mjs`) |
| `npm run test:scorm` | the same walk against a mock SCORM 1.2 API, then a relaunch |
| `npm run test:review` | review mode writes nothing; review.html shows every screen and its slim top line |
| `npm run shots` | a screenshot of every state into `planning/shots/` |
| `npm run test:coach` | the offline coach: no network code, tips, locked on the final check, dock, demo, nothing written |
| `npm run test:coach-live` | the live coach page framed (a local stub, no network): the context message, case notes, fallback |
| `npm run test:adapt` | the personal path, when the lesson has one (its scenario is the lesson's `tests/adapt.mjs`) |
| `npm run test:lms-origin` | after `npm run package`: the zip in a mock LMS on another origin, the real coach page (network) |
| `node tools/walk-wrong.mjs` | a learner who answers wrong everywhere, in a Blossom-like frame: never stuck |
| `node tools/estimate-time.mjs` | each chapter's estimated minutes, the lesson's own `minutes`, and what the chapters menu shows (`--screens`: every screen's weight) |
| `npm run package` | `dist/<id>-scorm12.zip` |

After a change to `content/`, `lesson.css` or `templates/`: `npm run stamp`, then `npm run check`.

## Rules

The rules a lesson must meet are in `Self-Study Standard\STANDARD.md` (Core, with ids); `npm run check` and
`node tools/check-rules.mjs` print the id of each rule they fail. The per-type rules are in `CATALOG.md` (kit 0.3.1: the
stale lines that stood here, the hand only on a type's first screen, wrong cards "marked red, move them" and
"Watch: <question>", are gone). Mechanics the kit keeps that are not rules elsewhere:

- `review.html` has one slim line at the top: "Back to the hub" and "Open as a learner", nothing else.
- Sound effects (the CALL ring) go through `ctx.sound(audio)` (`src/sfx.js`), never `audio.play()`.
- Film and audio speeds (0.5, 0.75, Normal, 1.25, 1.5, 2) are kept for the session.
- Stamp, then check (TST-14): after a change to `content/`, `lesson.css` or `templates/`, `npm run stamp`, then `npm run check`.