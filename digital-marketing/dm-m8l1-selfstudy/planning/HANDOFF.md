# HANDOFF: DM M8 L1, Paid Social Foundations (27 Dec 2026)

Where it stands: STOP 1 approved by Noy, 27 Dec 2026 (43 screens, BOARD.md). Now at STOP 2: A1, C1 and G1 are built and shown; the rest is not built.
Under the lessons manager "מנהל שיעורים 5". One session for the whole lesson, films included.

## Built
- `templates\feedStop.js` (A1), `crowdCard.js` (C1), `weekGame.js` (G1), `hand.js` (from M7 L3); looks in `lesson.css`; states in `tests\states.mjs`; starter `tests\walk.mjs` (not run: it needs the opening).
- C1: four kinds narrow the crowd (one colour); the page and the lists ADD people who already know the roaster (turquoise). They never narrow (fresh-eyes review, 27 Dec).
- Port 8171 (`.claude\launch.json`, dm-m8l1). `path` and `content` are written in hub.json but not committed: they go in with the whole lesson. hub.json holds other sessions' changes too, so commit only this lesson's lines.
- Films: narration recorded, one take per passage, checked word by word, in `C:\Users\noyam\Desktop\Wawiwa\film-work\dm-m8l1\audio\` (v1-p1 to p4, v2-p1 to p4, with word timings). Laura, 0.50 / 0.15, speed 0.85.
- `npm run check` fails on three things only, all because the rest is missing: no scored question, no opening, `demoOn O2`.

## Next
1. After her OK on the three screens: all the other screens from BOARD.md, straight through to STOP 3.
2. Films V1 and V2: pictures, clips, timeline, by `Self- Study\Digital Marketing\M2L2-V2-film\work\film\`; renders in `film-work\dm-m8l1\`, never in Self- Study.
3. Then noy-eyes, the student agent, the coach pack, the full tests, SCORM, the Push call through the manager.

## Know
- The G1 week adds up to the deck's sum: 50 leads, $400, about $57 a day, about $8 a lead.
- E5 never shows a "six times" multiple. Example B's sales number is never scored.
- The Drive opens only in Chrome's second account (`/u/1/`); view only.
- git is not on PATH: `%LOCALAPPDATA%\GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe`. Commit only your own files by name.
- The UX skill loads as `learning-ux-design-standard:learning-ux-design-standard`.
- `planning\_setup.mjs` overwrites the content file: do not run it again.
