// AI in Data L4 (version B for Talia): the lesson's own rules, run by the kit's tools/check.mjs (npm run check).
// Her condition: the text, the questions, the answers, the order and the numbers stay exactly as they are; nothing of
// ours is added. The word-for-word proof is tests/parity.py (the gate); it runs here too, so a check cannot pass with
// a parity miss.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export default (content, { ok, fail, ROOT }) => {
  const kit = JSON.parse(readFileSync(join(ROOT, 'kit.json'), 'utf8'));
  const screens = content.screens;

  // 1. the parity gate
  const p = spawnSync('python3', ['tests/parity.py'], { cwd: ROOT, encoding: 'utf8' });
  const line = (p.stdout || p.stderr || '').trim().split('\n')[0];
  if (p.status === 0) ok(line); else fail(line || 'tests/parity.py did not run');

  // 2. nothing of ours in her pages: no kit activity that needs words she did not write. The coach is the one
  //    exception (Dor, 3 Dec 2026: on, to check version B): the kit's coach kinds, our tips from planning/coach.json
  //    only (marked as drafted, listed in PARITY-REPORT.md), and the live coach page of planning/coach.json
  //    Her sorting board is the kit's own sortDeck (Dor, 3 Dec 2026: use the kit's interaction where she has the same
  //    one): exactly one, with her four classes as the piles and no hint or band line of ours.
  const allowed = ['title', 'opener', 'video', 'gPage', 'gQuiz', 'sortDeck'];
  const other = screens.filter((s) => !allowed.includes(s.template)).map((s) => `${s.id} ${s.template}`);
  const sorts = screens.filter((s) => s.template === 'sortDeck');
  if (other.length) fail('a template outside the six of this lesson: ' + other.join(', '));
  else if (sorts.length !== 1 || sorts[0].band || sorts[0].hint || sorts[0].columns.length !== 4 || sorts[0].cards.length !== 6) fail('her sorting board must be one kit sort: her 6 changes, her 4 classes, no line of ours');
  else ok(`only her pages, her questions, her sort (the kit's sortDeck), the films and the kit's title and opener (${screens.length} screens)`);
  const COACH = JSON.parse(readFileSync(join(ROOT, 'planning', 'coach.json'), 'utf8'));
  const tips = Object.values(COACH.tips);
  const coach = screens.filter((s) => !['hello', 'idea', 'practice'].includes(s.coach?.kind) || !tips.includes(s.coach.tip) || s.coach.tipDrafted !== true || Object.keys(s.coach).length !== 3).map((s) => s.id);
  if (coach.length || kit.coach?.url !== COACH.url) fail('the coach is not as planning/coach.json says: ' + (coach.join(', ') || 'kit.json coach.url'));
  else ok(`the coach is on (a test, not Talia's): ${new Set(screens.map((s) => s.coach.tip)).size} tips of planning/coach.json on ${screens.length} screens, the live page ${COACH.url}`);
  const stops = screens.filter((s) => s.template === 'video' && s.stops?.length).map((s) => s.id);
  if (stops.length) fail('a film with stop questions (she wrote none): ' + stops.join(', ')); else ok('the films have no stop questions');
  const hints = screens.filter((s) => s.hint || s.feedback || s.tip).map((s) => s.id);
  if (hints.length) fail('a hint or feedback field of the kit (her feedback is the field fb): ' + hints.join(', ')); else ok('no kit hint or feedback line: her own messages only');

  // 3. her guide locks nothing and gives no score
  const locked = screens.filter((s) => !s.presentation).map((s) => s.id);
  if (locked.length) fail('a screen that can lock Next: ' + locked.join(', ')); else ok('Next is never locked (as on her page)');
  const ends = screens.filter((s) => ['result', 'end', 'check'].includes(s.template)).map((s) => s.id);
  if (ends.length || screens.filter((s) => s.last).length !== 1 || !screens[screens.length - 1].last) fail('the lesson must end on her last page, with no result screen'); else ok('the lesson ends on her last page (no result screen, no score shown)');

  // 4. the files she names: each button is a file in assets/files; each game is a live page of this repository
  const blocks = (s) => [...(s.blocks || []), ...(s.side || []), ...(s.aside?.blocks || [])];
  const files = screens.flatMap((s) => blocks(s).filter((b) => b.type === 'files').flatMap((b) => b.items.map((f) => [s.id, f])));
  const bad = files.filter(([, f]) => (f.game ? !content.links[f.href.replace('@links.', '')]?.startsWith('https://dory-ship-it.github.io/wawiwa-activities/') : !(f.href.startsWith('assets/files/') && f.href.endsWith('/' + f.name) && existsSync(join(ROOT, f.href)))));
  if (bad.length) fail('a file button without its file: ' + bad.map(([id, f]) => `${id} ${f.name}`).join(', '));
  else ok(`${files.filter(([, f]) => !f.game).length} download buttons, each for a student file in assets/files under her own file name; ${files.filter(([, f]) => f.game).length} games opened inside the lesson from their live pages`);

  // 5. every question: four of her options, one right, scored by the first answer
  const quiz = screens.filter((s) => s.template === 'gQuiz');
  const odd = quiz.filter((s) => s.options.filter((o) => o.correct).length !== 1 || !s.fb || s.tracking.length !== 1 || !s.tracking[0].scored).map((s) => s.id);
  if (odd.length) fail('a question without one right option, her feedback or its tracking: ' + odd.join(', ')); else ok(`${quiz.length} questions, one right option each, her feedback on each`);
};
