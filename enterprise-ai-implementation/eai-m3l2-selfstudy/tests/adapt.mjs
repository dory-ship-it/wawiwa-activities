// EAI M3 L2: the personal path (PP1) scenario, run by the kit's tools/test-adapt.mjs (node tools/test-adapt.mjs).
// Written 21 Dec 2026 (board: personal path yes; checkpoints on entering chapters 5 and 6).
//  A. the level logic (src/adapt.js) in Node, on this lesson's two checkpoints (7 items, then 4): the five journeys,
//     the thresholds and missing data.
//  B. the real engine in Chrome (?debug=1&level=...): each adaptive screen (F4, F5, G2, G3) shows its level's variant on
//     every level, and nothing on screen names a level.
// The full journey 1 (all right: stretch, then stretch) is walked end to end by tests/walk.mjs.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';
import { CONTENT_PATH, configureSrc } from '../tools/kit.mjs';
import { JOURNEYS, tally, levelAt, journeyOf, variantOf } from '../src/adapt.js';
await configureSrc();

const C = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
const S = Object.fromEntries(C.screens.map((s) => [s.id, s]));
const [CP1, CP2] = C.lesson.adapt.checkpoints;
const fails = [];
const ok = (m) => console.log('  ok   ' + m);
const fail = (m) => { fails.push(m); console.log('  FAIL ' + m); };
const expect = (cond, m) => (cond ? ok(m) : fail(m));

/* ---------- A. the level logic ---------- */
console.log('\nA. level logic (src/adapt.js), checkpoints c5 (7 items) and c6 (4 items)');
const resultsOf = (items, n) => Object.fromEntries(items.map((id, i) => [id, i < n ? 'correct' : 'wrong']));
const firstFrom = (res) => (id) => (res[id] ? { result: res[id] } : null);
const PERSONAS = { 1: [7, 4], 2: [6, 2], 3: [4, 4], 4: [2, 2], 5: [1, 1] };
for (const [j, [a, b]] of Object.entries(PERSONAS)) {
  const c5 = levelAt(CP1, tally(CP1.items, firstFrom(resultsOf(CP1.items, a))));
  const c6 = levelAt(CP2, tally(CP2.items, firstFrom(resultsOf(CP2.items, b))), c5);
  expect(c5 === JOURNEYS[j][0] && c6 === JOURNEYS[j][1] && journeyOf({ c4: c5, c5: c6 }) === Number(j),
    `journey ${j}: ${a}/7 then ${b}/4 = ${c5} > ${c6} (expected ${JOURNEYS[j].join(' > ')})`);
}
expect(levelAt(CP1, { answered: 3, correct: 3 }) === 'core', 'c5: 3 answered (fewer than 4) = core (missing data)');
expect(levelAt(CP1, { answered: 7, correct: 6 }) === 'stretch', 'c5: 6 of 7 = stretch');
expect(levelAt(CP1, { answered: 7, correct: 3 }) === 'core', 'c5: 3 of 7 = core');
expect(levelAt(CP1, { answered: 7, correct: 2 }) === 'support', 'c5: 2 of 7 = support');
expect(levelAt(CP2, { answered: 2, correct: 2 }, 'stretch') === 'core', 'c6: 2 answered (fewer than 3) = core');
for (const id of ['F4', 'F5', 'G2', 'G3']) {
  const s = S[id];
  for (const lv of ['support', 'core', 'stretch']) {
    const v = variantOf(s, lv);
    expect(v.template === s.template && v.instruction === s.instruction, `${id} ${lv}: same template and heading`);
  }
}

/* ---------- B. the engine, each level on each adaptive screen ---------- */
console.log('\nB. the engine: every level of every adaptive screen');
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const words = /\b(support|stretch|core level|level: (support|core|stretch))\b/i;
const probe = {
  F4: () => document.querySelector('.m-gt-text').textContent,
  F5: () => document.querySelector('.m-rm-line').textContent,
  G2: () => document.querySelector('.m-st-in')?.getAttribute('placeholder') || '',
  G3: () => document.querySelector('main').textContent,
};
const marker = {
  F4: (v) => v.cards[0].text.slice(0, 30),
  F5: (v) => v.cards[0].text.slice(1, 25),
  G2: (v) => v.fill[0].placeholder.slice(0, 30),
  G3: (v) => v.rows[0].text.slice(0, 30),
};
for (const id of ['F4', 'F5', 'G2', 'G3']) {
  for (const lv of ['support', 'core', 'stretch']) {
    await page.goto(`${base}?reset=1&debug=1&level=${lv}&screen=${id}`, { waitUntil: 'networkidle0' });
    await page.keyboard.press('Shift');
    await new Promise((r) => setTimeout(r, 600));
    // (F4: the three HR attempts come first, the same on every level; then the level's own cases)
    if (id === 'F4') for (const c of S.F4.hr.cases) { await page.click(`.m-gt-gate[data-id="${c.gate}"]`); await page.waitForSelector('[data-action="nextAttempt"]', { timeout: 6000 }); await page.click('[data-action="nextAttempt"]'); await new Promise((r) => setTimeout(r, 150)); }
    const text = await page.evaluate(probe[id]);
    const want = marker[id](variantOf(S[id], lv));
    expect(text.includes(want), `${id} ${lv}: shows its variant ("${want}...")`);
    const all = await page.evaluate(() => document.body.innerText);
    expect(!words.test(all.replace(/Explore|Review/g, '')), `${id} ${lv}: no level named on screen`);
  }
}
await browser.close(); server.close();

console.log(fails.length ? `\ntest:adapt FAILED (${fails.length})` : '\ntest:adapt passed');
process.exit(fails.length ? 1 : 0);
