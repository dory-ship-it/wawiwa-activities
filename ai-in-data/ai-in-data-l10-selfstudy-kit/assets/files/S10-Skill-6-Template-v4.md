---
name: Skill 6 Recurring Report
description: Refresh a monthly recurring report from new raw data, check it, and decide SEND or HOLD.
---

# Skill 6 Recurring Report

## Use when
- A new month of data has arrived and the recurring report must be refreshed.

## Owner
[Your name and role]

## Version
[1.0 and the date]

## Inputs
- Raw tab: every month pasted under the last row. Never edited.
- Clean tab: converts text numbers and shows REVIEW for unknown values.
- The previous month's results.

## Steps
1. Paste the new month under the last Raw row.
2. Check Clean for text numbers and REVIEW rows.
3. Check every range is open at the end.
4. Test each KPI on a known value and a second path.
5. Compare both months.
6. Apply Rule 1 (empty or zero means HOLD) and Rule 2 (Received changes by more than [limit] percent means HOLD).
7. Check every chart range and every narrative sentence.

## Checks
- Raw unchanged except new rows.
- Each KPI agrees on two paths.
- Each narrative sentence has a cell and a unit.

## Human review triggers
- Rule 1 or Rule 2 fires.
- Any REVIEW row.
- A check fails.

## Known limits
[Add your Snag Log lines here.]
