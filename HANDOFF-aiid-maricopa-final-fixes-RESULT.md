# RESULT: AI in Data, last fixes before Dor publishes V2 to Maricopa (6 Dec 2026)

Handoff: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/HANDOFF-done-2026-12-06-aiid-maricopa-final-fixes.md` (renamed when done). Done by Claude Code on 6 Dec 2026. Rise was not touched.

## בקצרה (עברית)

- סרטונים: חמשת הסרטונים בפנים, בגרסה א (נגן Vimeo) ובגרסה ב (קובץ מקומי עם כתוביות, כמו בשיעורים 4, 6, 8), בדיוק במקומות שבטבלה. בדיקת ההתאמה עוברת עם 0 החמצות (343/343, 321/321, 549/549). שתי השורות "coming soon" בשיעור 10 (פתיחה ומשימה 1) נשארו.
- שיעור 12: השורה של טליה הייתה "Optional video: coming soon. Topic: Where the Human Goes." הורדתי רק את המילים "coming soon." ונשאר "Optional video: Topic: Where the Human Goes." מעל הסרטון. אם טליה רוצה ניסוח אחר, זו שאלה אליה.
- מאמן: נוסף כלל לכל ששת המאמנים (4 עד 14). המאמן רואה רק את המסך הנוכחי; כשמשהו לא שם, הוא אומר שזה לא במסך הזה ומציין איפה זה מגיע, ולעולם לא אומר שהשיעור לא משתמש בזה. בנוסף, בסוף חומר הרקע יש עכשיו מפת שיעור במילים של טליה (כותרות משימות, שמות חלקים, כרטיסי Learn, שמות המשחקים). החבילה לטליה (md ו־docx) עודכנה ומוכנה לצירוף למייל.
- מספרי יחידות: לא שיניתי, כי המפה של שמונה היחידות היא של טליה, מילה במילה מהשקף במצגת של שיעור 1 (וגם 2 ו־3). שימו לב: גם המצגות שלה לשיעורים 5, 7, 9 ממספרות אחרת (שיעור 5 Unit 2, שיעורים 7 ו־9 Unit 3). זו שאלה לטליה.
- רשומת ההפעלה: נוספו שורות 144 עד 149 (ושורה 7 בעברית) לרפלקציות של שיעורים 1, 2, 3, 5, 7, 9, עם התאריך מ־git.
- בדיקה חיה (אחרי ה־push): המאמן של שיעור 14, במסך הפתיחה, עונה עכשיו שה־Escalate מגיע במשימה 10, במשחק "Release, Hold or Escalate", ולא אומר שהשיעור לא משתמש בו. התשובות המלאות בסעיף 2.
- עלות מפת השיעור: 646 טוקנים לכל פנייה בשיעור 14, כולם נקראים מהמטמון. בשאר השיעורים לא נמדד.

## 1. Five films into L10, L12, L14

| Lesson | Film | Vimeo | Place (checked against her page) | Version A | Version B (kit) |
|---|---|---|---|---|---|
| L10 | Why Reports Fail on Refresh | 1253048741 | Mission 5 · Refresh on November, Go deeper | player after "Optional video:" | screen M5S06, 3:00 |
| L10 | Percentage Points and the Narrative Check | 1253048751 | Mission 8 · Every Sentence Earns Its Number, Go deeper | same | screen M9S06, 2:49 (chapter 9 is Mission 8: Replay 1 comes before Mission 6) |
| L12 | Where the Human Goes | 1253048773 | Mission 5 · Put the Human in the Path, Go deeper | player after "Optional video: Topic: Where the Human Goes." | screen M5S07, 3:08 |
| L14 | Removing Names Is Not Enough | 1253048796 | M3, the end of Check (after Learn · Three Words That Are Not the Same) | player after "Optional video:" | screen M3S06, 2:54 |
| L14 | A Filter Is Not a Fence | 1253048809 | M8, the end of Annotated Replay 2 · Part 2 (after Learn · Indirect Injection and Layers) | same | screen M8S09, 2:27 |

- **The places matched.** L14 has exactly two placeholders, at the two places in the table (the M3 one inside Check, the M8 one inside "Annotated Replay 2 · Small Group, Thin Fence · Part 2"). Nothing of hers was moved. The L10 Start and Mission 1 placeholders are unchanged.
- **Version A** (`ai-in-data/ai-in-data-l1N-mission-guide/index.html`): only the words "coming soon." were removed from each of the five lines, and a Vimeo player in the same form as L6 (`div.vid`, `allow="autoplay; fullscreen; picture-in-picture" allowfullscreen`) stands after it. L12 keeps the rest of her line: "Optional video: Topic: Where the Human Goes."
- **Version B**: the same cuts as on Vimeo, from the wawiwa-video render run 47637282427 (the files Dor approved), scaled to 1280 x 720 (5.6 to 6.7 MB each), with each film's own captions (13 or 14 cues), in `assets/video/` and `planning/films.json`, as Lessons 4, 6, 8. Poster: the frame at 3 s. Each film is a screen of its own (template `video`, no stop questions), its title her line. The builders learned the film screen (`planning/build-content.py` in L10/L12 and in L14).
- **Parity gate**: `tests/parity.py` now knows the film screen (her line as its title, one film screen per player in version A, the files exist), and the check against her original student file allows "coming soon." to be taken out anywhere in a line (it was only at the end before; L12's line has text after it). L10 PASS 343/343, L12 PASS 321/321, L14 PASS 549/549, 0 misses; against her original: the same text nodes except exactly those lines (L10 354, L12 331, L14 559 nodes).
- **Coach screen notes** rebuilt for the three lessons (the film screens are new).

## 2. The coach must not deny what is in the lesson

**What changed in the system prompt** (all six packs, `Practice Studio/activities/aiid-l04-coach` to `aiid-l14-coach`, and the shared template `Practice Studio/templates/chat-coach/coach_prompts.md`), added after "Do not invent facts, examples or numbers.":

> You see only the note of the current screen, not the other screens. When a term, file or step is not in that note, say it is not on this screen; if the grounding pack shows where it comes (its lesson map), name that part of the lesson. Never say the lesson does not use, name or teach something.

**Lesson map, added.** Each grounding pack now ends with "## Lesson map": per chapter her mission title, her part names in order, her Learn card titles, "an optional film" at its place, the title of her game page, and her bold terms that are names (tab names, short capitalised terms). Built from the lesson's content only, by `tools/aiid-lesson-map.py` (called from each kit's `planning/coach-notes.py`; L4's pack is hand-written, the map was put into it with the same tool). Example, L14 M10: "M10 · What Must Stop Before Release: Try; Check; Learn · Hold Is a Professional Answer; Apply · Game; her game "Release, Hold or Escalate"."

| Lesson | Map (characters) | Grounding pack with the map (characters) |
|---|---|---|
| L4 | 2,103 | 9,568 |
| L6 | 1,482 | 9,723 |
| L8 | 1,157 | 6,027 |
| L10 | 1,765 | 11,336 |
| L12 | 1,334 | 9,319 |
| L14 | 1,368 | 7,914 |

The new system prompt sentence adds 296 characters to every lesson.

**Token cost per request:** measured on the live L14 coach, 6 Dec 2026, Start screen, the same question sent to the proxy with and without the lesson map. With the map: 3,935 to 3,943 input tokens per request (221 to 229 new, 3,714 read from cache), 51 to 59 out. Without the map: 3,068 read from cache, the rest the same. **The lesson map costs 646 tokens per request in L14, all of it read from cache** (its first request in a 5-minute window writes the cache instead; the proxy does not report that write). The map is 1,368 characters in L14; the other five lessons' maps (1,157 to 2,103 characters) were not measured in tokens. The 296-character prompt sentence was not measured on its own.

**Shared template.** The system prompt comes from `Practice Studio/templates/chat-coach/coach_prompts.md`, but each pack keeps its own copy (it is copied when a pack is made). So the template now has the rule for every new pack, and no existing pack picks it up by a rebuild. Three other packs carry the same old sentence and could fail the same way: `dm-m2l2-coach` (Digital Marketing M2L2), `eai-m1l4-coach` (EAI M1L4), `nfp-coach` (Full-Stack Node Final Project). Not changed and not rebuilt (out of scope); each needs the sentence in its own `coach_prompts.md` and a rebuild.

**Reflection pages (L1, L2, L3, L5, L7, L9, L11, L13, L15): not changed.** They cannot produce this failure in the same way: each call sends the whole lesson's grounding pack (not one screen's note), and the coach replies once, in two sentences, to the learner's answer to one question; there is no open chat. What they can still do: their prompt says "If something is outside the grounding pack, say you can only coach on this lesson's material", so a learner who names a deck term the pack leaves out could be told it is outside the lesson. Not observed; not measured.

**Rebuilt:** the six coach pages (`ai-in-data/ai-in-data-l04-coach/` to `-l14-coach/`, byte-identical to `Practice Studio/dist/*__coach-live/`), and the pack for Talia: `/Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities/ai-in-data/AIID-coach-pack-for-Talia.md` and `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/AIID-coach-pack-for-Talia.docx` (final; it now says what changed on 6 Dec and why).

**The L14 question on the live address, after the push:** asked on 6 Dec 2026 at https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-selfstudy-kit/ , Start screen, after the push. Replies, word for word:

> **Q:** What is the difference between Hold and Escalate in this lesson?
> **Coach:** Hold appears in M10: you hold when an open item could expose a person or act without approval. Escalate is named in the M10 game but not on this opener screen. Want to start the audit here?

> **Q:** Where in the lesson does Escalate come?
> **Coach:** Escalate shows up in M10, in the final game "Release, Hold or Escalate." It is not on this opener screen. Want to begin the audit here first?

> **Q (asked again, for the token measurement):** What is the difference between Hold and Escalate in this lesson?
> **Coach:** Those come from M10, not this opener screen. Hold means stop before release; the game "Release, Hold or Escalate" is where you work through the three. Shall we start the audit here first?

Before the fix the same question got "Escalate is not a term used here". Now it names where the term comes (M10, her game) and does not say the lesson leaves it out. It gives no answer to the game.

## 3. Unit numbers in the L5, L7, L9 packs: not changed (her material)

The eight-unit roadmap in the L5, L7, L9 reflection packs ("Unit 1 Foundations of AI and Data (L1-2) · ... · Unit 5 Recurring work and AI assistants (L10-11) · ... · Unit 8 Final project (L16)") is Talia's: it is the roadmap slide of her own Lesson 1 deck (`Lesson_01/EN-AI-DATA-01-Lesson-Presentation.pptx`; also in her Lesson 2 and 3 decks), word for word. Per the handoff it stays. For Cowork's question to Talia, her own material numbers units three ways:

| Her deck | Says |
|---|---|
| Lesson 1 (and 2, 3): roadmap slide | eight units: L5-6 Unit 3, L7-9 Unit 4, L10-11 Unit 5, L12-13 Unit 6, L14-15 Unit 7 |
| Lesson 5 (`EN-AI-DATA-05-Lesson-Presentation-v5.pptx`) | "Unit 2 · Data Preparation and Business Rules" |
| Lessons 7 and 9 | "Unit 3 · AI-Assisted Analysis, Synthesis and Research" |
| Lessons 11 and 13 | "Unit 4 · Recurring Data Work, Assistants and Automation" |
| Lesson 15 | "Unit 5 · Agents, Governance and Communication" |

The same roadmap also sits in the L1, L2, L3 reflection packs and the S01, S02 practices (not in the handoff; not changed).

## 4. Enablement record

Rows 144 to 149 (English) and row 7 (Hebrew) in `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Practice Studio - Compliance/Live AI Coach - Per-Center Enablement Record.md`, one per live reflection. Date = the first commit on `origin/main` in which the page has `LIVE = {"enabled": true`, marked "date from git log":

| Lesson | Date | Commit |
|---|---|---|
| L1, L2 | 2026-09-14 | `5eb36a78` ("Fixed simple CGC practice.") |
| L3 | 2026-10-01 | `2f598f5a` |
| L5, L7, L9 | 2026-12-02 | `ff0ab3aa` |

Model: the Worker default `claude-opus-4-8` (live Worker 2b349d20, read 6 Dec); which model was in force on the earlier dates is not recorded. Cap: 25,000 tokens per session (the page's own cap; Worker 60,000). The approval at each go-live is not recorded, so the rows say so. Hebrew row 5's note ("no rows here") now points to row 7. Backup of the record before the change: scratchpad only.

## Embed codes

Rise "AI in Data V2" (version B kits, new `?v=`; ratio and height unchanged, 1280:720):

Lesson 10:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l10-selfstudy-kit/?v=20261206-1641" title="Lesson 10 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 12:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l12-selfstudy-kit/?v=20261206-1641" title="Lesson 12 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Lesson 14:
```html
<div style="position:relative;padding:56.250% 0 0 0;"><iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-selfstudy-kit/?v=20261206-1641" title="Lesson 14 mission guide on the self-study kit" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
```

Rise "AI in Data V1" (version A guides, new heights, full screen allowed as L4, L6, L8):

Lesson 10 (was 23430):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l10-mission-guide/?v=20261206-1641" title="Lesson 10 mission guide" width="100%" height="23977" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```

Lesson 12 (was 18499):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l12-mission-guide/?v=20261206-1641" title="Lesson 12 mission guide" width="100%" height="18773" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```

Lesson 14 (was 27060):
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l14-mission-guide/?v=20261206-1641" title="Lesson 14 mission guide" width="100%" height="27644" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```

Heights: `node tools/measure-states.mjs guide <folder>` (headless Chrome, every part open, every option clicked; widths 560 / 760 / 820 / 1000; tallest + 16). L10 23961 at 560 px (1000 px: 18634), L12 18757 (15806), L14 27628 (23312). The players add about 274 px each at 560 px. The Vimeo players do not load in this measure (outside requests are blocked); their box is a fixed 16:9, so the height does not depend on them.

All six codes are in `~/Downloads/Wawiwa - Practice Embed Codes.html` (`npm run pages` printed "also refreshed in /Users/doryerushalmi/Downloads").

## Tests

| Test | L10 | L12 | L14 |
|---|---|---|---|
| parity | PASS 343/343 | PASS 321/321 | PASS 549/549 |
| `npm run check` | passed | passed | passed |
| `node tests/fit-report.mjs` | every page fits in 536 px | same | same |
| `npm run walk` | passed, 356 checks (run alone; in the parallel run the known full-screen line failed) | passed, 313 | passed, 434 |
| `npm run test:fit` | passed, 1,724 | passed, 1,672 | passed, 1,924 |
| `npm run test:scorm` | passed, 353 | passed, 309 | passed, 430 |
| `npm run check:overflow` | 363 states, 0 problems | 336, 0 | 441, 0 |
| `npm run test:review` | known kit fail: thumbnails 61 of 74 | 60 of 73 | 64 of 80 |

| Coach test | L4 | L6 | L8 | L10 | L12 | L14 |
|---|---|---|---|---|---|---|
| `node tools/test-coach.mjs` | passed | passed | passed | passed | passed | passed |
| `node tools/test-coach-live.mjs` | passed alone (first run: the known Escape lines) | passed | passed alone (first run: the known Tab line) | 1 known fail, review mode only (the review bar covers the button; Noy) | passed | passed |

## Not measured

- The films inside Rise, on a phone, with a screen reader; whether Rise keeps the full-screen attribute.
- The new coach rule in a real conversation beyond the three live questions on the L14 Start screen (section 2); the other five coaches were tested by test-coach and test-coach-live only.
- The lesson map's token cost in L4, L6, L8, L10, L12 (measured in L14 only).
- The other three chat packs with the old sentence (dm-m2l2, eai-m1l4, nfp): not tested.
- Fonts on Windows (Segoe UI): measured on a Mac.

## Open for Dor and Cowork

- Talia: the L10 Start and Mission 1 placeholders (no film); the L12 line "Optional video: Topic: Where the Human Goes."; the unit numbers (table above); her read of the updated coach pack.
- Dor: whether to add the rule to dm-m2l2, eai-m1l4 and nfp.
- Cowork: the six new codes in Rise.

## Where it is saved

- wawiwa-activities (main): `0c43d01`: version A pages, the three kits with their films, six coach pages, `tools/aiid-lesson-map.py`, `tools/make-aiid-coach-pack.py`, the pack md, this file, the handoff renamed. Pushed by Dor on 6 Dec.
- Practice Studio (main): `53ac0f7`, the six packs, their built pages, the template. Pushed by Dor on 6 Dec.
- wawiwa-video (main): `6ddc7c6` (merge of `content/aiid-l10-l14-hope`, no conflict; it brings `f96240f` EAI M3 es-MX rows and `2ea02ec` Spanish with it) and `9b15024` (the new heights). Committed in a temporary worktree; the checkout stays on `content/aiid-l10-l14-hope`. Pushed by Dor on 6 Dec.
- wawiwa-activities (main), after the push: one more commit with this file only (the live replies and the token cost). Not pushed yet:

```bash
git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```

- Drive (not git): the Enablement Record rows; `AIID-coach-pack-for-Talia.docx`.

Push of the main work (done by Dor on 6 Dec):

```bash
git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Practice Studio" push origin main && git -C "/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video" push origin main content/aiid-l10-l14-hope && git -C /Volumes/WawiwaPRO-G40/Wawiwa/GitHub/wawiwa-activities push origin main
```
