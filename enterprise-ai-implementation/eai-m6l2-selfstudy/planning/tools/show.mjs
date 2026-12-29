// Sheets for Noy: two shots in a row, big enough to read, no demo hand left from the test's own clicks. Written to planning/show/ (not in git).
// node planning/tools/show.mjs name "O3:arrival" "O3:end" ...
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
import { STATES } from '../../tests/states.mjs';
const [name, ...want] = process.argv.slice(2), out = join(ROOT, 'planning/show'); mkdirSync(out, { recursive: true });
const server = await startServer(0), base = `http://127.0.0.1:${server.address().port}/index.html`, files = [];
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars', '--mute-audio'] });
await Promise.all(want.map(async (w, i) => {
  const [id, s] = w.split(':'), act = STATES.find((x) => x[0] === id && x[1] === s)[2], c = await b.createBrowserContext(), p = await c.newPage();
  await p.setViewport({ width: 1280, height: 720 }); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  await act(p); await p.mouse.click(700, 100); await new Promise((r) => setTimeout(r, 900)); files[i] = join(out, `${name}-${i + 1}.jpg`); await p.screenshot({ path: files[i], type: 'jpeg', quality: 90 }); await c.close();
}));
await b.close(); server.close();
const txt = join(out, `${name}.txt`), sheet = join(out, `${name}.jpg`); writeFileSync(txt, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-vf', `scale=960:-2,tile=2x${Math.ceil(files.length / 2)}:padding=10:color=white`, '-frames:v', '1', '-q:v', '3', sheet]); console.log(sheet); process.exit(0);
