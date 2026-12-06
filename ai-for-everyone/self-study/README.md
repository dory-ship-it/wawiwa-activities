# AI for Everyone · Optional Pre-workshop Self-Study (English | Português)

<div dir="rtl">

**בעברית, בקצרה:**
השיעור "Optional Pre-workshop Self-Study" של AI for Everyone (22 מסכים) נבנה מחדש בקוד, באותו מראה של בלוק ה-Storyline המקורי.
כפתור אחד בסרגל התחתון מחליף בין אנגלית לפורטוגזית של פורטוגל: טקסט המסכים, התפריט, הכפתורים והכתוביות.
קולות בפורטוגזית: הקריין ושלושת האווטארים מדובבים ב-ElevenLabs. התסריט הוא הכתוביות שב-`i18n/pt-PT.json`, ו-GitHub מייצר את הקול מחדש בכל פעם שהן משתנות (ראו "Voices" למטה).
מסך שעדיין מדבר אנגלית בפורטוגזית (לפני הריצה הראשונה, או אווטאר שעוד לא סונכרנו לו שפתיים) מוצג עם כתוביות דולקות.
תיקוני המקור שאושרו (2 בדצמבר 2026) נמצאים בתיקייה `i18n/` ונכנסים לשתי השפות.
שינוי טקסט: באנגלית דרך `i18n/en-fixes.json`, בפורטוגזית דרך `i18n/pt-PT.json`, ואז `npm run build:pt` ו-`npm test`.
הבלוק המקורי ב-Rise לא נגעו בו.

</div>

The Storyline block of the Rise lesson "Optional Pre-workshop Self-Study" (course "TechOf AI for Everyone:
Generative AI Workshop for Productivity and Creativity"), rebuilt as a code page that looks the same, with one
language button that switches every on-screen text, the slide menu, the player labels and the captions between
English and European Portuguese (pt-PT). Work-orders: `RUN ON FABLE - AIFE self-study bilingual EN-PT.md` and `RUN ON FABLE - AIFE Portuguese voices.md` (the Portuguese voices) in this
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
menu titles, the slide text, the player labels, the name placeholder, START, the captions and the voices
(see Voices). Captions start off, as the original. The one exception: a Portuguese screen whose voice is still
English starts with **captions on**. CC toggles everywhere, and a choice made with it stays for the visit.

## Where the words live

| File | What | Edited by |
|---|---|---|
| `content/aife.en.json` | English text, pictures, media and links per screen | generated: `node tools/extract-screens.mjs` |
| `i18n/en-fixes.json` | source fixes Dor approved (8 text fixes, 2 media cuts on screen 3) | hand; then `node tools/extract-screens.mjs` |
| `i18n/pt-PT.json` | the translation: 138 runs, 22 titles, 22 player labels, 52 caption cues. The caption cues are also the script of the Portuguese voices | hand (Opus / a reviewer) |
| `i18n/voice.json` | the Portuguese voices: model, settings, the four voice ids, the 9 tracks | hand |
| `content/aife.pt-PT.json`, `assets/captions/pt-PT/*.vtt` | Portuguese content and captions | generated: `npm run build:pt` (captions also by the voice workflow) |
| `assets/media/pt-PT/`, `i18n/voice-cache.json` | Portuguese audio, cue timings, `index.json`, the cost-guard cache | generated: the voice workflow (`tools/voice.mjs`). The three lip-synced videos are saved here by hand |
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
| `assets/captions/en`, `assets/captions/pt-PT` | 9 caption tracks, 52 cues per language (48 in the source; 2 went with the screen 3 avatar cut; 6 were written for screen 12 from word timings) |
| `assets/media/pt-PT/` | the Portuguese voices: `<track>.mp3` (narration), `<track>.audio.mp3` and `<track>.mp4` (avatar audio and its lip-synced video), `<track>.timing.json`, `index.json` (what the page reads) |
| `assets/media/` | the two cut media files of screen 3 and `cuts.json` (cut points, used to re-time the timeline and the captions) |
| `assets/fonts/` | Lato, Open Sans, the font subsets of the Storyline block, and `aife-sans-pt.woff` (see Fonts) |
| `source/storyline-published/` | the published block's own files, untouched |
| `tools/` | `fetch-assets`, `extract-fonts`, `extract-captions`, `en-captions-from-words`, `extract-screens`, `en-fixes`, `cut-media`, `word-timings.py`, `build-pt`, `voice`, `voice-lib`, `voice-mock`, `subset-carlito.py`, `compare-source`, `dump-screen`, `check`, `test-fit` |
| `review/pt/` | what the fit pass changed in Portuguese (`fit-changes-pt.txt`) and screenshots of the 5 screens it changed most (3, 7, 8, 10, 17) |
| `../../.github/workflows/aife-ss-check.yml` | on every PR and push touching this folder: `npm ci`, `npm run check`, the browser test in English and in Portuguese |
| `../../.github/workflows/aife-voice.yml` | on a push that changes `i18n/pt-PT.json` or `i18n/voice.json` (or by hand from the Actions tab): regenerates the Portuguese voices that changed and commits them |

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
the voices (each track plays its Portuguese file when it exists and the English media when it does not, captions
start on only where the voice is English, the timeline follows the voice that plays); Prev/Next (NEXT disabled
on screen 22); the language rules; and the language button on every screen at both sizes.
Result on 6 Dec 2026, before the first voice run (every voice still English): English 264 states, Portuguese
280 states, 0 failures. The same test also passed on a copy of the folder holding stand-in Portuguese audio
(`tools/voice-mock.mjs`: tones, not speech): English 264 and Portuguese 270 states with the audio only,
Portuguese 264 states with stand-in lip-synced videos too. Not tested: the real ElevenLabs voices (no key here).

`node tools/compare-source.mjs` compares the 22 screens with the published block: 0 differences beyond the
approved fixes and the footer rule.

## Voices

<div dir="rtl">

**בעברית, בקצרה:**
הקריין ושלושת האווטארים מדברים פורטוגזית של פורטוגל. התסריט של כל קול הוא הכתוביות שלו ב-`i18n/pt-PT.json`.
שינוי שורה: משנים את הכתובית ב-`i18n/pt-PT.json`, מריצים `npm run build:pt`, עושים Push. GitHub מייצר מחדש רק את הקול ששונה, ומבצע commit בעצמו.
שורה של אווטאר: אחרי ה-Push מבקשים מ-Claude סנכרון שפתיים חדש. עד שהוא מוכן, האווטאר מדבר אנגלית עם כתוביות בפורטוגזית.
החלפת קול: משנים את ה-id שלו ב-`i18n/voice.json` ועושים Push.
מפתח ה-API נמצא רק ב-GitHub, כסוד בשם `ELEVENLABS_API_KEY`. בלי הסוד שום דבר לא נוצר והדף ממשיך לעבוד באנגלית עם כתוביות.

</div>

In Portuguese the narrator and the three avatars speak European Portuguese, generated with ElevenLabs
(`eleven_multilingual_v2`). English is untouched: it plays the original media.

**One source.** The script of a track is the `pt` text of its cues in `i18n/pt-PT.json` → `captions` (a cue with
`"drop": true` is left out). Audio, Portuguese captions and Portuguese timings are all generated from it.
`i18n/voice.json` holds the model, the settings, the four voices and the 9 tracks:

| Track | Screen | Kind | Voice |
|---|---|---|---|
| `5ja3woZkoe3` | 3 | narration | narrator |
| `6FxuIoGHztM` | 5 | narration | narrator |
| `5nFVT0EVT71` | 6 | narration | narrator |
| `5pFLqYvbGcK` | 9 | narration | narrator |
| `5j0P0Rf4Yi4` | 10 | narration | narrator |
| `6nrL4HNpJTw` | 14 | narration (the poem) | narrator |
| `5mRgIKmoFbB` | 3 | avatar (Tanya) | tanya |
| `5roNUJtCp1c` | 12 | avatar ("Drama over AI") | drama |
| `6DKaRbr3Xhv` | 15 | avatar (cartoon) | cartoon |

**To change a line**

1. Edit the cue's `pt` text in `i18n/pt-PT.json`.
2. `npm run build:pt` (puts the new words in the caption file, so the build check stays green), then commit and push.
3. The workflow "AI for Everyone self-study voices (Portuguese)" starts by itself, regenerates that track only,
   and commits the new audio, captions and timings. Its summary shows the tracks regenerated and the characters sent.
4. For an avatar line the summary also says **Lip sync needed: `<track>`**. Ask Claude for a new lip sync: it
   takes `assets/media/pt-PT/<track>.audio.mp3` and the English video, makes the lip-synced video on the
   ElevenLabs site, and saves it as `assets/media/pt-PT/<track>.mp4` (the `lipsync` path in `voice.json`), same
   frame size as the English video. Until that file is there the page shows the English video with Portuguese
   captions on. The old lip-synced video said the old words, so the workflow removes it when it regenerates the audio.

**To change a voice**: change its `id` in `i18n/voice.json` → `voices` (the voice must be in My Voices of the
Wawiwa ElevenLabs account), push. Every track of that voice is regenerated. Changing `model_id`,
`voice_settings` or `loudness_lufs` regenerates all 9 tracks (2,810 characters on 6 Dec 2026).

**The key.** The ElevenLabs API key is the GitHub Actions secret `ELEVENLABS_API_KEY` of this repo (Settings →
Secrets and variables → Actions). It is never in a file and never printed. Without it the workflow prints
"ELEVENLABS_API_KEY not set: nothing generated" and succeeds. First run: add the secret, then Actions → the
voices workflow → Run workflow.

**What the workflow writes** (and nothing else): `assets/media/pt-PT/`, `assets/captions/pt-PT/`,
`i18n/voice-cache.json`. Its commit never touches `i18n/pt-PT.json` or `i18n/voice.json`, so it cannot start itself again.

- **Cost guard**: `i18n/voice-cache.json` keeps, per track, the sha256 of (voice id, model, settings, loudness,
  cue texts). A track is sent again only when that changes or its files are missing.
  `node tools/voice.mjs --dry` lists the 9 tracks, what would be generated and the character count, without a key.
- **Timing**: the API returns the time of every character (`/with-timestamps`). Each cue starts with its first
  letter and ends with its last; that gives `assets/captions/pt-PT/<track>.vtt` and
  `assets/media/pt-PT/<track>.timing.json` (the English and Portuguese start and end of every cue).
- **Loudness**: every file is brought to `loudness_lufs` (−16) with ffmpeg loudnorm, 44.1 kHz, channels as returned.
  A clip under 3.5 s (screen 15) is too short for loudnorm to measure: it gets one plain gain to the same level.

**What the page does in Portuguese** (`src/engine.js`, `src/screen.js`). It reads `assets/media/pt-PT/index.json`:

| Track state | Plays | Captions start | Timeline |
|---|---|---|---|
| narration, audio generated | `assets/media/pt-PT/<track>.mp3` | off | bullets follow the Portuguese voice |
| avatar, lip-synced video saved | `assets/media/pt-PT/<track>.mp4` | off | follows the Portuguese voice |
| avatar, no lip-synced video yet | the English video | **on**, Portuguese text on the English times | the original's |
| nothing generated yet (no key) | the English media | **on** | the original's |

The bullets of a narrated screen appear as they are said: the screen's timeline is re-timed piecewise-linearly
from the English cue starts to the Portuguese cue starts, and after the last cue by the difference between where
the two voices stop. If a Portuguese file is listed but fails to load, the English media takes over with captions on.

**Testing without a key**: `node tools/voice-mock.mjs` is a stand-in for the ElevenLabs endpoint that answers
with a tone. Use it on a copy of the folder only; `npm run check` fails on audio made with it.

## Decisions recorded while building

- **Footer**: `© Wawiwa Tech` on every screen (no year, no name); cover `© Wawiwa Tech | Confidential` / `| Confidencial`. The original's 20 footer lines with a year and a name were replaced. Screen 16 has no footer in the original and has none here.
- **Text** is the AIFE block's own, plus `i18n/en-fixes.json`. Nothing comes from the GenAI for Marketing page.
- **Screens 1-22 only**; NEXT is disabled on 22. The drag-and-drop module of the shared engine is unreachable.
- **Media cuts on screen 3** (originals untouched in `source/`): avatar video cut 9.90 → 14.20 s (4.3 s removed, 27.9 → 23.6 s, 4-frame dissolve); narrator audio cut 7.742 → 9.416 s (1.675 s removed, 20.19 → 18.52 s), placed from word timings (`tools/data/*.words.json`, faster-whisper) and the silences around them. The screen's timeline and both caption languages are re-timed from `assets/media/cuts.json`.
- **Screen 12** "Drama over AI.mp4" has speech and no caption track in the source. Its captions (6 cues, English and Portuguese) are in `i18n/pt-PT.json`; the English file is timed from the word timings in `tools/data/video_69Nv82mQhJa.words.json` by `tools/en-captions-from-words.mjs`.
- **Fonts**: the Calibri subset the Storyline block embeds has no accented letters, so in Portuguese the regular slide text is set as a whole in Calibri where the device has it, otherwise in `assets/fonts/aife-sans-pt.woff`, a subset of Carlito (SIL Open Font License 1.1, © 2010-2013 tyPoland Lukasz Dziedzic; renamed "AIFE Sans PT" because "Carlito" is a reserved font name; built by `tools/subset-carlito.py`). Its letter widths equal Calibri's, so line breaks do not move. Calibri Bold in the block has every Portuguese letter. START in Portuguese ("COMEÇAR") uses Open Sans at weight 700, because the Open Sans Bold subset has no Ç.
- **Text inside a bubble**: the approved English fix "has continued ever since" added a line to the 2022 bubble on screen 8, and Portuguese is longer still; the fit pass now keeps a text inside the filled shape it sits on (that bubble: 16 → 15 px in both languages).
- **Phones**: the bar holds one more button and longer Portuguese labels, so under 600 px the gaps close up and Menu shows its icon only (its name stays for screen readers).
- **Menu header** shows "3 / 22" instead of "22 screens", and the progress line reads "Slide 3 / 22" / "Diapositivo 3 / 22": no untranslated word.
- **Text inside pictures** stays English (ChatGPT and Perplexity screenshots, logos, the Google Trends chart).
- **Learner name**: field on screen 2, kept only in the browser (key `wawiwa.aife.selfstudy.learnerName`).
- **No Google Slides sync** for this page.

## Not translated (no entry in `i18n/pt-PT.json`; nothing was invented)

- The course title read by screen readers: "AI for Everyone: Generative AI Workshop for Productivity and Creativity". (The tab-title suffix is translated since 3 Dec 2026.)
- Three screen-reader labels: "Timeline slider" (screens 7, 8), "Video", "Animated cover video".
- The developer-only message shown when the page is opened as a file ("Open it through a web server…").
