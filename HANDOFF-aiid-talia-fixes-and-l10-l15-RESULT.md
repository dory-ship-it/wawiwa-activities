# RESULT: AI in Data, Talia's fixes, coach go-live (Phase 1)

Handoff: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/HANDOFF-aiid-talia-fixes-and-l10-l15.md`. Done by Claude Code on 6 Dec 2026. Phase 1 is done and already live: the pages went out inside Dor's commit `d957547` ("Portuguese", 11:54, pushed), and the Pages deploy of 10:08 UTC succeeded (checked on the live address: the sort is `gSort`, the coach page has no test-draft wording). Phase 2 (L10 to L15 pages) has not started: it waits for Dor's go after this report. Rise was not touched.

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
- Phase 2 waits for your go.

## Where it is saved

- wawiwa-activities: all Phase 1 files in `d957547` (Dor's commit "Portuguese", pushed; it took the work as it stood at 11:54, including a first draft of this file). This file, final: its own commit after that.
- Practice Studio (`/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio`, main): `2a6ad8c`, the three coach packs and their built pages. Not pushed.
- wawiwa-video (`/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video`, main): `1c968c7`, `deliverables.json` only. Committed on main in a temporary worktree, because that checkout is on another session's branch `content/aiid-l10-l14-hope`; the same change is still uncommitted there (identical, merges cleanly). Not pushed.
- Drive (not git): the Per-Center Enablement Record rows, and `AIID-coach-pack-for-Talia.docx` in the AI in Data course folder.

Push (one command, Dor):

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio" push origin main && git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video" push origin main && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```
