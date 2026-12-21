# EAI M2 L3: live AI coach go-live record

Under the live-AI gate in `wawiwa-policies` (`live-ai-coach-enablement.md`): live AI is approved for real students since 2026-08-13 (Dor), with the controls every Practice Studio build carries (pre-send PII gate, redaction in the browser and at the proxy, a stateless no-log proxy, token caps, the offline fallback). Each go-live is recorded: which activity, which center, from what date. This file is the lesson's record; the line in section 3 goes into Dor's Per-Center Enablement Record (`Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`).

## 1. The activity
- Lesson: `eai-m2l3-selfstudy` (Enterprise AI Implementation Specialist, Module 2, Lesson 3, self-study).
- Coach page: Practice Studio pack `eai-m2l3-coach`, built with `config/center.coach-live.json` (proxy `https://practice-studio-proxy.dory-08e.workers.dev`, session cap 60,000, default model). Offline build `center.coach.json` for local tests.
- Published at: `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m2l3-coach/` (the only origin the proxy allows).
- Lesson wiring: `kit.json` `coach.url` (empty until go-live), `coach.caseKeys` = the card's ten fields (ownPain, ownCategory, ownTools, ownRoot, ownPainOwner, ownSponsor, ownSensitivity, ownOpportunity, ownEffort, ownValue), sent only on own-card screens (O3, E4, G2, H5, I2, K1, K3) after the page's PII gate and redaction.
- Off switch and rollback: set `coach.url` back to `""` (offline tips only).

## 2. Checklist before the switch
- [x] Noy approved the pack (`COACH-PACK.md`), date: 21 Dec 2026 ("מאשרת את המאמן החי")
- [ ] The page is published at the URL above (Noy's push, when the lessons manager says)
- [x] `coach.url` set (21 Dec 2026); the kit writes the coach origin into the lesson's frame-src on sync
- [ ] One real conversation on the live site: a key idea (F0), a practice screen (F5: no answer given), an own-card screen (I2: no card written for the learner), a message with a name (blocked)
- [ ] DIY accessibility check of the panel (keyboard, axe)

## 3. The record (filled at go-live)
| Activity | Center | From | Approved by | Notes |
|---|---|---|---|---|
| eai-m2l3-selfstudy + eai-m2l3-coach | ____ | ____ | Noy (pack), Dor (gate) | Live coach in the self-study lesson; offline tips as fallback |
