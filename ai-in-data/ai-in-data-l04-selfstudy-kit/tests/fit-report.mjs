// AI in Data L4 (version B): how tall every page is, measured in the browser at 1280 x 720 with every answer open.
// planning/build-content.py splits a long part over screens by a rough estimate; this report is the measure it is
// tuned against (a page may be 536 px high: from 26 px under the bar to the Previous / Next row; a question's panel
// with its feedback card must end above that row too). Usage: node tests/fit-report.mjs [--blocks] [--write]   (--write: planning/heights.json, each block's height, for the builder)
import puppeteer from 'puppeteer-core';
import { chromePath } from '../tools/lib.mjs';
import { startServer } from '../tools/serve.mjs';
import { readContent } from '../tools/kit.mjs';
const C = readContent();
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
const MAX = 536, QUIZ_BOTTOM = 566; // (stage px inside the main zone; the Previous / Next row starts at 575)
const HEIGHTS = {};
let over = 0;
for (const s of C.screens.filter((x) => x.template === 'gPage' || x.template === 'gQuiz')) {
  await page.goto(`${base}?reset=1&live=0&screen=${s.id}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  const r = await page.evaluate(() => {
    document.querySelectorAll('[data-action="reveal"]').forEach((b) => b.click());
    document.querySelectorAll('[data-action="counts"]').forEach((b) => b.click());
    const k = document.querySelector('.w-main').getBoundingClientRect().height / document.querySelector('.w-main').offsetHeight || 1;
    const quiz = document.querySelector('.g-quiz');
    if (quiz) {
      // a question: answered right (the longest state: the kit's feedback card under the panel, with her feedback)
      const pick = (b) => { b.click(); document.querySelector('[data-action="check"]').click(); };
      const wrong = [...quiz.querySelectorAll('.w-ans')];
      return { quiz: true, pick: wrong.map((b) => b.dataset.id) };
    }
    const panel = document.querySelector('.g-page');
    const kids = [...document.querySelectorAll('.g-main > *, .g-side > *')].map((e) => [e.className.split(' ').pop(), Math.ceil(e.getBoundingClientRect().height / k), e.dataset.k]);
    return { h: Math.max(panel.scrollHeight, Math.round(panel.getBoundingClientRect().height / k)), head: Math.round(document.querySelector('.g-head').getBoundingClientRect().height / k), kids };
  });
  if (r.quiz) {
    const right = s.options.find((o) => o.correct).id, wrong = s.options.filter((o) => !o.correct).map((o) => o.id);
    const bottoms = [];
    const bottom = () => page.evaluate(() => { const m = document.querySelector('.w-main').getBoundingClientRect(), k = m.height / document.querySelector('.w-main').offsetHeight || 1;
      return Math.round(Math.max(...[...document.querySelectorAll('.g-quiz, .w-band .w-strip')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().bottom - m.top)) / k); });
    for (const id of [...wrong, right]) {
      await page.evaluate((x) => { document.querySelector(`.g-quiz .w-ans[data-id="${x}"]`).click(); document.querySelector('[data-action="check"]').click(); }, id);
      await new Promise((res) => setTimeout(res, 60));
      bottoms.push(await bottom());
    }
    const low = Math.max(...bottoms);
    if (low > QUIZ_BOTTOM) over++;
    console.log(`${low > QUIZ_BOTTOM ? 'OVER ' : '     '}${s.id.padEnd(6)} question, lowest edge ${low} (limit ${QUIZ_BOTTOM})  ${s.question.slice(0, 50)}`);
    continue;
  }
  let aside = 0;
  if (s.aside) {
    await page.evaluate(() => document.querySelector('[data-action="aside"]').click());
    aside = await page.evaluate(() => document.querySelector('.g-page').scrollHeight);
  }
  if (!s.side) for (const [, h, k] of r.kids) if (k) HEIGHTS[k] = h;
  const tall = Math.max(r.h, aside);
  if (tall > MAX) over++;
  console.log(`${tall > MAX ? 'OVER ' : '     '}${s.id.padEnd(6)} ${String(r.h).padStart(4)}${aside ? ' aside ' + aside : ''}  head ${r.head}  ${process.argv.includes('--blocks') ? r.kids.map(([c, h]) => c + ' ' + h).join(', ') : ''}  ${s.instruction.slice(0, 40)}`);
}
console.log(over ? `\n${over} page(s) too tall` : `\nevery page fits in ${MAX} px, every question above the Previous / Next row`);
if (process.argv.includes('--write')) {
  const { writeFileSync, existsSync, readFileSync } = await import('node:fs');
  const file = new URL('../planning/heights.json', import.meta.url);
  const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  writeFileSync(file, JSON.stringify(process.argv.includes('--fresh') ? HEIGHTS : { ...old, ...HEIGHTS }, null, 0) + '\n');
  console.log(`planning/heights.json: ${Object.keys(HEIGHTS).length} blocks measured`);
}
await browser.close();
server.close();
process.exit(over ? 1 : 0);
