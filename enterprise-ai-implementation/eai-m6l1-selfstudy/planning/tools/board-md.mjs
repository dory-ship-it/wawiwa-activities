// Writes planning/BOARD.md from the same data as the plan page. Run: node board-md.mjs
import { writeFileSync } from 'node:fs';
import { chapters, screens } from './frames.mjs';
import { rows, added, out, klass, open } from './plan-data.mjs';
const G = { light: 'dots', dark: 'darkblur', full: 'full', cover: 'cover', film: 'plain dark', scene: 'sharp photo' };
const line = (s) => `- **${s.id}** ${s.type} (model: ${s.model}) | ${s.h || s.type} | ground: ${G[s.g]}${s.img ? `, ${s.img}` : ''}${s.scored ? ` | scored ${s.scored}, taught by ${s.by}` : ''}${s.he?.path ? ' | personal path: weak and strong forms' : ''}`;
writeFileSync(new URL('../BOARD.md', import.meta.url), `# M6 L1 board: Testing Checklists, Evaluation Workflows & Governance Models

Status: round 2 (28 Dec 2026) after her notes: map stations close, chapter picture replaced, podcast, comic, night-shift game, wider personal path. Noy approved the build on 28 Dec 2026 with four notes, all in: longer comic, chapter 5 and 6 pictures, the result screen stays as in every lesson (R1), two more screens (B5, D0). Frames and real texts: tools/frames.mjs, page plan-he.html.

${chapters.map((c, i) => `## ${i + 1}. ${c}\n${screens.filter((s) => s.ch === i).map(line).join('\n')}`).join('\n\n')}

## Score
${screens.reduce((a, s) => a + (s.scored || 0), 0)} points, pass 70, one attempt.

## Personal path
Yes, silent. Checkpoint after B2: 10 separate items (A3 one, A5 four, B2 five). Variants only on unscored D2, E2, E4, F1. A visible path too: the model chosen in E5 sets who sits on the committee in F1.

## Media
One film (A2V, one-world), one podcast (BP, the fixed studio), one comic of eight panels with two endings (B4, B5), one game (A4), two more special screens (O3 with F5, C3), recorded voices (O3, D1, E4), live coach (F1).

## The mix against M5 L5
New here: before/after drag line, night-shift game, podcast, drag to steps, try each one, lab, sequence, loop bench, flags, three maps. Kept: comic (now with two endings), voices, sortDeck, rounds, workbookStop, homeStop, film.

## Five student-agent faults, checked on the board
1. Asked before taught: see "taught by". Stop conditions are taught in E4 (the fourth job) before E6 asks for them. 2. Right learner marked wrong: A3 accepts only both harms, as slide 11 says for this case; an untested control is Stop, never With conditions (slide 31). 3. The right option is not always longest or in one place: lengths and order are set at build. 4. Every wrong option gets its own reason. 5. Practice links on WB1, WB2, HS and END; no partner, the coach plays the committee.

## Safe wording
"Agent" means the AI only. Never call the travel agent read-only (it has one narrow write permission). Nine tests, not ten. The vendor round's solution stays out of this public repo.

## Coverage, deck slides
${rows.map((r) => `- ${r[1]}: from ${r[6]}`).join('\n')}
- Out, with reasons: 5, 9, 23, 42 to 51 (plan-data.mjs)

## For Dor (not ours to change)
- Class page, the committee round needs two other people. The lesson's coach plays them; the page could say what to do alone.
- No template or filled example on the class page.

## Head of field questions (nothing waits)
${open.map((x) => `- ${x[1]}`).join('\n')}

Class coverage and additions: tools/plan-data.mjs (klass ${klass.length} rows, added ${added.length}, out ${out.length}).
`);
