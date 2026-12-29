// A few screens in all their states, one contact sheet. Run: node planning/tools/show-states.mjs <out.jpg> <columns> "A5:arrival" "E6:four flags" ...
import puppeteer from 'puppeteer-core';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { chromePath } from '../../tools/lib.mjs';
import { startServer } from '../../tools/serve.mjs';
import { STATES } from '../../tests/states.mjs';

const [out, cols, ...want] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'm6l1-'));
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const shot = async (key, n) => {
  const [id, name] = key.split(':'), st = STATES.find((x) => x[0] === id && x[1] === name);
  if (!st) throw new Error(`no state ${key}; there are: ${STATES.filter((x) => x[0] === id).map((x) => x[1]).join(', ')}`);
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: 1280, height: 720 }); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  await st[2](p); await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown'))); await p.mouse.move(640, 5); await new Promise((r) => setTimeout(r, 500));
  const f = join(dir, `${n}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 92 }); await ctx.close(); return f;
};
const files = [];
for (let i = 0; i < want.length; i += 3) files.push(...await Promise.all(want.slice(i, i + 3).map((k, j) => shot(k, i + j))));
const list = join(dir, 'list.txt'); writeFileSync(list, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=960:-2,tile=${cols}x${Math.ceil(files.length / cols)}:padding=10:color=white`, '-frames:v', '1', '-q:v', '3', resolve(out)]);
console.log(out, files.length);
await browser.close(); server.close(); process.exit(0);
