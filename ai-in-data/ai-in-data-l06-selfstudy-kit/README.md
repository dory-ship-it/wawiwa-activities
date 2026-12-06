# AI in Data, Lesson 6: the Mission Guide on the self-study kit (version B for Talia)

## בקצרה (עברית)

- מה זה: מדריך המשימות של טליה לשיעור 6, אותו טקסט בדיוק, בעיצוב של ערכת הלימוד העצמי (kit 0.2.3, פרופיל eai). זו גרסה ב' להשוואה מול גרסה א' (`ai-in-data/ai-in-data-l06-mission-guide/`).
- התנאי של טליה: הטקסט, השאלות, התשובות, הסדר והמספרים נשארים בדיוק כמו שהם, והיא מאשרת לפני שזה עולה לסטודנטים. לכן הדף הזה לא מוטמע ב-Rise עד שהיא מאשרת.
- ההוכחה: `PARITY-REPORT.md` בתיקייה הזו. 403 מתוך 403 קטעי הטקסט שלה נמצאים בתוכן, באותו סדר. המילים היחידות שלנו הן 11 הטיפים של המאמן (`planning/coach.json`), והן רשומות בדוח בנפרד.
- המראה (הערות של דור מ־3 בדצמבר 2026): העיצוב הוא של הערכה של נוי ולא של הדף של טליה. טקסט גדול (22 פיקסלים, כותרת 42), דפי Learn ו-Close על רקע כהה, דפי עבודה על רקע בהיר, כפתורים וכרטיסים של הערכה.
- בפנים, כמו בשיעור 4: כפתור מסך מלא בכל מסך; המשחק שלה נפתח בתוך השיעור; המאמן מופעל לבדיקה (טיוטה, טליה לא אישרה); אפשר להריץ את הסרטונים קדימה.
- אין ציון: במדריך של השיעור הזה אין שאלות עם מפתח תשובות (חלקי ה-Check שלה הם Reveal), ולכן אין בשיעור שאלה עם ציון. בדיקת הערכה (`npm run check`) מדווחת על זה כשגיאה, ולא הוספנו שאלה משלנו כדי להעלים אותה. ראו "For the kit's owner".
- שינוי תוכן: לא עורכים את `content/l06.json` ביד. התוכן נבנה מהדף של טליה (`npm run build`). אם טליה משנה משהו, מעדכנים את גרסה א' ובונים מחדש.
- קבצים: כל שם קובץ שהיא כתבה בהדגשה הוא כפתור הורדה (לכולם יש קובץ סטודנט).

## What this is

Talia's Lesson 6 Mission Guide (`ai-in-data/ai-in-data-l06-mission-guide/index.html`, version A) carried word for word onto the self-study kit: 72 screens in 11 chapters (Start Here, Missions 1 to 9, Close), her 17 Reveal parts, her 24 Learn cards, her 12 turns of real runs (You / AI, excerpt / Diagnosis / Recovery prompt), her diagram (her own drawing, unchanged), her 11 "Stuck?" lines, 1 film (M5 · Design the Metric System (3:20)), 27 download buttons for the 5 student files she names, and her game opened inside the lesson (M5S05).

Her condition (binding): the text, the questions, the answers, the order and the numbers stay exactly as they are, and she approves before learners see it. Nothing here goes into Rise before her approval.

The same builder, template, stylesheet and tests serve Lessons 6 and 8 (`ai-in-data-l06-selfstudy-kit`, `ai-in-data-l08-selfstudy-kit`): a change to one of those files is copied to the other folder. What is a lesson's own is in `planning/lesson.json`, `planning/films.json`, `planning/coach.json`, `planning/breaks.json`, `kit.json`.

## How it is built

| File | What it is | Edit it? |
|---|---|---|
| `planning/lesson.json` | What is this lesson's own: her page, her student files, her game's live page, the record's file name. | Yes |
| `planning/build-content.py` | Reads her page and writes `content/l06.json`. Splits a long part over several screens by the measured height of each block (`planning/heights.json`). Holds no lesson text. | Yes, for layout. Never to change words. |
| `content/l06.json` | The lesson's content. Generated. | No. Run `npm run build`. |
| `templates/guide.js` | The lesson's template: `gPage` (a page of her guide) and `video` (the kit's film player opened for free seeking), plus the full-screen button and the game layer. It holds no learner text. | Yes |
| `planning/coach.json` | The coach: the live page's address and our 11 offline tips. The only learner words that are not Talia's. | Yes; never mix with her text |
| `planning/coach-notes.py` | Writes the live coach's screen notes and grounding pack from the content, for the Practice Studio pack `aiid-l06-coach`. | Yes |
| `lesson.css` | The look of the template. Kit tokens only. | Yes |
| `planning/ui.json` | The kit's interface strings (buttons, menu, film player). | Yes |
| `planning/films.json` | The film: file, poster, captions, length. | Yes |
| `planning/breaks.json` | Screen breaks set by hand, if any (none today: the file is not there). | Yes |
| `planning/heights.json` | The measured height of every block, for the builder. Written by `node tests/fit-report.mjs --blocks --write --fresh`; run it, then `npm run build`, after any change of look. | No (generated) |
| `tests/parity.py` | The gate. Proves every text node of her page is in the content in her order, and that the content has no learner text that is not hers. Writes `PARITY-REPORT.md`. | Only to make it stricter |
| `tests/walk.mjs`, `tests/states.mjs`, `tests/check.mjs`, `tests/fit-report.mjs` | Keyboard walk of all 72 screens, every screen state for the layout tests, the lesson's own rules, page heights. | Yes |
| `src/`, `tools/`, `index.html`, `review.html`, `kit.lock.json` | The kit's copy (`npm run kit:sync`). | Never |
| `assets/files/` | The 5 student files, copied from `Lesson_06/1-Student/` and `Lesson_06/6-Capstone/` (production). | Replace only from those folders |

`node_modules` is a link to `../../ai-for-everyone/self-study/node_modules` (puppeteer-core for the tests); it is not committed.

## Commands (from this folder)

```bash
npm run build
```

```bash
npm run parity
```

```bash
npm run check
```

```bash
npm run walk
```

`node tools/test-coach.mjs` and `node tools/test-coach-live.mjs` test the coach (offline, and the live frame against a local stub). `npm run test:fit` and `npm run check:overflow` test every screen in every state at several sizes (several minutes each). `npm run serve` opens the lesson on port 8142; add `?review=1` for the review mode. `node planning/shot.mjs <screen id>[:open]` takes a picture of a screen into `planning/shots/` (not in git). After a push and a successful Pages deploy, `node planning/live-check.mjs` checks the live address.

## Decisions a reader should know

1. **Her structure is the chapters.** Start Here, her missions and Close are the kit's chapters; each opens on the kit's opener with her heading ("M1" and its name) and her line of minutes. Her parts (Try, Check, Learn, Apply, Go Deeper, Retrieval, Step 1 ...) are the steps in the bar and the heading of each page, with her minutes as a chip beside it.
2. **No question of ours, so no score.** Her guide for this lesson has no question with a key: her Check parts are Reveal parts (the learner tries, then opens her feedback). So the lesson has no choice screen, records nothing, and never reports passed or failed. `npm run check` therefore prints two FAIL lines that are the kit's, not faults of the lesson (see 9).
3. **Her Reveal parts** ("Check yourself", "Reveal the feedback after you tried", "Reveal the key" ...) are a kit button with her own words; closed on arrival, her text opens under it.
4. **Her game opens inside the lesson** at the point her guide names it (M5S05): the button with her file name lays the live game page of this repo over the stage, with Close to come back. The kit's page allows a frame only from the origin of `kit.json` coach.url, and the game is on that origin.
5. **The coach is live for learners** (from 6 Dec 2026, on Dor's push). Talia allowed it in her email of 5 Dec 2026; Dor approved on 6 Dec; recorded in the Per-Center Enablement Record. The live coach page `ai-in-data/ai-in-data-l06-coach/` (Practice Studio pack `aiid-l06-coach`, written from her guide) and 11 offline tips (`planning/coach.json`). Everything the coach is told, for Talia: `ai-in-data/AIID-coach-pack-for-Talia.md`.
6. **Her page's own navigation is replaced** by the kit's bar, menu, Previous and Next (her pills Start, M1 .. Close). Listed in the parity report.
7. **Long text is split, never cut or scrolled.** A part that takes more than one screen shows its name and minutes again. What is never parted: a file button from the line that names the file, her Reveal from the question above it, the AI's turn from the turn it answers, her diagram from the line that points to it. 41 screens are over the kit's 45-word budget, each marked `words: { max, why }`.
8. **The film** (M5 · Design the Metric System (3:20)): the published film (Vimeo in version A), here as local files at 720p with their own captions, optional, free to seek. Her line before the player ("Optional video ...:") is the film's title on the screen, as she wrote it.
9. **For the kit's owner (Noy).** (a) `npm run check` fails on "completion: no scored question in the lesson": the kit asks every lesson for scored questions; this guide has none, and we did not add one. (b) The kit's review test (`npm run test:review`) cannot run for the same reason: it needs a graded question to answer. (c) In Lesson 6, `npm run check` also fails on "coach: ... proxy URL in content": the rule looks for the word "proxy" anywhere in the content, and Talia's text has it ("the outcome proxy"); there is no URL. (d) As in Lesson 4, on the lesson's own side: the full-screen button, the allowed-frames list (frame-src is the coach page's origin only), free seeking in films.
10. **Full screen and free seeking** (Dor, 3 Dec 2026), as in Lesson 4: one button on every screen, beside Previous; the films open as watched ones, so the slider runs anywhere.

## For Talia (Lesson 6 only)

Her second "Optional video: coming soon." line (Mission 8, Go Deeper, section R8 "The Charts That Tell The Truth") is removed in both versions (Talia, 5 Dec 2026). The builder carries it as `removedByTalia` in `planning/lesson.json`, and the parity report lists it.
