// Shared by tools/test-fit.mjs and tools/walk.mjs: Chrome lookup and the in-page layout measure.
// (DM M2 L2: the live coach is not wired, so the template's stub of the coach page is gone.)
import { existsSync, readFileSync } from 'node:fs';

export function chromePath() {
  const cands = [process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
  const found = cands.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to the browser executable.');
  return found;
}

// Runs inside the page: page.evaluate(measureLayout). All numbers in stage px. Reports:
//   overlaps     painted boxes of the screen (outside the band and its panel) reaching into the band
//   bandWidth    NL1: the band is flush to its panel's edges: band width vs the panel's width, its left
//                offset and the gap between their bottoms (all 0)
//   outside      painted boxes of the screen outside the main area (would be clipped)
//   underFooter  painted boxes of the screen (or its band) under Previous or Next (NL3)
//   tallPanels   panels higher than 41cqw, 524.8 px (NL3, storyboard v3 critical detail 1)
//   clipped      text cut off inside its own box
//   textOverlaps FX2 F: two visible text runs over each other, anywhere on the stage (intentional layers
//                whitelisted with their reason)
//   textClipped  FX2 F: any element with text of its own, no scroller, whose content runs past its box
//                (designed truncation whitelisted with its reason)
//   bandOverflow band text running outside the band
//   contrast     every visible text run: colour on its effective background, ratio and need
//                (4.5:1, or 3:1 for large text: 24px, or 18.66px bold); lowContrast = the failures.
//                Inactive controls (aria-disabled, disabled, a locked Next / Check / Resume) are exempt
//                (WCAG 1.4.3: text in an inactive user interface component)
//   small        text below 14px
//   smallTargets operable controls under 44 x 44 px
export function measureLayout() {
  const stage = document.querySelector('.w-stage');
  const s = stage.getBoundingClientRect();
  const k = s.height / 720; // the stage is 720 high, 1280 to 1600 wide
  const box = (r) => ({ top: (r.top - s.top) / k, bottom: (r.bottom - s.top) / k, left: (r.left - s.left) / k, right: (r.right - s.left) / k, w: r.width / k, h: r.height / k });
  const visible = (el) => {
    if (!el || el.closest('.w-sr-only, [hidden]')) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0;
  };
  const name = (el) => (el.getAttribute('class') || el.tagName.toLowerCase()).split(' ')[0];
  // inside a scroll container (the video transcript), a box scrolled out of its view is not painted
  const scrolledAway = (el, r) => {
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const oy = getComputedStyle(e).overflowY;
      if (oy === 'auto' || oy === 'scroll') {
        const v = e.getBoundingClientRect();
        return r.bottom <= v.top + 0.5 || r.top >= v.bottom - 0.5;
      }
    }
    return false;
  };
  const main = document.querySelector('.w-main'), band = document.querySelector('.w-band');
  const overlay = document.querySelector('.w-menu-overlay:not([hidden]), .w-dialog-overlay');
  const M = box(main.getBoundingClientRect());
  const bandOn = band && main.contains(band) && visible(band) && band.dataset.empty !== 'true';
  const B = bandOn ? box(band.getBoundingClientRect()) : null;

  // scenery (kit 0.3.32): a picture layer that is only looked at, marked aria-hidden AND pointer-events none, with no words in it.
  // It may run behind the nav row and under other layers (EAI M4 L3 C5: the balloon and its sky). Both marks are needed
  const scenery = (el) => !!el.closest('[aria-hidden="true"]') && getComputedStyle(el).pointerEvents === 'none' && !el.textContent.trim();
  // painted boxes and text runs inside main (the band's own subtree excluded)
  const boxes = [];
  for (const el of main.querySelectorAll('*')) {
    const tag = el.tagName.toLowerCase();
    if (el.closest('svg') && tag !== 'svg') continue;
    if (bandOn && (band.contains(el) || el.contains(band))) continue; // the band, and the panel it sits in
    if (el.matches('.w-video')) continue; // the film is the screen's backdrop (V1, V2), like the scene photo
    if (!visible(el) || scenery(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || scrolledAway(el, r)) continue;
    const cs = getComputedStyle(el);
    const painted = tag === 'svg' || ['img', 'input', 'textarea', 'button'].includes(tag) || cs.backgroundColor !== 'rgba(0, 0, 0, 0)'
      || ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(cs['border' + side + 'Width']) > 0);
    if (painted) boxes.push({ what: name(el), ...box(r) });
  }
  // NL3: a text run inside a box with overflow hidden (an ellipsis line, S19's read-only parts) is
  // painted only inside that box: the run is clipped to it (a run wholly outside is not painted)
  // (only boxes inside main: main and the stage clip too, and "outside main" must still see an overrun)
  const clipOf = (el) => {
    for (let e = el; e && e !== main && !e.matches('.w-stage, .w-main') && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX === 'hidden' || cs.overflowY === 'hidden') return e.getBoundingClientRect();
    }
    return null;
  };
  const textRuns = (root, skip) => {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim() || !visible(n.parentElement) || (skip && skip(n))) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const c = clipOf(n.parentElement);
      for (const r0 of range.getClientRects()) {
        const r = c ? DOMRect.fromRect({ x: Math.max(r0.left, c.left), y: Math.max(r0.top, c.top), width: Math.min(r0.right, c.right) - Math.max(r0.left, c.left), height: Math.min(r0.bottom, c.bottom) - Math.max(r0.top, c.top) }) : r0;
        if (r.width > 0 && r.height > 0 && !scrolledAway(n.parentElement, r)) out.push({ node: n, what: 'text:' + n.nodeValue.trim().slice(0, 24), ...box(r) });
      }
    }
    return out;
  };
  boxes.push(...textRuns(main, (n) => bandOn && band.contains(n)));

  const hit = (b, R) => b.bottom > R.top + 0.5 && b.top < R.bottom - 0.5 && b.right > R.left + 0.5 && b.left < R.right - 0.5;
  const overlaps = bandOn ? boxes.filter((b) => hit(b, B)).map((b) => b.what) : [];
  const outside = boxes.filter((b) => b.top < M.top - 0.5 || b.bottom > M.bottom + 0.5 || b.left < M.left - 0.5 || b.right > M.right + 0.5).map((b) => b.what);
  // NL3: nothing of the screen (its band included) runs under Previous or Next: the footer floats over
  // main, so a column that grows with its placed cards could reach it (the sort deck, S04 to S17)
  const footBtns = overlay ? [] : [...document.querySelectorAll('.w-footer > button')].filter((el) => visible(el) && el.getClientRects().length).map((el) => box(el.getBoundingClientRect()));
  const underFooter = [...boxes, ...(bandOn ? [{ what: 'band', ...B }] : [])].filter((b) => footBtns.some((F) => hit(b, F))).map((b) => b.what);
  // NL3: a panel is as high as its content, at most 41cqw (524.8 stage px; storyboard v3 critical detail 1)
  // (the old tray, S18A, is exempt until it moves to the sort deck in NL4)
  // FX8: with its feedback bubble open (approved 8 Nov, inside the panel, after the storyboard's limit) a panel
  // may grow past it; it is then held by the underFooter and outside checks instead
  const tallPanels = [...main.querySelectorAll('.w-sheet:not(.w-sheet-tray)')].filter((el) => visible(el) && el.getClientRects().length && !el.querySelector('.w-band[data-strip="on"]'))
    .map((el) => box(el.getBoundingClientRect()).h).filter((hgt) => hgt > 524.8 + 0.5).map((hgt) => Math.round(hgt));

  // equal gutters (NL1): a Focus panel sits centred in main at any stage width, the same gap left and
  // right (L / R from main's edges to the panel). Stage panels and the title are placed by design.
  const layoutName = main.dataset.layout;
  const focusSheet = main.querySelector('.w-sheet-focus');
  let wide = null;
  if (focusSheet && visible(focusSheet) && !overlay) {
    const P = box(focusSheet.getBoundingClientRect());
    // v2: on a half photo (stage ground "half") the panel is centred in the light half, beside the photo
    const st = main.closest('.w-stage'), half = st?.dataset.ground === 'half' ? (M.right - M.left) * (st.dataset.size === 'narrow' ? 0.3 : 0.44) : 0;
    const aL = M.left + (st?.dataset.side === 'left' ? half : 0), aR = M.right - (st?.dataset.side === 'right' ? half : 0);
    const L = Math.round(P.left - aL), R = Math.round(aR - P.right);
    wide = { L, R, strip: Math.abs(L - R) > 1, logoOk: true, logoWhy: '', col: 'focus panel (' + layoutName + ')' };
  }

  let bandWidth = null;
  if (bandOn) {
    // (FX8: S17's band sits in the right column of its grid, under the mistakes: not a full-width band)
    const sheet = band.closest('.w-sheet:not(.w-sheet-cases)');
    if (sheet) {
      const P = box(sheet.getBoundingClientRect());
      bandWidth = { band: Math.round(B.w), area: Math.round(P.w), gap: Math.round(P.bottom - B.bottom), left: Math.round(B.left - P.left) };
    }
  }

  const TEXT_BOXES = '.w-instruction, .w-band-live, .w-band-text, .w-band-hint, .w-btn, .w-link, .w-opt, .w-opt-label, .w-label, .w-eyebrow, .w-quote-1, .w-attrib, .w-memo-line, .w-memo-q, .w-context, .w-subline, '
    + '.w-privacy, .w-field-label, .w-counter, .w-next, .w-prev, .w-chapter-title, .w-panel-title, .w-panel-link, .w-saved, .w-step-label, .w-bar-chapter, .w-map-kicker, .w-map-title, .w-goal-label, figcaption';
  // cut off: content beyond the box. A tight heading (the frames set line-height 1.0 to 1.2) lets its
  // glyphs' content area pass the line box by up to about 0.15em with overflow visible: not cut off
  const clipped = [...document.querySelectorAll(TEXT_BOXES)].filter((el) => {
    if (!visible(el) || getComputedStyle(el).display === 'inline') return false;
    const cs = getComputedStyle(el);
    const slack = cs.overflowY === 'visible' ? Math.max(1, 0.2 * parseFloat(cs.fontSize)) : 1;
    return el.scrollHeight > el.clientHeight + slack || el.scrollWidth > el.clientWidth + 1;
  }).map(name);
  let bandOverflow = false;
  // (kit 0.3.43: the feedback as the foot of a white card reaches past the band, to the card's edges: its own box counts then)
  const foot = bandOn && band.querySelector('.w-strip[data-look="foot"]'), F = foot && foot.getClientRects().length ? box(foot.getBoundingClientRect()) : B;
  if (bandOn) for (const t of textRuns(band)) if (t.top < Math.min(B.top, F.top) - 0.5 || t.bottom > Math.max(B.bottom, F.bottom) + 0.5 || t.left < Math.min(B.left, F.left) - 0.5 || t.right > Math.max(B.right, F.right) + 0.5) bandOverflow = true;

  // FX2 F: text over text, anywhere on the stage (or in the open menu / dialog): two visible text runs
  // of different text nodes whose boxes intersect. A run's box is its glyphs' content area, which
  // reaches past a tight line box (line-height 1.0 to 1.2), so each box is trimmed by 22% of its height
  // top and bottom (and 1 px at the sides) before the test: neighbouring lines of one paragraph never
  // meet, a word drawn over another still does. Intentional layers are skipped:
  const LAYERS = [
    ['.w-ghost', 'the ghost hand and its chip pass over the content on purpose (a demo, gone at the first key)'],
    ['.w-tip', 'the glossary tooltip sits over the text it explains while it is open'],
    ['.w-ps-grid[data-behind="true"]', 'kit 0.2.10: the podcast stage\'s tiles, blurred and dimmed behind the open card: a backdrop, not text to read'],
  ];
  const layered = (el) => LAYERS.some(([sel]) => el.closest(sel));
  // CO1: opaque layers over the screen (the coach panel and its first-use hint): a text run under one is
  // hidden by it, not drawn over (tools/test-coach.mjs and test-fit section 4 check they are opaque)
  const OPAQUE = '.w-coach-panel, .w-coach-hint';
  const runs = textRuns(overlay || stage).filter((t) => !layered(t.node.parentElement) && (!overlay || overlay.contains(t.node.parentElement)))
    .map((t) => ({ ...t, top: t.top + 0.22 * t.h, bottom: t.bottom - 0.22 * t.h, left: t.left + 1, right: t.right - 1 }));
  const textOverlaps = [];
  for (let i = 0; i < runs.length; i++) {
    for (let j = i + 1; j < runs.length; j++) {
      const a = runs[i], b = runs[j];
      if (a.node === b.node || a.node.parentElement.contains(b.node) || b.node.parentElement.contains(a.node)) continue;
      if (a.node.parentElement.closest(OPAQUE) !== b.node.parentElement.closest(OPAQUE)) continue;
      if (a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) textOverlaps.push(`"${a.what.slice(5)}" x "${b.what.slice(5)}"`);
    }
  }
  // FX2 F: clipped text: an element holding text of its own (no scroller: overflow auto / scroll is a
  // scroller) whose content runs past its box. Truncation by design is whitelisted, each with its reason:
  const TRUNCATED = [
    ['.w-sketch-row dd, .w-shown span', 'S17B / S19: the learner\'s own text, one or two lines by design; the full text is in the copy and for screen readers (FX3: the S19 card names and the workbook field names are never cut)'],
    ['.w-case-slim span', 'the "Your case" card: the learner\'s own case title on one line (60 characters allowed), the full title in the field above it'],
    ['.w-drop[data-dense="true"] .w-placed-text', 'the sort deck: a column that would reach Previous / Next shows one line per card, the full text for screen readers'],
    ['.w-oc-dones .w-oc-done, .w-oc-pain p', 'the case card (kit 0.3.18): each earlier answer on one line and the case line in two, by design, so Save stays on the stage; the full text on hover (title) and in the earlier step'],
  ];
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
  const textClipped = [...(overlay || stage).querySelectorAll('*')].filter((el) => {
    if (!ownText(el) || !visible(el) || el.closest('svg, select, textarea, input, .w-sr-only') || layered(el)) return false;
    if (overlay && !overlay.contains(el)) return false;
    if (TRUNCATED.some(([sel]) => el.matches(sel))) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'inline' || cs.display === 'contents' || /auto|scroll/.test(cs.overflowX + cs.overflowY)) return false;
    const slack = cs.overflowY === 'visible' ? Math.max(1, 0.2 * parseFloat(cs.fontSize)) : 1;
    return el.scrollHeight > el.clientHeight + slack || el.scrollWidth > el.clientWidth + 1;
  }).map((el) => `${name(el)} "${el.textContent.trim().slice(0, 24)}"`);

  // contrast of every visible text run in the stage (on its effective background)
  const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] } : null; };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    return layers.reverse().reduce((acc, c) => over(c, acc), { r: 255, g: 255, b: 255, a: 1 });
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const contrast = new Map(), lowContrast = [], small = [];
  const scope = overlay || stage;
  for (const t of textRuns(scope)) {
    const el = t.node.parentElement;
    if (overlay && !overlay.contains(el)) continue;
    if (el.closest('[aria-disabled="true"], :disabled, [data-locked="true"]')) continue; // inactive control (WCAG 1.4.3)
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10);
    // CO1: the live coach's privacy line is 12 px in the approved design (run co1, Noy)
    if (size < 14 && !el.closest('.w-coach-privacy')) small.push(`${t.what} ${size}px`);
    const fg = parse(cs.color), bg = bgOf(el);
    const r = ratio(fg.a < 1 ? over(fg, bg) : fg, bg);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    const key = `${hex(fg)} on ${hex(bg)}${large ? ' (large)' : ''}`;
    if (!contrast.has(key)) contrast.set(key, { ratio: Math.round(r * 100) / 100, need, sample: t.what });
    if (r < need) lowContrast.push(`${t.what} ${key} ${r.toFixed(2)}:1 < ${need}`);
  }

  // operable controls at least 44 x 44 (inline glossary terms inside running text excepted)
  const smallTargets = [...scope.querySelectorAll('button, a[href], input, textarea, select, [tabindex="0"]')]
    .filter((el) => visible(el) && el.getClientRects().length && !el.inert && !el.closest('[inert]') && !el.matches('.w-term')) // not rendered (O1's hidden footer): not a target
    .map((el) => ({ el, b: box(el.getBoundingClientRect()) }))
    .filter(({ b }) => b.w < 43.5 || b.h < 43.5).map(({ el, b }) => `${name(el)} ${Math.round(b.w)}x${Math.round(b.h)}`);

  return { overlaps, outside, underFooter, tallPanels, clipped, textOverlaps, textClipped, bandOverflow, bandWidth, contrast: Object.fromEntries(contrast), lowContrast, small, smallTargets, wide };
}

// Kit 0.3.0 (KIT-FIX-PLAN phase B): the designer's layout rules, measured in the page (page.evaluate(measureRules)),
// all numbers in stage px. Unlike measureLayout it looks at every painted descendant of the screen, dark glass
// included, not only light panels or the main's direct children. tools/layout-rules.mjs turns it into findings:
//   head      CPY-08: the h1, the head block it sits in (eyebrow, context line, h1, action line), the gap from
//             the h1 to the next line of the head, and from the head to the first painted body block below it
//   quarters  LAY-03: the share painted in each quarter of the work area (bar to nav row), and the empty band
//             above the nav row; null on a photo-led ground (full, title, end, stage), where the photo is the content
//   clear     LAY-04: painted boxes under the top bar or in the nav row (overlap) or within 8 px of them
//   siblings  LAY-04: sibling blocks that overlap, or stand closer than 8 px
//   orphan    LAY-07: an h1 whose last line holds one word
//   onGround  ACC-01: text blocks with no opaque layer between them and the ground (on the photo, on glass):
//             their line boxes in viewport px, colour and size, for sampling the screenshot (tools/layout-rules.mjs)
export function measureRules() {
  const st = document.querySelector('.w-stage');
  const S = st.getBoundingClientRect();
  const k = S.height / 720;
  const W = S.width / k;
  const rel = (r) => ({ l: (r.left - S.left) / k, t: (r.top - S.top) / k, r: (r.right - S.left) / k, b: (r.bottom - S.top) / k });
  const round = (v) => Math.round(v);
  const main = st.querySelector('.w-main');
  const out = { ground: st.dataset.ground || '', scene: st.dataset.scene || '', head: null, quarters: null, band: null, clear: [], siblings: [], orphan: null, onGround: [] };
  if (!main) return out;
  const SKIP = '.w-sr-only, [hidden], .w-ghost, .w-tip, .w-coach, .w-coach-panel, .w-coach-hint, .w-menu, .w-menu-overlay, dialog, .w-footer, .w-check-dock';
  const opacity = new Map();
  const effOpacity = (el) => {
    if (!el || el === st) return 1;
    if (opacity.has(el)) return opacity.get(el);
    const v = parseFloat(getComputedStyle(el).opacity) * effOpacity(el.parentElement);
    opacity.set(el, v); return v;
  };
  const vis = (el) => {
    if (el.closest(SKIP)) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && effOpacity(el) > 0.05;
  };
  const scrolledAway = (el, r) => {
    for (let e = el.parentElement; e && e !== main; e = e.parentElement) {
      const oy = getComputedStyle(e).overflowY;
      if (oy === 'auto' || oy === 'scroll') { const v = e.getBoundingClientRect(); return r.bottom <= v.top + 0.5 || r.top >= v.bottom - 0.5; }
    }
    return false;
  };
  // the box clipped by an ancestor with overflow hidden (inside main)
  const clipped = (el, r) => {
    let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let e = el.parentElement; e && e !== main; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const c = e.getBoundingClientRect(); x0 = Math.max(x0, c.left); y0 = Math.max(y0, c.top); x1 = Math.min(x1, c.right); y1 = Math.min(y1, c.bottom); }
    }
    return x1 - x0 > 0.5 && y1 - y0 > 0.5 ? DOMRect.fromRect({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 }) : null;
  };
  const transparent = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
  const boxed = (el, cs) => ['IMG', 'VIDEO', 'CANVAS', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(el.tagName) || el.tagName.toLowerCase() === 'svg'
    || !transparent(cs.backgroundColor) || cs.backgroundImage !== 'none'
    || ['Top', 'Right', 'Bottom', 'Left'].some((sd) => parseFloat(cs['border' + sd + 'Width']) > 0.5 && !transparent(cs['border' + sd + 'Color']));
  const nm = (el) => { const c = (el.getAttribute('class') || '').trim().split(/\s+/)[0]; return c || el.tagName.toLowerCase(); };
  // every painted element of the screen: a box (background, border, picture, control) or a text holder
  const painted = [];
  for (const el of main.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    if (el.matches('.w-video, .w-scene')) continue; // the film as the screen's backdrop, like the ground photo
    if (!vis(el)) continue;
    const r0 = el.getBoundingClientRect();
    if (r0.width < 2 || r0.height < 2 || scrolledAway(el, r0)) continue;
    const cs = getComputedStyle(el);
    const isBox = boxed(el, cs), isText = ownText(el);
    if (!isBox && !isText) continue;
    const r = clipped(el, r0);
    if (!r) continue;
    painted.push({ el, box: isBox, text: isText, ...rel(r) });
  }
  // a backdrop inside main (a full-bleed layer as wide as the stage and nearly as high as main) is ground, not a block
  const M = rel(main.getBoundingClientRect());
  const blocks0 = painted.filter((p) => !(p.r - p.l >= W * 0.95 && p.b - p.t >= (M.b - M.t) * 0.85));
  // kit 0.3.12 (DM M4 L1 B0, the memory dialog): while a modal dialog is open the page behind it is inert and dimmed by
  // design: the rules measure the dialog only (its gaps, clearance, text on it); the head, quarters and band wait for the
  // screen itself
  const modal = [...main.querySelectorAll('[aria-modal="true"]')].find((d) => d.getClientRects().length && vis(d));
  const blocks = modal ? blocks0.filter((p) => modal.contains(p.el)) : blocks0;

  const bar = st.querySelector('.w-bar');
  const barB = bar && getComputedStyle(bar).display !== 'none' ? rel(bar.getBoundingClientRect()).b : M.t;
  const navEls = [...st.querySelectorAll('.w-footer button, [data-action="next"], [data-action="prev"]')].filter((b) => { const cs = getComputedStyle(b); return cs.display !== 'none' && cs.visibility !== 'hidden' && b.getClientRects().length && !b.closest('[hidden]'); });
  const nav = navEls.map((b) => rel(b.getBoundingClientRect())).filter((n) => n.r - n.l > 1);
  const navTop = nav.length ? Math.min(...nav.map((n) => n.t)) : null;
  const navBot = nav.length ? Math.max(...nav.map((n) => n.b)) : null;
  const workB = navTop ?? M.b;

  // a photo-led ground (an opener's full photo, the title and the end): the photo is the content, and the head stack is
  // the frame's own design (title, subline, Start): no quarter, band or body-gap rule there
  const photoLed = !!modal || ['full'].includes(out.ground) || ['title', 'end', 'stage'].includes(out.scene);

  /* CPY-08 the head and its gaps */
  const h1 = modal ? null : [...main.querySelectorAll('#w-instruction, h1.w-instruction, h1')].find((e) => vis(e) && e.getClientRects().length);
  if (h1) {
    const H = rel(h1.getBoundingClientRect());
    const paints = (el) => { const cs = getComputedStyle(el); return !transparent(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none'; };
    let head = h1;
    for (let e = h1.parentElement; e && e !== main; e = e.parentElement) {
      const R = rel(e.getBoundingClientRect());
      if (paints(e) || R.b - R.t > (H.b - H.t) + 150) break;
      // a head holds lines and small controls, never a body block (a box over 70 px high, or a picture)
      if (blocks.some((p) => e.contains(p.el) && p.el !== e && p.box && (p.b - p.t > 70 || ['IMG', 'VIDEO', 'CANVAS'].includes(p.el.tagName)))) break;
      head = e;
    }
    const inHead = blocks.filter((p) => head.contains(p.el) && !h1.contains(p.el) && p.el !== h1);
    let headB = Math.max(H.b, ...inHead.map((p) => p.b));
    const xOver = (p) => p.r > H.l + 1 && p.l < H.r - 1;
    // line rows right after the head in the same container (a subline, an opener's lead, the result's score line and its
    // "Not passed" chip) are part of the head, wherever the template put them: up to three rows, each at most 60 px
    // high and within 40 px of the one above, holding no box bigger than a chip. The body is the first block after them
    const below = (p) => !head.contains(p.el) && !p.el.contains(h1) && p.t >= H.b - 1 && p.t < workB && xOver(p);
    const chip = (p) => p.box && p.b - p.t <= 40 && p.el.textContent.trim() && p.el.tagName !== 'BUTTON' && !p.el.closest('button');
    const headLines = new Set();
    let after = false;
    for (const c of head.parentElement ? [...head.parentElement.children] : []) {
      if (c === head) { after = true; continue; }
      if (!after || !vis(c) || !c.getClientRects().length) continue;
      const R = rel(c.getBoundingClientRect());
      if (R.b - R.t < 1) continue;
      if (R.b - R.t > 60 || R.t < H.b - 1 || R.t - headB > 40 || !(R.r > H.l + 1 && R.l < H.r - 1)) break;
      // (kit 0.3.3: an icon inside a chip is part of the chip: the result's "Passed" chip with its check icon is a head line)
      if (blocks.some((p) => c.contains(p.el) && p.box && !chip(p) && !blocks.some((q) => q !== p && chip(q) && q.el.contains(p.el)))) break;
      headLines.add(c); headB = Math.max(headB, R.b);
      if (headLines.size >= 3) break;
    }
    const inLine = (p) => [...headLines].some((x) => x.contains(p.el));
    const lineBelow = blocks.filter((p) => (inHead.includes(p) || inLine(p)) && p.t >= H.b - 1 && xOver(p)).sort((a, b) => a.t - b.t)[0];
    const body = blocks.filter((p) => below(p) && !inLine(p)).sort((a, b) => a.t - b.t)[0];
    const words = h1.textContent.trim().split(/\s+/).filter(Boolean).length;
    out.head = { h1: round(H.b - H.t), h1Bottom: round(H.b), headBottom: round(headB), words, photoLed,
      line: lineBelow ? { what: nm(lineBelow.el), gap: round(lineBelow.t - H.b), text: lineBelow.el.textContent.trim().slice(0, 30) } : null,
      body: body ? { what: nm(body.el), gap: round(body.t - headB) } : null };

    /* LAY-07 orphan: the words of the h1 by line (a Range per word) */
    const wordsByLine = [];
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (const m of n.nodeValue.matchAll(/\S+/g)) {
        const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const rr = rg.getClientRects()[0];
        if (rr && rr.width) wordsByLine.push({ w: m[0], top: rr.top, h: rr.height });
      }
    }
    const lines = [];
    for (const w of wordsByLine) { const ln = lines.find((x) => Math.abs(x.top - w.top) < w.h * 0.5); if (ln) ln.words.push(w.w); else lines.push({ top: w.top, words: [w.w] }); }
    lines.sort((a, b) => a.top - b.top);
    if (lines.length >= 2 && lines[lines.length - 1].words.length < 2) out.orphan = { lines: lines.length, last: lines[lines.length - 1].words.join(' ') };
  }

  /* LAY-03 quarters and the empty band above the nav row */
  if (!photoLed) {
    const cover = [...blocks];
    // (kit 0.3.6, EAI M3 L1 B1) the reveal game's canvas is full-bleed ground for the other rules, but its floor, ball
    // and items are drawn in it: for LAY-03 it is the work, so it covers its area
    painted.filter((p) => p.el.matches('.w-rg-canvas')).forEach((p) => cover.push(p));
    // a half or split ground: the photo side is content
    const side = st.dataset.side, size = st.dataset.size;
    if (out.ground === 'half') { const w = W * (size === 'narrow' ? 0.3 : 0.44); cover.push(side === 'left' ? { l: 0, r: w, t: barB, b: workB } : { l: W - w, r: W, t: barB, b: workB }); }
    if (out.ground === 'split') cover.push({ l: 0, r: W * 0.44, t: barB, b: workB });
    const midX = W / 2, midY = (barB + workB) / 2;
    const qs = [[0, barB, midX, midY], [midX, barB, W, midY], [0, midY, midX, workB], [midX, midY, W, workB]];
    // (a placed photo, stage data-place: the text sits on the photo's calm side and its subject fills the other side by
    // design, so the quarters are not counted; the band above the nav row still is)
    if (!st.dataset.place) out.quarters = qs.map(([x0, y0, x1, y1]) => {
      let n = 0, hit = 0;
      for (let x = x0 + 8; x < x1; x += 16) for (let y = y0 + 8; y < y1; y += 16) { n++; if (cover.some((p) => x >= p.l && x <= p.r && y >= p.t && y <= p.b)) hit++; }
      return n ? round((100 * hit) / n) : 100;
    });
    const low = Math.max(barB, ...cover.filter((p) => p.t < workB).map((p) => Math.min(p.b, workB)));
    out.band = navTop === null ? null : round(workB - low);
  }

  /* LAY-04 clearance to the bar and the nav row */
  // scenery (kit 0.3.32): a picture layer that is only looked at, marked aria-hidden AND pointer-events none, with no words in it.
  // It may run behind the nav row and under other layers (EAI M4 L3 C5: the balloon and its sky). Both marks are needed
  const scenery = (el) => !!el.closest('[aria-hidden="true"]') && getComputedStyle(el).pointerEvents === 'none' && !el.textContent.trim();
  const clear = [];
  for (const p of blocks) {
    if (scenery(p.el)) continue;
    if (p.t < barB + 8 - 0.5) clear.push({ el: p.el, what: nm(p.el), where: 'bar', gap: round(p.t - barB) });
    // (the action button centred in the nav row is the check dock by design, kit 0.2.3: check-overflow keeps it clear of
    // Previous and Next)
    if (navTop !== null && p.t < navBot && !(p.el.closest('.w-btn-action') && p.t >= navTop - 4)) {
      const g = navTop - p.b;
      if (g < 8 - 0.5) clear.push({ el: p.el, what: nm(p.el), where: 'nav', gap: round(g), text: p.text && !p.box ? p.el.textContent.trim().slice(0, 24) : '' });
    }
  }
  // one line per problem: a box inside a flagged box at the same place is the same problem (a room, its photo, its panel)
  out.clear = clear.filter((c) => !clear.some((d) => d !== c && d.where === c.where && d.el.contains(c.el) && d.gap <= c.gap + 1)).map(({ el, ...c }) => c);
  /* LAY-04 sibling blocks: boxes (not bare text, not inline runs that wrap over lines) of one parent, 24 x 24 and up.
     Overlap fails. Closer than 8 px warns, except: siblings of one class (a list's rows, a toolbar's buttons, a pile's
     cards: one block by design), and blocks stacked flush at the same width (a film and its control bar) */
  // (table cells are one table; a cell touching the next is the table's grid)
  const sib = blocks.filter((p) => p.box && !scenery(p.el) && p.r - p.l >= 24 && p.b - p.t >= 24 && getComputedStyle(p.el).display !== 'inline' && !['TD', 'TH', 'TR', 'THEAD', 'TBODY', 'LI'].includes(p.el.tagName));
  const byParent = new Map();
  for (const p of sib) { const k2 = p.el.parentElement; if (!byParent.has(k2)) byParent.set(k2, []); byParent.get(k2).push(p); }
  // a decorative surface: no text and no picture or control inside (a deck's under-cards, a glow, a card's shadow layer)
  const deco = (el) => !el.textContent.trim() && !['IMG', 'INPUT', 'BUTTON', 'CANVAS', 'VIDEO', 'TEXTAREA', 'SELECT'].includes(el.tagName) && el.tagName.toLowerCase() !== 'svg'
    && !el.querySelector('img, svg, canvas, video, input, button, textarea, select');
  const inside = (a, b) => a.l >= b.l - 1 && a.r <= b.r + 1 && a.t >= b.t - 1 && a.b <= b.b + 1;
  for (const list of byParent.values()) {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (deco(a.el) || deco(b.el)) continue;
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      // one block wholly inside the other is a layer by design (a label on its drawing, a screen on its phone, a replay
      // button on its animation); edges that cross are the overlap
      if (ox > 1 && oy > 1) { if (!inside(a, b) && !inside(b, a)) out.siblings.push({ a: nm(a.el), b: nm(b.el), gap: -round(Math.min(ox, oy)) }); continue; }
      if (nm(a.el) === nm(b.el)) continue;
      // stacked flush at the same width (a film and its control bar) or side by side at the same height (a card's tab)
      const flush = (Math.abs(a.l - b.l) <= 1 && Math.abs(a.r - b.r) <= 1 && oy > -1.5) || (Math.abs(a.t - b.t) <= 1 && Math.abs(a.b - b.b) <= 1 && ox > -1.5);
      if (flush) continue;
      if (ox > 1 && oy > -8 + 0.5) out.siblings.push({ a: nm(a.el), b: nm(b.el), gap: round(-oy) });
      else if (oy > 1 && ox > -8 + 0.5) out.siblings.push({ a: nm(a.el), b: nm(b.el), gap: round(-ox) });
    }
  }

  /* ACC-01 text on the ground: no opaque layer (alpha 0.9 and up, no picture) between the text and the stage */
  const solid = (el) => {
    for (let e = el; e && e !== st; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const m = cs.backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] === undefined ? 1 : +m[3]) >= 0.9 && cs.backgroundImage === 'none') return true;
      if (['IMG', 'VIDEO', 'CANVAS'].includes(e.tagName)) return true;
    }
    return false;
  };
  const scope = modal ? [modal] : [main, bar].filter(Boolean); // (kit 0.3.12: an open modal: only its own text)
  const seenEl = new Set();
  for (const root of scope) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!n.nodeValue.trim() || !el || seenEl.has(el) || !vis(el)) continue;
      if (el.closest('svg, [aria-disabled="true"], :disabled, [data-locked="true"], .w-btn-action')) continue; // inactive controls (WCAG 1.4.3); SVG labels have their own ground
      seenEl.add(el);
      if (solid(el)) continue;
      const cs = getComputedStyle(el);
      const rects = [];
      for (const t of [...el.childNodes].filter((c) => c.nodeType === 3 && c.nodeValue.trim())) {
        const rg = document.createRange(); rg.selectNodeContents(t);
        for (const r of rg.getClientRects()) { const c = clipped(el, r); if (c && c.width > 2 && c.height > 2 && !scrolledAway(el, c)) rects.push([c.left, c.top, c.width, c.height]); }
      }
      if (!rects.length) continue;
      const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10);
      out.onGround.push({ what: nm(el), text: el.textContent.trim().slice(0, 30), color: cs.color, opacity: effOpacity(el), large: size >= 24 || (size >= 18.66 && weight >= 700), rects });
    }
  }
  return out;
}

// Runs in the page: sample a screenshot (a PNG data URL taken with the text hidden) behind each text block and
// measure its contrast. For light text the brightest 5% of the pixels behind it count (the 95th percentile of
// luminance), for dark text the darkest 5%: a bright patch inside a dark blurred photo is what fails (pilot R16).
export async function sampleContrast(dataUrl, blocks) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  const sx = img.naturalWidth / innerWidth;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const out = [];
  for (const b of blocks) {
    const m = b.color.match(/[\d.]+/g).map(Number);
    const a = (m[3] === undefined ? 1 : m[3]) * (b.opacity ?? 1);
    const lums = [], rgb = [];
    for (const [x0, y0, w0, h0] of b.rects) {
      // the glyphs, not the whole line box: a line box reaches 20% past the letters top and bottom (an icon above a
      // label, the step circles over their names, would count otherwise)
      const x = x0 + 1, y = y0 + h0 * 0.2, w = w0 - 2, h = h0 * 0.6;
      const X = Math.max(0, Math.floor(x * sx)), Y = Math.max(0, Math.floor(y * sx)), Wd = Math.min(cv.width - X, Math.ceil(w * sx)), Hd = Math.min(cv.height - Y, Math.ceil(h * sx));
      if (Wd < 1 || Hd < 1) continue;
      const d = cx.getImageData(X, Y, Wd, Hd).data;
      for (let i = 0; i < d.length; i += 8) { lums.push(L(d[i], d[i + 1], d[i + 2])); rgb.push([d[i], d[i + 1], d[i + 2]]); }
    }
    if (!lums.length) continue;
    const sorted = [...lums].sort((p, q) => p - q);
    const median = sorted[Math.floor(sorted.length / 2)];
    // the text colour as painted: blended over the median of what is behind it when it is translucent
    const mi = lums.indexOf(median);
    const bgMid = rgb[mi];
    const fg = a < 1 ? [0, 1, 2].map((i) => m[i] * a + bgMid[i] * (1 - a)) : m;
    const fl = L(fg[0], fg[1], fg[2]);
    const worst = fl > median ? sorted[Math.floor(sorted.length * 0.95)] : sorted[Math.floor(sorted.length * 0.05)];
    const ratio = (Math.max(fl, worst) + 0.05) / (Math.min(fl, worst) + 0.05);
    out.push({ what: b.what, text: b.text, ratio: Math.round(ratio * 100) / 100, need: b.large ? 3 : 4.5 });
  }
  return out;
}

// One line verdict for a measureLayout result: [ok, detail]
export function layoutVerdict(m) {
  const bad = [];
  if (m.overlaps.length) bad.push('over the band: ' + m.overlaps.join(', '));
  if (m.outside.length) bad.push('outside main: ' + m.outside.join(', '));
  if (m.underFooter && m.underFooter.length) bad.push('under Previous / Next: ' + [...new Set(m.underFooter)].join(', '));
  if (m.tallPanels && m.tallPanels.length) bad.push('panel over 41cqw (524.8px): ' + m.tallPanels.join(', ') + 'px');
  if (m.clipped.length) bad.push('clipped: ' + m.clipped.join(', '));
  if (m.textOverlaps && m.textOverlaps.length) bad.push('text over text: ' + [...new Set(m.textOverlaps)].join('; '));
  if (m.textClipped && m.textClipped.length) bad.push('text cut off: ' + [...new Set(m.textClipped)].join('; '));
  if (m.bandOverflow) bad.push('band text overflows the band');
  // FX8: the feedback is a bubble inside the panel's padding (not a full-width strip at its foot): the band
  // sits inset by the same padding on both sides and never runs past the panel
  if (m.bandWidth && (m.bandWidth.band > m.bandWidth.area + 1 || m.bandWidth.left < -1 || Math.abs(m.bandWidth.area - m.bandWidth.band - 2 * m.bandWidth.left) > 2 || m.bandWidth.gap < -1))
    bad.push(`band ${m.bandWidth.band}px vs its panel ${m.bandWidth.area}px, offset ${m.bandWidth.left}, bottom gap ${m.bandWidth.gap}`);
  if (m.lowContrast.length) bad.push('contrast: ' + m.lowContrast.join('; '));
  if (m.small.length) bad.push('text under 14px: ' + m.small.join(', '));
  if (m.smallTargets.length) bad.push('targets under 44px: ' + m.smallTargets.join(', '));
  if (m.wide && m.wide.strip) bad.push(`${m.wide.col} not centred: left gap ${m.wide.L}px, right gap ${m.wide.R}px`);
  if (m.wide && !m.wide.logoOk) bad.push('logo not aligned: ' + m.wide.logoWhy);
  const side = m.wide ? `, ${m.wide.col} gaps ${m.wide.L}/${m.wide.R}${m.wide.logoWhy ? ', ' + m.wide.logoWhy : ''}` : '';
  const detail = (m.bandWidth ? `band ${m.bandWidth.band}px = panel ${m.bandWidth.area}px, flush` : 'no band') + side;
  return [!bad.length, bad.length ? bad.join(' | ') : detail];
}

// CO2: the local stand-in for the lesson's live coach page (kit.json coach.url): tools/coach-stub.html is served
// at the coach URL by request interception (the iframe's src stays the real URL and its origin the real origin);
// any other request to that origin is aborted, nothing reaches the network. mode: 'ready' (the stub answers),
// 'silent' (never ready: the 8 s fallback), 'abort' (the load fails). Returns { hits, mode }.
export async function coachUrl() { const { KIT } = await import('./kit.mjs'); return KIT.coach?.url || ''; }
export async function stubCoach(page, mode = 'ready') {
  const COACH_URL = await coachUrl();
  const COACH_ORIGIN = new URL(COACH_URL).origin;
  const html = readFileSync(new URL('./coach-stub.html', import.meta.url), 'utf8');
  const st = { hits: 0, mode };
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    if (r.isInterceptResolutionHandled()) return;
    const url = r.url();
    if (!url.startsWith(COACH_ORIGIN + '/')) { r.continue(); return; }
    if (url !== COACH_URL || st.mode === 'abort') { if (url === COACH_URL) st.hits++; r.abort(); return; }
    st.hits++;
    r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: st.mode === 'silent' ? html.replace('/*READY*/true', 'false') : html });
  });
  return st;
}
