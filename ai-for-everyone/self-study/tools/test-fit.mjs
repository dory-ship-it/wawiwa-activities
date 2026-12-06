// Text-fit test (work-order P4.1, fix 2; P5.1 fix 6 extends it). Opens every screen, every layer,
// every timeline stop and every object state, at 980x620 (desktop) and 375 wide (phone), and fails
// when any text element is
//   (a) clipped: scrollWidth > clientWidth or scrollHeight > clientHeight, or it extends past the stage
//       (or into the footer strip), or
//   (b) covered: an image, video or iframe box that paints on top of it overlaps one of its lines, or
//   (c) under the speaker control, or under the caption strip while captions are on (P5.1), or
//   (d) outside the filled shape it was laid on (a speech bubble, a card, a button);
// and when the speaker or the caption strip covers any painted slide object (a picture, a filled
// shape, a button, a video, an input), other than a full-stage background or side panel. With
// captions on, the strip must also sit below the slide and above the player bar, and the longest real
// cue of the screen must fit it. Captions must be off when the page loads, except on a Portuguese screen
// whose voice is still English (no Portuguese audio yet, or an avatar without its lip-synced video): there
// they must be on. With --narration the voices are checked too: in Portuguese every track must play its
// Portuguese file when it exists (assets/media/pt-PT/index.json, the lip-synced video) and the English
// media when it does not, and the screen's timeline must follow the voice that plays. With no learner name, no text and no title may read ", ?" (or ", !", ", ."),
// hold a doubled space or a leftover {name}; with the name "Dana", screen 33 must read ", Dana?".
// Text drawn on top of a picture by design (a title over a photo, the table cells over the table art)
// is not a failure; pass --strict to list those too. Two further rules match the engine's fit pass:
// media in a layer is an overlay and does not count against the base slide's text, and media the
// timeline hides later (marked data-transient by the engine) is skipped while it shows.
//
//   node tools/test-fit.mjs                      all screens, both sizes, English; exit 1 on any failure
//   node tools/test-fit.mjs --lang pt            the same in Portuguese (?lang=pt); npm test runs both
//   node tools/test-fit.mjs --screens 17,31      a few screens
//   node tools/test-fit.mjs --shots 2,4,33 --out review/p5.1 --tag before    screenshots only
//   node tools/test-fit.mjs --shots 8 --at 1500 ...     screenshots with the timeline run only up to 1.5 s
//   node tools/test-fit.mjs --shots 28 --cc on ...      screenshots with captions on and a real cue showing (file name gets "-cc")
//   node tools/test-fit.mjs --shots 7,8 --layers 8:5tGQTtxA8FY ...   screenshots with that layer of screen 8 open (a slider card)
//   node tools/test-fit.mjs --json out.json      also write the full result
//   node tools/test-fit.mjs --narration          also check the speaker control (fix 3) on every screen
//   node tools/test-fit.mjs --nav                also check fix 1: no slide arrows, Prev/Next from every screen;
//                                                the language rules (URL, then the stored choice, then English);
//                                                and the language button on every screen at both sizes
//   node tools/test-fit.mjs --changes            also list what the fit pass changed on each screen
// Chrome: set CHROME_PATH, or a stock Google Chrome / Chromium install is found on its own.
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : def; };
const list = (v) => (typeof v === 'string' ? v.split(',').map(Number).filter(Boolean) : null);
const SCREENS = list(opt('screens')) || Array.from({ length: 22 }, (_, i) => i + 1);
const SHOTS = list(opt('shots'));
const OUT = opt('out', 'review');
const TAG = opt('tag', 'shot');
const STRICT = !!opt('strict', false);
const VERBOSE = !!opt('verbose', false);
const JSON_OUT = opt('json', null);
const NARRATION = !!opt('narration', false);
const CHANGES = !!opt('changes', false);   // also print what the fit pass changed (font sizes, grown boxes, moved pictures)
const NAV = !!opt('nav', false);           // fix 1: no turquoise slide arrows anywhere; Prev/Next work from every screen
const AT = opt('at', null) === null ? null : Number(opt('at'));   // --shots: run the timeline only up to this time (ms)
const CC = opt('cc', null);                // --shots: 'on' (captions on, a real cue showing) or 'off'
const LAYERS = Object.fromEntries(String(opt('layers', '') || '').split(',').filter(Boolean).map(x => x.split(':'))); // --shots: screen:layerId to open
const LAST = 22; // the last screen of this page
const LANG = String(opt('lang', 'en')).toLowerCase().startsWith('pt') ? 'pt' : 'en';
const OTHER = LANG === 'pt' ? 'en' : 'pt';
const CONTENT = { en: JSON.parse(readFileSync(join(root, 'content/aife.en.json'), 'utf8')), pt: JSON.parse(readFileSync(join(root, 'content/aife.pt-PT.json'), 'utf8')) };
const CAPTIONS_DIR = { en: 'assets/captions/en', pt: 'assets/captions/pt-PT' };
const HTML_LANG = { en: 'en', pt: 'pt-PT' };
const T = (lang, key) => (CONTENT[lang].ui && Object.prototype.hasOwnProperty.call(CONTENT[lang].ui, key) ? CONTENT[lang].ui[key] : key);
const url = (base, n, lang = LANG) => `${base}/index.html?lang=${lang}&screen=${n}`;
const VIEWPORTS = [{ name: 'desktop', width: 980, height: 620 }, { name: 'phone', width: 375, height: 667 }];

/* ---------- a tiny static server for the folder (no python needed, works in CI) ---------- */
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', mp4: 'video/mp4', mp3: 'audio/mpeg', woff: 'font/woff', woff2: 'font/woff2', vtt: 'text/vtt', ico: 'image/x-icon' };
function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p));
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    // byte ranges, as GitHub Pages serves them: a browser reads a video whose index sits at the end of the file that way
    const size = statSync(file).size;
    const head = { 'Content-Type': MIME[extname(file).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
      if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); res.end(); return; }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') res.end(); else createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...head, 'Content-Length': size });
    if (req.method === 'HEAD') res.end(); else createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` })));
}

/* ---------- Chrome ---------- */
function chromePath() {
  const env = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  const cands = [env, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/opt/google/chrome/chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean);
  const found = cands.find(p => existsSync(p));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to the browser executable.');
  return found;
}

// the caption tracks of a screen, and their cue texts in the language under test
const LAYOUT = JSON.parse(readFileSync(join(root, 'src/screens/layout.json'), 'utf8'));
function captionTracks(n) {
  const lay = LAYOUT.screens[n];
  const files = [];
  const walk = (objs) => { for (const o of objs || []) { if (o.video && o.video.captions) files.push(o.video.captions); walk(o.children); } };
  if (lay) { walk(lay.objects); for (const L of Object.values(lay.layers || {})) walk(L.objects); for (const a of Object.values(lay.audio || {})) if (a.captions) files.push(a.captions); }
  return files;
}
// The Portuguese voices that exist as files (tools/voice.mjs lists them in assets/media/pt-PT/index.json).
// own: the track plays Portuguese media (its audio, or for an avatar its lip-synced video); else English media.
const VOICE_INDEX = (() => { try { return JSON.parse(readFileSync(join(root, 'assets/media/pt-PT/index.json'), 'utf8')).tracks || {}; } catch { return {}; } })();
function voiceOf(lang, id) {
  const t = lang === 'pt' ? VOICE_INDEX[id] : null;
  if (!t) return null;
  const src = t.kind === 'narration' ? t.src : t.lipsync;
  return { ...t, src, own: !!src && existsSync(join(root, src)) };
}
// captions start on only where a Portuguese screen still plays an English voice
const ccStartsOn = (lang, n) => lang === 'pt' && captionTracks(n).some(id => !(voiceOf(lang, id) || {}).own);
function cuesOf(n) {
  const files = captionTracks(n);
  const cues = [];
  for (const f of files) for (const block of readFileSync(join(root, `${CAPTIONS_DIR[LANG]}/${f}.vtt`), 'utf8').replace(/\r\n/g, '\n').split(/\n\n+/)) {
    const lines = block.split('\n').filter(Boolean); const i = lines.findIndex(l => l.includes('-->'));
    if (i >= 0) cues.push(lines.slice(i + 1).join(' '));
  }
  return cues;
}
// --shots --cc on: a real cue of the screen's own captions (its first cue of 30+ characters)
const sampleCue = (n) => cuesOf(n).find(c => c.length >= 30) || 'Sample caption';
// the fit test: the longest real cue of the screen must fit the caption strip
const longestCue = (n) => cuesOf(n).sort((a, b) => b.length - a.length)[0] || '';

/* ---------- in-page audit (runs inside the browser; keep it self-contained) ---------- */
const AUDIT = `(function (STRICT) {
  const STAGE_W = 960, STAGE_H = 540, TOL = 1.5;
  const screen = document.querySelector('.stage .screen');
  if (!screen) return { error: 'no screen' };
  const fails = [];
  const vis = (el) => el.isConnected && el.getClientRects().length > 0;
  const pos = (el) => { let x = 0, y = 0, e = el; while (e && e !== screen) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y }; };
  const rectOf = (el) => { const p = pos(el); return { x: p.x, y: p.y, w: el.offsetWidth, h: el.offsetHeight }; };
  const inter = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > TOL && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > TOL;
  const fmt = (r) => '[' + [r.x, r.y, r.w, r.h].map(v => Math.round(v)).join(',') + ']';
  const rotated = (el) => { for (let e = el; e && e !== screen; e = e.parentElement) { const t = getComputedStyle(e).transform; if (t && t !== 'none') { const m = /matrix\\(([^)]+)\\)/.exec(t); if (m) { const [a, b] = m[1].split(',').map(Number); if (Math.abs(b) > 0.001 || Math.abs(a - 1) > 0.2) return true; } } } return false; };
  const scopeOf = (el) => el.closest('.layer') || screen;
  const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
  const media = [];
  for (const el of screen.querySelectorAll('.obj')) {
    if (!vis(el) || el.dataset.transient || el.closest('.footer, .small-logo')) continue;
    const direct = Array.from(el.children).find(c => /^(IMG|VIDEO|IFRAME)$/.test(c.tagName));
    const kind = direct ? direct.tagName.toLowerCase() : (el.querySelector(':scope > svg image') ? 'svg-image' : null);
    if (!kind) continue;
    media.push({ el, kind, id: el.dataset.id || el.className, rect: rectOf(el), scope: scopeOf(el) });
  }
  // P5.1 fix 6: player chrome that may sit over the slide, in slide units: the speaker control and, with
  // captions on, the caption strip. Neither may cover a text or a painted slide object.
  const sr = document.querySelector('.stage').getBoundingClientRect(); const k = STAGE_W / sr.width;
  const stageRect = (el) => { const b = el.getBoundingClientRect(); return { x: (b.left - sr.left) * k, y: (b.top - sr.top) * k, w: b.width * k, h: b.height * k }; };
  const chrome = [];
  const spk = document.querySelector('.narration-btn'); if (spk && vis(spk) && getComputedStyle(spk).display !== 'none') chrome.push({ kind: 'speaker', rect: stageRect(spk) });
  const cap = document.querySelector('.caption-strip'); if (cap && !cap.hidden && vis(cap)) chrome.push({ kind: 'captions', rect: stageRect(cap) });
  // painted slide objects (top level of the base slide and of open layers): pictures, media, inputs,
  // filled or stroked vector art, box fills. Backgrounds and side panels (95% of the stage's width or height) are design.
  const objects = [];
  for (const el of screen.querySelectorAll(':scope > .obj, :scope > .layer > .obj')) {
    if (!vis(el) || el.closest('.footer, .small-logo') || el.dataset.transient || el.dataset.mask) continue; // a mask is background
    const r = rectOf(el); if (r.w >= 0.95 * STAGE_W || r.h >= 0.95 * STAGE_H) continue;
    let u = null;
    for (const o of [el, ...el.querySelectorAll('.obj')]) {
      if (!vis(o)) continue;
      const kids = Array.from(o.children);
      const paints = kids.some(c => /^(IMG|VIDEO|IFRAME|INPUT)$/.test(c.tagName) || (c.tagName === 'svg' && c.querySelector('image, [fill]:not([fill="none"]), [stroke]:not([stroke="none"])'))) || (o.style.background && o.style.background !== 'transparent') || o.style.border;
      if (paints) { const q = rectOf(o); u = u ? union(u, q) : q; }
    }
    if (u) objects.push({ id: el.dataset.id || el.className, rect: u });
  }
  for (const c of chrome) for (const ob of objects) if (inter(ob.rect, c.rect)) fails.push({ id: ob.id, kind: c.kind + '-over-object', text: '', detail: c.kind + ' ' + fmt(c.rect) + ' covers ' + ob.id + ' ' + fmt(ob.rect) });
  const footer = screen.querySelector('.footer');
  const footerRect = footer && vis(footer) ? rectOf(footer) : null;
  const boxes = Array.from(screen.querySelectorAll('.txtbox, .txt')).filter(el => vis(el) && !el.closest('.footer'));
  let checked = 0;
  for (const box of boxes) {
    const text = box.textContent.replace(/\\u200b/g, '').trim();
    if (!text) continue;
    const br = box.getBoundingClientRect();
    if (!br.width) continue;
    checked++;
    const bp = pos(box);
    let R; const lines = [];
    if (rotated(box)) { R = { x: bp.x, y: bp.y, w: box.offsetWidth, h: box.offsetHeight }; lines.push(R); }
    else {
      const k = box.offsetWidth / br.width;
      const paras = box.classList.contains('txtbox') ? Array.from(box.querySelectorAll(':scope > p')) : [box];
      let u = null;
      for (const p of paras) {
        const range = document.createRange(); range.selectNodeContents(p);
        for (const r of range.getClientRects()) {
          if (r.width < 0.5 || r.height < 0.5) continue;
          const l = { x: bp.x + (r.left - br.left) * k, y: bp.y + (r.top - br.top) * k, r: bp.x + (r.right - br.left) * k, b: bp.y + (r.bottom - br.top) * k };
          lines.push({ x: l.x, y: l.y, w: l.r - l.x, h: l.b - l.y });
          u = u ? { x: Math.min(u.x, l.x), y: Math.min(u.y, l.y), r: Math.max(u.r, l.r), b: Math.max(u.b, l.b) } : l;
        }
      }
      if (!u) continue;
      R = { x: u.x, y: u.y, w: u.r - u.x, h: u.b - u.y };
    }
    const id = (box.closest('.obj[data-id]') || {}).dataset ? box.closest('.obj[data-id]').dataset.id : box.className;
    const fail = (kind, detail) => fails.push({ id, kind, text: text.slice(0, 40), detail });
    // P5.1 fix 3/6: with no learner name, nothing may read ", ?" or carry a doubled space or a leftover placeholder
    if (/,\s*[?!.]/.test(text)) fail('name-punctuation', 'reads "' + text.slice(0, 60) + '"');
    if (/\S {2,}\S/.test(text)) fail('doubled-space', 'reads "' + text.slice(0, 60) + '"');
    if (text.includes('{name}')) fail('name-placeholder', 'the {name} placeholder is still in the text');
    if (box.scrollWidth > box.clientWidth + 1) fail('clipped-width', 'scrollWidth ' + box.scrollWidth + ' > clientWidth ' + box.clientWidth);
    if (box.scrollHeight > box.clientHeight + 1) fail('clipped-height', 'scrollHeight ' + box.scrollHeight + ' > clientHeight ' + box.clientHeight);
    if (R.x < -0.5 || R.y < -0.5 || R.x + R.w > STAGE_W + 0.5 || R.y + R.h > STAGE_H + 0.5) fail('past-stage', 'text ' + fmt(R));
    if (footerRect && inter(R, footerRect)) fail('over-footer', 'text ' + fmt(R) + ' reaches the footer at y=' + Math.round(footerRect.y));
    for (const c of chrome) if (inter(R, c.rect)) fail('covered-by-' + c.kind, c.kind + ' ' + fmt(c.rect) + ' sits over text ' + fmt(R));
    // text laid on a filled shape (a speech bubble, a card, a button: its own shape or one painted beneath it)
    // must stay inside that shape: outside it the text lies on the slide's background, where a white text
    // cannot be read. The shape is the smallest one that holds the text box as designed (its declared height).
    if (!rotated(box)) {
      const reg = screen.__fit && screen.__fit.boxes.get(box);
      const dh = reg && /(?:^|;)\\s*height:\\s*([\\d.]+)px/.exec(reg.css); const D = { x: bp.x, y: bp.y, w: box.offsetWidth, h: dh ? parseFloat(dh[1]) : box.offsetHeight };
      let holder = null;
      for (const el of screen.querySelectorAll('.obj')) {
        if (!vis(el) || el.closest('.footer, .small-logo') || box.contains(el) || scopeOf(el) !== scopeOf(box)) continue;
        if (el !== box.parentElement && (el.contains(box) || !(box.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING))) continue;
        if (!Array.from(el.children).some(c => c.tagName === 'svg' && !c.querySelector('image') && c.querySelector('[fill]:not([fill="none"])'))) continue;
        const S = rectOf(el);
        if (S.w >= 0.95 * STAGE_W || S.h >= 0.95 * STAGE_H) continue;
        if (S.x > D.x + 3 || S.y > D.y + 3 || S.x + S.w < D.x + D.w - 3 || S.y + S.h < D.y + D.h - 3) continue;
        if (!holder || S.w * S.h < holder.w * holder.h) holder = Object.assign({ id: el.dataset.id || el.className }, S);
      }
      if (holder) { const over = Math.max(R.y + R.h - (holder.y + holder.h), holder.y - R.y); if (over > 2) fail('outside-its-shape', 'text ' + fmt(R) + ' runs ' + Math.round(over) + 'px out of the shape it sits on, ' + holder.id + ' ' + fmt(holder)); }
    }
    for (const m of media) {
      if (m.el.contains(box) || box.contains(m.el) || m.scope !== scopeOf(box)) continue;
      if (!lines.some(l => inter(l, m.rect))) continue; // line by line, as the engine's fit pass
      const onTop = !!(box.compareDocumentPosition(m.el) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (onTop) fail('covered-by-' + m.kind, m.id + ' ' + fmt(m.rect) + ' paints over text ' + fmt(R));
      else if (STRICT) fail('text-over-' + m.kind, 'text ' + fmt(R) + ' is drawn over ' + m.id + ' ' + fmt(m.rect));
    }
  }
  return { fails, checked, media: media.length, objects: objects.length };
})`;

// What the engine's fit pass changed on the current screen (from its own change registry).
const FIT_CHANGES = `(function () {
  const screen = document.querySelector('.stage .screen'); const reg = screen && screen.__fit; if (!reg) return [];
  const out = [];
  const idOf = (el) => { const o = el.closest('.obj[data-id]'); return o ? o.dataset.id : el.className; };
  const val = (css, prop) => { const m = new RegExp('(?:^|;)\\\\s*' + prop + ':\\\\s*([^;]+)').exec(css); return m ? m[1].trim() : ''; };
  for (const [box, o] of reg.boxes) {
    if (!box.isConnected) continue;
    const p = o.parts[0]; const now = parseFloat(p.el.style.fontSize) || p.size;
    const bits = [];
    if (Math.abs(now - p.size) > 0.01) bits.push('font ' + p.size + '→' + Math.round(now * 10) / 10 + 'px');
    if (box.style.width !== val(o.css, 'width')) bits.push('width ' + val(o.css, 'width') + '→' + box.style.width);
    if (box.style.height !== val(o.css, 'height')) bits.push('height ' + val(o.css, 'height') + '→' + box.style.height);
    if (bits.length) out.push({ id: idOf(box), what: bits.join(', '), text: box.textContent.replace(/\\u200b/g, '').trim().slice(0, 28) });
  }
  for (const [el, o] of reg.pos || []) if (el.isConnected && (el.style.left !== o.left || el.style.top !== o.top)) out.push({ id: idOf(el), what: 'object moved ' + o.left + ',' + o.top + ' → ' + el.style.left + ',' + el.style.top, text: '' });
  for (const [el, o] of reg.size || []) if (el.isConnected && (el.style.width !== o.width || el.style.height !== o.height)) out.push({ id: idOf(el), what: 'picture resized ' + o.width + '×' + o.height + ' → ' + el.style.width + '×' + el.style.height, text: '' });
  return out;
})`;

// Walks every layer, timeline stop and state of the current screen, auditing each. Uses the engine's
// test hook (window.__aifePlayer) when present; without it only the base state is audited.
const ENUMERATE = `(async function (STRICT, LANG, CUE, CC_ON) {
  const audit = ${AUDIT};
  const fitChanges = ${FIT_CHANGES};
  const P = window.__aifePlayer; const inst = P && P.current && P.current.inst;
  const results = [];
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async () => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); await frame(); if (P && P.fitNow) P.fitNow(); await frame(); };
  const check = async (state) => { await settle(); results.push(Object.assign({ state }, audit(STRICT), { changes: fitChanges() })); };
  await check('base');
  // captions start off (as the original), except on a Portuguese screen whose voice is still English;
  // no title reads ", ?" or holds a doubled space or a leftover {name}
  const ccDefault = CC_ON;
  if (P && P.cc !== ccDefault) results[0].fails.push({ id: 'captions', kind: 'captions-default', text: '', detail: 'captions are ' + (P.cc ? 'on' : 'off') + ' when the screen opens; in ' + LANG + ' they must start ' + (ccDefault ? 'on (its voice is English)' : 'off') + ' here' });
  if (P && P.lang !== LANG) results[0].fails.push({ id: 'lang', kind: 'wrong-language', text: '', detail: 'the page shows ' + P.lang + ', asked for ' + LANG });
  for (const t of [document.title, ...Array.from(document.querySelectorAll('.menu-item[aria-current="true"] .t')).map(e => e.textContent)]) {
    if (/,\s*[?!.]/.test(t) || /\S {2,}\S/.test(t) || t.includes('{name}')) results[0].fails.push({ id: 'title', kind: 'title-name', text: t.slice(0, 40), detail: 'title reads "' + t + '"' });
  }
  // P5.1 fix 1/6: captions on. The strip must show under the slide, above the player bar, and cover nothing
  if (P && inst && P.ccBtn && getComputedStyle(P.ccBtn).display !== 'none') {
    if (!P.cc) P.toggleCaptions();
    // the sample stays put while it is measured: a narration that is playing would replace it with its own cue (or none)
    const setCaption = P.ctx.caption.set;
    setCaption(CUE || 'Sample caption: with captions on, this strip sits under the slide and covers nothing on it.');
    P.ctx.caption.set = () => {};
    await settle();
    const r = audit(STRICT);
    const strip = document.querySelector('.caption-strip'); const sr = document.querySelector('.stage').getBoundingClientRect();
    const cr = strip ? strip.getBoundingClientRect() : null; const bar = document.querySelector('.bottom-bar').getBoundingClientRect();
    if (!strip || strip.hidden || !strip.textContent || !cr.height) r.fails.push({ id: 'captions', kind: 'captions-not-shown', text: '', detail: 'captions are on but the caption strip is hidden or empty' });
    else {
      if (cr.top < sr.bottom - 0.5) r.fails.push({ id: 'captions', kind: 'captions-over-stage', text: '', detail: 'strip top ' + Math.round(cr.top) + ' is above the slide bottom ' + Math.round(sr.bottom) });
      if (cr.bottom > bar.top + 0.5) r.fails.push({ id: 'captions', kind: 'captions-over-bar', text: '', detail: 'strip bottom ' + Math.round(cr.bottom) + ' reaches the player bar at ' + Math.round(bar.top) });
      if (strip.scrollHeight > strip.clientHeight + 1) r.fails.push({ id: 'captions', kind: 'captions-clipped', text: strip.textContent.slice(0, 40), detail: 'the longest cue of this screen does not fit the strip (' + strip.scrollHeight + ' > ' + strip.clientHeight + ')' });
    }
    results.push(Object.assign({ state: 'captions-on' }, r, { changes: fitChanges() }));
    P.ctx.caption.set = setCaption; setCaption(''); P.toggleCaptions();
    // every further state is audited the way the language starts; where captions start on, the off state is audited once too
    if (ccDefault) { await check('captions-off'); P.toggleCaptions(); }
    await settle();
  }
  if (!inst) {
    const start = document.querySelector('.start-btn');
    if (start) { start.click(); await new Promise(r => setTimeout(r, 150)); await check('after-start'); }
    return results;
  }
  const clearTimers = (L) => { for (const t of (L ? L.timers : inst.timers) || []) clearTimeout(t && t.id !== undefined ? t.id : t); if (L) L.timers = []; else inst.timers = []; };
  clearTimers(null);
  for (const e of inst.lay.timeline || []) { inst.run(e.actions, null); await check('timeline@' + e.t); }
  for (const [id, n] of inst.nodes) if (n.obj.hidden) { inst.show(id); await check('show:' + id); inst.hide(id); }
  for (const [lid, L] of inst.layers) {
    inst.showLayer(lid); clearTimers(L); await check('layer:' + lid);
    for (const e of L.def.timeline || []) { inst.run(e.actions, null); await check('layer:' + lid + '@' + e.t); }
    inst.hideLayer(lid);
  }
  for (const [id, n] of inst.nodes) {
    const names = new Set([].concat(Object.keys(n.obj.textStates || {}), Object.keys(n.obj.states || {}).filter(s => !/hover|down|visited|default/i.test(s))));
    for (const s of names) { inst.setState(id, s); await check('state:' + id + '=' + s); inst.setState(id, '_default'); }
  }
  return results;
})`;

// Fix 3: the speaker control. Returns what the screen has and does.
const NARRATION_CHECK = `(async function () {
  const P = window.__aifePlayer; const inst = P && P.current && P.current.inst;
  const btn = document.querySelector('.narration-btn');
  const shown = !!btn && btn.getClientRects().length > 0 && getComputedStyle(btn).display !== 'none';
  const out = { shown, expected: !!(inst && inst.lay && inst.lay.narration && inst.lay.narration.length), ids: inst && inst.lay ? (inst.lay.narration || []) : [] };
  if (!shown || !inst) return out;
  const media = out.ids.map(id => inst.media.get(id)).filter(Boolean);
  const first = media[0];
  if (!first) { out.error = 'narration ids have no media'; return out; }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  // start it the way the learner would: the screen's own trigger, or the button
  if (!media.some(m => !m.paused)) { btn.click(); await wait(400); }
  out.playingAfterPlay = media.some(m => !m.paused && !m.ended);
  out.stateAfterPlay = btn.dataset.state; out.labelAfterPlay = btn.getAttribute('aria-label');
  await wait(300);
  const t1 = first.currentTime;
  btn.click(); await wait(200);
  out.pausedAfterClick = media.every(m => m.paused);
  out.stateAfterPause = btn.dataset.state; out.labelAfterPause = btn.getAttribute('aria-label');
  const t2 = first.currentTime;
  await wait(300);
  out.stayedPaused = Math.abs(first.currentTime - t2) < 0.05;
  btn.click(); await wait(400);
  out.resumedFromSamePoint = !first.paused && first.currentTime >= t2 - 0.05 && first.currentTime < t2 + 1.5;
  out.stateAfterResume = btn.dataset.state;
  return out;
})`;
// The voices of the screen on the page: what each track plays and the timeline the screen runs.
const VOICE_STATE = `(function () {
  const P = window.__aifePlayer; const inst = P && P.current && P.current.inst;
  if (!inst || !inst.tracks) return null;
  const out = { tracks: {}, timeline: (inst.timeline || []).map(e => e.t), base: (inst.lay.timeline || []).map(e => e.t) };
  for (const [id, t] of inst.tracks) {
    const m = inst.media.get(id); const n = inst.nodes.get(id);
    const played = (inst.lay.timeline || []).findIndex(e => e.actions.some(a => a.play === id));
    out.tracks[id] = { own: !!t.own, src: m ? decodeURIComponent(new URL(m.getAttribute('src'), location.href).pathname) : null,
      startIndex: played, autoplay: !!(n && n.obj.kind === 'video' && n.obj.video && n.obj.video.autoplay && !n.obj.hidden) };
  }
  return out;
})()`;
// → problems (strings). In English, and for a track without Portuguese media, everything is the original's.
function voiceProblems(n, vs) {
  const out = [];
  if (!vs) return out;
  const enMedia = CONTENT.en.screens[n - 1].media || {};
  const segs = [];
  for (const [id, t] of Object.entries(vs.tracks)) {
    const v = voiceOf(LANG, id);
    const want = v && v.own ? v.src : (enMedia[id] || {}).src;
    if (!t.src || !want || !t.src.endsWith('/' + want)) out.push(`${id} plays ${t.src}, expected ${want}${v && v.own ? ' (its Portuguese media exists)' : ' (the English media: no Portuguese media for it yet)'}`);
    if (t.own !== !!(v && v.own)) out.push(`${id}: the page says ${t.own ? 'Portuguese' : 'English'} media, the files say ${v && v.own ? 'Portuguese' : 'English'}`);
    if (v && v.own && (t.startIndex >= 0 || t.autoplay)) segs.push({ id, v, baseStart: t.startIndex >= 0 ? vs.base[t.startIndex] : 0, start: t.startIndex >= 0 ? vs.timeline[t.startIndex] : 0 });
  }
  if (vs.timeline.length !== vs.base.length) { out.push(`the timeline has ${vs.timeline.length} events, the original ${vs.base.length}`); return out; }
  if (!segs.length) { if (vs.timeline.some((t, i) => t !== vs.base[i])) out.push(`the timeline was re-timed (${vs.timeline.join(',')}) although no track plays Portuguese media (original: ${vs.base.join(',')})`); return out; }
  segs.sort((a, b) => a.baseStart - b.baseStart);
  for (let i = 1; i < vs.timeline.length; i++) if (vs.timeline[i] < vs.timeline[i - 1]) out.push(`timeline out of order after re-timing: ${vs.timeline.join(',')}`);
  vs.base.forEach((bt, i) => {
    const seg = [...segs].reverse().find(s => bt >= s.baseStart);
    if (!seg) { if (vs.timeline[i] !== bt) out.push(`event at ${bt} ms comes before any Portuguese voice and moved to ${vs.timeline[i]}`); return; }
    // an event keeps its place among the cues of the voice it follows: said during cue k in English, shown during cue k in Portuguese
    const c = seg.v.cues, en = bt - seg.baseStart, pt = vs.timeline[i] - seg.start, last = c[c.length - 1];
    if (en >= last.enEnd) { if (Math.abs((pt - last.ptEnd) - (en - last.enEnd)) > 2) out.push(`event at ${bt} ms (${en - last.enEnd} ms after the English voice stops) is ${pt - last.ptEnd} ms after the Portuguese voice stops`); return; }
    let k = -1; while (k + 1 < c.length && en >= c[k + 1].enStart) k++;
    const lo = k < 0 ? 0 : c[k].ptStart, hi = k + 1 < c.length ? c[k + 1].ptStart : last.ptEnd;
    if (pt < lo - 2 || pt > hi + 2) out.push(`event at ${bt} ms falls in English cue ${k + 1} of ${seg.id} but lands at ${pt} ms of the Portuguese voice, outside that cue (${lo} to ${hi} ms)`);
  });
  return out;
}
// the keyboard part needs real key presses (a synthetic keydown does not activate a button)
const FIRST_NARRATION = `(function () { const inst = window.__aifePlayer.current.inst; const m = inst.media.get(inst.lay.narration[0]); return { paused: m.paused, ended: m.ended }; })()`;
async function keyboardCheck(page, nr) {
  await page.focus('.narration-btn');
  // a slow machine may need a moment to pause or start the media: look for up to 2 s
  const until = async (ok) => { let st; for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 100)); st = await page.evaluate(FIRST_NARRATION); if (ok(st)) return true; } return false; };
  await page.keyboard.press('Space');
  nr.spacePauses = await until(st => st.paused);
  await page.keyboard.press('Enter');
  nr.enterResumes = await until(st => !st.paused || st.ended);
}

/* ---------- language: the rules for which one shows, and the button on every screen ---------- */
const runsOf = (lang, n) => {
  const sc = CONTENT[lang].screens[n - 1]; const out = [];
  for (const v of Object.values(sc.text || {})) if (Array.isArray(v)) for (const p of v) for (const r of p.runs || []) for (const part of String(r.t || '').split(/\r\n|\r|\n/)) { const t = part.replace(/\t/g, ' ').trim(); if (t && !t.includes('{name}')) out.push(t); }
  if (sc.type === 'cover-video') out.push(sc.title, sc.start.label);
  return out;
};
const SWITCH = `(async function (other) {
  const P = window.__aifePlayer; const b = document.querySelector('.lang-btn');
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const out = { found: !!b };
  if (!b) return out;
  const r = b.getBoundingClientRect();
  out.visible = r.width > 10 && r.height > 10 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden';
  out.leftOfMenu = r.right <= P.menuBtn.getBoundingClientRect().left + 0.5;
  // no two controls of the bottom bar may overlap or leave the player (longer Portuguese labels, 375 px)
  const btns = Array.from(document.querySelectorAll('.bottom-bar .cs-button')).filter(x => x.getClientRects().length && getComputedStyle(x).display !== 'none');
  out.overlaps = [];
  for (let i = 0; i < btns.length; i++) {
    const a = btns[i].getBoundingClientRect();
    if (a.left < -0.5 || a.right > innerWidth + 0.5) out.overlaps.push((btns[i].getAttribute('aria-label') || '?') + ' leaves the player');
    for (let j = i + 1; j < btns.length; j++) { const q = btns[j].getBoundingClientRect(); if (Math.min(a.right, q.right) - Math.max(a.left, q.left) > 0.5 && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 0.5) out.overlaps.push((btns[i].getAttribute('aria-label') || '?') + ' / ' + (btns[j].getAttribute('aria-label') || '?')); }
  }
  out.before = { lang: P.lang, label: b.textContent.trim(), aria: b.getAttribute('aria-label'), index: P.index + 1 };
  b.click();
  for (let i = 0; i < 100 && P.lang !== other; i++) await wait(30);
  await wait(60); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); if (P.fitNow) P.fitNow();
  const snap = () => ({
    lang: P.lang, htmlLang: document.documentElement.lang, index: P.index + 1, label: b.textContent.trim(), aria: b.getAttribute('aria-label'),
    title: document.title, menuTitle: (document.querySelector('.menu-item[aria-current="true"] .t') || {}).textContent, menuCount: document.querySelectorAll('.menu-item').length,
    cc: P.cc, ccPressed: P.ccBtn.getAttribute('aria-pressed'), ccLabel: P.ccBtn.getAttribute('aria-label'),
    next: P.nextBtn.textContent.trim(), prev: P.prevBtn.textContent.trim(), menu: P.menuBtn.textContent.trim(), nextAria: P.nextBtn.getAttribute('aria-label'),
    narr: document.querySelector('.narration-btn').getAttribute('aria-label'), search: location.search,
    stored: (function () { try { return localStorage.getItem('aife-ss-lang'); } catch (e) { return 'blocked'; } })(),
    placeholder: (document.querySelector('.stage .screen input') || {}).placeholder, start: (document.querySelector('.start-btn') || {}).textContent,
    footer: Array.from(document.querySelectorAll('.stage .screen .footer')).map(f => f.textContent.trim()).join(' / '),
    text: document.querySelector('.stage .screen').textContent, screens: document.querySelectorAll('.stage .screen').length,
  });
  out.after = snap();
  b.click();
  for (let i = 0; i < 100 && P.lang !== out.before.lang; i++) await wait(30);
  await wait(60);
  out.back = snap();
  return out;
})`;
async function languageChecks(page, base) {
  let failures = 0;
  const bad = (msg) => { failures++; console.log('    ✗ ' + msg); };
  const state = () => page.evaluate(() => ({ lang: window.__aifePlayer.lang, html: document.documentElement.lang, stored: (function () { try { return localStorage.getItem('aife-ss-lang'); } catch (e) { return 'blocked'; } })(), index: window.__aifePlayer.index + 1 }));
  const open = async (query) => { await page.goto(`${base}/index.html${query}`, { waitUntil: 'load' }); await ready(page); return state(); };
  await page.setViewport({ width: 980, height: 620, deviceScaleFactor: 1 });

  // which language shows: the URL wins, then the last choice made with the button, then English
  console.log('language rules');
  await open('?screen=3'); await page.evaluate(() => localStorage.clear());
  let s = await open('?screen=3');
  if (s.lang !== 'en' || s.html !== 'en') bad(`no ?lang and nothing stored: expected English, got ${s.lang} / ${s.html}`);
  s = await open('?lang=pt&screen=3');
  if (s.lang !== 'pt' || s.html !== 'pt-PT') bad(`?lang=pt: expected Portuguese, got ${s.lang} / ${s.html}`);
  if (s.stored !== null) bad(`?lang=pt alone must not store a choice, found "${s.stored}"`);
  s = await open('?lang=pt-PT&screen=3');
  if (s.lang !== 'pt') bad(`?lang=pt-PT: expected Portuguese, got ${s.lang}`);
  s = await open('?lang=xx&screen=3');
  if (s.lang !== 'en') bad(`an unknown ?lang must fall back to English, got ${s.lang}`);
  await open('?screen=3');
  await page.click('.lang-btn'); await page.waitForFunction(() => window.__aifePlayer.lang === 'pt', { timeout: 5000 });
  s = await state();
  if (s.stored !== 'pt') bad(`the button must store the choice (aife-ss-lang), found "${s.stored}"`);
  s = await open('?screen=3');
  if (s.lang !== 'pt') bad(`no ?lang, "pt" stored: expected Portuguese, got ${s.lang}`);
  s = await open('?lang=en&screen=3');
  if (s.lang !== 'en') bad(`?lang=en must win over the stored "pt", got ${s.lang}`);
  await page.evaluate(() => localStorage.clear());
  console.log(`    ${failures ? 'see above' : '✓ URL first, then the stored choice, then English; ?lang alone stores nothing'}`);

  // the button, on every screen, at both sizes: there, left of Menu, nothing overlapping in the bar; one click
  // changes everything to the other language on the same screen; a second click brings it all back
  const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    let okCount = 0;
    for (const n of SCREENS) {
      await page.goto(url(base, n), { waitUntil: 'load' }); await ready(page);
      await page.evaluate(() => localStorage.clear());
      const r = await page.evaluate(`${SWITCH}(${JSON.stringify(OTHER)})`);
      const errs = [];
      if (!r.found) errs.push('no language button');
      else {
        if (!r.visible) errs.push('the button is not fully visible');
        if (!r.leftOfMenu) errs.push('the button is not left of Menu');
        if (r.overlaps.length) errs.push('bar controls overlap: ' + r.overlaps.join('; '));
        if (r.before.label !== OTHER.toUpperCase()) errs.push(`the button reads "${r.before.label}", expected "${OTHER.toUpperCase()}" (the language you switch to)`);
        if (r.before.aria !== T(LANG, 'Change language')) errs.push(`aria-label "${r.before.aria}", expected "${T(LANG, 'Change language')}"`);
        const expect = (snap, lang, what) => {
          const sc = CONTENT[lang].screens[n - 1]; const other = lang === 'pt' ? 'en' : 'pt';
          if (snap.lang !== lang) { errs.push(`${what}: language is ${snap.lang}, expected ${lang}`); return; }
          if (snap.htmlLang !== HTML_LANG[lang]) errs.push(`${what}: <html lang="${snap.htmlLang}">, expected ${HTML_LANG[lang]}`);
          if (snap.index !== n) errs.push(`${what}: moved to screen ${snap.index}`);
          if (snap.screens !== 1) errs.push(`${what}: ${snap.screens} screens in the stage`);
          if (snap.label !== other.toUpperCase()) errs.push(`${what}: the button reads "${snap.label}"`);
          if (snap.aria !== T(lang, 'Change language')) errs.push(`${what}: aria-label "${snap.aria}"`);
          if (snap.title !== `${sc.title} · ${CONTENT[lang].course.shortTitle}`) errs.push(`${what}: tab title "${snap.title}"`);
          if (snap.menuTitle !== sc.title) errs.push(`${what}: menu title "${snap.menuTitle}", expected "${sc.title}"`);
          if (snap.menuCount !== 22) errs.push(`${what}: ${snap.menuCount} menu entries`);
          const ccOn = ccStartsOn(lang, n);
          if (snap.cc !== ccOn || snap.ccPressed !== String(ccOn)) errs.push(`${what}: captions ${snap.cc ? 'on' : 'off'}, must start ${ccOn ? 'on' : 'off'} on this screen`);
          if (snap.ccLabel !== T(lang, ccOn ? 'Hide captions' : 'Show captions')) errs.push(`${what}: CC label "${snap.ccLabel}"`);
          if (snap.next.toUpperCase() !== T(lang, 'Next').toUpperCase() || snap.prev.toUpperCase() !== T(lang, 'Prev').toUpperCase() || snap.menu.toUpperCase() !== T(lang, 'Menu').toUpperCase() || snap.nextAria !== T(lang, 'Next')) errs.push(`${what}: player labels "${snap.menu}" "${snap.prev}" "${snap.next}"`);
          if (snap.narr !== T(lang, 'Play narration') && snap.narr !== T(lang, 'Pause narration')) errs.push(`${what}: speaker label "${snap.narr}"`);
          if (!new RegExp(`[?&]lang=${lang}(&|$)`).test(snap.search) || !new RegExp(`[?&]screen=${n}(&|$)`).test(snap.search)) errs.push(`${what}: address "${snap.search}"`);
          if (snap.stored !== lang) errs.push(`${what}: stored choice "${snap.stored}"`);
          if (sc.nameField && snap.placeholder !== sc.nameField.placeholder) errs.push(`${what}: name placeholder "${snap.placeholder}"`);
          if (sc.start && snap.start !== sc.start.label) errs.push(`${what}: START reads "${snap.start}"`);
          if (n > 1 && snap.footer && !snap.footer.split(' / ').every(f => f === CONTENT[lang].footer.text)) errs.push(`${what}: footer "${snap.footer}"`);
          if (n === 1 && norm(snap.footer) !== norm(`${sc.footer.brand} ${sc.footer.note}`)) errs.push(`${what}: cover footer "${snap.footer}"`);
          const dom = norm(snap.text);
          const mine = runsOf(lang, n).map(norm), theirs = runsOf(other, n).map(norm);
          const absent = mine.filter(t => !dom.includes(t));
          if (absent.length) errs.push(`${what}: ${absent.length} of ${mine.length} texts not on the screen, e.g. "${absent[0].slice(0, 50)}"`);
          const stale = theirs.filter(t => t.length >= 8 && !mine.some(m => m.includes(t)) && dom.includes(t));
          if (stale.length) errs.push(`${what}: ${stale.length} text(s) still in the other language, e.g. "${stale[0].slice(0, 50)}"`);
        };
        expect(r.after, OTHER, `after the click (${OTHER})`);
        expect(r.back, LANG, `after the second click (${LANG})`);
      }
      if (errs.length) { failures += errs.length; console.log(`screen ${String(n).padStart(2)} ${vp.name.padEnd(7)} language button`); for (const e of errs) console.log('    ✗ ' + e); } else okCount++;
    }
    console.log(`language button ${vp.name.padEnd(7)} ${okCount} of ${SCREENS.length} screens ✓ (${LANG} → ${OTHER} → ${LANG}: same screen, slide text, titles, menu, labels, captions default, address)`);
  }
  return failures;
}

/* ---------- driver ---------- */
async function ready(page) {
  await page.waitForFunction(() => document.querySelector('.stage .screen') && document.fonts.status === 'loaded', { timeout: 20000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
}

async function main() {
  const { server, base } = await serve();
  const cache = join(root, 'node_modules', '.cache');
  mkdirSync(join(cache, 'chrome-profile'), { recursive: true }); mkdirSync(join(cache, 'tmp'), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: chromePath(), headless: true, userDataDir: join(cache, 'chrome-profile'),
    env: { ...process.env, TMPDIR: join(cache, 'tmp') },
    args: ['--no-sandbox', '--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage', '--hide-scrollbars', '--no-first-run', '--disable-extensions',
      `--disk-cache-dir=${join(cache, 'chrome-cache')}`, `--crash-dumps-dir=${join(cache, 'tmp')}`, '--disable-breakpad', '--disable-crash-reporter'],
  });
  const page = await browser.newPage();
  // keep the test local and quick: no YouTube, no video/audio bytes unless the narration check needs them
  await page.setRequestInterception(true);
  // (a HEAD request only asks whether a file exists: the page looks for the lip-synced videos that way.
  // Portuguese media is always let through: a Portuguese file that fails to load makes the page fall back to English.)
  const skipMedia = !NARRATION && !(LANG === 'pt' && Object.keys(VOICE_INDEX).length);
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(base) || (skipMedia && r.method() !== 'HEAD' && /\.(mp4|mp3)(\?|$)/.test(u))) r.abort(); else r.continue(); });
  page.on('pageerror', (e) => console.error('  page error:', e.message));

  const all = []; let failures = 0, states = 0;
  try {
    // the learner name lives in this Chrome profile's storage: start every run without one
    await page.goto(url(base, 1), { waitUntil: 'load' }); await ready(page);
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* storage blocked: the page runs without it */ } });
    if (SHOTS) {
      mkdirSync(OUT, { recursive: true });
      for (const vp of VIEWPORTS) for (const n of SHOTS) {
        await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 });
        await page.goto(url(base, n), { waitUntil: 'load' });
        await ready(page);
        await page.evaluate((at, layer) => { const P = window.__aifePlayer; const inst = P && P.current && P.current.inst; if (inst) { for (const t of inst.timers) clearTimeout(t && t.id !== undefined ? t.id : t); inst.timers = []; for (const e of inst.lay.timeline || []) if (at === null || e.t <= at) inst.run(e.actions, null); if (layer) inst.showLayer(layer); } document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); if (P && P.fitNow) P.fitNow(); }, AT, LAYERS[n] || null);
        if (CC) await page.evaluate((cc, cue) => { const P = window.__aifePlayer; if ((cc === 'on') !== P.cc) P.toggleCaptions(); if (cc === 'on') P.ctx.caption.set(cue); P.fitNow(); }, CC, sampleCue(n));
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const file = join(OUT, `${TAG}-screen-${String(n).padStart(2, '0')}${CC === 'on' ? '-cc' : ''}-${vp.name}.png`);
        await page.screenshot({ path: file });
        console.log('wrote', file);
      }
      return;
    }
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
      for (const n of SCREENS) {
        await page.goto(url(base, n), { waitUntil: 'load' });
        await ready(page);
        // what the voices of this screen are, read before the audit below stops its timeline
        const vs = NARRATION ? await page.evaluate(VOICE_STATE) : null;
        const results = await page.evaluate(`${ENUMERATE}(${STRICT}, ${JSON.stringify(LANG)}, ${JSON.stringify(longestCue(n))}, ${ccStartsOn(LANG, n)})`);
        const bad = results.flatMap(r => r.fails.map(f => ({ ...f, state: r.state })));
        states += results.length; failures += bad.length;
        const changes = []; { const seen = new Set(); for (const r of results) for (const c of r.changes || []) { const k = c.id + '|' + c.what; if (!seen.has(k)) { seen.add(k); changes.push({ ...c, state: r.state }); } } }
        all.push({ screen: n, viewport: vp.name, lang: LANG, states: results.length, checked: results.reduce((a, r) => a + r.checked, 0), fails: bad, changes });
        const line = `screen ${String(n).padStart(2)} ${vp.name.padEnd(7)} states ${String(results.length).padStart(3)}  text boxes checked ${String(results.reduce((a, r) => a + r.checked, 0)).padStart(4)}  failures ${bad.length}`;
        console.log(line);
        if (VERBOSE) for (const r of results) console.log(`    ${r.state}: ${r.checked} boxes, ${r.media} media`);
        for (const f of bad) console.log(`    ✗ [${f.state}] ${f.id} ${f.kind}: "${f.text}" — ${f.detail}`);
        if (CHANGES) for (const c of changes) console.log(`    · [${c.state}] ${c.id} ${c.what}${c.text ? ' "' + c.text + '"' : ''}`);
        if (NARRATION) {
          const nr = await page.evaluate(`${NARRATION_CHECK}()`);
          if (nr.shown && !nr.error) await keyboardCheck(page, nr);
          const ok = nr.shown === nr.expected && (!nr.shown || (nr.playingAfterPlay && nr.pausedAfterClick && nr.stayedPaused && nr.resumedFromSamePoint && nr.spacePauses && nr.enterResumes && nr.stateAfterPlay === 'playing' && nr.stateAfterPause === 'paused' && nr.labelAfterPlay === T(LANG, 'Pause narration') && nr.labelAfterPause === T(LANG, 'Play narration')));
          if (!ok) failures++;
          all[all.length - 1].narration = nr;
          const vp2 = voiceProblems(n, vs); failures += vp2.length;
          all[all.length - 1].voices = vs;
          const voiced = vs ? Object.entries(vs.tracks).map(([id, t]) => `${id} ${t.own ? 'Portuguese' : 'English'}`).join(', ') : '';
          console.log(`    narration: ${nr.shown ? 'speaker shown' : 'no speaker'}${nr.expected ? ' (narrated: ' + nr.ids.join(',') + ')' : ' (not narrated)'} ${ok ? '✓' : '✗ ' + JSON.stringify(nr)}${voiced && nr.expected ? `; voices: ${voiced}${vs.timeline.some((t, i) => t !== vs.base[i]) ? '; timeline ' + vs.base.join(',') + ' → ' + vs.timeline.join(',') : ''} ${vp2.length ? '' : '✓'}` : ''}`);
          for (const e of vp2) console.log('    ✗ voices: ' + e);
        }
      }
    }
    if (NAV) {
      await page.setViewport({ width: 980, height: 620, deviceScaleFactor: 1 });
      for (const n of SCREENS) {
        await page.goto(url(base, n), { waitUntil: 'load' });
        await ready(page);
        const r = await page.evaluate(async (n) => {
          const P = window.__aifePlayer;
          const ROLE = { Next: 'next', Previous: 'prev', Submit: 'submit' };
          const btn = (label) => document.querySelector(`.nav-controls button[data-role="${ROLE[label]}"]`);
          const shown = (b) => !!b && b.getClientRects().length > 0 && getComputedStyle(b).display !== 'none';
          const tick = () => new Promise(res => setTimeout(res, 60));
          const out = { arrows: document.querySelectorAll('.stage .screen svg path[fill="#5AB3AA"]').length, nextShown: shown(btn('Next')), prevShown: shown(btn('Previous')), submitShown: shown(btn('Submit')) };
          out.total = P.total; out.nextDisabled = !!btn('Next') && btn('Next').getAttribute('aria-disabled') === 'true';
          if (out.nextShown) { btn('Next').click(); await tick(); out.afterNext = P.index + 1; if (n === P.total && out.afterNext === n) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await tick(); out.afterNext = P.index + 1; } }
          if (out.prevShown && n > 1) { P.go(n - 1); await tick(); btn('Previous').click(); await tick(); out.afterPrev = P.index + 1; }
          if (out.total !== 22) out.afterNext = -1; // the page has exactly 22 screens
          return out;
        }, n);
        if (!r.nextShown && n === 1) { await page.keyboard.press('ArrowRight'); await new Promise(res => setTimeout(res, 80)); r.afterNext = await page.evaluate(() => window.__aifePlayer.index + 1); r.keyboard = true; }
        // the last screen: NEXT is shown but disabled and goes nowhere (as on a Storyline last slide)
        const last = n === LAST;
        const nextOk = last ? (r.nextDisabled && r.afterNext === n) : r.afterNext === n + 1;
        const prevOk = n === 1 || r.afterPrev === n - 1;
        const ok = r.arrows === 0 && nextOk && prevOk;
        if (!ok) failures++;
        console.log(`screen ${String(n).padStart(2)} nav      ${r.arrows ? '✗ ' + r.arrows + ' slide arrow(s) still drawn' : 'no slide arrows'}; Next ${nextOk ? '✓' : '✗'}${last ? ' (last screen: disabled, stays here)' : ''}${r.keyboard ? ' (START screen: keyboard →, no bar buttons, as the original)' : ''} Prev ${prevOk ? '✓' : '✗'}`);
      }
    }
    if (NAV) failures += await languageChecks(page, base);
    {
      const ids = [...new Set(SCREENS.flatMap(n => (LAYOUT.screens[n] && LAYOUT.screens[n].narration) || []))];
      const own = ids.filter(id => (voiceOf('pt', id) || {}).own);
      const waiting = ids.filter(id => VOICE_INDEX[id] && VOICE_INDEX[id].kind === 'avatar' && !(voiceOf('pt', id) || {}).own);
      console.log(`Portuguese voices on disk: ${own.length} of ${ids.length} tracks play Portuguese media${own.length ? ' (' + own.join(', ') + ')' : ''}; ${ids.length - own.length} play the English media with Portuguese captions on${waiting.length ? ' (avatars waiting for their lip-synced video: ' + waiting.join(', ') + ')' : ''}.`);
    }
    console.log(`\n${failures === 0 ? 'OK' : 'FAILED'} [${LANG}]: ${SCREENS.length} screens × ${VIEWPORTS.length} sizes, ${states} states audited, ${failures} failure${failures === 1 ? '' : 's'}.`);
    if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(all, null, 1));
    process.exitCode = failures ? 1 : 0;
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => { console.error(e); process.exit(2); });
