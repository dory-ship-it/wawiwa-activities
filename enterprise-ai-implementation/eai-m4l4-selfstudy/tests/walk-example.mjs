// EAI M4 L4: the learner without a build (the example tracker) and the learner with one finding, with real mouse clicks.
// Run: node tests/walk-example.mjs [--shots=DIR]
import { mkdirSync } from 'node:fs';
import { expect, open, finishRun } from '../tools/walk-lib.mjs';
import { sleep, go } from '../tools/state-helpers.mjs';

const dir = (process.argv.find((a) => a.startsWith('--shots=')) || '').split('=')[1];
if (dir) mkdirSync(dir, { recursive: true });
let page;
const press = async (sel, n = 0) => { await page.waitForSelector(sel, { visible: true, timeout: 5000 }); const all = await page.$$(sel); await all[n].click(); await sleep(260); };
const text = (sel) => page.evaluate((s) => document.querySelector(s)?.textContent || '', sel);
const shot = async (n) => { await sleep(500); if (dir) await page.screenshot({ path: `${dir}/${n}.png` }); };
const to = async (id) => { await go(page, id); await sleep(700); };
const free = () => page.evaluate(() => document.querySelector('.w-next').dataset.locked === 'false');

console.log('\nthe example route');
page = await open('?reset=1&live=0', { lms: null });
await to('O5'); await press('[data-action="example"]');
await to('B4'); expect((await text('.re-peek')).includes('The tracker:'), 'B4: what the tracker does is shown from the start');
for (const v of ['yes', 'no', 'no', 'no', 'no', 'no']) await press(`.re-b[data-v="${v}"]`);
await shot('ex-B4');
await to('B3'); expect(await free() && await page.evaluate(() => [...document.querySelectorAll('.fa-card textarea')].every((x) => x.value)), 'B3: the four answers are there, Next is open');
await to('C5'); expect(await page.evaluate(() => document.querySelector('textarea').value.includes('Save gives no sign')), 'C5: the report on the tracker is already there');
await shot('ex-C5'); await press('[data-action="rows"]'); expect(await free(), 'C5: three rows, Next opens');
await to('F1'); expect(!(await page.$('.rq-pick')), 'F1: the three audit findings are chosen for the example learner'); expect((await page.$$('.w-main .rq-box')).length === 1, 'F1: one request box');
expect(!(await page.$('.rq-pick')) && (await page.$$('.w-main .u-req')).length === 1, 'F1: the list to choose from is gone');
await press('[data-action="example"]'); await shot('ex-F1');
await page.type('.rq-in textarea', 'Improve the design'); for (let i = 0; i < 2; i++) { await press('[data-action="add"]'); expect((await text('.rq-note')).startsWith('Too general'), `F1: a vague request is refused, with the reason in sight (${i + 1})`); }
await page.evaluate(() => { const t = document.querySelector('.rq-in textarea'); t.value = ''; t.dispatchEvent(new Event('input')); });
for (let i = 0; i < 3; i++) { await page.type('.rq-in textarea', `When the request is saved, show a line that says so ${i}.`); await press('[data-action="add"]'); }
expect(await free(), 'F1: three requests, Next opens');
await to('F2'); await shot('ex-F2');
expect(await free(), 'F2: the example reasons and sentences open Next');
expect(!(await text('.nf-left')).includes('Save gives no sign'), 'F2: a finding that gets fixed is not in the list of what is left');

console.log('\none finding only');
page = await open('?reset=1&live=0', { lms: null });
await to('C5'); await page.type('textarea', '1. Send has no confirmation. Leave form. Blocking.'); await press('[data-action="rows"]');
await page.type('.au-w', 'Send gives no confirmation'); await page.type('.au-p', 'Leave form'); await page.select('.au-s', 'Blocking');
await to('F1'); expect((await page.$$('.rq-card')).length === 1, 'F1: the one finding, no example mixed in');
await page.type('.rq-in textarea', 'When the form is sent, show "Sent" beside the button.'); await press('[data-action="add"]'); await shot('one-F1');
expect(await free(), 'F1: one request is enough');
await to('F2'); expect((await page.$$('.nf-left')).length === 0, 'F2: nothing is left, so no reason is asked');
await finishRun('M4 L4, the example route');
