# eai-m3l1-archive-game-v2 · The Archive, v2

Version 2 of the keyboard game for EAI Module 3 Lesson 1 (data classification), built 14 Dec 2026 after Noy's review of the lesson that day:
"some crates don't fit into the category circles" and "the text in the categories is very small, that's a problem".

The live v1 is untouched in `../eai-m3l1-archive-game/` (Rise embeds that URL). This folder sits beside it so the lesson's game screen (D3) can point here.

Source: `wawiwa-games/godot-warehouse/main.gd` (the v1 script is kept beside it as `main.gd.v1-backup`). Built with Godot 4.7.2, web export, no threads. Do not edit these files by hand: re-export there and copy `exports/web-v2/*` here.

## What changed from v1
- **Crates fit the pads.** Pads are larger (radius 1.75 m, was 1.5) and 4.4 m apart (was 4); crates are smaller (0.75 m, was 0.95). A crate pushed onto the right pad now slides into one of two places on it and stays there, fully inside the ring (v1 made it vanish at the ring's edge). Its name fades after a moment so two crates on one pad never stack their names. A crate on a pad no longer blocks other crates; the robot still bumps into it.
- **Larger sign text.** The four wall signs are wider and taller; the level names are 96 (was 64) and the definitions 92 (was 44), on two lines each, in a darker grey. At 800 px wide the names are about 14 px tall and the definitions about 12 px (v1: about 9 and 6).
- **Crate names** keep one screen size near or far (about 15 px in an 800 px frame); in v1 the far ones were about 7 px.
- **The top line "TAG IT BEFORE THE AI READS IT"** is fully in the frame and larger (112, was 70). The camera aims 0.8 m higher, the robot starts a little further in (z 3.9, was 6), and the two front crates moved back 1.2 m so they are not cut at the bottom.
- **The counter and timer** moved from the top centre (where they covered the top line and the signs) to a small pill in the top left: eight dots and the time. The clock sign was dropped: the bundled font has none, so v1 showed an empty box on the web. The pill always reads left to right.
- The three plants between the signs were removed (they covered the sign edges), and the hanging lamps no longer cast shadows on the signs.
- Textures are imported at 512 px, lossy (floor and robot 1024), as the games guide says. Download with gzip: wasm 10.05 MB, data 6.02 MB, about 16.1 MB (v1 about 21.8 MB).

Not changed: the eight documents, the four levels and their definitions, every line of text on the cards, the 90-second limit, the touch joystick, the wall bumpers.

## Checks run on 14 Dec 2026
- `-- --fit-check`: every crate is pushed onto its pad; all 8 rest on pads, the farthest corner of any crate is 1.04 m from the pad centre (pad radius 1.75 m). PASS.
- `-- --wall-check`: a crate pushed at the left wall comes back inside the field (x -7.37, field edge 7.4).
- `-- --demo`: intro, play, correct tag, end card; screenshots opened and looked at.
- In the browser at 800 x 450 (served from `wawiwa-activities` on port 8765): intro card, play field, one crate pushed onto INTERNAL by keyboard: it slid in, stayed inside, the counter went to 1.
- Not checked: a real phone, a full 8-crate play-through in the browser.

## Poster
`poster.jpg` (1280 x 720): the play field with one crate resting on each pad, no intro card, no counter. Made with `godot --path godot-warehouse --resolution 1280x720 -- --poster` (saves `captures/godot/poster.png`).

**Do not use it as the cover before play.** It shows a crate on each pad, so it gives away 4 of the 8 answers (Press release PUBLIC, Team wiki INTERNAL, Pricing deck CONFIDENTIAL, Customer IDs RESTRICTED). The EAI M3 L1 lesson (screen D3, 14 Dec 2026) uses its own frame from the start of play instead: crates scattered, nothing on the pads. Use `poster.jpg` only after play or where the answers are already taught.

21 Dec 2026: the Restricted crate 'Customer IDs' is now 'Security diagram' (the lesson and the deck put customer data under Confidential; student-agent review). Source main.gd DOCS; re-exported.
