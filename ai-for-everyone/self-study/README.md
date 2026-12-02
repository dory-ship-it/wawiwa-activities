# AI for Everyone · Optional Pre-workshop Self-Study (English | Português)

<div dir="rtl">

**בעברית, בקצרה:**
השיעור "Optional Pre-workshop Self-Study" של AI for Everyone (22 מסכים) נבנה מחדש בקוד, באותו מראה של בלוק ה-Storyline המקורי.
כפתור אחד בסרגל התחתון מחליף בין אנגלית לפורטוגזית של פורטוגל: טקסט המסכים, התפריט, הכפתורים והכתוביות.
הקולות נשארים באנגלית; בפורטוגזית הכתוביות דולקות מההתחלה.
תיקוני המקור שאושרו (2 בדצמבר 2026) נמצאים בתיקייה `i18n/` ונכנסים לשתי השפות.
שינוי טקסט: באנגלית דרך `i18n/en-fixes.json`, בפורטוגזית דרך `i18n/pt-PT.json`, ואז `npm run build:pt` ו-`npm test`.
הבלוק המקורי ב-Rise לא נגעו בו.

</div>

The Storyline block of the Rise lesson "Optional Pre-workshop Self-Study" (course "TechOf AI for Everyone:
Generative AI Workshop for Productivity and Creativity"), rebuilt as a code page that looks the same, with one
language button that switches every on-screen text, the slide menu, the player labels and the captions between
English and European Portuguese (pt-PT). Work-order: `RUN ON FABLE - AIFE self-study bilingual EN-PT.md` in this
folder. Engine reused from `../../genai-for-marketing/s1-ai-awareness/` (the same Storyline, screens 1-22).

| | |
|---|---|
| English | `https://dory-ship-it.github.io/wawiwa-activities/ai-for-everyone/self-study/?lang=en` |
| Português | `https://dory-ship-it.github.io/wawiwa-activities/ai-for-everyone/self-study/?lang=pt` |
| Embed sheet rows | `AIFE-SS` (English) and `AIFE-SS-PT` (Portuguese), section "AI for Everyone (AIFE)" |

Live only after: commit, push, and a successful GitHub Pages deploy. Rise blocks do not update by themselves.

## How the language is chosen

1. `?lang=pt` or `?lang=en` in the address wins (so each Rise embed opens in its own language).
2. Otherwise the last choice made with the button (browser storage, key `aife-ss-lang`, inside try/catch).
3. Otherwise English.

The button sits in the bottom bar, left of Menu, and shows the language you switch **to** ("PT" while English
shows). Switching keeps the current screen (its timeline restarts) and changes `<html lang>`, the tab title, the
menu titles, the slide text, the player labels, the name placeholder, START and the captions. The voices stay
English, so **Portuguese starts with captions on**; English starts with them off, as the original. CC still toggles.

## Where the words live

| File | What | Edited by |
|---|---|---|
| `content/aife.en.json` | English text, pictures, media and links per screen | generated: `node tools/extract-screens.mjs` |
| `i18n/en-fixes.json` | source fixes Dor approved (8 text fixes, 2 media cuts on screen 3) | hand; then `node tools/extract-screens.mjs` |
| `i18n/pt-PT.json` | the translation: 138 runs, 22 titles, 21 player labels, caption cues | hand (Opus / a reviewer) |
| `content/aife.pt-PT.json`, `assets/captions/pt-PT/*.vtt` | Portuguese content and captions | generated: `npm run build:pt` |
| `src/screens/layout.json` | design of the 22 screens (geometry, shapes, text styles, layers, timeline) | generated; never holds words |

`tools/build-pt.mjs` never invents a translation: an English run, title or player label without an entry in
`i18n/pt-PT.json` is listed and the build fails. `npm run check` fails when the Portuguese files are not exactly
what the build would write now.

To change a Portuguese wording: edit `i18n/pt-PT.json`, `npm run build:pt`, `npm test`, commit.

## Folder

| Path | What |
|---|---|
| `index.html`, `src/` | the page and the engine (stage 960×540 scaled like the Storyline player, Prev/Next, progress, menu, speaker control, caption strip, language button, text-fit pass) |
| `src/fit.js` | text-fit pass: text wraps inside the stage, stays above the footer, never under a picture or the speaker, and stays inside the shape it sits on; font shrinks 1 px at a time to a 14 px floor, then the picture moves. Text is never hidden or clipped |
| `assets/captions/en`, `assets/captions/pt-PT` | 8 caption tracks, 46 cues per language (48 in the source; 2 went with the screen 3 avatar cut) |
| `assets/media/` | the two cut media files of screen 3 and `cuts.json` (cut points, used to re-time the timeline and the captions) |
| `assets/fonts/` | Lato, Open Sans, the font subsets of the Storyline block, and `aife-sans-pt.woff` (see Fonts) |
| `source/storyline-published/` | the published block's own files, untouched |
| `tools/` | `fetch-assets`, `extract-fonts`, `extract-captions`, `extract-screens`, `en-fixes`, `cut-media`, `word-timings.py`, `build-pt`, `subset-carlito.py`, `compare-source`, `dump-screen`, `check`, `test-fit` |
| `review/pt/` | what the fit pass changed in Portuguese (`fit-changes-pt.txt`) and screenshots of the 5 screens it changed most (3, 7, 8, 10, 17) |
| `../../.github/workflows/aife-ss-check.yml` | on every PR and push touching this folder: `npm ci`, `npm run check`, the browser test in English and in Portuguese |

## Preview and test

```bash
python3 -m http.server 8124 --directory ai-for-everyone/self-study
```

then open `http://localhost:8124/?lang=pt&screen=3`.

```bash
npm ci && npm test
```

`npm test` = `check` + the browser test (puppeteer-core with the machine's Google Chrome) in English and in
Portuguese: all 22 screens, every layer, timeline stop and state, at 980×620 and 375 wide; the speaker control;
Prev/Next (NEXT disabled on screen 22); the language rules; and the language button on every screen at both sizes.
Result on 2 Dec 2026: English 262 states, Portuguese 276 states, 0 failures.

`node tools/compare-source.mjs` compares the 22 screens with the published block: 0 differences beyond the
approved fixes and the footer rule.

## Decisions recorded while building

- **Footer**: `© Wawiwa Tech` on every screen (no year, no name); cover `© Wawiwa Tech | Confidential` / `| Confidencial`. The original's 20 footer lines with a year and a name were replaced. Screen 16 has no footer in the original and has none here.
- **Text** is the AIFE block's own, plus `i18n/en-fixes.json`. Nothing comes from the GenAI for Marketing page.
- **Screens 1-22 only**; NEXT is disabled on 22. The drag-and-drop module of the shared engine is unreachable.
- **Media cuts on screen 3** (originals untouched in `source/`): avatar video cut 9.90 → 14.20 s (4.3 s removed, 27.9 → 23.6 s, 4-frame dissolve); narrator audio cut 7.742 → 9.416 s (1.675 s removed, 20.19 → 18.52 s), placed from word timings (`tools/data/*.words.json`, faster-whisper) and the silences around them. The screen's timeline and both caption languages are re-timed from `assets/media/cuts.json`.
- **Screen 12** "Drama over AI.mp4" has speech and no caption track in the source. It plays with the speaker control and no captions in both languages; its word timings are in `tools/data/video_69Nv82mQhJa.words.json` for whoever writes the captions.
- **Fonts**: the Calibri subset the Storyline block embeds has no accented letters, so in Portuguese the regular slide text is set as a whole in Calibri where the device has it, otherwise in `assets/fonts/aife-sans-pt.woff`, a subset of Carlito (SIL Open Font License 1.1, © 2010-2013 tyPoland Lukasz Dziedzic; renamed "AIFE Sans PT" because "Carlito" is a reserved font name; built by `tools/subset-carlito.py`). Its letter widths equal Calibri's, so line breaks do not move. Calibri Bold in the block has every Portuguese letter. START in Portuguese ("COMEÇAR") uses Open Sans at weight 700, because the Open Sans Bold subset has no Ç.
- **Text inside a bubble**: the approved English fix "has continued ever since" added a line to the 2022 bubble on screen 8, and Portuguese is longer still; the fit pass now keeps a text inside the filled shape it sits on (that bubble: 16 → 15 px in both languages).
- **Phones**: the bar holds one more button and longer Portuguese labels, so under 600 px the gaps close up and Menu shows its icon only (its name stays for screen readers).
- **Menu header** shows "3 / 22" instead of "22 screens", and the progress line reads "Slide 3 / 22" / "Diapositivo 3 / 22": no untranslated word.
- **Text inside pictures** stays English (ChatGPT and Perplexity screenshots, logos, the Google Trends chart).
- **Learner name**: field on screen 2, kept only in the browser (key `wawiwa.aife.selfstudy.learnerName`).
- **No Google Slides sync** for this page.

## Not translated (no entry in `i18n/pt-PT.json`; nothing was invented)

- The tab-title suffix and the course title read by screen readers: "AI for Everyone · Self-study", "AI for Everyone: Generative AI Workshop for Productivity and Creativity".
- Three screen-reader labels: "Timeline slider" (screens 7, 8), "Video", "Animated cover video".
- The developer-only message shown when the page is opened as a file ("Open it through a web server…").
