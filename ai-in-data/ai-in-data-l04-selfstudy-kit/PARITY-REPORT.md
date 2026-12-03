# Parity report: Lesson 4 Mission Guide (Talia) against the kit lesson (version B)

Written by `tests/parity.py` on 2026-12-03. Source: `ai-in-data/ai-in-data-l04-mission-guide/index.html`. Content: `content/l04.json`.

**Result: PASS.** 0 misses.

| Check | Result |
|---|---|
| Source text nodes carried, in the source's order | 664 of 664 |
| Prompts and verbatim replies, character for character | 15 of 15 |
| Learner strings in the content that are not hers (and not kit interface, and not the coach tips below) | 0 |
| Coach tips: OURS, not hers (a test; listed below) | 12 different lines on 93 screens |
| Lines of her script carried (sort rows, classes, her feedback lines) | 18 sort strings, 4 classes, 8 interface lines |
| Lines of her sorting board NOT shown (the sort is the kit's; listed below, for Talia) | 5 |
| Quiz keys (right option of each question) | 13 of 13 the same |
| Count answers | the same: 1, 5, 32, 14, 47, 8 |
| Version A page against Talia's original student file | the same 695 text nodes, except: only in her original ['Video link will be added here.', 'Video link will be added here.']; only in version A nothing |

## What is in the content beside her text nodes, and why

**Her own lines repeated as a heading (81).** A part that takes more than one screen shows its part name, minutes and heading again on each screen; a quiz shows its name on every question. No new words.

- "Learn" x 11
- "3 min" x 11
- "Check" x 8
- "Try" x 7
- "10 min" x 7
- "4 min" x 4
- "6 min" x 4
- "Replay 2 · The Hardest Step" x 4
- "Replay 1, Part 2" x 3
- "Mini Quiz 1" x 3
- "Start Quiz" x 2
- "Replay 1 · Clean This" x 2
- "5 min" x 2
- "Mini Quiz 2" x 2
- "Mini Quiz 3" x 2
- "Close" x 2
- "Task 2 · Find the Damage" x 1
- "Sort six real changes" x 1
- "Task 3 · Spec First" x 1
- "Send a Profile, Not the Records" x 1
- "22 min" x 1
- "Task 5 · Stage 2: Apply to Batch A" x 1
- "Task 9 · Package Skill 3" x 1

**Put together from her words by a rule (101).**

- her pager line (script: 'Before Mission 1' / 'Mission ' + n + ' of 9'): Before Mission 1; Mission 1 of 9; Mission 2 of 9; Mission 3 of 9; Mission 4 of 9; Mission 5 of 9; Mission 6 of 9; Mission 7 of 9; Mission 8 of 9; Mission 9 of 9
- the step name in the bar: the first words of her part or task name: Check x 7; Close; Game x 2; Go deeper x 7; Learn x 8; Level Up; Mission 1; Mission 2; Mission 3; Mission 4; Mission 5; Mission 6; Mission 7; Mission 8; Mission 9; Pause point; Replay 1; Replay 1, Part 2; Replay 2; Task 1; Task 2; Task 3; Task 4; Task 5; Task 6; Task 7; Task 8; Task 9; Try x 2; Video 1; Video 2
- her card counter (script: k + ' of ' + n): 1 of 2 x 4; 1 of 3 x 4; 2 of 2 x 5; 2 of 3 x 4; 3 of 3 x 4
- a button for a file she names in bold on the same screen: EN-AI4D-04-Activity-Change-It-Or-Not.html; EN-AI4D-04-Activity-Where-Is-The-Failure.html; EN-AI4D-04-Capstone-Entry-4-Instructions.docx; EN-AI4D-04-Practice-Workbook.xlsx x 4; EN-AI4D-04-Prompt-Library.docx; EN-AI4D-04-Reference-Card.pdf; EN-AI4D-04-Reference-Document.docx x 9
- chapter names in the menu: her mission number and her mission title ("1 · What Comes Back? Find the Damage"); the bar and the menu line: her header.

**Kit interface strings (268, `content.ui`).** Buttons, the bar, the menu, the film player (Previous, Next, Close, Question 1 of 3, Captions, Transcript and so on). Not lesson content; none is shown inside her text.

## The coach: ours, not hers (a test, Dor 3 Dec 2026)

The coach was switched on to check version B. It is not part of Talia's guide and she has not approved it. In the lesson it is the round button in the bar; nothing of it is shown inside her pages. Two things are ours:

- **The live coach page** (`kit.json` coach.url: https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-coach/), framed in the coach panel. Its prompt, grounding pack and screen notes are a test draft written from her guide (Practice Studio, `activities/aiid-l04-coach`).
- **12 offline tips** (`planning/coach.json`), shown only when the live page does not answer, as the reply to the chip "What do I do here?":
  - "Read this page at your own pace. Its rule, if it has one, is the part to remember." x 23
  - "Do this task yourself first, one step at a time. The mission checks it with you afterwards." x 14
  - "Pick the option you would defend. If it is not right, read it again and try another." x 13
  - "Read the real conversation and answer the pause question yourself. Then open the expected answer and compare." x 12
  - "A new mission starts here. Press Next for its first step." x 10
  - "This reading is optional. The button downloads the reference document." x 8
  - "Do what this page asks in your own workbook before you go on." x 5
  - "Pick a class for each change with your own judgment first. Then check your choices." x 2
  - "Open the game with the button and play it here. It reviews only what this mission taught." x 2
  - "The film is optional. Press play to watch it, or go on with Next." x 2
  - "This lesson cleans one register in nine missions. Press Start the lesson to begin." x 1
  - "Take the break. Make sure run 1 is recorded before you go on." x 1

## Source text not carried, with why

**Her sorting board's own lines (5): for Talia to approve.** Dor, 3 Dec 2026: where her guide has an interaction that the kit's library has too, use the kit's. So her sorting board ("Sort six real changes") is the kit's card sort: her six changes are the cards, her four classes are the piles, her reason is on each card. The kit's sort has its own interface lines (Check; "The wrong ones went back. Place them again, then Check."; "Here are the right places."; "Every card is in its place.") and its own rule (two Checks: after the first, the right cards stay and the wrong ones go back to the deck; after the second, every card is shown in its right pile with her reason). These lines of her widget are therefore not shown:

- "Choose a class"
- "Yes. "
- "Not quite. "
- "{ok} of 6 match. Read the reason under each row, then read the Learn cards below."
- "Check my sort"

**The source page's own navigation (30 labels).** The kit's bar, chapter menu, Previous and Next take their place: "Start" x 1; "1" x 1; "2" x 1; "3" x 1; "4" x 1; "5" x 1; "6" x 1; "7" x 1; "8" x 1; "9" x 1; "Back" x 10; "Next" x 9; "Next mission" x 1.

Everything else on her page is in the content.
