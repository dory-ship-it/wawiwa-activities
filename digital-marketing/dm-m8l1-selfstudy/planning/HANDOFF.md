# HANDOFF: DM M8 L1, Paid Social Foundations (28 Dec 2026)

Where it stands: STOP 1 approved by Noy. The whole lesson is built (43 screens, 17 scored) with both films and the live coach. Noy saw it at STOP 3 and gave notes on the two films only; both are remade (V1: one roaster, two ads, two people; V2: the pixel is named and explained from the start) and approved, 28 Dec. Under the lessons manager "מנהל שיעורים 5". One session, films included.

## Films
- Work folder: `C:\Users\noyam\Desktop\Wawiwa\film-work\dm-m8l1\` (current versions: V1 in `v1c`, V2 in `v2b`; each film's `build.ps1`, then `_wire.py` copies the results into the lesson). Never in Self- Study.
- They play from Vimeo; a new version is uploaded again and its link goes into `planning\_films.json`.

## Next
0. Both films are approved and on Vimeo (V1 1258280697, V2 1258280699; private, embedding off), linked in the lesson and recorded in `vimeo-films.json`. The local mp4 files stay until Noy says yes to deleting them.
1. Live since 28 Dec 2026, the coach passed exam B. Noy goes through the whole lesson and sends all her notes together: fix in one round, with kit 0.3.37 once the lessons manager says it is ready.
2. `lesson.ownTypesSeen` once she has seen the screens (the one rule `check` still fails, CRK-03).
3. The coach is built (`dm-m8l1-coach`), connected and past exam A; live, past exams A and B (`planning\GO-LIVE.md`). If a screen changes, change its note in the pack and rebuild.
4. The LMS upload waits for the whole module.
5. Propose "done" to Noy; never set it alone.

## Know
- All content comes from `planning\_content.mjs`: edit there, run it, then `npm run stamp`. Do not re-run the other `_*.py` and `_*.mjs` files in planning: they were one-time steps.
- The G1 week adds up to the deck's sum: 50 leads, $400, about $57 a day, about $8 a lead.
- E5 never shows a "six times" multiple. Example B's sales number is never scored.
- The Drive opens only in Chrome's second account; view only.
- git is not on PATH: `%LOCALAPPDATA%\GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe`. Commit only your own files by name; hub.json holds other sessions' changes too.