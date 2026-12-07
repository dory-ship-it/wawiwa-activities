# RESULT: AI in Data, Talia's fixes, coach go-live (Phase 1), Lessons 10 to 15 pages (Phase 2), Lessons 10, 12, 14 version B (Phase 3)

Handoff: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/HANDOFF-aiid-talia-fixes-and-l10-l15.md`. Done by Claude Code on 6 Dec 2026. Phase 1 is done and already live: the pages went out inside Dor's commit `d957547` ("Portuguese", 11:54, pushed), and the Pages deploy of 10:08 UTC succeeded (checked on the live address: the sort is `gSort`, the coach page has no test-draft wording). Phase 2 (L10 to L15 pages) is done and committed (see the Phase 2 section at the end); Phase 3 waits for Dor's go. Rise was not touched.

## בקצרה (עברית)

- שלב 1 גמור: ארבעת התיקונים של טליה (1, 3, 4, 5) ב־L4 ו־L6, בגרסה B ובגרסה A, והמאמן פעיל לסטודנטים ב־L4, L6, L8.
- מיון L4: חזר לוח המיון של טליה (במראה של הערכה), כי המיון של הערכה לא יודע לתת משוב לכל שורה ולהראות "... of 6 match.". זה מה שהיא ביקשה.
- ההוכחה: בדיקת ההתאמה עוברת בשלושת השיעורים, 0 החמצות (L4 665/665, L6 402/402, L8 300/300). כל שינוי שטליה אישרה רשום ב־PARITY-REPORT.md עם הטקסט הישן והחדש.
- המאמן: נרשם ברשומת ההפעלה; המודל נקרא מה־Worker החי (claude-opus-4-8). החבילה לטליה: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/AIID-coach-pack-for-Talia.md` ועותק Word בתיקיית הקורס בכונן.
- הדפים כבר חיים: הם נכנסו לקומיט "Portuguese" של דור (d957547) ונדחפו. נשאר לדחוף שני מאגרים (Practice Studio, wawiwa-video; פקודה למטה), ואז להדביק מחדש ב־Rise את שלושת קודי גרסה B (הכותרת השתנתה). קוד L6 גרסה A: רשות (36 פיקסלים).
- פתוח אצל דור: הודעת 30 יום למכללה (CGC / Maricopa), חלון השמירה של ה־API, שיחה אמיתית אחת על הכתובת החיה אחרי הדחיפה.

## What was done, item by item (Talia's email of 5 Dec 2026)

| # | Talia | Done |
|---|---|---|
| 1 | L4 M2 sort: the kit's sort may stay only if every row gets feedback and the count shows; else her board | The kit's `sortDeck` cannot do either without a kit change, so her board is back, in the kit's look: template `gSort` in `ai-in-data/ai-in-data-l04-selfstudy-kit/templates/guide.js` (a choice per row, "Check my sort", "Yes. " / "Not quite. " and her reason under every row, "N of 6 match. ..."). It records nothing, as her page. The five lines that were "not shown" are shown again. |
| 2 | The coach may be switched on for learners; she wants the texts, the model and the data path | Live for L4, L6, L8 version B (below). Pack for her: `ai-in-data/AIID-coach-pack-for-Talia.md` + `.docx`. |
| 3 | `<b>` characters in L4 M9; "below" wording (version B only) | `&lt;b&gt;` removed in version A (`ai-in-data/ai-in-data-l04-mission-guide/index.html`) and so in B. Version B: "Type your six counts in the box to check them.", "Paste them into the prompt on the next screen and send it. ...", "... read the Learn cards on the next screen." (checked: the prompt is on M3S03, the Learn cards on M2S04). |
| 4 | Submission Brief button; no button for the Capstone Workbook, her two lines instead | `EN-AI4D-04-Submission-Brief.docx` copied from `Lesson_04/4-Submission/` (a student brief, no key) and has a download button (M9S07). In place of the workbook: "Keep working in the Capstone Workbook you started in Lesson 2." / "It is on the Capstone page of this course." (M9S04, no link). |
| 5 | L6 Go Deeper R8: remove "Optional video: coming soon." (both versions) | Removed in version A (`ai-in-data/ai-in-data-l06-mission-guide/index.html`) and B (`removedByTalia` in `planning/lesson.json`). |
| 6 | Films: no change | No change. |
| 7 | Side menu always visible | Not done (kit change, Noy). Listed below. |

Parity (`tests/parity.py`, independent from the builder): L4 PASS 665/665, L6 PASS 402/402, L8 PASS 300/300, 0 misses. Each report has a section "Changed with Talia's approval, 5 Dec 2026" with old and new text; each approved change must be used exactly once, or the gate fails (checked with deliberate wrong changes: all failed as they should).

## Coach go-live (L4, L6, L8 version B)

- Record: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`, rows for L4, L6, L8 (English and Hebrew tables): live from 2026-12-06 on Dor's push; Talia allowed 5 Dec, Dor approved 6 Dec.
- Model and limits, read from the live Worker `practice-studio-proxy` (deployment version 2b349d20, 22 Nov 2026): `claude-opus-4-8`, 300 output tokens per reply, 60,000 tokens per session, only the `dory-ship-it.github.io` origin, no storage.
- "Test draft" wording removed from the three Practice Studio packs (`/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio/activities/aiid-l0{4,6,8}-coach/`), screen notes rebuilt from the new content (L4 93, L6 72, L8 52 screens), live pages rebuilt and copied to `ai-in-data/ai-in-data-l0{4,6,8}-coach/index.html`.
- Pack for Talia: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/AIID-coach-pack-for-Talia.md`, and `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/AIID-coach-pack-for-Talia.docx`. Per lesson: system prompt, grounding pack, panel texts, screen notes, offline tips, word for word; the model; the data path in plain words. Regenerate with `python3 tools/make-aiid-coach-pack.py "<docx path>"`.

## Embed codes (Phase 1)

Re-paste in Rise (the title changed; "(version B ... not approved for learners yet)" is gone):

Lesson 4, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/?v=20261206-1147" title="Lesson 4 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 6, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-selfstudy-kit/?v=20261206-1147" title="Lesson 6 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 8, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l08-selfstudy-kit/?v=20261206-1147" title="Lesson 8 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 6, version A (optional: the page is 36 px shorter, 22937 instead of 22973; the old code only leaves 36 px blank):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-mission-guide/?v=20261206-1147" title="Lesson 6 mission guide" width="100%" height="22937" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```

Lesson 4, version A: no new code. The page is tabbed; the tallest tab is Mission 1 (4544 at 560 px, 6 Dec RESULT) and the change was in Mission 9, which only got shorter, so 4560 stays.

All codes are also in `~/Downloads/Wawiwa - Practice Embed Codes.html` (`npm run pages` in wawiwa-video printed "also refreshed in /Users/doryerushalmi/Downloads").

## Tests

Run on 6 Dec 2026 after the last change, each lesson in its own folder (logs in `planning/*.log`).

| Test | L4 | L6 | L8 |
|---|---|---|---|
| parity (`python3 tests/parity.py`) | PASS 665/665 | PASS 402/402 | PASS 300/300 |
| `npm run check` | passed | 2 known fails (see Noy 4) | 1 known fail (see Noy 4) |
| `npm run walk` (keyboard, every screen) | passed (incl. the sort: one row wrong, every row "Yes. "/"Not quite. " + reason, "5 of 6", fixed, "6 of 6") | passed | passed on the second run (first run: the full-screen line, see Noy 5) |
| `npm run test:scorm` | passed | passed | passed |
| `node tools/test-coach.mjs` | passed | passed | passed |
| `node tools/test-coach-live.mjs` | passed (first run: the Tab step, see Noy 5) | passed | passed |
| `npm run test:fit` | passed | passed | not re-run (L8 learner text did not change) |
| `npm run check:overflow` | 525 states, 0 problems | 267 states, 0 problems | not re-run (as above) |
| `npm run test:review` | cannot run (no graded question, known) | same | same |

## Not measured

- One real conversation with the live coach on the published address, after the push (L4, L6, L8). Everything before was a local stub or the offline coach.
- The new screens on a phone, and with a screen reader.
- How Rise shows the new title (Rise was not touched).

## For Noy (kit changes, not now)

1. A side menu that is always visible (Talia, item 7).
2. A sort that gives feedback on every row and shows "N of M match" (`sortDeck` cannot; L4 keeps its own `gSort` for this).
3. `npm run check` cannot read the key of a lesson's own template, so `gSort` records nothing (no SCORM interaction).
4. `npm run check` asks every lesson for a scored question (L6, L8 have none, by Talia's design), and its "proxy" rule matches Talia's word "the outcome proxy" in L6 (no URL there).
5. The full-screen line of `npm run walk` and the Tab step of `tools/test-coach-live.mjs` are unsteady after a long keyboard session (both passed alone before).
6. As before: full-screen button, allowed-frames list, free-seek films in the kit.

## Open for Dor

- 30-day notice to the college (CGC / Maricopa) about the live coach: open in the record.
- Anthropic API retention window: not set; never say "zero retention".
- After the push: open each of the three lessons on the live address and send one message to the coach.
- Phase 3 (L10, L12, L14 on the kit) waits for your go.

## Where it is saved

- wawiwa-activities: all Phase 1 files in `d957547` (Dor's commit "Portuguese", pushed; it took the work as it stood at 11:54, including a first draft of this file). This file, final: its own commit after that.
- Practice Studio (`/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio`, main): `2a6ad8c`, the three coach packs and their built pages. Not pushed.
- wawiwa-video (`/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video`, main): `1c968c7`, `deliverables.json` only. Committed on main in a temporary worktree, because that checkout is on another session's branch `content/aiid-l10-l14-hope`; the same change is still uncommitted there (identical, merges cleanly). Not pushed.
- Drive (not git): the Per-Center Enablement Record rows, and `AIID-coach-pack-for-Talia.docx` in the AI in Data course folder.

Push (one command, Dor):

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio" push origin main && git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video" push origin main && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```


---

# Phase 2: Lessons 10 to 15 student pages, three reflections (6 Dec 2026)

## בקצרה (עברית)

- תשעת הדפים של טליה (שלושה Mission Guides ושישה משחקים) מתארחים בלי שום שינוי, כל אחד בתיקייה משלו.
- הבדיקה: אין בהם אחסון מקומי (localStorage), אין סקריפטים או גופנים מבחוץ, ואין קישורים לקבצים מקומיים. יש קישור חיצוני אחד (L14) ושבע שורות "Optional video: coming soon." שנשארות עד שיהיו סרטונים.
- שלושה דפי reflection חדשים (L11, L13, L15) בנויים בדיוק כמו של L9: אותה הנחיית מערכת, ורק השאלה, חומר הרקע והקישורים שונים. חומר הרקע נכתב מהמצגת ומכרטיס העזר של השיעור, וטליה צריכה לקרוא אותו לפני שתלמידים משתמשים.
- הגבהים נמדדו בכל המצבים (560 ורחב, הגבוה ביותר +16); 12 שורות נוספו לגיליון קודי ההטמעה.
- הדפים כבר חיים (נכנסו לקומיט "Portuguese" של דור, 311cda7). לא נגעתי ב-Rise. דור: לדחוף את wawiwa-video ואת קובץ התוצאה, ואז Cowork מטמיע ב-Rise.

## The pages, unchanged

Source: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/Lesson_1N/1-Student/`. Each `index.html` is a byte copy.

| Folder | Source | embedHeight |
|---|---|---|
| ai-in-data-l10-mission-guide | Lesson_10/1-Student/S10-Mission-Guide-v4.html | 23430 |
| ai-in-data-l10-send-or-hold | Lesson_10/1-Student/S10-Send-or-Hold-v4.html | 757 |
| ai-in-data-l11-release-fix-hold | Lesson_11/1-Student/S11-Game-Release-Fix-Hold-v4.html | 738 |
| ai-in-data-l12-mission-guide | Lesson_12/1-Student/S12-Mission-Guide-v4.html | 18499 |
| ai-in-data-l12-release-hold-inspect | Lesson_12/1-Student/S12-Release-Hold-Inspect-v4.html | 649 |
| ai-in-data-l13-continue-hold-stop | Lesson_13/1-Student/S13-Game-Continue-Hold-Stop-v4.html | 865 |
| ai-in-data-l14-mission-guide | Lesson_14/1-Student/S14-Mission-Guide-v4.html | 27060 |
| ai-in-data-l14-release-hold-escalate | Lesson_14/1-Student/S14-Game-Release-Hold-Escalate-v4.html | 675 |
| ai-in-data-l15-sign-revise-hold | Lesson_15/1-Student/S15-Game-Sign-Revise-Hold-v4.html | 882 |

What the check found (reported, nothing fixed):
- No localStorage, sessionStorage, IndexedDB or cookies. No outside script, stylesheet or font (system fonts only). No link to a local file. No `window.top`, `alert`, `print` or full-screen call. All nine carry "© 2026 Wawiwa Tech Ltd." and no SME name.
- One outside link: the L14 Mission Guide cites Golle, 2006 (`https://crypto.stanford.edu/~pgolle/papers/census.pdf`) with no `target="_blank"`, so inside Rise a click opens the PDF inside the guide's own frame (or nothing, if that site refuses framing). Not tested in Rise.
- Video placeholders, left as they are until the films exist: L10 four times "Optional video: coming soon." (Go deeper), L12 once ("Optional video: coming soon. Topic: Where the Human Goes."), L14 twice.
- The guides name student files (workbooks, prompt libraries, templates) as text, with no download link, as in the L4 to L9 version A guides.

## Three Mode B reflections

`ai-in-data-l11-reflection`, `ai-in-data-l13-reflection`, `ai-in-data-l15-reflection`: copies of `ai-in-data-l09-reflection` with only the page title, the grounding pack and the `window.ACTIVITY` object changed (checked by diff; the system prompt and the reply prompt are equal to L9's, checked in the build). Grounding from the lesson deck (`_LATEST FROM PRODUCTION/AI_in_DATA_Session1N-*.pptx`) and the lesson's Reference Card only; nothing from 2-Instructor, 3-Instructor-Demos, 5-Quiz or a KEY file. The question type follows the lesson's graded item.

| Lesson | Graded item (closing line) | The question | What to review |
|---|---|---|---|
| 11 | Milestone 2 - Lesson 11 | Your safety fix makes the "ignore your role" test pass. Would you release this version to a colleague, and what do you check first? | Re-run all 8, find the break (slides 16, 17) · Which version can go out? (slides 18, 20) · S11-Reference-Card-v4.pdf |
| 13 | Lesson 13 Submission | For the giving desk's inbox agent, write one stop rule and name one action that must wait for a person. Who enforces each? | Stop rules you can test (slides 14, 15) · Too free or too timid (slides 11, 18) · S13-Reference-Card-v4.pdf |
| 15 | Lesson 15 Quiz | An older draft for Dana is titled "Most requests now close on time." Would you sign that title, and if not, what would you write? | A title is a claim (slides 7, 8) · Every number has an address (slides 12, 13) · S15-Reference-Card-v4.pdf |

Closing lines exactly as the handoff gives them. Each pack forbids writing any part of the graded item (Milestone 2, the submission, the quiz) and names the lesson's own demo facts only.

Two things for Dor and Talia:
- **SME read.** The three grounding packs are new and Claude-written (the system prompt is not). Talia should read them before learners use the pages. They sit inside each `index.html` (`window.LIVE.grounding`).
- **Unit numbers do not match.** The L11 and L13 decks say "Unit 4 · Recurring Data Work, Assistants and Automation" and the L15 deck "Unit 5 · Agents, Governance and Communication", while the L5 to L9 reflection packs list an eight-unit roadmap (L10 to L11 as Unit 5, L12 to L13 as Unit 6, L14 to L15 as Unit 7). The new packs name later lessons by title only and use no unit numbers. The L5 to L9 packs were not changed.

## Live coach record

The three reflections are live AI pages (`LIVE.enabled = true`, as L5, L7, L9). Rows 138 to 140 (and Hebrew row 5) were added to `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`. **Found while doing it:** the live reflections of Lessons 1, 2, 3, 5, 7 and 9 have no rows in that record. Not added here (their go-live dates are not mine to write); Dor's to decide.

## Heights

`node tools/measure-states.mjs <guide|game|reflection> <folder>...` (new, repo root): headless Chrome, widths 560, 760, 820 and 1000, the tallest + 16.
- Guides: every `<details>` open, every Reveal (`.ans`) shown, every option of every question clicked, ending on the tallest feedback. All three are scrolling pages (not tabbed). At 1000 px they are 17748, 15363 and 22391, so a wide column shows empty space under the page.
- Games: every button in every case, twice (page order, then reverse order, so each case is also seen with another answer). The tallest is always at 560 px.
- Reflections: question, the coach's reply (the proxy was blocked, so the page's own fallback reply showed), What to review, Done. The tallest state is the question card with the answer typed (484 at 560, 490 at 760 and wider). A live reply could be longer than the fallback; one up to about seven lines still fits.
- Checked against pages measured before: L6 and L8 guides give the same 22937 and 13954; the L8 game gives 892 + 16 = 908 at 820 px, as recorded.

## Embed codes (Phase 2)

Lesson 10 mission guide:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l10-mission-guide/?v=20261206-1253" title="Lesson 10 mission guide" width="100%" height="23430" style="border:0;" loading="lazy"></iframe>
```

Lesson 10 class game: Send or Hold?:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l10-send-or-hold/?v=20261206-1253" title="Lesson 10 class game: Send or Hold?" width="100%" height="757" style="border:0;" loading="lazy"></iframe>
```

Lesson 11 class game: Release, Fix or Hold?:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l11-release-fix-hold/?v=20261206-1253" title="Lesson 11 class game: Release, Fix or Hold?" width="100%" height="738" style="border:0;" loading="lazy"></iframe>
```

Lesson 11 reflection: testing an assistant before release (in class):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l11-reflection/?v=20261206-1253" title="Lesson 11 reflection: testing an assistant before release (in class)" width="100%" height="506" style="border:0;" loading="lazy"></iframe>
```

Lesson 12 mission guide:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l12-mission-guide/?v=20261206-1253" title="Lesson 12 mission guide" width="100%" height="18499" style="border:0;" loading="lazy"></iframe>
```

Lesson 12 class game: Release, Hold or Inspect:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l12-release-hold-inspect/?v=20261206-1253" title="Lesson 12 class game: Release, Hold or Inspect" width="100%" height="649" style="border:0;" loading="lazy"></iframe>
```

Lesson 13 class game: Continue, Hold, Stop or Workflow:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l13-continue-hold-stop/?v=20261206-1253" title="Lesson 13 class game: Continue, Hold, Stop or Workflow" width="100%" height="865" style="border:0;" loading="lazy"></iframe>
```

Lesson 13 reflection: stop rules and a person on the action (in class):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l13-reflection/?v=20261206-1253" title="Lesson 13 reflection: stop rules and a person on the action (in class)" width="100%" height="506" style="border:0;" loading="lazy"></iframe>
```

Lesson 14 mission guide:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-mission-guide/?v=20261206-1253" title="Lesson 14 mission guide" width="100%" height="27060" style="border:0;" loading="lazy"></iframe>
```

Lesson 14 class game: Release, Hold or Escalate:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-release-hold-escalate/?v=20261206-1253" title="Lesson 14 class game: Release, Hold or Escalate" width="100%" height="675" style="border:0;" loading="lazy"></iframe>
```

Lesson 15 class game: Sign, Revise or Hold:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l15-sign-revise-hold/?v=20261206-1253" title="Lesson 15 class game: Sign, Revise or Hold" width="100%" height="882" style="border:0;" loading="lazy"></iframe>
```

Lesson 15 reflection: a title the page can prove (in class):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l15-reflection/?v=20261206-1253" title="Lesson 15 reflection: a title the page can prove (in class)" width="100%" height="506" style="border:0;" loading="lazy"></iframe>
```

All twelve are also in `~/Downloads/Wawiwa - Practice Embed Codes.html` (`npm run pages` printed "also refreshed in /Users/doryerushalmi/Downloads"). The sheet was built from `main` merged with the films branch `content/aiid-l10-l14-hope` in a temporary copy, so it keeps that branch's rows (EAI M3 es-MX, the L10 to L14 films) as well.

## Not measured (Phase 2)

- The pages inside Rise (Rise was not touched).
- A live coach reply on the three reflections (the fallback reply was used for the height).
- The L14 outside link inside a Rise frame.
- Phones.

## Where it is saved (Phase 2)

- wawiwa-activities: the 12 folders went out in Dor's commit `311cda7` ("Portuguese", 12:39, pushed) and `tools/measure-states.mjs` in his `54a24e4` / `82a2db8`; all 12 pages answer 200 on the live address. This file: its own commit after those. Not pushed.
- wawiwa-video: `deliverables.json` on `main`, commit `2bd04b7`, made in a temporary worktree (the checkout itself stays on the other session's branch). Not pushed.
- Drive (not git): rows 138 to 140 and Hebrew row 5 in the Per-Center Enablement Record.

Push (one command, Dor):

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video" push origin main && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```

---

# Phase 3: Lessons 10, 12, 14 version B on the self-study kit, live coach (6 Dec 2026)

## בקצרה (עברית)

- שלב 3 גמור: שיעורים 10, 12 ו־14 בגרסה ב על ערכת הלמידה העצמית, במראה של נוי, עם המשחקים של טליה בתוך השיעור, כפתורי הורדה לקבצי הסטודנט שלה, ומאמן צ'אט חי בכל שיעור.
- ההוכחה: בדיקת ההתאמה עוברת בשלושת השיעורים, 0 החמצות (L10 343/343, L12 321/321, L14 549/549). כל השאלות עם המפתח שלה.
- סטייה מה־handoff: "אותו builder" לא היה אפשרי. שיעורים 10 ו־12 כתובים בצורה אחת, 14 בצורה אחרת, ושתיהן שונות מ־6 ו־8. לכן builder אחד ל־10 ו־12 ו־builder נפרד ל־14, עם אותה תבנית, אותו מראה ואותה בדיקת התאמה.
- המאמן: נרשם ברשומת ההפעלה (שורות 141 עד 143, ושורה 6 בעברית); הטקסטים שלו נוספו לחבילה של טליה (md ו־docx).
- סרטים: עוד אין. ב־wawiwa-video אין RESULT לסרטים של 10 עד 14, אז שורות "Optional video: coming soon." של טליה נשארו, ושלב 7 (הסרטים בגרסה א) מחכה.
- נשאר לדור: לדחוף שלושה מאגרים (פקודה למטה), ולהטמיע ב־Rise את שלושת הקודים.

## What was built

| | L10 | L12 | L14 |
|---|---|---|---|
| Folder | `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/ai-in-data-l10-selfstudy-kit/` | `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/ai-in-data-l12-selfstudy-kit/` | `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/ai-in-data-l14-selfstudy-kit/` |
| Source (version A, unchanged) | `ai-in-data-l10-mission-guide/index.html` | `ai-in-data-l12-mission-guide/index.html` | `ai-in-data-l14-mission-guide/index.html` |
| Screens | 74 | 72 | 80 |
| Her questions (graded, her key) | 10 | 10 | 11 |
| Her game, inside the lesson | Send or Hold (`ai-in-data-l10-send-or-hold`) | Release, Hold, Inspect (`ai-in-data-l12-release-hold-inspect`) | Release, Hold, Escalate (`ai-in-data-l14-release-hold-escalate`) |
| Student files, download buttons | Capstone Entry 10 Instructions, Practice Workbook, Prompt Library, Skill 6 Template, Submission Brief (from `4-Submission`, checked: no key) | Capstone Entry 12 Instructions, Practice Workbook, Prompt Library | Business Context, Gift Policy, Practice Workbook, Prompt Library, Shadow Assistant Instructions, Shared Skill, Weak Test Copy, Capstone Entry 14 |
| Live coach page | `ai-in-data-l10-coach/` | `ai-in-data-l12-coach/` | `ai-in-data-l14-coach/` |

Kit: 0.2.3, the same as Lessons 4, 6, 8 (Noy's kit repo is now at 0.2.10; not updated here, so the six lessons stay on one version). Films: none yet for these lessons, so her "Optional video: coming soon." lines stay where she put them.

**Not the same builder (said before writing):** the handoff asked for the L4/L6/L8 builder. Lessons 10 and 12 use one HTML form (cards with `data-why`, a script with her two feedback openings), Lesson 14 another (`div.q` with feedback per option, links, help boxes, cases, tables), and both differ from Lessons 6 and 8. So `planning/build-content.py` is shared by L10 and L12, and L14 has its own. Template (`templates/guide.js`), look (`lesson.css`), coach notes (`planning/coach-notes.py`) and tests (`tests/check.mjs`, `walk.mjs`, `review.mjs`) are the same file in all three. The parity gate (`tests/parity.py`, independent from the builder) is shared by L10 and L12, own for L14.

What the template gained (for Noy): her links, a closed answer with its question, her prompt in a layer with her own Copy word (L14), conversation turns with a label, boxes with a title, tables, case text, tag cards, meta lines, and `gQuiz` in two forms: her two openings plus the reason (L10, L12; a wrong first answer also shows the right option, as in her page) or each option's own feedback (L14, the right option is not shown, as in her page). Only the first answer is recorded (SCORM), as in L4.

## Parity

| Lesson | Result | Source nodes | Questions | Coach tips of ours |
|---|---|---|---|---|
| L10 | PASS, 0 misses | 343 / 343 | 10, her key | 11 on 74 screens |
| L12 | PASS, 0 misses | 321 / 321 | 10, her key | 10 on 72 screens |
| L14 | PASS, 0 misses | 549 / 549 | 11, her key | 9 on 80 screens |

Reports: `PARITY-REPORT.md` in each kit folder. No text of hers was changed or left out.

## Coach go-live (L10, L12, L14)

- Same approval as Lessons 4, 6, 8: Talia allowed the coach for this course (5 Dec), Dor approved these lessons in the handoff (6 Dec).
- Record: rows 141 to 143 and Hebrew row 6 in `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`.
- Packs: `/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio/activities/aiid-l10-coach/`, `aiid-l12-coach/`, `aiid-l14-coach/`; screen notes from the version B content (74, 72, 80), built with `config/center.coach-live.json`, copied to `ai-in-data/ai-in-data-l1N-coach/index.html` (byte-identical to `dist/`).
- Model and limits: as Phase 1 (live Worker 2b349d20: `claude-opus-4-8`, 300 output tokens, 60,000 tokens per session).
- Pack for Talia, now Lessons 4, 6, 8, 10, 12 and 14: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/AIID-coach-pack-for-Talia.md` and `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/AIID-coach-pack-for-Talia.docx` (tool: `tools/make-aiid-coach-pack.py`).

## Embed codes (Phase 3)

New blocks in Rise (16:9, the same as Lessons 4, 6, 8: `embedRatio` 1280:720, `embedHeight` 563; same kit, same stage, so the Phase 1 stage measurements hold; not measured again, not checked inside Rise):

Lesson 10, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l10-selfstudy-kit/?v=20261206-1352" title="Lesson 10 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 12, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l12-selfstudy-kit/?v=20261206-1352" title="Lesson 12 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 14, version B:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-selfstudy-kit/?v=20261206-1352" title="Lesson 14 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Also in `~/Downloads/Wawiwa - Practice Embed Codes.html` (`npm run pages` printed "also refreshed in /Users/doryerushalmi/Downloads"). The coach pages have no row, as for Lessons 4, 6, 8: they open from the kit's coach button, not as an embed.

## Tests (Phase 3)

Run on 6 Dec 2026, each lesson in its own folder.

| Test | L10 | L12 | L14 |
|---|---|---|---|
| parity (`python3 tests/parity.py`) | PASS 343/343 | PASS 321/321 | PASS 549/549 |
| `npm run check` | passed (warnings only: 38 screens over the word budget) | passed (37) | passed (44) |
| `node tests/fit-report.mjs` | every page fits in 536 px | same | same |
| `npm run walk` (keyboard, every screen, every question, first answer wrong) | passed, 351 checks | passed, 307 | passed, 428 (second run, after the link fix) |
| `npm run test:fit` (every screen in every state, 1280 x 720 and 1024 x 576) | passed, 1,724 | passed, 1,652 | passed, 1,924 (second run) |
| `npm run test:scorm` | passed, 347 | passed, 303 | passed, 424 (second run) |
| `npm run check:overflow` | 363 states, 0 problems | 333 states, 0 problems | 441 states, 0 problems |
| `npm run test:review` | 1 known fail: thumbnails 61 of 74 | same, 59 of 72 | same, 64 of 80 |
| `node tools/test-coach.mjs` | passed | passed | passed |
| `node tools/test-coach-live.mjs` | 1 fail, review mode only (For Noy 2) | passed | passed |

The review-test line is the kit's known limit (it scrolls far enough for about 60 thumbnails), recorded for Lessons 4, 6, 8.

**Fixed after the first run (L14):** her one outside link (M11S02, "Golle, 2006") was 28 px high, under the 44 px touch target. It now has 8 px of padding above and below, and its paragraph 8 px of room underneath (`lesson.css`, the same file in all three kits; Lessons 10 and 12 have no outside link, so nothing changes there). Walk, fit, scorm, overflow and coach-live were run again on L14 and passed; every page still fits.

## Not measured (Phase 3)

- One real conversation with the live coach on the published address (L10, L12, L14).
- The three lessons inside a Rise block, on a phone, with a screen reader.
- On Windows (Segoe UI): not measured; measured on a Mac.

## For Noy (Phase 3)

1. The template additions above, and `gQuiz`, live in each lesson's `templates/guide.js`; if the kit wants them, they are ready to lift.
2. The kit's review bar (`?review=1`) covers the coach button when a lesson's title is long (L10, "Mission 1 · Map the Pipeline to the Cards"), so `tools/test-coach-live.mjs` fails its review-mode line on L10. Learners never see that bar.
3. As before: the review test scrolls far enough for about 61 to 64 thumbnails; word budget warnings (L10 38, L12 37, L14 44 screens, her text kept word for word); the side menu (Talia, item 7).

## Open for Dor (Phase 3)

- Push the three repositories (below), then add the three blocks in Rise.
- After the push: open each lesson on the live address and send one message to the coach.
- Films for Lessons 10 to 14: when the wawiwa-video RESULT exists, they go into version A and here (step 7 of the handoff).
- As before: the 30-day notice to the college, the Anthropic API retention window.

## Where it is saved (Phase 3)

- wawiwa-activities: the three kit folders (`ai-in-data/ai-in-data-l10-selfstudy-kit/`, `-l12-`, `-l14-`), the three coach pages (`ai-in-data/ai-in-data-l10-coach/`, `-l12-`, `-l14-`), `tools/make-aiid-coach-pack.py`, `ai-in-data/AIID-coach-pack-for-Talia.md`, this file: one commit, the next after `fd88395` (its hash is in the report to Dor). Not pushed.
- Practice Studio (`/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio`, main): `73e1224`, the three coach packs and their built pages. Not pushed.
- wawiwa-video (`/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video`, main): `2810325`, `deliverables.json` only, committed on main in a temporary worktree (that checkout stays on another session's branch `content/aiid-l10-l14-hope`, untouched). Not pushed.
- Drive (not git): rows 141 to 143 and Hebrew row 6 in the Per-Center Enablement Record; `AIID-coach-pack-for-Talia.docx` in the AI in Data course folder (backups of both before the change: scratchpad only).

Push (one command, Dor):

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio" push origin main && git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video" push origin main && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```
