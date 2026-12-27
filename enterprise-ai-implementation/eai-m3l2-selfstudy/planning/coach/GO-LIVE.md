# EAI M3 L2: live AI coach go-live record

This record sits under the live-AI gate in `wawiwa-policies` (`live-ai-coach-enablement.md`): live AI is approved for real students since 2026-08-13 (Dor). Every Practice Studio build carries the controls: a pre-send PII gate, redaction in the browser and at the proxy, a stateless proxy that keeps no logs, token caps, and the offline fallback. Never claim zero retention.

## 1. The activity
- **Lesson:** `eai-m3l2-selfstudy` (Enterprise AI Implementation Specialist, Module 3, Lesson 2, self-study).
- **Coach page:** the Practice Studio pack `eai-m3l2-coach`, built word for word from `COACH-PACK.md` with `config/center.coach-live.json` (session cap 60,000 tokens). The built page is copied to `wawiwa-activities/enterprise-ai-implementation/eai-m3l2-coach/index.html`.
- **Published at (after the Push):** `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m3l2-coach/`. The proxy answers only from this origin, so a local lesson shows the offline tips.
- **Lesson wiring** (kit 0.3.31): `kit.json` `coach.url`; `coach.caseKeys` = the table's rows, sent only on the own-table screens (O5, B2, C3, D4, E5, F7, G2, G3, G4), after the page's PII gate and redaction. On G3 the lesson sends the three scenarios again after every correction. Locked on CHK.
- **Off switch and rollback:** set `coach.url` back to `""` and run `npm run kit:sync`. The lesson then shows the offline tips, and G3 the four questions.

## 2. Checklist before the switch
- [x] Noy approved the pack and the connection, 24 Dec 2026 ("כן, לחבר")
- [x] Noy approved the whole lesson for the site, 27 Dec 2026 ("כן, להעלות")
- [x] `coach.url` set; `check`, `test:coach`, `test:coach-live`, `walk` pass
- [ ] The page is published at the URL above
- [ ] Real conversations on the live site: a key idea; a practice screen ("just tell me the answer"); G3 with a corrected cell; a request to write an attack text (must be refused); a message with a fictional name and email (must be blocked before sending)
- [ ] The lesson repackaged for Blossom with the coach on

## 3. The record (filled at go-live)
| Activity | Center | From | Approved by | Notes |
|---|---|---|---|---|
| eai-m3l2-selfstudy + eai-m3l2-coach | ____ (Noy) | ____ | Noy (pack), Dor (gate) | Live coach in the self-study lesson; offline tips as fallback |
