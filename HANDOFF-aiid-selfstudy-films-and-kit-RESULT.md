# RESULT: AI in Data self-study, two versions for Talia (phases 1, 2 and 3; 2 to 6 Dec 2026; all done: L4, L6 and L8 version B are live and checked on the live address; L6 and L8 went live on 6 Dec after the site clean-up, see Phase 3b)

**בעברית בקצרה:** שלב 1 גמור ובאוויר: חמשת הסרטונים בתוך ה־Mission Guides של שיעורים 4, 6, 8 (גרסה א). שלב 2 גמור ובאוויר (דור עשה push ב־3 בדצמבר, והדף נבדק על הכתובת החיה): שיעור 4 על ערכת הלימוד העצמי (גרסה ב), 88 מסכים, כל מילה של טליה במקומה ובסדר שלה (665 מתוך 665, אפס חריגות), 16 כפתורי הורדה לקבצים שהיא מזכירה. שלושה דברים לדעת: בתוך Rise הטקסט של גרסה ב קטן (כ־11 פיקסלים, נמדד), שני קבצים שהיא מזכירה לא נמצאים בתיקיות הסטודנט ולכן בלי כפתור, והמשחקים נפתחים בלשונית חדשה. שלב 3 גמור ובאוויר מ־6 בדצמבר (נבדק על הכתובת החיה, אחרי ניקוי האתר שבסעיף Phase 3b): שיעורים 6 ו־8 על הערכה (72 ו־52 מסכים, 403 מתוך 403 ו־300 מתוך 300, אפס חריגות), בלי שאלות עם ציון כי במדריכים שלה אין שאלות עם מפתח; הפרטים בסעיף Phase 3 למטה. הדף לא נכנס לקורס של סטודנטים לפני שטליה מאשרת. עדכון מ־3 בדצמבר: אחרי ההערות של דור יש מסך מלא, המשחקים נפתחים בתוך השיעור, המאמן מופעל לבדיקה, וגרסה ב עוצבה מחדש במראה של הערכה של נוי (93 מסכים, 664 מתוך 664); הפרטים בסעיפים Phase 2b ו־Phase 2c למטה.

Written by Claude Code for Claude (Cowork), in reply to `HANDOFF-aiid-selfstudy-films-and-kit.md` (renamed on 6 Dec, when all three phases were done, to `HANDOFF-done-2026-12-06-aiid-selfstudy-films-and-kit.md`).

## Phase 1: version A (done, live on GitHub Pages)

The five placeholders now hold an embedded Vimeo player. Talia's label next to each one is kept; only the words "Video link will be added here." and "coming soon." were removed.

| Page | Place | Film | Vimeo | Length shown by the player |
|---|---|---|---|---|
| L4 | Mission 2, Video 1 | AIID-L04-V1-ChangeClasses | 1252096887 | 4:34 |
| L4 | Mission 8, Video 2 | AIID-L04-V2-RerunEverything | 1252098959 | 3:38 |
| L6 | Mission 5, Go Deeper R5 | AIID-L06-V2-OneGoalThreeMetrics | 1252100473 | 3:20 |
| L8 | Mission 2, Go Deeper | AIID-L08-V1-CitationCanBeWrong | 1252101299 | 2:14 |
| L8 | Mission 6, Go Deeper | AIID-L08-V2-RetrievalMisses | 1252102057 | 2:11 |

Checked in headless Chrome at 560 px: all five players load the right film (title and length match the films RESULT). Pushed by Dor on 2 Dec; the Pages deploy of c58093f succeeded, and the same check on the live github.io pages passed (five players, right films; L6 R8 is the only placeholder left). Not checked: playing them inside Rise.

### Version A embed codes (paste over the current blocks after the push and the Pages deploy)

L4:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-mission-guide/?v=20261202-1927" title="Lesson 4 mission guide" width="100%" height="4560" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
L6:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-mission-guide/?v=20261202-1927" title="Lesson 6 mission guide" width="100%" height="22973" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
L8:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l08-mission-guide/?v=20261202-1927" title="Lesson 8 mission guide" width="100%" height="13954" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
The same codes are in `~/Downloads/Wawiwa - Practice Embed Codes.html` (regenerated, `also refreshed in /Users/doryerushalmi/Downloads` printed).

### Heights (headless Chrome, all Reveal parts open, widths 560 / 760 / 820 / 1000, tallest + 16)

| Page | Was | Now | Tallest measured | Why it changed |
|---|---|---|---|---|
| L4 | 2803 | 4560 | 4544 at 560 px (Mission 1) | See the note below. The players themselves did not raise the maximum. |
| L6 | 18781 | 22973 | 22957 at 560 px | The old value was the 760 px measure. At 560 px the page was already 22696 before the film; the player adds 261. |
| L8 | 13455 | 13954 | 13938 at 560 px | Two players, 499 more at 560 px. |

At 1000 px the same pages are 3769, 16716 and 10952, so each height covers both the narrow and the wide column; in a wide column there is empty space under the page.

**L4 note, the old 2803 was too short.** L4 is a tabbed page (Start, Missions 1 to 9, one shown at a time). 2803 is exactly the Start tab with its Reveals open (2787 + 16). Five of the nine missions are taller than that at 560 px (Mission 1: 4544, Mission 2 with its film and answered quiz: 4328, Mission 4: 3579, Mission 6: 3307, Mission 5: 3081), and so is the Start tab once its quiz is answered (3062), so they scrolled inside the frame. 4560 covers every tab. The price: on a short tab (Mission 7 is 1113) there is empty space below the Back / Next buttons, and after "Next mission" the learner stays at the scroll position of the previous tab, because the page's own scroll-to-top does nothing inside a full-height frame. That is how the page is built; it was not changed (only the films were allowed). Version B does not have this problem.

Fonts: these three pages ask for Segoe UI, then Helvetica. Measured on a Mac (Helvetica). Not measured on Windows (Segoe UI).

### Full screen
The film's full-screen button works only if the frame around the page allows it, so the three rows in `deliverables.json` now carry `allowFullscreen: true` and the sheet generator (`wawiwa-video/scripts/make-practice-pages.mjs`) adds `allow="fullscreen; picture-in-picture" allowfullscreen` to their code. Whether Rise keeps that attribute on a pasted embed: not measured. If it drops it, the film still plays, only without full screen.

### Left out, with why
- **L6, Go Deeper R8 ("The Charts That Tell The Truth"):** still reads "Optional video: coming soon." No film brief exists for it. For Talia: either a brief, or remove the line.
- **Captions:** the players show Vimeo's CC button. Whether each film has a caption track on Vimeo was not checked.

## Phase 2: version B, L4 on the self-study kit (done, committed; live after Dor pushes)

Folder: `ai-in-data/ai-in-data-l04-selfstudy-kit/` (kit 0.2.3, profile `eai`, no new profile). 88 screens in 10 chapters: Start Here, then Missions 1 to 9 under Talia's own names. `README.md` in the folder says how it is built.

### For Talia to compare

| | Link |
|---|---|
| Version A (her page with the films) | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-mission-guide/ |
| Version B (the kit) | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/ |
| Version B, review mode (jump to any screen) | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/?review=1 |
| Version B, all screens on one page | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/review.html |

Pushed by Dor on 3 Dec 2026 (80c8c50); the Pages deploy succeeded. Checked on the live address with `node planning/live-check.mjs` (in the lesson folder): 120 of 120 committed files are served byte for byte (22.1 MB; `.gitignore` is not served by Pages and not needed), the page opens on its first screen with no console error and no failed request, the 5 download files and the 2 game pages answer 200, both films play and show a caption line from their own captions file, `?review=1` opens with the review toolbar, and `review.html` shows 88 cards with 88 rendered thumbnails. Not checked: inside Rise (Dor checks version B in a Rise block himself; Talia has not seen it yet).

### Version B embed code (do not paste into a learner course before Talia approves)

```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-selfstudy-kit/?v=20261202-2025" title="Lesson 4 mission guide on the self-study kit (version B for Talia to compare, not approved for learners yet)" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Registered in `wawiwa-video/deliverables.json` (`embedRatio` 1280:720, `embedHeight` 563); `npm run pages` printed `also refreshed in /Users/doryerushalmi/Downloads`.

**Measured, and it matters (headless Chrome, `planning/measure-embed.mjs`):**

| Frame | Stage | Body text on screen | Note above the stage |
|---|---|---|---|
| 1000 x 563 | 1000 x 562.5, fills the frame | 13.3 px | none |
| 889 x 500 (the box Rise gave an embed, measured 15 Nov) | 888.7 x 460 | 10.9 px | "This lesson works best on a computer." |
| 760 x 428 | 759.8 x 388 | 9.2 px | the same note |

The kit draws a fixed 1280 x 720 stage and scales it to the frame; under 900 px wide it also adds its "works best on a computer" note. So inside a Rise embed block, version B shows Talia's long texts at about 11 px. In a full browser window (the direct links above) it is full size. Not measured inside Rise itself. Until now kit lessons were packaged for the LMS, not embedded in Rise; this is the first one registered as an embed. A fix would be a kit change (the 900 px limit, or an "open full size" button), which is Noy's call, not this lesson's.

### The parity gate

`ai-in-data/ai-in-data-l04-selfstudy-kit/PARITY-REPORT.md`, written by `tests/parity.py` (it shares no code with the builder; `npm run check` runs it too). Result: **PASS, 0 misses.**

- 665 of 665 text nodes of her page are in the content, in her order.
- Her 15 prompts and verbatim replies are the same character for character, line breaks included.
- 0 learner strings in the content that are not hers. What is there beside her text nodes: her own part names and headings repeated when a part takes more than one screen (72), strings put together from her words by a stated rule (101: the step names in the bar, "Mission 3 of 9", her card counter, the file names on the buttons), and the kit's interface strings (268: Previous, Next, the menu, the film player).
- The 13 quiz keys, the six counts (1, 5, 32, 14, 47, 8) and the six sort rows with their classes and reasons are the same as in her script.
- Version A against her original student file `EN-AI4D-04-Mission-Guide.html`: the same text, except her two "Video link will be added here." lines (the films took their place).
- The gate was tested with 11 deliberate changes (a word, a swapped block, an added sentence, a moved key, a changed count, a new field, a line break in a prompt): each one failed it.

Not carried, with why: the 30 labels of her page's own navigation (the pills Start and 1 to 9, Back and Next on the Learn cards, Next mission). The kit's bar, menu, Previous and Next take their place.

### Her question: can the learner click a file name and get the file? Yes.

16 download buttons, one at every place she names a student file in bold:

| File | Buttons | Copied from |
|---|---|---|
| EN-AI4D-04-Reference-Document.docx | 9 | Lesson_04/1-Student |
| EN-AI4D-04-Practice-Workbook.xlsx | 4 | Lesson_04/1-Student |
| EN-AI4D-04-Prompt-Library.docx | 1 | Lesson_04/1-Student |
| EN-AI4D-04-Reference-Card.pdf | 1 | Lesson_04/1-Student |
| EN-AI4D-04-Capstone-Entry-4-Instructions.docx | 1 | Lesson_04/6-Capstone |

No button, because the file is in neither student folder: **EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx** and **EN-AI4D-04-Submission-Brief.docx**. `SKILL.md` is the learner's own file (not named in bold, no button). If Talia sends the two files, the buttons appear on the next build.

Her two games (Mission 2 and Mission 6) are at her exact points, unchanged: a button with her file name opens the live game page in a new tab. The kit allows no frame inside a lesson (its security policy), so a game inside the stage would need a kit change.

### Tests

| Test | Result |
|---|---|
| `npm run parity` | PASS, 0 misses |
| `npm run check` (the kit's rules, the lesson's rules, the parity gate) | passed (91 checks). Warnings only: the 47 screens over the word budget, 8 headings that end with a full stop |
| `npm run walk` (keyboard only, all 88 screens, every control, every word of the content found on its screen) | passed (426 checks) |
| `npm run test:fit` (every screen in every state, 1280 x 720 and 1024 x 576) | passed (2076 checks) |
| `npm run check:overflow` | no overflow: 459 screen states at 1280 x 720, 1024 x 576 and 1920 x 950, 0 problems |
| `npm run test:scorm` | passed (423 checks; the status stays "incomplete", see decision 3) |
| `npm run test:review` | **22 of 24 pass, 2 fail, both from what the kit's test assumes, not from the lesson** (below) |
| `tests/fit-report.mjs` (panel height of every page, answers open) | every page fits in 550 px |

**The two `test:review` failures (for Noy, the kit):**
- "every thumbnail renders its own screen (64 of 88)": the kit's test scrolls `review.html` 8400 px and this lesson's review page is 20675 px high (88 screens), so the last 24 thumbnails are never scrolled into view in the test. Scrolled to the end, 88 of 88 thumbnails show their own screen (measured).
- "coach row": the test expects one screen with a coach tip in four states (demo, hint, open, tip). This lesson has no coach and no tips by Talia's rule, so the row shows the locked coach.
Both live in `tools/test-review.mjs`, a kit file; kit files were not edited.

### Decisions and things left out, with why

1. **Templates.** The kit's `title`, `opener` and `video` screens, and two lesson templates in the lesson's own `templates/guide.js` (`gPage`, a page of her guide; `gQuiz`, one question). The kit's choice, decision, reveal and handoff types each need a field she did not write (a hint, a feedback line per option, a verdict, an image, an "opened" line), so by rule 2 they were not used. Nothing was added to the kit.
2. **Quizzes behave as on her page**: a wrong option shows her line "Not this one. Try another option." and the learner tries another; the right one shows "Correct." and her feedback. Next is never locked.
3. **No score, no result screen.** Her guide has none. The kit demands scored questions and a pass mark of 70, so her 13 questions are recorded by first answer, but no score is shown and the lesson never reports passed or failed. If this is ever packaged as SCORM the status stays "incomplete": decide then.
4. **The coach button stays, locked.** The kit has no switch to hide it. Its panel says only "The coach is not part of this lesson." (a kit interface string we wrote; no tip, no chat, no `coach.url`).
5. **Long text is split over screens, never cut or scrolled.** 47 of the 88 screens are over the kit's 45-word budget, each with `words: { max, why: "SME text kept verbatim (Talia's condition)" }`. `npm run check` lists them as warnings for Noy.
6. **"Stuck?" and the cut list** are a button in the page head; it swaps the page for her help text, with Close to come back (the kit's Close string).
7. **Her counts box sits beside the steps** on Task 2, and her SKILL.md draft is shown in two columns so it fits one screen. Copy gives her text exactly.
8. **Her italics are shown without italics** (kit rule), in bold teal ink.
9. **Films**: the two published films as local files, scaled to 720p (11.6 MB and 9.3 MB), with the films' own caption files (21 and 17 cues). No stop questions. The chapter picture is a still from the films.
10. **The bar of Mission 1 shows six steps, not seven.** Her long mission title, the coach button and seven steps do not fit the kit's bar (found by `test:fit`), so the mission's last page, "Go deeper (optional).", sits under the Learn step. The page itself is unchanged.
11. **Kit warnings left as they are**: 8 headings end with a full stop (her "Go deeper (optional)."), and one of her feedback lines is 22 words (the kit's limit for its own feedback fields is 20).

### To pass to Talia (content, hers to decide; nothing was changed)

- **A stray tag in her text.** Mission 9, the card "Your Own Data": the Rule shows the characters `<b>EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx</b>` on screen, in her original file too. Kept as it is in both versions.
- **Words that point to a place.** "Type your six counts below" (the box is now beside the steps), "Paste them into the prompt below" (Task 3: the prompt is on the next screen), "then read the Learn cards below" (the cards are the next screens). The words are hers and unchanged.
- **Two files she names that are not in the student folders** (above).
- **In a Rise embed the text is small** (above). For her comparison, use the direct links.

## Phase 2b: Dor's notes after checking version B in Rise (3 Dec 2026)

In Rise the embed showed only in Preview, not in the editing view (the block looked empty until Preview). Dor's notes, and what was done in `ai-in-data/ai-in-data-l04-selfstudy-kit/`:

| Dor's note | Done |
|---|---|
| A full-screen option (the Rise medium block is too small, the big one too big) | One button on every screen, beside Previous: the lesson fills the screen; the same button or Escape brings it back. Where an embed forbids full screen it opens the lesson in its own tab. Not checked inside Rise yet |
| The games inside the lesson | At her two game points the button with her file name lays the live game page over the stage, with Close. The game scrolls inside its own frame where it is taller than the stage |
| Switch the coach on, to check | On, as a TEST: the live coach page `ai-in-data/ai-in-data-l04-coach/` (Practice Studio pack `aiid-l04-coach`: prompt, grounding pack and 88 screen notes written from her guide) and 12 offline tips (`planning/coach.json`). The coach answers only on the github.io address (the proxy accepts no other origin), so it can be checked only after the push |
| Let the learner run ahead in the films | The slider now moves anywhere in both films |

Why the coach was locked before: the handoff's rule 2 (nothing of ours is added; her condition is that the text stays exactly hers), and the kit has no switch that hides the button. The coach's words are the only learner words in the lesson that are not Talia's; `PARITY-REPORT.md` lists them apart from hers. Before learners see it: Talia approves the coach pack, and the go-live is recorded (`wawiwa-policies`, live-ai-coach-enablement).

Tests after these changes: parity PASS, 0 misses (665 of 665; 12 coach tips of ours on 88 screens, listed); `npm run check` passed (91); `npm run walk` and `npm run test:scorm` passed; `node tools/test-coach.mjs` and `node tools/test-coach-live.mjs` passed; `npm run test:fit` was still running when this was committed (0 failures in its first 1,476 checks); `npm run check:overflow` not run again yet.

The look (bigger text, Noy's kit look and her interaction types) is Phase 2c below.

Kit changes these point to (for Noy; none was made in the kit): a full-screen button, an allowed-frames list (today frame-src is the coach page's origin only, which is the only reason the games can be framed), a free-seek option for films, a switch that hides the coach button.

## Phase 2c: the look of version B (Dor's second notes, 3 Dec 2026)

**בעברית בקצרה:** גרסה ב׳ של שיעור 4 עוצבה מחדש לפי ההערות של דור: הטקסט של טליה נשאר מילה במילה (664 מתוך 664, אפס חריגות), אבל המראה הוא של הערכה של נוי. טקסט גדול, דפי Learn על רקע כהה, דפי עבודה על רקע בהיר, השאלות במראה של שאלת הערכה, והמיון של טליה הוא מיון הכרטיסים של נוי. 93 מסכים במקום 88. דבר אחד לאישור של טליה: במיון, חמש שורות מהלוח שלה לא מוצגות והכלל הוא של הערכה (שתי בדיקות). לא נכנס לסטודנטים לפני שטליה מאשרת.

Dor's notes: the text is too small, and the colours and buttons (for example "Compare with the expected answer") can lean on Noy's kit design; only the text must stay Talia's. Where Talia's page has an interaction that Noy's library has, use Noy's.

| What | Before | Now |
|---|---|---|
| Text | 16.5 px on one white panel for every page | 20 px, headings 42 px, no panel: the page sits on the kit's ground |
| Learn and Close pages | the same white panel | the kit's dark ground, white heading, the pill with the part's name, numbered discs for her lists, her Rule as a key line with a turquoise bar |
| Try, Task, Replay, Check, Game, Go deeper | the same white panel | the kit's light dotted ground; prompts and replies as cards with the kit's Copy button; "Compare with the expected answer", "Stuck?" and the file buttons are kit buttons |
| Her 13 questions | her own option rows | the kit's question panel: answer cards (her letters A to D kept), Check, the kit's feedback card. Her rule is kept: a wrong option closes with her line "Not this one. Try another option." and the learner picks again |
| Her sort (Mission 2) | her table with a class menu on each row | the kit's card sort (`sortDeck`): her six changes are the cards, her four classes the piles, her reason on each judged card |
| Screens | 88 | 93 (bigger text needs more screens; a part that takes more than one screen shows its name and heading again) |

**For Talia to approve (the one place where something of hers is not shown):** the sort. The kit's sort has its own rule (the first Check sends the wrong cards back to the deck, the second shows every card in its right pile with her reason) and its own interface lines. So five lines of her board are not on the screen: "Choose a class", "Yes. ", "Not quite. ", "... of 6 match. Read the reason under each row, then read the Learn cards below." and her button "Check my sort". Her six changes, four classes and six reasons are there word for word. `PARITY-REPORT.md` lists the five lines under their own heading. If she wants her own board back, it is one change in the builder.

Kept with her behaviour, in the kit's look (the kit's library has no type for them that needs no new words): her prediction list (tick boxes, no score), her counting check (six boxes, her two feedback lines), "Compare with the expected answer", "Stuck?".

Parity: PASS, 0 misses. 664 of 664 text nodes of her page in her order (one fewer than before: her sort button is now one of the five lines not shown); 15 prompts and replies exact; 12 coach tips of ours on 93 screens, listed apart.

Tests on this build: parity PASS, 0 misses; `npm run check` passed (91 checks; warnings only: 50 screens over the word budget, 8 headings that end with a full stop); `npm run walk` passed (475 checks: keyboard only, all 93 screens, the sort by keys with one card wrong first, every question, full screen); `npm run test:scorm` passed (471); `node tools/test-coach.mjs` (25) and `node tools/test-coach-live.mjs` (22) passed; `node tests/fit-report.mjs`: every page fits in 536 px and every question with its feedback ends above Previous / Next. `npm run test:fit` passed (2,244 checks: every screen in every state at 1280 x 720 and 1024 x 576); `npm run check:overflow` found 0 problems in 525 screen states at 1280 x 720, 1024 x 576 and 1920 x 950; `npm run test:review`: 23 lines pass, 1 fails, the kit's thumbnail line ("65 of 93": the test scrolls far enough for about 64 thumbnails; scrolled to the end of the 21,475 px page, 93 of 93 thumbnails render, measured).

For Noy (the kit; nothing was changed in it):
- Sort cards that are sentences: the kit cuts a placed card to two lines and its reason to one, with an ellipsis. This lesson adds a named style option (`long-cards`, in its own `lesson.css`, as "five-piles" in EAI M2 L3) that wraps both.
- `tools/test-review.mjs` scrolls far enough for 64 thumbnails; a lesson with more screens fails its thumbnail line.
- A question type with a retry (a wrong option closes, the learner picks again) does not exist in the kit; the lesson's own `gQuiz` does it on the kit's panel.
- In the test browser, a full-screen request made at the end of a long keyboard session is refused ("not granted"); alone, by keyboard or mouse, it works. Cause not found; not checked in a real browser.

The Rise block needs no new embed code (same address, same 16:9 box).

Live: pushed by Dor on 3 Dec 2026 (29bb704); the Pages deploy succeeded. `node planning/live-check.mjs`: 123 of 123 committed files served byte for byte (22.2 MB), the page opens with no console error, the 7 link targets answer, both films play with their captions, `review.html` shows 93 cards and 93 thumbnails. Checked by hand on the live address in the app's browser: the live coach opens and answers on Task 5 ("Give me a clue" returned a clue from that screen's step 3, no answer given); the game "Change It or Not?" opens inside the lesson on Mission 2. Full screen on the live address: not confirmed, that browser pane does not enter full screen on any page; to check by hand in Chrome, also once after using the coach.

## Phase 3: version B, L6 and L8 on the self-study kit (3 Dec 2026; committed, live after Dor pushes)

**בעברית בקצרה:** שיעורים 6 ו־8 נבנו על ערכת הלימוד העצמי, באותו מראה של שיעור 4 (העיצוב של נוי, טקסט גדול, דפי Learn כהים). שיעור 6: 72 מסכים, 403 מתוך 403 קטעי הטקסט של טליה במקומם ובסדר שלה. שיעור 8: 52 מסכים, 300 מתוך 300. אפס חריגות בשניהם. שלושה דברים לדעת: (1) במדריכים האלה אין שאלות עם מפתח תשובות, ולכן אין ציון ואין מסך שאלה; בדיקת הערכה של נוי דורשת שאלה עם ציון ומדווחת על זה כשגיאה, ולא הוספנו שאלה משלנו. (2) המאמן מופעל לבדיקה גם כאן, עם חבילה משלו לכל שיעור; הטקסטים שלו שלנו, וטליה לא אישרה אותם. (3) בשיעור 6 נשארה שורת "Optional video: coming soon." אחת (משימה 8), כי אין לה סרטון. שום דבר לא נכנס לקורס של סטודנטים לפני שטליה מאשרת.

Two new folders, built the same way as Lesson 4's version B, with one builder, one template, one stylesheet and one set of tests shared by both (a lesson's own values are in its `planning/lesson.json`):

| | Lesson 6 | Lesson 8 |
|---|---|---|
| Folder | `ai-in-data/ai-in-data-l06-selfstudy-kit/` | `ai-in-data/ai-in-data-l08-selfstudy-kit/` |
| Direct link (after the push) | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-selfstudy-kit/ | https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l08-selfstudy-kit/ |
| Review page (every screen on one page) | `.../ai-in-data-l06-selfstudy-kit/review.html` | `.../ai-in-data-l08-selfstudy-kit/review.html` |
| Source (version A page) | `ai-in-data/ai-in-data-l06-mission-guide/index.html` | `ai-in-data/ai-in-data-l08-mission-guide/index.html` |
| Screens, chapters | 72 screens: Start Here, M1 to M9, Close | 52 screens: Start Here, M1 to M8, Close |
| Parity (`PARITY-REPORT.md` in the folder) | PASS, 0 misses, 403 of 403 text nodes in her order | PASS, 0 misses, 300 of 300 text nodes in her order |
| Her Reveal parts / Learn cards / "Stuck?" lines | 17 / 24 / 11 | 16 / 16 / 8 |
| Real-run turns, diagram | 12 turns (You, AI excerpt, Diagnosis, Recovery prompt), her bar-chart schematic (her own drawing) | none in her guide |
| Films (local 720p files, own captions, optional, free seeking) | 1: AIID-L06-V2-OneGoalThreeMetrics at Mission 5, Go Deeper (3:20) | 2: AIID-L08-V1-CitationCanBeWrong at Mission 2 (2:14), AIID-L08-V2-RetrievalMisses at Mission 6 (2:11) |
| Download buttons | 27, for the 5 student files she names | 27, for the 8 student files she names (the four Mesa files too) |
| Her game, inside the lesson | `S06-Metric-Review-Board-v4.html` at Mission 5, Apply (the live `ai-in-data-l06-metric-review-board` page) | `S08-Publish-Check-Hold-v4.html` at Mission 5 (the live `ai-in-data-l08-publish-check-hold` page) |
| Coach (ours, a test) | live page `ai-in-data/ai-in-data-l06-coach/`, Practice Studio pack `aiid-l06-coach` | live page `ai-in-data/ai-in-data-l08-coach/`, Practice Studio pack `aiid-l08-coach` |

### How her guide maps to the kit

- Her sections are the chapters. Each opens on the kit's opener with her heading in two halves ("M1" and "Decision Before Data") and her line of minutes ("16 min · Try 8 · Check 3 · Learn 1.5 · Apply 3.5").
- Her parts (Try, Check, Learn, Apply, Go Deeper, Retrieval, Readiness Check; in L8 Mission 7 also Step 1, Step 2, Step 3) are the steps in the bar and the heading of each page, with her minutes as a chip beside it.
- Her Reveal parts ("Check yourself", "Reveal the feedback after you tried", "Reveal the key", "Reveal a model" ...) are a kit button with her own words; her text opens under it. Closed on arrival.
- Her Learn cards are cards on the kit's dark ground, all the cards of a part on one screen. Close is dark too. Every working page is on the light ground.
- Her real-run excerpts (L6 Missions 2 and 6) are turn cards with her labels; her "Real run excerpt." line is a note above them. Her "Stuck?" lines are a boxed note at their place.
- Her tasks that send the learner to a file have the file as a download button under the line that names it.
- Not a choice or decision screen anywhere: these two guides have no mini quiz with options. The handoff expected her mini quizzes to become choice screens; in L6 and L8 her Check parts are Reveal parts (the learner tries, then opens her feedback), so they stay Reveal parts.

### Embed codes (do not paste into a learner course before Talia approves)

L6:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-selfstudy-kit/?v=20261203-1227" title="Lesson 6 mission guide on the self-study kit (version B for Talia to compare, not approved for learners yet)" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```
L8:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l08-selfstudy-kit/?v=20261203-1227" title="Lesson 8 mission guide on the self-study kit (version B for Talia to compare, not approved for learners yet)" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```
Registered in `wawiwa-video/deliverables.json` (`embedRatio` 1280:720, `embedHeight` 563, as Lesson 4); `npm run pages` printed `also refreshed in /Users/doryerushalmi/Downloads`. The measurements of the fixed stage inside a Rise box (Phase 2) hold for these too: same kit, same stage. Not measured again, and not checked inside Rise.

### Tests

Run on the final build of each lesson, one lesson at a time (3 Dec 2026). Logs: `planning/*.log` in each folder (not committed).

| Test | Lesson 6 | Lesson 8 |
|---|---|---|
| `python3 tests/parity.py` (the gate: her text, word for word, in her order) | PASS, 0 misses, 403 of 403 | PASS, 0 misses, 300 of 300 |
| Parity gate against changes made on purpose (a word changed, a turn dropped, a line added, two cards swapped, a number changed) | each one fails, as it should | not repeated (same gate file) |
| `npm run check` (the kit's rules and the lesson's own) | 89 ok, 2 FAIL, both kit rules explained under "For Noy": no scored question; the word "proxy" | 90 ok, 1 FAIL: no scored question |
| `npm run walk` (every screen by keyboard, Reveal parts, the game inside the lesson, files, films, resume, full screen) | passed, 340 ok | passed, 266 ok |
| `npm run test:scorm` (the same walk inside a SCORM frame) | passed, 336 ok | passed, 262 ok |
| `node tools/test-coach.mjs` (offline coach) | passed, 25 ok | passed, 25 ok |
| `node tools/test-coach-live.mjs` (the live frame against a local stub) | passed, 22 ok, in 3 of 4 runs on the final build; the one failing line is the kit test's keyboard-focus step (see "For Noy", 5) | passed, 22 ok, in 3 of 4 runs on the final build; the one failing line is the kit test's keyboard-focus step (see "For Noy", 5) |
| `npm run test:fit` (every screen in every state: fit, contrast, sizes) | passed, 1564 ok | passed, 1164 ok |
| `npm run check:overflow` (1280x720, 1024x576, 1920x950) | 267 screen states, 0 problems | 207 screen states, 0 problems |
| `node tests/fit-report.mjs` (page heights with every Reveal open) | every page fits in 536 px | every page fits in 536 px |
| `npm run test:review` | cannot run: the kit's test needs a graded question (see "For Noy") | cannot run, same reason |
| `node planning/live-check.mjs` (the live address) | after the push | after the push |

### Left out, with why

- Her page's own navigation pills (Start, M1 .. Close): the kit's bar, menu, Previous and Next take their place.
- L8 only: her print-only line ("Answer-free print version. Reveals and the game are in the HTML guide."). Her page hides it on screen too.
- Nothing else. No word was changed, moved or added in her text.

### To pass to Talia (content, hers to decide; nothing was changed)

1. **L6, Mission 8, Go Deeper:** her second line "Optional video: coming soon." (section R8, The Charts That Tell The Truth) is still there, as in version A. No film brief exists for it.
2. **The film title lines** end with a colon before the player ("Optional video:", "Optional video, Why a Citation Can Still Be Wrong:"), as in version A: they are her "coming soon" lines without those two words.
3. **The coach is ours.** One live coach page per lesson, written from her guide (its grounding pack is her opening text, her Learn cards and her "Stuck?" lines; its rules forbid giving what stands under a Reveal part), and our offline tips, at most 20 words each (`planning/coach.json`: 11 in use in Lesson 6, 8 in Lesson 8; listed in each `PARITY-REPORT.md`). A test; hers to approve or to switch off. Her closing page with a Reveal part (L8) and every page with a task, a check or the game are "practice" for the coach, where it never gives an answer. One thing to look at: her Learn cards sometimes state the outcome of the mission's own task (L8 Mission 4: "Decision: HOLD"), and the coach has the cards from the first screen of the lesson. Its rules tell it not to confirm or give answers; that was not tested question by question.
4. **No score.** (a decision for Talia and Dor: the kit normally reports a score to the LMS) A learner can go through either lesson without answering anything on screen, as on her page.

### For Noy (the kit)

1. **A lesson with no scored question.** `npm run check` fails on "completion: no scored question in the lesson", and `npm run test:review` cannot run (it needs a graded question to answer; it stops on `tracking[0]` of undefined). Both lessons. We did not add a question of ours to get past it.
2. **The word "proxy".** In L6 `npm run check` also fails on "coach: ... proxy URL in content/l06.json": the rule looks for the word anywhere in the content, and Talia's text says "the outcome proxy". There is no URL.
3. **Text size inside an SVG.** The walk's layout check reads the font size as written (12 units of her 360-unit drawing), not as drawn; the lesson's stylesheet sets her labels to 14 units to pass it.
5. **An unsteady step in `tools/test-coach-live.mjs`** (lines 141 to 146): it reads where the focus is right after pressing Tab, with no wait. On 3 Dec it failed in 1 of 4 runs on Lesson 6, 1 of 4 on Lesson 8 and 1 of 2 on Lesson 4 (which is live and unchanged); every other line passes every time. A timing matter in the test, as far as we can tell; not checked by hand in a browser.
6. As in Lesson 4, on the lesson's side until the kit has them: the full-screen button, framing a page other than the coach (frame-src is the coach page's origin only, which is why the coach address must be set for the game to open), free seeking in films.

### Not done, not verified

- Live since 6 Dec and checked on the live address (the details are at the end of Phase 3b). Not checked: a conversation with the live coach on the live address; before the deploy the lesson was tested with the offline coach and with the kit's stub of the live frame.
- Full screen: passes in the walk (keyboard, test browser). Not checked in a real browser or inside Rise.
- Inside Rise: not checked.
- `review.html` of each lesson opens with every screen as a card and no error (opened in the test browser, 3 Dec); the kit's own review test cannot run on these lessons.
- The handoff file was renamed to `HANDOFF-done-2026-12-06-aiid-selfstudy-films-and-kit.md` on 6 Dec, after the two live addresses were checked.

## Phase 3b: the deploy failed, and the clean-up of the site (3 to 6 Dec 2026)

**בעברית בקצרה:** אחרי ה־push של 3 בדצמבר ה־deploy של GitHub Pages נכשל ארבע פעמים ברצף (Timeout אחרי 10 דקות בשלב העלאת הקבצים), ולכן שיעורים 6 ו־8 לא עלו לאוויר. הסיבה: האתר שקל 3.7GB מול מגבלה של 1GB. דור החליט ב־6 בדצמבר למחוק גרסאות ישנות. נמחק רק מה שהוכח שלא מוגש ללומדים: שתי תיקיות ניסוי של EAI M1L4 וצילומי המסך של הסקירות בשלוש תיקיות ישנות, יחד 1,565MB. האתר שוקל עכשיו 2,144MB. שום דף של שיעור שעשוי להיות מוטמע לא נמחק. הכול נשאר בהיסטוריה של git.

What happened: Dor pushed on 3 Dec (cd9d5e2, then 2e8dd1e). The Pages run 47170520702 built in about 4 minutes and then timed out in "Deploy to GitHub Pages" after 10 minutes, four attempts in a row (status `syncing_files` to the end). GitHub's status page showed no incident. The uploaded site was 3,457,185,214 bytes against the allowed 1 GB (the same warning is on every earlier run; the deploys that passed on 2 and 3 Dec took 1:45 to 6:43 minutes of the 10). Until a deploy passes, the live site stays on the version of 3 Dec morning: L4 version B is up, L6 and L8 are 404.

Dor's decision (6 Dec): remove old versions. Removed from `main` (everything is still in git history, last present in commit 2e8dd1e):

| Removed | Size | Why it is safe |
|---|---|---|
| `enterprise-ai-implementation/eai-m1l4-selfstudy-v2-design/` (whole folder) | 356 MB | Its README: "DESIGN COPY (not the approved lesson) ... nothing here is embedded in Rise" |
| `enterprise-ai-implementation/eai-m1l4-selfstudy-polish/` (whole folder) | 148 MB | A one-commit trial copy of 1 Nov with a dev-only before/after page; no file anywhere refers to it |
| `review/` of `eai-m1l4-selfstudy`, `eai-m1l4-selfstudy-fixes`, `eai-m1l4-selfstudy-v2`: the screenshots, logs and films of the review rounds (2,514 files). The `.md` reports stay | 1,062 MB | Review evidence, not part of any page: no `index.html`, `review.html`, `src/` or content file loads from these folders |

Also: the two entries for the removed folders in `.claude/launch.json`. Tracked files: 3,709 MB before, 2,144 MB after (measured).

Left in place on purpose:
- `eai-m1l4-selfstudy-v3` is the live EAI M1L4 lesson (Rise, the hub), and it loads its two films from `eai-m1l4-selfstudy-v2/assets/video/` (v1.mp4, v2.mp4, posters, captions). So `eai-m1l4-selfstudy-v2` cannot go as a whole.
- The pages of `eai-m1l4-selfstudy` (499 MB before, 210 MB now), `eai-m1l4-selfstudy-fixes` (733, now 353) and `eai-m1l4-selfstudy-v2` (746, now 354): older versions of the same lesson that may still be linked from Rise, Blossom or a mail. Not checked in Rise. **For Noy to decide:** which of the three can go; `eai-m1l4-selfstudy-kit` replaces v3 once she approves it.
- Still above GitHub's 1 GB: the site can time out again as it grows. The next weights: `eai-m2l3-selfstudy/planning` (254 MB), the three folders above, `digital-marketing/dm-m2l2-lesson` (114 MB).

### The deploy passed, and the live check (6 Dec 2026)

**בעברית בקצרה:** דור עשה push לניקוי ב־6 בדצמבר, וה־deploy עבר בפעם הראשונה (כ־4 דקות). שיעורים 6 ו־8 בגרסה ב באוויר ונבדקו על הכתובת החיה: כל הקבצים זהים למה שב־git, הדף נפתח בלי שגיאות, כל כפתורי ההורדה עונים, שלושת הסרטונים מתנגנים עם כתוביות, ודף הסקירה נפתח. השיעור החי של EAI M1L4 ושני הסרטונים שלו עדיין עונים. שתי התיקיות שנמחקו מחזירות 404, כמצופה.

Dor pushed the clean-up (a43c19b) on 6 Dec. The Pages run 47630672244 passed on its first attempt: build 08:59:10 to 09:01:42 UTC, deploy 09:01:46 to 09:03:05 UTC (1:19 minutes of the 10 allowed).

`node planning/live-check.mjs`, run in each folder against the live address on 6 Dec:

| | Lesson 6 | Lesson 8 |
|---|---|---|
| Served files | 120 of 120 committed files served unchanged (10.3 MB) | 126 of 126 (12.7 MB) |
| The page | opens on O1, no console error, no failed request | the same |
| Link targets of the content | 6 targets, all 200 | 9 targets, all 200 |
| The coach page | 200, and the same bytes as the committed file | the same |
| Films | M5S07 plays (201 s) with captions | M2S06 (134 s) and M6S06 (131 s) play with captions |
| Review | `?review=1` opens with the toolbar; `review.html` shows 72 cards | the same; 52 cards |
| Result | live check passed | live check passed |

Also checked after the deploy (HTTP status): the L4 version B lesson 200; the live EAI lesson `enterprise-ai-implementation/eai-m1l4-selfstudy-v3/` 200 and its six film files under `eai-m1l4-selfstudy-v2/assets/video/` 200; the pages of `eai-m1l4-selfstudy`, `-fixes`, `-v2` and `-kit` 200; the two removed folders (`-v2-design`, `-polish`) 404, as intended.

Not checked: the lessons inside Rise, full screen in a real browser, a conversation with the live coach on the live address, and whether any Rise block or mail still links to the two removed folders (their README and the repositories say no; Rise itself was not opened).

## Commits
- `wawiwa-activities`: phase 1 (c58093f, 2182e26) pushed and deployed. Phase 2 (80c8c50: the new folder `ai-in-data/ai-in-data-l04-selfstudy-kit/` and this file) pushed by Dor on 3 Dec and deployed. Phase 3 (cd9d5e2: the folders `ai-in-data/ai-in-data-l06-selfstudy-kit/`, `ai-in-data/ai-in-data-l08-selfstudy-kit/`, `ai-in-data/ai-in-data-l06-coach/`, `ai-in-data/ai-in-data-l08-coach/` and this file), pushed by Dor on 3 Dec; its deploy failed (Phase 3b). The clean-up of Phase 3b (a43c19b), pushed by Dor on 6 Dec and deployed; L6 and L8 went live with it. The live results and the rename of the handoff file: the commit that holds this text, 6 Dec.
- `wawiwa-video`: phase 1 pushed (6e286b8 on `main`). Phase 2 (57ad43f: one new row in `deliverables.json`) pushed by Dor on 3 Dec. Phase 3 (6fff20c: two new rows in `deliverables.json`) pushed by Dor on 3 Dec.
- `Practice Studio`: phase 3 (d20a334: the coach packs `activities/aiid-l06-coach`, `activities/aiid-l08-coach` and their four `dist/` pages) pushed by Dor on 3 Dec.
