// Writes planning/BOARD.md from the same data as the plan page. Run: node board-md.mjs
import { writeFileSync } from 'node:fs';
import { chapters, screens } from './frames.mjs';
import { rows, added, out, klass, open } from './plan-data.mjs';
const G = { light: 'dots', dark: 'darkblur', full: 'full', cover: 'cover', film: 'plain dark', scene: 'sharp photo' };
const model = { O1: 'title', O2: 'moduleMap', O3: 'special: the bill', O4: 'goalCards', A1: 'gallery.floor (DM M4 L1)', A2: 'lensGame (DM M5 L3 B2)', A3: 'cfoRoom (EAI M2 L5 E0)', A4: 'input (EAI M3 L1)', B1: 'flowCompare (EAI M2 L3 C1)', B2: 'sortDeck', B3: 'stepper (DM M4 L1 A3)', B4: 'decision.cases', B5: 'toolTabs (DM M4 L1 C1)', C1: 'special: comic', C2: 'choice form (EAI M3 L2)', C3: 'decision.pair', D1: 'special: path game, the moment to remember', D2: 'voices', D3: 'mapFill (DM M4 L1)', E1: 'highlight (DM M5 L3 B1)', E2V: 'film, one-world (MED-33)', E2: 'spotCard', E3: 'workbookStop', E4: 'special: the bill, second mode', E5: 'input + live coach (COA-07)', F1: 'yearSlider', F2: 'input card', F3: 'guess + 100 dots', F4: 'homeStop', F5: 'closing.quote', R1: 'result', END: 'end' };
const pts = { A3: 4, B2: 1, B4: 4, C3: 2, D2: 6, D3: 4, E2: 1 };
const taught = { A3: 'A1, A2', B2: 'B1', B4: 'B3', C3: 'C1, C2', D2: 'D1', D3: 'B3, D1', E2: 'E1, E2V' };
const line = (s) => `- **${s.id}** ${s.type === 'opener' ? 'opener B' : model[s.id]} | ${s.h || s.type} | ground: ${G[s.g]}${s.img ? `, ${s.img}` : ''}${pts[s.id] ? ` | scored ${pts[s.id]}, taught by ${taught[s.id]}` : ''}${s.he?.path ? ' | personal path: weak and strong forms' : ''}`;
writeFileSync(new URL('../BOARD.md', import.meta.url), `# M5 L5 board: When to Use Agents vs Simpler Automation

Status: APPROVED by Noy at STOP 1 on 27 Dec 2026, with no changes (board, sketches, film script). Frames and real texts: tools/frames.mjs, page plan-he.html.

${chapters.map((c, i) => `## ${i + 1}. ${c}\n${screens.filter((s) => s.ch === i).map(line).join('\n')}`).join('\n\n')}

## Score
${Object.values(pts).reduce((a, b) => a + b)} points, pass 70, one attempt.

## Personal path
Yes, silent. Checkpoint after B4: 8 separate items (A3 four, B4 four). Variants only on unscored C2, E1, E4.

## Media
One film (E2V), one game (D1), one comic (C1), recorded voices (D2), live coach (E5). No podcast: it would repeat the comic and the voices.

## The mix against M5 L4
New here: gallery.floor, lensGame, comic, path game, voices, mapFill, highlight, yearSlider. Kept: workbookStop, homeStop, input, film.

## Five student-agent faults, checked on the board
1. Asked before taught: see "taught by" above. 2. Right learner marked wrong: the policy question and the monthly review have two right answers, so they are given, not asked; E2's disappointing result stays. 3. Right option not always first or longest: order is shuffled at build. 4. Every wrong option gets its own reason. 5. Practice link on F4 and END; no partner.

## Coverage, deck slides
${rows.map((r) => `- ${r[1].replace('מדריך למדריך', 'trainer guide')}: from ${r[6]}`).join('\n')}

## Head of field questions (nothing waits)
${open.map((x) => `- ${x[1]}`).join('\n')}

Class coverage, additions and what is out: tools/plan-data.mjs (klass ${klass.length} rows, added ${added.length}, out ${out.length}).
`);
