# HANDOFF 6 - EAI Module 7 practice pages, 2 new (29 Nov 2026)

Written by Claude (Cowork) for Claude Code. Dor asked (29 Nov 2026): build EAI Module 7 the way Module 2 was built, and send the SME
round 1 including the interactive practice pages. Cowork built and tested both pages outside git. Your job is only to copy, register,
commit. No content or engine change.

## 1. Copy 2 folders
From: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/outputs/eai_m7/practice_pages/`
To:   `enterprise-ai-implementation/` in this repo (same folder names).

```bash
SRC="/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/outputs/eai_m7/practice_pages"
for k in class home; do
  mkdir -p enterprise-ai-implementation/eai-m7l1-$k
  cp "$SRC/eai-m7l1-$k/index.html" enterprise-ai-implementation/eai-m7l1-$k/index.html
done
```

md5 (first 12) to check after copying: eai-m7l1-class 5e58f5b8ca99, eai-m7l1-home 43195a9dc707.

## 2. Register in deliverables.json
File: `/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/wawiwa-video/deliverables.json`, array `practices`,
right after the `eai-m5l7-home` entry. Same shape as the M5 entries:
`{"folder", "title", "code": null, "section": "Enterprise AI Implementation Specialist (EAI)", "url", "embedHeight", "superseded": false}`.
url = `https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/<folder>/`

embedHeight measured by Cowork at widths 1000 and 760, taller + 16 (`Curriculum/outputs/eai_m7/practice_pages/_qa_29nov.json`):

| folder | title | embedHeight |
|---|---|---|
| eai-m7l1-class | From Launch to Adoption: Class Practice | 4554 |
| eai-m7l1-home | From Launch to Adoption: Home Practice | 3929 |

Then in wawiwa-video: `npm run pages`, and check it prints `also refreshed in ...`.

## 3. Checks
- `grep -c "eai-m5\|Module 5\|n8n\|Agent Portfolio" enterprise-ai-implementation/eai-m7l1-*/index.html` = 0 for both files.
- `grep -c "function tickCount(task)"` = 1 in both files.
- Cowork already ran `Curriculum/outputs/eai_m7/practice_qa.js`: every coach button (empty, weak, good answer), personal path,
  Save as PDF; 0 JS errors.

## 4. Commit (two repos)
- wawiwa-activities: `EAI M7: 2 practice pages (class + home, L1), draft for SME review`
- wawiwa-video: `EAI M7: register 2 practice pages`
Then Dor pushes both in GitHub Desktop. The pages are not in Rise yet (Rise comes after SME approval); the live URLs are what the
SME opens in round 1. Rename this file to HANDOFF-done-<date>.md when done.

## Source
Generator: `Curriculum/outputs/eai_m7/make_m7_pages.py` (spliced on eai-m5l7-class: same CSS, coach engine, proxy, PII redactor).
Content: `Curriculum/outputs/eai_m7/m7_content.py`, the single source of the whole module. Ledger CL-030.
