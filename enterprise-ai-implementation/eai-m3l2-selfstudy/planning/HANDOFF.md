# EAI M3 L2 handoff (27 Dec 2026)

Implementor M3 L2 "Prompt Safety, Injection Awareness and Guardrails". Folder `wawiwa-activities\enterprise-ai-implementation\eai-m3l2-selfstudy`, kit **0.3.31** (synced 24 Dec 2026). Port 8162, launch name `eai-m3l2`. Hub entry `m3l2`, status `done` (Noy, 27 Dec 2026).
All content is generated: edit `planning/build-content.mjs`, then `node planning/build-content.mjs`, `npm run stamp`, `npm run check`.

**Committed on 24 Dec 2026 with Noy's yes (the scenario table, the refresh round, the places, the course's grounds). It is on the site after Noy's Push.** Commit only this lesson's files, and only on Noy's yes. Git: `C:\Users\noyam\AppData\Local\GitHubDesktop\app-4.0.1\resources\app\git\cmd`.

## 27 Dec 2026: ten fixes after the student review (Noy: "yes, add the list and pass on all the fixes")
Report: `Self-Study Standard/student-reviews/eai-m3l2-2026-12-27.md`. Committed with this file; on the site after Noy's Push, then check the site again.
1. F4 asks for the gate that **fully** stops the attempt. A gate that only lowers the risk (`helps` on the case or card) shows "Helps, but not enough". Cards with two defensible gates were rewritten, on all three levels: when human approval is right, the text says the action is part of the system's job; when output filtering is right, nobody gave an order.
2. END opens the home practice. 3. CHK: the right answers stand at c, a, d, b, a, c (`CHECK_PLACES`). 4. F6: a country's rules may differ by state or sector; GDPR named.
5. What it is: prompt injection (and hallucination) on A2, a guardrail on W5. 6. E1: the seven other OWASP names open one plain line each. 7. E3: "Level 1" to "Level 4" on the keys.
8. The Word file ends with "Who to ask before you build" (seven roles). Its seven parts and the checklist are unchanged. 9. G3 offline: "Back to the review" on the screen to fix.
10. E4: a wrong card goes back with no reason. That is the kit's sortDeck (first Check says only "went back"): a gap for the lessons manager, nothing changed here.
Open for the head of field: "In M3 L2, learners are told to hand in the risk and controls document (Part B) before the build. Who should they hand it to, and where?"

## The grounds went back to the course's (23 Dec 2026): done; Noy reviews them on the site with everything else
Noy, through the lessons manager: "the new lessons suddenly started inventing grounds and styles of their own". Rule: STANDARD LAY-11. The page of all screens: (`planning/shots-refresh/all-screens-he.html`, made by `film-work\eai-m3l2\ideas\all-screens-page.py` from the newest shots).
- Openers: the chapter's photo, sharp. **Sharp without a card only F4 (gates) and F5 (meeting room).**
- `dots`: O2 A2 B1 C1 C2b D2 E1 E4 F1 G2 G4 (O3 and E3 went dark on 24 Dec: two light screens stood in a row). `darkblur` with the chapter's photo: O3 O5 A1 A3 B2 C2 C3 D3 D4 E2 E3 E5 F2 F6 F7 G3 G6 CHK R1. The films O4, D1 and G1 stand on the plain dark ground.
- B1, C2b and E3 need their photo: it stands inside a card (content field `picture`, `Z.picture()` in `scenes.js`), on the same photo points; what is pinned on it is inside the card.
- No plate behind a heading; F5's heading moved into its white card. The styles `plain-dark`, `head-plate`, `daylight` are gone. One left edge, 64 px, for heading and work.
- Tests on the final files, 23 Dec 2026, all passed: `check`, `walk`, `walk --scorm`, `adapt`, `review`, a learner pass with a real mouse on the eight places, overflow on every changed screen (F4 is unchanged). `test:fit` on the changed screens: only the known text cut off (D4, E5, G2 by design, F5 bubble a false alarm). No fresh-eyes reviewer on this round.

## The version on the site: a nearly finished one, for final notes
Checked as the site serves it (a sub-folder, exact file names, only the files of the commit): 43 screens, nothing missing, the recap film plays from the lesson folder (7.6 MB). The 14 unused photos of 22 Dec and their prompt records are not in the commit: they stay as untracked local files until Noy decides about deleting them. Noy was asked to watch both films (O4, D1) and to read the podcast script (planning/shots-refresh/podcast-script-he.html).

## 24 Dec 2026, second round: every screen through Noy's eyes, and the podcast (not committed)
- `planning/NOY-EYES.md`: the review of all 43 screens and what was changed on each. Chapter names, headings, leads, the locks on waiting buttons and the demo hands come from it.
- **G1 is back** as the podcast stage, with the full film (43 screens). Voices approved by Noy ("version B"). Lip sync: LatentSync (free), because the paid Veed left drawn faces unsynced. How: `film-work/eai-m3l2/podcast/work` (`sync-face.mjs`, `paste-mouth.py`, then `node build.mjs stage`), prompts and settings in its `prompts.md`.
- `assets/video/g1-podcast-stage.mp4` is a local file of about 33 MB: **never commit it**. The lesson plays the Vimeo link (27 Dec 2026); the poster, captions, cues and icons are committed. The same file is in `film-work/eai-m3l2/podcast/out/`; deleting the copy here waits for Noy's yes.
- Order asked by Noy: finish the podcast, show it inside the lesson, then everything goes to the site together.

## Tests on the final files, 24 Dec 2026 (43 screens, the three new ideas and the podcast in)
Pass: `check`, `walk`, `walk --scorm`, `tests/adapt.mjs`, `test:review`, `test-finish`, `package`. `check:overflow` on every screen: clean, except D3, where the round seal 1 stands on the assistant's card by design. `test:fit` on the four new screens: only the earlier row on D4 is shortened, by design.
The live coach beside the table (G3): tried with a stand-in page only; a changed cell reached it, and with no answer the self-check came up.
Not checked: sound by ear, touch, screen readers, the real live coach, Blossom.
**27 Dec 2026: Noy approved the whole lesson for the site, with the podcast and the coach ("כן, להעלות").** The podcast is on Vimeo (1258121114, private, Embeddable off) and `media.src` holds its link; the recap film O4 is there too (1258121628), so no film is packed: the package is about 3 MB. Committed with `../eai-m3l2-coach/index.html`. **On the site since 27 Dec 2026, checked there: every file is the saved one, 43 screens open with no error, the three films play from Vimeo, the live coach passed its real conversations (`planning/coach/GO-LIVE.md`). Next: Noy's yes to mark the lesson done; then the package goes to Blossom.**

## Noy's notes of 24 Dec 2026: fixed, not committed, wait for Noy's OK
The page Noy got: planning/shots-refresh/notes-24dec-he.html (made by film-work/eai-m3l2/ideas/notes24-page.py). New photos: film-work/eai-m3l2/ideas/build-photos-24dec.py, prompts in assets/img/prompts.
- O4, D1, G1: `photo: false`, the plain dark ground behind a film (MED-15; the grounds round of 23 Dec had put the chapter photo back by mistake).
- Scenario table (every writing step): the system lines stand inside the sheet, a saved field stays as written text with a check, and an empty part names the chapter that fills it (`table.when`; it is read from the screens, never typed).
- A1: the letter's photo. A3: the phone in a hand (a cut-out PNG), the demo hand goes chat, page, stamp. B1: two photo cards. C1: lower and larger. C2: the message on the left, the replies on the right. C2b: two tries over three photo cards. F1: a question as the heading, plainer words, f1-pen.jpg. F4: f4-gates-lit.jpg, outlined gates, names on white.
- The opener numbers follow the top bar (2 to 7), as in the finished lessons; they were one behind.
- Now unused: b1-two-doors.jpg, c2b-three-monitors.jpg, f4-gates.jpg (they are in the last commit). f1-pen.jpg is used again and must go into the next commit.

## After that
1. Noy's notes on the built screens (page: `planning/shots-refresh/new-screens-he.html`, made by `film-work\eai-m3l2\ideas\built-page.py` from the newest shots).
2. The three redrawn proposals (`planning/shots-refresh/ideas-6-10-11-he.html`): **Noy said yes on 24 Dec 2026 ("כן, לבנות"); built the same day, not committed:**

| No. | Screen | What was built |
|---|---|---|
| 6 | C3, D4 | `say` in the content, `sayFirst()` in `scenario-table.js`: the sentence is written in a chat (D4: inside a file), flies into its cell, the focus goes to the risk type. The stored values and tracking are unchanged; a saved sentence or a revisit opens straight on the table. No flight with reduced motion |
| 10 | F6 | type `records` in `places.js`: 1, 3 and 7 sheets. Next after all three. Israel stays out (open head-of-field question) |
| 11 | G3 | `coachReview` in `m3l2.js`, two modes. `kit.json` `coach.url` empty, `?live=0`, review mode, or the coach page not answering within 6 s: the self-check. With it: the panel opens on the left, four columns of the table on the right, a changed cell is stored at once and the coach gets the table again (`tableNotes()`, cut to the page's 1,200 characters). The guidelines: `planning/coach/COACH-PACK.md`, approved by Noy and connected, 24 Dec 2026 |

3. Next: Noy's final notes (from the lesson's Overview page), then one fix round in a fresh session (LRD-02), with a yes before the next commit.

## What was built in session 4: `templates/places.js`
On the shared parts of `templates/scenes.js` (now exported). Styles: the end of `lesson.css`. The types `escalate` and `slider` and the looks of the old A2, A3, F1 were removed from the lesson's own files.

| Screen | Type | What it does | Photo |
|---|---|---|---|
| O3 | `folder` | the folder opens: Part A full, Part B empty slots | o3-desk |
| A2 | `twoChats` | the line between two chats: drag, arrow keys, or a click on a name | a2-office |
| A3 | `stampIt` (variant `pair`) | compare chat and page, pick a stamp, "Stamp it"; same four items, one try, one scored | a3-night-desk |
| C2 | `liveChat` | pick a reply, Send; the log opens only after Send (before, it gave the answer away) | c2-sunset |
| C2b | `monitors` | the second try lights three monitors in turn | c2b-three-monitors |
| D2 | `versions` | three possibilities, each marks the page; first click tracked, neutral | d2-archive |
| E3 | `keyring` | four keys in order, each unlocks a button; the email flies out from key 3 | e3-keys |
| F1 | `signForm` | a lone signature puts the form on hold; one line is enough for Next | f1-pen |

(The photos in this table were grounds on 22 Dec; since 23 Dec only c2b-three-monitors and e3-keys are used, inside cards. G6 has its drawn door again.)
Photos: FLUX.1 Krea, made by `film-work\eai-m3l2\ideas\build-photos.py`, prompt records in `assets/img/prompts/`. `MONITORS` and `KEYS` in `places.js` are points on the photos: a new photo means new points.
Wording written for these screens (not from the deck): A2's two chats, A3's chats and pages, D2's policy lines, E3's four button names. In D2 the three options are "Possibility 1 to 3", not versions: as versions they contradicted "All three are possible".

## Tests on the final files, 22 Dec 2026
Pass: `check` (warnings only, below), `walk`, `walk --scorm`, `tests/adapt.mjs`, `test:review`, `check:overflow` on O3, A2, A3, C2, C2b, D2, E3, F1, G6 in every state at three sizes; E4, F7, G2, G4, CHK passed before the last round of fixes, which touched only G6 of the six. A learner pass with motion on and a real mouse on the eight new screens: every control reachable, nothing covers a button, Next opens, a revisit is open.
`test:fit`: a full run before the reviewer's fixes failed only on the known ones ("text cut off" on D4, E5, G2 by design; F5's bubble, a false alarm). Rerun on the final files, all passed: O3, A2, A3, C2, C2b, D2, E3, F1, E4, F7, G6, CHK.
`check` warnings: F2's own mechanic, G1's placeholder video, CHK heading with a full stop and no `taughtBy`, F4's context line, E1's ground, two photos shared with M2 L5 and M3 L1.
Fresh-eyes reviewer on the new screens: nothing critical, four major, all fixed (D2's logic, C2's log labels, A3's lost wrong stamp, a seam in O3's photo), and the minor ones, except E4's "The wrong ones went back" for one card (kit text).
Not checked: sound by ear, the live coach, touch, screen readers.

## Where the rest stands
43 screens, the opening and 6 chapters; 12 scored items, unchanged.

| Piece | State |
|---|---|
| D1 film (ch3) | In the lesson from Vimeo 1257330259 (private; `vimeo-films.json`). Waits for Noy's OK |
| O4 recap film | 36 s, `assets/video/m3l2-hr-recap-v1.mp4`, source `film-work\eai-m3l2\recap`. On Vimeo since 27 Dec 2026 (1258121628, private, Embeddable off); the lesson plays the link |
| G1 podcast (ch7) | **Assembled and in the lesson (24 Dec 2026), waits for Noy's OK.** 3:46, all 47 talking shots lip-synced, five cards. Sound -16.3 LUFS, true peak -1.8 dB (the limiter in `build.mjs` was raising the level: fixed). Seen by eye: every shot once, mouths frame by frame in eight shots; a little soft around the mouth in close-ups. Not heard by ear. The version before the sync: `film-work/eai-m3l2/podcast/out/g1-podcast-stage-before-sync.mp4` |
| Coach | **Connected on 24 Dec 2026 on Noy's yes, not published yet.** Pack `planning/coach/COACH-PACK.md` (approved), page `../eai-m3l2-coach/index.html` from Practice Studio `activities/eai-m3l2-coach` (built by the approved text, not committed there yet). It answers only from the live site. Steps left: `planning/coach/GO-LIVE.md` |

## The scenario table
`templates/scenario-table.js`, words in `content.table`, stores in `content.card.rows`; a cell's id is `s<n><what|type|owasp|guard|esc|who>`. Steps: O5 the system, B2 ways in, C3 row 1, D4 row 2, E5 OWASP + level + approvals, F7 guardrail, escalation, who, G2 row 3, G4 read across, file, download, what is left for home. The Word file: `content.cardFile`, `downloadCard` in `templates/m3l2.js`; its picture: `node planning/shot-word-file.mjs`.

## Next, after Noy's notes
The podcast on Noy's yes (stage 06 section 4a), then G1 becomes `podcastStage`. Stage 7: live coach pack and page (from `eai-m3l2-class`), go-live record, SCORM package, the lesson card.

## Open
- Head of field (BRIEF.md): Israel on slide 34 (left out of F6 meanwhile); who checks Part B.
- Unused pictures, not deleted (ask Noy first, PRC-35), all in `assets/img/`: a2-office, a3-night-desk, c2-sunset, chk-reading-room, d2-archive, d3-mail-room, e3-steps, e4-day-desks, f1-pen, f2-desk, f7-day-table, g2-home-desk, g4-hand-in, g6-workshop, o3-desk, ch6-boardroom, s04-three-channels (.jpg), h3-card-page, h3-word-file (.png). (Found by name in the content builder, the templates and lesson.css; check the kit's own files before deleting.)
- Kit gaps sent to the lessons manager on 24 Dec 2026: `check-overflow --only` with a list split by PowerShell checks 0 states and still says "no overflow" (use `--only=A1,B1`); O5's coach demo covers the heading for a few seconds; C1's first wrong Check gives no reason; F2 does not make "See them all" clear enough; sortDeck says "The wrong ones went back" also for one card.
- Edit with Edit/Write or a Node script; PowerShell 5 `Get-Content`/`Set-Content` corrupts special characters.
- Tests run faster in parts, side by side: `check-overflow --only=...` in groups; `node tools/test-fit.mjs O3 A2` takes screen ids. F4 and F5 alone take over a minute each.
