// Side by side: a standard screen here (left) and the same screen in M6 L1 (right), on arrival. Reads the other lesson only.
// node planning/tools/side.mjs O1 O2=O2 O4 W1
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromePath } from '../../tools/lib.mjs';
import { ROOT } from '../../tools/serve.mjs';
const out = join(ROOT, 'planning/shots-look'); mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', mp4: 'video/mp4', vtt: 'text/vtt' };
const serve = (root) => new Promise((ok) => { const s = createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = resolve(root, '.' + (p === '/' ? '/index.html' : p)); if (!f.startsWith(resolve(root))) { r.writeHead(403).end(); return; } try { const b = await readFile(f); r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } }).listen(0, '127.0.0.1', () => ok(s)); });
const here = await serve(ROOT), there = await serve(join(ROOT, '../eai-m6l1-selfstudy')), files = [];
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars', '--mute-audio'] });
await Promise.all(process.argv.slice(2).flatMap((a, i) => { const [x, y = x] = a.split('='); return [[here, x, 2 * i, 'l2'], [there, y, 2 * i + 1, 'l1']].map(async ([s, id, k, n]) => { const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: 1280, height: 720 }); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.goto(`http://127.0.0.1:${s.address().port}/index.html?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded'); await new Promise((r) => setTimeout(r, 1200)); files[k] = join(out, `side-${n}-${id}.jpg`); await p.screenshot({ path: files[k], type: 'jpeg', quality: 88 }); await c.close(); }); }));
await b.close(); here.close(); there.close();
const txt = join(out, `side-${process.pid}.txt`), sheet = join(out, '_side.jpg'); writeFileSync(txt, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-vf', `scale=800:-2,tile=2x${files.length / 2}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', sheet]); console.log(sheet); process.exit(0);
