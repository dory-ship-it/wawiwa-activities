// One-off (round 8 sketch): the real screens with the proposed faces put in, shot for Noy. Not part of the lesson.
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { chromePath } from '../../tools/lib.mjs';
import { startServer, ROOT } from '../../tools/serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath() });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const base = `http://127.0.0.1:${server.address().port}/index.html?live=0&reset=1&screen=`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// a round face cropped from the G1 meeting photo (stage px of the face centre), or a separate portrait file
const inject = (spec) => page.evaluate((spec) => {
  const face = (f, size) => {
    const d = document.createElement('span');
    Object.assign(d.style, { display: 'inline-block', flex: 'none', width: size + 'px', height: size + 'px', borderRadius: '50%', border: '3px solid #fff', boxShadow: '0 6px 16px rgba(0,0,0,.25)', backgroundRepeat: 'no-repeat' });
    if (f.file) { d.style.backgroundImage = `url(${f.file})`; d.style.backgroundSize = 'cover'; d.style.backgroundPosition = f.pos || '50% 30%'; }
    else { const z = f.zoom || 1.7; d.style.backgroundImage = 'url(assets/img/g1-meeting.jpg)'; d.style.backgroundSize = `${1280 * z}px ${720 * z}px`; d.style.backgroundPosition = `${-(f.x * z - size / 2)}px ${-(f.y * z - size / 2)}px`; }
    return d;
  };
  const find = (txt) => [...document.querySelectorAll('p, div, h2, span, q, b')].filter((e) => e.textContent.trim().startsWith(txt)).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  for (const s of spec) {
    const el = find(s.text); if (!el) continue;
    const row = document.createElement('div');
    Object.assign(row.style, { display: 'flex', alignItems: 'center', gap: '14px' });
    const f = face(s.face, s.size || 56);
    const label = document.createElement('span');
    label.innerHTML = `<b style="display:block;font:800 15px/1.2 Assistant,sans-serif">${s.name}</b><span style="font:400 13px/1.2 Assistant,sans-serif;opacity:.8">${s.role}</span>`;
    if (s.mode === 'prepend') { el.style.display = 'flex'; el.style.alignItems = 'center'; el.style.gap = '16px'; el.prepend(f); }
    else { el.parentNode.insertBefore(row, el); row.append(f, label); row.append(el); el.style.margin = '0'; }
  }
}, spec);
const shot = async (id, n, spec, setup) => { await page.goto(base + id); await sleep(1600); await page.keyboard.press('Escape'); if (setup) await setup(); await inject(spec); await sleep(300); await page.screenshot({ path: join(ROOT, `planning/prototypes/r8/${n}.png`) }); };
await shot('C2', 'c2-diana', [{ text: 'Northeast leads wait', face: { x: 360, y: 366, zoom: 1.05 }, size: 52, mode: 'prepend' }]);
await shot('E2', 'e2-robert', [{ text: 'Robert: 800+', face: { file: 'planning/prototypes/r8/robert.jpg', pos: '50% 28%' }, size: 52, mode: 'prepend' }]);
await shot('H4', 'h4-diana', [{ text: "Diana's opportunity", face: { x: 360, y: 366, zoom: 1.05 }, size: 56, mode: 'prepend' }]);
await page.goto(base + 'I1'); await sleep(1500); await page.keyboard.press('Escape');
await page.evaluate(() => {
  const card = document.createElement('div');
  Object.assign(card.style, { position: 'absolute', right: '64px', top: '40px', width: '300px', display: 'flex', gap: '14px', alignItems: 'center', padding: '12px 16px', borderRadius: '14px', background: '#fff', boxShadow: '0 10px 24px rgba(15,42,61,.12)', border: '1px solid #E2DED6', zIndex: 5 });
  const ph = document.createElement('span');
  Object.assign(ph.style, { flex: 'none', width: '64px', height: '64px', borderRadius: '50%', backgroundImage: 'url(planning/prototypes/r8/robert.jpg)', backgroundSize: 'cover', backgroundPosition: '50% 28%' });
  const tx = document.createElement('div');
  const n = document.createElement('b'); n.textContent = 'Robert Pak'; Object.assign(n.style, { display: 'block', font: '800 17px/1.2 Assistant,sans-serif', color: '#16293A' });
  const r = document.createElement('span'); r.textContent = 'General Counsel'; Object.assign(r.style, { display: 'block', font: '600 14px/1.3 Assistant,sans-serif', color: '#2F6A72' });
  const q = document.createElement('span'); q.textContent = '800+ contracts, no metadata'; Object.assign(q.style, { display: 'block', font: '400 13.5px/1.3 Assistant,sans-serif', color: '#55626C' });
  tx.append(n, r, q); card.append(ph, tx); document.querySelector('.w-main').append(card);
});
await sleep(300); await page.screenshot({ path: join(ROOT, 'planning/prototypes/r8/i1-robert.png') });
// H3: a cover over the player: two of the team talking, cropped from the meeting photo
await page.goto(base + 'H3'); await sleep(1500); await page.keyboard.press('Escape');
await page.evaluate(() => {
  const pod = document.querySelector('.d2-pod');
  const c = document.createElement('div');
  Object.assign(c.style, { height: '170px', borderRadius: '12px', backgroundImage: 'url(assets/img/g1-meeting.jpg)', backgroundSize: '1700px auto', backgroundPosition: '-560px -400px', position: 'relative', overflow: 'hidden' });
  const l = document.createElement('span'); l.textContent = 'Four corners of AI governance'; Object.assign(l.style, { position: 'absolute', left: '14px', bottom: '12px', padding: '5px 10px', borderRadius: '8px', background: 'rgba(8,20,30,.78)', color: '#fff', font: '700 14px Assistant,sans-serif' }); c.append(l);
  pod.prepend(c);
});
await sleep(300); await page.screenshot({ path: join(ROOT, 'planning/prototypes/r8/h3-cover.png') });
await browser.close(); server.close(); console.log('ok');
