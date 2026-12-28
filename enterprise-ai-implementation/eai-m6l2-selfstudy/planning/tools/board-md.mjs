// Writes planning/BOARD.md from the same data as the plan page. Run: node board-md.mjs
import { writeFileSync } from 'node:fs';
import { chapters, screens } from './frames.mjs';
import { rows, added, out, klass, open } from './plan-data.mjs';
const G = { light: 'dots', dark: 'darkblur', full: 'full', cover: 'cover', film: 'plain dark', scene: 'sharp photo', cover2: 'sharp photo scene' };
const line = (s) => `- **${s.id}** ${s.type} (model: ${s.model}) | ${s.h || s.nm || s.type} | ground: ${G[s.g]}${s.img ? `, ${s.img}` : ''}${s.scored ? ` | scored ${s.scored}, taught by ${s.by}` : ''}${s.he?.path ? ' | personal path: weak and strong forms' : ''}`;
writeFileSync(new URL('../BOARD.md', import.meta.url), `# M6 L2 board: Operational Stability: Monitoring, Incident Basics & Maintenance

Status: Noy approved the plan on 28 Dec 2026 with one note, in: O2 is the full standard "Where you are" screen (label, Today and Self-study tags) and shows what came before (the agent built in Module 5, then the approval). Frames and real texts: tools/frames.mjs, page plan-he.html.

${chapters.map((c, i) => `## ${i + 1}. ${c}\n${screens.filter((s) => s.ch === i).map(line).join('\n')}`).join('\n\n')}

## Score
${screens.reduce((a, s) => a + (s.scored || 0), 0)} points, pass 70, one attempt.

## Personal path
Yes, one, silent. Checkpoint after B4: 9 separate items (A3 one, A4 three, B4 five). Variants only on unscored C3, D3, E3, F3.

## Media
One film (A2V, one-world, the real Cursor support-bot case), one game (C3, the moment to remember), two more special screens (O3, C4), live coach (F3, offline fallback: three self-check questions). No podcast and no comic: both are in M6 L1.

## Strip check (BRD-25)
Press and watch a diagram: D1, A1 (2). Question beside white panels: D3, D5 (2, D5 is a two-row decision). Reading in boxes: O4 only. No three headings in a row open the same way. Rounds with a phone, a map of switches, a chat and a file: four different scenes. Grounds alternate; never two light screens in a row except across an opener.

## Five student-agent faults, checked on the board
1. Asked before taught: see "taught by". 2. Right learner marked wrong: blocked attempts and "2 of 40" cases stay out of B4; D2 uses only cases with one matching switch. 3. The game does not name the next step: the track says "Your move" until the step is done. Option order and length are set at build. 4. Every wrong option gets its own reason; in C3 it shows its cost. 5. Practice links on WB1, WB2, HS and END; the coach plays the colleague.

## Safe wording
"Agent" means the AI only; a service person is "a person" or a desk role. No personal names except Sam, the bot. Allegations in the film follow the published case. The six class cards' solutions stay out of this public repo; the cards' "what happened" lines are shown one at a time in D6. The fallback needs a manual way that still works.

## Coverage, deck slides
${rows.map((r) => `- ${r[1]}: from ${r[6]}`).join('\n')}
- Out, with reasons: 17 (live demo), 27, 32 (threes), 53, 54, 60 (plan-data.mjs)

## For Dor (not ours to change)
- The class page holds the six questions but not what happened, and assumes threes and a facilitator. The lesson's D6 gives the six messages; the page could say so.
- The lesson needs the travel agent's approval card on the page, for a learner who comes without one (O4 promises it). Check at build.

## Head of field questions (nothing waits)
${open.map((x) => `- ${x[1]}`).join('\n')}

Class coverage and additions: tools/plan-data.mjs (klass ${klass.length} rows, added ${added.length}, out ${out.length}).
`);
