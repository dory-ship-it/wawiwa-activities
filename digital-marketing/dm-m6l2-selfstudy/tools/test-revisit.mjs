// Kit tool (kit 0.3.33; EAI M4 L3 and DM M6 L2, 27 Dec 2026: a question the learner had missed came back saying "Correct."):
// every scored or graded screen is opened again after a WRONG first answer. It must show that answer: a wrong mark or a moved card, and
// never "Correct" as its verdict. A lesson's own type (templates/<name>.js) may keep its picks in its own flags, which this test cannot
// write: it is listed to look at by hand (answer wrong, go on, come back). One page for the whole lesson, no reloads: under a minute.
// Usage: node tools/test-revisit.mjs [--shots=DIR] [ids]     (exit 1 when a screen says "Correct")
import puppeteer from 'puppeteer-core';
import { mkdirSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from './lib.mjs';
import { startServer, ROOT } from './serve.mjs';

const args = process.argv.slice(2);
const shots = (args.find((a) => a.startsWith('--shots=')) || '').slice(8);
const only = args.filter((a) => !a.startsWith('--'));
if (shots) mkdirSync(join(ROOT, shots), { recursive: true });
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?reset=1&live=0`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');

// a wrong answer in the shape this interaction sends: another letter, or two places swapped; null when it cannot be known
// (read when the screen is reached: the answers before it may choose its variant)
const read = (id) => page.evaluate((id) => {
  const L = window.__l4, v = L.view(id);
  const spoil = (t) => {
    let r = String(t.correctResponse ?? '');
    if (!r && v.template === 'voices' && v.lines && t.id === v.tracking[0].id) {
      const roles = Object.keys(v.roles);
      return v.lines.map((l, i) => `${i + 1}.${i ? l.role : roles.find((x) => x !== l.role)}`).join(',');
    }
    if (!r && v.template === 'voices' && v.pitch?.blanks?.length > 1 && t.id === v.tracking[1]?.id) return v.pitch.blanks.map((b) => b.answer).reverse().join(',');
    if (!r) return null;
    if (t.type === 'matching') {
      const p = r.split(',').map((x) => x.split('.')), i = p.findIndex((x) => x[1] !== p[0][1]);
      if (i < 0) return null;
      [p[0][1], p[i][1]] = [p[i][1], p[0][1]];
      return p.map((x) => x.join('.')).join(',');
    }
    const parts = r.split(','), pool = /^\d+$/.test(parts[0]) ? ['1', '2', '3', '4', '5', '6', '7', '8'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].slice(0, v.options?.length || 4);
    const other = pool.find((x) => !parts.includes(x));
    return other ? [...parts.slice(1), other].sort().join(',') : null;
  };
  return { id, template: v.template, name: [v.template, v.variant].filter(Boolean).join(' '), t: (v.tracking || []).filter((t) => t.scored || t.result === 'graded').map((t) => [t.id, spoil(t), !!t.scored]).filter(([, w, must]) => must || w !== null) };
}, id);
const ids = await page.evaluate(() => window.__l4.slice);
// the lesson's own types: named in its templates/ folder
const dir = join(ROOT, 'templates');
const ownCode = existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.js')).map((x) => readFileSync(join(dir, x), 'utf8')).join('\n') : '';
const isOwn = (name) => new RegExp(`(export const ${name}\\b|\\b${name}\\s*[:=(,}])`).test(ownCode);

let bad = 0, n = 0;
const skipped = [], hand = [];
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const x = await read(id);
  if (!x.t.length) continue;
  if (x.t.some(([, w]) => w === null)) { skipped.push(`${x.id} (${x.name})`); continue; }
  n += 1;
  const before = errors.length;
  const own = isOwn(x.template);
  const opened = await page.evaluate(({ id, t }) => {
    const L = window.__l4;
    for (const [k, w] of t) L.state.a[k] = w + '|w';
    if (!L.state.d.includes(id)) L.state.d.push(id);
    try { L.go(id); return ''; } catch (e) { return e.message; }
  }, x);
  await new Promise((r) => setTimeout(r, 350));
  const got = await page.evaluate(() => {
    const vis = (e) => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden';
    const main = document.querySelector('.w-main');
    const verdict = [...main.querySelectorAll('.w-band-verdict')].filter(vis).map((e) => e.textContent.trim()).join(' ');
    const marks = [...main.querySelectorAll('[data-result="wrong"], [data-state="shown"], [data-placed="shown"], [data-shown="true"], [data-state="fixed"]')].filter(vis).length;
    const band = [...main.querySelectorAll('.w-band')].filter(vis).map((e) => e.dataset.state || '').join(' ');
    return { verdict, marks, band, good: window.__l4.ui.feedback.correctPrefix || 'Correct', locked: document.querySelector('.w-next')?.dataset.locked === 'true' };
  });
  const says = got.verdict.startsWith(got.good.replace(/[.:]\s*$/, '')) || /\bcorrect\b/.test(got.band);
  const why = [opened ? 'does not open: ' + opened : '', says ? 'says "' + (got.verdict || 'correct') + '" after a wrong answer' : '', !says && !got.marks && !got.verdict ? 'does not show that the answer was wrong' : '',
    got.locked ? 'Next is locked' : '', errors.length > before ? 'page error: ' + errors[before] : ''].filter(Boolean);
  if (shots) await page.screenshot({ path: join(ROOT, shots, `${x.id}.png`) });
  if (why.length && own) { hand.push(`${x.id} (${x.name})`); continue; }
  if (why.length) { bad += 1; console.log(`FAIL ${x.id} (${x.name}): ${why.join('; ')}`); }
}
await browser.close();
server.close();
if (skipped.length) console.log(`not tried (no correctResponse in the content): ${skipped.join(', ')}`);
if (hand.length) console.log(`the lesson's own types, look by hand: ${hand.join(', ')}`);
console.log(`test-revisit: ${n} graded screens opened again after a wrong answer; ${bad} problem(s)`);
process.exit(bad ? 1 : 0);