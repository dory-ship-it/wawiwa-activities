# AI in Data, Lesson 14: the Mission Guide on the self-study kit (version B)

## בקצרה (עברית)

- מה זה: מדריך המשימות של טליה לשיעור 14 ("Responsible AI Audit of Your Workflow"), אותו טקסט בדיוק, בעיצוב של ערכת הלמידה העצמית של נוי (kit 0.2.3, כמו שיעורים 4, 6, 8). גרסה א' נשארת ב־`ai-in-data/ai-in-data-l14-mission-guide/`.
- ההוכחה: `PARITY-REPORT.md` בתיקייה הזו. 549 מתוך 549 קטעי הטקסט שלה נמצאים, באותו סדר, 0 החמצות; 11 השאלות שלה עם המפתח שלה.
- המאמן חי לסטודנטים (טליה אישרה את המאמן לקורס ב־5 בדצמבר 2026, דור אישר את השיעור ב־6 בדצמבר; רשום ברשומת ההפעלה).
- שינוי תוכן: לא עורכים את `content/l14.json` ביד. מעדכנים את גרסה א' ומריצים `npm run build`.

## What this is

Talia's Lesson 14 Mission Guide (`ai-in-data/ai-in-data-l14-mission-guide/index.html`) carried word for word onto the self-study kit: 80 screens, her 11 questions with her key (first answer recorded), her game opened inside the lesson, a download button for each student file she names, and the live chat coach (`ai-in-data/ai-in-data-l14-coach/`).

- Build: `npm run build` (`planning/build-content.py`, its own (Lesson 14 is written in another form), then `tools/stamp.mjs`).
- Heights: `node tests/fit-report.mjs --blocks --write --fresh`, build again, then `node tests/fit-report.mjs` (every page within 536 px).
- Proof: `python3 tests/parity.py` (independent from the builder). Then `npm run check`, `npm run walk`, `npm run test:fit`, `npm run test:scorm`, `npm run check:overflow`, `node tools/test-coach.mjs`, `node tools/test-coach-live.mjs`.
- Coach notes: `python3 planning/coach-notes.py "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio/drafts/aiid-l14-coach"`, then the Practice Studio pipeline (see the RESULT of 6 Dec 2026, Phase 3).
- The template (`templates/guide.js`), stylesheet (`lesson.css`), coach notes and tests are the same file in Lessons 10, 12 and 14: a change to one is copied to the others.

Record of the work: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/HANDOFF-aiid-talia-fixes-and-l10-l15-RESULT.md`, Phase 3.
