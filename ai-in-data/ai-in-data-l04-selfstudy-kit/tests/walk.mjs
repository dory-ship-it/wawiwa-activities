// AI in Data L4 (version B for Talia): the keyboard walk of the whole lesson, O1 to the last screen, run by the kit's
// tools/walk.mjs (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// On every screen: focus on the heading, Next open (her guide locks nothing), every word of the content on the
// screen (her prompts and verbatim replies character for character), every control worked by keyboard with her own
// answers and her own messages, the layout checks of tools/lib.mjs. Then the tracking, the menu, the locked coach,
// a resume. The first question of each of her four quizzes is answered wrong once on purpose.
// One thing is not a key press: the six class lists of her sort are native <select>s, set with Puppeteer's select()
// (headless Chrome on macOS opens no list popup); focus still reaches each one by Tab.
import { SCORM, C, UI, S, ok, fail, expect, wait, open, press, isActive, tabTo, act, nextState, events, expectLayout, goNext, newTabFrom, finishRun } from '../tools/walk-lib.mjs';
import { existsSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/walk-lib.mjs';

const G = C.guide;
const fold = (s) => String(s).replace(/\s+/g, ' ').trim();
const fmt = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
const runText = (r) => (typeof r === 'string' ? r : r.map((x) => x.t).join(''));
const right = (opts) => opts.find((o) => o.correct).id;

// every string of a guide screen that must be on the screen
function wordsOf(list, out = []) {
  for (const b of list || []) {
    if (b.type === 'p' || b.type === 'rule') out.push(runText(b.text));
    if (b.type === 'foot') out.push(b.text);
    if (b.type === 'list') b.items.forEach((i) => out.push(runText(i)));
    if (b.type === 'table') [b.head, ...b.rows].forEach((r) => r.forEach((c) => out.push(c)));
    if (b.type === 'pre') out.push(b.label, b.text, b.copy);
    if (b.type === 'reveal') { out.push(runText(b.q), b.summary); wordsOf(b.blocks, out); }
    if (b.type === 'files') b.items.forEach((f) => out.push(f.name));
    if (b.type === 'checks') out.push(...b.items);
    if (b.type === 'counts') { b.rows.forEach((r) => out.push(r.label)); out.push(b.button); }
    if (b.type === 'sort') { b.rows.forEach((r) => out.push(r.text)); out.push(...b.classes, b.button); }
    if (b.type === 'cycle') out.push(...b.steps, b.back);
  }
  return out.filter(Boolean);
}
async function expectWords(p, id) {
  const s = S[id];
  const kit = !['gPage', 'gQuiz'].includes(s.template);
  const want = kit ? [s.kicker, s.instruction, s.sub, s.lead, s.label, s.number, s.title]
    : [s.eyebrow, s.chip, s.counter, s.instruction, s.question, s.fb && null, ...(s.options || []).flatMap((o) => [o.letter, o.label]), ...wordsOf(s.blocks), ...wordsOf(s.side), s.aside?.summary, ...wordsOf(s.aside?.blocks)];
  const got = await p.evaluate((sel) => ({ text: document.querySelector(sel).textContent, pres: [...document.querySelectorAll(sel + ' pre')].map((x) => x.textContent) }), kit ? '.w-main' : '.g-panel');
  const page = fold(got.text);
  const missing = want.filter(Boolean).map(fold).filter((t) => !page.includes(t));
  const pres = [...(s.blocks || []), ...(s.side || []), ...(s.aside?.blocks || [])].flatMap((b) => (b.type === 'reveal' ? b.blocks : [b])).filter((b) => b.type === 'pre').map((b) => b.text);
  const exact = pres.every((t) => got.pres.includes(t));
  expect(!missing.length && exact, `${id}: every word of the content is on the screen (${want.filter(Boolean).length} strings${pres.length ? `, ${pres.length} prompt or reply exact` : ''})` + (missing.length ? ': missing "' + missing[0].slice(0, 70) + '"' : '') + (exact ? '' : ' (a prompt or reply differs)'));
}

// a new screen: the right id, focus on its heading, Next open with no lock
async function arrive(p, id) {
  await p.waitForFunction((x) => window.__l4.current === x, { timeout: 8000 }, id).catch(() => {});
  const r = await p.evaluate(() => ({ id: window.__l4.current, focus: document.activeElement?.id, text: document.activeElement?.textContent.replace(/\s+/g, ' ').trim() }));
  const n = await nextState(p);
  const s = S[id];
  expect(r.id === id && r.focus === 'w-instruction' && r.text === fold(s.instruction) && !n.locked && n.aria === null,
    `${id}: focus on the heading "${(r.text || '').slice(0, 60)}", Next open` + (r.id !== id ? ` (on ${r.id})` : '') + (n.locked ? ' (Next is locked)' : ''));
  await press(p, 'Shift');
  await expectWords(p, id);
  await expectLayout(p, id);
}
const fb = (p, sel = '.g-panel > .g-fb, .g-counts .g-fb, .g-sortfoot .g-fb') => p.evaluate((x) => { const e = [...document.querySelectorAll(x)].find((f) => !f.hidden); return e ? { text: e.textContent, state: e.dataset.state, live: e.getAttribute('aria-live') } : null; }, sel);

async function workPage(p, id) {
  const s = S[id];
  const did = [];
  const all = [...(s.blocks || []), ...(s.side || [])];
  // her "Compare with the expected answer"
  const reveals = all.filter((b) => b.type === 'reveal').length;
  for (let i = 0; i < reveals; i++) await act(p, '[data-action="reveal"][aria-expanded="false"]');
  if (reveals) {
    const open = await p.evaluate(() => [...document.querySelectorAll('.g-reveal-body')].filter((b) => !b.hidden && b.getClientRects().length).length);
    expect(open === reveals, `${id}: ${reveals} answer(s) closed on arrival, opened by keyboard (${open} open)`);
    did.push('answers');
  }
  // her Copy button
  if (all.some((b) => b.copy)) {
    await act(p, '[data-action="copy"]');
    await p.waitForFunction((t) => document.activeElement.textContent.trim() === t, { timeout: 2000 }, G.copied).catch(() => {});
    const label = await p.evaluate(() => document.activeElement.textContent.trim());
    expect(label === G.copied, `${id}: Copy says "${label}"`);
    did.push('copy');
  }
  // her prediction list
  const checks = all.find((b) => b.type === 'checks');
  if (checks) {
    for (let i = 0; i < checks.items.length; i++) await act(p, '.g-check input:not(:checked)', ' ');
    const n = await p.evaluate(() => document.querySelectorAll('.g-check input:checked').length);
    expect(n === checks.items.length && !(await fb(p)), `${id}: ${n} predictions ticked by keyboard, no score and no message (as on her page)`);
    did.push('ticks');
  }
  // her six counts: one wrong first, then all right
  const counts = all.find((b) => b.type === 'counts');
  if (counts) {
    const open = counts.rows.map((r, i) => [r, i]).filter(([r]) => r.answer !== undefined);
    const fixed = await p.evaluate(() => [...document.querySelectorAll('.g-count input:disabled')].map((i) => i.value));
    expect(fixed.join() === counts.rows.filter((r) => r.value !== undefined).map((r) => r.value).join(), `${id}: her given count is filled in and closed (${fixed.join()})`);
    for (const [k, [r, i]] of open.entries()) { await tabTo(p, '#g-count-' + i); await p.keyboard.type(k === open.length - 1 ? String(Number(r.answer) + 1) : r.answer); }
    await act(p, '[data-action="counts"]');
    let f = await fb(p);
    expect(f?.text === fmt(G.countsSome, { ok: open.length - 1, tot: open.length }) && f.state === 'no' && f.live === 'polite', `${id}: one count wrong: "${f?.text}"`);
    await expectLayout(p, `${id} counts, one wrong`);
    const [lastRow, lastI] = open[open.length - 1];
    await tabTo(p, '#g-count-' + lastI, { back: true });
    await press(p, 'Backspace', 4);
    await p.keyboard.type(lastRow.answer);
    await act(p, '[data-action="counts"]');
    f = await fb(p);
    expect(f?.text === G.countsAll && f.state === 'ok', `${id}: all counts right: "${f?.text}"`);
    did.push('counts');
  }
  // her sort: all right but one, her reasons under each row
  const sort = all.find((b) => b.type === 'sort');
  if (sort) {
    for (let i = 0; i < sort.rows.length; i++) {
      await tabTo(p, `.g-sortrow:nth-child(${i + 1}) select`);
      const pick = i === 0 ? sort.classes.find((c) => c !== sort.rows[0].class) : sort.rows[i].class;
      await p.select(`.g-sortrow:nth-child(${i + 1}) select`, pick);
    }
    await act(p, '[data-action="sort"]');
    const r = await p.evaluate(() => [...document.querySelectorAll('.g-sortrow')].map((x) => ({ state: x.dataset.state, why: x.querySelector('.g-why').textContent, label: x.querySelector('select').getAttribute('aria-label') })));
    const f = await fb(p);
    const wantWhy = sort.rows.map((x, i) => (i === 0 ? G.sortNo : G.sortYes) + x.why);
    expect(r.map((x) => x.why).join('|') === wantWhy.join('|') && r.every((x, i) => x.label === sort.rows[i].text) && f?.text === fmt(G.sortDone, { ok: sort.rows.length - 1 }),
      `${id}: her sort checked, ${sort.rows.length - 1} of ${sort.rows.length} right, her reason under each row, "${f?.text}"`);
    did.push('sort');
  }
  // her re-run diagram
  const cycle = all.find((b) => b.type === 'cycle');
  if (cycle) {
    const c = await p.evaluate(() => { const f = document.querySelector('.g-cycle'); return { role: f.getAttribute('role'), alt: f.getAttribute('aria-label') }; });
    expect(c.role === 'img' && c.alt === cycle.alt, `${id}: her diagram, described for a screen reader with her own description`);
  }
  // the files she names in bold: a download each; her games: the live page in a new tab
  const files = all.filter((b) => b.type === 'files').flatMap((b) => b.items);
  for (const f of files.filter((x) => !x.newTab)) {
    const disk = join(ROOT, f.href);
    const a = await p.evaluate((name) => { const l = [...document.querySelectorAll('a[data-action="file"]')].find((x) => x.getAttribute('download') === name); return l ? { href: l.getAttribute('href'), text: l.textContent.trim() } : null; }, f.name);
    const served = a ? await p.evaluate((href) => fetch(href).then((r) => r.ok && r.blob()).then((b) => (b ? b.size : 0)), a.href) : 0;
    expect(a && a.text === f.name && existsSync(disk) && served === statSync(disk).size && served > 0, `${id}: "${f.name}" is a download button (${served} bytes served)`);
  }
  if (files.some((x) => !x.newTab)) { expect(await tabTo(p, 'a[data-action="file"]'), `${id}: the keyboard reaches the download button`); did.push('files'); }
  for (const f of files.filter((x) => x.newTab)) {
    await tabTo(p, 'a[data-action="game"]');
    const a = await p.evaluate(() => { const l = document.activeElement; return { target: l.target, rel: l.rel, href: l.href, name: l.textContent.trim() }; });
    const want = C.links[f.href.replace('@links.', '')];
    const url = await newTabFrom(p);
    const here = await p.evaluate(() => window.__l4.current);
    expect(url.startsWith(want) && a.href === want && a.target === '_blank' && /noopener/.test(a.rel) && a.name.includes(f.name) && a.name.includes(UI.newTabNote) && here === id,
      `${id}: her game "${f.name}" opened ${url || '(no tab)'} in a new tab, the lesson stayed on ${here}`);
    did.push('game');
  }
  // her collapsed help
  if (s.aside) {
    await act(p, '[data-action="aside"]');
    const a = await p.evaluate(() => ({ open: !document.querySelector('.g-aside').hidden && document.querySelector('.g-body').hidden, focus: document.activeElement.className, title: document.activeElement.textContent }));
    expect(a.open && a.focus === 'g-aside-title' && a.title === s.aside.summary, `${id}: "${s.aside.summary}" opened by keyboard, focus on its title`);
    await expectLayout(p, `${id} help open`);
    await act(p, '[data-action="aside-close"]');
    expect(await isActive(p, '[data-action="aside"]') && await p.evaluate(() => document.querySelector('.g-aside').hidden && !document.querySelector('.g-body').hidden), `${id}: Close brings the page back, focus on the help button`);
    did.push('help');
  }
  return did.join('+') || 'read';
}

const WRONG_FIRST = new Set(); // the first question of each quiz
async function workQuiz(p, id) {
  const s = S[id];
  const good = right(s.options);
  let note = 'right';
  if (s.round[0] === 1) {
    WRONG_FIRST.add(s.tracking[0].id);
    const bad = s.options.find((o) => !o.correct).id;
    await act(p, `.g-opt[data-id="${bad}"]`);
    const f = await fb(p);
    const st = await p.evaluate((x) => ({ off: document.querySelector(`.g-opt[data-id="${x}"]`).disabled, others: [...document.querySelectorAll('.g-opt:not(:disabled)')].length, focus: document.activeElement.className }), bad);
    expect(f?.text === G.quizWrong && f.state === 'no' && f.live === 'polite' && st.off && st.others === s.options.length - 1 && st.focus === 'g-opt' && !(await nextState(p)).locked,
      `${id}: a wrong option says "${f?.text}", that option closes, the others stay open, Next stays open`);
    await expectLayout(p, `${id} one wrong`);
    note = 'wrong, then right';
  }
  await act(p, `.g-opt[data-id="${good}"]`);
  const f = await fb(p);
  const st = await p.evaluate(() => ({ open: [...document.querySelectorAll('.g-opt:not(:disabled)')].length, right: document.querySelector('.g-opt[data-result="right"]')?.dataset.id }));
  expect(f?.text === G.quizCorrect + s.fb && f.state === 'ok' && st.open === 0 && st.right === good && await isActive(p, '.w-next'), `${id}: the right option says "${G.quizCorrect.trim()}" and her feedback, focus on Next`);
  return note;
}

async function workVideo(p, id) {
  const s = S[id];
  await p.waitForFunction(() => document.querySelector('.w-video').readyState >= 2, { timeout: 20000 }).catch(() => {});
  await act(p, '[data-action="bigplay"]');
  await p.waitForFunction(() => document.querySelector('.w-video').currentTime > 0.3, { timeout: 15000 }).catch(() => {});
  // the captions: the kit reads the film's own WebVTT file and shows the line inside the picture
  const vtt = readFileSync(join(ROOT, s.media.captions[0].src), 'utf8');
  const first = vtt.match(/(\d+):(\d+):(\d+)\.(\d+) -->/) || vtt.match(/()(\d+):(\d+)\.(\d+) -->/);
  const at = Number(first[1] || 0) * 3600 + Number(first[2]) * 60 + Number(first[3]) + Number(first[4]) / 1000 + 0.4;
  await p.evaluate((t) => { const x = document.querySelector('.w-video'); x.pause(); x.currentTime = t; }, at);
  await p.waitForFunction(() => document.querySelector('.w-caption').textContent.trim().length > 0, { timeout: 5000 }).catch(() => {});
  if (await p.evaluate(() => document.querySelector('.w-cc').getAttribute('aria-pressed') !== 'true')) await act(p, '.w-cc');
  const v = await p.evaluate(() => { const x = document.querySelector('.w-video'), c = document.querySelector('.w-caption'); return { t: x.currentTime, d: x.duration, src: x.currentSrc, cap: c.textContent.trim(), shown: !c.hidden && c.getClientRects().length > 0, stop: !document.querySelector('.w-stop-view')?.hidden }; });
  expect(v.t > 0 && Math.abs(v.d - s.media.duration) < 1 && v.src.includes(s.media.src) && v.cap && v.shown && fold(vtt).includes(fold(v.cap)) && !v.stop && !(await nextState(p)).locked,
    `${id}: the film plays by keyboard (${v.d.toFixed(0)} s), its caption line shows ("${v.cap.slice(0, 50)}"), no stop question, Next open the whole time (optional, as she wrote)`);
  await p.evaluate(() => document.querySelector('.w-video').pause());
  return 'film';
}

/* ---------- the path ---------- */
console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path, keyboard only');
const page = await open('?reset=1&live=0&debug=1', { lms: SCORM ? {} : null });
if (SCORM) expect(await page.evaluate(() => window.__l4.tracking.mode) === 'scorm12', 'SCORM: the API is found, the scorm12 adapter runs');
const SLICE = C.lesson.slice;
expect(SLICE.length === C.screens.length, `the path is every screen of the lesson (${SLICE.length})`);
const LOG = [];
for (const [k, id] of SLICE.entries()) {
  const s = S[id];
  await arrive(page, id);
  let note = 'read';
  if (s.template === 'title') { await act(page, '[data-action="start"]'); LOG.push(`${id} start`); continue; }
  if (s.template === 'gPage') note = await workPage(page, id);
  if (s.template === 'gQuiz') note = await workQuiz(page, id);
  if (s.template === 'video') note = await workVideo(page, id);
  if (note !== 'read') await expectLayout(page, `${id} done`);
  LOG.push(`${id} ${note}`);
  if (k === SLICE.length - 1) {
    const e = await page.evaluate(() => ({ next: document.querySelector('.w-next').getClientRects().length, prev: document.querySelector('.w-prev').getClientRects().length }));
    expect(s.last && !e.next && e.prev, `${id}: the last screen, Previous only (her guide ends here; no score, no result screen)`);
    await act(page, '.w-prev');
    await page.waitForFunction((x) => window.__l4.current === x, { timeout: 5000 }, SLICE[k - 1]).catch(() => {});
    const back = await page.evaluate(() => ({ at: window.__l4.current, next: document.querySelector('.w-next').getClientRects().length }));
    expect(back.at === SLICE[k - 1] && back.next, `Previous goes back to ${back.at}, Next is there again`);
    await goNext(page);
    await page.waitForFunction((x) => window.__l4.current === x, { timeout: 5000 }, id).catch(() => {});
    break;
  }
  await goNext(page);
}
console.log('  note ' + LOG.join(' | '));

/* ---------- tracking ---------- */
console.log('\ntracking');
const QUESTIONS = C.screens.flatMap((s) => s.tracking || []);
{
  const ev = await events(page);
  const answers = ev.filter((e) => e.kind === 'answer');
  const ids = answers.map((e) => e.trackingId);
  expect(ids.length === QUESTIONS.length && new Set(ids).size === ids.length && QUESTIONS.every((q) => ids.includes(q.id)), `one first-answer event per question of hers (${answers.length} of ${QUESTIONS.length})`);
  const wrong = answers.filter((e) => e.result === 'wrong').map((e) => e.trackingId);
  expect(wrong.join() === [...WRONG_FIRST].join(), `the wrong first answers are the ${WRONG_FIRST.size} on purpose (${wrong.join(', ')})`);
  const st = await page.evaluate(() => ({ fin: window.__l4.state.fin, score: window.__l4.score() }));
  expect(!ev.some((e) => e.kind === 'finish') && !st.fin, `no finish event and no pass or fail: her guide gives no score (first answers kept for a report: ${st.score.x} of ${st.score.n})`);
  expect(!page.errors.length, 'no console errors on the whole path' + (page.errors.length ? ': ' + page.errors.slice(0, 4).join(' | ') : ''));
}

if (SCORM) {
  console.log('\nSCORM 1.2 data');
  const m = await page.evaluate(() => { window.__l4.tracking.terminate(); return window.__scormMock.report(); });
  const d = m.data;
  expect(!m.errors.length, `SCORM: every call valid for SCORM 1.2 (${m.calls.length} calls)` + (m.errors.length ? ': ' + m.errors.slice(0, 5).join(' | ') : ''));
  expect(!m.identity.length, 'SCORM: no identity element read or written');
  expect(d['cmi.core.lesson_status'] === 'incomplete' && d['cmi.core.lesson_location'] === SLICE[SLICE.length - 1],
    `SCORM: lesson_status "${d['cmi.core.lesson_status']}" at the end (the lesson never reports passed or failed: her guide has no score), place ${d['cmi.core.lesson_location']}`);
  expect((d['cmi.suspend_data'] || '').length < 4096, `SCORM: suspend_data ${(d['cmi.suspend_data'] || '').length} chars (limit 4096)`);
  await finishRun('test:scorm');
}

/* ---------- the chapters menu and the coach button, keyboard only ---------- */
console.log('\nmenu and coach');
{
  await page.evaluate((x) => window.__l4.go(x), 'M3S02');
  await page.waitForFunction(() => window.__l4.current === 'M3S02');
  await act(page, '.w-bar-menu', 'Enter', { back: true });
  const m = await page.evaluate(() => ({ open: !document.querySelector('.w-menu-overlay').hidden, rows: [...document.querySelectorAll('.w-chapter')].map((b) => b.textContent.replace(/\s+/g, ' ')), title: document.querySelector('.w-panel-title').textContent }));
  expect(m.open && m.title === C.lesson.title && m.rows.length === C.chapters.length && C.chapters.every((c, i) => m.rows[i].includes(c.title)), `menu: her ${m.rows.length} missions by name (Start Here, then 1 to 9)`);
  await expectLayout(page, 'menu open');
  await press(page, 'Escape');
  expect(await isActive(page, '.w-bar-menu') && await page.evaluate(() => document.querySelector('.w-menu-overlay').hidden), 'menu: Escape closes it, focus back on the menu button');
  const l = await page.evaluate(() => { const b = document.querySelector('.w-coach-launcher'); return { label: b.getAttribute('aria-label'), locked: b.dataset.locked }; });
  await act(page, '.w-coach-launcher', 'Enter', { back: true });
  await wait(300);
  const co = await page.evaluate(() => ({ open: !document.querySelector('.w-coach-panel').hidden, text: document.querySelector('.w-coach-panel').innerText.replace(/\s+/g, ' ').trim(), frame: !!document.querySelector('.w-coach-panel iframe'), input: !!document.querySelector('.w-coach-panel input:not([hidden]), .w-coach-panel textarea:not([hidden])')?.getClientRects().length }));
  expect(l.locked === 'true' && l.label === UI.coach.openLocked && co.open && co.text === `${UI.coach.title} ${UI.coach.locked}` && !co.frame && !co.input,
    `coach button (the kit cannot hide it): locked, says only "${UI.coach.locked}", no chat, no tip`);
  await expectLayout(page, 'coach open');
  await press(page, 'Escape');
  expect(await isActive(page, '.w-coach-launcher'), 'coach: Escape closes it, focus back on the button');
}

/* ---------- resume ---------- */
console.log('\nresume');
{
  const r = await open('?live=0');
  const b = await r.evaluate(() => ({ at: window.__l4.current, dialog: document.querySelector('.w-dialog-text')?.textContent }));
  expect(b.at === 'M3S02' && b.dialog === UI.resumePrompt, `reload: back on ${b.at} with "${b.dialog}"`);
  await press(r, 'Enter');
  const kept = await r.evaluate(() => Object.keys(window.__l4.state.a).length);
  expect(!(await r.$('.w-dialog')) && kept === QUESTIONS.length && !r.errors.length, `resume: Enter closes the prompt, the ${kept} answers are kept, no console errors`);
  await r.close();
}
await finishRun('walk');
