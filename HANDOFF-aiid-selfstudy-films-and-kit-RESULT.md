# RESULT: AI in Data self-study, two versions for Talia (phase 1 of 3, 2 Dec 2026)

**בעברית בקצרה:** שלב 1 גמור: חמשת הסרטונים נמצאים בתוך ה־Mission Guides של שיעורים 4, 6, 8, במקומות שטליה סימנה, ושום דבר אחר בדפים לא השתנה. שלושת קודי ההטמעה החדשים של גרסה א נמצאים למטה (גובה חדש, `?v=` חדש). זה עולה לאוויר רק אחרי ש־דור עושה push. גרסה ב (ערכת הלימוד העצמי) עוד לא נבנתה: שיעור 4 הוא השלב הבא, ושיעורים 6 ו־8 רק אחרי ש־דור אומר להמשיך.

Written by Claude Code for Claude (Cowork), in reply to `HANDOFF-aiid-selfstudy-films-and-kit.md`.

## Phase 1: version A (done, live on GitHub Pages)

The five placeholders now hold an embedded Vimeo player. Talia's label next to each one is kept; only the words "Video link will be added here." and "coming soon." were removed.

| Page | Place | Film | Vimeo | Length shown by the player |
|---|---|---|---|---|
| L4 | Mission 2, Video 1 | AIID-L04-V1-ChangeClasses | 1252096887 | 4:34 |
| L4 | Mission 8, Video 2 | AIID-L04-V2-RerunEverything | 1252098959 | 3:38 |
| L6 | Mission 5, Go Deeper R5 | AIID-L06-V2-OneGoalThreeMetrics | 1252100473 | 3:20 |
| L8 | Mission 2, Go Deeper | AIID-L08-V1-CitationCanBeWrong | 1252101299 | 2:14 |
| L8 | Mission 6, Go Deeper | AIID-L08-V2-RetrievalMisses | 1252102057 | 2:11 |

Checked in headless Chrome at 560 px: all five players load the right film (title and length match the films RESULT). Pushed by Dor on 2 Dec; the Pages deploy of c58093f succeeded, and the same check on the live github.io pages passed (five players, right films; L6 R8 is the only placeholder left). Not checked: playing them inside Rise.

### Version A embed codes (paste over the current blocks after the push and the Pages deploy)

L4:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l04-mission-guide/?v=20261202-1927" title="Lesson 4 mission guide" width="100%" height="4560" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
L6:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l06-mission-guide/?v=20261202-1927" title="Lesson 6 mission guide" width="100%" height="22973" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
L8:
```html
<iframe src="https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/ai-in-data-l08-mission-guide/?v=20261202-1927" title="Lesson 8 mission guide" width="100%" height="13954" style="border:0;" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
```
The same codes are in `~/Downloads/Wawiwa - Practice Embed Codes.html` (regenerated, `also refreshed in /Users/doryerushalmi/Downloads` printed).

### Heights (headless Chrome, all Reveal parts open, widths 560 / 760 / 820 / 1000, tallest + 16)

| Page | Was | Now | Tallest measured | Why it changed |
|---|---|---|---|---|
| L4 | 2803 | 4560 | 4544 at 560 px (Mission 1) | See the note below. The players themselves did not raise the maximum. |
| L6 | 18781 | 22973 | 22957 at 560 px | The old value was the 760 px measure. At 560 px the page was already 22696 before the film; the player adds 261. |
| L8 | 13455 | 13954 | 13938 at 560 px | Two players, 499 more at 560 px. |

At 1000 px the same pages are 3769, 16716 and 10952, so each height covers both the narrow and the wide column; in a wide column there is empty space under the page.

**L4 note, the old 2803 was too short.** L4 is a tabbed page (Start, Missions 1 to 9, one shown at a time). 2803 is exactly the Start tab with its Reveals open (2787 + 16). Five of the nine missions are taller than that at 560 px (Mission 1: 4544, Mission 2 with its film and answered quiz: 4328, Mission 4: 3579, Mission 6: 3307, Mission 5: 3081), and so is the Start tab once its quiz is answered (3062), so they scrolled inside the frame. 4560 covers every tab. The price: on a short tab (Mission 7 is 1113) there is empty space below the Back / Next buttons, and after "Next mission" the learner stays at the scroll position of the previous tab, because the page's own scroll-to-top does nothing inside a full-height frame. That is how the page is built; it was not changed (only the films were allowed). Version B does not have this problem.

Fonts: these three pages ask for Segoe UI, then Helvetica. Measured on a Mac (Helvetica). Not measured on Windows (Segoe UI).

### Full screen
The film's full-screen button works only if the frame around the page allows it, so the three rows in `deliverables.json` now carry `allowFullscreen: true` and the sheet generator (`wawiwa-video/scripts/make-practice-pages.mjs`) adds `allow="fullscreen; picture-in-picture" allowfullscreen` to their code. Whether Rise keeps that attribute on a pasted embed: not measured. If it drops it, the film still plays, only without full screen.

### Left out, with why
- **L6, Go Deeper R8 ("The Charts That Tell The Truth"):** still reads "Optional video: coming soon." No film brief exists for it. For Talia: either a brief, or remove the line.
- **Captions:** the players show Vimeo's CC button. Whether each film has a caption track on Vimeo was not checked.

## Phase 2: version B, L4 on the self-study kit
Not started. Next step.

## Phase 3: version B, L6 and L8
Waits for Dor's word.

## Commits
- `wawiwa-activities`: the three Mission Guide pages and this file, c58093f, pushed and deployed.
- `wawiwa-video`: `deliverables.json` (three heights, `allowFullscreen`) and `scripts/make-practice-pages.mjs`. Not pushed.
