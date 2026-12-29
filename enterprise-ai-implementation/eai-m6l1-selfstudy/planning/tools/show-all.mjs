// The whole lesson for Noy: one telling state per screen, one sheet per chapter pair. Run: node planning/tools/show-all.mjs -> planning/show/lesson-1..4.jpg
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
import { STATES } from '../../tests/states.mjs';
const PICK = { O3: 'monday', A3: 'wrong', A4: 'night 1', A5: 'right 1', B1: 'level 3', B2: 'two placed', B3: 'end', B4: 'end', B5: 'end', C1: 'end', C2: 'placed', C3: 'delete right', D0: 'end', D1: 'right 1', D2: 'one', D3: 'right 1', E2: 'arrival', E3: 'right 1', E4: 'job 3', E5: 'sent', E6: 'four flags', F1: 'second question', F5: 'end' };
const SHEETS = [['O1', 'O2', 'O3', 'O4', 'W1', 'A1', 'A2V', 'A3', 'A4', 'A5'], ['W2', 'B1', 'B2', 'B3', 'B4', 'B5', 'W3', 'C1', 'C2', 'C3'], ['W4', 'D0', 'D1', 'D2', 'D3', 'W5', 'E2', 'E3', 'E4', 'E5', 'E6'], ['W6', 'WB1', 'F1', 'WB2', 'HS', 'F5', 'R1', 'END']];
const out = join(ROOT, 'planning/shots-look/show'), show = join(ROOT, 'planning/show'); mkdirSync(out, { recursive: true });
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const shot = async (id) => {
  const act = (STATES.find((x) => x[0] === id && x[1] === (PICK[id] || 'arrival')) || (() => { throw new Error('no state ' + id); })())[2];
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 1280, height: 720 }); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded'); await act(p); await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown'))); await p.mouse.move(640, 5); /* a real click ends the demo hand; the states' clicks don't */ await new Promise((r) => setTimeout(r, 500));
  const f = join(out, `${id}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); await ctx.close(); return f;
};
for (const [k, ids] of SHEETS.entries()) {
  const files = []; for (let i = 0; i < ids.length; i += 3) files.push(...await Promise.all(ids.slice(i, i + 3).map(shot)));
  const txt = join(out, 'list.txt'); writeFileSync(txt, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-vf', `scale=800:-2,tile=3x${Math.ceil(files.length / 3)}:padding=10:color=white`, '-frames:v', '1', '-q:v', '3', join(show, `lesson-${k + 1}.jpg`)]); console.log(`lesson-${k + 1}.jpg`, files.length);
}
await browser.close(); server.close(); process.exit(0);
