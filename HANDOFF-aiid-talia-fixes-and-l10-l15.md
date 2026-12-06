# HANDOFF: AI in Data, Talia's answers (fixes + coach) and Lessons 10-15 (6 Dec 2026)

**בעברית בקצרה:** טליה אישרה את גרסה 2 (העיצוב של נוי) בתנאים. שלב 1: התיקונים שלה בשיעורים 4, 6 ו־8, והפעלת המאמן לסטודנטים. שלב 2: לארח את דפי שיעורים 10 עד 15 (שלושה Mission Guides ושישה משחקים) ושלושה דפי reflection. שלב 3: שיעורים 10, 12, 14 על הערכה, כמו 4, 6, 8. דור החליט שגרסה 2 הולכת למריקופה. דור עושה push.

Written by Claude (Cowork) for Claude Code. Dor approved every item below on 6 Dec. Previous work: `HANDOFF-aiid-selfstudy-films-and-kit-RESULT.md`.

## Talia's answers (her email, 5 Dec), binding
1. Sort (L4 M2): our kit sort may stay **only if** the learner gets feedback on every row (right or wrong) **and** sees at the end how many of 6 matched. Otherwise put her board back. Use her own strings: "Yes. " / "Not quite. " per row and "... of 6 match." at the end.
2. Coach: may be switched on for learners. She wants its texts and instructions, the model it runs on, and what happens to what a learner types (e.g. pasted data).
3. Text fixes, approved: L4 M9 remove the `<b>` `</b>` characters (both versions). L4 M2 "Type your six counts below" -> "Type your six counts in the box". L4 M3 "below" -> "on the next screen" in both places ("Paste them into the prompt on the next screen", "read the Learn cards on the next screen"). Version B only for the two wording fixes (in version A the box and prompt really are below).
4. `EN-AI4D-04-Submission-Brief.docx`: add a download button (source: `.../AI in Data Course/Lesson_04/4-Submission/`). `EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx`: **no** button. In its place her line, with our Lesson rule: "Keep working in the Capstone Workbook you started in Lesson 2." plus "It is on the Capstone page of this course." (no link: a Rise page has no stable address inside SCORM). Cowork builds the Capstone page in Rise.
5. L6 Go Deeper R8: remove the line "Optional video: coming soon." in both versions.
6. Films: she reviews this week. No change.
7. Side menu always visible: kit change (Noy). Not now; list it for Noy.

## Phase 1: fixes and coach (then commit, stop, report)
- Apply 1, 3, 4, 5 to `ai-in-data-l04-selfstudy-kit`, `ai-in-data-l06-selfstudy-kit` and, for the `<b>` and R8 lines, to `ai-in-data-l04-mission-guide` and `ai-in-data-l06-mission-guide`. Re-run parity (the changed strings are Talia-approved: record them in PARITY-REPORT as "changed with Talia's approval, 5 Dec" with old and new text), and every kit test.
- Coach go-live for L4, L6, L8 version B: follow `wawiwa-policies` live-ai-coach-enablement (the go-live record). Remove "(version B ... not approved for learners yet)" from the iframe titles and give new embed codes.
- For Talia: one file `ai-in-data/AIID-coach-pack-for-Talia.md` (and a .docx copy on the drive at `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/`): per lesson the coach's system prompt, grounding pack, screen notes and offline tips, word for word; the model as **read from the live Worker config** (not from memory); and the data path in plain words (browser redaction, server redaction, what is stored, retention, no training). Mark anything not measured as not measured.

## Phase 2: Lessons 10-15 student pages, unchanged (then commit, stop, report)
Source: Wawiwa-template copies at `.../AI in Data Course/Lesson_1N/1-Student/` (never 2-Instructor, 3-Instructor-Demos, 5-Quiz, KEY files; never the raw folder).
| New folder | index.html = |
|---|---|
| ai-in-data-l10-mission-guide | Lesson_10/1-Student/S10-Mission-Guide-v4.html |
| ai-in-data-l10-send-or-hold | Lesson_10/1-Student/S10-Send-or-Hold-v4.html |
| ai-in-data-l11-release-fix-hold | Lesson_11/1-Student/S11-Game-Release-Fix-Hold-v4.html |
| ai-in-data-l12-mission-guide | Lesson_12/1-Student/S12-Mission-Guide-v4.html |
| ai-in-data-l12-release-hold-inspect | Lesson_12/1-Student/S12-Release-Hold-Inspect-v4.html |
| ai-in-data-l13-continue-hold-stop | Lesson_13/1-Student/S13-Game-Continue-Hold-Stop-v4.html |
| ai-in-data-l14-mission-guide | Lesson_14/1-Student/S14-Mission-Guide-v4.html |
| ai-in-data-l14-release-hold-escalate | Lesson_14/1-Student/S14-Game-Release-Hold-Escalate-v4.html |
| ai-in-data-l15-sign-revise-hold | Lesson_15/1-Student/S15-Game-Sign-Revise-Hold-v4.html |
Check each for localStorage, local links, outside scripts; report, do not fix content. Mission Guide video placeholders stay until the films exist (wawiwa-video handoff of the same date).
Three Mode B reflections like `ai-in-data-l05-reflection`: `ai-in-data-l11-reflection`, `-l13-`, `-l15-`. Grounding from that lesson's deck (`_LATEST FROM PRODUCTION/AI_in_DATA_Session1N-*.pptx`) and student files only. Closing lines: L11 "What's due after this lesson: Milestone 2 - Lesson 11, in Assignments." L13 "What's due after this lesson: Lesson 13 Submission, in Assignments." L15 "What's due after this lesson: Lesson 15 Quiz, in Assignments."
Measure every page (version A rule: all sections open, narrow 560 px and wide, tallest + 16), rows in `wawiwa-video/deliverables.json`, `npm run pages`, codes in the RESULT file.

## Phase 3: L10, L12, L14 version B on the kit (after Dor says continue)
Exactly as L4/L6/L8 version B (same builder, Noy's look, parity gate with zero misses, her games inside, download buttons for her student files, films at her places when they exist, coach pack per lesson, live after Talia's coach approval rules above). Then the films into the version A guides when the wawiwa-video RESULT exists.

## Output, commit
`HANDOFF-aiid-talia-fixes-and-l10-l15-RESULT.md` with every embed code per phase. `git commit --only`; Dor pushes. Do not touch Rise.
