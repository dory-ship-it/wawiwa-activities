# Kit changelog

## 0.3.49, 31 Dec 2026: the accessibility points that were there before the colours (Dor: "fix them")

What the check of 0.3.48 found, fixed here and in the 18 lessons. No layout and no behaviour changes.

1. **Frames and rings that carry meaning are #3E868F (`--wl-teal`), not #5AB3AA**, where they lie on a light ground: 2.5:1 on white before, 4.2:1 now. In the kit: the current step in the top bar, today's disc on the map, the current dot, the places and "Drop here" chips of a labelling screen, the speech bubbles. Bars that only decorate a card stay turquoise.
2. **Screen readers.** A guess (`guessFlow`) says `aria-checked` only, no `aria-pressed` beside it. The captions button is called "Captions, CC". A field or a step that takes a flag is called by the words written on it. A figure card with no `alt` is no longer an image without a name: its text is read. The transcript list can be reached and scrolled with the keyboard.
3. **The lessons were not synced.** The same lines were changed in each lesson's own copy of the kit files and `kit.lock.json` holds their new hashes; `kit.json` still names the version each lesson was on. A sync to 0.3.49 or later brings the same lines, so nothing has to be done by hand.

## 0.3.48, 31 Dec 2026: brand colours only, the last gold and purple (Dor, for Noy)

Dor, 31 Dec 2026. It goes on from 0.3.43's "No yellow". Colours only: no layout, no behaviour, no text.

1. **The markers stay as 0.3.47 left them, yellow included** (Noy and Dor: a yellow marker helps the learner).
2. **Gold is gone from the interface**, the token names stay: `--wl-rg-gold` (the bottles' glow and aim) is turquoise #5AB3AA, `--wl-md-gold` (one series of the card charts) is light blue #C8DEEC.
3. **The "!" mark** of openTable is navy #255777, with its ring and its callout title: white on the mark 3.7:1 before, 7.7:1 now.
4. **dm profile**: `--wl-acc-purple` is grey #636363. **eai profile**: the middle arc of the gauge is `--wl-ga-mid` #4F86A8, 1.9:1 on its track before, 3.6:1 now.
5. **The keyboard focus ring** on the reveal games' keys and the memory cards is white with a dark edge (over 12:1). It was gold; turquoise could not be seen on turquoise cards. A lesson with its own ring there (DM M5 L3 `.m5-lz-key`) should add `box-shadow: none` when it is synced.
6. **No lesson was synced.** 18 lessons carry the same values in a small block at the end of their own `lesson.css` ("Brand colours only"). When a lesson moves to 0.3.48 or later, delete that block.

## 0.3.47, 30 Dec 2026: the markers have their own colours again
- Noy: the markers may stay yellow. The six marker tints of `highlight` are the ones from before 0.3.43, in both courses. Only lessons with a `highlight` screen change.
- The interface still has no yellow: `--wl-acc-amber` stays #255777.

## 0.3.46, 30 Dec 2026: Where you are, a shorter axis and no status word
- Noy: with three stations the axis was too long. Two to four stations now stand as far apart as five do, in the middle; the card under them keeps its full width.
- Noy: no "Done", "Today", "Next" or "Later" at the start of the open line. The discs and the small "Today" chip show it; a screen reader still hears it. A lesson's own text that starts with such a word loses it.
- A station of the next module only when it matters to today's lesson; never to fill the line.

## 0.3.45, 29 Dec 2026: test-fit at 1024x576

1. **test-fit** no longer says "band text overflows the band" for a feedback foot at sizes other than 1280x720 (its box was read in screen pixels, the text in stage units). Only the test changed, no screen.

## 0.3.44, 29 Dec 2026: the coach's "Stuck? Ask me." off the heading

1. **"Stuck? Ask me."** opens in the top bar, right of the robot, not under it: with no small tag above the heading it lay on the heading (EAI M3 L2 O2). In a chapter with very many steps the first step fades out until "Got it".

## 0.3.43, 29 Dec 2026: one feedback look, a hand that never shows the answer

From the uniformity report (Self-Study Standard, `UNIFORMITY-REPORT.md`, section 5) and Noy's yes on the sketches, 29 Dec 2026.

1. **Feedback, one look** (`src/zones.js` placeLook, `src/base.css`). The grey card with its round icon, the title, the reason under it. When the answers are inside a white card the feedback is the **foot** of that card: edge to edge, a line over it, no corners or pointer of its own. Where they stand free on the ground it stays a separate card. Chosen by itself: the nearest light card with round corners around `zones.band`. If something of that card is under or beside the feedback it stays a small card inside it (`data-look="inset"`): move that part (a "Next round" button goes into the feedback: `setFeedback({ actions: [{ id, label, onClick }] })`). `screen.feedbackLook: "foot" | "card"` overrides; in a lesson's own template `data-fb-foot` on an element names the card, `data-fb-foot="off"` refuses it. A lesson's own feedback bar gets the look by using `zones.band` and `zones.setFeedback`.
2. **The hand never ends on an answer** (`src/ghost.js` safeEnd). When its last stop is one of a group of answers (a pass, any choice screen, or a press on a right one) it makes one pass over the whole group instead, with no press, and ends just under it. The lessons' own hands get this with no change. `groupSteps(el or list)`, exported: a pass from over the first answer to under the last, for a lesson's own template.
3. **prefers-reduced-motion: no hand.** "Show me how" opens one line of text: `screen.ghost.how`, or `ui.ghost.how` by type; no words, no button.
4. **The coach's window waits for the hand** (`handBusy`), then opens as before.
5. **"Show me how" wherever a hand plays**: a template that placed no button gets it in the head's right slot after the hand has played, unless it would push the heading onto one more line.
6. **No yellow**: the first marker is light blue (200, 222, 236 with #255777); no yellow, orange or pink among the six; `--wl-acc-amber` is #255777.
7. **sortDeck**: the heading at the size of the other task screens; a placed card keeps three lines while there is room, two in a full column, one only when nothing else is left to give.
8. **dataTable**: the round icon and "Your answer" / "Right answer" on the row.
9. **result**: every missed chapter is listed (`andMore` is gone). `ui.buttons.backToCheck` has a default, "Back to my result"; a lesson's own words still win.
10. **The tries line** takes the corner when "Show me how" goes.
11. **The result finishes the lesson**, also when a later screen carries `finishes` (DM M2 L2: who left at the result stayed "incomplete" in the LMS).
## 0.3.42, 29 Dec 2026: the goals screen's cards share both edges

1. **goals**: the "You leave with" card and the row of goals were 1024 px wide over a 1152 px text card (EAI M6 L1 O4, DM M8 L1 O4). All three are the full 1152 now. DM M6 L2 and DM M8 L8 had repaired it in lesson.css; their lines may stay.

## 0.3.41, 29 Dec 2026: the final score's words are in ui-defaults

1. **result**: `ui.result.finalScore` ("This score is final.") moved from the template to `src/ui-defaults.json`; the kit's own check failed on it in 0.3.40. Skip 0.3.40.

## 0.3.40, 29 Dec 2026: the score is final, no Start over

Noy, 29 Dec 2026: there should be no option to do the lesson again; "yes, a final score".

1. **menu**: Start over is gone; Help stays. The texts `startOver`, `startOverConfirm` and `resumePrompt` in a lesson's ui are no longer read and may stay.
2. **A learner who comes back** lands on the screen where they stopped, with no question first.
3. **result**: under "Not passed" the kit starts the line with "This score is final." when the content does not say so itself (`ui.result.finalScore` changes the words). A lesson's text about what was missed stays.
4. **check**, SCO-02 (fail): a text that sends the learner to Start over or to a new score. EAI M5 L4, M5 L5, M6 L1 and M6 L2 have one on R1; the coach packs of M5 L5, M6 L1 and M6 L2 say it too, change both.

## 0.3.39, 29 Dec 2026: no small V beside the line under the heading

1. **check**, LAY-21: warns when lesson.css draws a mark beside the line under the heading on a done screen. It was copied from EAI M4 L5 into four more lessons. Only the check changed: a lesson on 0.3.38 needs nothing.

## 0.3.38, 29 Dec 2026: Where you are always spreads along the screen

Noy, 29 Dec 2026, on EAI M6 L1 and M6 L2: the map stood in the middle instead of along the screen, unlike the other lessons.

1. **moduleMap**: two, three or four stations spread along the whole line, and the text card keeps its full width. Five or more look as before. Nothing to change in a lesson's content.

## 0.3.37, 28 Dec 2026: the general screens look the same in both courses (LAY-21)

Noy, 28 Dec 2026: Implementor and Digital Marketing "look a bit different, even in the smallest things".

1. **workbookStop, homeStop**: their look moved from `profiles/dm.css` to `src/base.css`, with the parts they stand on (the tag, the key line, the
   white panel, the small line). They were unstyled in an Implementor lesson, so each lesson drew its own hand-off screen. DM looks as before, with one
   repair: homeStop's key line on a dark photo was white on its white panel; it is ink now. New field `openLabel`: the button's own words. homeStop
   without `eyebrow` or `line` draws nothing in their place. **A lesson never builds its own screen for the class workbook or the home practice.**
2. **moduleMap**: the check of a done lesson sits on the disc's corner in every course (in EAI it fell under the number). The open lesson's text starts with
   its status in one bold word, written by the kit: "Done.", "Today.", "Next." (the first after today), "Later.". Texts that start with the word and
   ":", "." or "," lose it; new texts are written without it. A screen reader hears the same word.
3. **The chapters menu** (Noy: "if I am on one chapter, why is another one marked too?"): only the chapter the learner is in is white, with the turquoise
   edge and the bold. The furthest chapter reached is an ordinary open row; its number disc has a thin teal edge. Only the chapter the learner is in is
   `aria-current`; the other's label says "in progress". **A chapter is done only when all its screens are done** (its last screen was enough, so a chapter
   could be done and in progress at once). What a personal path skipped, and a screen the chapter lists but the lesson does not show, never hold it. A learner
   whose saved progress has a gap, because a newer version added a screen, keeps every chapter they had reached open; the chapter opens at the screen to do.
4. **check**, INT-26: warns on an endless animation in `lesson.css`: the hand shows the press; no endless glow. A spinner, a writing caret and a
   loading or playing-sound sign are left out where the CSS is sure about them; anything else is named, and the session judges.
5. **check**, LAY-21: warns when a screen of the lesson's own type sends the learner to the class workbook or the home practice, and when a workbookStop's
   button would say "Open the home practice" (several EAI lessons have that in `ui.buttons.openWorkbook`). LAY-33 no longer calls the two types unstyled in an EAI lesson.
6. **The score line** (INT-23; Noy, 28 Dec 2026): it says which try the learner is on: "Try 1 of 2", after the first wrong Check "Try 2 of 2"; "1 try" where
   there is one. Smaller, still, always at the heading's own top right (a heading in a panel: the panel's corner; next to "Show me how", a tag or a counter: on its row, to its left). It no longer goes away with the answer: it stays on the try that was used, and a revisit shows the same (kept in the screen's
   flags, `_t`). On a screen with several interactions it belongs to the one on screen; on a film it shows while a question is open. A screen reader hears the change
   once. "Counts", "Practice, not scored" and a warm-up's "Not scored" chip are gone: a screen outside the score says nothing. A lesson's own type:
   `scoreTries` (new: "first", no limit and the first answer scored), `ctx.secondTry()`, `ctx.scoreOf(id)`. Gone: `scoreNote`, `scoreLeft`, `ui.notScored`, `ui.score.counts` and its other words. A sentence of
   the lesson that says it too no longer stops the line: `check` names it, take it out.
A lesson in work: `npm run kit:sync`; drop its own hand-off screen and its own glow; look at the map's texts once: "Done in Lesson 1." has no mark after the
word, so it reads "Done. Done in Lesson 1." (DM M2 L2). A walk that compares `.w-map-panel-text` with the station's text (EAI M2 L3) needs the word too.
Finished lessons stay on their version.

## 0.3.36, 27 Dec 2026: every scored screen says that it counts and how many tries it gives

1. **The score line** (INT-23; Noy on EAI M4 L4: "tries? counted?"). Every graded screen says at the head's top right, before the first
   answer, "Counts · 2 tries" or "Practice, not scored"; after a first wrong Check, "1 try left"; it goes once the screen is answered.
   **The rule** (Noy on DM M8 L1, 27 Dec 2026: "there is already too much small text at the top"): one short line at most in that place, 19.2 px in
   full ink, never small print, and it takes small text away: a kicker, tag or chip that only says "Practice", "Scored" or "Not scored" goes
   ("Practice · Brisa" keeps "Brisa"), and a warm-up's small "Not scored" chip becomes this line. A head has one small label beside it at most: the example's name. Drawn by the engine from the tracking data (`src/scoreline.js`), so there is nothing to write. It replaces the small mark of 0.3.25.
   A screen that already says it gets no second line. Own words: `scoreNote`, `scoreLeft`; off: `scoreLine: false`. "Show me how" stands under it.
   **check**, INT-23: warns on a scored screen of the lesson's own type that says nothing: give it `scoreTries` (1, 2 or "each").
2. **sortDeck**: a card can have a `hint`, shown after a first wrong Check for the card on top ("Not quite. Try again." and what to look at), changing
   with the card. The rule: nothing before the last try names the right pile. `feedback.wrong` names it in most lessons, so it is never
   shown early; a card with no `hint` keeps the old line. **check**, INT-25, warns when a hint names a pile.
3. **sortDeck**: the example line under a pile's name stays after a first wrong Check (it went when the piles got tight).
4. **voices**: one button, a play or a stop icon, no word on it; a second press stops the line. Its names for a screen reader: `sound.play`, `sound.stop`.
   A lesson that wrapped the type for this (EAI M4 L3) keeps working and can drop the wrap.
5. **result**: "Review Chapter N" opens the first question missed there, not the chapter's opener; the opener when the miss is in the final check.
6. **check**, INT-25, the answer gives itself away: warns when the right option is clearly the longest, or in the same place, in more than half
   of the scored one-answer questions (from four questions up; sorting into the same kinds is left out), and on a wrong option with no reason of its own.
7. **goals**: from the first click, an opened goal gets a small tick. **caseCard**: a long answer shows its count. **flags** on the map: a screen can
   write its own line for a first wrong Check, `wrongBack` ("The wrong ones were cleared. Choose again, then Check."); without it the old line stays. **moduleMap**: a station status the ui does not name is read as "to come", never "undefined".
8. **sortDeck** (EAI M5 L4): a picture a lesson puts in a pile's head hides once the piles get tight, so it never covers placed cards. In `tests/states.mjs`
   give a sort a state with ONE wrong card as well: it fills the piles more than "two wrong".
9. **walk-wrong** (EAI M5 L4): a writing screen, or a lesson's own type, that a test entry does not unlock is passed over after three rounds and
   named at the end, so the walk reaches END. **check-overflow**: reports the score line when it stands over words, a control or the film.
A lesson in work: `npm run kit:sync`; `scoreTries` on its own scored types; a `hint` on each sort card. Finished lessons stay on their version.
## 0.3.35, 27 Dec 2026: the checks say what the cleaned rules say

1. **check-rules**, CRK-03: up to three special types in a lesson pass (CRK-27); four or more warn, and fail when Noy did not see them at stop 2. It said `at most one`, against CRK-27.
2. **check-rules**, LAY-40: warns on a light screen (dots, blur) right after a light screen.
No screen changes. Lessons in work need no sync for this.

## 0.3.34, 27 Dec 2026: two small repairs to 0.3.33 (from the finished lessons)

1. **test-revisit.mjs** writes a wrong answer for every graded question, scored or not (a practice first round made the test fail a right screen), and`n   takes a picture of the types to look at by hand too.
2. **voices**, coming back: after the last voice the focus moves on to Next (keyboard only).
3. **check-rules**, INT-16: warns when a lesson has no adaptive screens and no reason in `lesson.personalPath`.
4. **check-rules**, BRD-07: fails when a module map tags a trainer lesson, warns when its heading names the lesson's format.

## 0.3.33, 27 Dec 2026: coming back to a missed question shows the learner's own answer (EAI M4 L3, DM M6 L2)

1. **decision** (all graded variants), **sortDeck, flags, bpmn, explorer, spotCard, quiz, voices**: a screen opened again after a wrong
   answer showed the right one with "Correct.", as if the learner had chosen it. Now the learner's own pick keeps its cross beside the
   right one, and a card or flag they had wrong is dashed ("Here are the right places.").
2. **decision rounds, pair, cases, voices**: coming back starts at the first round and walks on with "Next round"; Next is open from the start.
3. **decision rounds and pair**: after a wrong pick the line written for that pick shows, as in the single question.
4. **New test**, `node tools/test-revisit.mjs [--shots=DIR] [ids]`: opens every scored screen again after a wrong answer, under a minute.
   A lesson's own types are listed, to look at by hand: answer wrong, go on, come back.
No change to the look, the content or the score. A lesson without a check screen writes "Back to where you were" for the review button in its ui.
## 0.3.32, 27 Dec 2026: picture scenes are not overlaps (EAI M4 L3)

1. **check-overflow, test-fit, LAY-04**: a picture layer marked aria-hidden and pointer-events none, with no words in it, may run behind the nav row and under other layers. Words, buttons and anything pressable are still tested.
2. **check, LAY-11**: three or four full-photo screens warn instead of failing when content `lesson.fullPhotoSeen` says that Noy approved them ("Noy, <date>: <ids>").
Tools only, no screen changes. Text on a picture: give its element a solid background colour of the picture's tone, so it is read right and stays readable if the picture does not load.

## 0.3.31, 24 Dec 2026: three of Noy's notes on EAI M4 L3, fixed at the source

1. **voices**: the ring and the name tags sit on the speaker's face also while the photo zooms in on arrival (it was measured during the zoom, about 7% off; shots run without motion and never showed it).
2. **caseCard**: the steps column is solid navy, never see-through (LAY-25).
3. **check, LAY-48**: the line "Example screen, made for this lesson" fails.
A lesson that fixed 1 or 2 in its own files takes those lines out when it syncs. Finished lessons stay on their version.

## 0.3.30, 24 Dec 2026: the notes Noy repeats now stop a lesson

Noy on EAI M4 L4: "I keep making the same notes." The rules were text; check let the lesson pass with two warnings.
1. **check, CRK-03**: more than one screen type that is not in the kit warns; more than three fail, unless Noy saw them built at STOP 2 (content `lesson.ownTypesSeen`: "Noy, <date>").
2. **check, INT-08**: a working screen on the lesson's own type with no demo hand fails (a hand in the content or in the type's code, or `ghost.obvious`).
3. **check, LAY-11**: light dots on more than a third of the screens warn, on more than 40% fail.
Tools only, no screen changes. Finished lessons stay on their version.
## 0.3.29, 24 Dec 2026: two checks that failed correct lessons

1. **check, CPY-27**: a podcast (podcastStage, or a film screen whose step verb is Listen) may be headed "Listen: <short topic>" (EAI M3 L2 G1).
2. **test-review**: src/review/words.js is allowed in the package, where 0.3.28 puts it on purpose; any other review file still fails.
Tools only, no screen changes.

## 0.3.28, 24 Dec 2026: the SCORM package really opens

The packages of all six finished lessons were unpacked and opened alone: five stayed blank (EAI M3 L1 too, before the fix). The engine
imports src/review/words.js at its top, and the packager left all of src/review/ out.
1. **package-scorm.mjs**: words.js goes in; a file a module imports at its top and is not in the zip stops the packaging.
2. **package-scorm.mjs**: a game in a sibling folder (kit.json siblings, `../<folder>/index.html`) goes into the zip whole and the packaged
   content points to it (EAI M3 L1, The Archive; played from the package, inside the lesson).
3. **package-scorm.mjs**: the files a cues file names go in too (the podcast stage's icons, missing in EAI M2 L3 and DM M2 L2).
All six packages rebuilt: each opens alone, every screen visited, no missing file. The lessons did not change. Not yet run in Blossom.

## 0.3.27, 24 Dec 2026: the lesson always reports its finish to the LMS

Found by the DM M5 L3 session: the learner saw "Passed" and the LMS stayed "incomplete" with no score. Only a closing decision or a
screen with `finishes` finished a lesson. In the finished lessons: DM M4 L1 never reported; EAI M3 L1 reported a pass (its final check does) but never a fail;
EAI M1 L4, M2 L3, M2 L5 and DM M2 L2 finish by a screen of their own. The two need this fix (Noy's OK first).
1. **engine**: the result screen finishes the lesson on arrival, unless a later screen does it itself; the end screen always does.
2. **test-finish.mjs** (new, runs first in `npm run test:scorm`): all right gives passed and 100, all wrong gives failed and 0, and coming back
   keeps both. Passes on copies of all six finished lessons.
3. **check**: fails when a scored lesson has nothing that finishes it.
No screen changes.

## 0.3.26, 23 Dec 2026: the grounds are the course's, never the lesson's (LAY-11)

Noy: "the new lessons suddenly started inventing grounds and styles of their own". Measured on every lesson: the finished ones have 0 to
2 sharp-photo screens besides the openers and no ground CSS of their own; EAI M3 L2 had 20 such screens, DM M5 L3 ten ground rules in
lesson.css. The cause was the skill's own text of 22 Dec ("every screen a real place with its own light"), now put back.
1. **check, LAY-11 (fails)**: more than two `full` screens besides the openers; a lesson.css rule that restyles a ground layer
   (`.w-scene*`, `.w-wash*`, `.w-g-*`) or paints the stage under an option. Approved exceptions: `cover-fade`, `ad-scene`.
2. **check, BRD-25**: the `deep` warning now points to the usual grounds, not to a new one per screen.
No screen changes. The reference: contact sheets of the first four lessons in the Standard's `grounds-reference\`.

## 0.3.25, 22 Dec 2026: Noy's review notes on EAI M3 L2 and DM M5 L3, the shared part

1. **decision `cases`** ("the structure is really bad", "not centred"): one heading over the screen with its context line
   (`stage.top`), the case card and the answers side by side at one height, the feedback under both with its place kept, the whole
   centred; the "1" and "2" discs are gone; the heading is white on a dark ground. "Case 1 of 4" (`progress.caseOf`) has a default.
2. **Solid cards on a dark photo** (LAY-25; "we already solved this transparency"): `keyColumns` and `deliverable` by default. A
   lesson's own `solid-cards` style still wins.
3. **decision `scene`**: the photo card and the question card are one height.
4. **`notScored: true`** on any screen shows a small "Practice, not scored" mark in the head's right slot.
5. **check, BRD-25** (warnings): screens on the flat blue ground (`deep`), and more than two "read the boxes" screens in a lesson.
   The old MED-15 failure (a film must stand on a photo) is gone: the plain dark ground is right.
The film screen was measured (699 x 393 in all 15 film screens of the eight lessons), a larger one was shown, and Noy kept it as it is.
Tested on copies: walk on EAI M1 L4 and M2 L5 (M3 L1: only the three known false FAILs), check on five lessons, check-overflow on
the changed screens. No done lesson was synced: M1 L4 S17, K4, K3, O3, M2 L5 O4 and M3 L1 G1 will look different when they are.

## 0.3.24, 22 Dec 2026: four fixes DM M5 L3 needs (Noy)

1. **highlight**: clicking the marker already in the hand keeps it there (it dropped it, and the next click marked nothing).
2. **decision `cases`**: "Next case" (`ui.buttons.nextCase`) has a kit default; without the key the button was an empty white square.
3. **questionTiles `figure` { src, alt, caption }**: a picture stands large at the left while the tiles, one column at the right, ask
   about it (a long page shows its top; an open tile's own image takes its place). A chips tile's `text`, the answer to compare
   with, shows once the learner has chosen (it was never drawn). The closing card's key line is ink on a dark ground (it was white on white).
4. **quiz, the stage look**: stacked answers are 48 px high from the start, and the compact step works in this look again (the
   panel ran 6 to 16 px into Previous / Next; now it ends 28 to 45 px above it).
Tested on copies: DM M5 L3 (check, walk, check-overflow on E2, A4, C3, B1, B2P: 0 problems), walk on DM M2 L2, DM M4 L1, EAI M2 L3,
EAI M2 L5. No done lesson was synced.

## 0.3.23, 21 Dec 2026: a default title for the live coach's frame

`ui.coach.frameTitle` ("Wawiwa AI Coach chat") in src/ui-defaults.json: a lesson whose own ui.coach lacks it framed the live coach
with no title (EAI M2 L5: test:coach-live failed until it added the key).

## 0.3.22, 21 Dec 2026: the live coach gets the case card's labels and a screen's note

Needed now by EAI M2 L3 and M3 L1 (their live coaches, Noy: every lesson ships with one):
1. **caseLabels** reads `content.card.rows` first (their short labels win), then the screens' fields: the learner's case
   notes reach the coach as `Root Cause: ...`, not as `ownRoot: ...`.
2. **buildContext** sends `screen.coach.note` (up to 1500 characters) as the context's `note`: a lesson keeps the coach's
   instruction for a screen next to the screen (it was always empty).
Tested: test:coach on an EAI M2 L3 copy; nothing changes for a lesson without a card or notes.

## 0.3.21, 21 Dec 2026: lean reading for lesson sessions

Noy (21 Dec 2026): a new plus-button session filled very fast; it should know the current lesson and the one before it
without taking so much room. Two tools, no change to any screen:
1. **tools/lesson-card.mjs**: run in a lesson folder (`node <kit>/tools/lesson-card.mjs`), it writes
   `planning/LESSON-CARD.md`: chapters with their photo, every screen (id, type, h1, scored), films, characters, the mix,
   and keeps a hand-written `## Story and terms` part. 3 to 5 KB against 115 to 209 KB of content JSON. Written for the six
   done lessons; the next lesson's session reads the previous lesson's card (skill LRD-01, stage 3).
2. **tools/catalog-index.mjs** writes **CATALOG-INDEX.md**: one line per type (10 KB against CATALOG's 91 KB). Sessions read
   the index and the full entry only of the types they consider. Run it after every CATALOG change.
The skill's stage load lists now read the index, the card and only the STANDARD / NOY-PRINCIPLES sections each stage needs.

## 0.3.20, 21 Dec 2026: the demo hand acts again by default

Noy (21 Dec 2026, through the side chat): point-only is NOT the kit default, only on the DM M4 L1 screen where she gave
the note. The hand presses and acts as before 0.3.18 everywhere; `screen.ghost.act: false` makes it point and hold on that
screen (no press, no screen change; a typing step still types); a step's `act: false` does the same for one step. The
restore after a demo still runs only when a step acted. So for the done lessons the real change of 0.3.18 is the sort
feedback under the piles (and DM's homeStop stray rule). Tested on a copy of EAI M2 L3: check, walk, the D2 hand.

## 0.3.19, 21 Dec 2026: highlight and spotCard get a Digital Marketing look (DM M5 L3 B1, B3)

1. **highlight, dm look** (Noy: the drawn felt-tip markers and strokes exactly as EAI M2 L3 I1, only the course colours):
   eai.css's shapes in dm.css, the markers in teal, amber, purple, navy, green, stone. New options for both profiles:
   `mode: "neutral"` (not scored, no Check, no tracking: a marker lands only on its own sentence, another one flashes red
   with ui.highlight.notThis; once every marker is used the card's sub becomes `card.done`, `after` shows, Next opens),
   `card.code` (keys and values in monospace), a row's `note` (a tag under the value), `card.foot { text, note }`;
   `model` is optional. ui: `highlight.notThis`, `footer.need.highlightNeutral`. Token `--wl-font-code` (system monospace).
2. **spotCard, dm look**: the cards centred between the heading and the nav row, the feedback's place kept under them,
   Check centred there. An option may carry `code` (a string or lines) instead of rows: the letter, `who`, a monospace
   block; `fix: { find, with }` strikes the wrong value in the right card and sets the fix beside it. `lead.bold` and
   `after` are optional. LAY-33: highlight and spotCard are no longer eai-only.

Tested on copies: DM M5 L3 with two sample screens (B1T neutral, B3T code: shots, no console errors); EAI M2 L3 H1, I1 and
EAI M2 L5 D3 shots the same as on 0.3.18; walk and test-review on both EAI copies.

## 0.3.18, 21 Dec 2026: Noy's DM M4 L1 notes and the EAI M3 L1 student agent

1. **sortDeck: the feedback card under the piles** on every sort (Noy: "the feedback under the categories, not above them;
   for all our sort screens"). The free room goes above the piles; the body's gap 14 to 10 px so the card clears the nav row.
2. **The demo hand only points** (Noy: "the hand only needs to show where to click, not really click; it makes an unclear
   jump"): no press and no screen change by default; a typing demo still types; `act: true` opts a step back in; a type's
   restore() runs only after a real action.
3. **caseCard, a learner blocker fixed** (EAI M3 L1 student agent: on a late step the summary of earlier answers pushed Save
   under the stage, and the stage does not scroll): the case line keeps two lines, each earlier answer one line (the full
   text on hover), the summary scrolls inside itself past 124 px. A step with one field takes the full width; field kind
   `long` is a three-line box. walk's text-cut-off check exempts these by design.
4. **The context chip on dark grounds in white** (Noy read the aqua as "not readable").
5. **homeStop with no keyLine** draws no stray turquoise rule (Noy: "a turquoise dot in the middle of the screen").
6. **explorer takes `lead`**, a line under the heading, as flags and doors have (EAI M3 L1 A3 looked empty).

Synced into EAI M1 L4, EAI M2 L3, EAI M2 L5 and DM M2 L2 (new manager, 21 Dec 2026): check, walk, walk --scorm, test-review and
check-overflow on each. DM M2 L2's own walk expected the old order (the card above the piles): its S07 test now expects the
card under the piles. Its test-review fails only on the known Vimeo ERR_CONNECTION_CLOSED. Every check-overflow problem is
also there on the lessons' 0.3.17 copies (M1 L4 S19B every note full, M2 L3 CPY-08 on its own types, M2 L5 D1 its own flip
card, DM M2 L2 V1 the open speed menu over the big Play): none comes from 0.3.18. Shots of all eight sort screens: the
feedback card under the piles and clear of the nav row; the demo hand on S03 carries the card down and back, places nothing.

## 0.3.17, 20 Dec 2026: Noy's EAI M3 L1 notes (third round): the film ground, a quiet self-check, profile-only types

1. **The ground behind a film** (MED-15 sharpened; Noy, EAI M3 L1 G3: the busy chapter photo behind the film, a face and
   strong colour, confused her): a video screen with no photo of its own stands on the plain dark ground (its poster, blown up
   behind the film, showed the film's title as a blurred ghost). A type may now name its default photo (`tpl.photo(screen)`; false = none); a
   screen's own `photo` still wins.
2. **decision `selfcheck` is quiet** ("it keeps popping up feedback"): no feedback line on every Yes / Not yet; only the
   fix line once every row is answered (`perClick: true` brings the per-click line back). No "reopen the workbook" link
   when the lesson has no workbook link (it drew an arrow to nowhere).
3. **check, LAY-33**: a warning when a type styled only for Digital Marketing (dm.js, dm2.js) is used on another profile
   (EAI M3 L1: `closing` rendered as bare text over the photo). A lesson's own type of the same name is not flagged.

4. **The step words on the dark top bar in full white**, and a done step's tick 4 px higher (ACC-01: after 0.3.15 the words
   measured 4.07 to 4.33:1 over a bright photo, and the tick's white ring touched a long word, "Compare" 2.33:1; DM M4 L1 and
   EAI M2 L3 overflow). check-overflow also skips controls covered by an open card or dialog by design (the podcast's point card).

5. **review.html: Clear notes**, beside Copy notes (Noy, 21 Dec 2026: once she has copied her notes). Two clicks within 4 s, so a slip
   clears nothing; it clears this lesson's notes in this browser only.

Tested on copies: EAI M1 L4 (S20 self-check: no line per click, the workbook link kept; V1 keeps its own photo; check
passes, LAY-33 ok) and DM M4 L1 (O1F, a film with no photo and no poster: the plain dark ground instead of the blurred title
face).

## 0.3.16, 20 Dec 2026: the quiz is the stage; an opener photo names its calm side

1. **quiz, the centred stage** (Noy, DM M4 L1 B1: sketch b1a approved 13 Dec, repeated on the live lesson 14 Dec: "the main
   part is the questions, and it still sits on the right"; approved 20 Dec). The default look: the h1 centred over a panel
   about 900 px wide, high on the stage; a pip line with the round's own `test` chip; the sentence 32 px; up to three short
   answers (26 characters) in one row, else stacked; the feedback card under the answers in the panel; the ground the
   screen's photo blurred under the soft veil (`darkblur`, tone `soft`), centred whatever the photo's place.
   `look: "side"` keeps the old placed panel. Compact answers stay 44 px high (the target size; 42 failed a walk).
2. **check, PHO-05 on chapter openers** (Noy, 20 Dec 2026, repeated: "what matters is that the photo is not hidden by the big
   number card"; she prefers the opener photo soft, as it is): a warning when an opener's photo has no `place` (left-* /
   right-*), so the kit puts the card on the photo's calm side and the subject stays in view. (A sharper opener photo was
   tried on 20 Dec and dropped at her word.)
3. **Fix, the same day**: the quiz change also reached `dataTable`'s round line (a name it does not have), so a data-table
   screen with rounds stopped (DM M2 L2 S30: the walk caught it). The table's round line is as it was.

## 0.3.15, 14 Dec 2026: the top bar's steps are actions

Noy, 14 Dec 2026: the bar should say clearly what you do at each stage (Read, Learn, Watch), not "Done?", a question mark
or the name of a part; more action words are fine, never part-specific ones. The six lessons used 132 different step
words. `src/steps.js`: one list of action words, each with one fixed icon (none is a question mark); every kit type has
its action (title and the module map Start; opener, concept, goals Read; video Watch; podcast, voices, call Listen;
explorer and the tables Explore; reveal game Play, memory Match; sortDeck Sort; flags and highlight Mark; decision and the
quizzes Choose; warmup Guess; input, handoff, caseCard Write; workbookStop Workbook; homeStop Homework; check Check; result
and end Finish; a lesson's own type: its `step.verb` if on the list, else Practice). A lesson's `step.verb` is used only
when it is on the list; consecutive screens with the same action are one step. A done step keeps its icon with a small
tick. The "up next" line and the live coach's context use the same word. check: the old rules (a verb and an icon on
every screen, no two steps alike in a chapter: they pushed lessons to invent names) are gone; a warning lists the
`step.verb` words not on the list (shown as their type's action) so the content can be cleaned. More action words: the
lessons manager adds them to `src/steps.js`.

## 0.3.14, 14 Dec 2026: a mouse can drag and click the sort's card again; the covered-control check

Noy on DM M4 L1 A2 (13 Dec): "I can't drag". Found by its session and the manager: since kit 0.3.4 the feedback card's
kept place under the deck (`.w-float-under`: absolute, z-index 2, its min-height kept while empty) lay over the deck's
card, a second or two after arrival. A mouse could neither drag nor click the card; the keyboard and scripted clicks
(walk, walk-wrong, the states) still worked, so no test saw it. It is in every sortDeck screen of the lessons on 0.3.4 and
up, the live ones included (DM M2 L2 S07 measured on its live files: the card covered, no drag, no click).

1. **base.css**: the empty kept place lets every pointer through (`pointer-events: none`); only the feedback card in it
   (its strip, buttons, links) takes clicks.
2. **drag.js**: a press on a card no longer starts a text selection or the browser's own drag of its text (the pile's title
   got selected instead); focus stays on the card; `touch-action: none` (a finger drags, it does not scroll);
   `user-select: none` on cards and targets; a fast flick (no move reported past the slop, the release on a target)
   drops the card instead of counting as a click.
3. **check-overflow, covered controls** (CRK-22): every visible control (button, link, field, deck card, focusable) must
   answer a mouse at its centre: the element there is the control or inside it; otherwise `covered: <control> under
   <element>`. Not judged under an open modal dialog. It reports the 0.3.5 S07 state and passes after the fix.

   Not judged: a control that takes no pointer by design (the reveal game's keys over its canvas); an inline control that
   wraps over lines is aimed at its first line's centre (highlight sentences).
4. **An old cached page reloads itself** (``src/fresh.js``; DM M4 L1, Noy saw a new screen with no styles): index.html and
   review.html are not stamped, and a server with no Cache-Control (the local Python server; Pages for 10 minutes) let the
   browser keep the old page, which then loaded the old stamped code and lesson.css. On load the page fetches its own HTML
   (no-cache) and compares the stamp of the module that started it; when the server's page is newer it reloads once to
   ``?fresh=<stamp>`` (never a loop; no storage; nothing on file:// or in the SCORM zip, where the stamps always agree).
   Tested with a cached page forced in: both pages reload once and boot; a normal load does not reload.

Tested: DM M2 L2 (its live files synced to 0.3.14): S07 drag slow, flick, from the card's text, and click-then-pile all
place the card, no text selected, overflow 0 problems; DM M4 L1 A2 the same.

## 0.3.13, 13 Dec 2026: two fresh-eyes notes from DM M4 L1 (explorer few tiles, quiz feedback)

1. **explorer, two or three plain tiles, closed**: the face showed the title only (about 60 % empty, nothing said it
   opens). Now the tile's `icon` stands over its title in a teal disc, and a small cue line under it
   (`ui.explorer.cue`, "Click to open"); both leave when the tile opens. Tiles with photos and four or more tiles are
   unchanged.
2. **explorer icons**: a tile's `icon` may name a line icon of the set as well as a glyph (check accepts both); the tile
   drew only glyphs, so `user` or `search` showed a "?". Both kinds draw now.
3. **quiz feedback**: a feedback text that runs past two lines beside "Next round" (its first line held one word) puts the
   button under the text, as dataTable; in a compact round the feedback sits 12 px under the answers.

Tested: DM M4 L1 copy, all 105 states: 0 problems (one warning, B1 round 5: the panel 2 px from the nav row); EAI M1 L4
S07, DM M2 L2 S15B, EAI M2 L5 D1, EAI M3 L1 A3 and B3: 0 problems.

## 0.3.12, 13 Dec 2026: four layout gaps from DM M4 L1 (nothing on the nav row)

Reported by the DM M4 L1 session from check:overflow; each reproduced on a copy of that lesson, fixed here, then the
whole lesson passed (105 states, 0 problems).

1. **memory dialog** (revealGame memory): the dim and the dialog stop 76 px over the stage foot (above Previous / Next, as
   the reveal game's panel); the dialog is at most its region's height and scrolls; a picture in it is capped at 170 px.
   The tools (lib.mjs) measure only the dialog while a modal dialog is open: the head, quarters and the text behind the
   dim are not judged then (they reported a CPY-08 gap and ACC-01 on dimmed text by design).
2. **sortDeck, a big pile** (ten cards, five in one pile, ran 36 to 68 px into the nav row): one more step after dense and
   tight: `packed`, the piles' heads go compact (the icon small, beside the title; the sub line hidden; less padding) so
   every card keeps one full line. (Two columns of cards were tried and cut the words: never.)
3. **quiz** (DM): when a round's panel reaches within 8 px of the nav row (a two-line sentence and a two-line feedback),
   its answers get compact for that round (less air, the same type size); each round starts at full size.
4. **explorer, two or three tiles and no photos**: they share the width (up to 360 px each), stand 264 px tall and centre in
   the body region; with photos nothing changes (the approved photo cards).
5. CATALOG: stages `flow: "row"` holds at most four stages (six wrap and push the box off the stage: use the list).

Tested: DM M4 L1 copy (all 105 states: 0 problems; three LAY-03/LAY-04 warnings); EAI M1 L4 S04, S07, S09, S12, DM M2 L2
S07, S15B, K1, the memory test screen, EAI M2 L5 B2, D1, EAI M3 L1 A3, B3, B1: 0 problems.

## 0.3.11, 13 Dec 2026: walk-wrong on two-check flags

`tools/walk-wrong.mjs` (the learner who answers wrong everywhere) clicked the last target that was not inert; on a flags
screen in two-check mode a placed flag stays clickable so the learner can send it back, so the second click emptied
that target, the tray never emptied and the walk reported STUCK although a learner is never stuck (EAI M3 L1 G2, found
and checked as a learner by its session). The wrong path now takes the last EMPTY target. Checked: M3 L1 walks to its
end (D4); EAI M1 L4 S12, S13 and to END; EAI M2 L5 now passes E2 (it stuck there before) and stops at G2, its own
roiBuilder, which only its own walk drives. Tools only: no screen changes.

## 0.3.10, 13 Dec 2026: the case card is a kit type; the heading-size check (LAY-38)

Noy, 13 Dec 2026: fix the recurring card and the heading sizes at the source, so no lesson repeats them.

1. **caseCard** (`src/templates/caseCard.js`, base.css `w-oc-`): the learner's own case card that runs through the
   lesson (CRK-21), until now copied as `templates/card.js` from EAI M2 L3 (the Opportunity Card) into EAI M3 L1 (the
   readiness card). Same content (`content.card`, a screen's `cardStep`, `fill`, `save`, `note`, `feedback`,
   `finish`), same look and motion (the folder, the line in the centre, the card rising, the stamp, the done panel),
   with three changes at the source: the head is in the flow and the card's tab stands 32 px under it whatever the
   heading's length (CPY-08; it was a fixed top that M3 L1 had to move by hand, 41 px there); the step column carries
   no block of its own (LAY-36); the file download is the lesson's (`registerCardFile(fn)`), so the kit holds no
   course's handout. `cardDoc()` and `folder()` are exported for a lesson's own screens. check: the card's steps, rows
   and store keys, every `cardStep` and `fill` row. Words: the line over the card, the fields' labels and the note
   (the card's frame repeats on every step and is not counted again).
2. **LAY-38, the heading size of a lesson's own screen type** (check-rules and check:overflow, a warning): the h1 is one
   of the frame's sizes, within 1 px (focus 56.32, panel 38.4, stage 33.28, DM 38). Kit types keep their approved
   sizes. (EAI M2 L5: a template moved onto the frame came out "big and out of proportion".) The engine now lists the
   lesson's own types for the tools (`window.__lessonTemplates`). STANDARD LAY-38.

Tested on a copy of EAI M3 L1 at 0.3.10 with B2 and D4 moved to caseCard: before and after shots side by side (the same
card, the tab now 32 px under the heading), Save fills the card and opens Next, check passes, check:overflow and
check-rules on B2 and D4: 0 problems; LAY-38 warned on a heading set to 48 px on purpose and stays quiet on the real
lesson. DM M2 L2 copy: no change in check and overflow.

## 0.3.9, 13 Dec 2026: the fixed opening (BRD-02): the course cover on the title, then "where you are"

Noy, 13 Dec 2026, DM M4 L1: "the first screen should have the course photo... then where we stand today; the kit must
remember these things" (that lesson had put a new photo on its title and a film before the module map).

1. **The course covers are kit assets**: `assets/covers/eai.jpg` (the Implementor cover, as in EAI M1 L4, M2 L3, M2 L5,
   M3 L1) and `assets/covers/dm.jpg` (the DM deck's slide 1, as in DM M2 L2 and M4 L1). `kit:sync` copies the lesson's
   own profile's cover into `assets/covers/`.
2. **The title stands on the cover by default** (engine.js): a title screen with no `photo` gets the course cover, framed
   as the approved titles (DM `100% 30%`, EAI `70% 40%`); `photo: "cover"` asks for it on any screen.
3. **`cover-fade` is in the DM profile** and is the default of every DM title (the cover at the right, fading into the
   dark ground); it lived in DM M2 L2's `lesson.css` (and was copied into M4 L1's). The option name still works.
4. **check, BRD-02**: the first screen in the learner's order is the title, its photo is the course cover (none, "cover",
   or a file with the same picture), the second is `moduleMap`. Fails otherwise.
5. **check: lesson.css not linked**: `index.html` links `lesson.css` only if it existed at `kit:sync`; a lesson that
   adds it later now fails check with "run npm run kit:sync" (DM M4 L1).

Tested: all six lessons (copies synced to 0.3.9) pass BRD-02 as they are; a DM title with its photo and option removed
looks exactly as the approved M2 L2 title (cover at the right, faded), no page errors.

## 0.3.8, 13 Dec 2026: the reveal game's summary is seen before Next; the eyebrow on dark grounds

1. **revealGame (bottles and memory): Next opens once the summary was seen once** (Noy, 13 Dec 2026, EAI M3 L1, via its
   session: "See them all" was not noticed and the summary matters). After the last item the summary button pulses
   (0.3.7) and the line beside the locked Next says `Open "See them all" to continue.` (`ui.revealGame.needSummary`,
   `{label}` = the button's own words). The last item's card already leads to the summary ("See them all" / "See all the
   pairs"), so a learner who follows the cards meets it anyway. Kept in the flags ('s'); a revisit is open. A lesson's
   own walk that opens every item and presses Next must open the summary first.
2. **The frame head's eyebrow on every dark ground** (darkblur, deep, the plain scene) is in the aqua text, as the
   context tag (DM M4 L1 O4, goals on darkblur: teal ink measured 2.56:1; ACC-01, LAY-26).

Tested on the DM M2 L2 scratch copy: the M4 L1 goals screen on darkblur (eyebrow rgb 159 211 205 on the dark ground),
memory (Next locked after the last pair until "See all", then open), bottles K1 (open after the last card's "See them
all"); no page errors. EAI M3 L1 copy at 0.3.8: check passes, walk-wrong reaches G2 as on 0.3.6 (G2 is the lesson's own,
being built).

## 0.3.7, 13 Dec 2026: memory pairs, the table that opens (new look), the image media kind

Built from the DM M4 L1 sketches Noy approved on 13 Dec 2026 (`digital-marketing/dm-m4l1-selfstudy/planning/sketches`,
frames mp1 to mp3 and t1 to t3), through the lessons manager.

1. **revealGame `mechanic: "memory"`** (`src/reveal/memory.js`): the first DOM mechanic. A mechanic with `mount(ctx,
   base)` owns the whole screen (`revealGame.js` hands it over); bottles is unchanged. The frame's head (context tag, h1,
   `lead`, "Show me how"), one panel: "Pairs found", the dots, "2 of 5", two cards per item (`faces`) in rows of five. A
   pair: both found (dimmed, a check) and the item's dialog opens (number, name, the test, the two words side by side
   with kicker, output and example, one media piece, the beginner's mistake). A miss: coral edges and the note, the
   cards turn back after about a second, no cost. A found card reopens its dialog (INT-18). After the last pair the
   dialog offers the summary: the h1 becomes `summary.heading`, one column per item (the test tinted on top, the words,
   the line) and the keyLine; "Back to the cards" returns. The order is shuffled once and kept in the flags. Keyboard:
   every card a button, arrows move, Escape closes. Reduced motion: no flip.
2. **openTable** (`src/templates/openTable.js`), the merge CRK-09 asked for, for new lessons only (bring and revealTable
   stay as built): `variant: "columns"` (column cards with chevrons; closed = a solid pale card, "+" disc, name and count,
   never dashed; open = white, a header with its number, its lines; the newest open one has the teal top edge; `open:
   true` opens a column on arrival) and `variant: "rows"` (the same family as rows: a worked map). `marks`: an amber "!"
   on a column's header; its callout under the table, its pointer at the column, the title and two lines side by side.
   `keyLine` once all are open. Next after every column and every mark. Light ground and the dark grounds.
3. **media kind `image`** (`src/media.js`): a real picture from the lesson's assets (a capture, a drawing, an animated
   SVG), `{ src, alt, caption?, fit?, position? }`; check fails on a missing file.
4. **The frame's head on the `deep` ground** is light (h1, lead and context tag), as on darkblur (base.css); 0.3.6 let a
   screen ask for `deep`, its head stayed ink and was not readable.
5. **The reveal game's "See them all" pulses** until it is used (INT-17; Noy on EAI M3 L1: it was not noticed). Bottles
   and memory.
6. Tools: check (memory: two faces per item, at most 6 pairs; openTable: 2 to 4 columns or 2 to 9 rows, every mark on a
   column with a title and two lines), words (memory board and cards; openTable all open and each mark), estimate
   (openTable: 1 a column and a mark, at least 3), walk-wrong (memory: a miss, then the pairs; openTable), the ghost
   types `pairs` and `columns`, ui strings `revealGame.memory` and `openTable`, tokens `--wl-mp-*` and `--wl-ot-*`.

Tested on a scratch copy of DM M2 L2 synced to 0.3.7 with four test screens built from the sketches' content (memory,
columns, columns with marks on the deep ground, seven rows): shots side by side with the sketch frames, no page errors,
Next unlocks after the last pair, check passes the new types (the test content was over the word budget, as the
sketch's own words are: see CATALOG).

## 0.3.6, 13 Dec 2026: gaps found by EAI M3 L1 (the first lesson built with the plus button on the kit)

Reported by the EAI M3 L1 session to the lessons manager (now the only kit writer).

1. **explorer, the last wrong try** (learner-facing, INT-01): the card under "Not quite. Here is the right answer." said
   why the RIGHT tile is right, not why the learner's pick is not it. It now shows the picked tile's own `feedback` (the
   right tile's only if the pick has none), as decision, spotCard and video already did. No live lesson uses an explorer
   question (M3 L1 B3 is the first), so nothing live changes. CATALOG explorer: a "Feedback" line.
2. **ground `deep` on a focus screen** (`zones.js`): a lesson template asking for `{ kind: 'deep' }` on a focus scene got
   the light photo wash (LAY-34). `deep` now clears the scene layer, so the stage's own radial ground shows.
3. **media kinds from a lesson's templates** (`check.mjs`): a kind a lesson adds with `registerMedia('<kind>', ...)` in
   one of its kit.json `templates` is now known to check (it failed before, so M3 L1 B1 worked around it).
4. **decoration is not an object** (`check-overflow.mjs`): an element that is `aria-hidden` AND `pointer-events: none`
   (a torch's light, a glow) no longer counts as an overlapping block. Both marks are needed.
5. **the reveal game's canvas is the work for LAY-03** (`lib.mjs`): `.w-rg-canvas` is full-bleed, so it was taken for
   ground and its drawn floor and ball left an "empty band". It now covers its area for LAY-03 only; the other layout
   rules still treat it as ground.
6. **stamp replaces any `?v=` placeholder** (`stamp.mjs`): `./cardsPdf.js?v=X` (EAI M2 L3's templates, copied into
   M3 L1) never matched the 8-hex pattern, so it was never stamped, and `../src/util.js?v=X` in M2 L3's aiFlags.js loads
   a second copy of the kit module next to the stamped one. Any `?v=` value before the closing quote is now stamped,
   and hashed as a stamp, so one stamp run is stable. M2 L3 gets it at its next sync.

Tested on scratch copies synced to 0.3.6: EAI M3 L1 (check, stamp twice: 0 files the second time, check:overflow
A2/B1/B3 at three sizes: 0 problems, check:rules B1: no LAY-03, walk-wrong to B3: no page errors) and DM M2 L2 (check
passed, check:overflow and check:rules on K1, the bottles canvas: 0 fails). Every changed file passes `node --check`.
Not a kit item: the card template's tab 14 px under its heading (CPY-08 asks 32) is EAI M2 L3's own `templates/card.js`;
M3 L1 fixes its copy by moving it onto the kit frame.

## 0.3.5, 13 Dec 2026: the podcast and film pause button works

Noy: "the pause button does not stop the podcast" (both courses). podcastStage rebuilt its play/pause glyph on every
animation frame, so at a human click speed the icon under the pointer was gone before mouseup and the click never fired
(a fast scripted click passed, which is why walk missed it). podcastStage and video now swap the glyph only when the
state changes (`playBtn.dataset.playing`). Checked with a real mouse click held 140 ms on EAI M2 L3 H3 and DM M2 L2 S26:
failed before, passes after.

## 0.3.4 (candidate, 10 Dec 2026): the task on the ground as calm as in 0.2.10, photos on explorer tiles

Noy, on the EAI M1 L4 sortDeck sheet (S04, S09): "the before is better than the after". On the screens where the task is
drawn on the ground with no panel around it, the 0.3.0 frame made the heading loud (38.4 px), centred the work area or
put sortDeck's piles on the floor (an empty middle on S09), and left the feedback card floating between them. Measured
on the 0.2.10 copy of M1 L4: the task heading 33.28 px / 800 (letter-spacing -0.64), its top 111 px, the work 192 to
206 px from the top (37 to 50 px under the head row), sortDeck's piles 120 px under the deck (a place kept for the
feedback card), the feedback card under the deck or, once the deck is empty, right over the piles; the left edge 51.2 px.

1. **A task on the ground** (`stage.js frame({ work: 'ground' })`, `main[data-work="ground"]`; also `ctx.shell({ work })`):
   sortDeck, explorer, flags, bpmn `label`, highlight, gauge, spotCard. base.css "kit 0.3.4":
   - the heading at the new token `--wl-h1-stage` (33.28 px, line-height 1.2); `--wl-h1-focus` and `--wl-h1-panel` stay;
   - the head row at least 48 px (its tools' height), so the work never moves up when "Show me how" leaves;
   - the work area top-anchored 32 px under the head (never centred, never on the floor); the left edge stays `--d-edge`
     (64 px): the work is 25.6 px narrower than in 0.2.10, and reads as compact;
   - the DM types (`dm.js` dmFrame) do not set `work`, and the DM profile's 38 px sort heading (HS1) still wins: DM's
     approved 0.3.1 look does not change except its sortDeck's vertical place (S07, see below).
2. **sortDeck as in 0.2.10** (sortdeck.js, base.css): the deck, then the feedback card's place (kept at the tallest
   feedback card the screen can show: `stripMin`, 0.2.10's probe), then the piles at 176 px, 14 px apart; once every card
   is down the deck leaves the flow and the place and the piles move up under the head (the feedback card at the body's
   top, the piles 104 px under it: 0.2.10 had 108). Too tall: the kept place shrinks to the card shown, then dense, then
   tight, then the deck's kept height (a cut-off word in a pile is worse than the piles moving up after a Check).
3. **decision `cases`**: the same heading (`--wl-h1-stage`), the column top-anchored from the frame's top (the case card
   centred beside the answers, the feedback card under them).
4. **explorer tile photos** (explorer.js, base.css, `tools/check.mjs`): `tiles[i].photo` (a path, or `{ src, position }`).
   A closed tile shows it as its upper part (92 px, edge to edge, cover, under the tile's rounded top) with the title on
   the card under it; an open tile keeps it as a 40 px strip over its title and text (so does the question phase). No word
   on the photo (ACC-01); aria-hidden. Both looks (flip; `plain-tiles` drops its round icon when a photo is there). `check`
   fails a missing tile photo and lists them.

Numbers, EAI M1 L4 (a copy, kit 0.3.3, then 0.3.4): the work 190.6 px from the top on every ground task (0.2.10: 192 to
206); S09 piles at 407.8 (0.2.10: 408.5), S04 at 436.6 (437.2); done, the feedback card at 190.6 (192.5) and the piles at
294.5 (300.4). `check` passed, then passed; `walk` passed, then passed; `check:overflow` 9 problem states, then the same 9
(S19B placeholder notes), warnings 23, then 38 (LAY-03 empty bands under a top-anchored work area, 18 then 33);
`check-rules --layout` 0 fail / 19 warn, then 0 fail / 25 warn (LAY-03 16, then 22). Shots: only the ground-task screens
changed (and two film frames). DM M2 L2 (copy): only S07 changed in its shots.

Files: src/tokens.css, src/base.css, src/zones.js, src/templates/stage.js, sortdeck.js, explorer.js, flags.js, bpmn.js,
highlight.js, gauge.js, spotcard.js, tools/check.mjs, package.json, CATALOG.md, CHANGELOG.md.

**After `npm run kit:sync -- --to=0.3.4`, a lesson must:**
- run `check`, `walk`, `check:overflow`, `check:rules --layout`; nothing to change in the content;
- look at its sort, tiles, flags, bpmn label, highlight, gauge, spotCard and cases screens (shots): the heading smaller,
  the work right under it;
- explorer: add `photo` to its tiles if it wants pictures (one family, none twice).

## 0.3.3, 8 Dec 2026: the types EAI M1 L4 uses that no other lesson on the kit exercised

EAI M1 L4 synced to 0.3.2 (from 0.2.10) went from 10 to 41 problem states in `check:overflow` and failed its walk twice.
The earlier test copies (DM M2 L2, EAI M2 L3, M2 L5) never used these types. M1 L4 has no CSS or templates of its own, so
every fix is in the kit, one rule per type, no screen id.

1. **explorer, the flip look** (base.css): a closed tile's `linear-gradient` had no solid colour under it, so the walk's
   contrast check read the ink labels against the stage ground (#16293A on #0F2A3D, 1.00:1). The tile now has
   `background-color: var(--wl-keypill-bg)`, the gradient's own end. An open tile's title keeps 24 px clear of its check
   badge in the corner ("Success metric: baseline an..." ran under it).
2. **decision `cases`, in the frame** (base.css): since 0.3.0 the panel h1 (38.4 px) and the 32 px under every head made
   the column 566 px high, centred on the stage, so with five answers and the feedback card its heading ran under the
   bar. The column now spans the frame's body region (`top: --wl-frame-top`, `bottom: --wl-frame-bottom`), its rows
   centred in it; the 32 px under the head is the only gap above the answers (no extra 14 px row gap), the answers sit
   8 px apart (10) with 2.4 px less padding top and bottom (min-height 54). With five answers and the longest feedback
   the column is 506 of the region's 523 px: a one-line heading. A two-line heading does not fit with five answers
   (M1 L4's first wording, "Choose the mistake this case shows", wraps and puts the feedback card 27 px into the nav row);
   keep the heading to one line (up to about 30 characters beside the case card).
3. **bpmn** (bpmn.js, base.css): the lane rows and the role rule are now one ground layer of the drawing
   (`.w-bpmn-lanes`), so a marker or a placed label sitting across a lane's line is a pin on the drawing, not one block on
   another (LAY-04 had flagged 29 and 32 px). A `key` marker that lands on a step, a node's label or a branch label moves
   up just clear of it, below it if there is no room above (S05a's "2" covered the branch label "Yes").
4. **The gap under the head** (CPY-08):
   - input with its heading over the panel (`.w-open`): 32 px from the head (heading, context tag, homework link) to the
     fields' panel (20.48). On the soft tone the panel gives it back (padding 20 / 22, no top margin on the heading, the
     action bar 14 px under the fields), so it stays 8 px or more under the bar (3 before).
   - the result's "Passed" chip was read as the body (0 px under the heading): `tools/lib.mjs` `measureRules()` counted
     the chip's check icon as a box that ends the head lines. An icon inside a chip is now part of the chip; the layout
     did not change.
5. **Text straight on a photo gets a solid chip** (ACC-01, LAY-26):
   - sortDeck's counter ("1 of 6") on a small white chip under the deck (4.04:1 on a bright patch of the light wash);
   - keyColumns' row captions on the dark blur ("Good fit", "Poor fit") on a chip of the dark ground (4.04:1);
   - the head's key pill and context tag on a dark photo (darkblur, full): their 10 % white tint over the dark ground's
     colour instead of over the photo (K4's "Key idea" read 4.28:1).
6. **EAI option `stack`** (profiles/eai.css): the stack stays between the bar and the nav row, 8 px clear of each, safely
   centred (a tall stack starts under the bar, never above it); with `stack-bridge` the panel's padding is 22 px top and
   bottom and the two blocks 12 px apart (the closing panel ran 2 px into the bar once its heading became the panel h1).

Numbers, EAI M1 L4 (a copy, kit 0.3.2, then 0.3.3):
- `check:overflow`: 41 problem states, then 9 (630 states at three sizes). The 9 are S19B with placeholder text in
  every note, as on 0.2.10; warnings 36, then 23 (LAY-03 empty bands, and S06 / S11 stretch 2 to 4 px from the bar, as
  before). On the nine screens fixed: 32 problem states and 15 warnings, then 0 and 2.
- `walk`: failed twice (S07 contrast 1.00:1), then passed. `check`: passed, then passed.
- `check-rules --layout`: 0 fail, 19 warn (LAY-03 16, LAY-04 3: S06, S11 stretch, as above).
- The copies of DM M2 L2, EAI M2 L3 and M2 L5 on 0.3.3: `check` and `walk` as on 0.3.2 (M2 L3 and M2 L5 keep their
  content failures, CPY-27 and MED-15); `check:overflow` the same, line for line, on 0.3.2 and 0.3.3 (M2 L5 all 262
  states: 18; M2 L3 and DM M2 L2 on their screens with a changed type or a dark photo ground: 29 and 0).

Files: src/base.css, src/templates/bpmn.js, profiles/eai.css, tools/lib.mjs, package.json, CATALOG.md, CHANGELOG.md.

**After `npm run kit:sync -- --to=0.3.3`, a lesson must:**
- run `check`, `walk` and `check:overflow`; nothing to change in the content;
- with decision `cases` and five answers: keep the heading to one line;
- look at its sortDeck (the counter is a chip now), bpmn `key` (a marker may have moved off a label), explorer flip tiles,
  keyColumns on the dark blur, and an input with its heading over the panel (32 px under the head).

## 0.3.2, 8 Dec 2026: the figure panels as before, the red Start allowed, chapter minutes in the menu, Vimeo films

Noy approved the 0.3.1 frame with two exceptions, asked for each chapter's time in the chapters menu, and decided to host
the films on Vimeo.

Late in 0.3.2 (Noy, 8 Dec): the chapters menu mark says only "You are here". The 0.3.1 "· Now: <step>" read as part of
the chapter's minutes, so `engine.js menuModel()` no longer fills `now` (`ui.menu.now` stays in ui-defaults, unread).
Also late: the voices panel (`profiles/eai.css .w-vc-panel`) counted the frame's foot twice (its parent `.w-vc` already
ends at --wl-frame-bottom - 16 px) and rose about 60 px onto the people's faces (EAI M2 L5 D2). `bottom: 16px` puts it
back at the frame's foot, as in 0.2.12.
Also late: a film stop's question panel (`.w-stop-view`) sat at the column's foot, so a short question opened low beside
the frame (Noy, DM M2 L2 V1 stop 1; also EAI M1 L4, M2 L3 B1). The column is now as high as the transcript (frame + bar)
with the panel at its top: the question starts level with the frame's top, as the transcript does.

1. **warmup with a figure and decision `figure` look as EAI M2 L5 O3 did before 0.3.1** (its own guessFigure, approved;
   sheets: kit030\sheets032). Treated as a principle for both (base.css "kit 0.3.2", after the 0.3.1 decision block):
   - the figure and the light panel side by side over the whole body region, the same height, top and bottom aligned
     (both stretch; the panel centres its content), half each (`--fig-share` .5), so the figure is big;
   - the question at question size, 26 px (it was the 38.4 px panel h1 in 0.3.1, three lines), so it takes two lines;
     the "Not scored" chip sits on the context tag's row, so the question has the panel's whole width;
   - the answers stacked, one a row, never two by two (`shortAnswers` and `data-cols="2"` are gone from decision.js and
     intro.js, and the CSS); 10.24 px between them and 11 px inside, so four answers and the answer card fit;
   - the feedback card attached in the panel under the answers (INT-19, unchanged);
   - five answers: the figure 44 % of the row, the question 23 px, the answers 8 px apart (checked on a sample); more than
     five beside a figure: use the plain decision.
   EAI M2 L5 O3 and the sample's F1 to F4: aside and panel 562 x 523 at y 111 to 634, content inside the panel in every
   state. decision `scene` and `table` are unchanged. Plain warmup (no figure) is unchanged: no lesson ever had a plain
   warmup before 0.3.1 (DM M2 L2 has none), and its look already matches the decision panel and DM's poll.
2. **LAY-12: the title's red "Start the lesson" is allowed** (Noy keeps it red). `tools/check.mjs` 5: `--wl-red` may
   paint the logo and `.w-start` (and `.w-start:hover`); anything else red still fails. STANDARD LAY-12 says so;
   PENDING's line is gone. CATALOG title notes it.
3. **Chapter minutes in the chapters menu** (Noy, 8 Dec 2026): one number + "min" at each row's end ("65 min"), small,
   in the secondary text colour (`.w-chapter-min`; `ui.menu.minutes` "{n} min", `ui.menu.minutesLabel` "about {n}
   minutes" in the button's label for screen readers). The menu is the only place: never the screen chrome, the top bar
   or a heading (STANDARD CPY-06 updated). The rows are 3 px shorter top and bottom, so DM's seven chapters (two titles
   now on two lines) still fit without scrolling.
   - A chapter's `minutes` (content.json) is shown when set; without it the kit estimates (`src/estimate.js`, shared
     by the engine and `tools/estimate-time.mjs`, which prints a table per lesson, `--screens` per screen): frame screens
     0.75, light choice screens 2 (a lesson's own template 3), heavy tasks 5, writing 7, caseFile 8, builder 10, rounds 2
     each, the check 1 + 1.25 an item, revealGame 1.5 an item, a workbook part 17 (opening the workbook 3), bring 3,
     homeStop 8, films and podcasts their length x 1.5 + 2 a stop; rounded to 5, at least 5.
   - Calibrated on Nofar's measured ranges for DM M2 L2: 10, 65, 30, 50, 30, 30, 20 min (ranges 6-10, 55-80, 22-35, 42-65,
     25-40, 22-35, 15-30: every chapter inside).
   - `progress()` no longer divides by 0 when no chapter has `minutes` (it weighs by the screens' minutes then).
   - The skill's stage 03 lists the estimated minutes per chapter on the board; a lesson sets `minutes` only where the
     estimate is wrong.
4. **Films on Vimeo, the kit's player unchanged** (Noy's decision; from the Vimeo session). Only a film's `media.src`
   changes, to a Vimeo progressive link:
   - the CSP in `shell/index.html` and `shell/review.html`: `media-src 'self' https://player.vimeo.com
     https://*.vimeocdn.com` (frame-src 'self' as in 0.3.1, nothing else changed; `sync.mjs` fills the shell, so it
     writes it; `package-scorm` unchanged: it still widens media-src with `https:` for the LMS);
   - `tools/check.mjs`: expects that CSP; accepts a video or podcastStage `media.src` of the form
     `https://player.vimeo.com/progressive_redirect/playback/...` with no local file, and then requires a local poster and
     local captions (VTT);
   - `tools/walk-lib.mjs` `fast()`: plays muted, waits for `readyState >= 1`, then sets 16x (a remote film's metadata
     come later, and the player's applyRate on loadedmetadata set the speed back to 1x: EAI M2 L3 F4 failed "to its end
     not reached").

Files: src/base.css, src/estimate.js (new), src/engine.js, src/menu.js, src/ui-defaults.json, src/templates/decision.js,
src/templates/intro.js, shell/index.html, shell/review.html, tools/check.mjs, tools/walk-lib.mjs, tools/estimate-time.mjs
(new), package.json, CATALOG.md, README.md, PENDING.md, CHANGELOG.md.
Outside the kit: Self-Study Standard\STANDARD.md (LAY-12, CPY-06), the skill's stages\03-lesson-board.md.

**After `npm run kit:sync -- --to=0.3.2`, a lesson must:**
- look at its warmup-with-figure and decision `figure` screens (shots): equal heights, the question 26 px, the answers
  stacked; nothing to change in the content;
- decide its chapter `minutes`: every lesson on the kit today carries planning `minutes` on each chapter (the progress
  weights), and the menu shows them as they are. Run `node tools/estimate-time.mjs`; remove a chapter's `minutes` to show
  the kit's estimate, or keep it where it is the better number (DM M2 L2's own numbers are under the estimate, and
  ch2's 50 is under Nofar's 55-80);
- run `check` (LAY-12 now passes on the red Start; the CSP now allows Vimeo media), `walk`, and `check:rules` on its figure screens;
- Vimeo: nothing until its films move (the Vimeo session swaps `media.src` after Noy's OK; captions and poster stay local).

## 0.3.1, 7 Dec 2026: the rest of the frame, the placed veil refined, three decision variants, PENDING cleared

KIT-FIX-PLAN.md Phase A, items 2 (finished), 4, 5, 7 and 8, and every line of PENDING.md. Every change is in the kit.

1. **The frame for the types 0.3.0 left out** (`frame()` now takes `head: false`: no head row, the body region is the
   whole frame):
   - **The DM types** (`dm.js` `dmFrame()`): bring, questionTiles, questionCards, dimensionMap, goalCards, closing
     `questions`, checklist, revealTable, quiz, client, stages, builder, twoCols, podcast, funnelCalc, dataTable,
     infographic and call take the frame's head (the eyebrow as the context tag, the DM h1 at 38 px, white on the dark
     ground) and its body region, 32 px under the head and 24 px over the nav row; each type's inside is unchanged. Poll,
     caseFile and homeStop keep their h1 in their own panel (`head: false`), 32 px over their answers. The closing key
     line and quote keep their own centred column (a hero frame, like the opener), 32 px under the small h1.
     Dense DM screens fit the region: S06's cards hug their words once marked (the "one at a time" line steps out),
     the duel drops its icons once chosen, the client's answered turn leaves no empty slot, the case answer puts its
     extra lines beside the answer, tighter rows on the infographic and the work plan.
   - **voices**: the task panel's foot is the frame's (`--wl-frame-bottom`, 24 px over the nav row; it sat on it).
   - **revealGame**: in the frame with no head row (its task line stays inside the game), at its approved 0.2.11 size
     (12 px under the bar, 24 px from the sides, 14 px over the nav row; the DM session's note: a body-region fit at the
     canvas's aspect made it smaller than the approved K1); 8 px between the h1 and its hint line (3 px before, CPY-08).
   - **video** and **podcastStage**: unchanged by design (the 0.2.8 film place: heading at main y 40, the frame 699 x 393
     at y 123; a one-line "Watch:" heading is 52 px over the frame).
   - `zones.clearScreen()` now clears `main[data-frame]`: a 0.3.0 frame screen left its grid on the next screen.
   - With no head row the body spans the whole frame (no 32 px gap above it). twoCols placed on a photo keeps its 640 px
     column on the calm side; the checklist and the work plan take their own height, so Done and "Add the next column"
     sit under them (they sat on the last rows; the layout checks did not catch a button over a table, a check gap).
2. **The placed veil, refined** (base.css PL1): the sideways veil is for the opener, title and end, and for a screen
   whose own content moves to the photo's calm side: `main[data-photo-side]`, set by the template
   (`stage.js placedSide(ctx)`: the DM closing key line and quote, twoCols, quiz, the poll's one panel; dm.css for the
   soft one-panel case). A centred task screen always keeps the uniform veil, whatever its photo's `place` says. DM's
   S11B, S15B, K3, K5, S26B, K6, S38 look as before 0.3.0; EAI M2 L5 C1 and B2k stay fixed.
3. **decision `figure`, `table`, `scene`** (KIT-FIX-PLAN A4): the standard panel (context tag, h1, the answers stacked,
   Check in the band row, the feedback card attached under the answers) with a dark glass figure beside it (an image,
   a bar chart drawn from the data, or a grid of people; it changes once answered), the rows of a table as the answers,
   or a photo with one speech line. `neutral: true` makes any of them a guess (warmup's flow). Their ground: darkblur.
   **warmup** is the decision's look: one centred panel, or the figure variant (EAI M2 L5's guessFigure moves into the
   kit this way); never two cards pinned to the top.
4. **moduleMap** (A5): the stations' pitch and width, the done and to-come lines and the caret are computed from the
   number of stations and today's (`mapGeometry`); no fixed 5-station geometry, no six-stations lesson CSS.
   `station.format`: a small tag in the course's own word ("Self-study").
5. **PENDING.md, every line:**
   - INT-18: revealGame: an opened item stays on the range as done and reopens its card on a click or tap on it, its
     shards or its name tag (the mechanic's `openBox`), or its key (Enter, Space). Checked, already so: revealTable
     (an opened row stays open), explorer, questionTiles, dimensionMap, goalCards (a done mark, reopen by click, tap or
     keys), the podcast stage's lit tiles (a click seeks to the point).
   - INT-19: no feedback floats at the bottom centre any more: the DM band is in the flow under the body; the poll's
     card is in its panel, under the answers.
   - The chapters menu marks the chapter being viewed (it marked the frontier chapter): a turquoise edge, "You are
     here · Now: <step>" (`ui.menu.here`, `ui.menu.now`; aria-current "location").
   - homeStop: the steps at 18 px (16.5 before), the panel's gaps tighter.
   - `src/media.js`: `audio.play().catch(() => {})` (a card closed right after Listen threw an AbortError).
   - flags: no counter; the locked Check says "Place every flag first" (`ui.flags.placeAll`).
   - explorer: the flip look by default (option `plain-tiles` keeps the old one), no "3 of 8 opened" counter.
   - No lone lock icon: the privacy line under input and handoff has no lock (it read as a locked control).
   - result: the missed-chapter rows fit (one column to four, two to eight, then "and N more", `ui.result.andMore`);
     no scroll inside.
   - keyParts: the toggle's label says what a press does (`caseToggleOpen`, default `ui.keyParts.hide`); aria-expanded.
   - `check` 20 (TST-15): every ui key a template on the lesson's screens reads exists in the lesson's ui over
     `src/ui-defaults.json`.
   - `test-review`: no crash on a lesson with no graded single decision (any graded one-answer decision, else the
     answer checks are skipped).
   - `walk-wrong`: handles DM's bring, fills and saves any free-text screen (a lesson's own too), and skips a screen
     with no handler with a note instead of getting stuck.
6. **CATALOG** takes CATALOG-ADDITIONS.md: a Crack and a Profiles line on every type, the per-type rules (with their
   STANDARD ids), the library rules, the ground note (LAY-34), "Not in the kit yet", `taughtBy` in the fields
   reference, the decision variants, the frame table for 0.3.1. README's stale "Rules the kit keeps" are gone.
   Checks: `rules-content` LAY-33 (a type with no look on the lesson's profile, warn); K15 (LAY-34) and K20 (the word
   counts' comment) checked; `check:rules` in package.json (and in the README's test table for lessons).
7. **CSP**: `frame-src 'self'` in index.html (it was 'none' without a coach; with one, 'self' plus the coach's origin), for a
   same-origin game iframe (EAI M2 L5 ships a Godot export under `assets/game/`). `tools/sync.mjs` writes it, `check` expects
   it; review.html already had 'self'. The rest of the CSP is unchanged.
8. Not changed, for the designer: check LAY-12 fails the title screen's red "Start the lesson" (`.w-start` on
   `--wl-red`; STANDARD says red is the logo only; approved lessons have it red).

Files: src/base.css, src/zones.js, src/engine.js, src/menu.js, src/media.js, src/ui-defaults.json, src/review/words.js,
src/reveal/bottles.js, src/templates/stage.js, dm.js, dm2.js, decision.js, intro.js, explorer.js, flags.js, result.js,
revealGame.js, profiles/dm.css, profiles/eai.css, tools/check.mjs, tools/rules-content.mjs, tools/test-review.mjs,
tools/walk-wrong.mjs, tools/sync.mjs, CATALOG.md, README.md, PENDING.md, package.json.

**After `npm run kit:sync -- --to=0.3.1`, a lesson must:**
- remove its six-stations module-map CSS and the style (the kit computes the stations); a self-study station line
  becomes `station.format`;
- remove its own flip-tiles CSS (the default now) and any voices panel `bottom` (the frame places it);
- move a guess-beside-a-picture template to `warmup` with `figure` (or decision `figure` with `neutral: true`);
- check its DM screens (the head and body now come from the frame; dense screens: look at the done states);
- add `"check:rules": "node tools/check-rules.mjs"` to its package.json scripts;
- move its own templates onto `ctx.shell()` (the layout check lists those that still fail CPY-08 or LAY-04).

## 0.3.0, 7 Dec 2026: one frame for every screen type, and the dark photo ground fixed

KIT-FIX-PLAN.md Phase A, items 1 to 3 (Self-Study Standard). The screens audit of 7 Dec 2026 measured 0 to 18 px under
headings, eight heading sizes, five context-line styles, empty lower bands and bright, almost sharp photo halves behind
cards and films. Every change is in the kit, not in a lesson.

1. **The darkblur ground.** A photo's `place` turned the darkblur veil into a sideways gradient (0.9 down to 0.06) with
   2.5 px blur on every screen. Now the placed gradient is only for the opener, title and end layouts; every other
   darkblur screen keeps the uniform veil (0.8) and 6 px blur, and the light `blur` ground its uniform wash (base.css
   PL1). `place` belongs on the opener's photo only (STANDARD 1.9). The top bar keeps a dark veil of 0.8
   (`--wl-bar-photo-bg`) over a sharp photo (ground `full`, a chapter photo with no ground), so its step labels keep 4.5:1.
2. **One head and body for every type** (`src/templates/stage.js` `head()` and `frame()`; base.css "kit 0.3.0: one frame"):
   - The head, in one order: eyebrow pill (optional), context line (one style: a tag above the h1, never small print),
     h1, action line (optional, under the h1); tools ("Show me how", a count) in its right slot.
   - Two h1 sizes (new tokens): `--wl-h1-focus` 56.32 px (the old focus head) for a presentation head on the ground,
     `--wl-h1-panel` 38.4 px (the old panel size) for a task across the stage and a head in a panel or beside a photo.
     A profile may set its own two (DM keeps HS1's 38 px on sort and panel headings). Every heading balances its lines
     (`text-wrap: balance`: no word alone on the last line).
   - One left edge, `--d-edge`, for every type: sortDeck, explorer, flags and the bpmn label task move from x = 52 to 64.
   - The body region is a CSS grid row 32 px under the head's real bottom (`--wl-head-gap`, never a fixed top) down to
     24 px above the nav row (`--wl-frame-bottom`); a shorter body is centred in it. The frame top is 30 px under the bar.
   - In the frame: sortDeck, explorer, flags, highlight, gauge, spotCard, bpmn `label` (kind stage, h1 38); moduleMap,
     goals, deliverable, concept, keyParts, keyColumns, bpmn `key` (kind focus, h1 56). The panel types (decision,
     warmup, input, handoff, check, result) keep their sheets; the 32 px under the heading block and the context tag
     (EAI's A5) move into the base for every profile, the hand-off's 18 px exception goes, and a panel heading is 38.4 px
     (the result's score heading was 33.28). Not changed, by design: title, opener, end, video, podcastStage, revealGame,
     voices and the DM types of dm.js / dm2.js (CATALOG.md "The frame every type shares").
   - sortDeck: the deck under the head, the feedback card between, the piles on the region's floor, so after a Check
     they grow upward and never into the nav row (dense, then tight, then the deck gives back its reserved height).
     Once the deck is empty the feedback card and the piles are centred.
   - highlight: "Show me how" moves into the head's right slot, as on sortDeck; the context's lead is the tag, its rest
     the action line (it steps out with the markers after a last Check with two or more wrong fields).
   - gauge and spotCard: the key pill, the h1 at 38 (gauge was 56, spotCard 42), the why / lead as the action line.
   - result: the missed rows start 32 px under the score heading and its two lines. podcastStage keeps its own frame,
     its panel 16 px lower (`--ps-top` 104: 32 px under a two-line heading), the corner transcript 16 px shorter.
3. **`ctx.shell({ head, body, aside, panel, kind, feedback, extra })`** for a lesson's own templates (bound in
   src/engine.js; `shell()` in stage.js): the shared head, the body region, an optional light or dark panel with an
   aside, and the feedback slot. A lesson template reports its words with `words(screen, { opt, content })` on its
   template object; `src/review/words.js` counts it (`registerWords`; registered by engine.js in the browser and by
   `tools/kit.mjs` `lessonWords()` for `check` and `test-review`). `check` warns on a lesson template without it (it
   counts 0 words).

Files: src/tokens.css, src/base.css, src/templates/stage.js, sortdeck.js, explorer.js, flags.js, highlight.js, gauge.js,
spotcard.js, intro.js, bpmn.js, src/engine.js, src/review/words.js, src/review/page.js, profiles/eai.css (A5 moved,
the 42 px headings gone, the gauge in the region), tools/kit.mjs, tools/check.mjs (the word section), tools/test-review.mjs,
CATALOG.md.

**After `npm run kit:sync -- --to=0.3.0`, a lesson must:**
- remove its lesson-level head and deck-top patches (`roomy-head` and its `styles` entry, a deck's `top`, a template's
  heading size such as 40 or 42 px): the frame places the head and the body;
- never override `.w-video-head` or `.w-frame` (or `--v-*`): remove those lines from lesson.css (the kit owns the film
  heading and frame; `check` fails MED-14 on them);
- check its darkblur screens whose photo has `place`: the photo no longer shows sharp on one side; move `place` to the
  opener's photo only, and give a panel that sat at the side the centre (DM's placed poll, cols and closing screens);
- move its own templates onto `ctx.shell()` when they are next touched, and add `words()` to each;
- run `check`, `walk`, `check:overflow` and look at the shots: sortDeck, flags, explorer and highlight headings are now
  38 px at the kit's edge, presentation heads 56 px, and every body sits 32 px or more under its head.

## 0.2.12, 6 Dec 2026: highlight shows what each Check kept and changed

Noy, on EAI M2 L3 I1: the marking works, but it is not clear which answers were kept. The two-Check rule is unchanged.
- First Check: each right mark locks where it shows. It gets a check badge at the end of the words, a solid edge in the
  marker's colour (on the notes and on the card), and its pen is shown used. Each wrong mark flashes red for 0.6 s,
  then is wiped; its card row says "Mark again" with its marker lit. The feedback names what to redo: "2 right and
  kept. Mark Pain and Opportunity again, then Check." (`ui.highlight.kept`, `again`).
- Last Check: every field shows its right words. Where the last pick was wrong, the row shows it struck through
  ("Your pick:" for screen readers) above the right words, the feedback gives each wrong field's why, and the right sentence
  in the notes pulses once in its marker's colour. The markers row steps out (nothing is left to mark), so the notes
  and the feedback move up: with four wrong fields the four whys still clear the nav row. (A why in each row ran the
  card off the stage with four wrong fields.)
- Coming back to the screen: the same final state, rebuilt from the sent answer, with no motion. Reduced motion: no
  flash or pulse animation (the red still shows for 0.6 s).
- New kit strings `ui.highlight` in `src/ui-defaults.json`. The lesson's `feedback.retry` is no longer read.
- Files: `src/templates/highlight.js`, `profiles/eai.css` (the w-hl block), `src/ui-defaults.json`, CATALOG.md.
- Lessons on highlight: eai-m2l3-selfstudy (I1) and eai-m2l5-selfstudy (D3) sync with `npm run kit:sync -- --to=0.2.12`.

## 0.2.11, 6 Dec 2026: the reveal game (revealGame) and the card media registry

Also in 0.2.11 (main session, from PENDING.md):
- `profiles/dm.css`: the workbook stop card is wider, `min(1060px, calc(100% - 120px))`, so "Workbook time · Part N of 4" fits on one line. Noy: a heading never leaves one word alone on its second line. dm-m2l2-lesson-kit can drop its own lesson.css line after the sync.
- `ui-defaults.json`: `ui.warmup.prompt` and `ui.warmup.guess`. A lesson without them crashed on the warmup screen (EAI M2 L5 pilot).

Noy's rule (6 Dec 2026): a screen with a lot of text the learner meets for the first time gets a reveal game, not more
reading and not a quiz. Play opens the next piece, each piece teaches with a different kind of media, the full summary
comes at the end, the practice is on the next screen. DM M2 L2 K1's own `bottleRange` (approved, live) is now a kit
type, **revealGame** (`src/templates/revealGame.js`, registered in `src/engine.js`; CATALOG.md: "a lot of new text
met for the first time > revealGame"):

- The shared part: the panel in the main zone with its task line and progress inside it, a key button per item (focus
  ring, Enter), the card (a dialog, Escape closes it) with the item's name, its media and its `parts`, the summary
  table after the last item, the footer's need line, `ctx.flags` for the opened ids (resume keeps them), completion,
  reduced motion, the canvas at the device's pixel ratio. Any number of items (2 to 12); where they stand comes from
  the content (`rail` or `slots`) or from the mechanic.
- The mechanic (`mechanic`): the canvas drawing and the open moment, one module each. `src/reveal/bottles.js` is the
  first: K1's bottles, pixel for pixel (the glass, labels, name tags, ball, aim, shards and flash, the glass sound, the
  scattered shards a broken bottle leaves on the plank). A new one (claw, balloons, capsules, scratch cards) is a
  module exporting `{ size, slots, keyBox, create }`, added to `MECHANICS`.
- `src/media.js`: the card media registry, its own module so any type can reuse it (`renderMedia`, `registerMedia`,
  `MEDIA_KINDS`): bars, searches, picture, map, feed, calendar, animation (a small replay arrow), narration (Listen,
  Pause, Resume, Listen again; stopped when the card closes). No kind pill on the card (Noy, 6 Dec 2026: it looked like
  a button); the kind is the card's `data-kind`.
- Look: `src/base.css`, the `w-rg-` block (the reveal game) and the `w-md-` block (the media); tokens `--wl-rg-*` and
  `--wl-md-*` in `src/tokens.css` (the hex values of K1's `--br-*` tokens), so a profile can recolour it for EAI.
- Strings: `ui.revealGame` (+ `ui.revealGame.bottles`: hint, back, miss, open), `ui.media`, `footer.locked.revealGame`,
  `footer.need.revealGame`, and `footer.needLeft` / `needLeft1` (until now only in the DM lesson's content) in
  `src/ui-defaults.json`. A screen's `labels` win over them.
- A fix on the way: with reduced motion the throw lasted 1 ms and a frame's time could fall before its start, so the
  ball's index went far below 0 and the throw stopped (the keyboard did nothing more). The time is clamped at 0. The
  live `bottleRange` has the same fault (its own check-overflow on K1 failed 4 states for it on 6 Dec 2026).
- `src/review/words.js`: a presenting type (45): one view per card (number, name, parts with their labels); the
  summary table repeats the cards' words and is not counted again. `tools/check.mjs`: 12d checks a reveal game's
  items, media kinds, narration and backdrop files, slots and summary columns; its items are never tracking refs;
  nine contrast pairs for the new tokens. `tools/state-helpers.mjs`: `reveal(p, k)` and `revealAll(p)`.
  `tools/walk-wrong.mjs`: opens every item and closes its card.

After `npm run kit:sync -- --to=0.2.11`: nothing to change in a lesson that does not use it. DM M2 L2 moves K1 with:
`template: "revealGame"`, `mechanic: "bottles"`, `dimensions` > `items`, `parts` for question / values (chips) /
insight (key), `range` > `backdrop` and `rail { y: 333, from: 248, to: 990 }`, `rangeUi` > `labels` (`throwAt` >
`open`) and `summary { title, cols }`, `locked` dropped and `ui.footer.locked/need.bottleRange` renamed `revealGame`;
`templates/bottleRange.js` and lesson.css's bottle-range block removed; its tests use `.w-rg-*`, `data-item`,
`revealBack` / `revealDone` and the kit's `reveal()` helper. Proved on a test copy of DM M2 L2 (K1 at 1280 x 720:
every state pixel-identical to the live lesson, reduced motion), not on the live lesson.

## 0.2.10, 3 Dec 2026: the podcast stage (podcastStage)

Noy, 6 Dec 2026, on the shots: no marks on the seek line (the point ticks are gone), and the time as in the films,
"0:35 / 2:09", not "0:35 of 2:09". The light podcast (`dm2.js` podcast) shows its time the same way now.

Noy approved a new main podcast form on 3 Dec 2026, "the podcast stage" (sketch: `Self- Study/Digital
Marketing/M2L2-podcast-illustrated/podcast-stage-proposal.png`; mock: `work/mock/stage.html` there). A new screen
type, **podcastStage** (`src/templates/podcastStage.js`, registered in `src/engine.js`; CATALOG.md says when to choose
it: "a slide of discussion points or observations > podcastStage"):

- Three phases read from the film's cue file (`media.cues`: `modes`, `points`, `items`, `speakers`): **big** (the
  film fills the stage area), **corner** (the film a 348 x 196 tile at the right with the speaker's name pill and the
  player under it; the stage panel with one tile per point, 4 + 3 for seven; the point being discussed grows into a
  big card over the blurred tiles and shrinks back when its span ends; card to card when there is no gap), **big**
  again for the close. Nothing about the film is typed in the content.
- Driven by the film's `currentTime` only: every animation frame while it plays, and on seek, rate change, pause
  and timeupdate. Right at every speed and after a seek either way; a jump sets the new state at once, only the
  film playing on animates. Motion: the film moves and scales in 0.6 s, a card in 0.45 s, ease-out (FLIP, Web
  Animations API); with `prefers-reduced-motion` a crossfade.
- The player: play, the track with a tick per point (no moving ahead of what was heard until the film was heard
  once), the speed chip (the kit's speeds, kept for the session, as the podcast), CC, and Transcript beside them (the
  cue file's lines, the one being said marked). Captions from the VTT under the stage, never over the card. A lit tile
  is a button that plays from its point; a tile not heard yet is `aria-disabled` and says so. The card is announced
  once per point, politely. The film never plays by itself; Next when it ends.
- Look: `src/base.css`, the `w-ps-` block (every profile); the ground `deep` (`.w-stage[data-ground="deep"]`, the
  template's default); tokens `--wl-ps-*` in `src/tokens.css` (the ground's three colours, the light teal of the
  names, the cream of the sentence, the panel, card and tile glass, the edges and glow); the film's own type, Space
  Grotesk 600 / 700 and Manrope 600, now in `assets/fonts` and `src/fonts.css` (SIL OFL 1.1). The "Watch:" heading
  keeps the film heading's place (y 121), and everything ends above main y 572, clear of Previous / Next.
- Strings: `ui.podcastStage` and `footer.locked.podcastStage` / `footer.need.podcastStage` in `src/ui-defaults.json`.
- `src/review/words.js`: a presenting type (45 words); the points are the film's own cards (the cue file), not counted.
- `tools/check.mjs`: 12c checks a podcast stage's files, its duration against the cue file, the modes, points and
  lines in order, the drawings; three contrast pairs for the new tokens. `tools/lib.mjs`: the tiles blurred behind
  the open card are a backdrop (no "text over text"). `tools/walk-lib.mjs` and `tools/state-helpers.mjs`: the film
  helpers (`fast`, `playUntil`) work on a screen with no stop panel; `tools/walk-wrong.mjs` plays a podcast stage to
  its end as it does a video.

After `npm run kit:sync -- --to=0.2.10`: nothing to change in a lesson that does not use it. A lesson that moves a
screen to `podcastStage` gives it `media { src, poster, captions, cues, duration }` and the film's cue file with its
drawings beside it; a lesson whose own `tests/check.mjs` wants every template's locked line in its content adds
`ui.footer.locked.podcastStage` and `ui.footer.need.podcastStage` there. Proved on a test copy of DM M2 L2 (S26),
not on the live lesson.

## 0.2.9, 3 Dec 2026: four screen types from EAI M2 L3

Noy approved finishing the template: one kit the self-study skill can build any lesson from. EAI M2 L3's own screen
types were sorted into three (the table is in that lesson's `planning/KIT-PORT.md`): already in the kit, general
(moved here), or truly the lesson's own (they stay). Four moved, renamed and with general fields; each CATALOG entry
says when to choose it:

- **highlight** (`src/templates/highlight.js`, from M2 L3's `markNotes`, I1): mark the source's own words with drawn
  highlighters to fill a card; a placement type, two Checks. The marker colours go by the marker's place (`data-tone`
  1 to 6), no longer by the lesson's field ids.
- **spotCard** (`spotcard.js`, from `flagCheck`, H1): click the one finished card whose tag is wrong; one try. The
  lesson's `tiers` field is `tags`.
- **voices** (`voices.js`, from `meeting`, G1): "a scene, not a form", the people of a photo say their lines and the
  learner sorts each into a role. `roles` takes any two (or more) role ids; it was fixed to `pain` and `funds`.
- **gauge** (`gauge.js`, from `gauge`, H4): dimensions scored 0 to 2 or "ask", a gauge and a time bar answer.

Their CSS moved as it was approved from the lesson's `lesson.css` into `profiles/eai.css` (class prefixes `w-hl-`,
`w-spot-`, `w-vc-`, `w-ga-`; layouts `highlight`, `spotcard`, `voices`, `gauge`). `src/ui-defaults.json` has their
locked and need lines and their Check reasons (`checkWhy.highlight`, `checkWhy.spotCard`). `src/engine.js` registers
them. A DM lesson that chooses one adds its look to `dm.css`.

After `npm run kit:sync -- --to=0.2.9`: nothing to change in a lesson that does not use them. EAI M2 L3 is moved
onto them (its four lesson files removed, content renamed: `markNotes` > `highlight`, `flagCheck` > `spotCard`,
`meeting` > `voices`, H1 `tiers` > `tags`); its screens look as before (shots compared before and after the move).

## 0.2.8, 2 Dec 2026: the podcast back to its player, with a Transcript button

Noy: the podcast made for DM M2 L2 S26 (the two-avatar film and the "points as said" panel, 0.2.5 to 0.2.7) is not
good; it does not stay in the kit or the skill, and a new one is coming. `dm2.js` podcast: the audio player with its
cover photo, as in 0.2.0; `media.video`, `points` and `pointsLayout` are gone (code kept in Self-Study
Standard/backups/podcast-dm-2026-12-02). Noy, the same day: the transcript is always there, opened from a button
beside the speed button, as in a video. One Transcript button after the speed chip (`aria-pressed`, `aria-controls`
the script); the script panel is closed at first and opens beside the player (`.d2-podcast[data-tr]`); closed, the
player is centred and larger (cover 240 px high). `dm.css`: the film and panel styles are gone; the pressed button is
filled.

Also (Noy, 2 Dec 2026): a DM film's heading sat too low, pushed down onto the picture by `dm.css`'s CX1 rule (20
Nov, `.w-video-head { justify-content: flex-end; padding-bottom: 16px }`) in every DM film. The rule is gone: the
heading sits high under the bar, as in the template (EAI M2 L3 F4), placed by `base.css`.

Also (Noy, 2 Dec 2026: "a fixed height for the films' heading and for the film's frame"): `base.css` gives the film
frame one size in every state, closed, transcript open or a stop: 699 x 393 at y 204 on the 1280 stage (it was 768 x
432 closed and shrank to 699 x 393 when a panel opened). It only slides left when a panel opens. The heading keeps one
type size in every state (the open / stop overrides, 26.88 px nowrap and 21 px, are gone); a "Watch:" topic longer
than the frame wraps inside the heading block, never moving the frame. Checked on DM M2 L2 V1 in all three states:
heading at y 121, frame at y 204, the player bar clear above Previous.

After `npm run kit:sync -- --to=0.2.8`: a podcast screen's hint or coach tip that says "the transcript is beside the
player" now says "Press Transcript to read along". EAI M2 L3 H3 stays as it is (Noy, 2 Dec 2026): do not sync it
without asking.

## 0.2.7, 1 Dec 2026: the podcast film's caption under its speaker

Noy, on DM M2 L2 S26 (the two-avatar dialogue): "an avatar and under it the sentence it says, beside it the other
avatar and under it what it says". `media.video.captions: "speaker"` puts each caption line under its speaker: the
cue item's `voice` A under the left half of the film, B under the right half (`dm2.js` podcast: the caption carries
`data-voice`; `dm.css`: 45% wide, at the bottom, centred on 25.5% or 74.5%). Made for a film whose two windows
leave a free band under them. Without the field the caption stays centred, as in 0.2.5.

After `npm run kit:sync -- --to=0.2.7`: nothing to change in a lesson. DM M2 L2 S26 uses it.

## 0.2.6, 1 Dec 2026: Back to the hub stays in view

Noy: no way back to the hub from a lesson's overview once the page had scrolled (the slim line "Back to the hub ·
Open as a learner" scrolled away under the sticky header). `src/review/review.css`: `.rv-topline` is sticky at the
top (z-index 11) and the header sticks under it (`.rv-topline ~ .rv-head { top: 36px }`). Review page only; the
lesson and the SCORM package are unchanged. The two pre-kit live lessons (EAI M1 L4 v3, DM M2 L2) got the same line
by hand the same day (commit 8c5ce10). After `npm run kit:sync -- --to=0.2.6`: nothing to change in a lesson.
## 0.2.5, 1 Dec 2026: pictures in the open cards, a podcast with a film, the report table's feedback

From Dor's review of DM M2 L2 ("excellent, the films are very high level; add more films and even a game"). He named
S15 ("text-only cards; vary with charts, drawings, voice") and S26 ("audio only; add visuals, maybe avatars talking").
Noy turned them into template rules on 1 Dec 2026: "every few cards something else, then text again"; a podcast is
never audio alone (two avatars talking, each observation on screen as it is said, with a small chart or picture). A
voice clip on a card that only reads its own line adds nothing (Noy: "what does the voice clip add? does it say
anything that is not written there?"): use a drawing there. Built in the DM copy by the DM session.

- **revealTable `rows[].media`** (optional; `src/templates/dm2.js`, `profiles/dm.css`): once a row opens, a small
  picture sits beside its words (150 x 68; a photo 150 x 72). `{ kind: "chart", points: [n...], label?,
  series?: [{ points, label?, tone?: "teal" | "navy", dashed? }], marker?: { at, label } }` is drawn in SVG from the
  data in the kit's colours (points scaled to the largest value; a marker label past the middle goes one word a
  line, so it never leaves the chart); `{ kind: "drawing" | "photo", src, position? }` is an image file. The words
  stay as they are; the picture is `aria-hidden`; it draws in once when the learner opens the row (the line draws,
  the labels fade in), not on a revisit and not with `prefers-reduced-motion`. A row without media is unchanged.
- **podcast: one component for every course** (`dm2.js`, `dm.css`; the main session asked for one look for DM S26
  and EAI M2 L3 H3, not two):
  - *Medium*: the audio player with its cover, as before, or `media.video { src, poster }`. With a film, the same
    player (play, seek with no moving ahead until heard once, time, speed chip, Next when it ends) plays a 16:9 film
    of the voices in place of the cover, with its caption line inside the picture (from the cue file) and a CC
    button. The film keeps the class `d2-audio`, so the lessons' walks and states find the podcast's media as before.
  - *Points as said*: `points: [{ id, text, visual?, note?, cues?, from?, to? }]` turns the script panel into a
    panel that follows the cues. A point is on while one of its cues plays: `cues` (indices into the cue file's
    items), or `from` / `to` (seconds), or else the cue item's `obs` (1-based, `points[obs - 1]`). Between lines the
    last point said stays on. `visual` takes revealTable's media shape (chart, drawing, photo).
  - *`pointsLayout`*, chosen by the content: `"now"` (DM S26): one card, the current point large with its visual,
    and the line being said when it is not the point itself (B's question). `"board"` (EAI M2 L3 H3, four
    governance corners): every point visible in a grid (2 x 2 for four, otherwise three a row); the current one lights
    up and shows its visual; `note` is a small note on its tile; under the board, the line being said now.
  - Both layouts have a Transcript button that turns the panel into the script and back. Before the first point,
    and with `prefers-reduced-motion`, every point stays readable (the board always; "now" shows the list of points,
    the current one marked, instead of the changing card). A podcast without `points` is unchanged.
- **dataTable, the feedback card in the side panel** (`dm.css`): in the 340px panel the verdict, the text and
  "Next round" shared one row, so the text ran one word a line and the card reached under Next (S30 round 1 wrong:
  bottom 696 against Next's top 657; also in the alignment shots). The button now has its own row under the text,
  which takes the card's width: the card ends at 545 (round 1 wrong) and every round fits.

### What each lesson must do after `npm run kit:sync -- --to=0.2.5`

- **Every lesson**: nothing; `npm run check`. A revealTable without media, a podcast without `points` or
  `media.video`, a dataTable: the same as 0.2.4 except the dataTable's feedback card, which is now under its text.
- **DM M2 L2**: S15 has media on six of its nine rows (three charts, two drawings, a photo). S26 has
  `pointsLayout: "now"`, its seven observations as `points` (each with its visual, lit by the cue file's `obs`) and
  `media.video`, a placeholder film (`assets/video/temp/s26-placeholder.mp4`, the recorded podcast as its sound,
  `temp: true`) until the VEED film of the two avatars arrives.
- **EAI M2 L3 H3** (next): `pointsLayout: "board"`, the four corners as `points` with their drawings, the
  NorthRiver fact as corner 2's `note`, lit by `h3.cues.json` obs 1 to 4; same audio, no `media.video`.

### Tests of 0.2.5

DM copy synced to 0.2.5: shots of S15 (closed, three open, all open), S26 (ready, speed, observation 1, observation
4 with B's question, ended) and S30 (every round, wrong and right). The results of `check`, `check:overflow` on S15,
S26, S30, the full set on the DM copy, and `check` on the A-kit copy are in the DM session's report.

## 0.2.4, 1 Dec 2026: a top caption in full screen

Dor, on EAI M2 L3 (J2's film, every caption placed at the top): "the captions' background in full screen does not
work". In full screen `.w-player-col:fullscreen .w-caption` sets `bottom: 2.4vh` and outranks
`.w-caption[data-place^="top"] { bottom: auto }`, so a top caption had a top AND a bottom and its glass box stretched
over the whole picture (626px tall at 1280x720). New rule in `src/base.css`:
`.w-player-col:fullscreen .w-caption[data-place^="top"] { top: 2.4vh; bottom: auto; }`; the box is the text's height
again (44px). A bottom caption is unchanged; the DM profile's own full-screen caption rule is outranked the same way.
Tested on the A-kit copy (V2), the full-screen rules applied by hand (the built-in browser does not go full screen):
626px before, 44px after.

After `npm run kit:sync -- --to=0.2.4`: nothing to change in a lesson. A lesson still at 0.2.2 reads 0.2.3 first.

## 0.2.3, 30 Nov 2026: Check at the bottom, the wrong ones go back

Noy's notes on EAI M2 L3 D2 (sortDeck), in her words: "the Check button, and the grey text that comes before it, should
be at the bottom, in the middle of the screen, under the categories. After the first try I want the right answers to
stay and the mistakes to go back to their place. Same for the Check button here." Applied to every two-Check type, so
they stay one family: `sortDeck`, `bpmn` label, `flags` (map and line), the decision `fields`. `mode: "instant"` is
unchanged.

- **Check at the bottom, centred** (`src/base.css` `.w-check-dock`, new): the Check button (its locked label, "Place
  every card to continue", is its own text) sits in the footer's row, centred between Previous and Next, on every
  two-Check screen. Before: beside "Show me how" in the head (sortDeck, bpmn, flags line), in the feedback band's row
  (flags map, fields). Under the piles there was no room (a sort's piles already reach the footer's 72px clearance),
  so it docks in the footer's row, the same place on every such screen, aligned with Next (44px, its top at Next's).
  It hides once the screen is done.
- **The first Check: right ones stay, wrong ones go back.** The right items stay where they are (teal, locked); the
  wrong ones leave by themselves, without showing where they belong: a sort's cards back on the deck ("1 of 2": the
  deck holds only those; the feedback card and the piles move back under it), a bpmn label back to the tray, a flag
  off its place (the place free again), a fields row emptied with no red mark (the right rows lock). No red item is
  left to move by hand, and Check locks until every item is placed again. The second Check is unchanged (every item
  to its right place, dashed when the lesson moved it, and why). Focus after the first Check: the deck's card, the
  first label in the tray, the first free flag place, the first emptied row.
- **A pile too tall while the deck holds cards again** (`sortdeck.js` fitColumns, `base.css` `data-tight`): after
  the first Check the piles go back under the deck with their right cards and tags, so a full pile could reach the
  footer (EAI S04: the Steps pile to 679px, over Check). Once dense is not enough, the pile's cards drop their tags
  (`data-tight`); they come back when the deck is empty and the piles move up.
- **`tools/check-overflow.mjs`**: the dock is a full-width row by design; the overlap and "on nav row" checks measure
  its button (centred between Previous and Next), so a block over the button or the button on Previous / Next still
  fails.
- **New ui defaults** (`src/ui-defaults.json`, the lesson's words win): `feedback.wrongBack` "The wrong ones went
  back. Place them again, then Check." (sortDeck, bpmn, flags), `feedback.wrongCleared` "The wrong ones were cleared.
  Choose again, then Check." (fields). `feedback.changeRed` and `checkWhy.red` are no longer read by these types (kept
  for lessons' own templates).

### What each lesson must do after `npm run kit:sync -- --to=0.2.3`

- **Every lesson**: `npm run check`, `npm run walk`, `npm run check:overflow`, and the shots of its two-Check screens.
  A walk or a state script that expects a red item after the first Check (the band's `changeRed` line, focus on a
  red card, a click that takes a red item back before placing it again) must expect the item back on the deck, in
  the tray or its place free, and the `wrongBack` line. A-kit's `tests/walk.mjs` and `tests/states.mjs` are updated
  (S03, S12 in the walk; S03, S04, S05b, S09, S12, S13, S16, S18A in the states).
- **B-kit, DM M2 L2**: S07 (sort, two piles) and S32B (fields) change; nothing in the content.

### Tests of 0.2.3

On the A-kit copy (EAI M1 L4, synced to 0.2.3, its walk and states updated): `check`, `walk`, `test:fit` passed;
`check:overflow` 0 problems on the two-Check screens (S03, S04, S05b, S09, S12, S13, S16, S18A, 180 states, three
sizes; the full run's only other lines are S19B's long-note states, as before). In the browser: each type through
both Checks with wrong items on purpose (the right ones stay, the wrong ones back, Check locked until all are placed,
the second Check reveals; the dock aligned with Next).

- **A lesson's own two-Check templates** (EAI M2 L3: F5 fishbone, H1 stamps, J1 aiFlags already send the wrong ones
  back): move their Check to the dock too (`h('div', { class: 'w-check-dock' }, check)` as a child of the main, not
  `zones.setTool`), so every two-Check screen of the lesson has it in the same place.

## 0.2.2, 30 Nov 2026: keyboard after the first Check, the empty deck, the eyebrow's room

Three kit findings of the alignment pass (Self-Study Standard/alignment/ALIGN-REPORT-A.md, kit findings 1 and 2;
ALIGN-REPORT-B.md, S30 and the S07 false positive).

- **Keyboard after the first Check (WCAG 2.1.1), every two-Check type.**
  - `bpmn` label (`src/templates/bpmn.js`, EAI S05b): the bug. Once every label was down the tray was empty and the
    diagram's places were plain divs, so after a wrong first Check a keyboard learner could not reach a red label:
    Check and Next stayed locked. Now a placed label that can still move (placed, or red) is a button on the diagram
    (`tabindex`, `role="button"`, its name "<place>: <label>", "Not quite." added when red, described by the new
    `ui.drag.placedHelp`); Enter or Space takes it back to the tray, where 1 to n and Enter place it, as before the
    Check (the live line says `ui.drag.takenBack`). After the first Check focus is on the first red label; the
    feedback strip (aria-live) says "Not quite. Try again." and the lesson's red line. The diagram is a named group
    in this variant (an image hides its children from screen readers).
  - `flags` (`src/templates/flags.js`): the places were buttons already, but focus was lost on the locked Check after
    the first Check. Now focus goes to the red flag's place; a place's name says which flag sits on it and "Not
    quite." when red; taking a flag back keeps focus on that place and says `ui.drag.takenBack`; with every flag
    down and a red one left, focus goes to it.
  - `sortDeck` (`src/templates/sortdeck.js`): focus was on the first red card already; after moving one, focus now
    goes to the next red card (before: the card just moved), then Check.
  - decision `fields` (`src/templates/decision.js`): focus was on the first red row's select already; a red row's
    select now has `aria-invalid="true"` until it changes.
  - New ui defaults (`src/ui-defaults.json`, the lesson's words win): `drag.placedHelp` "Press Enter to take it
    back, then place it again.", `drag.takenBack` "Taken back: {item}. Choose a place for it.".
- **The sort's empty deck is hidden** (`src/base.css`, `.w-sdeck:has(> .w-deck-stack[data-done="true"])`:
  `visibility: hidden`). Once every card is down the feedback card and the piles move up into the deck's place (by
  design, 0.2.0); the empty deck box was still measured, so `check:overflow` reported "overlap: w-sdeck / w-float"
  and "w-sdeck / w-drops" on every checked and done state of a sort. The deck's help line and live region moved out
  of it (beside it in the main), so they still work for a placed card that moves. `tools/check-overflow.mjs` skips
  hidden blocks as before (comment added); a deck that still holds cards, and every other block, is measured as
  before.
- **The eyebrow's room** (`profiles/dm.css`). 0.2.0's pill is 5.5px taller than 0.1.0's box (34.8 against 29.3), so
  every heading under an eyebrow had moved 5.5px down onto what follows (DM M2 L2 S30: the heading touched the
  table). `.d-head > .d-eyebrow { margin-top: -5.5px }`: over a heading at the top of a screen the pill grows up
  into the free space, and the heading and the content keep their 0.1.0 places on every DM screen with an eyebrow
  (O3, S05, S06, S11, S14, S15, S17, S26, S28, S30, S32, S35 in DM M2 L2: heading 67.4 to 109.2, as in 0.1.0). The
  report table (`dm2-data`) also starts at 120px instead of 114 (5px under the heading in 0.1.0, 11px now). The pill
  in a panel's flow (the poll, the home practice) is unchanged: nothing can sit on it there. The EAI profile has no
  eyebrow pill over a heading that 0.2.0 changed.
- CATALOG: the keyboard after the first Check (sortDeck, bpmn, flags), the empty deck.

### What each lesson must do after `npm run kit:sync -- --to=0.2.2`

- **Every lesson**: `npm run check`, `npm run walk`, `npm run check:overflow`. Nothing in the content must change.
  A walk that expects focus on the card just moved after a red sort card moves (instead of the next red card) or
  on Check after the first Check of a flags screen needs its expectation updated; A's and B's walks do not.
- **A-kit, EAI M1 L4**: `tests/walk.mjs` can now drive S05b through both Checks by keyboard (its note says the
  red label could be moved with the mouse only: put one label on a wrong place on purpose, as on S03). The 54
  "w-sdeck / w-float" overlaps of S03, S04, S09, S16 are gone.
- **B-kit, DM M2 L2**: **remove the lesson option `table-low`**: delete `"styles": ["table-low"]` on S30 and its
  rule and its note in `lesson.css` (the kit now places the table: with the option left in, the table sits at 124px,
  4px lower than needed, still clear of the band). The 12 S07 overlaps are gone.
- **C, EAI M2 L3**: nothing beyond the tests (profile eai: the eyebrow change does not apply; D2's sort gets the
  hidden empty deck and the keyboard focus).

### Tests of 0.2.2

On scratch copies of the A-kit and B-kit lessons (outside wawiwa-activities, synced to 0.2.2; B's copy without
`table-low`):
- Keyboard only (a test script of Tab, Shift+Tab, digits, Enter and arrow keys, no clicks), one or two items wrong
  on purpose, through both Checks: EAI S05b (bpmn label), S03 (sort), S12 (flags map), S13 (flags line), S18A
  (fields); DM S07 (sort), S32B (fields). All passed: after the first Check focus on the first red item (its name
  ends "Not quite."), the feedback strip's live text "Not quite. Try again." + the red line, Check and Next locked;
  every red item moved by keys; Check open; the second Check unlocks Next; no console errors. S05b: Enter on the red
  label took it back to the tray with focus on it, and placing it right sent the other red label back to the tray
  with focus on it, then Check.
- `walk` (the lessons' own): passed on both copies (A: O1 to END, S03 and S12 through both Checks; B: S07 through
  both Checks).
- `check:overflow`: B copy 504 states, **0 problem states** (was 32, then 12 on S07). A copy 582 states, **9**: S19B's
  three "every note full" states at 3 sizes ("text off stage", the copy cards' ellipsis by design, as in
  ALIGN-REPORT-A); the 54 sort-deck overlaps are gone. Real overlaps are still caught: the piles moved up onto a
  deck that still holds cards (a test rule on the B copy) gave "w-sdeck / w-drops" and "w-float / w-drops" on all 15
  S07 states at 3 sizes.
- Eyebrow: every DM M2 L2 screen with an eyebrow over a heading measured at 1280 x 720: the heading at 67.4 to 109.2
  (0.1.0: 67.3 to 109; 0.2.1: 72.8 to 114.6); S30's table 10.8px under the heading (0.2.1: -0.6). Shots of S30's
  seven states without `table-low`: the heading clear of the table.
- `check`: passed on both. `test:fit` (B copy): 2 failures, S33 "long-term goals" at two sizes (the known poll
  failure, unchanged).

## 0.2.1, 29 Nov 2026: a narrower opener card

- `src/base.css`: the numbered or icon opener card (`data-kind="numbered"`, the B opener) is 700px wide instead of 900px, and its h1 is 54px instead of 68px (two lines). The square, label and lead are unchanged. The right ~45% of the photo now stays clear for the photo's subject. Noy approved it on 29 Nov 2026, after M2 L3's openers hid their subject in 3 of 10 photos.
- CATALOG, opener: the photo's subject must sit on the side away from the card (`photo.place`). Check the original photo.
- Every lesson: `npm run kit:sync -- --to=0.2.1`, then look at every opener (shots). A long opener title may now take three lines: shorten it.

## 0.2.0, 29 Nov 2026: alignment to DECISIONS.md

The kit side of the alignment (Self-Study Standard/alignment/CHANGES-PLAN.md section 1, K1 to K13, with Noy's
decisions of 29 Nov 2026, including her change of the tries rule the same day). A lesson moves on purpose:
`npm run kit:sync -- --to=0.2.0`, then every test. Lessons on 0.1.0 content still render; the differences each lesson
will see are listed per lesson below.

### What changed in the kit

- **K1 Chapter opener, B's look for every profile.** DM's opener (the dark card with a big number, `screen.number`, or
  an icon square, `screen.squareIcon`; the label above the title; the icons in a quiet row) and the photo-aware
  placement (`photo.place`: the card on the calm side, the veil dark on that side only, the photo sharper) moved from
  `profiles/dm.css` into `src/base.css`. B's look is the default in CATALOG. Titled stops (`points[].title`) and the
  statement opener still work. The EAI option `opener-left` still works and is **deprecated**.
- **K2 Film heading.** `video.js`: a heading in the form "Watch: <question>" gets "Watch:" in bold and the question
  regular, 26 px / 500, on one line (from EAI M2 L3's templates/film.js and lesson.css). Only when the heading has
  that form: a film with no question keeps its plain heading ("Watch the video"); a question is never required, and
  films without stops are normal. `guidingQuestion` / `guidingLabel` still work; CATALOG now says the question
  goes in the h1.
- **K3 Film ground.** A video screen without `ground` now stands on the chapter photo, blurred under the dark veil
  (`ground: darkblur` by default). `photo: false` still removes the photo.
- **K4 Eyebrow.** DM's `.d-eyebrow` (an 8 px tinted box) is now A's pill (rounded, `--wl-keypill-bg`, teal ink; on
  the dark blur aqua text on a light veil).
- **K5 Never uppercase.** `text-transform: uppercase` and the letter-spacing went from every small label in
  `base.css` (K4 captions, the proof card's eyebrow, K1's figure labels and source cards) and `dm.css` (box labels,
  "TRANSCRIPT", the case-file kicker, the reveal table's heads, chat names, the funnel's stage names); 14 px labels
  went to 15 px.
- **K6 Result screen = Option 1, with or without a final check.** `result.js`: passed = the lesson's score at or
  over the pass mark (or passed for good already). The missed list is ONE ROW PER CHAPTER with missed scored
  questions ("Chapter 3 · HR demo" over "2 missed", with "Review Chapter 3", which opens the chapter's first screen
  with "Back to the check"). No per-question stems: `screen.missed` is no longer read for the rows. No retake
  button and no retake icon (the chip has a check when passed, nothing otherwise). The chip words come from the
  content (`passed.chip`, `notPassed.chip`). `screen.from` is optional. `passNote`, `instruction`, `ringAlt` and the
  verdict lines get `{pass}` (with `{x}`, `{n}`, `{p}`). The end screen reads passed the same way.
- **K7 Podcast cover.** `dm2.js` podcast: `screen.cover { src, position, alt }` shows the talk's photo over the
  player (from EAI M2 L3's templates/pod.js); CSS `.d2-pod-cover` in `base.css`. No cover: the player as before.
- **K8 Feedback under the answers.** quiz, client, caseFile and dataTable: the feedback card is inside the panel,
  right under the answers, in the flow (no more floating at the bottom); quiz and client's "Next round" / "Next
  question" is the card's action. The podcast's line sits under the player and the home practice's under its
  button. `feedbackBottom` (sortDeck) is gone: the option is read as nothing, and `check` warns. Not moved: the
  poll (in its panel the duel's lines pushed the panel under the bar) and the neutral screens that show no visible
  line (their band holds the hint for screen readers only).
- **K9 Radio discs.** dm2's options (quiz, client, caseFile) and the final check's choice items show a radio disc
  (empty, a navy dot when chosen, the check or the cross once answered), no A / B / C letters. Letters stay ONLY in
  decision `fields`, where they tie the cards to the selects.
- **K10 Chapters menu scrolls** (`.w-chapters`: Help and Start over stay in view with 11 chapters).
- **K11 Tries (Noy, 29 Nov 2026, replacing the brief's tries rule).**
  - Choice questions (decision single, multi, pair, rounds, fill, metric, cases; quiz, client, caseFile, dataTable;
    the explorer's question; film stops; check items): ONE try, unchanged. A wrong answer shows the right answer and why.
  - Placement types (sortDeck, bpmn `label`, flags `map` and `line`, decision `fields`): TWO CHECKS, scored or not,
    and nothing judged while placing. The learner places everything (a placed card can be picked up and moved
    again); Check stays locked until all is placed ("Place every card to continue"). The first Check marks the wrong
    placements red, without showing where they belong ("Not quite. Try again." + "Move the red ones, then Check
    again."), the right ones stay; Check locks until every red one was moved ("Move the red ones first"; the lesson's
  own `ui.checkWhy.red` wins: A and B say "Change the red ones first"). The second Check moves everything to
    its right place (dashed when the lesson moved it) with the why line. All right at the first Check: done.
  - Scoring: only the FINAL answer counts. The one matching (or choice) interaction is sent once, with the
    placements at the deciding Check; no retry is sent.
  - `"mode": "instant"` on sortDeck, bpmn label or flags keeps 0.1.0's per-drop judging (each drop judged at once,
    two drops per item, tracking the first drops plus a retry); `check` warns. `screen.attempts` is no longer read.
  - `decision cases` stays a choice per case (one try per case): it picks a mistake for a case, it places nothing.
- **Demo hand.** The ghost hand plays by itself only on the FIRST screen of each interaction type in lesson order
  (the slice). Every later screen of that type shows "Show me how" from the start and plays it on demand.
  `screen.ghost.auto` (true or false) overrides. The sort's hand still drags the card toward the piles and stops above
  them (it places nothing).
- **K12 Lints** (`tools/check.mjs`, WARNINGS only): a heading ending in "."; "Not passed yet"; "retake" in learner
  text; `lockedNext`; a locked label other than "Choose one first"; `text-transform: uppercase` in a stylesheet the
  lesson loads (not the review tools); `feedbackBottom`; plus `mode: "instant"`, `attempts`, `tries`, a result's
  `missed`, `ui.feedback.oneMoreTry`.
- **New ui defaults** (`src/ui-defaults.json`, merged UNDER the lesson's ui at load: the lesson's words win; packaged by
  `npm run package`): `feedback.tryAgain` "Not quite. Try again.", `feedback.changeRed` "Move the red ones, then
  Check again.", `checkWhy.one` and `dm.chooseFirst` "Choose one first", `checkWhy.place` "Place every card to
  continue", `checkWhy.red` "Move the red ones first", `result.chapterRow` "Chapter {c} · {title}", `result.missed`
  "{n} missed", `result.review` "Review Chapter {n}", `result.passed` / `result.notPassed` "Passed" / "Not passed".
- Also: a wrong line without its own verdict now says `ui.feedback.wrongPrefix` ("Not quite."); `oneMoreTry` is read
  only by mode "instant". The engine gives templates `ctx.scoredDetail()` (each scored question with its screen,
  chapter and first answer).

### What each lesson sees on sync, and what it must do

**A-kit, EAI M1 L4** (`enterprise-ai-implementation/eai-m1l4-selfstudy-kit`, profile eai)
- Look: the sorts S03, S04, S09, S16, the labels S05b, the flags S12 and S13 and the rows S18A change behaviour:
  place all, then Check, two checks, nothing judged per drop; each sends only its final answer. A Check button sits
  beside "Show me how" (S12's under the map, beside its feedback card). The hand plays by itself only on the first screen of its type (O2, S02 input, S03 drag,
  S05b label, S07 open, S12 flag, S19B copy); S04, S09, S16 and S13 show "Show me how" instead. S21's items have radio discs
  (no letters); S18A keeps its letters. S21R: one row per chapter, no retake icon. Uppercase labels (K1's figure
  labels and source cards, K4's captions, S15's proof label) are sentence case. Films V1, V2: the ground is
  unchanged (A sets `ground`); the heading changes only when the content is "Watch: ...".
- New or changed fields: `squareIcon` + `photo.place` on openers (B look); "Watch: <question>" in a film's h1;
  `ghost.auto`; `mode: "instant"` (not needed).
- Must do: pass mark 70 (A1); the A2 to A13 content steps of CHANGES-PLAN section 2; delete every `attempts`
  (no longer read); drop `lockedNext`; remove `opener-left` when W4 and W6 move to B's look; delete S21R `missed`
  (not read); update `tests/walk.mjs` and `tests/states.mjs` for the two-check flow on the eight placement screens
  (the walk's per-drop steps and its expected verdicts change) and for S21's radio discs; then every test.

**B-kit, DM M2 L2** (`digital-marketing/dm-m2l2-lesson-kit`, profile dm)
- Look: S07 (sort) and S32B (rows) change behaviour: two checks, final answer only; S07's feedback card moves from
  the bottom (between Previous and Next) to under the deck, and the piles move up once the deck is empty. The
  eyebrows are A's pill. Uppercase labels go (Transcript, case-file kicker, chat names, funnel stage names). Radio
  discs on S15B, S17C, S20, S22, S24 and CHK. The feedback of S15B, S17C, S20, S22, S24 and S30 sits inside the
  panel under the answers ("Next round" / "Next question" in the card). The podcast's notice sits under the player,
  S36's under its button. CHKR: one row per chapter, no retake icon. The hand plays by itself only on the first
  screen of each type (O3 rows, S05 tiles, S06 cards, K1 explore, S07 drag, S11 goals, S17 builder, S32 elements,
  CALL call); S15 (rows, after O3) gets no demo, as its template shows no "Show me how" button. Films: the ground
  changes only on a film whose `ground` is removed (B4).
- New or changed fields: `cover { src, position, alt }` on S26 (K7, B5); "Watch: <question>" in the film h1s (B4);
  `feedbackBottom` no longer read.
- Must do: pass mark 70 (B1) and the B2 to B11 content steps; delete `feedbackBottom` on S07 and `attempts` on
  S11B and S32B; set `ui.dm.chooseFirst` to "Choose one first" (B7) or delete it (the default says it); delete
  CHKR `missed`; update `tests/walk.mjs` and `tests/states.mjs` for S07 and S32B (two checks), for the band
  action buttons of S15B, S17C and S30, and for the radio discs; run `check:overflow` on S07, S15B, S17C, S20,
  S22, S24, S30 (the card in the panel); then every test.

**C, EAI M2 L3** (`enterprise-ai-implementation/eai-m2l3-selfstudy`, profile eai)
- In the same sync: **drop `templates/pod.js` and `templates/film.js` from kit.json `templates`** (the kit now does
  both: with pod.js left in, the podcast shows two covers). C's `.m-pod-cover` and its film heading rules in
  lesson.css can go too (the kit's `.d2-pod-cover` and `.w-video-head .w-instruction[data-lead]` match them).
- Look: **D2 becomes two checks** (it is a sort: place all, Check, the wrong ones red, Check again, then the right
  places); its first drop is no longer judged, and only its final answer is sent. The chapters menu scrolls (11
  chapters, Help and Start over reachable). The hand plays by itself only on the first screen of each type.
- New: `result.js` can be used with no final check (no `from`): the lesson's score, one row per chapter with
  misses, "Not passed" from the content.
- Must do: kit.json `"kit": "0.2.0"` (the sync's `--to` writes it); remove the two templates above; update its
  tests for D2's two checks; C still has "Not passed yet", "Choose first", float feedback on H1 and H4 and uppercase
  labels in its own code: check now warns on them.

### Tests of 0.2.0

There is no fixture lesson in the kit. The release was tested on two scratch copies of the A-kit and B-kit lessons
(outside wawiwa-activities, synced to 0.2.0, pass mark set to 70 and a few fields changed to exercise the new
features). Results:
- `check`: passed on both (with the new alignment warnings).
- `test:fit` (both sizes): DM copy 1438 checks, 4 failures, S33 "long-term goals" (the known 0.1.0 failure, the poll
  is unchanged) at two sizes and, before a fix, S22's answer view; after the fix S20, S22, S24 pass. EAI copy: every
  state passes up to S21R, then the lesson's own `tests/states.mjs` stops: it clicks a per-item review link
  (`[data-screen="S14"]`) that 0.2.0 replaced by one row per chapter.
- `walk` (EAI copy): passes O1 to K1, then stops at S03, the first placement screen: the lesson's walk drives the
  0.1.0 per-drop flow. `test:review` (EAI copy): passed, the package check included.
- Screenshots of every changed template: `Self-Study Standard/alignment/kit-020-shots/` (35 states).
The lessons' own `tests/walk.mjs` and `tests/states.mjs` describe the 0.1.0 flows of the placement screens and the
result's per-item links: each lesson updates them when it syncs.

## 0.1.0, 29 Nov 2026: pass mark 70

- The standard pass mark is now 70, passed or not passed (Noy, 29 Nov 2026). `tools/check.mjs` fails a lesson whose
  `completion.passMark` is not 70. Lessons synced before this date (DM M2 L2 kit copy, EAI M1 L4 kit copy) still hold
  80 and move to 70 in the alignment step; their next `kit:sync` makes `check` ask for it.

## 0.1.0, 26 Nov 2026: sound effects and the sound button

- New `src/sfx.js`, `ctx.sound(audio) -> { play, stop }`: a template's sound effect sounds only on its own screen
  (stopped when the screen goes), starts on the learner's first click or key when the browser refused it on arrival
  (Chrome's autoplay rule; before, the CALL ring was then lost for good), and never plays in a review thumbnail.
- New: the sound button in the top bar (zones.js `.w-bar-sound`, after the coach launcher): a 44 px speaker toggle,
  `aria-pressed` (pressed = muted), its name `ui.sound.mute`, the tooltip `ui.sound.unmute` while muted. Shown only
  on a screen with a sound effect. The choice is the lesson state's `m` (suspend_data and localStorage): it holds for
  the session, after a relaunch and through Start over. Films and the podcast keep their own volume.
- The CALL template (dm2.js) uses it for its ring.

## 0.1.0 (23 Nov 2026)

First version, KIT-PLAN.md step 1. Built from DM M2 L2 (`digital-marketing/dm-m2l2-lesson`, the newer lesson), with what only EAI M1 L4 v3 had.

- Engine, shell, state, tracking, coach, ghost hand, review mode and every template of both pilots, in one place. The lesson-specific values (content file, storage key, id prefix, coach page, port, SCORM ids) moved to the lesson's `kit.json` (`src/config.js`, `tools/kit.mjs`).
- `src/base.css` = EAI v3 `frame.css` (full screen, the new Play button) + `fx8.css` + `v2.css`, with no screen-id rule: the title screen's rule keys to its template; `case-heading` (EAI QH1, DM S11B) is an option.
- `profiles/dm.css` (DM M2 L2's `dm.css` and its three accent tokens; S35's rule is the option `compact`) and `profiles/eai.css` (EAI v3's screen-id rules as options: rise-line, rise-rows, opener-left, tree-glow, soft-panel, stack, stack-bridge, stack-pair).
- New: `screen.styles` (options by name), `stage[data-template]`.
- New: the score from the scored questions along the lesson, pass mark 80, one attempt, no retake (`completion.retake` brings it back); `completion.scoredScreens` optional; the end screen passes in a lesson without a final check.
- New (Noy, 23 Nov 2026: "Show failed"): a finish under the pass mark reports `lesson_status` failed with its score; passed stays sticky; before the finish it is incomplete; `cmi.core.exit` stays suspend. (`completion.retake` true keeps the old incomplete.) `completion.statusWhenNotPassed` is no longer read.
- New: film and audio speeds 0.5, 0.75, Normal, 1.25, 1.5, 2 (`src/speeds.js`, the video player and the podcast).
- New: review.html's slim top line (Back to the hub, Open as a learner).
- New: `kit:sync` (copy, shell pages, stamp, `kit.lock.json`); `check` fails on an edited kit file, an extra file in `src/` or `tools/`, a screen id in any stylesheet or kit module, a style option no stylesheet defines, a lesson with no scored question.
- Generic: the EAI lesson record (S22's download) and the case card read their screen ids and store key from the content (`screen.record`, `screen.caseKey`); the S19 state migration is `lesson.renamedScreens`.
- EAI M1 L4 on the kit (step 3, 23 Nov 2026): `profiles/eai.css` gets A5 for the whole profile (the body 32 px under the heading block; the context line over a heading as a tag); the result screen's pass-mark line (`.d-pass-note`, A6) moves to the base; kit.json `siblings` (files of a neighbour folder, served locally), `photoManifest`, `coach.groundingPack`; the EAI tests made lesson-agnostic (`test-coach`, `test-coach-live`, `test-lms-origin`, `walk-wrong`; `test-adapt` runs the lesson's `tests/adapt.mjs`); `check`: a screenshot (an image with a `source`) needs no "no text" rule, a locked coach screen needs no opening line, the score counts version a of a check item.
- Kit fixes found on EAI: `walk-wrong` picks as many answers as a multi-select asks for; `package` warns when content files from a sibling folder cannot go into the zip; the EAI profile's coral text token `--wl-coral-text` (contrast).
- Tools split: `walk-lib.mjs` (helpers) + the lesson's `tests/walk.mjs`; `state-helpers.mjs` + the lesson's `tests/states.mjs`; the lesson's own check rules in `tests/check.mjs`.
