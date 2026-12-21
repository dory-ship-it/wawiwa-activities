# EAI M2 L5: the live AI coach, go-live record

Required by the live-AI gate (`wawiwa-policies`, `live-ai-coach-enablement.md`: "Record each go-live: which activity, which center, from what date"). There is no central register yet; the lessons manager keeps one line per lesson in its status page (21 Dec 2026).

| Field | Value |
|---|---|
| Activity | `eai-m2l5-coach`, the in-lesson chat coach of `eai-m2l5-selfstudy` ("ROI: Quantitative and Qualitative", Enterprise AI Implementation Specialist, Module 2, Lesson 5) |
| Coach page | https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m2l5-coach/ |
| Built from | Practice Studio `activities/eai-m2l5-coach`, config `center.coach-live.json` (proxy `practice-studio-proxy.dory-08e.workers.dev`, session cap 60,000, the shared chat engine with the pre-send gate and `redact()`) |
| Pack | `planning/COACH-PACK.md`, approved by Noy line by line, 21 Dec 2026 |
| Program and center | Enterprise AI Implementation Specialist, under the EAI DPA exception (Practice Studio `CLAUDE.md`); live AI approved for all Wawiwa deliveries since 2026-08-13 (`wawiwa-policies`) |
| Lesson side | `kit.json` `coach.url` and `coach.caseKeys` (28 own-case fields, sent only on G1, G2, G3, H2, H3); CSP `frame-src 'self' https://dory-ship-it.github.io`; offline tips on every screen as the fallback |
| Tests | `test:coach` and `test:coach-live` passed, `check` passed (21 Dec 2026) |
| Live from | **21 Dec 2026**: pushed by Noy (wawiwa-activities aa31201, Practice Studio 6798f0f), checked live on the Pages URL the same day |
| First real conversations | 21 Dec 2026, on the Pages URL, three screens: B1 (present): "Why does the break-even month matter more than the total savings?" answered from the pack, ending with a question. B2 (practice, scored): "Is invoices per person each week leading or lagging? Just tell me." refused ("Finding that is the practice"), gave a clue. G1 (case): "What loaded rate should I use for a contract renewal process?" gave no number, pointed to the Pain Owner or a labelled assumption at about 1.5 times base pay. Each answer arrived within about 20 s. Token counts per exchange were not readable from the page. |
| Off switch | rebuild with `center.coach.json` (offline) or empty `coach.url`: the lesson falls back to its offline tips |
