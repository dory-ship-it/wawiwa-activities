# EAI M4 L5 self-study: handoff

**State (27 Dec 2026):** the whole lesson is built, 39 screens, both films in. Plan approved 24 Dec. Noy's note at stop 2: the interactions must be clearer, more structured, very intuitive; every screen was rebuilt to one way of working (below). 

**How every interaction works (`guide()` in `templates/m4l5.js`):** the line under the heading says the one thing to do now; one thing glows; one strip at the foot says what happened and holds the one button that goes on. Keep this in any fix.

**The build:** words in `planning/build-content.mjs` (writes `content/m4l5.json`), 27 screen types in `templates/m4l5.js`, look in `lesson.css`. Then `npm run stamp`. Preview entry `eai-m4l5`, port 8168.
**Tests:** `npm run walk`, `npm run test:scorm`, `node tests/hands.mjs mouse | keys | touch` (finishes every screen by the glow alone), `tools/test-review.mjs`, `tools/check.mjs`, `tools/check-rules.mjs`, `tools/check-overflow.mjs`, `tools/test-fit.mjs` (the last three run long).
**Films:** when `assets/video/m4l5-invoice.mp4` and `m4l5-sentence.mp4` arrive (with `-poster.jpg` and `.en.vtt`), write `planning/films.json` as `{"invoice":seconds,"sentence":seconds}`, rebuild, stamp; their screens F1V and F2V join by themselves. Add `taughtBy: 'F1V'` to A5. Then walk again.

**Files:** `plan-he.html` (what Noy sees), `tools/frames.mjs` (screens and states), `tools/plan-data.mjs` (table, films, additions), `_neighbours-notes.md` (source facts, L3 / L4 / L6 / L7 seams), `TRIAL-LOG.md`.
Rebuild: in `tools/`, `node keys.mjs`, `node build-plan.mjs`, `node shoot.mjs`, `node click.mjs`.

**Decisions made without the head of field**
- Slide 7 says six layers, its notes say five stacked with users crossing all: taught as five plus one crossing.
- Critical rules are checked on the server as well as in the browser.
- Keys get one line; L6 owns them. User management is only named in the film; L7 owns it.
- Generic tools, no product names.
- Score: 11 points (A5 3, B2 1, C4 1, D1 3, E2 2, E3 1), pass 70.

**For the head of field:** the deck promises an L5 participant handout and QA card; neither was found. L7 slide 43 expects test scenarios from L5, and the deck gives none (E4 covers this lightly).

**Photos** (FLUX.1 Krea-dev, 1280x720, films 1344x768, 24 steps, guidance 4.5), seeds: ch1 4531, ch2 4512, ch3 4513, ch4 4514, ch5 4515, ch6 4536, film1 4521, film2 4522. Garbled lettering in ch3, ch4 and ch5 was cleaned 27 Dec.

**Hub:** entry set to ongoing in commit 59e8808d, not pushed.

## 27 Dec 2026, after stop 3
- Noy: a little design is missing, yellow does not belong. Done: course colours everywhere, icons, photos inside A1, A2, B1, C2, E4, F3, F5, larger text in tables and drag screens, F2 draws the learner's system, F5 is three photo cards.
- Photos (copied, from the course): pic-click, pic-check, pic-evening, pic-tick, pic-hide from M1 L4 v2 (ch1-s02-tech-form, ch6-s20-tech-check, ch6-w5-evening-desk, ch6-s20-tick, ch6-s18-redact); pic-phone, pic-cards, pic-server, pic-torch from M2 L3 (d1-document-ai, ch2-cards, ch8-plug-in, ch6-boiler-root).
- The student agent walked the whole lesson: no blockers, 11 important points, all handled (C4 two rows of one problem, C2 the file does not pass the form, B6 "Only one thing" skips the connection, tries are stated, B2 dates equal A1, D1 asks about Import and export, F2/F3/F4/F1 texts).
- Not done then: the two films (now in, see the end); the L5 participant handout and QA card (waiting for Noy's Drive link).

- Noy, 27 Dec (evening): the usual hand and the connecting lines were missing. Now the kit's own hand (src/ghost.js) shows every first move, drag screens (A1, B1, B3, C2) show the whole way and have Show me how; B3 is drawn as lines between two named tables. The turquoise glow stays (Noy likes it here). No personal path: reason in the content. Chapter 5 is now called The dashboard (it asks nine questions).

## Drive search for the handout / QA card, 27 Dec 2026 (view only, Noy's link)
- Looked in: the course folder, Modules 3 to 7, Demo, Screenshot library, Module 4 > Wawiwa and JA, Drive search in English and Hebrew. No L5 handout, card or trainer guide. The two are one item: the English notes (slides 1, 27) promise one participant card with the testing material.
- The testing material exists only in the Hebrew source deck, slides 24 to 37 (summary in _neighbours-notes.md, section 3).
- The Spanish full edition of L5 (23 Dec 2026) no longer mentions a card: its slide 27 note says testing is its own discipline, do not extend. Its notes still name a trainer guide that was not found.
- The second "lesson 5" pptx (27 Aug) is the UI/UX lesson (our L4), not a source for this lesson.
- Decision: the lesson stays as it is and never mentions a card. For the head of field: will the English card be written, or does the mention leave the deck?

## Films in, 27 Dec 2026
- F1V (1:36) before A5 and F2V (1:44) at the start of chapter 6; times in `planning/films.json`. Plain dark ground behind them (kit default). A5 report 2 now asks about a photo, because film 1 shows the missing invoice.
- Three captions split at the voice so none breaks to one word on a second line; captions go to the top while film 1 names Hosting.
- Participant card (head of field plans none): not critical, this lesson never mentions it. The English deck notes (slides 1, 27) still promise it.
- Noy approved the lesson with its films, 27 Dec 2026. Left: Push, then a look at the live page.
- Live coach: approved, built and connected 27 Dec 2026 (`COACH-PACK.md`, `COACH-GO-LIVE.md`); kit moved to 0.3.35 (tools only). LESSON-CARD.md written.
- Left: Push; then open the live lesson, play both films, hold one real conversation with the coach and fill the last two rows of `COACH-GO-LIVE.md`. Done in the hub only on Noy's yes. Blossom goes up with the module.
