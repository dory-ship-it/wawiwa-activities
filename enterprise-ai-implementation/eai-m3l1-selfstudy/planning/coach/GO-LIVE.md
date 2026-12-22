# EAI M3 L1: live AI coach go-live record

This record sits under the live-AI gate in `wawiwa-policies` (`live-ai-coach-enablement.md`).
- **Approval:** live AI is approved for real students since 2026-08-13 (Dor).
- **Controls every Practice Studio build carries:**
  - a pre-send PII gate;
  - redaction in the browser and at the proxy;
  - a stateless proxy that keeps no logs;
  - token caps;
  - the offline fallback.
- **What gets recorded:** each go-live, with which activity, which center, and from what date.
- **Where the line goes:** this file is the lesson's record. The line in section 3 goes into Dor's Per-Center Enablement Record (`Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`).

## 1. The activity
- **Lesson:** `eai-m3l1-selfstudy` (Enterprise AI Implementation Specialist, Module 3, Lesson 1, self-study).
- **Coach page:** the Practice Studio pack `eai-m3l1-coach`.
  - Built with `config/center.coach-live.json`: proxy `https://practice-studio-proxy.dory-08e.workers.dev`, session cap 60,000 tokens, default model.
  - The built page is copied to `wawiwa-activities/enterprise-ai-implementation/eai-m3l1-coach/index.html`.
- **Published at:** `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m3l1-coach/`. This is the only origin the proxy allows.
- **Lesson wiring** (kit 0.3.23, which sends the card's own labels and the screens' notes):
  - `kit.json` `coach.url` is set to the URL above.
  - `coach.caseKeys` holds the case and the card's ten rows: M3L1_CASE, M3L1_SRC_TYPES, M3L1_SRC_RETRIEVES, M3L1_SRC_ANSWERS, M3L1_SRC_KEPT, M3L1_LEVELS, M3L1_TOOL, M3L1_OWNERS, M3L1_APPROVERS, M3L1_CONTROLS, M3L1_OPEN.
  - These are sent only on the own-case screens (O5, B2, D4, F4, G4, G4b, G5, H2, H1), after the page's PII gate and redaction.
  - The coach is locked on the final check (CHK).
- **Off switch and rollback:** set `coach.url` back to `""`. The lesson then shows the offline tips only.

## 2. Checklist before the switch
- [x] Noy approved the pack (`COACH-PACK.md`), 21 Dec 2026 ("מאשרת, תבנה")
- [x] `coach.url` set; `npm run check`, `test:coach`, `test:coach-live`, `test:review` pass. `walk` and `test:scorm` give 12 of 12, with only the kit's three known false FAILs (B1, E1, CHK).
- [x] The page is published at the URL above (Noy's push, 27963d5; the page answers 200 on Pages)
- [x] One real conversation on the live site, 22 Dec 2026, lesson at `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m3l1-selfstudy/`:
  - **D1, key idea:** the coach explained why Confidential needs the data owner plus InfoSec or the DPO, and ended with a question.
  - **G2, practice:** asked "just tell me which four lines", it refused and gave a clue question.
  - **D4, own card:** asked to write the levels, it refused and asked about one source.
  - **A message with a fictional name, email and phone:** blocked before sending ("Not sent: your message looks like it contains an email address. Nothing left this page.").
- [ ] The lesson repackaged for Blossom with the coach on

## 3. The record (filled at go-live)
| Activity | Center | From | Approved by | Notes |
|---|---|---|---|---|
| eai-m3l1-selfstudy + eai-m3l1-coach | ____ (Noy) | 2026-12-22 | Noy (pack), Dor (gate) | Live coach in the self-study lesson; offline tips as fallback |
