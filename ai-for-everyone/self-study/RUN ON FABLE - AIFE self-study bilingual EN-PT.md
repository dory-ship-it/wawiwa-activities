# RUN ON FABLE - AI for Everyone self-study, bilingual EN | PT (Storyline to code)

> **בעברית, לדור:** בונים מחדש בקוד את שיעור הלמידה העצמית של AI for Everyone (22 מסכים, בלוק Storyline ב-Rise של TechOf), באותו מראה, עם כפתור שמחליף בין אנגלית לפורטוגזית של פורטוגל. התרגום כבר מוכן ונבדק (`i18n/pt-PT.json`). תיקוני המקור שאישרת (בלי marketing במסך 3, GPT-3.5, Meta Llama, שתי שגיאות דקדוק, כותרת מסך 4, ושני חיתוכים בקול של מסך 3) נמצאים ב-`i18n/en-fixes.json` ונכנסים גם לאנגלית וגם לפורטוגזית. Fable רק מרכיב, בודק ומפרסם. בסוף הוא כותב לך דוח קצר בעברית ומה נשאר לך: Push בשני ריפואים.

Open Claude Code (model: Fable) in `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities`. Work only inside `ai-for-everyone/self-study/` (plus the embed-sheet files named in P4). No sub-agents. No research: everything you need is here and in the reference build's README.

## Goal
Rebuild the Storyline block of the AI for Everyone self-study as a code-built interactive that looks the same as the original, with one language button that switches every on-screen text, the slide menu, the player labels and the captions between English and European Portuguese (pt-PT).

The block is screens 1-22 of the same Storyline as GenAI for Marketing Session 1 (same slide ids, same object ids), so reuse that engine: **reference build `../../genai-for-marketing/s1-ai-awareness/`** (read its README first). Do not change anything in the reference folder.

## Inputs (done by Opus, do not redo)
- `i18n/pt-PT.json` (this folder): 138 text runs, 22 screen titles (EN and PT), 21 player/UI labels, and 48 caption cues in 8 tracks. Checked against the published AIFE block on 2 Dec 2026: 154 of 154 visible runs covered (once the en-fixes are applied); 48 of 48 cues match the source VTT one to one. Lookup rules are in its `$comment`.
- `i18n/en-fixes.json` (this folder): source fixes Dor approved on 2 Dec 2026. 8 text fixes (screens 3, 4 menu title, 8, 13) and 2 media cuts on screen 3 (avatar video, narrator audio), with exact instructions. `i18n/pt-PT.json` is keyed on the FIXED English.
- Source block (published Storyline): `https://articulateusercontent.com/rise/courses/Y5VbtBgcdX_CU3odT023EhvfYT0hNmJW/B0B5fTMzrg0TfRU-/` (story.html, html5/data/js/*.js). Rise course "TechOf AI for Everyone: Generative AI Workshop for Productivity and Creativity", lesson "Optional Pre-workshop Self-Study".
- Glossary (for reference only): `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Localization/AIFE-SelfStudy-PT/AIFE_selfstudy_glossary_en_pt-PT.xlsx`.

## Settled decisions (do not ask)
1. **Look** = the AIFE Storyline block. One change only: the footer reads `© Wawiwa Tech` on every screen (no year, no SME name: partner-facing rule). Cover footer: `© Wawiwa Tech | Confidential` (PT `| Confidencial`).
2. **Text** = the AIFE block's own text, plus the fixes in `i18n/en-fixes.json` (decision 11). There is no "newer wins" here: remove the s1 extractor overrides for screens 13, 22 and 28 (`tools/extract-screens.mjs`). Screen 13 has no "What can LLMs do nowadays?" column and keeps the original geometry; screen 22 reads "(and Photoshop, Ideogram, Dall-E, …)". AIFE text differs from GFM on screens 1, 3, 4, 5, 12, 13 and 22; media differ on screen 3 (another avatar video and narrator) and every mp3 has another file name. Take everything from the AIFE source, never from s1's content or assets.
3. **Screens 1-22 only.** 22 is the last screen: NEXT is disabled there, as on a Storyline last slide. Code for screens 23-33 (drag-and-drop, finale) may stay in shared modules but must be unreachable.
4. **Language choice**: `?lang=pt` / `?lang=en` in the URL wins; otherwise the last choice kept in localStorage (inside try/catch, key `aife-ss-lang`); otherwise EN. **The button** sits in the bottom bar, left of Menu, styled like the existing `cs-button`; it shows the language you switch TO ("PT" while English shows, "EN" while Portuguese shows); aria-label `Change language` / `Mudar de idioma`. Switching keeps the current screen (restarting that screen's timeline is fine) and updates `<html lang>`, the tab title, menu titles, captions, player labels, the name placeholder and START.
5. **Captions**: in PT the voices stay English, so PT captions are **on by default**; in EN they are off by default, as in the original. CC still toggles. Build PT VTT from the source VTT timings plus the PT cues (match by the `en` text, index order as fallback): `assets/captions/pt-PT/<id>.vtt`; English ones in `assets/captions/en/<id>.vtt`.
6. **No new voices** (no TTS). Screen 12 "Drama over AI.mp4" (21.5 s) has no caption track in the source: check whether it has speech (ffmpeg volumedetect / silencedetect). If it does, leave it uncaptioned and list it in the report; Opus writes those captions later.
7. Text inside pictures (ChatGPT and Perplexity screenshots, logos, Google Trends chart) stays as it is.
8. No Google Slides sync for this page: do not copy `sync/` or `content/last-sync.json`.
9. Learner name: as in s1 (field on screen 2, browser storage only); the placeholder is translated.
11. **Source fixes** (`i18n/en-fixes.json`) apply to English, and through the map to Portuguese. Text fixes: exact replacement of the run (the screen 8 grammar fix is a substring of the long neural-network run). Media cuts: follow each entry's `cut` and `rules` exactly; originals stay untouched in `source/`; if the narrator's word timings cannot be produced, leave that file uncut and report it (never cut blind). The original Storyline block in Rise is not touched.
10. Page meta: course title "AI for Everyone: Generative AI Workshop for Productivity and Creativity", shortTitle "AI for Everyone · Self-study", lesson "Optional Pre-workshop Self-Study". No author name shown anywhere.

## Phases
Commit after each phase with `git commit --only <paths>`. Go on to the next phase unless a check fails. Stop at the end of P4.

**P0 Assets.** Copy from s1: `tools/` (fetch-assets, storyline, extract-screens, extract-captions, extract-fonts, dump-screen, check, test-fit), `package.json`. Set BASE in fetch-assets to the AIFE URL above and run it (into `source/storyline-published/`). Extract fonts and EN captions from the AIFE files. The P0 commit also includes `i18n/pt-PT.json` and this work-order file (they are not in git yet).

**P1 Engine and English.** Copy `src/`, `index.html`, `assets/fonts/` from s1. Run extract-screens on the AIFE data for 22 screens: `src/screens/layout.json` + `content/aife.en.json` (decisions 1, 2, 10). Compare every screen with the original using dump-screen; all 22 must match the AIFE block apart from the approved fixes. Then apply `i18n/en-fixes.json`: text fixes in `content/aife.en.json` (fail if a `from` string is not found), the two media cuts on screen 3 (ffmpeg; files to `assets/media/*-fixed.*`), re-timed EN VTT, and check that nothing on screen 3's timeline waits for the old media end. Report the cut points and the new durations.

**P2 Portuguese.** `tools/build-pt.mjs`: reads `content/aife.en.json` + `i18n/pt-PT.json`, writes `content/aife.pt-PT.json` (every run `t`, titles, placeholders, footer). It fails and lists any English run without a translation. **Never invent a translation**: if anything is missing, stop P2 and list the runs in the report. Generate the PT VTT files. Engine: language state, the button (decision 4), UI labels from `i18n/pt-PT.json` → `ui`, captions per language and the default CC per decision 5.

**P3 Tests in both languages.** Adapt `check.mjs` (22 screens, Confidential/Confidencial, footer without a year and without "Oded"). `test-fit.mjs` gets `--lang en|pt` and runs both at 980×620 and 375 wide, every layer, state and timeline stop, plus `--narration --nav`. Portuguese runs about 20-30% longer; the fit pass handles it (14 px floor, then the picture moves; text is never hidden or clipped). Save `--changes` for PT and screenshots of the 5 PT screens the fit pass changed most to `review/pt/`. Add `.github/workflows/aife-ss-check.yml` modelled on `s1-check.yml`, for this folder only.

**P4 Publish.** `README.md` for this folder (English, with a short Hebrew summary at the top). Register in the embed sheet: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video/deliverables.json` → `practices[]`, two rows: `AIFE-SS` (`?lang=en`) and `AIFE-SS-PT` (`?lang=pt`), section "AI for Everyone (AIFE)", `embedRatio: "980:620"`; add the section to SECTION_ORDER/SHORT in `scripts/make-practice-pages.mjs`; run `npm run pages` there and confirm the "also refreshed in" copy. Never touch any Slides Control sheet or CSV. Commit wawiwa-activities and wawiwa-video separately. **Do not push.**

Git trap on this drive: if git says "File exists" about a .lock file, use a temporary `GIT_INDEX_FILE` and move the stale locks to `.git/_stale_locks/`.

## Definition of done
- `npm test` passes in EN and PT; 0 untranslated runs; 22 screens; 46 PT cues (48 in the source, minus the 2 removed with the screen 3 avatar cut), every `en-fixes.json` text fix found and applied, both screen 3 media cuts done (or the narrator one reported as not possible).
- The language button works on every screen, desktop and 375 px wide.
- After Dor's push the page is live at `https://dory-ship-it.github.io/wawiwa-activities/ai-for-everyone/self-study/?lang=pt` (and `?lang=en`).
- Final message to Dor, **in Hebrew, short**, every line starting with a Hebrew word: what was built, the commit hashes, the two links, what Dor must do (push both repos in GitHub Desktop), and open items (screen 12 audio, anything the fit pass could not fit, any missing translation, a media cut that could not be done).
