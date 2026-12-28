// Kit 0.3.0 (KIT-FIX-PLAN phase B): the designer's repeated rules, checked before she sees a screen. Every line
// names its rule id from the Self-Study Standard rules audit (7 Dec 2026).
//   1. content lints (tools/rules-content.mjs): chapters, taughtBy, runs, films, context lines, lesson.css, grounds,
//      photo reuse and the interaction mix against the course's other lessons (self-study-hub/hub.json)
//   2. layout rules (tools/layout-rules.mjs) on every state of tests/states.mjs at 1280 x 720, motion off: heading
//      gap, empty quarter and band, clearance to the bar, the nav row and siblings, orphan word, text on photos
//   3. one pass with motion on, on each screen's first state: what fails only once the animations have played
// Usage (from the lesson folder): node tools/check-rules.mjs [--content | --layout] [--only=B2,F3] [--no-motion]
//   It also runs from the kit by full path, from inside a lesson folder (node <kit>/tools/check-rules.mjs): the
//   lesson is then the current folder. It writes nothing. Exit code 1 on any failure.
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { chromePath } from './lib.mjs';
import { lintContent } from './rules-content.mjs';
import { layoutRules, settleAnimations } from './layout-rules.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = existsSync(join(HERE, '..', 'kit.json')) ? normalize(join(HERE, '..')) : process.cwd();
if (!existsSync(join(ROOT, 'kit.json'))) { console.error(`no kit.json in ${ROOT}: run from a lesson folder`); process.exit(2); }
const KIT = JSON.parse(readFileSync(join(ROOT, 'kit.json'), 'utf8'));
const content = JSON.parse(readFileSync(join(ROOT, KIT.content), 'utf8'));
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const only = (arg('only') || '').split(',').filter(Boolean);
const doContent = !process.argv.includes('--layout');
const doLayout = !process.argv.includes('--content');
const doMotion = doLayout && !process.argv.includes('--no-motion');

const all = []; // { level, id, msg, where }
console.log(`check-rules: ${KIT.id} (kit ${KIT.kit}, profile ${KIT.profile})`);

/* 1. content */
if (doContent) {
  for (const f of lintContent({ ROOT, KIT, content })) all.push({ ...f, where: 'content' });
}

/* 2 and 3. layout */
if (doLayout) {
  const req = createRequire(join(ROOT, 'package.json'));
  const puppeteer = req('puppeteer-core');
  const { startServer } = await import(pathToFileURL(join(ROOT, 'tools', 'serve.mjs')).href);
  const { STATES } = await import(pathToFileURL(join(ROOT, 'tests', 'states.mjs')).href);
  const MEDIA = new Set(content.screens.filter((s) => s.media || s.call?.media || s.template === 'video').map((s) => s.id));
  const NOMOTION = '*{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
  const open = async (id, motion) => {
    for (let attempt = 1; ; attempt++) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setBypassCSP(true);
      await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
      if (!motion) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      try {
        await page.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: MEDIA.has(id) ? 'load' : 'networkidle0' });
        await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded', { timeout: 15000 });
        if (!motion) await page.addStyleTag({ content: NOMOTION });
        return { ctx, page };
      } catch (e) {
        await ctx.close().catch(() => {});
        if (attempt >= 2) throw e;
      }
    }
  };
  const states = STATES.filter(([id]) => !only.length || only.includes(id));
  let n = 0;
  for (const [id, state, act] of states) {
    let ctx, page;
    try {
      ({ ctx, page } = await open(id, false));
      await act(page);
      await page.mouse.move(0, 0);
      await new Promise((r) => setTimeout(r, 250));
      const { findings } = await layoutRules(page);
      for (const f of findings) all.push({ ...f, where: `${id} ${state}`, screen: id });
      n++;
    } catch (e) { all.push({ level: 'fail', id: 'LAY-04', msg: `could not reach the state (${e.message.split('\n')[0]})`, where: `${id} ${state}`, screen: id }); }
    await ctx?.close().catch(() => {});
  }
  // motion on: each screen's first state, measured once its animations have finished; only what the motion-off pass
  // did not already report is listed
  let nm = 0;
  if (doMotion) {
    const firsts = [...new Map(states.map((s) => [s[0], s])).values()].map(([id]) => states.find((s) => s[0] === id));
    for (const [id, state, act] of firsts) {
      let ctx, page;
      try {
        ({ ctx, page } = await open(id, true));
        await act(page);
        await page.mouse.move(0, 0);
        await settleAnimations(page);
        const { findings } = await layoutRules(page, { contrast: false });
        const before = new Set(all.filter((f) => f.where === `${id} ${state}`).map((f) => f.msg));
        for (const f of findings.filter((x) => x.level === 'fail' && !before.has(x.msg))) all.push({ ...f, id: 'LAY-14', msg: `${f.id} with motion on: ${f.msg}`, where: `${id} ${state} (motion on)`, screen: id });
        nm++;
      } catch (e) { all.push({ level: 'warn', id: 'LAY-14', msg: `motion pass could not reach the state (${e.message.split('\n')[0]})`, where: `${id} ${state} (motion on)`, screen: id }); }
      await ctx?.close().catch(() => {});
    }
  }
  await browser.close();
  server.close();
  console.log(`layout: ${n} states at 1280x720 (motion off)${doMotion ? `, ${nm} first states with motion on` : ''}`);
}

/* report: by rule id; a screen's same finding in several states is one line with its states */
const groups = new Map();
for (const f of all) {
  const key = `${f.level}|${f.id}|${f.screen || ''}|${f.msg}`;
  if (!groups.has(key)) groups.set(key, { ...f, states: [] });
  groups.get(key).states.push(f.where);
}
const lines = [...groups.values()];
const order = { fail: 0, warn: 1, info: 2 };
lines.sort((a, b) => order[a.level] - order[b.level] || a.id.localeCompare(b.id) || (a.screen || '').localeCompare(b.screen || ''));
for (const g of lines) {
  const where = g.screen ? `${g.screen} [${g.states.map((w) => w.slice(g.screen.length + 1)).join('; ')}]` : '';
  console.log(`${g.level === 'fail' ? 'FAIL' : g.level === 'warn' ? 'WARN' : 'info'} ${g.id} ${where ? where + ': ' : ''}${g.msg}`);
}
const count = (lv) => lines.filter((g) => g.level === lv).length;
const byId = {};
for (const g of lines.filter((x) => x.level !== 'info')) byId[g.id] = byId[g.id] || { fail: 0, warn: 0 }, byId[g.id][g.level]++;
console.log(`\ncheck-rules: ${count('fail')} fail, ${count('warn')} warn (${Object.entries(byId).map(([id, c]) => `${id} ${c.fail ? c.fail + 'F' : ''}${c.fail && c.warn ? '+' : ''}${c.warn ? c.warn + 'W' : ''}`).join(', ') || 'nothing'})`);
process.exit(count('fail') ? 1 : 0);
