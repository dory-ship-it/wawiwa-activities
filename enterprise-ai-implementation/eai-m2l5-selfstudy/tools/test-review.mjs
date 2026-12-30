// Review mode (?review=1) and the review page (review.html). Usage: npm run test:review
//  1. a normal run writes its state; then ?review=1 walks every screen with Next (never locked),
//     answers and opens things on the way, and Previous walks back; localStorage is byte-for-byte the
//     same afterwards, and with a mock SCORM 1.2 API present review mode makes no SCORM call at all
//  2. the toolbar on every screen: id, template, chapter, word count = src/review/words.js; red over 45
//  3. ?screen=ID&review=1 opens any screen, also one outside the slice route
//  4. review.html: one card per screen in review order, every thumbnail renders its own screen,
//     the "Over word limit" filter shows exactly the screens over the rule
//  5. the SCORM package holds no review file but src/review/words.js
//  6. (kit) review.html's slim top line: "Back to the hub" (kit.json hub ids) and "Open as a learner", nothing else
// The lesson may name the screen it answers and the screens it opens by id (tests/review.mjs export default
// { answerScreen, answer(page), screens }); without one, the first graded single-choice screen and the
// first three slice screens.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';
import { startServer, ROOT } from './serve.mjs';
import { chromePath } from './lib.mjs';
import { KIT, readContent, importLesson, configureSrc, lessonWords } from './kit.mjs';
await configureSrc();
const { screenWords } = await import('../src/review/words.js');
await lessonWords(); // kit 0.3.0: the lesson templates' own words, as the review toolbar counts them
const { chapterNo } = await import('../src/util.js');

const C = readContent();
const R = (await importLesson('review.mjs'))?.default || {};
// a screen with a real graded answer (a single choice: pick, then Check)
// kit 0.3.1 (M2 L5 pilot: it crashed on a lesson with no graded single decision): any graded one-answer decision (single,
// figure, table, scene); with none, the run's state comes from a step forward and the answer checks are skipped
const ANSWER = R.answerScreen || C.lesson.slice.find((id) => { const s = C.screens.find((x) => x.id === id); return s?.template === 'decision' && ['single', 'figure', 'table', 'scene'].includes(s.variant) && s.tracking?.[0]?.result === 'graded'; }) || null;
const answerOn = R.answer || (ANSWER ? async (p) => { await p.click('.w-opt[data-id="b"]'); await p.click('[data-action="check"]'); }
  : async (p) => { await p.click((await p.$('[data-action="start"]')) ? '[data-action="start"]' : '.w-next'); });
const ANSWER_ID = ANSWER ? C.screens.find((s) => s.id === ANSWER).tracking[0].id : null;
if (!ANSWER) console.log('  note: no graded one-answer decision in this lesson (tests/review.mjs may name answerScreen): the state of the run comes from one step forward');
const S = Object.fromEntries(C.screens.map((s) => [s.id, s]));
const MOCK = readFileSync(join(ROOT, 'tools', 'scorm-mock.js'), 'utf8');
const fails = [];
const ok = (m) => console.log('  ok   ' + m);
const fail = (m) => { fails.push(m); console.log('  FAIL ' + m); };
const expect = (cond, m) => (cond ? ok(m) : fail(m));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// the review order, as the engine builds it
const listed = C.chapters.flatMap((c) => c.screens).filter((id) => S[id]);
const ORDER = [...new Set([...listed, ...C.screens.map((s) => s.id)])];

const server = await startServer(0);
const ORIGIN = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--disable-extensions', '--hide-scrollbars'] });

async function open(path, { size = [1280, 720], lms = null } = {}) {
  const p = await browser.newPage();
  if (lms) await p.evaluateOnNewDocument(`${MOCK}\n;window.installScormMock(${JSON.stringify(lms)});`);
  p.errors = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') p.errors.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => p.errors.push('pageerror: ' + e.message));
  await p.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(ORIGIN + path, { waitUntil: 'networkidle0' });
  return p;
}
const storage = (p) => p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage).sort())));
const bar = (p) => p.evaluate(() => {
  const b = document.querySelector('.rv-bar');
  return b && { screen: b.dataset.screen, id: b.querySelector('.rv-id').textContent, tpl: b.querySelector('.rv-tpl').textContent, chap: b.querySelector('.rv-chap').textContent,
    words: b.querySelector('.rv-words').textContent, over: b.querySelector('.rv-words').dataset.over, red: getComputedStyle(b.querySelector('.rv-words')).backgroundColor,
    href: b.querySelector('.rv-overview').getAttribute('href'), current: window.__l4.current, locked: document.querySelector('.w-next').dataset.locked };
});

/* ---------- 1 and 2: a real run's state, then review mode walks everything and leaves it alone ---------- */
console.log('\nreview mode: walk, toolbar, no writes');
{
  const p = await open(`/index.html?reset=1&live=0&screen=${ANSWER || C.lesson.slice[0]}`);
  await p.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded');
  await answerOn(p); // a real answer (select, then Check): the normal run writes its state
  await wait(200);
  const before = await storage(p);
  expect(before.includes(KIT.storageKey) && (!ANSWER_ID || before.includes(ANSWER_ID)), `normal run: the state${ANSWER ? ` with the ${ANSWER} answer` : ''} is in localStorage (${KIT.storageKey})`);

  await p.goto(ORIGIN + '/index.html?review=1', { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.__l4 && document.querySelector('.rv-bar') && document.fonts.status === 'loaded');
  const first = await bar(p);
  expect(first.current === ORDER[0] && !(await p.$('.w-dialog')), `?review=1 opens on ${first.current}, no resume prompt`);
  let walked = [], toolbarFails = [], locked = [];
  for (let i = 0; i < ORDER.length; i++) {
    const b = await bar(p);
    walked.push(b.current);
    const w = screenWords(S[b.current], C);
    const ch = C.chapters.find((c) => c.id === S[b.current].chapter);
    const want = { id: b.current, tpl: S[b.current].template + (S[b.current].variant ? ' / ' + S[b.current].variant : ''), chap: `Ch ${chapterNo(C, ch.id)} · ${ch.title}`, over: String(w.over) };
    if (b.id !== want.id || b.tpl !== want.tpl || b.chap !== want.chap || !b.words.startsWith(w.max + ' words') || b.over !== want.over || b.href !== 'review.html#' + b.current
      || (w.over && b.red !== 'rgb(204, 0, 0)')) toolbarFails.push(`${b.current}: ${JSON.stringify(b)}`);
    if (b.locked !== 'false') locked.push(b.current);
    // touch the screen: the first option or card, if there is one (answers stay in memory only)
    await p.evaluate(() => { const o = document.querySelector('.w-main .w-opt, .w-main .w-map-tab, .w-main .d-bring-btn, .w-main .d-tile-head, .w-main .d-qc-btn, .w-main .d-goal, .w-main [data-action="explore"]'); if (o) o.click(); });
    // Next in the footer (O1 has no footer by design: its "Start the lesson" is its Next)
    if (i < ORDER.length - 1) { await p.click((await p.$('[data-action="start"]')) ? '[data-action="start"]' : '.w-next'); await wait(60); }
  }
  expect(walked.join() === ORDER.join(), `Next walks all ${ORDER.length} screens in chapter order (${walked.join(' ')})`);
  expect(!locked.length, 'Next never locked in review mode' + (locked.length ? ': locked on ' + locked.join(', ') : ''));
  expect(!toolbarFails.length, 'toolbar on every screen: id, template, chapter, word count from src/review/words.js, red over the budget (35 practice, 45 presentation), Overview link' + (toolbarFails.length ? '\n         ' + toolbarFails.join('\n         ') : ''));
  const back = [];
  for (let i = 0; i < 4; i++) { await p.click('.w-prev'); await wait(60); back.push(await p.evaluate(() => window.__l4.current)); }
  expect(back.join() === ORDER.slice(-5, -1).reverse().join(), `Previous walks back in order (${back.join(' ')})`);
  // the menu's Start over in review mode clears memory only
  await p.evaluate(() => window.__l4.startOver());
  const after = await storage(p);
  expect(after === before, `localStorage unchanged after the review walk (${before.length} chars before and after)`);
  expect(!p.errors.length, 'review walk: no console errors' + (p.errors.length ? ': ' + p.errors.slice(0, 5).join(' | ') : ''));
  await p.close();
}

/* ---------- no SCORM calls with an LMS present ---------- */
{
  const p = await open(`/index.html?review=1&screen=${ANSWER || C.lesson.slice[1] || C.lesson.slice[0]}`, { lms: {} });
  await p.waitForFunction(() => window.__l4 && document.querySelector('.rv-bar'));
  await answerOn(p); // (FX7: select, then Check)
  await p.click('.w-next');
  await wait(200);
  const r = await p.evaluate(() => ({ mode: window.__l4.tracking.mode, report: window.__scormMock.report(), events: window.__l4.tracking.events.length }));
  expect(r.mode === 'off' && r.report.calls.length === 0 && !r.report.initialized && (r.events > 0 || !ANSWER),
    `with a SCORM 1.2 API present, review mode makes ${r.report.calls.length} SCORM calls (events still on the bus: ${r.events})`);
  await p.close();
}

/* ---------- 3: any screen by id ---------- */
{
  const outside = ORDER.filter((id) => !C.lesson.slice.includes(id));
  const ids = [...(R.screens || C.lesson.slice.slice(1, 4)), ...outside];
  const got = [];
  for (const id of ids) {
    const p = await open(`/index.html?screen=${id}&review=1`);
    await p.waitForFunction(() => window.__l4 && document.querySelector('.rv-bar'));
    got.push((await bar(p)).current);
    await p.close();
  }
  expect(got.join() === ids.join(), `?screen=ID&review=1 opens ${ids.join(', ')}` + (outside.length ? '' : ' (every screen is in the slice today)'));
}

/* ---------- 4: review.html ---------- */
console.log('\nreview.html');
{
  const p = await open('/review.html', { size: [1600, 900] });
  await p.waitForSelector('.rv-chapter .rv-card');
  const cards = await p.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].map((a) => ({ id: a.id, href: a.getAttribute('href'), target: a.target,
    words: a.querySelector('.rv-meta-words').textContent, over: a.dataset.over })));
  expect(cards.map((c) => c.id).join() === ORDER.join() && cards.every((c) => c.href === `index.html?screen=${c.id}&review=1` && c.target === '_blank'),
    `${cards.length} cards in review order, each opens index.html?screen=ID&review=1 in a new tab`);
  const wrong = cards.filter((c) => { const w = screenWords(S[c.id], C); return !c.words.startsWith(w.max + ' w') || c.over !== String(w.over || w.longFeedback > 0); });
  expect(!wrong.length, 'word counts under the thumbnails match src/review/words.js' + (wrong.length ? ': ' + wrong.map((c) => c.id).join(', ') : ''));
  // FX3: the chapter rows numbered 1 to 7 from the chapters' order, the content version in the header
  const heads = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.rv-chapter-head')].map((x) => x.firstChild.textContent), sum: document.querySelector('.rv-summary').textContent }));
  expect(heads.rows.join('|') === C.chapters.filter((c) => c.screens.length).map((c) => `Chapter ${chapterNo(C, c.id)} · ${c.title}`).join('|') && heads.sum.endsWith(`content ${C.lesson.contentVersion}`),
    `review.html rows: ${heads.rows.join(', ')}; header "...${heads.sum.slice(-45)}"`);
  const meta = await p.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].map((a) => ({ id: a.id, tpl: a.querySelector('.rv-meta-tpl').textContent, idText: a.querySelector('.rv-meta-id').textContent })));
  expect(meta.every((x) => x.idText === x.id && x.tpl === S[x.id].template + (S[x.id].variant ? ' / ' + S[x.id].variant : '')), 'every card shows its id, template and word count');
  const loadedEarly = await p.evaluate(() => document.querySelectorAll('.rv-frame iframe[src]').length);
  expect(loadedEarly < cards.length, `thumbnails load lazily (${loadedEarly} of ${cards.length} on arrival)`);
  // scroll through the page, then every thumbnail must show its own screen
  for (let y = 0; y < 12; y++) { await p.evaluate(() => window.scrollBy(0, 700)); await wait(250); }
  await p.waitForFunction((n) => document.querySelectorAll('.rv-frame[data-state="loaded"]').length === n, { timeout: 60000 }, cards.length).catch(() => {});
  const frames = await p.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].map((a) => {
    const f = a.querySelector('iframe');
    let cur = null, err = null, bar = null, main = 0;
    try { const w = f.contentWindow; cur = w.__l4?.current; err = !w.document.getElementById('boot-error')?.hidden; bar = !!w.document.querySelector('.rv-bar'); main = w.document.querySelector('.w-main')?.children.length || 0; } catch (e) { err = e.message; }
    return { id: a.id, cur, err, bar, main, scale: getComputedStyle(f).transform };
  }));
  const bad = frames.filter((f) => f.cur !== f.id || f.err || f.bar || !f.main);
  expect(!bad.length, `every thumbnail renders its own screen (${frames.length - bad.length} of ${frames.length}), no boot error, no toolbar inside` + (bad.length ? ': ' + JSON.stringify(bad.slice(0, 3)) : ''));
  expect(frames.every((f) => f.scale === 'matrix(0.375, 0, 0, 0.375, 0, 0)'), 'thumbnails are the 1280 x 720 stage at 37.5% (FX7: 480 px cards)');
  // CO1: the coach row after the chapters: O3 demo; S04 closed + hint, open, tip, thinking, cap; S21 locked
  await p.evaluate(() => document.querySelector('.rv-coach').scrollIntoView());
  await p.waitForFunction(() => [...document.querySelectorAll('.rv-coach .rv-frame')].every((f) => f.dataset.state === 'loaded'), { timeout: 30000 }).catch(() => {});
  const coach = await p.evaluate(() => [...document.querySelectorAll('.rv-coach .rv-card')].map((a) => {
    const w = a.querySelector('iframe').contentWindow, d = w.document;
    const panel = d.querySelector('.w-coach-panel');
    return { key: a.dataset.screen + ':' + a.dataset.coach, cur: w.__l4?.current, hint: !d.querySelector('.w-coach-hint').hidden, open: !panel.hidden,
      msgs: [...panel.querySelectorAll('.w-coach-msg')].map((m) => m.dataset.from).join(','), busy: panel.querySelector('.w-coach-log').getAttribute('aria-busy'),
      locked: d.querySelector('.w-coach-launcher').dataset.locked, cd: w.__l4?.state.g.cd, h: w.__l4?.state.h };
  }));
  const co = KIT.review?.coachScreen || C.lesson.slice.find((id) => S[id]?.coach?.tip);
  const want = { [C.ui.coach.demoOn + ':demo']: (c) => c.open && c.msgs === 'coach', [co + ':hint']: (c) => c.hint && !c.open, [co + ':open']: (c) => c.open && c.msgs === 'coach', [co + ':tip']: (c) => c.open && c.msgs === 'coach,you,coach' };
  const coachBad = coach.filter((c) => !want[c.key] || !want[c.key](c) || c.cur !== c.key.split(':')[0] || c.cd !== undefined || (c.h || '').includes('a')); // the coach's own writes: the dock, hint letter a
  expect(coach.length === 4 && !coachBad.length, `coach row: ${coach.map((c) => c.key).join(', ')}, each in its state, nothing written${coachBad.length ? ': ' + JSON.stringify(coachBad) : ''}`);
  // CO2: the row says where the live chat is; no thumbnail frames the live page (review mode never does)
  const liveRow = await p.evaluate(() => ({ note: document.querySelector('.rv-coach .rv-coach-live')?.textContent,
    framed: [...document.querySelectorAll('.rv-coach .rv-frame iframe')].filter((f) => f.contentDocument?.querySelector('.w-coach-frame')).length }));
  const noteWant = KIT.review?.coachNote || (KIT.coach?.url ? 'Live AI coach: framed only in the live lesson, never in review mode.' : 'Offline tips only (no live coach page).');
  expect(liveRow.note === noteWant && liveRow.framed === 0, `coach row note: "${liveRow.note}"; no thumbnail frames the live page`);
  // 6. (kit) the slim top line: back to the hub, open as a learner, and nothing else
  const top = await p.evaluate(() => { const n = document.querySelector('.rv-topline'); return n && { first: document.querySelector('#review').firstElementChild === n, links: [...n.children].map((a) => [a.textContent, a.getAttribute('href'), a.target || '']) }; });
  const hubHref = `../../self-study-hub/#/${KIT.hub.course}/${KIT.hub.lesson}`;
  expect(top && top.first && JSON.stringify(top.links) === JSON.stringify([['Back to the hub', hubHref, ''], ['Open as a learner', 'index.html', '_blank']]),
    `review.html top line: ${top ? top.links.map(([t, h]) => `"${t}" ${h}`).join(', ') : 'missing'} (nothing else)`);
  // filters
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('.rv-filter[data-kind="over"]');
  const overShown = await p.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].filter((a) => !a.hidden).map((a) => a.id));
  const overWant = ORDER.filter((id) => { const w = screenWords(S[id], C); return w.over || w.longFeedback > 0; });
  expect(overShown.join() === overWant.join(), `"Over word budget" shows ${overShown.join(', ') || 'none'} (expected ${overWant.join(', ') || 'none'}: the screens kept over the standard budget by the work order)`);
  const ch0 = C.chapters.find((c) => c.screens.length);
  await p.click(`.rv-filter[data-kind="${ch0.id}"]`);
  const ch1 = await p.evaluate(() => [...document.querySelectorAll('.rv-chapter .rv-card')].filter((a) => !a.hidden).map((a) => a.id));
  expect(ch1.join() === ch0.screens.join(), `chapter filter "${ch0.id}" shows ${ch1.join(', ')}`);
  expect(!p.errors.length, 'review.html: no console errors' + (p.errors.length ? ': ' + p.errors.slice(0, 5).join(' | ') : ''));
  await p.close();
}

/* ---------- 5: the SCORM package has no review file ---------- */
console.log('\npackage');
{
  execFileSync(process.execPath, [join(ROOT, 'tools', 'package-scorm.mjs')], { cwd: ROOT, stdio: 'pipe' });
  const zip = readFileSync(join(ROOT, 'dist', `${KIT.id}-scorm12.zip`));
  // the first entry is imsmanifest.xml (local header: method at 8, sizes at 18, name and extra lengths at 26, 28)
  const nameLen = zip.readUInt16LE(26), extraLen = zip.readUInt16LE(28), size = zip.readUInt32LE(18), method = zip.readUInt16LE(8);
  const body = zip.subarray(30 + nameLen + extraLen, 30 + nameLen + extraLen + size);
  const manifest = (method === 8 ? inflateRawSync(body) : body).toString('utf8');
  const names = [...manifest.matchAll(/<file href="([^"]+)"\/>/g)].map((m) => m[1]);
  const zipNames = zip.toString('latin1'); // entry names are stored as plain text in the headers
  expect(names.length > 0 && !names.some((n) => n === 'review.html' || (n.startsWith('src/review/') && n !== 'src/review/words.js')) && !zipNames.replaceAll('src/review/words.js', '').includes('src/review/') && !zipNames.includes('review.html'),
    `SCORM package: ${names.length} files in imsmanifest.xml, none from review.html or src/review/ but words.js (the engine imports it, kit 0.3.28), and none in the zip`);
}

await browser.close();
server.close();
console.log(fails.length ? `\ntest:review FAILED (${fails.length})` : '\ntest:review passed');
process.exit(fails.length ? 1 : 0);
