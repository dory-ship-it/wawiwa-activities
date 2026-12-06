# HANDOFF: AI in Data, last fixes before Dor publishes V2 to Maricopa (6 Dec 2026)

Written by Claude (Cowork) for Claude Code. Open Claude Code in `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities` and say: "Read and do: HANDOFF-aiid-maricopa-final-fixes.md".

## בקצרה (עברית)

- **סרטונים:** להכניס את חמשת הסרטונים החדשים (שיעורים 10, 12, 14) לערכה (גרסה ב) ולמדריכי המשימות (גרסה א), במקומות שבטבלה. שתי השורות "Optional video: coming soon." בשיעור 10 (פתיחה ומשימה 1) נשארות, כי אין להן סרטון. השאלה עליהן הולכת לטליה.
- **מאמן:** המאמן בשיעור 14 אמר לסטודנט ש-Escalate "לא מונח שמשתמשים בו כאן", אבל המשחק שסוגר את השיעור נקרא Release, Hold or Escalate. התיקון: המאמן לא קובע שמשהו לא קיים בשיעור רק כי הוא לא במסך הנוכחי. התיקון חל על כל ששת המאמנים (4, 6, 8, 10, 12, 14), ואחריו מעדכנים את החבילה לטליה.
- **מספרי יחידות:** להוריד מספרי יחידות מחומר הרקע של הרפלקציות בשיעורים 5, 7, 9, כמו שכבר נעשה ב-11, 13, 15, כי הם סותרים את המצגות.
- **רשומת ההפעלה:** להוסיף את השורות החסרות לרפלקציות החיות של שיעורים 1, 2, 3, 5, 7, 9, עם תאריך מתוך git.
- **מה לא לגעת:** ב-Rise לא נוגעים (Cowork מטמיע), ולא בשינויי ערכה של נוי. בסוף: קובץ RESULT עם קודי הטמעה חדשים ופקודת push אחת לדור.

## Context

- The course going to Maricopa (CGC) is Rise "AI in Data V2" (`7FwQX_3-iR9GDSD14NwtYUQLg2zfIPDt`). Its L4, L6, L8, L10, L12, L14 Self-Study Guides embed the version B kits (`ai-in-data/ai-in-data-l1N-selfstudy-kit/`, L10/12/14 at `?v=20261206-1352`, L4/6/8 at `?v=20261206-1147`). Cowork placed the L10/12/14 kit embeds on 6 Dec and removed the separate game blocks.
- Version A guides (`ai-in-data/ai-in-data-l1N-mission-guide/`) are used in Rise course V1 (`hUgytDz_LWvOVK8ZToYsN2BWg8d0FKDT`).
- Previous handoff and its RESULT: `HANDOFF-aiid-talia-fixes-and-l10-l15.md`, `HANDOFF-aiid-talia-fixes-and-l10-l15-RESULT.md` (step 7 there: films into version A and B when they exist). They exist now.

## 1. Five films into L10, L12, L14 (version B kit and version A guide)

Source: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video/HANDOFF-aiid-l10-l14-films-RESULT.md` (commit `9f0daf9` on branch `content/aiid-l10-l14-hope`). Dor watched and approved all five on 6 Dec.

| Lesson | Film | Vimeo id | h= | Exact place (from the RESULT) |
|---|---|---|---|---|
| L10 | Why Reports Fail on Refresh | 1253048741 | 8d2dd2e1f1 | Mission 5 · Refresh on November, Go deeper line "Optional video: coming soon." |
| L10 | Percentage Points and the Narrative Check | 1253048751 | 885b5ef036 | Mission 8 · Every Sentence Earns Its Number, Go deeper |
| L12 | Where the Human Goes | 1253048773 | 9da1c0a4ab | Mission 5 · Put the Human in the Path, Go deeper line "Optional video: coming soon. Topic: Where the Human Goes." |
| L14 | Removing Names Is Not Enough | 1253048796 | 07c807046e | M3 · Pseudonymize and Keep the Key Local, after Check |
| L14 | A Filter Is Not a Fence | 1253048809 | ebc5086219 | M8 · The Note Is Not Your Boss, after Annotated Replay 2 Part 2 |

- Do it exactly the way the L4, L6, L8 films went in (`HANDOFF-done-2026-12-06-aiid-selfstudy-films-and-kit.md` and its RESULT): the same film screen in the kit, the same iframe attributes in version A (`allow="fullscreen; picture-in-picture" allowfullscreen`), and the "coming soon" line at that place replaced by the film, recorded as an approved change so the parity gate still passes with 0 misses.
- If the place in the table and the placeholder line do not match (L14: the films sit "after Check" and "after Annotated Replay 2 Part 2"; L14 has two placeholders), stop and say so in the RESULT before you move or remove any of her lines.
- Leave as they are: the L10 Start and Mission 1 placeholders (no film, no brief). The question about them goes to Talia in Dor's email.
- Coach screen notes: rebuild them if a screen's text changed.
- Run the full test set per kit (parity, check, walk, test:fit, test:scorm, check:overflow, test-coach, test-coach-live). Re-measure the three version A guides with `tools/measure-states.mjs` (they grow by the film frames).
- wawiwa-video: the film rows in `deliverables.json` are on `content/aiid-l10-l14-hope`. Merge that branch into `main` without force. It also carries `f96240f` (EAI M3 es-MX embed rows) and `2ea02ec` (Spanish), both from Dor's other sessions. If `deliverables.json` conflicts, keep both sides' rows. The checkout is on another session's branch, so use a temporary worktree, as before.

## 2. The coach must not deny what is in the lesson (all six AIID kit coaches)

Observed by Cowork on the live address, 6 Dec, L14 kit, Start screen. Question: "What is the difference between Hold and Escalate in this lesson?" Reply: "This lesson names Hold and release for review in M10. ... Escalate is not a term used here. What open item is making you consider a hold?" But Escalate is in the lesson: M10S06 is her game "Release, Hold or Escalate", and the word is in the coach page's own notes for that screen. The coach only had the Start screen's notes, so it told a student something false.

Fix, for L4, L6, L8, L10, L12, L14:
- A rule in the system prompt: the coach sees the notes for the current screen only. When a term, file or step is not in them, it says it is not on this screen (and, if the lesson map shows where it comes, names that mission). It never says the lesson does not use it.
- If the token budget allows, also give the coach a short lesson-wide term list, built from her text only (mission titles and her terms, nothing invented), so it can say where a term comes. Say in the RESULT whether you added it and how many tokens it costs per request.
- If this prompt is the shared Practice Studio coach template, fix it there and list in the RESULT which other programs pick it up on their next rebuild. Do not rebuild other programs now.
- Rebuild the six coach pages and regenerate the pack for Talia (`tools/make-aiid-coach-pack.py`, both `ai-in-data/AIID-coach-pack-for-Talia.md` and `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/AIID-coach-pack-for-Talia.docx`). Dor attaches that docx to his email to Talia, so it must be the final one.
- Test: `test-coach` and `test-coach-live` on all six. Then, after Dor's push, ask the same question on the L14 Start screen on the live address and paste the reply into the RESULT. Mark it "not measured" if you cannot reach the live address.
- Check the reflection pages (L1, L2, L3, L5, L7, L9, L11, L13, L15) for the same failure. Change them only if their prompt can produce it, and say which.

## 3. No unit numbers in the L5, L7, L9 reflection grounding packs

The Phase 2 RESULT found that the L11 and L13 decks say "Unit 4" and the L15 deck "Unit 5", while the L5 to L9 reflection packs list an eight-unit roadmap (L10 to L11 as Unit 5, and so on). Remove the unit numbers from the L5, L7, L9 packs and name later lessons by title only, the same as the L11, L13, L15 packs. Touch nothing else in those packs. If the roadmap came from Talia's own material (and not from us), do not change it: write that in the RESULT instead, and Cowork will ask her.

## 4. Enablement record: the missing live reflections

`/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md` has no rows for the live reflections of L1, L2, L3, L5, L7, L9 (found in Phase 2). Add them in the English and the Hebrew tables. Use the date of the first pushed commit in which each page had `LIVE.enabled = true`, marked "date from git log", with the model and limits read from the live Worker, as for rows 138 to 143. If a date cannot be found, write "unknown".

## Out of scope

- Rise (Cowork places the new embed codes and republishes Review; Dor exports to Maricopa).
- Noy's kit items: always-visible side menu, the review bar over the coach button, the thumbnails test.
- The L14 outside link: it already opens in a new tab in the kit (`templates/guide.js` line 38). Version A stays her byte copy.

## RESULT

Write `HANDOFF-aiid-maricopa-final-fixes-RESULT.md` next to this file, with a short Hebrew summary at the top, and:
- the new embed codes: the three kits at a new `?v=`, and the three version A guides with their measured heights;
- the tests table and what was not measured;
- what changed in the coach prompt, the token cost, and which other programs share it;
- where it is saved (commit hashes) and one push command for Dor that covers every repository you changed.

Then rename this file to `HANDOFF-done-2026-12-06-aiid-maricopa-final-fixes.md`.
