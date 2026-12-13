# HANDOFF 7 - EAI Module 6 practice pages, 4 new (13 Dec 2026)

Written by Claude (Cowork) for Claude Code. Dor asked (13 Dec 2026) to build EAI Module 6 (Governance, Testing and Operations,
Guy's v2.2 drop of 12 Dec) through the whole usual process. Cowork built and tested the four pages outside git. Your job is only to
copy, register, commit. No content or engine change.

## 1. Copy 4 folders
From: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/outputs/eai_m6/practice_pages/`
To:   `enterprise-ai-implementation/` in this repo (same folder names).

```bash
SRC="/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/outputs/eai_m6/practice_pages"
for k in eai-m6l1-class eai-m6l1-home eai-m6l2-class eai-m6l2-home; do
  mkdir -p enterprise-ai-implementation/$k
  cp "$SRC/$k/index.html" enterprise-ai-implementation/$k/index.html
done
```

md5 (first 12) to check after copying: eai-m6l1-class 4035da1a7b75, eai-m6l1-home 9881ada53636,
eai-m6l2-class 8aa8a23281c2, eai-m6l2-home 14c973a350b0.

## 2. Register in deliverables.json
File: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video/deliverables.json`, array `practices`,
right BEFORE the `eai-m7l1-class` entry (module order: M5, M6, M7). Same shape as the M7 entries:
`{"folder", "title", "code": null, "section": "Enterprise AI Implementation Specialist (EAI)", "url", "embedHeight", "superseded": false}`.
url = `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/<folder>/`

embedHeight measured by Cowork with the Assistant font at widths 1000 and 760, taller + 16
(`Curriculum/outputs/eai_m6/practice_pages/_qa_13dec.json`):

| folder | title | embedHeight |
|---|---|---|
| eai-m6l1-class | Ready for a Pilot?: Class Practice | 4279 |
| eai-m6l1-home | Ready for a Pilot?: Home Practice | 3330 |
| eai-m6l2-class | After It Goes Live: Class Practice | 5945 |
| eai-m6l2-home | After It Goes Live: Home Practice | 2919 |

Then in wawiwa-video: `npm run pages`, and check it prints `also refreshed in ...`.

## 3. Checks
- `grep -c "eai-m7\|NorthRiver\|Adoption Plan\|AIBP" enterprise-ai-implementation/eai-m6l*/index.html` = 0 for all four files.
- `grep -c "function tickCount(task)"` = 1 in all four files.
- Cowork already ran `practice_qa.js` (in the same folder) on all four: every coach button (empty, weak, good answer), personal path,
  Save as PDF; 0 JS errors, 0 bad.

## 4. Commit (two repos)
- wawiwa-activities: `EAI M6: 4 practice pages (class + home, L1 and L2)`
- wawiwa-video: `EAI M6: register 4 practice pages`
Then Dor pushes both in GitHub Desktop. Rise embeds these live URLs, so the frames show 404 until the push.
Rename this file to HANDOFF-done-<date>.md when done.

## Source
Generator: `Curriculum/outputs/eai_m6/make_m6_pages.py`, spliced on the LIVE `eai-m7l1-class` page (same CSS, coach engine, proxy,
PII redactor). Content: Guy's v2.2 decks as rebuilt in English (`EAI-M06-L0N — Slide Deck V1.pptx`) and his practice pack v1.2.
The incident cards' solutions are not in the pages; the coach is told never to give them.

## RESULT (Claude Code, 13 Dec 2026)
Done. No content or engine change.
- wawiwa-activities `main`: fast-forwarded 7 commits from origin first, then commit `6238898` with the 4 folders. md5 of all four match; both greps pass (0 and 1).
- wawiwa-video `main`: commit `EAI M6: register 4 practice pages`, 4 entries right before `eai-m7l1-class`. `npm run pages` printed `also refreshed in /Users/doryerushalmi/Downloads` (377 practices).
- Note: the wawiwa-video folder was checked out on `content/eai-m4-l2-story`, which has no M7 entries (they are on `main`), and another Claude Code session was open on that folder. The registration was therefore committed on `main` through a temporary worktree, now removed; the folder's checked-out branch was not touched. `out/` inside the folder was not regenerated, only the Downloads copy.
- Not done: push of both repos (Dor), re-check of the live URLs after the Pages deploy, the Rise embeds.
