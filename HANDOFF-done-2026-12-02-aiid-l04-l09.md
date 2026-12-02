# HANDOFF: AI in Data, Lessons 4-9, student pages on GitHub Pages (2 Dec 2026)

**בעברית בקצרה:** טליה מסרה את שיעורים 4 עד 9. Cowork כבר המיר את כל הקבצים לתבנית של Wawiwa (בלי השם של טליה, Session הפך ל־Lesson). כאן צריך לארח את קבצי ה־HTML של הסטודנטים ב־GitHub Pages, לבנות שלושה דפי reflection לשיעורים 5, 7, 9, להוסיף שורות לגיליון קודי ההטמעה, ולעשות commit. דור עושה push.

Written by Claude (Cowork) for Claude Code. Plan: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/AI_in_DATA_L01-L09_Build_Plan_2026-12-02.md`

## Source (on the drive, not in git) - use these copies, never Talia's raw folder
`/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/Lesson_0N/1-Student/`
Already converted: the "© Talia Morchi" line is "© 2026 Wawiwa Tech Ltd.", and "Session N" reads "Lesson N". Log: `.../AI in Data Course/_rebrand_log_2026-12-02.json`.

## 1. Host the student HTML, unchanged, one folder each under `ai-in-data/`
| New folder | index.html = |
|---|---|
| ai-in-data-l04-mission-guide | Lesson_04/1-Student/EN-AI4D-04-Mission-Guide.html |
| ai-in-data-l04-change-it-or-not | Lesson_04/1-Student/EN-AI4D-04-Activity-Change-It-Or-Not.html |
| ai-in-data-l04-where-is-the-failure | Lesson_04/1-Student/EN-AI4D-04-Activity-Where-Is-The-Failure.html |
| ai-in-data-l05-approve-correct-hold | Lesson_05/1-Student/EN-AI-DATA-05-Activity-Approve-Correct-Hold-v4.html |
| ai-in-data-l06-mission-guide | Lesson_06/1-Student/S06-Mission-Guide-v4.3.html |
| ai-in-data-l06-metric-review-board | Lesson_06/1-Student/S06-Metric-Review-Board-v4.html |
| ai-in-data-l08-mission-guide | Lesson_08/1-Student/S08-Mission-Guide-v5.html |
| ai-in-data-l08-publish-check-hold | Lesson_08/1-Student/S08-Publish-Check-Hold-v4.html |

Checked in Cowork: none of them uses localStorage, links to local files or loads scripts from outside (two load a Google Font). The three Mission Guides still show "Video link will be added here" / "coming soon" in two places each; leave them, the videos come later.
Do not edit content. The only allowed change is none. If a page breaks inside an iframe, report it instead of fixing it.

## 2. Three Mode B reflections, like `ai-in-data-l03-reflection`
`ai-in-data-l05-reflection`, `ai-in-data-l07-reflection`, `ai-in-data-l09-reflection`. Copy l03, swap only the `window.ACTIVITY` object and the grounding pack. System prompt unchanged.
- Grounding from the lesson's own deck and student files only (`Lesson_0N/1-Student/`, deck text from `_LATEST FROM PRODUCTION/AI_in_DATA_Session0N-*.pptx`). Never from `2-Instructor`, `3-Instructor-Demos`, `5-Quiz` or any KEY file.
- Closing lines, exact: L5 "What's due after this lesson: Lesson 5 Quiz, in Assignments." L7 "What's due after this lesson: Milestone 1 - Lesson 7, in Assignments." L9 "What's due after this lesson: Lesson 9 Quiz, in Assignments."
- The word is Lesson. No "in Canvas". No SME or partner names.
- The question: short, one judgement call from that lesson's practice, asked inside the lesson's scenario (L5 the catering messages, L7 Mesa repeat orders, L9 Census county enrichment).

## 3. Embed sheet
Measure each page in headless Chromium at 820px and add one row per folder to `wawiwa-video/deliverables.json` `practices` (section "AI in Data (60H)"), then `npm run pages` so the sheet regenerates and is copied to ~/Downloads under its four names. Mission Guides are tall: record the measured height, do not guess.

## 4. Commit
`git commit --only` the new folders (and in wawiwa-video only deliverables.json + out/). Never a bare commit. Dor pushes from GitHub Desktop.
When done, rename this file to `HANDOFF-done-2026-12-0N-aiid-l04-l09.md` and tell Dor the live URLs.
