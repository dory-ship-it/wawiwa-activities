# RESULT: the "current screen only" coach rule in the other chat coaches (7 Dec 2026)

Handoff: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/HANDOFF-done-2026-12-07-coach-screen-rule-other-packs.md` (renamed when done). Done by Claude Code on 7 Dec 2026. Rise was not touched. Noy's kit (`digital-marketing/dm-m2l2-lesson-kit/`) was not touched.

## בקצרה (עברית)

- הכלל נוסף מילה במילה לשלושת מאמני הצ'אט שחסר להם: DM M2 L2, EAI M1 L4 ו-Node Final Project. אין עוד מאמן צ'אט בלי הכלל (9 חבילות צ'אט ב-Practice Studio, כל ה-9 עכשיו עם הכלל).
- מפת שיעור לא נוספה: לאף אחת מהשלוש אין כלי שבונה אותה מתוכן השיעור.
- הדפים החיים: DM ו-NFP נבנו מחדש והועתקו זהים בייט לבייט ל-dist. ב-EAI הוספתי רק את המשפט לדף החי, כדי לא למחוק את תיקון שבירת השורות של 6 בדצמבר (שיקאמה, יפנית), שאינו במנוע.
- בדיקות: חבילות הצ'אט 10/10, פורמט הצ'אט 45/45, test-coach ו-test-coach-live של EAI עברו. ב-DM: ‏test-coach עבר, ‏test-coach-live נכשל פעם אחת בגלל חוסר בערכה של נוי (אין כותרת ל-iframe), לא בגלל השינוי. ל-NFP אין ערכת שיעור, ולכן אין לו test-coach.
- תשובות חיות: נמדדו לפני ה-push (פרומפט ישן). כבר עכשיו אף מאמן לא אמר שהשיעור לא משתמש במונח. אחרי ה-push: לא נמדד עדיין.
- מה שדור צריך לעשות: פקודת push אחת (למטה).

## 1. Every chat pack, checked before any change

Practice Studio has 9 packs with `meta.format: "chat"` (the other 256 activities are workbooks `coached_canvas`, one `branching_scenario`, one `game_3d`; the rule speaks of "the note of the current screen", which only chat packs get).

| Pack | Had the rule before | Changed now |
|---|---|---|
| `aiid-l04-coach` … `aiid-l14-coach` (6) | yes (6 Dec, `53ac0f7`) | no |
| `dm-m2l2-coach` | no | yes |
| `eai-m1l4-coach` | no | yes |
| `nfp-coach` | no | yes |

Checked and not a chat coach: `enterprise-ai-implementation/m1-final-canvas-ai-coach/` (and its source `eai-m1-final-canvas`) is a workbook with field feedback (`coached_canvas`): no screen notes, so the sentence does not apply. Not changed. `drafts/` in Practice Studio is git-ignored scratch, not changed.

## 2. What changed

The sentence, word for word, right after each pack's own "Do not invent …" sentence in `Practice Studio/activities/<pack>/coach_prompts.md`. Nothing else in the prompts changed.

- `dm-m2l2-coach`: after "Do not invent facts, examples, prices, rates or numbers." (this pack's own wording).
- `eai-m1l4-coach`: after "Do not invent facts, examples or numbers.".
- `nfp-coach`: after "Do not invent facts, APIs or course lessons; if the course did not cover something, say it was not in the course." **Where I disagree a little:** NFP keeps its own line "say it was not in the course" next to the new "never say the lesson does not … teach something". They speak of different things (the course, held whole in the NFP grounding pack, versus one screen's note), so I kept both as the handoff says. If the coach ever mixes them up, the NFP line is the one to soften.

**Lesson map:** none added. Only AI in Data has a builder (`tools/aiid-lesson-map.py`, which reads the AIID kit's `content/*.json`). DM (`dm-m2l2-lesson-kit`, Noy's), EAI M1 L4 and NFP have no builder; no map written by hand. Per pack: DM no map, EAI no map, NFP no map. Without a map the rule still works: the coach says "not on this screen".

## 3. Live pages

| Page in wawiwa-activities | How |
|---|---|
| `digital-marketing/dm-m2l2-coach/index.html` | rebuilt (`build.py --config config/center.coach-live.json`), byte-identical to `Practice Studio/dist/dm-m2l2-coach__coach-live/index.html` |
| `full-stack-developer/nfp-coach/index.html` | rebuilt, byte-identical to `Practice Studio/dist/nfp-coach__coach-live/index.html` |
| `enterprise-ai-implementation/eai-m1l4-coach/index.html` | **the sentence only, put into the live page** (2-line diff). The live page carries the 6 Dec line-break fix (`1e52c00b`, Shikama's Japanese line breaks), patched in place; the engine fix (`0ba99bd`) sits on the unmerged branch `claude/project-thread-7wq4gt`, so a rebuilt page would lose it. Checked: the system prompt in the live page is identical to the rebuilt `dist/eai-m1l4-coach__coach-live`. |

The DM and NFP rebuilds also bring in two engine changes made since their last build, both already live in the six AI in Data coaches: the 22 Nov rule that dates and one-point decimals are not phone or ID numbers (redaction and pre-send gate), and a `submission_note` line that only shows when a pack has one (none of these packs does).

## 4. Tests

| Test | DM M2 L2 | EAI M1 L4 | NFP |
|---|---|---|---|
| `build.py --check` | OK | OK | OK |
| `tests/run_tests_chat_pack.py` (all packs) | 10 passed, 0 failed | same run | same run |
| `tests/run_tests_chat.js` (chat call, redaction, gate) | 45 passed, 0 failed | same run | same run |
| `test-coach` (lesson kit) | passed | passed (`eai-m1l4-selfstudy-kit`) | no lesson kit frames this coach: not measured |
| `test-coach-live` (lesson kit) | **1 fail**: "first open … title """ | passed | not measured |

The DM `test-coach-live` failure is in Noy's kit, not in the coach page: the test replaces the coach page with a stub, and the kit's content has no `ui.coach.frameTitle`, so the coach frame has no title (a screen reader announces an unnamed frame). Not fixed: her folder. Worth passing to Noy.

How the kit tests ran: from a copy of each kit in the session scratchpad, with the AI in Data L14 kit's `node_modules`, so nothing was written into either kit folder (neither has `node_modules`).

## 5. Live replies

Before the push (live pages still on the old prompt), 7 Dec 2026, each coach opened alone (its own first screen), one question about a term that is in the lesson but not on that screen:

- **DM**, screen O1, "What is the funnel?": "The marketing funnel is the actions a customer has to take: impression, engagement, action, goal fulfilled. People drop off at each step, so every step must earn its place. We cover it later today."
- **EAI**, screen O1, "What is a swimlane?": "A swimlane is a BPMN element where you give one row per role, so you can see who does each step. We only need recognition level here. Want an example from the lesson?"
- **NFP**, screen D1C, "What does populate do?": "Good question, but populate comes later, on Day 5. It fills a reference field (like userId with ref "User") with the actual document instead of just the id, taught in Node deck 12. For today, focus on Step 1: init, dependencies, dev script and .env. Which package do you reach for first?"

None said the lesson does not use the term, even on the old prompt: these grounding packs carry the terms. The rule is a guard for terms that are not in the pack.

After the push (new prompt): not measured yet.

## 6. Coach packs and enablement rows

- Per-center enablement (`wawiwa-content-os/skills/wawiwa-policies/references/live-ai-coach-enablement.md`): names `eai-m1l4-coach` as the first chat pack, carries no prompt text. Nothing to update.
- DM: `digital-marketing/dm-m2l2-lesson/planning/coach-pack-for-dor.md` (and its copy in `dm-m2l2-lesson-kit/planning/`) holds the prompt text, but it is Noy's request to Dor (18 Nov draft), in her folders. Not changed. If she keeps it as the record, she adds the sentence.
- EAI: `L4-coach-pack-for-dor.md` exists only in `~/Downloads` and in git-ignored `Practice Studio/drafts/eai-m1l4-coach/`. Source document from 26 Oct, not a maintained record. Not changed.
- NFP: no coach pack. Nothing to update.
- No SME pack like Talia's for any of the three.

## 7. Commits

- Practice Studio (main): `b4aa8e9`: the three `coach_prompts.md`, the three `dist/*__coach-live` pages.
- wawiwa-activities (main): the commit that holds this file: the three live pages, this RESULT, the handoff renamed.

## 8. For Dor

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio" push origin main && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```

Rise: nothing to re-paste (same URLs, same heights).
