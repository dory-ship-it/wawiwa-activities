// A2V playing: the captions against the card's text and the board's labels
import puppeteer from 'puppeteer-core'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const D = process.cwd().replace(/\\/g, '/'); const { chromePath } = await import(pathToFileURL(D + '/tools/lib.mjs')); const { startServer } = await import(pathToFileURL(D + '/tools/serve.mjs'));
const s = await startServer(0), b = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.setViewport({ width: 1280, height: 720 });
await p.goto(`http://127.0.0.1:${s.address().port}/index.html?reset=1&live=0&screen=A2V`, { waitUntil: 'networkidle2' }); await new Promise((r) => setTimeout(r, 1200)); const f = []; let n = 0;
const shot = async () => { const q = `planning/shots-look/cap-${String(n++).padStart(2, '0')}.png`; await p.screenshot({ path: q }); f.push(q); };
await shot(); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; return v.play(); });
await p.evaluate(() => { document.querySelector("video").playbackRate = 3; });
for (const t of [6, 12, 15, 18, 19.6, 25.5, 27.8, 31, 38, 40.5, 42.5, 45, 46.8, 49.5, 54.2, 55.7, 58.5]) { await p.waitForFunction((x) => document.querySelector("video").currentTime >= x, { polling: 20, timeout: 60000 }, t); await shot(); }
await b.close(); s.close();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'planning/shots-look/cap-%02d.png', '-vf', 'crop=760:470:270:170,scale=480:-1,tile=6x3', '-frames:v', '1', '-update', '1', 'planning/shots-look/captions.jpg']); process.exit(0);

