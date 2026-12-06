# Parity report: Lesson 6 Mission Guide (Talia) against the kit lesson (version B)

Written by `tests/parity.py` on 2026-12-06. Source: `ai-in-data/ai-in-data-l06-mission-guide/index.html`. Content: `content/l06.json`.

**Result: PASS.** 0 misses.

| Check | Result |
|---|---|
| Source text nodes carried, in the source's order | 402 of 402 |
| Learner strings in the content that are not hers (and not kit interface, and not the coach tips below) | 0 |
| Coach tips: OURS, not hers (listed below) | 11 different lines on 72 screens |
| Her diagrams, her own markup unchanged | 1 of 1 |
| Questions with a key, scores | none in her guide, none in the lesson |
| Version A page against Talia's original student file | the same 412 text nodes, except: only in her original ['Optional video: coming soon.', 'Optional video: coming soon.']; only in version A ['Optional video:'] |
| Taken out with Talia's approval, 5 Dec 2026 (both versions; lesson.json removedByTalia) | "Optional video: coming soon." (Mission 8, Go Deeper, section R8 The Charts That Tell The Truth) |

## What is in the content beside her text nodes, and why

**Her own lines repeated as a heading (22).** A part that takes more than one screen shows its part name and its minutes again on each screen. No new words.

- "Try" x 7
- "· 14 min" x 7
- "Go Deeper" x 2
- "· optional" x 2
- "Retrieval" x 1
- "· 3 min" x 1
- "Apply" x 1
- "· 3.5 min" x 1

**Put together from her words by a rule (88).**

- the step name in the bar: her own pill for the section (Start, M1 .. Close) or her part name: Apply x 9; Check x 9; Close; Go Deeper x 9; Learn x 9; M1; M2; M3; M4; M5; M6; M7; M8; M9; Readiness Check; Retrieval; Start; Try x 9
- a page of a section's own text, under the section's name (her heading without its minutes or its label): Close; Start Here
- a button for a file she names in bold on the same screen: S06-Capstone-Entry-6-Instructions-v4.2.docx; S06-Metric-Review-Board-v4.html; S06-Practice-B-Extension-v4.xlsx; S06-Practice-Workbook-v4.xlsx x 8; S06-Prompt-Library-v4.docx x 8; S06-Reference-R1-R9-v4.docx x 9
- one line of hers shown in two places: her header line (her course name over the title, the rest under it); her section heading on the opener ("Start Here" and "5 min"; "M1" and "Decision Before Data"); her part line ("Try · 8 min": the name as the heading, the minutes as the chip beside it, without the dot).
- chapter names in the menu: her section headings (without the minutes); the bar and the menu line: her header.

**Kit interface strings (268, `content.ui`).** Buttons, the bar, the menu, the film player (Previous, Next, Close, Captions, Transcript and so on). Not lesson content; none is shown inside her text.

## The coach: ours, not hers (live for learners: Talia allowed it, 5 Dec 2026)

The coach is not part of Talia's guide. Talia allowed it for learners (her email, 5 Dec 2026; Dor approved 6 Dec); its texts are ours and she reviews them (`ai-in-data/AIID-coach-pack-for-Talia.md`). In the lesson it is the round button in the bar; nothing of it is shown inside her pages. Two things are ours:

- **The live coach page** (`kit.json` coach.url: https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-coach/), framed in the coach panel. Its prompt, grounding pack and screen notes were written from her guide (Practice Studio, `activities/aiid-l06-coach`).
- **11 offline tips** (`planning/coach.json`), shown only when the live page does not answer, as the reply to the chip "What do I do here?":
  - "Do this task yourself first, one step at a time. The mission checks it with you afterwards." x 22
  - "A new part of the lesson starts here. Press Next for its first step." x 11
  - "Answer in your own words first. Then open the answer and compare it with yours." x 11
  - "Read this page at your own pace. It names the ideas this mission works with." x 10
  - "This reading is optional. The button downloads the reference document." x 9
  - "Read the real run and answer each pause yourself first. Then open the answer and compare." x 3
  - "This page closes the lesson. Finish what it asks, then see what comes next." x 2
  - "This lesson runs from Start Here through nine missions to Close. Press Start the lesson to begin." x 1
  - "Open the game with the button and play it here. It reviews only what this mission taught." x 1
  - "The film is optional. Press play to watch it, or go on with Next." x 1
  - "This line is for when you are stuck. If you are not, go on with Next." x 1

## Source text not carried, with why

**Her page's own navigation (11 labels).** The kit's bar, chapter menu, Previous and Next take their place: "Start"; "M1"; "M2"; "M3"; "M4"; "M5"; "M6"; "M7"; "M8"; "M9"; "Close".

Everything else on her page is in the content.
