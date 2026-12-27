# HANDOFF, DM M6 L2 (27 Dec 2026)

## State
- Stop 1 approved 24 Dec 2026. 39 screens are built (E4, the exercise phrases, was added on 27 Dec after the student agent's blocker). Waiting for Noy: her notes on the whole lesson, and the new screen types.
- The three films: approved by Noy in the films session on 27 Dec 2026 (V1; V2 r2; V3). V3 r2 changes one typed name after that approval ("Cooking classes"); the films session showed it. `assets/video/` holds v1, v2-r2 as v2, v3-r2 as v3.
- Content lives in `content/m6l2.json` (edit it directly). Looks: `lesson.css`. Own templates: `templates/`. States, walk, path test: `tests/`.
- Kit 0.3.33 (synced 27 Dec 2026). Preview: `dm-m6l2`, port 8148. Nothing committed or pushed.
- Reviews: `planning/NOY-EYES.md`; student agent: Self-Study Standard, `student-reviews/dm-m6l2-2026-12-27.md`.

## Open
1. `check` fails on CRK-03 only (nine own screen types): `lesson.ownTypesSeen: "Noy, <date>"` once Noy approves them.
2. Before release: films to Vimeo like M5 L3 (ask Noy), licences of Z-Image Turbo and Wan 2.2, the coach pack (offline tips now), the final package run `test:fit --all`. Unused stand-ins in `assets/video/temp/` and `w7-planner.jpg`: ask before deleting.
3. Not tested: the game on a real phone, and its frame rate.
4. Kit gaps, all sent to the lessons manager: per-answer feedback and the revisit after a wrong answer are fixed (0.3.33, and in factFlags and rowTable here; `tests/revisit-own.mjs`). The end screen stays as it is by Noy's decision (told by the manager). Goals tick, opener discs and the lost pile example: next kit pass.
5. For Dor: phrases missing on the class practice page; partner and neighbour wording.
6. Noy's notes, 27 Dec 2026: grounds and headings follow M4 L1 and M5 L3 (dots for the map, tabs and sorting; softer opener photos, `*-soft.jpg`). Ten screens sent for approval (planning/shots/new-screens-1 and -2.jpg).
4. Noy's notes round 2 (27 Dec): O2 wording and tags, A2 wording, B1 as icon tiles with marked words, E4 with a photo per business, G1 blurred. Shown in planning/shots/round-2.jpg, approved by Noy 27 Dec; ownTypesSeen set, so item 1 is closed. test:review and test:fit were running on this version.
5. Films on Vimeo 27 Dec (V1 1258134621, V2 1258134620, V3 1258134619; Private, Embeddable off), wired and registered in vimeo-films.json, all three play in the lesson. Local assets/video/v1-3.mp4 kept: never commit them; delete only on Noy's yes. test:fit passed on all 8 sizes (stamp 621bcbc8). Next: site upload, on Noy's yes.
6. Open: test:review fails on one line since the Vimeo links, every run: V3's first range request on review.html ends in ERR_CONNECTION_CLOSED, and Chrome loads it again at once (206). The V3 file reads whole and plays to 2:40 in the lesson; walk and test:scorm pass. DM M5 L3 does not show it. Not a learner problem as far as checked; look again before release, or raise with the kit writer. test:fit V1 stop 1 failed once (AbortError on play/pause) while four tests ran together, passed alone.
7. Committed 27 Dec for the first site upload (Noy's yes). Left out by .gitignore: video/, the local mp4s, assets/video/temp/, planning/*.html, planning/_*.md, w7-planner.jpg. After Noy's Push: check photos, fonts, the game and the three films on the site.


## Live site check, 27 Dec 2026
Pushed. On the site: all 132 files answer, 39 screens load (no missing picture or font), the game starts and moves, the three Vimeo films play with captions. Left before done: live coach (waits for Noy's yes), game on a real phone, licences of Z-Image Turbo and Wan 2.2, the one test:review line.

## Live coach, 27 Dec 2026
Approved by Noy, 27 Dec 2026; the lesson is marked done in the hub on Noy's word. Committed with digital-marketing/dm-m6l2-coach. After Noy's Push: one real conversation on the Pages URL (E2 answer request, WB2 write-for-me, F3 sum, V1 stop) and complete planning/GO-LIVE.md. Kit moved 0.3.33 to 0.3.35. Source: Practice-Studio/drafts/dm-m6l2-coach (its repo not committed).
