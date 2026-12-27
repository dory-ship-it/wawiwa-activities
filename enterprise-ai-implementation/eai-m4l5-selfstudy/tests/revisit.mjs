// EAI M4 L5: a missed question comes back as the learner answered it. node tests/revisit.mjs [--shots=DIR]
// On every scored screen: finish it wrong, go on, come back. It must show a wrong mark, never "Correct", and Next must be open.
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
const dir = (process.argv.find((a) => a.startsWith('--shots=')) || '').slice(8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = await startServer(0), browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--mute-audio'] });
const page = await browser.newPage(); let bad = 0;
await page.setViewport({ width: 1280, height: 720 }); await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
page.on('pageerror', (e) => { bad++; console.log('  FAIL page error', e.message); });
const click = async (sel, n = 0) => { await page.evaluate((s, i) => { const e = [...document.querySelectorAll(s)].filter((x) => x.offsetParent)[i]; if (!e) throw new Error(`no ${s} ${i}`); e.click(); }, sel, n); await sleep(140); };
const check = () => click('[data-action="check"]');
const wrong = {
  async A2() { for (let k = 0; k < 2; k++) { await click('.su-b', 0); await click('.su-b', 1); await check(); } },
  async A5() { for (let k = 0; k < 3; k++) { await click('.la-o', 0); if (k < 2) await click('.u-res button'); } },
  async B2() { for (let k = 0; k < 2; k++) { for (let i = 0; i < 6 && await page.$('.ty-b:not([aria-disabled="true"])'); i++) await click('.ty-b:not([aria-disabled="true"])'); await check(); } },
  async C4() { for (let k = 0; k < 2; k++) { for (const i of [0, 4, 3]) if (await page.evaluate((i) => document.querySelectorAll('.fl-r')[i].getAttribute('aria-pressed') !== 'true', i)) await click('.fl-r', i); await check(); } },
  async D1() { for (let k = 0; k < 9; k++) { await click('.da-m', k < 8 ? 6 : 7); if (k < 8) await click('.u-res button'); } },
  async D3() { await click('.we-w', 2); },
  async E2() { for (let k = 0; k < 2; k++) { for (const i of [2, 5, 0]) if (await page.evaluate(() => document.querySelector('[data-action="check"]').disabled)) await click('.lc-line', i); await check(); } await click('.u-res button'); await click('.lc-tabs [data-i="1"]'); await click('.lc-o', 0); },
  async E3() { await click('.se-c button', 0); },
};
for (const id of Object.keys(wrong)) {
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?reset=1&live=0&screen=${id}`, { waitUntil: 'load' }); await page.waitForFunction(() => window.__l4 && document.querySelector('.u')); await sleep(400);
  try {
    await wrong[id](); await click('.w-next'); await sleep(500); await click('.w-prev, [data-action="prev"], [data-action="previous"]'); await sleep(600);
    const r = await page.evaluate(() => ({ strip: document.querySelector('.u-res')?.textContent || '', k: document.querySelector('.u-res')?.dataset.k, open: document.querySelector('.w-next').dataset.locked === 'false', mark: document.querySelectorAll('.u [data-result="wrong"], .u [data-own="true"], .u [data-k="wrong"]').length }));
    const ok = r.open && r.k === 'wrong' && r.mark > 0; if (!ok) bad++; console.log(`${ok ? '  ok  ' : '  FAIL'} ${id}: "${r.strip}" marks ${r.mark}, Next ${r.open ? 'open' : 'locked'}`);
  } catch (e) { bad++; console.log(`  FAIL ${id}: ${e.message}`); }
  if (dir) await page.screenshot({ path: `${dir}/rv_${id}.jpg`, type: 'jpeg', quality: 80 });
}
console.log(bad ? `revisit: ${bad} FAILED` : 'revisit: all passed'); await browser.close(); process.exit(bad ? 1 : 0);
