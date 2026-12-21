# DM M4 L1: the live AI coach, go-live record

This record is required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date"). There is no central register yet. The lessons manager keeps one line per lesson on its status page.

| Field | Value |
|---|---|
| Activity | `dm-m4l1-coach`, the in-lesson chat coach of `dm-m4l1-selfstudy` ("The World of AI and the New Marketer", Digital Marketing Specialist, Module 4, Lesson 1) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m4l1-coach/ |
| Built from | Practice Studio `activities/dm-m4l1-coach` (from `templates/chat-coach/`). Config: `center.coach-live.json`, with proxy `practice-studio-proxy.dory-08e.workers.dev`, session cap 60,000, and the shared chat engine with the pre-send gate and `redact()`. The offline build `center.coach.json` is in `dist/dm-m4l1-coach__coach`. |
| Pack | `planning/coach/COACH-PACK.md`, approved by Noy line by line on 21 Dec 2026. It has 39 screen notes and no answer keys. |
| Program and center | Digital Marketing Specialist. Live AI has been approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`), and the DM M2 L2 coach is already live under the same approval. |
| Lesson side | `kit.json` `coach.url` is set. `coach.caseKeys` is empty because the lesson stores no free text of the learner. Offline tips stay on every screen as the fallback. CSP `frame-src 'self' https://dory-ship-it.github.io` is written by kit:sync (0.3.23), and `review.coachScreen` is W1. |
| Tests | `check`, `walk`, `test:coach` and `test:coach-live` passed (21 Dec 2026). |
| Live from | The date the page and the lesson are pushed and one real conversation is checked on the Pages URL: **pending**. |
| First real conversation | **Pending.** Measure on the Pages URL after the push: one present screen, one practice screen and one workbook screen, with tokens per exchange. |
| Off switch | Rebuild with `center.coach.json` (offline), or set `coach.url` empty. The lesson then falls back to its offline tips. |
