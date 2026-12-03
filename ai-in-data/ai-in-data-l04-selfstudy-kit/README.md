# AI in Data, Lesson 4: the Mission Guide on the self-study kit (version B for Talia)

## בקצרה (עברית)

- מה זה: מדריך המשימות של טליה לשיעור 4, אותו טקסט בדיוק, בעיצוב של ערכת הלימוד העצמי (kit 0.2.3, פרופיל eai). זו גרסה ב' להשוואה מול גרסה א' (`ai-in-data/ai-in-data-l04-mission-guide/`).
- התנאי של טליה: הטקסט, השאלות, התשובות, הסדר והמספרים נשארים בדיוק כמו שהם, והיא מאשרת לפני שזה עולה לסטודנטים. לכן הדף הזה לא מוטמע ב-Rise עד שהיא מאשרת.
- ההוכחה: `PARITY-REPORT.md` בתיקייה הזו. 665 מתוך 665 קטעי הטקסט שלה נמצאים בתוכן, באותו סדר. המילים היחידות שלנו הן 12 הטיפים של המאמן (`planning/coach.json`), והן רשומות בדוח בנפרד.
- הערות של דור מ־3 בדצמבר 2026, בפנים: כפתור מסך מלא בכל מסך; שני המשחקים נפתחים בתוך השיעור; המאמן מופעל לבדיקה (טיוטה, טליה לא אישרה); אפשר להריץ את הסרטונים קדימה.
- שינוי תוכן: לא עורכים את `content/l04.json` ביד. התוכן נבנה מהדף של טליה (`npm run build`). אם טליה משנה משהו, מעדכנים את גרסה א' ובונים מחדש.
- קבצים: כל שם קובץ שהיא כתבה בהדגשה ושיש לו קובץ סטודנט הוא כפתור הורדה. שני קבצים אין להם מקור בתיקיות הסטודנט ולכן אין להם כפתור (ראו למטה).

## What this is

Talia's Lesson 4 Mission Guide (`ai-in-data/ai-in-data-l04-mission-guide/index.html`, version A) carried word for word onto the self-study kit: 88 screens in 10 chapters (Start Here, Missions 1 to 9), her 13 quiz questions, her two self-check widgets, her two films, 16 download buttons for the 5 student files she names, and her 2 games opened inside the lesson.

Her condition (binding): the text, the questions, the answers, the order and the numbers stay exactly as they are, and she approves before learners see it. Nothing here goes into Rise before her approval.

## How it is built

| File | What it is | Edit it? |
|---|---|---|
| `planning/build-content.py` | Reads her page and writes `content/l04.json`. Splits a long part over several screens by the measured height of each block (`planning/heights.json`). | Yes, for layout. Never to change words. |
| `content/l04.json` | The lesson's content. Generated. | No. Run `npm run build`. |
| `templates/guide.js` | The lesson's templates: `gPage` (a page of her guide), `gQuiz` (one question), `video` (the kit's film player opened for free seeking), plus the full-screen button and the game layer. They hold no learner text. | Yes |
| `planning/coach.json` | The coach: the live page's address and our 12 offline tips. The only learner words that are not Talia's. | Yes; never mix with her text |
| `planning/coach-notes.py` | Writes the live coach's screen notes from the content, for the Practice Studio pack `aiid-l04-coach`. | Yes |
| `lesson.css` | The look of those two templates. Kit tokens only. | Yes |
| `planning/ui.json` | The kit's interface strings (buttons, menu, film player). | Yes |
| `planning/films.json` | The two films: file, poster, captions, length. | Yes |
| `planning/breaks.json` | Screen breaks set by hand (none now). | Yes |
| `tests/parity.py` | The gate. Proves every text node of her page is in the content in her order, and that the content has no learner text that is not hers. Writes `PARITY-REPORT.md`. | Only to make it stricter |
| `tests/walk.mjs`, `tests/states.mjs`, `tests/check.mjs`, `tests/fit-report.mjs` | Keyboard walk of all 88 screens, every screen state for the layout tests, the lesson's own rules, panel heights. | Yes |
| `src/`, `tools/`, `index.html`, `review.html`, `kit.lock.json` | The kit's copy (`npm run kit:sync`). | Never |
| `assets/files/` | The 5 student files, copied from `Lesson_04/1-Student/` and `Lesson_04/6-Capstone/` (production). | Replace only from those folders |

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

`node tools/test-coach.mjs` and `node tools/test-coach-live.mjs` test the coach (offline, and the live frame against a local stub). `npm run test:fit` and `npm run check:overflow` test every screen in every state at several sizes (several minutes each). `npm run serve` opens the lesson on port 8141; add `?review=1` for the review mode. After a push and a successful Pages deploy, `node planning/live-check.mjs` checks the live address (every committed file served unchanged, the downloads, the two films, the review mode).

## Decisions a reader should know

1. **Her games open inside the lesson** (Dor, 3 Dec 2026). At her two game points (Mission 2 and Mission 6) the button with her file name lays the live game page over the stage, with Close to come back. The kit's page allows a frame only from the origin of `kit.json` coach.url, and the games are on that origin; with the coach switched off (empty url) the games could not be framed.
2. **The coach is on, as a test** (Dor, 3 Dec 2026). Not Talia's and not approved by her: the live coach page `ai-in-data/ai-in-data-l04-coach/` (Practice Studio pack `aiid-l04-coach`, a test draft written from her guide) and 12 offline tips (`planning/coach.json`). Before learners: Talia's approval of the pack, and the go-live record in `wawiwa-policies` (live-ai-coach-enablement). It was locked at first because her condition is that nothing is added to her content.
3. **No score, no lock, no result screen.** As on her page: a wrong option says her line and the learner tries another; Next is never locked. The kit requires scored questions and a pass mark, so her 13 questions are recorded by first answer, but nothing is shown and the lesson never reports passed or failed (if this is ever packaged as SCORM, the status stays "incomplete"; decide then).
4. **Files with no button.** `EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx` and `EN-AI4D-04-Submission-Brief.docx` are named in bold but are in neither student folder, so they have no button.
5. **Her page's own navigation is replaced** by the kit's bar, menu, Previous and Next (the mission pills, Back / Next on the Learn cards, Next mission). Listed in the parity report.
6. **Long text is split, never cut or scrolled.** A part that takes more than one screen shows its name and heading again. 47 screens are over the kit's 45-word budget, each marked `words: { max, why }`.
7. **Her italics are shown without italics** (kit rule: no italics), in the teal ink.
8. **"Stuck?" and the cut list** are a button in the head that swaps the page for her help text, with Close to come back.
9. **Mission 1 has six steps in the bar.** Her long mission title, the coach button and seven steps do not fit the kit's bar, so "Go deeper" sits under the Learn step there (`JOIN_STEP` in the builder).
10. **The films** are the two published films (Vimeo in version A), here as local files at 720p with their own captions.
11. **Full screen** (Dor, 3 Dec 2026). One button on every screen, beside Previous, fills the screen with the lesson; the same button or Escape brings it back. It is the lesson's own (`templates/guide.js`), with the kit's two labels; where an embed forbids full screen it opens the lesson in its own tab.
12. **Free seeking in the films** (Dor, 3 Dec 2026). The kit lets a learner seek forward only in a film already watched; this lesson opens its two optional films as watched ones, so the slider runs anywhere.
13. **For the kit's owner (Noy).** Four things this lesson does on its own side that belong in the kit: a full-screen button, an allowed-frames list (today frame-src is the coach page's origin only), a free-seek option for films, and a switch that hides the coach button.
