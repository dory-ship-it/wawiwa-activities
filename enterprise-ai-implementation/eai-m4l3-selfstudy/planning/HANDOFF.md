# EAI M4 L3 handoff (22 Dec 2026, end of session 1)

Implementor M4 L3 "From Need to Specification". Folder `wawiwa-activities\enterprise-ai-implementation\eai-m4l3-selfstudy\`,
kit 0.3.24, profile eai, port 8164 (no launch.json entry yet). Hub entry `m4l3`: status `ongoing` committed alone
(df004a0, Noy can Push); `path` and `content` added locally, NOT committed. Nothing else of the lesson is committed.
All content is generated: edit `planning/build-content.mjs`, then `node planning/build-content.mjs`, `npm run stamp`,
`npm run check`. Templates and CSS are patched with Edit/Write or a Node script file (the stamp rewrites `?v=` in them,
so re-read before Edit). Never PowerShell `node -e` with backticks or `${}`: it mangles them.

## Update, same day, later (Noy chose to go on in this session)
**The whole lesson is now built: 40 screens, the opening and six chapters**, on kit 0.3.24. `npm run check` passes;
`check:overflow` on all 57 states has no problem state (warnings only: empty bands on the two tile screens A2 and B1,
and on D6, F1). Content comes from two files: `planning/build-content.mjs` (the frame, the app, the page, the seven
first samples) and `planning/content-rest.mjs` (every other screen, the chapter order and photos). Shots of every
arrival in lesson order: `planning/shots/` and its `_sheet.jpg`.
- Swaps made against BOARD.md: O5 is the page itself (name the idea); A5, B2, D3, F3 dropped or merged; A3 and E5 and F5
  are `keyParts`; B1 is tiles in order; B3 comes first in chapter 2 as an unscored guess; C6, D2, D5 are text answers on
  the page (no chips, no field table); D6 is the kit's `flags` map; F1 `ownPrompt`, F2 `coachReview`, F4 `packPage`.
- Scored: A4 (3), B4 (1), C2 (3), C3 (1), D6 (1), E4 (1): ten items.
- Photos: one place per chapter (`assets/img/prompts/chapters.txt`), the laptop scene inside the app screens, the team
  scene on B4 with four generated voices (`assets/audio/b4/`).
- NOT done: the two films (C1, E2 play a silent placeholder), states beyond arrival for the 31 newer screens,
  `tests/walk.mjs`, the fresh-eyes reviewer, the coach pack, SCORM, the lesson card. Weak screens I would redo first:
  A2 and B1 (four plain tiles with an empty lower half), E1 (still press-and-watch), the page screens (all on dots).
- Noy has seen: the plan, the seven samples twice. She has NOT yet seen the whole lesson.

## 23 Dec 2026
- Noy: "both, and the films in another conversation." The films run in the side session **m4l3-films**
  (`local_02d99d3b-59d7-428e-8703-e57d79f86b88`): storyboards for her OK first, then both films; it adds only finished
  media under `assets\video\`. This session wires them into C1 and E2 and uploads to Vimeo (stage 06 section 6a).
- Strengthened here: A2 and B1 are four large photo cards (lesson style `four-cards`); every writing screen has its
  own picture at the side (`figure` on specPage). `check` passes; `check:overflow` 217 states, 0 problems.
- Still weak, not done: E1 is press-and-watch (a drag of page lines into the blocks was proposed); the same photos come
  back on several screens (ch2-requests, b4-team-table), against "a photo on at most two screens"; the darkblur screens
  on warm photos may read as a brown wash (the lessons manager's note of 22 Dec): Noy has not ruled on them.
- The lessons manager is `local_84178be2-2ad5-4bd3-a01c-1bfc67885b35`.
- Later on 23 Dec, from Noy through the lessons manager: of the open lessons this one is closest on grounds: keep it,
  add no new places or styles (STANDARD.md LAY-11, sheet `Self-Study Standard\grounds-reference\eai-m2l3.jpg`). Done:
  chapters 1 and 6 have cool photos with a touch of turquoise (`ch1-dusk-laptop.jpg`, `ch6-handover-cool.jpg`; the warm
  ones are in `planning/photo-raw/`); C2 stands on its chapter photo under darkblur (lesson style `on-dark`), so
  chapter 3 has no four light screens in a row; the lesson is on kit 0.3.26. `check` passes, `check:overflow` clean.
  Variety from here comes from what the learner does on the screen, not from grounds.

## Read first
`planning/FACTS.md` (the deck, slide by slide; section 9: gaps decided and five questions for the head of field),
`planning/_neighbours-notes.md` (M4 L1, L2, L4, L5, the Hebrew source), `planning/CRACKS.md`, `planning/BOARD.md` (45
screens; its Grounds block was rewritten today), `planning/films.md` (two film scripts, the four voice lines).
`planning/plan-he.html` is the Hebrew plan page Noy saw at STOP 1 (built by `planning/tools/build-plan.mjs`).

## Where it stands
- **STOP 1 (the plan)**: shown 22 Dec. Noy said "continue" twice; she did not go through it line by line. Treat the
  content plan as approved and the look as open.
- **STOP 2 (new structures)**: seven samples are built and pass `npm run check` and `check:overflow`: O3 briefBuild, B5
  specPage, C2 trackerName, C5 trackerTiers, D1 trackerField, E1 promptDerive, E3 trackerRun (the game). Round 2 of them
  (light ground, the app on a laptop photo inside a card, one big thing per screen) was sent to her; she has not said
  yes or no to it. Shots: `planning/show/` (the eight she got), `planning/shots/` (every state).
- The content file holds only 9 screens (O1, O2 and the seven). The other 36, the films, the voices scene, the chapter
  photos, the coach pack: not started.

## What Noy said (22 Dec), as principles
1. On the first hand-drawn sketches: "this is not the design I am used to." Every screen is built on the kit and
   compared with `planning/reference/` before she sees it. Never show a hand-drawn page again.
2. On the first built samples: "I did not understand what happens on the brief screen; on 'Who is it for' I did not
   understand what to do, a lot of text; everything looks the same, blue, it does not make you want to look."
   So: one obvious action per screen, said in the heading; only what the learner needs now is on screen; big type.
3. Her last word, and the brief for the next session: **"Deal with building the screens and cracking the content
   properly. If there is a photo behind, it fits the content, sits well, and the content is not swallowed on it
   (accessibility); or the photo is at the side. Every screen stands on its own; one rule cannot be said for all of
   them. What matters now is the content, how it looks in the end, and how we crack it."**
   Read it as: stop reporting rules and counts to her; judge each screen for itself; spend the effort on the crack.

## Rules that changed today (re-read, they bind the build)
- `courses/implementor.md` CRS-04 and `stages/03-lesson-board.md` sections 3 and 5 (BRD-25): no `deep` ground; `dots`
  or a navy-veiled photo at most twice in a lesson, never side by side; each screen a real place with its own light;
  at most two "read the boxes" screens, two "press and watch", two questions beside a white answers panel; no gesture
  twice as an idea; an artifact (the file) appears once. Noy's point 3 above outranks counting: use these as a check,
  not as the design.
- Counted on the board as planned: press-and-watch 5 (O3, C5, D1, D3, E1), white answer panels 6 (A1, A4, B3, C3, D4,
  E4), the file twice (F3, F4). Proposed to her and not answered: C5 became switches (built); drop D3 (the game covers
  the edge cases); E1 becomes a drag of page lines into the blocks; A4 becomes a drag of slips; D4 folds into D5's live
  note; E4 folds into the game; B3 folds into the voices scene; F3 merges into F4.

## The pieces that exist
- `templates/m4l3.js`: `tracker()` (the app, capabilities switched off by `data-off`), `laptop()` (the photo with the
  app on its screen; geometry in lesson.css `.m-lap`: the blank screen of `assets/img/laptop-desk.jpg` is at x 383 to
  880, y 178 to 512 of 1280 x 720), briefBuild, trackerName (the kit's `rounds` shape, so check.mjs keys it),
  trackerTiers (switches, two Checks), trackerField, trackerRun, specPage (a step shows only its open questions; text
  kind only: the tiers chips, the field table and the checks list of C6, D2, D5 are NOT built), promptDerive.
- `lesson.css`: all of it for the light ground; amber (rgba 242,181,74) marks "the platform decided".
- `tests/states.mjs`: states of the nine screens. No `tests/walk.mjs` yet.
- Photos: `assets/img/laptop-desk.jpg`, `page-desk.jpg` (FLUX Krea, prompts in `assets/img/prompts/`), the course cover.
- Tracking ids must be `M4L3_<screen>_<n>`; a coach tip must equal the hint word for word; step icons that exist:
  start, map, learn, watch, write, explore, pointer, flag, guess, arrows, sort, lightning, list, file-check, check, finish.
- A lesson template must not name a field `rounds` unless it has the decision type's shape (`src/review/words.js`).

## Next
1. Decide each screen's ground for itself (her point 3). The laptop screens are strongest when the photo is the whole
   stage and the side controls sit on solid cards; the page screens want the desk-from-above photo at the side or
   behind. Check contrast against the brightest spot (LAY-26).
2. Crack and build the rest of the lesson straight through, chapter by chapter (BOARD.md, with the proposed swaps
   above), section 4 of stage 5 on every chapter, then the fresh-eyes reviewer and the strip of built arrivals.
3. Films and the voices scene by `planning/films.md` and the EAI recipe (CRS-06), in parallel; posters until they exist.
4. Stage 7: coach pack and page (from `eai-m4l3-class`), walk, SCORM, lesson card, commit, tell the lessons manager
   (now `local_84178be2-2ad5-4bd3-a01c-1bfc67885b35`).

## Open
- Head of field: five questions in FACTS.md, not sent by anyone yet.
- Kit gaps for the lessons manager, not sent yet: no warm or non-blue photo ground for a task screen on the eai
  profile; `check` reads a lesson template's `rounds` as the decision type's; `shots.mjs --out` takes a path relative
  to the lesson only.
- Model: Noy wanted Opus 5.6 for the build; this session ran on Fable 5.2 to the end. She switches when the new
  session opens.

## Update 24 Dec 2026: films in, kit 0.3.28
- Noy approved both films (film 1 v1, film 2 v2). Both are on Vimeo (ids 1257776402 C1, 1257776401 E2; Private, Embeddable off), wired through `FILMS` in `planning/content-rest.mjs`, recorded in `vimeo-films.json`. Commit 86a52b9, waiting for Noy's Push.
- Local mp4s in `assets/video/` are gitignored; delete them (and the unused `m4l3-e2-v1.*` files and `assets/video/temp/` placeholders) only on Noy's yes.
- Upload lesson: `file_upload` reads only files inside the session's folders, one part per call (not batched); parts were cut into `planning/show/upload/` and removed after.
- Kit 0.3.28: the result screen reports to the LMS (`test:scorm` finish check passes). Still missing: `tests/walk.mjs`, live coach pack, SCORM zip, lesson card.
- A fresh-eyes reviewer ran on 24 Dec; its findings go to Noy first (PRC-13, PRC-31).
- Open for a person: commercial licence of FLUX Krea, FLUX Kontext and Wan 2.2 before students see the films.

## Update 24 Dec 2026, later: the kit-fit pass (Opus 5.6)
Noy, from the overview: the lesson looks different from her others (things not in the kit, screens built in a strange way, odd photos, cards and interactions that repeat). Compared with the arrivals of M2 L3 and M3 L2, then changed. This replaces what is written above about specPage, promptDerive, the laptop photo and the photos.
- **The writing steps** O5, B5, C4, C6, D2, D5 are the kit's `caseCard` ("My specification", six steps, `content.card`), on the chapter photo. The store keys (M4L3_IDEA, M4L3_Q1 to Q8) are unchanged, so F1, F4 and the coach read them as before. The tracker's own answers are now the "Example:" text in each field (the "See an example" button is gone).
- **The app** (O3, C2, C5, D1, E3) is a window on the ground, as in the films; no laptop photo. C2 is back on dots.
- **Swapped types**: A3 deliverable (two cards), B1 openTable columns, B3 decision figure (still a guess, not scored), D6 on dots, E1 the kit's highlight (mark the page's words; two Checks, not scored), E4 decision scene with a frame of film 2 (scored as before; the question now reads "What do you tell them?"), E5 sortDeck (not scored). F5 is the only keyParts left, C3 the only plain question panel.
- **Photos**: chapters 2 to 6 and the four cards of A2 are new, dark teal (`assets/img/prompts/kitfit.txt`). A2's four are used once each. O4 stands on the course cover, blurred. No longer used, not deleted (ask Noy): ch2-requests, ch3-list, ch4-checklist, page-desk, ch6-handover-cool, laptop-desk.
- **Kept as lesson templates** (the kit has no type for them): briefBuild, trackerName, trackerTiers, trackerField, trackerRun (the tracker itself), ownPrompt, packPage, coachReview (as in M3 L2).
- Scored total still 10 (A4 x3, B4, C2 x3, C3, D6, E4), pass mark 70. Films untouched.
- Checks: `check` passes; the SCORM finish check passes; overflow clean on the changed screens except D5 "page full" and its like: the kit's saved-answer lines end in "..." by design (the full text on hover) and the tool reads the hidden rest as text off the stage. `tests/walk.mjs` still does not exist.
- Kit gap sent: `caseCard` with six or more saved answers presses their lines until the letters are cut; lesson style `whole-lines` holds it until the kit does.
- Later the same day: kit 0.3.30 and the review of all 40 screens (TST-16), `planning/NOY-EYES.md`: what failed, what was fixed, what stays and why. Many headings and lines changed; what is scored, which answer is right and the films did not (wording did, in A4, B4, C2, C3, D6 and E4). O3, C2, A4, E5 and F1 now stand on the dark photo.
- Next: her notes on the whole lesson, on the site, after her Push.
