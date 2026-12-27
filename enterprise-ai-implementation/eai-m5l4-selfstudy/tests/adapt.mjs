// EAI M5 L4: the silent personal path (node tools/test-adapt.mjs, or node tests/adapt.mjs).
//  A. the level logic (levelOf in templates/m5l4.js) on what the desk game stores
//  B. in Chrome: three learners play the desk (C1) for real, then C3, E3 and F4 show their variant; no level is named,
//     the level is kept when they come back, and a scored screen (C4) is the same for all three.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';
import { STATES } from './states.mjs';
import { configureSrc } from '../tools/kit.mjs';
await configureSrc();
const src = readFileSync(new URL('../templates/m5l4.js', import.meta.url), 'utf8').match(/export function levelOf\(text\) \{[\s\S]*?\n\}/)[0];
const levelOf = new Function(`${src.replace('export ', '')}; return levelOf;`)();
let bad = 0; const expect = (c, m) => { if (!c) bad++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${m}`); };

console.log('\nA. level logic');
for (const [t, want] of [['', 'core'], [undefined, 'core'], ['4,0,6', 'support'], ['2,3,7', 'support'], ['1,2,9', 'core'], ['0,3,8', 'core'], ['0,3,9', 'stretch'], ['0,0,10', 'stretch']]) expect(levelOf(t) === want, `"${t}" = ${want}`);

console.log('\nB. three learners');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = await startServer(0), browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--mute-audio'] });
const S = Object.fromEntries(JSON.parse(readFileSync(new URL('../content/m5l4.json', import.meta.url), 'utf8')).screens.map((s) => [s.id, s]));
const LEARN = { support: 'end all sent', core: 'end one out', stretch: 'end all right' };
const same = {};
await Promise.all(Object.entries(LEARN).map(async ([lv, play]) => {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
  page.on('pageerror', (e) => expect(false, `${lv}: page error ${e.message}`));
  await page.setViewport({ width: 1280, height: 720 }); await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?reset=1&live=0&debug=1&screen=C1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__l4 && document.querySelector('.u')); await sleep(500);
  await STATES.find((x) => x[0] === 'C1' && x[1] === play)[2](page);
  const kept = await page.evaluate(() => window.__l4.state.f.M5L4_DESK);
  expect(levelOf(kept) === lv, `${lv}: the desk stored "${kept}"`);
  const at = async (id) => { await page.evaluate((x) => window.__l4.go(x), id); await sleep(900); return page.evaluate(() => ({ t: document.querySelector('.w-stage, body').innerText, v: [...document.querySelectorAll('.w-main textarea')].map((e) => e.value).join('|') })); };
  const c3 = await at('C3'), half = S.C3.paths.stretch.q;
  expect(c3.t.includes(half) === (lv === 'stretch'), `${lv}: C3 ${lv === 'stretch' ? 'brings the harder case' : 'keeps the usual case'}`);
  if (lv !== 'stretch') expect(c3.t.toLowerCase().includes(S.C3.paths.support.compare.toLowerCase()) === (lv === 'support') || lv === 'core', `${lv}: C3 help`);
  const e3 = await at('E3'); expect(e3.t.includes(S.E3.paths.support.place) === (lv === 'support'), `${lv}: E3 ${lv === 'support' ? 'names the place' : 'does not name the place'}`);
  const f4 = await at('F4'), ex = S.F4.paths[lv]?.lead || S.F4.lead;
  expect(f4.t.includes(ex), `${lv}: F4 says "${ex}"`); expect((f4.v.length > 3) === (lv === 'support'), `${lv}: F4 ${lv === 'support' ? 'starts with a written case' : 'starts empty'}`);
  for (const [id, r] of [['C3', c3], ['E3', e3], ['F4', f4]]) expect(!/\b(support|stretch|level)\b/i.test(r.t), `${lv}: ${id} names no level`);
  same[lv] = (await at('C4')).t;
  await page.reload({ waitUntil: 'load' }).catch(() => {});
  await ctx.close();
}));
expect(same.support === same.core && same.core === same.stretch, 'the scored screen C4 is the same for all three');
await browser.close(); server.close();
console.log(bad ? `\ntest:adapt FAILED (${bad})` : '\ntest:adapt passed'); process.exit(bad ? 1 : 0);
