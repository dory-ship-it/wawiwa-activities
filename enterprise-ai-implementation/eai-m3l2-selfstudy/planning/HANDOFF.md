# EAI M3 L2 handoff (23 Dec 2026, session 4)

Implementor M3 L2 "Prompt Safety, Injection Awareness and Guardrails". Folder `wawiwa-activities\enterprise-ai-implementation\eai-m3l2-selfstudy`, kit **0.3.26** (synced 23 Dec 2026). Port 8162, launch name `eai-m3l2`. Hub entry `m3l2`, status `ongoing`.
All content is generated: edit `planning/build-content.mjs`, then `node planning/build-content.mjs`, `npm run stamp`, `npm run check`.

**Committed on 24 Dec 2026 with Noy's yes (the scenario table, the refresh round, the places, the course's grounds). It is on the site after Noy's Push.** Commit only this lesson's files, and only on Noy's yes. Git: `C:\Users\noyam\AppData\Local\GitHubDesktop\app-4.0.1\resources\app\git\cmd`.

## The grounds went back to the course's (23 Dec 2026): done; Noy reviews them on the site with everything else
Noy, through the lessons manager: "the new lessons suddenly started inventing grounds and styles of their own". Rule: STANDARD LAY-11. The page of all screens: (`planning/shots-refresh/all-screens-he.html`, made by `film-work\eai-m3l2\ideas\all-screens-page.py` from the newest shots).
- Openers: the chapter's photo, sharp. **Sharp without a card only F4 (gates) and F5 (meeting room).**
- `dots`: O2 O3 A2 B1 C1 C2b D2 E1 E3 E4 F1 G2 G4. `darkblur` with the chapter's photo: O4 O5 A1 A3 B2 C2 C3 D1 D3 D4 E2 E5 F2 F6 F7 G1 G3 G6 CHK R1.
- B1, C2b and E3 need their photo: it stands inside a card (content field `picture`, `Z.picture()` in `scenes.js`), on the same photo points; what is pinned on it is inside the card.
- No plate behind a heading; F5's heading moved into its white card. The styles `plain-dark`, `head-plate`, `daylight` are gone. One left edge, 64 px, for heading and work.
- Tests on the final files, 23 Dec 2026, all passed: `check`, `walk`, `walk --scorm`, `adapt`, `review`, a learner pass with a real mouse on the eight places, overflow on every changed screen (F4 is unchanged). `test:fit` on the changed screens: only the known text cut off (D4, E5, G2 by design, F5 bubble a false alarm). No fresh-eyes reviewer on this round.

## The version on the site: a nearly finished one, for final notes
Checked as the site serves it (a sub-folder, exact file names, only the files of the commit): 43 screens, nothing missing, the recap film plays from the lesson folder (7.6 MB). The 14 unused photos of 22 Dec and their prompt records are not in the commit: they stay as untracked local files until Noy decides about deleting them. Noy was asked to watch both films (O4, D1) and to read the podcast script (planning/shots-refresh/podcast-script-he.html).

## After that
1. Noy's notes on the built screens (page: `planning/shots-refresh/new-screens-he.html`, made by `film-work\eai-m3l2\ideas\built-page.py` from the newest shots).
2. Noy's yes or no on the three redrawn proposals (`planning/shots-refresh/ideas-6-10-11-he.html`). **Not built, no answer yet:**

| No. | Screen | Build on Noy's yes |
|---|---|---|
| 6 | C3, D4 | write in the chat (D4: inside a file), the sentence flies into its row, the risk type is chosen there; the table stays |
| 10 | F6 | choose one country / Europe / many countries: the message stays, the pile of records grows |
| 11 | G3 | the table beside the live coach, feedback on what was written; Yes / Not yet only when there is no coach. The coach itself is stage 7 (COA-03, read `wawiwa-policies`) |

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
| O4 recap film | 36 s, `assets/video/m3l2-hr-recap-v1.mp4`, source `film-work\eai-m3l2\recap`. Local file only: a Vimeo upload needs Noy's yes |
| G1 podcast (ch6) | **Does not exist**, not approved. A silent video marked "G1 placeholder" stands in. Script: `podcast-g1-script.md`; about 10,000 credits (an estimate) |
| Coach | Offline tips only; the live coach pack is stage 7. Noy was told it is connected once the screens are final, and reads its guidelines first |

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
