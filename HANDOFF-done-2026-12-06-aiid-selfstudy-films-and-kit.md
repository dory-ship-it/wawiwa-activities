# HANDOFF: AI in Data self-study, two versions for Talia (2 Dec 2026)

**בעברית בקצרה:** שתי גרסאות ללימוד העצמי של שיעורים 4, 6, 8. גרסה א: ה־Mission Guides של טליה כמו שהם, ורק מכניסים את הסרטונים במקומות שהיא סימנה. גרסה ב: אותו תוכן בדיוק, מילה במילה ובאותו סדר, אבל בממשק של ערכת הלימוד העצמי שלנו (`_selfstudy-kit`, התבנית של נוי מ־EAI ו־DM): מסך אחרי מסך, במקום עמוד גלילה ארוך. טליה תשווה בין השתיים ותאשר לפני שעולה. Cowork בונה את Rise. דור עושה push.

Written by Claude (Cowork) for Claude Code in this repo.

## Talia's condition (her words, 2 Dec, binding)
"מאשרת לבנות את מדריכי המשימות בעיצוב שלכם, בתנאי שהטקסט, השאלות, התשובות, הסדר והמספרים נשארים בדיוק כמו שהם, ושאני מאשרת לפני שזה עולה. אם בזמן הבנייה תרצו לשנות משהו בתוכן, תעבירו אליי."
Her question: can the learner click a file name and get that file? Version B must answer yes.

## Sources
- Version A pages (already live, this repo): `ai-in-data/ai-in-data-l04-mission-guide/`, `-l06-mission-guide/`, `-l08-mission-guide/`; games `ai-in-data-l04-change-it-or-not/`, `-l04-where-is-the-failure/`, `-l06-metric-review-board/`, `-l08-publish-check-hold/`.
- Student files (Wawiwa-template copies, the only allowed source): `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/Lesson_0N/1-Student/` and `.../Lesson_0N/6-Capstone/`. Never 2-Instructor, 3-Instructor-Demos, 5-Quiz, or any KEY file.
- Films: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video/HANDOFF-aiid-selfstudy-films-RESULT.md` (Vimeo id, h=, length) and the rendered files in wawiwa-video. If the RESULT file is not there yet, do Part 2 first with the film screens as marked slots, and come back to the films.

## Part 1: version A, films into the Mission Guides (only change allowed)
Replace each placeholder with an embedded Vimeo player of its film. Nothing else in the page changes.
| Page | Placeholder (exact text) | Film |
|---|---|---|
| L4 | Mission 2: "Video link will be added here." | AIID-L04-V1-ChangeClasses |
| L4 | Mission 8: "Video link will be added here." | AIID-L04-V2-RerunEverything |
| L6 | Mission 5, Go Deeper R5: "Optional video: coming soon." | AIID-L06-V2-OneGoalThreeMetrics |
| L8 | Mission 2 Go Deeper: "Optional video, Why a Citation Can Still Be Wrong: coming soon." | AIID-L08-V1-CitationCanBeWrong |
| L8 | Mission 6 Go Deeper: "Optional video, Why Retrieved Documents Still Miss Things: coming soon." | AIID-L08-V2-RetrievalMisses |
L6 has a second placeholder (Go Deeper R8, "The Charts That Tell The Truth"): no film brief exists for it. Leave it and list it in the RESULT.
Re-measure the three guides (all sections open) the way wawiwa-video commit df1d53d did for the narrow Rise column (560 px), since the players add height. Give one height per page that covers both, new `?v=`, updated rows in `wawiwa-video/deliverables.json`.

## Part 2: version B, the same three lessons on the self-study kit
New folders: `ai-in-data/ai-in-data-l04-selfstudy-kit/`, `-l06-selfstudy-kit/`, `-l08-selfstudy-kit/`, each a kit lesson (`npm run kit:sync`, kit 0.2.3, profile `eai`; do not add a profile). Read `_selfstudy-kit/README.md` and `CATALOG.md` first.
Rules:
1. **Every word stays.** Every sentence, question, option, answer, feedback line, number and file name of the Mission Guide is in the content JSON, in her order. Split long text over more screens; never shorten or reword. Where a screen goes over its word budget, set `words: { max, why: "SME text kept verbatim (Talia's condition)" }`.
2. **Nothing of ours added.** No coach (no `coach.url`, no tips), no new examples, labels, questions or taglines. Only the kit's UI strings (Next, Back, menu, etc.). If a kit screen type needs a field she did not write, choose a screen type that does not need it.
3. **Her structure becomes the chapters:** Start Here, Missions 1..N, Close (L6/L8: M1..M9 / M1..M8 + Close). Her mini quizzes become choice/decision screens with her exact options, correct answer and feedback; her Reveal parts become reveal steps; her tasks that send the learner to the workbook become handoff screens.
4. **Her games, unchanged,** at the exact point her guide sends the learner (L4 Mission 2 and Mission 6, L6 Mission 5, L8 Mission 5), using the live game pages of this repo. If the kit has no screen type for a framed page, add one lesson template (in the lesson's `templates/`, not in the kit).
5. **Files clickable:** at each point the guide names a file in bold, a download button for that exact file (file name unchanged), copied from the sources above into the lesson's `assets/files/`. Files her guide names that are not in the student folders (`EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx`, `EN-AI4D-04-Submission-Brief.docx`, `SKILL.md`): no button, list them in the RESULT.
6. **Films** as the kit's video screen at Talia's places (table in Part 1), with captions.
7. **Parity check (gate):** a script that extracts every text node of the source Mission Guide and proves each appears in the lesson's content JSON, in order, and that the content holds no learner text outside the source plus kit UI strings. It must pass with zero misses. Save its report in the lesson folder.
8. Run every kit test (`check`, `test-fit`, `check-overflow`, `walk`, `states`). Stage 16:9: Rise shows it in its 16:9 embed box.

**Phases (Dor, 2 Dec: Talia must see version A today):**
1. Part 1 only. The films must already be on Vimeo (wawiwa-video `deliverables.json`, `vimeo` filled by the Publish to Vimeo run). If they are not, stop and say so. Commit, write the version A codes in the RESULT file, stop. Dor pushes.
2. Part 2, L4 only. Commit, stop and report.
3. L6 and L8, only after Dor says to continue.

## Output, commit
- `HANDOFF-aiid-selfstudy-films-and-kit-RESULT.md`: per lesson the version A embed code (new height, ?v=), the version B embed code (measured), the review link (`?review=1`) for Talia's approval, the parity report path, and anything left out with why.
- Rows in `wawiwa-video/deliverables.json`, `npm run pages`.
- `git commit --only` the new and changed folders. Never a bare commit. Dor pushes.
- Do not touch Rise. Cowork pastes the codes: version A into the current AI in Data course, version B into a copy of it, so Talia can compare.
When done, rename this file to `HANDOFF-done-<date>-aiid-selfstudy-films-and-kit.md`.
