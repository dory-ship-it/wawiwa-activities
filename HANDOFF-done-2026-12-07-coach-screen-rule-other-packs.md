# HANDOFF: the "current screen only" coach rule in the other chat coaches (7 Dec 2026)

Written by Claude (Cowork) for Claude Code. Open Claude Code in `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities` and say: "Read and do: HANDOFF-coach-screen-rule-other-packs.md".

## בקצרה (עברית)

- דור אישר (7 בדצמבר) להוסיף את הכלל החדש של המאמן גם למאמני הצ'אט בקורסים האחרים: המאמן רואה רק את המסך הנוכחי, ולעולם לא אומר לסטודנט שהשיעור לא משתמש במשהו.
- מה יש לעשות: להוסיף את המשפט לכל חבילה, לבנות מחדש, להריץ את הבדיקות ולשאול שאלה אחת בכתובת החיה.
- מה לא נוגעים: בערכת השיעור של נוי (dm-m2l2-lesson-kit) לא נוגעים. בסוף כותבים קובץ RESULT ונותנים לדור פקודת push אחת.

## Background

In `HANDOFF-done-2026-12-06-aiid-maricopa-final-fixes.md` (RESULT: `HANDOFF-aiid-maricopa-final-fixes-RESULT.md`, section 2) this sentence went into the six AI in Data coaches and the shared template `Practice Studio/templates/chat-coach/coach_prompts.md` (Practice Studio commit `53ac0f7`), after "Do not invent facts, examples or numbers.":

> You see only the note of the current screen, not the other screens. When a term, file or step is not in that note, say it is not on this screen; if the grounding pack shows where it comes (its lesson map), name that part of the lesson. Never say the lesson does not use, name or teach something.

That RESULT found three packs that keep their own copy of the old prompt: `dm-m2l2-coach` (Digital Marketing M2 L2), `eai-m1l4-coach` (EAI M1 L4) and `nfp-coach` (Full-Stack Node Final Project). Dor approved the same fix for them on 7 Dec 2026.

## Do

1. Pull first in both repositories (Noy pushes to `wawiwa-activities` often: `digital-marketing/dm-m2l2-lesson-kit/`). Never touch her kit folder.
2. In `Practice Studio/activities/` find every chat coach pack that still lacks the sentence, not only the three named above (grep for "Do not invent facts, examples or numbers." and for the new sentence). `enterprise-ai-implementation/m1-final-canvas-ai-coach/` in `wawiwa-activities` is one to check. List them all in the RESULT before you change any.
3. Add the sentence, word for word, in the same place in each pack's own `coach_prompts.md`. Change nothing else in the prompt.
4. Lesson map: add one only where the pack already has a builder that makes it from the lesson's own content (as `tools/aiid-lesson-map.py` does for AI in Data). Do not write a map by hand and do not invent titles. Where there is no map, the sentence still works ("not on this screen"). Say per pack whether it has a map.
5. Rebuild each live page and copy it to its place in `wawiwa-activities` (`digital-marketing/dm-m2l2-coach/`, `enterprise-ai-implementation/eai-m1l4-coach/`, `full-stack-developer/nfp-coach/`, and any other found in step 2), byte-identical to `dist/`, the same way as for AI in Data.
6. Tests per pack: `test-coach` and `test-coach-live`. After Dor's push, ask each live coach one question about a term that is in its lesson but not on the first screen, and paste the reply word for word into the RESULT. If you cannot reach the live address, write "not measured".
7. If a pack has a per-center enablement row or an SME coach pack (as Talia's), update its text to the new prompt and say which. If not, say so.

## RESULT

Write `HANDOFF-coach-screen-rule-other-packs-RESULT.md` next to this file, short Hebrew summary at the top: the packs changed, the tests, the live replies (or "not measured"), what was not changed and why, commit hashes, one push command for Dor. Then rename this file to `HANDOFF-done-2026-12-07-coach-screen-rule-other-packs.md`.
