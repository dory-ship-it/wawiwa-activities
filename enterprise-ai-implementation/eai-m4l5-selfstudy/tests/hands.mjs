// EAI M4 L5: can every task be finished by following the glow alone? node tests/hands.mjs mouse | touch | keys [ids]
// The robot reads nothing: it presses what glows (or the first untried button inside it), then the Check, with real clicks, taps or Tab + Enter.
// mouse also drags for real on A1, B1, B3 and C2, the wrong way first.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
const how = process.argv[2] || 'mouse', only = process.argv.slice(3);
const C = JSON.parse(readFileSync(new URL('../content/m4l5.json', import.meta.url), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--mute-audio'] });
let bad = 0; const ok = (v, t) => { if (!v) bad++; console.log(`${v ? '  ok  ' : '  FAIL'} ${t}`); };
const page = await browser.newPage();
page.on('pageerror', (e) => ok(false, `page error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') ok(false, `console: ${m.text()}`); });
await page.setViewport(how === 'touch' ? { width: 1180, height: 820, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { width: 1280, height: 720 });
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const goTo = async (id) => { await page.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await page.waitForFunction(() => window.__l4 && document.querySelector('.u')); await sleep(600); };
const isOpen = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'false');
const mark = (fn, ...a) => page.evaluate(fn, ...a); // puts data-robot on the thing to press
const press = async () => {
  const b = await page.$eval('[data-robot]', (e) => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, hit: e === t || e.contains(t), name: e.textContent.trim().slice(0, 40) }; });
  if (how === 'keys') { for (let i = 0; i < 80; i++) { if (await page.evaluate(() => document.activeElement?.hasAttribute('data-robot'))) { await page.keyboard.press('Enter'); await sleep(420); return b; } await page.keyboard.press('Tab'); } ok(false, `cannot reach "${b.name}" with Tab`); return b; }
  if (!b.hit) ok(false, `"${b.name}" is covered`); if (b.w < 40 || b.h < 40) ok(false, `"${b.name}" is small: ${Math.round(b.w)} x ${Math.round(b.h)}`);
  if (how === 'touch') await page.touchscreen.tap(b.x, b.y); else await page.mouse.click(b.x, b.y); await sleep(420); return b;
};
async function followGlow(id) {
  let n = 0;
  for (; n < 90 && !(await isOpen()); n++) {
    const what = await mark(() => {
      document.querySelectorAll('[data-robot]').forEach((e) => e.removeAttribute('data-robot'));
      const seen = (e) => e.offsetParent && !e.disabled && e.getAttribute('aria-disabled') !== 'true';
      const held = document.querySelector('.u [aria-pressed="true"]:is(.sy-ticket, .ca-c, .ti-d)');
      if (held) { window.rt = (window.rt || 0) + 1; const t = [...document.querySelectorAll('.sy-table, .ca-d, .ti-x > div')]; const e = t[window.rt % t.length]; e.setAttribute('data-robot', ''); return `target ${window.rt % t.length + 1} of ${t.length}`; }
      const check = document.querySelector('[data-action="check"]'); if (check && !check.hidden && seen(check)) { window.tried = null; check.setAttribute('data-robot', ''); return 'check'; }
      const live = [...document.querySelectorAll('.u .u-live')].find((e) => e.offsetParent); if (!live) return 'none';
      if (live.matches('textarea, input')) { live.setAttribute('data-robot', ''); return 'field'; }
      if (live.matches('button, a')) { live.setAttribute('data-robot', ''); return 'button'; }
      const lead = document.querySelector('.w-head-action').textContent; if (window.lead !== lead) { window.lead = lead; window.tried = []; } window.tried = window.tried || [];
      const e = [...live.querySelectorAll('button')].find((x) => seen(x) && x.getAttribute('aria-pressed') !== 'true' && !window.tried.includes(x.textContent)); if (!e) { window.tried = []; return 'again'; }
      window.tried.push(e.textContent); e.setAttribute('data-robot', ''); return 'choice';
    });
    if (what === 'none') { await sleep(500); if (await isOpen()) break; const again = await mark(() => !!document.querySelector('.u .u-live')); if (!again) { await sleep(2500); if (!(await isOpen()) && !(await mark(() => !!document.querySelector('.u .u-live')))) { ok(false, `${id}: nothing glows and Next is locked (step ${n})`); return; } } continue; }
    if (what === 'again') continue;
    if (what === 'field') { await press(); await page.keyboard.type('A short line of my own'); await sleep(200); continue; }
    if (how === 'keys' && what.startsWith('target')) { await page.keyboard.press(what.split(' ')[1]); await page.keyboard.press('Enter'); await sleep(420); continue; }
    if (await mark(() => document.querySelector('[data-robot]').matches('a'))) await mark(() => document.querySelector('[data-robot]').addEventListener('click', (e) => e.preventDefault()));
    const pb = await press(); if (process.env.V) console.log('   ', n, what, pb.name, '|', await text('.w-head-action'));
    if (await mark(() => window.scrollX > 0 || document.documentElement.scrollWidth > innerWidth + 1)) ok(false, `${id}: the page scrolls sideways`);
  }
  await sleep(300); ok(await isOpen(), `${id}: done by the glow alone, ${n} steps`);
}
const at = (sel, fx = 0.5, fy = 0.5) => page.$eval(sel, (e, x, y) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width * x, y: r.y + r.height * y }; }, fx, fy);
const drag = async (sel, ...to) => { const b = await at(sel); await page.mouse.move(b.x, b.y); await page.mouse.down(); for (const p of to) await page.mouse.move(p.x, p.y, { steps: 18 }); await sleep(60); await page.mouse.up(); await sleep(1100); };
const text = (sel) => page.$eval(sel, (e) => e.textContent).catch(() => '');
const click = async (sel) => { const b = await at(sel); await page.mouse.click(b.x, b.y); await sleep(400); };
const drags = {
  async A1() { await click('[data-do="save"]'); await click('[data-do="pick"][data-v="due"]'); await click('.u-res button'); await click('[data-do="pick"][data-v="new"]'); await click('.u-res button');
    await drag('.sy-ticket', await at('.sy-table[data-id="customers"]')); ok((await text('.u-res')).includes('customers'), 'A1: the wrong table gives a reason'); await drag('.sy-ticket', { x: 20, y: 640 }); await drag('.sy-ticket', await at('.sy-table[data-id="orders"]')); ok((await text('.sy-table[data-id="orders"]')).includes('1043'), 'A1: dragged into Orders'); },
  async B1() { for (let i = 0; i < 3; i++) await drag('.ca-c', await at('.ca-d')); ok((await text('.ca-l')).includes('Entity'), 'B1: three cards dragged'); },
  async B3() { await drag('.ti-d[data-i="0"]', await at('.ti-x [data-x="0"]')); ok((await text('.u-res')).includes('Look again'), 'B3: the wrong person gives a reason'); await drag('.ti-d[data-i="0"]', await at('.ti-x [data-x="1"]')); await drag('.ti-d[data-i="1"]', await at('.ti-x [data-x="0"]')); ok((await text('.u-res')).includes('One to one'), 'B3: two threads dragged'); },
  async C2() { const p = (x, y) => at('.gt-board', x / 1152, y / 340); await drag('.gt-card', await p(980, 220)); ok((await text('.u-res')).includes('stopped it'), 'C2: dragged through the form, the bar stops it'); await drag('.gt-card', await p(100, 300), await p(900, 300)); ok((await text('.gt-rows')).includes('1050'), 'C2: dragged around the form, it is saved'); await drag('.gt-plate', await p(560, 110)); ok((await text('.u-res')).includes('server now'), 'C2: the rule dragged to the server'); await drag('.gt-card', await p(100, 300), await p(900, 300)); ok((await text('.gt-card')).includes('Refused'), 'C2: refused'); ok(await isOpen(), 'C2: Next opens'); },
};
for (const s of C.screens) {
  if (s.presentation || s.template === 'video' || (only.length && !only.includes(s.id))) continue;
  if (how === 'mouse' && drags[s.id]) { await goTo(s.id); await drags[s.id](); }
  await goTo(s.id); await followGlow(s.id);
}
console.log(bad ? `hands (${how}): ${bad} FAILED` : `hands (${how}): all passed`); await browser.close(); process.exit(bad ? 1 : 0);
