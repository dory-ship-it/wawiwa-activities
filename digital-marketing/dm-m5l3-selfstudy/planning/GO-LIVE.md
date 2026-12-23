# DM M5 L3: the live AI coach, go-live record

**Approved by Noy in the chat, 22 Dec 2026** ("אני מאשרת אותו"), as built, with no change requested. She did not say that she read the pack line by line. Live since the push of 22 Dec 2026.

This record is required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date"). There is no central register yet. The lessons manager keeps one line per lesson on its status page. It follows the DM M4 L1 record (`dm-m4l1-selfstudy/planning/coach/GO-LIVE.md`).

| Field | Value |
|---|---|
| Activity | `dm-m5l3-coach`, the in-lesson chat coach of `dm-m5l3-selfstudy` ("Advanced Optimisation", Digital Marketing Specialist, Module 5, Lesson 3) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m5l3-coach/ (live) |
| Built from | Practice Studio `activities/dm-m5l3-coach` (draft `drafts/dm-m5l3-coach`, from `templates/chat-coach/` and the dm-m4l1-coach pack). Config: `center.coach-live.json`, with proxy `practice-studio-proxy.dory-08e.workers.dev`, session cap 60,000, and the shared chat engine with the pre-send gate and `redact()`. The offline build `center.coach.json` is in `dist/dm-m5l3-coach__coach`. |
| Pack | `planning/COACH-PACK.md`: 47 screen notes, no answer keys. Approved 22 Dec 2026. Later changes go into the pack, then the page is rebuilt and recopied. |
| Program and center | Digital Marketing Specialist. Live AI has been approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`); the DM M2 L2 and M4 L1 coaches run under the same approval. |
| Lesson side | `kit.json` `coach.url` is set. `coach.caseKeys` is empty because the lesson stores no free text of the learner. Offline tips stay on every screen as the fallback. Kit 0.3.24, so the CSP has `frame-src 'self' https://dory-ship-it.github.io`; `ui.coach.frameTitle` added; `review.coachScreen` is O2. |
| Tests | `stamp`, `check`, `test:coach` and `test-coach-live` (run as `node tools/test-coach-live.mjs`: the lesson's package.json has no script for it) passed, 21 Dec 2026. test-coach-live uses a local stub of the page, no network. The offline page was opened in a frame: ready message, the opening lines and chips of a practice, a workbook and the END screen, no errors. |
| Live from | 22 December 2026 |
| First real conversation | 22 Dec 2026, on the Pages URL, 3 exchanges. C3 (scored), asked for the right answer: refused, gave a clue. B4 (present), "Does valid markup guarantee a rich result?": correct, short. WB2 (workbook), asked to write the markup: refused, named LocalBusiness and asked for its properties. No console errors. Tokens per exchange: not measured (the browser log did not list the proxy requests). |
| Off switch | Rebuild with `center.coach.json` (offline), or set `coach.url` empty and run kit:sync. The lesson then falls back to its offline tips. |
