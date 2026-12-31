// EAI M2 L3: the walk of the whole lesson (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2
// API). Rewritten 29 Nov 2026 for the full lesson on kit 0.2.1 (48 screens, chapter openers, the result screen R1).
// Every screen: arrive (focus on the heading, Next locked with its reason or open on a presentation screen, the layout
// fits), then the move that unlocks Next. Buttons and choices by keyboard where the template allows it; boards, drags
// and stamps by clicks (the kit's click-then-place). The path answers every scored question right except the B1 stop
// (a wrong pick on purpose, to check the wrong feedback) and makes one wrong placement on F5 and J1 that the
// second Check fixes (Noy, 29 Nov 2026: two Checks, only the final answer counts). Expected score: 15 of 16, passed.
import { SCORM, S, UI, expect, open, press, tabTo, act, text, arrive, goNext, finishRun, fast, band, events } from '../tools/walk-lib.mjs';
import { click, sleep, pick, audioEnd } from '../tools/state-helpers.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path, keyboard first');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });
const locked = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'true');
const pickKey = async (id) => { await tabTo(page, `.w-main .w-opt[data-id="${id}"]`); await press(page, 'Enter'); await act(page, '[data-action="check"]'); };
const typeInto = async (sel, value) => { await tabTo(page, sel); await page.keyboard.type(value); };
const unlockedBy = async (id, what) => { await page.waitForFunction(() => document.querySelector('.w-next').dataset.locked === 'false', { timeout: 8000 }).catch(() => {}); expect(!(await locked()), `${id}: ${what}, Next unlocks`); };
const opener = async (id) => { await arrive(page, id); expect(await page.evaluate(() => !!document.querySelector('.d-opener-num svg')), `${id}: the opener's icon square`); await goNext(page); };
const fillCard = async (values) => {
  await page.evaluate((v) => document.querySelectorAll('.m-card-input').forEach((el, i) => { el.value = el.tagName === 'SELECT' ? el.options[1].value : v[i] || 'Month-end close takes 14 days'; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input')); }), values);
  await click(page, '[data-action="save"]');
};
const pairs = async (id, ids) => { for (let i = 0; i < ids.length; i++) { await pickKey(ids[i]); if (i < ids.length - 1) await act(page, '[data-action="nextSituation"]'); } await unlockedBy(id, `${ids.length} situations answered`); };
const right = (sit) => sit.options.find((o) => o.correct).id;

/* Opening */
await arrive(page, 'O1');
await act(page, '[data-action="start"]');
await arrive(page, 'O2');
{
  await tabTo(page, '.w-map-tab');
  for (const st of S.O2.stations) {
    await press(page, 'Home'); await press(page, 'ArrowRight', S.O2.stations.indexOf(st)); await press(page, 'Enter');
    expect((await text(page, '.w-map-panel-text')).endsWith(st.text), `O2: ${st.n} ${st.kicker} opens its line`);
  }
  expect(!S.O2.stations.some((st) => /in class/i.test(st.text)), 'O2: no "In class" on the stations');
  await goNext(page);
}
await arrive(page, 'O3');
await typeInto('.m-prep-thread input', 'Month-end close takes 14 days');
await act(page, '[data-action="save"]');
expect(!(await locked()) && (await page.evaluate(() => window.__l4.state.f.ownPain)) === 'Month-end close takes 14 days', 'O3: Save keeps the pain and unlocks Next');
await goNext(page);

await arrive(page, 'O4');
expect(!(await locked()), 'O4: the goals screen is open');
await goNext(page);

/* Every pain becomes a card */
await opener('W2');
await arrive(page, 'B1');
{
  await fast(page, () => !document.querySelector('.w-stop-view').hidden, 'B1 to its stop');
  await pick(page, 'a', '.w-stop-view');
  const b = await band(page);
  expect(b.state === 'wrong' && b.text === S.B1.stops[0].options[0].feedback, 'B1 stop: a wrong pick says why that pick is not it (one try)');
  await click(page, '[data-action="resume"]');
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'B1 to its end');
  expect(!(await locked()), 'B1: the film ends, Next unlocks');
  await goNext(page);
}
await arrive(page, 'B3');
expect(await text(page, '.m-tc-row[data-mine="true"] .m-tc-text') === 'Month-end close takes 14 days', 'B3: line 1 of the list is the learner\'s pain');
await act(page, '[data-action="cards"]');
await unlockedBy('B3', 'the pains turn into cards');
await goNext(page);

/* Process before tool */
await opener('W3');
await arrive(page, 'C0');
for (let i = 0; i < 2; i++) await click(page, '[data-action="idea"]');
await sleep(600);
await unlockedBy('C0', 'every idea shown');
await goNext(page);
await arrive(page, 'C1');
await act(page, '[data-action="add"]');
await unlockedBy('C1', 'the automation goes in');
await goNext(page);
await arrive(page, 'C2');
await pairs('C2', S.C2.situations.map(right));
await goNext(page);

/* The four categories */
await opener('W4');
await arrive(page, 'D1');
await sleep(1800);
if (await locked()) for (const n of [1, 2, 3, 4, 5]) await page.evaluate((k) => document.querySelector(`.w-tile[data-n="${k}"], [data-card="${k}"]`)?.click(), n);
await unlockedBy('D1', 'the categories shown');
await goNext(page);
await arrive(page, 'D2');
{
  // kit 0.2.0: place every card, then Check (two Checks; all right at the first)
  for (const c of S.D2.cards) { await click(page, '[data-action="card"]'); await click(page, `.w-drop[data-column="${c.column}"]`); }
  await click(page, '[data-action="check"]:not([disabled])');
  await unlockedBy('D2', 'six pains placed and checked');
  await goNext(page);
}

/* The use-case library */
await opener('W5');
await arrive(page, 'E1');
{
  const href = await page.evaluate(() => { const a = document.querySelector('.m-lib-open'); return a.getAttribute('href') + '|' + a.target + '|' + a.rel; });
  expect(/library\/?\|_blank\|noopener/.test(href), `E1: the library opens in a new tab (${href})`);
  await goNext(page);
}
await arrive(page, 'E2');
await pairs('E2', S.E2.situations.map(right));
await goNext(page);
await arrive(page, 'E3');
for (let i = 0; i < 3; i++) await click(page, '[data-action="part"]');
await click(page, '.m-why-choice[data-id="b"]');
await click(page, '[data-action="part"]');
await unlockedBy('E3', 'every part open');
await goNext(page);
await arrive(page, 'E4');
{
  await sleep(2800);
  await fillCard(['', 'Copilot in Excel, as in the library']);
  const st = await page.evaluate(() => window.__l4.state.f);
  expect(!!st.ownCategory && st.ownTools === 'Copilot in Excel, as in the library', `E4: category "${st.ownCategory}" and tools saved on the card`);
  expect(await page.evaluate(() => !!document.querySelector('.m-oc-head .m-oc-back') && !!document.querySelector('.m-oc-head .w-instruction')), 'E4: the small line above the big key line, over the card');
  await goNext(page);
}

/* Find the root cause */
await opener('W6');
await arrive(page, 'F0');
await goNext(page);
await arrive(page, 'F1');
for (let i = 0; i < 6; i++) { if (!(await locked())) break; await click(page, '[data-action="why"]'); }
await unlockedBy('F1', 'down to the root');
await goNext(page);
await arrive(page, 'F2');
for (const lv of S.F2.levels) await click(page, `.m-why-choice[data-id="${lv.options.find((o) => o.correct).id}"]`);
await unlockedBy('F2', 'four right levels');
await goNext(page);
await arrive(page, 'F3');
await goNext(page);
await arrive(page, 'F4');
await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'F4 to its end');
await goNext(page);
await arrive(page, 'F5');
{
  // two Checks: card 1 on a wrong bone, Check, it turns red; back to the tray, onto its bone, Check again
  const place = async (n, bone) => { await click(page, `.m-fish-card[data-n="${n}"]`); await click(page, `.m-fish-target[data-bone="${bone}"]`); };
  for (const c of S.F5.cards) await place(c.n, c.n === 1 ? 'tools' : c.bone);
  expect(await locked(), 'F5: nothing judged while placing, Next still locked');
  await click(page, '[data-action="check"]:not([disabled])');
  const back = await page.evaluate(() => !!document.querySelector('.m-fish-tray .m-fish-card[data-n="1"]'));
  const b = await band(page);
  expect(back && b.state === 'wrong', `F5: the first Check sends the wrong cause back to the tray (${back}), "${b.verdict}"`);
  await place(1, S.F5.cards.find((c) => c.n === 1).bone);
  await click(page, '[data-action="check"]:not([disabled])');
  await unlockedBy('F5', 'the second Check');
  expect((await band(page)).text === S.F5.closing, 'F5: all right at the end, the closing line');
  await goNext(page);
}
await arrive(page, 'F6');
await pickKey(S.F6.options.find((o) => o.correct).id);
await unlockedBy('F6', 'one try');
await goNext(page);

/* Who hurts? */
await opener('W7');
await arrive(page, 'G1');
{
  const roles = S.G1.lines.map((l) => l.role);
  for (let i = 0; i < roles.length; i++) { await click(page, `.w-vc-role-btn[data-role="${roles[i]}"]`); await click(page, '[data-action="nextVoice"]'); }
  await page.waitForSelector('.w-vc-select');
  const [a, b] = S.G1.pitch.blanks.map((x) => x.answer);
  await page.select('.w-vc-select[data-blank="' + S.G1.pitch.blanks[0].id + '"]', a);
  await page.select('.w-vc-select[data-blank="' + S.G1.pitch.blanks[1].id + '"]', b);
  await click(page, '[data-action="check"]:not([disabled])');
  await unlockedBy('G1', 'six voices sorted, the sentence completed (one try)');
  await goNext(page);
}
await arrive(page, 'G2');
await sleep(2800);
await fillCard(['Ownership of the close was never formalized', '', 'Henrik, finance analyst', 'Sarah Chen, CFO']);
await unlockedBy('G2', 'root cause and people saved');
await goNext(page);

/* Can it ship? */
await opener('W8');
await arrive(page, 'H0');
await goNext(page);
await arrive(page, 'H1');
{
  // 2 Dec 2026 (Dor's note 3, Noy approved): "Click the card with the wrong flag", one try, by keyboard
  await pickKey(S.H1.options.find((o) => o.correct).id);
  await unlockedBy('H1', 'one try');
  const b = await band(page);
  expect(b.state === 'correct' && b.text === S.H1.options.find((o) => o.correct).feedback, 'H1: the right card says why');
  expect(await page.evaluate(() => !document.querySelector('.w-spot-after').hidden && !document.querySelector('.w-spot-fix').hidden), 'H1: the right flag and the Module 3 line show after Check');
  await goNext(page);
}
await arrive(page, 'H3');
{
  // (7 Dec 2026) H3 is the podcast stage: the Elena and Sam film big, then in the corner beside the four corners,
  // then big again; Next opens when the film ends
  const head = await page.evaluate(() => ({ label: document.querySelector('.w-video').getAttribute('aria-label'), mode: document.querySelector('.w-ps').dataset.mode }));
  expect(head.label === S.H3.title && head.mode === 'big', `H3: the film is named "${head.label}" for screen readers, the stage opens big`);
  await page.waitForFunction(() => document.querySelector('.w-video').readyState >= 2 && document.querySelectorAll('.w-ps-tile').length === 4);
  await act(page, '[data-action="bigplay"]');
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'H3 end');
  const end = await page.evaluate(() => ({ mode: document.querySelector('.w-ps').dataset.mode, lit: document.querySelectorAll('.w-ps-tile:not([aria-disabled])').length }));
  expect(end.mode === 'big' && end.lit === 4, `H3: the film ran to its end, the stage big again, all ${end.lit} corners heard`);
  await unlockedBy('H3', 'the podcast watched to its end');
}
await goNext(page);
await arrive(page, 'H4');
for (const [r, v] of [['api', 'ask'], ['bulk', 'ask'], ['sso', '0'], ['deploy', 'ask']]) await click(page, `.w-ga-row:has(#w-ga-${r}) .w-ga-opt[data-v="${v}"]`);
await unlockedBy('H4', 'four rows scored');
expect((await text(page, '.w-ga-score')).replace(/\s+/g, '') === '0/2' && /^3 /.test(await text(page, '.m-ga-open')), 'H4: "Ask IT" rows stay out of the score, three questions for IT');
await goNext(page);
await arrive(page, 'H5');
await sleep(2800);
await fillCard([]);
await unlockedBy('H5', 'the data tagged');
await goNext(page);

/* The card */
await opener('W9');
await arrive(page, 'I1');
{
  // 2 Dec 2026 (Noy): Robert's words marked with highlighters, by keyboard: the next marker comes into the hand by
  // itself, so Enter on each field's sentence, in the markers' order
  for (const m of S.I1.labels) { await tabTo(page, `.w-hl-s[data-id="${m.answer}"]`); await press(page, 'Enter'); }
  expect(await page.evaluate(() => [...document.querySelectorAll('.w-hl-row[data-mk] .w-hl-v')].every((v) => v.dataset.filled === 'true')), 'I1: every marked sentence fills its row of the card');
  await act(page, '[data-action="check"]');
  await unlockedBy('I1', 'four fields marked and checked');
  expect((await band(page)).text === S.I1.feedback.correct, 'I1: all right, the closing line');
  await goNext(page);
}
await arrive(page, 'I2');
{
  await sleep(2800);
  await fillCard(['One close checklist with owners and automatic hand-offs']);
  // round 11 (Noy, 30 Nov 2026): no download on I2; card 1 is filed and Next opens
  await page.waitForSelector('.m-oc-donepanel', { timeout: 6000 });
  expect(!(await page.$('[data-action="download"]')), 'I2: no download on the first card');
  await unlockedBy('I2', 'card 1 filed');
  await goNext(page);
}

/* AI Spots */
await opener('W10');
await arrive(page, 'J1');
{
  await sleep(3800);
  const flag = async (f) => { await click(page, '.m-af-flag:not([hidden])'); await click(page, `.m-af-row[data-field="${f}"]`); };
  for (const f of ['pain', 'owner', 'sensitivity']) await flag(f);
  await click(page, '[data-action="check"]:not([disabled])');
  expect(await page.evaluate(() => [...document.querySelectorAll('.m-af-flag')].filter((f) => !f.hidden).length) === 1, 'J1: the first Check sends the wrong flag back to the tray');
  await flag('opportunity');
  await click(page, '[data-action="check"]:not([disabled])');
  await unlockedBy('J1', 'the second Check');
  expect(await page.evaluate(() => !document.querySelector('.m-af-conclusion').hidden), 'J1: the slide\'s line takes the flags\' place');
  await goNext(page);
}
await arrive(page, 'J2');
{
  await fast(page, () => !document.querySelector('.w-stop-view').hidden, 'J2 to its stop');
  await pick(page, S.J2.stops[0].options.find((o) => o.correct).id, '.w-stop-view');
  await click(page, '[data-action="resume"]');
  await fast(page, () => document.querySelector('.w-next').dataset.locked === 'false', 'J2 to its end');
  expect(!(await locked()), 'J2: stop answered, the film ends');
  await goNext(page);
}

/* Your cards */
await opener('W11');
await arrive(page, 'K1');
{
  // round 11: the ten cards file is downloaded here; Next opens after the download
  expect(await locked(), 'K1: Next locked before the download');
  await click(page, '[data-action="download"]');
  await unlockedBy('K1', 'the cards file downloaded');
}
await goNext(page);
await arrive(page, 'K2');
{
  const n = await page.evaluate(() => document.querySelectorAll('.m-sc-item').length);
  for (let i = 1; i <= n; i++) await click(page, `.m-sc-item:nth-child(${i}) .m-sc-btn[data-v="yes"]`);
  await unlockedBy('K2', `${n} lines checked`);
  await goNext(page);
}
await arrive(page, 'K3');
await goNext(page);
await arrive(page, 'K4');
await sleep(2800);
await goNext(page);
await page.waitForFunction(() => window.__l4.current === 'R1', { timeout: 5000 }).catch(() => {});
{
  // R1's heading is formatted with the score ("You got {x} of {n} right"), so arrive() cannot compare it word for word
  const r = await page.evaluate(() => ({ id: window.__l4.current, focus: document.activeElement?.id, text: document.activeElement?.textContent, locked: document.querySelector('.w-next').dataset.locked }));
  expect(r.id === 'R1' && r.focus === 'w-instruction' && /^You got \d+ of \d+ right$/.test(r.text) && r.locked === 'false', `R1: focus on the heading "${r.text}", Next open (presentation)`);
  const sc = await page.evaluate(() => window.__l4.score());
  const chip = await text(page, '.w-result-chip span');
  expect(sc.x === 15 && sc.n === 16 && sc.raw >= 70, `R1: the score ${sc.x} of ${sc.n} (${sc.raw} of 100), pass mark 70`);
  expect(chip === S.R1.passed.chip, `R1: "${chip}"`);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.w-missed-item')].map((li) => li.textContent.trim()));
  expect(rows.length === 0 || rows.length === 1, `R1: ${rows.length} chapter row(s) with a miss`);
  await goNext(page);
}
await arrive(page, 'END');
{
  const chip = await text(page, '.w-end-chip, [class*="end-chip"]');
  // student review (30 Nov 2026): one home practice place, the cards file; the END button downloads it
  const home = await page.evaluate(() => document.querySelector('[data-action="homework"]')?.textContent.trim() || null);
  // third learner review: no download at the end (a new copy would have cards 2 to 10 empty)
  expect(home === null && !(await page.$('[data-action="download"]')), `END: no download button ("${home}")`);
  expect(!chip || !/yet/.test(chip), `END: the chip "${chip}"`);
  const fin = (await events(page)).filter((e) => e.kind === 'finish');
  expect(fin.length >= 1 && fin[fin.length - 1].status === 'passed', `the lesson finished: ${JSON.stringify(fin[fin.length - 1] || null)}`);
}

await finishRun('M2 L3 walk, the whole lesson');
