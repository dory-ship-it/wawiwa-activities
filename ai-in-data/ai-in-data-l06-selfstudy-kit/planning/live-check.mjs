// The lesson on its live address (GitHub Pages), after a push and a successful deploy.
// Usage: node planning/live-check.mjs
//  1. every committed file of this folder is served and is byte for byte the committed one
//     (GitHub Pages serves no dot file, so .gitignore is not looked for)
//  2. the page opens as a learner sees it, with no console error; every download button and the game link answer
//  3. each film plays and shows a caption line that is in the film's own captions file
//  4. ?review=1 and review.html open (review.html: one card per screen, every thumbnail renders)
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromePath } from '../tools/lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(readFileSync(join(ROOT, 'planning', 'lesson.json'), 'utf8'));
const LIVE = CFG.live + basename(ROOT) + '/';
const C = JSON.parse(readFileSync(join(ROOT, CFG.content), 'utf8'));
const fails = [];
const expect = (cond, m) => { if (!cond) fails.push(m); console.log((cond ? '  ok   ' : '  FAIL ') + m); };
const sha = (b) => createHash('sha256').update(b).digest('hex');
const fold = (t) => t.replace(/\s+/g, ' ').trim();

console.log('\n1. the served files');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT }).toString().split('\0').filter((f) => f && !f.split('/').pop().startsWith('.'));
const bad = [];
let bytes = 0;
for (let i = 0; i < files.length; i += 8) {
  await Promise.all(files.slice(i, i + 8).map(async (f) => {
    const r = await fetch(LIVE + f.split('/').map(encodeURIComponent).join('/') + '?live-check=' + Date.now());
    if (!r.ok) return bad.push(`${f}: ${r.status}`);
    const got = Buffer.from(await r.arrayBuffer()), want = readFileSync(join(ROOT, f));
    bytes += got.length;
    if (sha(got) !== sha(want)) bad.push(`${f}: served ${got.length} bytes, committed ${want.length}`);
  }));
}
expect(!bad.length, `${files.length - bad.length} of ${files.length} committed files are served unchanged (${(bytes / 1048576).toFixed(1)} MB)` + (bad.length ? ': ' + bad.join('; ') : ''));

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
async function open(path, wait = () => window.__l4 && document.fonts.status === 'loaded') {
  const p = await browser.newPage();
  p.errors = [];
  p.on('console', (m) => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('pageerror', (e) => p.errors.push('pageerror: ' + e.message));
  p.on('requestfailed', (r) => p.errors.push('failed: ' + r.url()));
  p.on('response', (r) => { if (r.status() >= 400) p.errors.push(r.status() + ': ' + r.url()); });
  await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await p.goto(LIVE + path, { waitUntil: 'load' });
  await p.waitForFunction(wait, { timeout: 30000 });
  return p;
}

console.log('\n2. the page');
{
  const p = await open('?reset=1');
  const first = await p.evaluate(() => ({ at: window.__l4.current, h: document.querySelector('.w-instruction, h1')?.textContent.trim(), stage: document.querySelector('.w-stage').getBoundingClientRect().width }));
  expect(first.at === C.screens[0].id && first.stage > 0 && !p.errors.length, `opens on ${first.at} ("${first.h}"), no console error, no failed request` + (p.errors.length ? ': ' + p.errors.join('; ') : ''));
  await p.close();
  const links = new Map();
  const collect = (v) => {
    if (Array.isArray(v)) return v.forEach(collect);
    if (!v || typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      if (typeof x === 'string' && /^(assets\/files\/|https?:\/\/)/.test(x)) links.set(x, (links.get(x) || 0) + 1);
      else collect(x);
    }
  };
  collect(C);
  const out = [];
  for (const [href, n] of links) {
    const r = await fetch(new URL(href, LIVE), { method: 'HEAD' });
    out.push(`${href.split('/').filter(Boolean).pop()} ${r.status} (x${n})`);
    if (!r.ok) fails.push(`${href}: ${r.status}`);
  }
  expect(out.every((x) => / 200 /.test(x)), `${links.size} link targets of the content answer: ${out.join(', ')}`);
  // the coach page (kit.json coach.url) and the page's frame-src: the origin that may be framed (the coach, her game)
  const kit = JSON.parse(readFileSync(join(ROOT, 'kit.json'), 'utf8'));
  const coach = await fetch(kit.coach.url);
  const csp = (await (await fetch(LIVE + 'index.html?live-check=' + Date.now())).text()).match(/frame-src ([^;]+);/)?.[1];
  expect(coach.ok && csp === new URL(kit.coach.url).origin, `the coach page answers ${coach.status} (${kit.coach.url}); the lesson may frame ${csp}`);
}

console.log('\n3. the films');
for (const s of C.screens.filter((x) => x.template === 'video')) {
  const p = await open(`?reset=1&screen=${s.id}`);
  await p.waitForFunction(() => document.querySelector('.w-video').readyState >= 2, { timeout: 40000 }).catch(() => {});
  await p.click('[data-action="bigplay"]');
  await p.waitForFunction(() => document.querySelector('.w-video').currentTime > 0.3, { timeout: 20000 }).catch(() => {});
  const vtt = readFileSync(join(ROOT, s.media.captions[0].src), 'utf8');
  const m = vtt.match(/(?:(\d+):)?(\d+):(\d+)\.(\d+) -->/);
  const at = Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000 + 0.4;
  await p.evaluate((t) => new Promise((done) => { const x = document.querySelector('.w-video'); x.pause(); x.addEventListener('seeked', done, { once: true }); setTimeout(done, 15000); x.currentTime = t; }), at);
  await p.waitForFunction(() => document.querySelector('.w-caption').textContent.trim().length > 0, { timeout: 30000 }).catch(() => {});
  if (await p.evaluate(() => document.querySelector('.w-cc').getAttribute('aria-pressed') !== 'true')) await p.click('.w-cc');
  const v = await p.evaluate(() => { const x = document.querySelector('.w-video'), c = document.querySelector('.w-caption'); return { t: x.currentTime, d: x.duration, cap: c.textContent.trim(), shown: !c.hidden && c.getClientRects().length > 0 }; });
  expect(v.t > 0 && Math.abs(v.d - s.media.duration) < 1 && v.cap && v.shown && fold(vtt).includes(fold(v.cap)) && !p.errors.length,
    `${s.id}: the film plays (${v.d.toFixed(0)} s), caption line "${v.cap.slice(0, 50)}"` + (p.errors.length ? ': ' + p.errors.join('; ') : ''));
  await p.close();
}

console.log('\n4. review mode');
{
  const p = await open('?review=1');
  await p.waitForSelector('.rv-bar', { timeout: 15000 }).catch(() => {});
  const r = await p.evaluate(() => ({ at: window.__l4.current, dialog: !!document.querySelector('.w-dialog'), bar: document.querySelectorAll('[class*="rv-"]').length }));
  expect(r.at === C.screens[0].id && !r.dialog && r.bar > 0 && !p.errors.length, `?review=1 opens on ${r.at} with the review toolbar (${r.bar} parts), ${r.dialog ? 'a dialog' : 'no resume prompt'}, no error` + (p.errors.length ? ': ' + p.errors.join('; ') : ''));
  await p.close();
  const q = await open('review.html', () => document.querySelectorAll('.rv-chapter .rv-card').length > 0);
  const cards = await q.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].map((a) => a.id));
  // the thumbnails load as they come into view: scroll the whole page, a view at a time
  for (let y = 0, h = await q.evaluate(() => document.documentElement.scrollHeight); y <= h; y += 600) {
    await q.evaluate((t) => window.scrollTo(0, t), y);
    await new Promise((res) => setTimeout(res, 250));
  }
  await q.waitForFunction((n) => document.querySelectorAll('.rv-chapter .rv-frame[data-state="loaded"]').length >= n, { timeout: 90000 }, cards.length).catch(() => {});
  const loaded = await q.evaluate(() => document.querySelectorAll('.rv-chapter .rv-frame[data-state="loaded"]').length);
  expect(cards.join() === C.screens.map((s) => s.id).join() && loaded === cards.length, `review.html: ${cards.length} cards in the lesson's order, ${loaded} thumbnails rendered`);
  await q.close();
}

await browser.close();
console.log(fails.length ? `\nlive check FAILED (${fails.length})` : '\nlive check passed');
process.exit(fails.length ? 1 : 0);
