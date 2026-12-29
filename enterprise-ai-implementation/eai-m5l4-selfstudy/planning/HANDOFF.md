# EAI M5 L4 self-study: handoff

**State (28 Dec 2026):** the whole lesson is built: 36 screens, 13 scored items, pass mark 70, a silent personal path, two films, a coach page. Kit 0.3.37. Noy approved the plan (STOP 1) and the design direction (after the redesign round). Screen 3 was rewritten and the pointer hand replaced after her first notes. STOP 3: Noy's notes on the whole lesson came on 28 Dec 2026 and were fixed in one round (below). **Done:** Noy looked again on the site and said the lesson is finished (28 Dec 2026). Left: the coach page of 99b9eaa5 goes up with the next Push; the SCORM zip is made again when the module goes to Blossom; the films by ear; the three questions for the head of field.

**Read:** BOARD.md, LESSON-CARD.md, NOY-EYES.md (what the fresh-eyes review found and what was left). The content is written by `planning/build-content.mjs`: edit there, run it, then `npm run stamp`. Never edit `content/m5l4.json` or `index.html` by hand.

**Tests:** `npm run check`, `node tests/walk.mjs` (and `--wrong`), `tests/adapt.mjs`, `tests/hands.mjs mouse|keys|touch`, the kit's coach, review, revisit, scorm, fit and overflow tests. The kit's `walk-wrong.mjs` does not know this lesson's own screen types; use `tests/walk.mjs --wrong`. Run overflow in groups with `--only`.

**Coach:** on, by Noy's standing decision (skill, `agents/coach-rules.md`); live, exams A and B passed on 28 Dec 2026, see `GO-LIVE.md`. If the pack changes, rebuild the page in Practice Studio (`activities/eai-m5l4-coach`, config `center.coach-live.json`) and copy it to `eai-m5l4-coach`. Then run both exams again on what changed.

**The round of 28 Dec 2026 (Noy's notes):** no icon in the line under the heading; no "not scored" tag; the kit draws the tries line ("Try 1 of 2", "1 try"); no sentence of ours speaks of tries. B3 question left, run right. B5 asks "did the employees get help?" beside two numbers, no glow. C1 two buttons, the run is a panel with a quiet link, photo cropped (`desk-top.jpg`). D1 keeps the case numbers (known from Lessons 2 and 3) and adds each request; a final feedback was added. The turquoise glow on the next target is gone from every screen; the demo hand shows it. D3 and F2 are the kit's workbookStop (F2 the return visit), F5 is homeStop, with a shot of the first page of Dor's pages in the laptop (`class-practice-page.jpg`, `home-practice-page.jpg`: take them again if the pages change). The button that copies the two cases is on F4, where they are written. E3 has six cases, only the four fixes are buttons. F1 shows what was tested instead of a photo. F3, F4 mark "Saved"; F3's first answer returns on F6. `wall.jpg` and `page-*.jpg` are no longer used (ask Noy before deleting). Kit gap sent to the lessons manager: the menu draws the chapter of the first unfinished screen as if it were the open one.

**Second student review, 28 Dec 2026:** ready with fixes, all made (report in the Standard's student-reviews, same file as the first run). D3 must keep saying where the seven cases are and the two Before numbers; F2 must keep "save the page as PDF". Chapter 5 is called Starting point.

**Films:** one-world method (MED-33), voice Wawiwa Rise. Film 2 says "New colleague", the lamp on E3 says "New employee" (minor, left).

**Watch out**
- The repo is public. `.gitignore` keeps out the notes that hold trainer-only keys. The lesson never shows the keys of R01 to R04, G01, G02, G08.
- The practice pages are Dor's: link, never edit. Both URLs answered 200 on 27 Dec 2026.
- Open for the head of field: path wording, expired n8n trial, where to hand in (`tools/plan-data.mjs`, `open`).
