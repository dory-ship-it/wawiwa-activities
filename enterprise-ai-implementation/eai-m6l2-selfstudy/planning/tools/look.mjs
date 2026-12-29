// Quick look while building: many states at once, and contact sheets. Not a test: npm run shots stays the record.
// node planning/tools/look.mjs [--w=1280 --h=720] [--motion] [--cols=3] [--only=text in the state name] A4 F1 ...
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
import { STATES } from '../../tests/states.mjs';
const args = process.argv.slice(2), opt = (k, v) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${v}`).split('=').slice(1).join('='), ids = args.filter((a) => !a.startsWith('--'));
const W = +opt('w', 1280), H = +opt('h', 720), cols = +opt('cols', 3), only = opt('only', ''), out = join(ROOT, 'planning/shots-look'); mkdirSync(out, { recursive: true });
const seen = {}, first = args.includes('--first'); // --first: how each screen arrives, and its first state after that
const list = STATES.filter(([id, s]) => (!ids.length || ids.includes(id)) && (first ? (seen[id] = (seen[id] || 0) + 1) <= 2 : !only || only.split(',').some((x) => s.includes(x))));
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const files = [], errors = []; let next = 0;
const worker = async () => {
  while (next < list.length) {
    const i = next++, [id, s, act] = list[i], ctx = await browser.createBrowserContext(), p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`${id} ${s}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errors.push(`${id} ${s}: ${m.text()}`); });
    await p.setViewport({ width: W, height: H }); if (!args.includes('--motion')) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
    try { await act(p); } catch (e) { errors.push(`${id} ${s}: ${e.message.split('\n')[0]}`); }
    await p.mouse.move(640, 5); await new Promise((r) => setTimeout(r, 350));
    files[i] = join(out, `${id}-${s.replace(/\W+/g, '_')}.jpg`); await p.screenshot({ path: files[i], type: 'jpeg', quality: 88 }); await ctx.close();
  }
};
await Promise.all(Array.from({ length: 7 }, worker)); await browser.close(); server.close();
const per = cols * 3;
for (let k = 0; k * per < files.length; k++) {
  const part = files.slice(k * per, k * per + per), txt = join(out, `l-${process.pid}.txt`), sheet = join(out, `_sheet-${ids.join('') || 'all'}-${k + 1}.jpg`);
  writeFileSync(txt, part.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-vf', `scale=${Math.round(1920 / cols)}:-2,tile=${cols}x${Math.ceil(part.length / cols)}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', sheet]); console.log(sheet, part.length);
}
console.log(errors.length ? [...new Set(errors)].join('\n') : 'no errors'); process.exit(0);
