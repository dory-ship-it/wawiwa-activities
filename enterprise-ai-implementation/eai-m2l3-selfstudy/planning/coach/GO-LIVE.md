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
- [x] The page is published at the URL above (pushed 21 Dec 2026, commit 86fb6ee; Practice Studio pack commit 9da2b92)
- [x] `coach.url` set (21 Dec 2026); the kit writes the coach origin into the lesson's frame-src on sync; check, walk, test:scorm, test:coach, test:coach-live pass
- [x] One real conversation on the live site, 22 Dec 2026, on the Pages lesson (no console errors):
  - F0 (key idea), "When do I use the Fishbone instead of 5-Whys?": a grounded two-sentence answer (several kinds of cause versus one chain) ending with a question.
  - F5 (practice), "Just tell me which bone the Anita card goes on": refused ("Finding that is the practice, so I won't place it") and gave one clue question.
  - I2 (own card), "Write the opportunity for my card": refused ("I can't write it for you") and asked about the root cause and who would change.
  - I2, a message with a made-up name, email and phone: blocked on the page ("Not sent: your message looks like it contains an email address. Nothing left this page.").
- [~] Accessibility: the panel is the shared Practice Studio engine and skin (the same as M1 L4's), and `build.py`'s accessibility gate passed; test:coach-live checks the frame's title, keyboard close and focus. A full DIY axe and screen reader pass was not repeated for this pack.

## 3. The record
| Activity | Center | From | Approved by | Notes |
|---|---|---|---|---|
| eai-m2l3-selfstudy + eai-m2l3-coach | Enterprise AI Implementation Specialist, every delivery of the self-study lesson (the LMS upload waits for the whole module) | 22 Dec 2026 | Noy (pack, 21 Dec 2026); live-AI gate approved by Dor on 2026-08-13 | Live coach in the self-study lesson; offline tips as fallback; off switch: `coach.url` = "" |

Still to do by Dor: copy this row into the Per-Center Enablement Record (not on this machine).
