// Kit tool (0.3.27): does the lesson report its finish to the LMS? (node tools/test-finish.mjs, also run first by
// npm run test:scorm.) Against the mock SCORM 1.2 API, the learner comes back to the screen before the first one that
// finishes the lesson by itself (the result, or the end screen), with every earlier screen done and every scored question answered,
// then the lesson moves on to the last screen. All right: lesson_status "passed", score 100. All wrong: "failed"
// ("incomplete" where the content still allows a retake), score 0. Coming back afterwards keeps the status.
// Found in DM M5 L3 (24 Dec 2026): the learner saw "Passed" and the LMS stayed "incomplete".
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startServer, ROOT } from './serve.mjs';
import { readContent, KIT } from './kit.mjs';
import { chromePath } from './lib.mjs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function testFinish() {
  const C = readContent(), fails = [];
  const mock = readFileSync(join(ROOT, 'tools', 'scorm-mock.js'), 'utf8');
  const slice = C.lesson.slice, byId = Object.fromEntries(C.screens.map((s) => [s.id, s]));
  const at = slice.findIndex((id) => ['result', 'end'].includes(byId[id].template));
  if (at < 1) return ['no result or end screen: nothing to test'];
  const retake = C.lesson.completion?.retake === true;
  const prefix = KIT.idPrefix || '';
  const scored = slice.flatMap((id) => [...(byId[id].tracking || []), ...(byId[id].stops || []).map((x) => x.tracking)]).filter((t) => t?.scored);
  const server = await startServer(0);
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--mute-audio'] });
  // one visit: open with the LMS data, walk by the engine from the screen before the result to the last one
  const visit = async (data, walk) => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.evaluateOnNewDocument(`${mock}\n;window.installScormMock(${JSON.stringify(data)});`);
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?debug=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__l4?.engine || !!window.__l4?.go, { timeout: 15000 }).catch(() => {});
    await wait(500);
    for (const id of walk) { await page.evaluate((sid) => (window.__l4.engine || window.__l4).go(sid), id); await wait(500); }
    const d = await page.evaluate(() => { const r = window.__scormMock.report(); return { data: r.data, errors: r.errors }; });
    await page.close();
    return d;
  };
  try {
    for (const right of [true, false]) {
      const a = Object.fromEntries(scored.map((t) => [t.id.startsWith(prefix) ? t.id.slice(prefix.length) : t.id, right ? 'a|c' : 'a|w']));
      const suspend = JSON.stringify({ v: 1, s: slice[at - 1], d: slice.slice(0, at), a });
      const first = await visit({ 'cmi.core.entry': 'resume', 'cmi.core.lesson_status': 'incomplete', 'cmi.suspend_data': suspend, 'cmi.core.lesson_location': slice[at - 1] }, slice.slice(at));
      const want = right ? 'passed' : retake ? 'incomplete' : 'failed', score = right ? '100' : '0';
      const got = first.data['cmi.core.lesson_status'], raw = first.data['cmi.core.score.raw'];
      const name = right ? 'all right' : 'all wrong';
      if (got === want && raw === score) console.log(`  ok   finish, ${name}: lesson_status ${got}, score ${raw}`);
      else fails.push(`finish, ${name}: the LMS has lesson_status "${got}", score ${raw ?? 'none'} (expected "${want}", ${score})`);
      const again = await visit({ ...first.data, 'cmi.core.entry': 'resume' }, []);
      if (again.data['cmi.core.lesson_status'] !== got) fails.push(`finish, ${name}: coming back changes lesson_status to "${again.data['cmi.core.lesson_status']}"`);
      for (const e of [...first.errors, ...again.errors]) fails.push(`finish, ${name}: ${e}`);
    }
  } finally { await browser.close(); server.close(); }
  return fails;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fails = await testFinish();
  fails.forEach((f) => console.log('  FAIL ' + f));
  console.log(fails.length ? 'test-finish failed' : 'test-finish passed');
  process.exit(fails.length ? 1 : 0);
}
