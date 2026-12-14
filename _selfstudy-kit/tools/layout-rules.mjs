// Kit 0.3.0 (KIT-FIX-PLAN phase B): the designer's layout rules on one screen state, as findings with their rule
// id (Self-Study Standard rules audit, 7 Dec 2026). The measure itself is lib.mjs measureRules (in the page) and
// sampleContrast (the screenshot). Used by tools/check-overflow.mjs (at 1280 x 720) and tools/check-rules.mjs.
//   CPY-08 fail  the h1 to the first body block under 32 px; a line glued under the h1 (under 8 px)
//   LAY-03 warn  a quarter of the work area under 10 % painted; an empty band of more than 100 px above the nav row
//   LAY-04 fail  a painted box under the top bar or in the nav row, or sibling blocks over each other
//          warn  closer than 8 px to the bar, the nav row or a sibling
//   LAY-07 warn  an h1 whose last line holds one word
//   ACC-01 fail  text on the photo or glass under 4.5:1 (3:1 large) against the pixels behind it (LAY-26)
import { measureRules, sampleContrast } from './lib.mjs';

export const RULES = { HEAD_GAP: 32, HEAD_LINE: 8, QUARTER: 10, BAND: 100, CLEAR: 8 };
// the style that hides every text of the stage for the ground sample (the boxes, pictures and glass stay)
const HIDE_TEXT = '.w-stage, .w-stage * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; '
  + 'text-decoration-color: transparent !important; caret-color: transparent !important; } .w-stage svg text { fill: transparent !important; }';

// m: a measureRules result. Returns [{ level, id, msg }]
export function rulesFindings(m, { quiet = false } = {}) {
  const out = [];
  const add = (level, id, msg) => out.push({ level, id, msg });
  if (m.head) {
    const { line, body } = m.head;
    if (line && line.gap < RULES.HEAD_LINE) add('fail', 'CPY-08', `${line.gap} px from the h1 to the line under it ("${line.text}", ${line.what}): give it ${RULES.HEAD_LINE} px or more, or set it above the h1 as the context line`);
    if (body && body.gap < RULES.HEAD_GAP && !m.head.photoLed) {
      add('fail', 'CPY-08', body.gap < 0 ? `the first body block (${body.what}) starts ${-body.gap} px above the foot of the heading's lines: ${RULES.HEAD_GAP} px under the head or more`
        : `${body.gap} px from the heading to the first body block (${body.what}): ${RULES.HEAD_GAP} px or more`);
    }
  }
  if (m.quarters) {
    const names = ['top left', 'top right', 'bottom left', 'bottom right'];
    const low = m.quarters.map((v, i) => [names[i], v]).filter(([, v]) => v < RULES.QUARTER);
    if (low.length) add('warn', 'LAY-03', `empty quarter: ${low.map(([n, v]) => `${n} ${v}%`).join(', ')} painted (quarters ${m.quarters.join('/')}%)`);
  }
  if (m.band !== null && m.band > RULES.BAND) add('warn', 'LAY-03', `an empty band of ${m.band} px above the nav row (at most ${RULES.BAND}): centre the block or let it grow`);
  const clears = new Map();
  for (const c of m.clear) { const key = c.where + c.what; if (!clears.has(key) || clears.get(key).gap > c.gap) clears.set(key, c); }
  for (const c of clears.values()) {
    const where = c.where === 'bar' ? 'the top bar' : 'the nav row';
    if (c.gap < 0) add('fail', 'LAY-04', `${c.what}${c.text ? ` "${c.text}"` : ''} runs ${-c.gap} px into ${where}`);
    else add('warn', 'LAY-04', `${c.what}${c.text ? ` "${c.text}"` : ''} ${c.gap} px from ${where} (keep ${RULES.CLEAR} px)`);
  }
  const sibs = new Map();
  for (const s of m.siblings) { const key = s.a + '|' + s.b; if (!sibs.has(key) || sibs.get(key).gap > s.gap) sibs.set(key, s); }
  for (const s of sibs.values()) {
    if (s.gap < 0) add('fail', 'LAY-04', `${s.a} and ${s.b} overlap by ${-s.gap} px`);
    else add('warn', 'LAY-04', `${s.a} and ${s.b} ${s.gap} px apart (keep ${RULES.CLEAR} px)`);
  }
  if (m.orphan) add('warn', 'LAY-07', `the h1's last line holds one word ("${m.orphan.last}"): rewrap or reword so the last line holds two or more`);
  if (quiet) return out.filter((f) => f.level === 'fail');
  return out;
}

// The text on the ground (photo, glass, a gradient) against the pixels behind it: the state shot twice is not
// needed, one shot with the text hidden is enough (the text boxes come from the measure, taken before).
export async function groundContrast(page, m) {
  if (!m.onGround.length) return [];
  const tag = await page.addStyleTag({ content: HIDE_TEXT });
  await new Promise((r) => setTimeout(r, 60));
  const shot = await page.screenshot({ encoding: 'base64', type: 'png' });
  await tag.evaluate((t) => t.remove());
  const res = await page.evaluate(sampleContrast, 'data:image/png;base64,' + shot, m.onGround);
  const seen = new Set();
  const low = res.filter((r) => r.ratio < r.need).filter((r) => !seen.has(r.text) && seen.add(r.text));
  if (!low.length) return [];
  // one line per state: the text blocks under their need, worst first
  low.sort((a, b) => a.ratio / a.need - b.ratio / b.need);
  return [{ level: 'fail', id: 'ACC-01', msg: `text on the photo or glass under its contrast, measured against the brightest part behind it (LAY-26): ${low.slice(0, 5).map((r) => `"${r.text}" (${r.what}) ${r.ratio}:1 < ${r.need}`).join('; ')}${low.length > 5 ? `; and ${low.length - 5} more` : ''}` }];
}

// all the layout rules on the page as it stands. opts.contrast: sample the ground (default true)
// kit 0.3.10, LAY-38 (Noy, 13 Dec 2026, EAI M2 L5: a lesson template moved onto the frame came out with a heading "big
// and out of proportion"): the h1 of a lesson's OWN screen type is one of the frame's sizes (focus 56.32, panel 38.4,
// stage 33.28; the DM profile's 38), within 1 px. Kit types keep their approved sizes and are not measured here.
export const H1_SIZES = [56.32, 38.4, 38, 33.28];
export async function headingSize(page) {
  const r = await page.evaluate(() => {
    const st = document.querySelector('.w-stage'), el = document.querySelector('.w-main .w-instruction');
    // (the title and end screens carry a display headline by design: never judged, even when a lesson overrides them)
    const own = (window.__lessonTemplates || []).includes(st?.dataset.template) && !['title', 'end', 'opener'].includes(st?.dataset.template);
    if (!own || !el || !el.getClientRects().length || !el.textContent.trim()) return null;
    const k = el.getBoundingClientRect().height / el.offsetHeight || 1;
    return { t: st.dataset.template, fs: Math.round(parseFloat(getComputedStyle(el).fontSize) * 100) / 100, text: el.textContent.trim().slice(0, 40), k };
  });
  if (!r || H1_SIZES.some((s) => Math.abs(s - r.fs) <= 1)) return [];
  return [{ level: 'warn', id: 'LAY-38', msg: `the h1 of this lesson's own type ${r.t} is ${r.fs} px ("${r.text}"): use one of the frame's sizes (${H1_SIZES.join(', ')}), the one of its kind (ctx.shell kind / work)` }];
}

export async function layoutRules(page, { contrast = true } = {}) {
  const m = await page.evaluate(measureRules);
  const out = rulesFindings(m);
  out.push(...await headingSize(page));
  if (contrast) out.push(...await groundContrast(page, m));
  return { m, findings: out };
}

// wait until the page's animations are finished (motion on), at most ms
export async function settleAnimations(page, ms = 4000) {
  await page.evaluate((max) => new Promise((done) => {
    const t0 = performance.now();
    const tick = () => {
      const running = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
      if (!running.length || performance.now() - t0 > max) done(); else setTimeout(tick, 100);
    };
    tick();
  }), ms);
}
