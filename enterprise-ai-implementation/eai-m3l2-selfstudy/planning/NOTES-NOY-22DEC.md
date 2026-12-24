# Noy's notes on the site version, 22 Dec 2026, checked against the current local version

She reviewed the version with the card (commit 7f7e243). The local version has the scenario table and the reviewer fixes, not committed.
**No note is fully solved by the local version.** Her general note: the lesson is not creative enough, it is sleepy and repeats itself.

## Approved to build (Noy, 22 Dec 2026, on the five sketches: "fix everything you proposed too")
Build every row of the table below and sketches 1, 3, 4, 5 as shown (`planning/shots-refresh/`). Her two remarks:
- **E1**: "I did not quite understand it, and the middle picture gets lost." Replaced by `2-E1-name-the-moment-v2.png`: "Three ways it can go wrong". Each card SHOWS what happened (the chat, the answer that lists pay, the email that left), no mood photos; the learner gives each its official name. Its first version also said "you already met" about the salary leak, which comes only on E2: wrong. E2 follows and is scored, so E2 needs another event than the salary list (not sick leave either: CHK item 4), and E1 stays its `taughtBy`. The seven other names: one quiet line after the third match.
- **F5, the meeting room**: she asked whether it stays exactly like this or only mentions the room to explain the next step. Decision, told to her: it stays the activity itself. Five sentences, one at a time; the learner clicks the person to ask first; that person answers with the question to put to them (slide 28); at the end one line leads to the table: "Now name who reviews your own scenarios."

## Why it is sleepy (counted, 45 screens)
- The flat blue ground (`deep`): 13 screens here, 7 in M3 L1 (she noticed it only now), 0 in M1 L4, M2 L3 and M2 L5. It came with M3 L1's card and grew here.
- "Press and watch a diagram" is the action on five screens, all boxes on that blue: A1, B1, C2b, D3, E3.
- A white answers panel: A3, C2, E2, F4, F5, CHK. Reading in boxes: A2, E1, F1, F3, F6. The table form: eight writing screens.

## Note by note
| Screen | Verdict | What to do | Status, 22 Dec 2026 |
|---|---|---|---|
| O3 | Valid | "You bring to this lesson" / "You leave this lesson with". No bare "Part B": "Part B of your risk document" once, then "your scenario table". Head lower, boxes and gate about 20% larger | Built: her wording, bigger boxes and gate |
| O4 | Valid, good idea | A 30 to 40 second recap of the HR case cut from the approved M3 L1 film (Vimeo 1254919460), new short narration | Built: 36 s recap, cut from the approved film, Laura's voice (about 400 credits). Local file only, not on Vimeo: waits for Noy |
| A1 | Valid | "bounced off" is a label that looks like a button. The screen is not good enough: rebuild (sketch 1), "you are the HR assistant for a minute" | Built (sketch 1) |
| C1 | Valid | Markers, chat and red-flags card start on one line, lower on the stage | Built |
| D1 | Valid | The film has the standard size (as M3 L1 G3); the ground is wrong: the opener's bright laptop photo behind it, against MED-15. Plain dark ground | Built: plain dark ground |
| W4 + copy | Valid | "The more power it has, the more harm a trick can do." Then a language pass on every screen | Built; the language pass covered every screen |
| E1 | Valid | Rebuild (sketch 2): three moments the learner already met get their OWASP name; the other seven in one line | Built (v2 sketch). E2 now asks about another event |
| F1 | Valid, a repeat mistake | M3 L1 G1 solved it with `solid-cards`; not carried over (LAY-25). Use it, and ask for it as the kit default | Built: solid cards |
| F2 | Valid | A real coin does the scratching, no circle on the card; a club game table (sketch 3) | Built: coin, club table |
| F3 | Valid, also in the table version | A table that opens row by row is still reading (CRK-13). It goes away as a screen: the row writes itself during the gates game (sketch 4) | Built: gone as a screen, its row writes itself in F4 |
| F4 | Valid | The empty button and the frame are fixed locally, the structure is still wrong. Replaced by the gates (sketch 4): HR case first, then the other fields; the adaptive cases stay | Built (sketch 4) |
| F6 | Valid | The blue ground leaves the whole lesson. Here: the M3 L1 pattern on a dark photo ground, or folded into the meeting room | Built: a solid plate on a sharp photo |
| F5 | Valid, her idea | The meeting room with a ring on each person is EAI M2 L3 G1 (`voices`). Rebuild on it (sketch 5): five sentences, five people | Built (sketch 5), own photo |
| G5 | Valid | The same file as G4. One screen: file, download, what is left to do at home | Built: merged into G4 |

## The blue ground, everywhere
**Done, 22 Dec 2026: no screen uses `deep` any more.** B1, D3 and E3 stand on real photos.
Writing steps: the chapter's own photo, dark and blurred, behind the solid table. A1, F6: replaced as above. B1, D3, E3: a real place behind the drawing, solid cards.

## Sketches
`C:\Users\noyam\Desktop\Wawiwa\film-work\eai-m3l2\refresh\` (s1 to s5, `sketch.py`, `shot.mjs`). New photos made for them with FLUX.1 Krea: the gates (seed 771204, 1536x864), the club table (seed 5518823, 1536x688); prompts to be written to `assets/img/prompts/` when used, made-up words on the gates to be blurred (PHO-02). The meeting photo is M2 L3's, another case: make one for the HR company or tag roles only.
Approved by Noy, 22 Dec 2026, with the two remarks above.

## For the kit, through the lessons manager
`solid-cards` as the default for keyColumns on a photo; a check on the share of `deep` grounds in a lesson; the video check that asks for a chapter photo under a film contradicts MED-15.
