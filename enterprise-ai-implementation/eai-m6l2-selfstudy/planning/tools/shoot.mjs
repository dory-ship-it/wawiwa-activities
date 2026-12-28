// Pictures of every frame and state of plan-he.html, into planning/shots/. Run: node shoot.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(new URL('../../../eai-m4l4-selfstudy/package.json', import.meta.url));
const pp = require('puppeteer-core');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const pg = await b.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.setViewport({ width: 1360, height: 1000 });
await pg.goto(new URL('../plan-he.html', import.meta.url).href);
const list = await pg.evaluate(() => { const o = []; D.forEach((s, n) => s.st.forEach((_, m) => o.push([s.id, n, m]))); return o; });
if (process.argv.length < 3) await pg.screenshot({ path: at('../shots/_page.png') });
await pg.addStyleTag({ content: '.stagewrap{position:fixed!important;left:0;top:0;right:auto;width:1280px;height:720px!important;z-index:9}#stage{transform:none!important}' });
const only = process.argv.slice(2);
for (const [id, n, m] of list) {
  if (only.length && !only.includes(id)) continue;
  await pg.evaluate((n, m) => go(n, m), n, m);
  const bad = await pg.evaluate(() => [...document.querySelectorAll('#stage .card, #stage .stn, #stage .chip, #stage .floor')].filter((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2).map((e) => `${e.className}: ${e.textContent.slice(0, 40)} ${e.scrollWidth - e.clientWidth}/${e.scrollHeight - e.clientHeight}`));
  if (bad.length) console.log(id, m, bad);
  await pg.screenshot({ path: at(`../shots/${String(n + 1).padStart(2, '0')}-${id}-${m}.png`), clip: { x: 0, y: 0, width: 1280, height: 720 } });
}
console.log(list.length, 'states', errs); await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit(0);
