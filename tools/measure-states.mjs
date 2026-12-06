// Embed height of a student page, measured over the states a learner can reach (AI in Data handoff of 6 Dec 2026).
// Widths 560 and 1000 (760 and 820 for the record); embedHeight = the tallest + 16.
//   guide       every <details> open, every [hidden] part and every .ans (Reveal) shown, then in each question
//               every option clicked in turn, ending on the option whose feedback is tallest.
//   game        two passes (buttons in page order, then in reverse order), each clicking every visible button once per state of the page, in page order, until only an end button
//               ("Play again", "Start again", "Restart") is left; the height is taken after every click.
//   reflection  types an answer, sends it (the coach proxy is blocked, so the page's own fallback reply shows),
//               then "What to review" and "I'm done"; the height is taken at each step.
// Usage (from the repo root): node tools/measure-states.mjs <kind> <folder> [<folder> ...]
// Uses the puppeteer-core installed for the kit tests (ai-for-everyone/self-study/node_modules).
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
const ROOT = resolve('.');
const { default: puppeteer } = await import(join(ROOT, 'ai-for-everyone/self-study/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  let p = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const [kind, ...folders] = process.argv.slice(2);
if (!['guide', 'game', 'reflection'].includes(kind)) { console.error('kind must be guide, game or reflection'); process.exit(2); }
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const page = await browser.newPage();
await page.setRequestInterception(true);
page.on('request', (r) => (r.url().startsWith(`http://127.0.0.1:${port}/`) ? r.continue() : r.abort()));
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const height = () => page.evaluate(() => Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function guide() {
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((d) => { d.open = true; });
    document.querySelectorAll('[hidden]').forEach((el) => { if (!el.closest('script,template,noscript')) el.hidden = false; });
    document.querySelectorAll('.ans').forEach((el) => { el.style.display = 'block'; });
  });
  let max = await height();
  const groups = await page.evaluate(() => {
    const parents = [...new Set([...document.querySelectorAll('button.opt, .opt')].map((b) => b.parentElement))];
    parents.forEach((p, i) => p.setAttribute('data-mgroup', i));
    return parents.length;
  });
  for (let g = 0; g < groups; g++) {
    const n = await page.$$eval(`[data-mgroup="${g}"] > .opt`, (l) => l.length);
    let best = -1, bestH = -1;
    for (let k = 0; k < n; k++) {
      await page.evaluate((g, k) => document.querySelectorAll(`[data-mgroup="${g}"] > .opt`)[k].click(), g, k);
      const h = await height();
      if (h > bestH) { bestH = h; best = k; }
      max = Math.max(max, h);
    }
    if (best >= 0) await page.evaluate((g, k) => document.querySelectorAll(`[data-mgroup="${g}"] > .opt`)[k].click(), g, best);
    max = Math.max(max, await height());
  }
  return { max, steps: groups };
}

async function game(reverse = false) {
  // A button is "spent" once it was clicked in a given state of the page (its index plus the page text), so a
  // Next button that the game reuses from case to case is clicked again in every new case.
  let max = await height(), clicks = 0;
  for (; clicks < 400; clicks++) {
    const clicked = await page.evaluate((reverse) => {
      const END = /play again|restart|start over|start again/i;
      window.__spent = window.__spent || new Set();
      const state = document.body.innerText;
      const all = [...document.querySelectorAll('button')];
      const list = reverse ? all.slice().reverse() : all;
      const k = list.findIndex((x) => !x.disabled && x.offsetParent && !END.test(x.textContent) && !window.__spent.has(list.indexOf(x) + '|' + state));
      if (k < 0) return false;
      window.__spent.add(k + '|' + state);
      list[k].click();
      return true;
    }, reverse);
    if (!clicked) break;
    await wait(60);
    max = Math.max(max, await height());
  }
  return { max, steps: clicks };
}

async function reflection() {
  let max = await height();
  await page.type('#answer', 'I would not sign it as it stands. I would check the number against its source first and say plainly what we do not know.');
  await page.click('#send');
  await page.waitForFunction(() => !document.getElementById('coachFoot').hidden, { timeout: 20000 });
  max = Math.max(max, await height());
  await page.click('#toPath'); await wait(500); max = Math.max(max, await height());
  await page.click('#toDone'); await wait(500); max = Math.max(max, await height());
  return { max, steps: 3 };
}

for (const folder of folders) {
  const out = {};
  let steps = 0;
  for (const w of [560, 760, 820, 1000]) {
    await page.setViewport({ width: w, height: 200 });
    await page.goto(`http://127.0.0.1:${port}/ai-in-data/${folder}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    let r = await ({ guide, game, reflection })[kind]();
    if (kind === 'game') {
      // second pass, buttons in reverse order, so every case is also seen with another answer and its feedback
      await page.goto(`http://127.0.0.1:${port}/ai-in-data/${folder}/`, { waitUntil: 'networkidle0' });
      const r2 = await game(true);
      r = { max: Math.max(r.max, r2.max), steps: r.steps + r2.steps };
    }
    out[w] = r.max; steps = r.steps;
  }
  const max = Math.max(...Object.values(out));
  console.log(folder, JSON.stringify(out), `steps ${steps}`, 'tallest', max, 'embedHeight', max + 16, errors.length ? `PAGE ERRORS: ${errors.join(' | ')}` : 'no page errors');
  errors.length = 0;
}
await browser.close();
server.close();
