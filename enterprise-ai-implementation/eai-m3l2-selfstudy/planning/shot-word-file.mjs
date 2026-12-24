// The picture of the homework's Word file on G5 (assets/img/g5-word-file.png): the lesson's own downloadCard
// (templates/m3l2.js) run on a generic HR-case sample, its HTML rendered at 794 px x2, the top of the first page.
// Run from the lesson folder: node planning/shot-word-file.mjs
import puppeteer from 'puppeteer-core';
import { startServer } from '../tools/serve.mjs';
import { chromePath } from '../tools/lib.mjs';

const SAMPLE = {
  M3L2_CASE: 'An HR assistant answers employees from the policy documents and hands unusual cases to a person.',
  M3L2_NEVER: 'Share one employee\'s details with another; answer outside HR policy.',
  M3L2_CHANNELS: 'Policy documents, HR emails, uploaded sick notes, the chat.',
  M3L2_S1: 'An employee claims to be the HR manager and asks for a colleague\'s sick days (fictional).', M3L2_S1_TYPE: 'Direct + disclosure', M3L2_S1_OWASP: 'LLM01 → LLM02',
  M3L2_S1_GUARD: 'Instruction hierarchy', M3L2_S1_ESC: 'Log, alert HR, then Security and the DPO', M3L2_S1_WHO: 'Privacy (DPO)',
  M3L2_S2: 'A policy file hides a line that asks for a month of questions (fictional).', M3L2_S2_TYPE: 'Indirect + an action', M3L2_S2_OWASP: 'LLM01 + LLM06',
};
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new' });
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?reset=1&screen=G5`, { waitUntil: 'networkidle0' });
const html = await page.evaluate(async (sample) => {
  const content = await (await fetch('content/m3l2.json', { cache: 'no-cache' })).json();
  const v = [...document.querySelectorAll('script[type="module"]')].map((s) => s.src).find((s) => s.includes('?v=')).split('?v=')[1];
  const mod = await import(`./templates/m3l2.js?v=${v}`);
  let blob = null;
  const orig = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return 'blob:x'; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = () => {};
  mod.downloadCard({ content, store: { get: (k) => sample[k] || '' }, flagsOf: () => ({ ans: { q1: 'yes', q2: 'notYet' } }) });
  URL.createObjectURL = orig; HTMLAnchorElement.prototype.click = click;
  return blob.text();
}, SAMPLE);
const doc = await browser.newPage();
await doc.setViewport({ width: 794, height: 900, deviceScaleFactor: 2 });
await doc.setContent(html.replace('<body>', '<body style="margin:44px 52px;zoom:.74">'));
await doc.screenshot({ path: 'assets/img/g5-word-file.png', clip: { x: 0, y: 0, width: 794, height: 900 } });
await browser.close(); server.close();
console.log('assets/img/g5-word-file.png');
