// (Noy, 10 Nov 2026: "the text ran out of the screen and out of its frame; check every screen"):
// every screen in every state of tools/states.mjs (arrival, opened, answered, wrong, done), at three sizes.
// Reports
//  1. content that sticks out of the white panel it belongs to (a child box past the panel's edge),
//  1b. two blocks of the screen over each other ("no object may sit on another"), or a block on the nav row,
//  2. text past the stage edges, or under the top bar / into the Previous-Next row.
//  3. kit 0.3.0: at 1280 x 720 the designer's layout rules (tools/layout-rules.mjs; each line names its rule id from
//     the Self-Study Standard rules audit): CPY-08 heading gap, LAY-03 empty quarter and band, LAY-04 clearance to
//     the bar, the nav row and sibling blocks (all painted descendants, dark glass included), LAY-07 orphan word,
//     ACC-01 text on photos (sampled from the shot); then one pass with motion on (LAY-14). Failures count as
//     problems; warnings are listed apart and never fail.
// Usage: node tools/check-overflow.mjs [--only=S05,K1] [--no-motion]
import puppeteer from 'puppeteer-core';
import { chromePath } from './lib.mjs';
import { layoutRules, settleAnimations } from './layout-rules.mjs';
import { startServer } from './serve.mjs';
import { readContent, mediaScreens } from './kit.mjs';
const MEDIA = mediaScreens(readContent());
import { STATES, sleep } from './states.mjs';

const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SIZES = [[1280, 720], [1024, 576], [1920, 950]];
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-first-run', '--hide-scrollbars', '--mute-audio'] });
const NOMOTION = '*{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';

const measure = (page) => page.evaluate(() => {
  const st = document.querySelector('.w-stage');
  const S = st.getBoundingClientRect();
  const k = S.height / 720;
  const bar = st.querySelector('.w-bar')?.getBoundingClientRect();
  const nav = [...st.querySelectorAll('.w-footer button, .w-nav button, [data-action="next"], [data-action="prev"]')].map((b) => b.getBoundingClientRect()).filter((r) => r.width);
  const out = [];
  const vis = (el) => { const c = getComputedStyle(el); return c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.05 && !el.closest('[hidden], .w-sr-only, .w-coach, .w-menu, dialog'); };
  const name = (el) => String((el.className?.baseVal ?? el.className) || el.tagName).split(' ')[0];
  // kit 0.3.6 (EAI M3 L1 A2, the torch's light): pure decoration, hidden from assistive tech AND not clickable, is
  // light or texture, not an object: it may lie over a block. Both marks are needed; aria-hidden alone is not enough
  const deco = (el) => !!el.closest('[aria-hidden="true"]') && getComputedStyle(el).pointerEvents === 'none';
  // 1. panels: an element with its own opaque background (light, or the Implementor's dark glass: kit 0.3.0, rules
  // audit LAY-04; until then only light panels were tested) and a shadow, a border or a backdrop blur, holding text
  const main = st.querySelector('.w-main');
  if (!main) return out;
  const panels = [...main.querySelectorAll('*')].filter((el) => {
    const c = getComputedStyle(el);
    const bg = c.backgroundColor.match(/\d+(\.\d+)?/g)?.map(Number) || [];
    const opaque = bg.length >= 3 && (bg[3] ?? 1) > 0.8;
    const edge = c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0 || (c.backdropFilter && c.backdropFilter !== 'none');
    const r = el.getBoundingClientRect();
    return opaque && edge && r.width > 300 * k && r.height > 120 * k && vis(el) && c.overflow === 'visible';
  });
  for (const p of panels) {
    const P = p.getBoundingClientRect();
    for (const el of p.querySelectorAll('*')) {
      if (!vis(el) || getComputedStyle(el).position === 'fixed' || el.closest('.w-float, .w-tip, .w-ghost, [class*="hand"]')) continue;
      // by design: a card's caret points out of the card at the node it belongs to (O2, K1, S11); and a line
      // inside a scroller of the panel (the video transcript) is scrolled, not out of it
      if (el.matches('.w-map-caret, .d-dim-caret, .d-goal-caret')) continue;
      let scrolled = false;
      for (let e = el.parentElement; e && e !== p; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) scrolled = true;
      if (scrolled) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const o = Math.max(P.top - r.top, r.bottom - P.bottom, P.left - r.left, r.right - P.right) / k;
      if (o > 2) out.push(`out of panel ${name(p)}: ${name(el)} by ${Math.round(o)}px`);
    }
  }
  // 1b. (Noy: "no object may sit on another") the screen's blocks never overlap: the main's own children,
  // and the cards/panels one level in, against each other and against the Previous / Next buttons. A hidden block
  // is no block (vis(): kit 0.2.2, the sort's empty deck is visibility: hidden once every card is down, and the
  // feedback card and the piles take its place by design; a deck that still holds cards counts as before)
  // (kit 0.2.3: the Check dock is a full-width row in the footer's row, by design; what counts is its button, centred
  // between Previous and Next: it must not touch them, nor any block above it)
  const boxOf = (el) => (el.matches('.w-check-dock') && el.firstElementChild ? el.firstElementChild : el).getBoundingClientRect();
  const blocks = [...main.children, ...[...main.children].flatMap((c) => [...c.children])]
    .filter((el) => vis(el) && !deco(el) && el.getBoundingClientRect().width > 40 * k && el.getBoundingClientRect().height > 24 * k && getComputedStyle(el).position === 'absolute');
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const a = boxOf(blocks[i]), b = boxOf(blocks[j]);
    if (blocks[i].contains(blocks[j]) || blocks[j].contains(blocks[i])) continue;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    // (kit 0.3.36: the score line may stand whole inside a tall panel's or the film screen's empty corner: 1c tests it there)
    const within = (p, q) => p.left >= q.left - 1 && p.right <= q.right + 1 && p.top >= q.top - 1 && p.bottom <= q.bottom + 1;
    if ((blocks[i].matches('.w-score-line') && within(a, b)) || (blocks[j].matches('.w-score-line') && within(b, a))) continue;
    if (w > 4 * k && h > 0.5 * k) out.push(`overlap: ${name(blocks[i])} / ${name(blocks[j])}`); // (DM: any vertical overlap counts; S06's closing card once sat 3 px on the cards)
  }
  // 1c. (kit 0.3.36) the score line never lies on words, a picture or a control
  const line = main.querySelector('.w-score-line');
  if (line && vis(line)) {
    const L = line.getBoundingClientRect(), hits = (r) => r.width > 0 && Math.min(L.right, r.right) - Math.max(L.left, r.left) > 2 * k && Math.min(L.bottom, r.bottom) - Math.max(L.top, r.top) > 2 * k;
    const words = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let n = words.nextNode(); n; n = words.nextNode()) {
      if (!n.nodeValue.trim() || line.contains(n) || !vis(n.parentElement)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      if ([...rg.getClientRects()].some(hits)) out.push(`score line over "${n.nodeValue.trim().slice(0, 30)}"`);
    }
    for (const el of main.querySelectorAll('button, select, input, textarea, a[href], video')) if (vis(el) && hits(el.getBoundingClientRect())) out.push(`score line over ${name(el)}`);
  }
  // (the video player's box is full width, its film sits between Previous and Next: skip the box)
  for (const el of [...main.children].filter((e) => vis(e) && !e.matches('.w-player'))) {
    const a = boxOf(el);
    if (nav.some((b) => a.right > b.left + 4 && a.left < b.right - 4 && a.bottom > b.top + 4 && a.top < b.bottom - 4)) out.push(`on nav row: ${name(el)}`);
  }
  // 1c. kit 0.3.14 (CRK-22; DM M4 L1 A2 "I can't drag": the empty feedback place lay over the sort's card; EAI M3 L1 O2 had
  // a hidden layer over its gate): every visible control of the screen answers a mouse at its centre: the element there is
  // the control or inside it. A control under an open modal dialog is not judged (the dialog covers it by design)
  const modalOpen = [...main.querySelectorAll('[aria-modal="true"]')].some((d) => vis(d) && d.getClientRects().length);
  if (!modalOpen) {
    const controls = [...main.querySelectorAll('button, a[href], input, select, textarea, [role="button"], .w-deck-card, [tabindex="0"]')]
      .filter((el) => vis(el) && !el.disabled && !el.inert && !el.closest('[inert], .w-sr-only') && el.getAttribute('aria-hidden') !== 'true'
        // (a control that takes no pointer by design is the keyboard's way in: the reveal game's keys, over its canvas)
        && getComputedStyle(el).pointerEvents !== 'none');
    for (const el of controls) {
      // (an inline control that wraps over lines, a highlight sentence: its box's centre can lie on another line; take its
      // first line's centre)
      const r = el.getClientRects()[0] || el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < S.left || x > S.right || y < S.top || y > S.bottom) continue;
      const top = document.elementFromPoint(x, y);
      if (!top || el.contains(top) || top.contains(el)) continue;
      // (an open card or panel that covers the controls under it by design: the podcast's point card, a dialog)
      if (top.closest('.w-ghost, .w-tip, [class*="hand"], .w-coach, .w-menu, .w-ps-card, [role="dialog"]')) continue;
      out.push(`covered: ${name(el)} "${(el.textContent || el.value || '').trim().slice(0, 24)}" under ${name(top)}`);
    }
  }
  // 2. text past the stage, under the bar, or into the nav row
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim() || !vis(n.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    // a line scrolled out of its scroller (the video transcript) is not painted
    let box = null;
    for (let e = n.parentElement; e && e !== main; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) { box = e.getBoundingClientRect(); break; }
    for (const r of rg.getClientRects()) {
      if (!r.width) continue;
      if (box && (r.bottom > box.bottom + 1 || r.top < box.top - 1)) continue;
      const t = n.textContent.trim().slice(0, 30);
      if (r.left < S.left - 1 || r.right > S.right + 1 || r.bottom > S.bottom + 1) out.push(`text off stage: "${t}"`);
      else if (bar && r.top < bar.bottom - 1) out.push(`text under bar: "${t}"`);
      else if (nav.some((b) => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom)) out.push(`text on nav button: "${t}"`);
    }
  }
  return [...new Set(out)].slice(0, 6);
});

const report = [], warns = [];
const still = new Map(); // the layout rules' failures per state at 1280 x 720, motion off
let bad = 0, n = 0;
for (const [W, H] of SIZES) {
  for (const [id, state, act] of STATES.filter(([sid]) => !only.length || only.includes(sid))) {
    // each state from a fresh load in its own context (the lesson as a learner sees it, nothing saved before).
    // After a few hundred pages one load sometimes never settles (the template's test-fit met the same): such
    // a load is tried once more in a fresh context.
    let ctx, page;
    for (let attempt = 1; ; attempt++) {
      ctx = await browser.createBrowserContext();
      page = await ctx.newPage();
      await page.setBypassCSP(true); // (the no-motion style tag below; the page's CSP allows no inline styles)
      await page.setViewport({ width: W, height: H });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      try {
        await page.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: MEDIA.has(id) ? 'load' : 'networkidle0' });
        await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded', { timeout: 15000 });
        break;
      } catch (e) {
        await ctx.close().catch(() => {});
        if (attempt >= 2 || e.name !== 'TimeoutError') throw e;
        console.log(`note ${W}x${H} ${id} ${state}: load timed out, tried once more`);
      }
    }
    await page.addStyleTag({ content: NOMOTION });
    try { await act(page); } catch (e) { bad++; report.push(`${W}x${H} ${id} ${state}: could not reach the state (${e.message})`); }
    await page.mouse.move(0, 0);
    await sleep(250);
    const m = await measure(page);
    n++;
    // kit 0.3.0: the designer's layout rules (tools/layout-rules.mjs) at 1280 x 720, each with its rule id: heading
    // gap, empty quarter and band, clearance to the bar, the nav row and siblings, orphan word, text on photos
    if (W === 1280) {
      const { findings } = await layoutRules(page);
      const f = findings.filter((x) => x.level === 'fail').map((x) => `${x.id} ${x.msg}`);
      if (f.length) m.push(...f);
      still.set(`${id} ${state}`, new Set(f));
      findings.filter((x) => x.level === 'warn').forEach((x) => warns.push(`${W}x${H} ${id} ${state}: ${x.id} ${x.msg}`));
    }
    if (m.length) { bad++; report.push(`${W}x${H} ${id} ${state}: ${[...new Set(m)].join(' | ')}`); }
    await ctx.close();
  }
}
// kit 0.3.0 (rules audit LAY-14): one pass with motion on, each screen's first state, once its animations have played;
// a rule that fails only with motion is a problem (--no-motion skips the pass)
if (!process.argv.includes('--no-motion')) {
  const firsts = [...new Map(STATES.filter(([sid]) => !only.length || only.includes(sid)).reverse().map((s) => [s[0], s])).values()].reverse();
  for (const [id, state, act] of firsts) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    try {
      await page.setBypassCSP(true);
      await page.setViewport({ width: 1280, height: 720 });
      await page.goto(`${base}?reset=1&live=0&screen=${id}`, { waitUntil: MEDIA.has(id) ? 'load' : 'networkidle0' });
      await page.waitForFunction(() => window.__l4 && document.fonts.status === 'loaded', { timeout: 15000 });
      await act(page);
      await page.mouse.move(0, 0);
      await settleAnimations(page);
      const { findings } = await layoutRules(page, { contrast: false });
      // only what the motion-off pass did not already report for this state
      const f = findings.filter((x) => x.level === 'fail' && !still.get(`${id} ${state}`)?.has(`${x.id} ${x.msg}`));
      if (f.length) { bad++; report.push(`1280x720 ${id} ${state} (motion on): ${f.map((x) => `LAY-14 ${x.id} ${x.msg}`).join(' | ')}`); }
      n++;
    } catch (e) { warns.push(`1280x720 ${id} ${state} (motion on): could not reach the state (${e.message.split('\n')[0]})`); }
    await ctx.close().catch(() => {});
  }
}
await browser.close();
server.close();
console.log(report.join('\n') || 'no overflow');
if (warns.length) { console.log(`\nWARNINGS (${warns.length}, never a failure):`); console.log(warns.join('\n')); }
console.log(`check-overflow: ${n} screen states at ${SIZES.map((s) => s.join('x')).join(', ')}; ${bad} problem state(s)`);
process.exit(bad ? 1 : 0);
