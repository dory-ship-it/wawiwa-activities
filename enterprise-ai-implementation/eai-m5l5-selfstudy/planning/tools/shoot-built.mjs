// The built screens' states, four at a time, and one contact sheet per screen (the kit's shots.mjs takes them one by one).
// Run from the lesson: node planning/tools/shoot-built.mjs [--motion] [ids]   ->   planning/shots-build/<id>-<n>-<state>.png
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, rmSync, readFileSync } from 'node:fs';
import { chromePath } from '../../tools/lib.mjs';
import { startServer } from '../../tools/serve.mjs';
import { STATES } from '../../tests/states.mjs';
const pp = createRequire(import.meta.url)('puppeteer-core');
const args = process.argv.slice(2), motion = args.includes('--motion'), ids = args.filter((a) => !a.startsWith('--')), out = 'planning/shots-build';
mkdirSync(out, { recursive: true });
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`;
const b = await (pp.default || pp).launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const seen = {}, jobs = STATES.map(([id, s, f]) => [id, s, f, (seen[id] = (seen[id] || 0) + 1)]).filter(([id]) => !ids.length || ids.includes(id));
for (const f of readdirSync(out)) if (f.endsWith('.png') && (!ids.length || ids.some((i) => f.startsWith(`${i}-`)))) rmSync(`${out}/${f}`);
const errs = [], names = {};
const work = async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const [id, s, f, n] = j, c = await b.createBrowserContext(), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(`${id} ${s}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errs.push(`${id} ${s}: ${m.text().slice(0, 160)}`); });
    await p.setViewport({ width: 1280, height: 720 }); if (!motion) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'networkidle0' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
    try { await f(p); } catch (e) { errs.push(`${id} ${s}: ${e.message}`); }
    await p.mouse.move(640, 5); await new Promise((r) => setTimeout(r, 400));
    const file = `${out}/${id}-${String(n).padStart(2, '0')}-${s.replace(/[^a-z0-9]+/gi, '-')}.png`; await p.screenshot({ path: file }); (names[id] ||= []).push([n, s, file]); await c.close();
  }
};
await Promise.all([1, 2, 3, 4].map(work));
const page = await b.newPage();
for (const [id, list] of Object.entries(names)) {
  const cols = 2; list.sort((x, y) => x[0] - y[0]);
  for (let k = 0; k < list.length; k += 6) {
    await page.setViewport({ width: 1640, height: 100 });
    await page.setContent(`<body style="margin:0;background:#ccc;display:grid;grid-template-columns:repeat(${cols},810px);gap:10px;font:16px Arial">${list.slice(k, k + 6).map(([, s, f]) => `<div>${id} ${s}<br><img width="810" src="data:image/png;base64,${readFileSync(f).toString('base64')}"></div>`).join('')}</body>`);
    await page.screenshot({ path: `${out}/${id}-_sheet${k / 6 + 1}.png`, fullPage: true });
  }
}
await b.close(); server.close(); console.log(errs.length ? [...new Set(errs)].join('\n') : 'no errors');
