// bottleRange (K1): a reveal game for a screen with a lot of new text (Noy and Dor, 6 Dec 2026). The eight dimensions
// of slides 7 to 9 stand as eight glass bottles on a plank in a Wild West range; the learner drags the ball, aims along
// a dotted arc and lets go; a hit shatters the bottle and opens the dimension's card in the lesson's own look (one
// media piece, a different kind on every card, beside the slide's three rows: the question, the possible values, the
// required insight). After the eighth bottle the card offers the full table of the slides. No score, no penalty.
// Next opens when all eight are open. Prototype rounds: Self- Study/Digital Marketing/M2L2-k1-bottles.
// Content: instruction, hint, keyLine, range { bg, alt }, dimensions [{ id, n, name, icon, question, values, insight,
//   media { kind: bars | picture | searches | narration | map | animation | feed | calendar, label, ... } }],
//   rangeUi { open, back, seeAll, done, table, cols[3], hit, miss, throwAt, example, listen, pause, resume, again, replay }.
import { h, fmt, reducedMotion } from '../src/util.js?v=8f14112f';
import { icon } from '../src/icons.js?v=8f14112f';
import { layout } from '../src/templates/stage.js?v=8f14112f';

// every colour comes from lesson.css (--br-* tokens), read once at mount
const C = {};
const TOKENS = {"glass1":"--br-glass-1","paper1":"--br-paper-1","ink1":"--br-ink-1","gold":"--br-gold","glass2":"--br-glass-2","paper2":"--br-paper-2","ink2":"--br-ink-2","red":"--br-red","glass3":"--br-glass-3","paper3":"--br-paper-3","ink3":"--br-ink-3","glass4":"--br-glass-4","paper4":"--br-paper-4","ink4":"--br-ink-4","blue":"--br-blue","glass5":"--br-glass-5","tq":"--br-tq","glass6":"--br-glass-6","ink5":"--br-ink-5","glass7":"--br-glass-7","glass8":"--br-glass-8","aqua":"--br-aqua","white":"--br-white","muted":"--br-muted","ground":"--br-ground","slate2":"--br-slate-2","mist":"--br-mist","line1":"--br-line-1","line2":"--br-line-2","coral":"--br-coral","sand":"--br-sand","tagDoneA":"--br-tag-done-a","tagA":"--br-tag-a","tagDoneB":"--br-tag-done-b","tagB":"--br-tag-b","tagDoneInk":"--br-tag-done-ink","tagInk":"--br-tag-ink","teal":"--br-teal","ball1":"--br-ball-1","ball2":"--br-ball-2","ball3":"--br-ball-3","ball4":"--br-ball-4","shard":"--br-shard"};
function readTokens() { const cs = getComputedStyle(document.documentElement); for (const [k, v] of Object.entries(TOKENS)) C[k] = cs.getPropertyValue(v).trim(); }
const W = 1232, H = 552, RAIL = 333, BS = 1.0;
const REST = { x: 616, y: 490, r: 46 };
const X0 = 248, STEP = 106;
// glass and labels (Noy: real glass in browns and dark greens, different shapes, no cork, colourful western labels)
const STYLE = [
  { shape: 'whiskey', glass: 'glass1', label: 'banner', paper: 'paper1', ink: 'ink1', star: 'gold' },
  { shape: 'tall', glass: 'glass2', label: 'oval', paper: 'paper2', ink: 'ink2', star: 'red' },
  { shape: 'round', glass: 'glass3', label: 'shield', paper: 'paper3', ink: 'ink3', star: 'gold' },
  { shape: 'square', glass: 'glass4', label: 'banner', paper: 'paper4', ink: 'ink4', star: 'blue' },
  { shape: 'tall', glass: 'glass5', label: 'shield', paper: 'paper1', ink: 'ink1', star: 'tq' },
  { shape: 'whiskey', glass: 'glass6', label: 'oval', paper: 'paper2', ink: 'ink5', star: 'gold' },
  { shape: 'round', glass: 'glass7', label: 'banner', paper: 'paper3', ink: 'ink2', star: 'red' },
  { shape: 'square', glass: 'glass8', label: 'oval', paper: 'paper4', ink: 'ink3', star: 'gold' },
];
const SHAPE = { whiskey: { w: 19, h: 104, neck: 6, top: 64 }, tall: { w: 15, h: 116, neck: 5.5, top: 74 }, round: { w: 22, h: 96, neck: 6.5, top: 58 }, square: { w: 18, h: 100, neck: 6, top: 70 } };

const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, v + amt)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const svgEl = (markup) => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
const F = 'font-family="Assistant, Arial, sans-serif"';

/* ---------- the media of a card: a different kind on every card ---------- */
function media(m, ui) {
  const ex = (t) => `${t} (${ui.example})`;
  if (m.kind === 'bars') return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><text x="24" y="34" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text><line x1="40" y1="200" x2="500" y2="200" stroke="rgba(255,255,255,.25)"/>${m.bars.map(([l, v], n) => { const hh = Math.round(v * 1.4); return `<rect x="${70 + n * 110}" y="${200 - hh}" width="64" height="${hh}" rx="7" fill="${n === 0 ? C.gold : C.tq}"><animate attributeName="height" from="0" to="${hh}" dur=".8s" fill="freeze"/><animate attributeName="y" from="200" to="${200 - hh}" dur=".8s" fill="freeze"/></rect><text x="${102 + n * 110}" y="224" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${l}</text>`; }).join('')}</svg>`);
  if (m.kind === 'searches') return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><text x="24" y="34" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text>${m.rows.map(([l, v, w], n) => `<text x="24" y="${88 + n * 52}" fill="${C.white}" font-size="16" font-weight="700" ${F}>${l}</text><rect x="180" y="${72 + n * 52}" height="24" rx="6" width="${w}" fill="${C.tq}"><animate attributeName="width" from="0" to="${w}" dur=".8s" fill="freeze"/></rect><text x="${190 + w}" y="${90 + n * 52}" fill="${C.muted}" font-size="14" ${F}>${v}</text>`).join('')}</svg>`);
  if (m.kind === 'picture') return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><rect x="40" y="80" width="120" height="90" rx="9" fill="${C.gold}"/><rect x="52" y="94" width="96" height="10" rx="4" fill="${C.ground}" opacity=".5"/><text x="100" y="198" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${m.you}</text>${Array.from({ length: 18 }, (_, n) => `<rect x="${220 + (n % 6) * 46}" y="${40 + Math.floor(n / 6) * 42}" width="38" height="32" rx="5" fill="${C.tq}" opacity="0"><animate attributeName="opacity" from="0" to="${0.45 + (n % 3) * 0.2}" begin="${n * 0.04}s" dur=".3s" fill="freeze"/></rect>`).join('')}<text x="358" y="198" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${m.them}</text><text x="24" y="30" fill="${C.aqua}" font-size="15" font-weight="700" ${F}>(${ui.example})</text></svg>`);
  if (m.kind === 'map') return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><path d="M50 90 q40 -44 110 -22 q34 32 0 64 q-64 32 -110 -42z M220 70 q66 -34 126 0 q22 44 -32 64 q-76 10 -94 -64z M380 104 q52 -34 112 10 q-10 54 -74 54 q-52 -22 -38 -64z" fill="${C.slate2}"/>${[[110, 92, 0], [292, 80, 0.2], [312, 108, 0.4], [446, 124, 0.6]].map(([x, y, d], n) => `<circle cx="${x}" cy="${y}" r="${n === 2 ? 11 : 8}" fill="${C.gold}"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${C.gold}"><animate attributeName="r" from="10" to="28" begin="${d}s" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" begin="${d}s" dur="1.6s" repeatCount="indefinite"/></circle>`).join('')}<text x="24" y="218" fill="${C.aqua}" font-size="16" font-weight="700" ${F}>${ex(m.title)}</text></svg>`);
  if (m.kind === 'feed') return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><rect x="170" y="16" width="180" height="210" rx="18" fill="${C.mist}"/>${[0, 1, 2].map((n) => `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${n * 0.2}s" dur=".35s" fill="freeze"/><circle cx="196" cy="${52 + n * 62}" r="13" fill="${C.tq}"/><rect x="218" y="${42 + n * 62}" width="110" height="9" rx="4.5" fill="${C.line1}"/><rect x="218" y="${57 + n * 62}" width="76" height="9" rx="4.5" fill="${C.line2}"/></g>`).join('')}</svg>`);
  if (m.kind === 'calendar') {
    const cols = [C.tq, C.gold, C.aqua], you = [3, 10, 17, 24];
    return svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}"><text x="24" y="32" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text>${Array.from({ length: 28 }, (_, n) => { const x = 24 + (n % 7) * 34, y = 50 + Math.floor(n / 7) * 40; return `<rect x="${x}" y="${y}" width="28" height="32" rx="5" fill="${C.slate2}"/>${n % 3 !== 2 ? `<rect x="${x + 4}" y="${y + 4}" width="20" height="24" rx="4" fill="${cols[n % 3]}" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${n * 0.05}s" dur=".2s" fill="freeze"/></rect>` : ''}`; }).join('')}<text x="24" y="226" fill="${C.white}" font-size="15" font-weight="700" ${F}>${m.them}</text>${Array.from({ length: 28 }, (_, n) => { const x = 290 + (n % 7) * 30, y = 50 + Math.floor(n / 7) * 40; return `<rect x="${x}" y="${y}" width="24" height="32" rx="5" fill="${C.slate2}"/>${you.includes(n) ? `<rect x="${x + 4}" y="${y + 4}" width="16" height="24" rx="4" fill="${C.gold}"/>` : ''}`; }).join('')}<text x="290" y="226" fill="${C.white}" font-size="15" font-weight="700" ${F}>${m.you}</text></svg>`);
  }
  if (m.kind === 'animation') {
    const cols = [C.gold, C.tq, C.aqua, C.coral];
    const dots = Array.from({ length: 28 }, (_, n) => { const a = n * 2.39, r = 90 + (n % 5) * 14, x0 = 260 + Math.cos(a) * r * 1.9, y0 = 120 + Math.sin(a) * r * 0.9, x1 = 260 + Math.cos(n * Math.PI / 14) * 52, y1 = 120 + Math.sin(n * Math.PI / 14) * 52; return `<circle r="6" fill="${cols[n % 4]}" cx="${x0}" cy="${y0}"><animate attributeName="cx" values="${x0};${x0};${x1}" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/><animate attributeName="cy" values="${y0};${y0};${y1}" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/><animate attributeName="r" values="6;6;4.5" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/></circle>`; }).join('');
    const words = m.words.map((w, n) => `<text x="${[70, 450, 80, 440][n]}" y="${[44, 44, 214, 214][n]}" fill="${cols[n]}" font-size="17" font-weight="800" text-anchor="middle" ${F}>${w}<animate attributeName="opacity" values="1;1;.45" keyTimes="0;.5;1" dur="2.6s" begin="indefinite" fill="freeze"/></text>`).join('');
    const ring = (r, c, k) => `<circle cx="260" cy="120" r="${r}" fill="none" stroke="${c}" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;0;1" keyTimes="0;${k};1" dur="2.6s" begin="indefinite" fill="freeze"/></circle>`;
    const svg = svgEl(`<svg class="br-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}">${dots}${words}${ring(34, C.white, 0.7)}${ring(18, C.tq, 0.75)}<text x="260" y="204" fill="${C.white}" font-size="19" font-weight="800" text-anchor="middle" opacity="0" ${F}>${m.end}<animate attributeName="opacity" values="0;0;1" keyTimes="0;.8;1" dur="2.6s" begin="indefinite" fill="freeze"/></text></svg>`);
    const run = () => svg.querySelectorAll('animate').forEach((a) => a.beginElement());
    // (Noy, 6 Dec 2026: "Play again" covered a word) a small round replay arrow in the corner, its name for screen readers
    const again = h('button', { class: 'br-replay', type: 'button', 'aria-label': ui.replay, title: ui.replay }, icon('rotate-ccw', { size: 18 }));
    again.addEventListener('click', run);
    const wrap = h('div', { class: 'br-anim' }, svg, again);
    wrap.start = () => setTimeout(run, reducedMotion() ? 0 : 350);
    return wrap;
  }
  // narration: a real voice, short, with Pause / Resume / Listen again; stopped when the card closes
  const audio = h('audio', { src: m.src, preload: 'auto' });
  const label = h('span', {}, `${ui.listen}, ${m.length}`);
  const ic = h('span', { class: 'br-ic', 'aria-hidden': 'true' }, icon('play', { size: 16 }));
  const btn = h('button', { class: 'w-btn br-listen', type: 'button', 'aria-label': ui.listen }, ic, label);
  const wave = h('div', { class: 'br-wave', dataset: { on: 'false' }, 'aria-hidden': 'true' }, Array.from({ length: 26 }, (_, n) => { const i = h('i'); i.style.height = 14 + ((n * 37) % 45) + 'px'; i.style.animationDelay = (n % 7) * 0.1 + 's'; return i; }));
  const set = (name, text) => { ic.replaceChildren(icon(name, { size: 16 })); label.textContent = text; btn.setAttribute('aria-label', text); };
  btn.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
  audio.addEventListener('play', () => { wave.dataset.on = 'true'; set('pause', ui.pause); });
  audio.addEventListener('pause', () => { wave.dataset.on = 'false'; if (!audio.ended) set('play', ui.resume); });
  audio.addEventListener('ended', () => { wave.dataset.on = 'false'; audio.currentTime = 0; set('play', ui.again); });
  const wrap = h('div', { class: 'br-narr' }, audio, btn, wave, h('p', { class: 'br-narr-note' }, m.note));
  wrap.stop = () => audio.pause();
  return wrap;
}

export const bottleRange = {
  scene: () => 'focus',
  mount(ctx) {
    const { screen, zones } = ctx;
    const ui = screen.rangeUi;
    const dims = screen.dimensions;
    const reduce = reducedMotion();
    const opened = new Set(ctx.revisit ? dims.map((d) => d.id) : ctx.flags.get('v') || []);
    readTokens();
    const look = (s) => ({ ...s, ...SHAPE[s.shape], glass: C[s.glass], paper: C[s.paper], ink: C[s.ink], star: C[s.star] });
    const bottles = dims.map((d, k) => ({ ...d, k, x: X0 + k * STEP, y: RAIL, broken: opened.has(d.id), hover: false, st: look(STYLE[k % 8]) }));

    /* ---- the panel: canvas, the task and progress inside it, a button over every bottle, the card ---- */
    const cv = h('canvas', { class: 'br-canvas', width: W, height: H, 'aria-hidden': 'true' });
    const cx = cv.getContext('2d');
    const hint = h('span', { class: 'br-hint' }, screen.hint);
    const dots = dims.map(() => h('i'));
    const count = h('span', { class: 'br-count' });
    const score = h('div', { class: 'br-score', 'aria-live': 'polite' }, h('span', { class: 'br-dots', 'aria-hidden': 'true' }, dots), count);
    const tableBtn = h('button', { class: 'br-tablebtn', type: 'button', hidden: true }, icon('file-text', { size: 16 }), h('span', {}, ui.seeAll));
    const task = h('div', { class: 'br-task' }, zones.instruction, hint);
    const hud = h('div', { class: 'br-hud' }, task, h('div', { class: 'br-right' }, tableBtn, score));
    const keys = bottles.map((b) => {
      const k = h('button', { class: 'br-key', type: 'button', dataset: { dim: b.id } }, h('span', { class: 'w-sr-only' }, fmt(ui.throwAt, { name: b.name })));
      k.style.left = ((b.x - 30) / W) * 100 + '%'; k.style.top = ((b.y - 122) / H) * 100 + '%';
      k.addEventListener('focus', () => { b.hover = true; }); k.addEventListener('blur', () => { b.hover = false; });
      k.addEventListener('click', () => { if (!b.broken && ball.state === 'rest') throwAt(b.x, b.y - 60, b); else if (b.broken) openCard(b); });
      return k;
    });
    const card = h('div', { class: 'br-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'br-title', tabindex: '-1' });
    const scrim = h('div', { class: 'br-scrim', hidden: true }, card);
    // one block in the main zone: the layers of the game sit one level further in (canvas, task, keys, card)
    const game = h('div', { class: 'br-game', dataset: { interaction: '' } }, h('div', { class: 'br-inner' }, cv, hud, h('div', { class: 'br-keys' }, keys), scrim));
    layout(ctx, 'bottle-range', game);
    zones.setHintVisible?.(false);

    const bg = new Image(); bg.src = screen.range.bg;
    let ball = { x: REST.x, y: REST.y, r: REST.r, state: 'rest' }, aim = null, shards = [], raf = 0, alive = true, lastKey = null, current = null;

    function fit() { const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 3); if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); cx.imageSmoothingQuality = 'high'; }
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();

    const progress = () => {
      count.textContent = fmt(ui.count, { i: opened.size, n: dims.length });
      dots.forEach((d, i) => (d.dataset.on = String(i < opened.size)));
      keys.forEach((k, i) => (k.dataset.open = String(bottles[i].broken)));
      tableBtn.hidden = opened.size < dims.length;
      if (opened.size === dims.length) { ctx.complete(); ctx.unlockNext({ focus: false }); } else ctx.need(fmt(dims.length - opened.size === 1 ? ctx.ui.footer.needLeft1 : ctx.ui.footer.needLeft, { n: dims.length - opened.size }));
    };

    /* ---- drawing ---- */
    function drawBg() {
      if (!bg.complete || !bg.naturalWidth) { cx.fillStyle = C.sand; cx.fillRect(0, 0, W, H); return; }
      const s = H / bg.naturalHeight, w = bg.naturalWidth * s;
      cx.drawImage(bg, (W - w) / 2, 0, w, H);
      const v = cx.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,8,0,.35)');
      cx.fillStyle = v; cx.fillRect(0, 0, W, H);
    }
    function wrapText(text, max) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (cx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }
    function drawTag(b) {
      const x = b.x, y = b.y + 8, w = 100;
      cx.font = '800 14px Assistant, Arial, sans-serif';
      const lines = wrapText(b.name, w - 12), hh = 12 + lines.length * 16;
      cx.save(); cx.translate(x, y); cx.rotate(((b.k % 3) - 1) * 0.025);
      const tg = cx.createLinearGradient(0, 0, 0, hh); tg.addColorStop(0, b.broken ? C.tagDoneA : C.tagA); tg.addColorStop(1, b.broken ? C.tagDoneB : C.tagB);
      cx.shadowColor = 'rgba(40,20,5,.45)'; cx.shadowBlur = 8; cx.shadowOffsetY = 4; cx.fillStyle = tg;
      cx.beginPath(); cx.roundRect(-w / 2, 0, w, hh, 5); cx.fill(); cx.shadowColor = 'transparent';
      cx.strokeStyle = 'rgba(120,70,30,.45)'; cx.lineWidth = 1; cx.stroke();
      cx.fillStyle = 'rgba(90,50,20,.7)'; [-w / 2 + 7, w / 2 - 7].forEach((nx) => { cx.beginPath(); cx.arc(nx, 7, 2, 0, 7); cx.fill(); });
      cx.fillStyle = b.broken ? C.tagDoneInk : C.tagInk; cx.textAlign = 'center';
      lines.forEach((l, n) => cx.fillText(l, 0, 19 + n * 16));
      if (b.broken) { cx.fillStyle = C.teal; cx.beginPath(); cx.arc(w / 2 - 2, 2, 10, 0, 7); cx.fill(); cx.strokeStyle = C.white; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(w / 2 - 7, 2); cx.lineTo(w / 2 - 3, 6); cx.lineTo(w / 2 + 3, -2); cx.stroke(); }
      cx.restore();
    }
    function bottlePath(st) {
      const { w, h: hh, neck, top, shape } = st, p = new Path2D();
      if (shape === 'round') { p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 8); p.bezierCurveTo(-w - 6, -top + 6, -w - 4, 0, -w + 6, 0); p.lineTo(w - 6, 0); p.bezierCurveTo(w + 4, 0, w + 6, -top + 6, neck, -top - 8); p.lineTo(neck, -hh); p.closePath(); return p; }
      if (shape === 'square') { p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 10); p.lineTo(-w, -top + 2); p.lineTo(-w, -3); p.quadraticCurveTo(-w, 0, -w + 3, 0); p.lineTo(w - 3, 0); p.quadraticCurveTo(w, 0, w, -3); p.lineTo(w, -top + 2); p.lineTo(neck, -top - 10); p.lineTo(neck, -hh); p.closePath(); return p; }
      p.moveTo(-neck, -hh); p.lineTo(-neck, -top - 6); p.quadraticCurveTo(-w, -top + 4, -w, -top + 16); p.lineTo(-w, -3); p.quadraticCurveTo(-w, 0, -w + 3, 0); p.lineTo(w - 3, 0); p.quadraticCurveTo(w, 0, w, -3); p.lineTo(w, -top + 16); p.quadraticCurveTo(w, -top + 4, neck, -top - 6); p.lineTo(neck, -hh); p.closePath(); return p;
    }
    function star(x, y, r, col) { cx.fillStyle = col; cx.beginPath(); for (let n = 0; n < 10; n++) { const a = -Math.PI / 2 + n * Math.PI / 5, rr = n % 2 ? r * 0.45 : r; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.closePath(); cx.fill(); }
    function drawLabel(st) {
      const lw = st.w - 2, ly = -st.top + 22, lh = 30;
      const pg = cx.createLinearGradient(-lw, 0, lw, 0); pg.addColorStop(0, shade(st.paper, -40)); pg.addColorStop(0.35, st.paper); pg.addColorStop(1, shade(st.paper, -55));
      cx.fillStyle = pg; cx.strokeStyle = st.ink; cx.lineWidth = 1.6; cx.beginPath();
      if (st.label === 'oval') cx.ellipse(0, ly + lh / 2, lw, lh / 2 + 2, 0, 0, 7);
      else if (st.label === 'shield') { cx.moveTo(-lw, ly); cx.lineTo(lw, ly); cx.lineTo(lw, ly + lh * 0.6); cx.quadraticCurveTo(lw, ly + lh, 0, ly + lh + 5); cx.quadraticCurveTo(-lw, ly + lh, -lw, ly + lh * 0.6); cx.closePath(); }
      else { cx.moveTo(-lw - 3, ly); cx.lineTo(lw + 3, ly); cx.lineTo(lw, ly + lh / 2); cx.lineTo(lw + 3, ly + lh); cx.lineTo(-lw - 3, ly + lh); cx.lineTo(-lw, ly + lh / 2); cx.closePath(); }
      cx.fill(); cx.stroke();
      cx.fillStyle = st.ink; cx.fillRect(-lw + 3, ly + 4, (lw - 3) * 2, 2.2); cx.fillRect(-lw + 3, ly + lh - 6, (lw - 3) * 2, 2.2);
      star(0, ly + lh / 2, 6.5, st.star);
    }
    function drawBottle(b, now) {
      const st = b.st;
      cx.save(); cx.translate(b.x, b.y); cx.scale(BS, BS);
      // (Noy, 6 Dec 2026: the stump did not look like glass) a broken bottle leaves loose shards lying on the plank,
      // scattered, of different sizes, each with a glint; the same scatter every time for the same bottle
      if (b.broken) {
        b.bits = b.bits || (() => { let s = 97 + b.k * 131; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: 9 + (b.k % 3) }, () => { const r = 3.5 + rnd() * 8, n = 3 + Math.floor(rnd() * 3); return { x: (rnd() - 0.5) * 74, y: -1 - rnd() * 4, rot: rnd() * 6.3, flat: 0.45 + rnd() * 0.45, pts: Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28 + rnd() * 0.9; const rr = r * (0.55 + rnd() * 0.6); return [Math.cos(a) * rr, Math.sin(a) * rr]; }) }; }); })();
        for (const p of b.bits) {
          cx.save(); cx.translate(p.x, p.y); cx.scale(1, p.flat); cx.rotate(p.rot);
          cx.beginPath(); p.pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.closePath();
          cx.fillStyle = st.glass; cx.globalAlpha = 0.92; cx.fill();
          cx.globalAlpha = 1; cx.strokeStyle = 'rgba(20,8,0,.7)'; cx.lineWidth = 1; cx.stroke();
          cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(p.pts[0][0], p.pts[0][1]); cx.lineTo(p.pts[1][0], p.pts[1][1]); cx.stroke();
          cx.restore();
        }
        cx.restore(); return;
      }
      cx.translate(0, b.hover ? -5 : 0); cx.rotate(((reduce ? 0 : Math.sin(now / 900 + b.k) * 0.7) * Math.PI) / 180);
      cx.fillStyle = 'rgba(30,12,0,.45)'; cx.beginPath(); cx.ellipse(6, 1, 22, 4.5, 0, 0, 7); cx.fill();
      const body = bottlePath(st);
      if (b.hover) { cx.shadowColor = C.gold; cx.shadowBlur = 26; }
      const gg = cx.createLinearGradient(-20, 0, 20, 0);
      gg.addColorStop(0, shade(st.glass, -70)); gg.addColorStop(0.2, shade(st.glass, -10)); gg.addColorStop(0.38, shade(st.glass, 60)); gg.addColorStop(0.6, st.glass); gg.addColorStop(0.86, shade(st.glass, -45)); gg.addColorStop(1, shade(st.glass, -85));
      cx.fillStyle = gg; cx.fill(body); cx.shadowColor = 'transparent';
      cx.strokeStyle = 'rgba(20,8,0,.9)'; cx.lineWidth = 2; cx.stroke(body);
      cx.save(); cx.clip(body);
      const inner = cx.createLinearGradient(0, -110, 0, 0); inner.addColorStop(0, 'rgba(255,255,255,.12)'); inner.addColorStop(1, 'rgba(0,0,0,.28)'); cx.fillStyle = inner; cx.fillRect(-30, -120, 60, 122);
      cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.roundRect(-st.w + 4, -st.top + 22, 4.5, st.top - 30, 3); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fillRect(st.w - 8, -st.top + 30, 2.5, st.top - 44);
      cx.restore();
      cx.fillStyle = shade(st.glass, 40); cx.strokeStyle = 'rgba(15,8,0,.75)'; cx.lineWidth = 1.4;
      cx.beginPath(); cx.roundRect(-st.neck - 1.5, -st.h - 4, (st.neck + 1.5) * 2, 6, 2); cx.fill(); cx.stroke();
      drawLabel(st);
      if (b.hover) { cx.strokeStyle = C.gold; cx.lineWidth = 2.5; cx.setLineDash([5, 4]); cx.beginPath(); cx.ellipse(0, -st.h / 2, st.w + 12, st.h / 2 + 14, 0, 0, 7); cx.stroke(); cx.setLineDash([]); }
      cx.restore();
    }
    const trajectory = (tx, ty) => { const pts = [], peak = Math.min(REST.y, ty) - 110 - (REST.y - ty) * 0.25; for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push([REST.x + (tx - REST.x) * t, (1 - t) * (1 - t) * REST.y + 2 * (1 - t) * t * peak + t * t * ty]); } return pts; };
    function drawAim() {
      if (!aim) return;
      trajectory(aim.x, aim.y).forEach(([x, y], n) => { if (n % 2 || n < 3) return; const t = n / 40; cx.fillStyle = `rgba(255,255,255,${0.95 - t * 0.4})`; cx.beginPath(); cx.arc(x, y, 5.5 - t * 3.2, 0, 7); cx.fill(); });
      cx.strokeStyle = aim.target ? C.gold : 'rgba(255,255,255,.95)'; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(aim.x, aim.y, 15, 0, 7); cx.stroke();
      cx.beginPath(); cx.moveTo(aim.x - 24, aim.y); cx.lineTo(aim.x - 8, aim.y); cx.moveTo(aim.x + 8, aim.y); cx.lineTo(aim.x + 24, aim.y); cx.moveTo(aim.x, aim.y - 24); cx.lineTo(aim.x, aim.y - 8); cx.moveTo(aim.x, aim.y + 8); cx.lineTo(aim.x, aim.y + 24); cx.stroke();
    }
    function drawBall(now) {
      const { x, y, r } = ball, gy = ball.ground ?? y + r * 0.9;
      cx.fillStyle = 'rgba(50,20,0,.35)'; cx.beginPath(); cx.ellipse(x + r * 0.2, gy, r * 1.05, r * 0.26, 0, 0, 7); cx.fill();
      const rg = cx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
      rg.addColorStop(0, C.ball1); rg.addColorStop(0.35, C.ball2); rg.addColorStop(0.8, C.ball3); rg.addColorStop(1, C.ball4);
      cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = Math.max(1.5, r * 0.07);
      cx.beginPath(); cx.arc(x, y, r * 0.8, -2.4, -0.7); cx.stroke(); cx.beginPath(); cx.arc(x, y, r * 0.8, 0.74, 2.4); cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); cx.fill();
      if (ball.state === 'rest' && !aim && opened.size < dims.length) { const p = reduce ? 0.5 : (Math.sin(now / 350) + 1) / 2; cx.strokeStyle = `rgba(244,180,26,${0.35 + p * 0.5})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r + 8 + p * 6, 0, 7); cx.stroke(); }
    }
    function frame(now) {
      if (!alive) return;
      drawBg();
      bottles.forEach(drawTag); bottles.forEach((b) => drawBottle(b, now));
      shards = shards.filter((s) => s.life > 0);
      shards.forEach((s) => { s.vy += 0.5; s.x += s.vx; s.y += s.vy; s.rot += s.vr; s.life -= 1; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.rot); cx.globalAlpha = Math.min(1, s.life / 20); cx.fillStyle = s.c; cx.beginPath(); cx.moveTo(0, -s.s); cx.lineTo(s.s * 0.7, s.s * 0.6); cx.lineTo(-s.s * 0.6, s.s * 0.4); cx.closePath(); cx.fill(); cx.restore(); });
      cx.globalAlpha = 1;
      if (ball.flash) { const fg = cx.createRadialGradient(ball.fx, ball.fy, 0, ball.fx, ball.fy, 80); fg.addColorStop(0, `rgba(255,250,220,${ball.flash})`); fg.addColorStop(1, 'rgba(255,250,220,0)'); cx.fillStyle = fg; cx.beginPath(); cx.arc(ball.fx, ball.fy, 80, 0, 7); cx.fill(); ball.flash = Math.max(0, ball.flash - 0.05); }
      if (ball.state === 'rest') { ball.y = REST.y + (reduce ? 0 : Math.sin(now / 400) * 2.5); ball.ground = REST.y + REST.r * 0.9; }
      drawAim(); drawBall(now);
      raf = requestAnimationFrame(frame);
    }

    /* ---- input: drag the ball, aim, let go ---- */
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }; };
    const hitTest = (p) => bottles.find((b) => !b.broken && Math.abs(p.x - b.x) < 22 * BS && p.y < b.y + 6 && p.y > b.y - 120 * BS);
    const near = (p) => Math.hypot(p.x - REST.x, p.y - REST.y) < REST.r * 2.2;
    cv.addEventListener('pointerdown', (e) => { if (ball.state !== 'rest' || !scrim.hidden) return; const p = pos(e); if (!near(p)) return; cv.setPointerCapture(e.pointerId); aim = { x: REST.x, y: REST.y - 200, target: null }; game.dataset.aiming = 'true'; });
    cv.addEventListener('pointermove', (e) => { const p = pos(e); if (!aim) { game.dataset.grab = String(near(p) && ball.state === 'rest'); return; } aim.x = p.x; aim.y = Math.min(p.y, REST.y - 70); aim.target = hitTest(aim) || null; bottles.forEach((b) => (b.hover = b === aim.target)); });
    const release = () => { if (!aim) return; const a = aim; aim = null; delete game.dataset.aiming; bottles.forEach((b) => (b.hover = false)); throwAt(a.x, a.y, a.target); };
    cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', () => { aim = null; delete game.dataset.aiming; });

    function throwAt(tx, ty, target) {
      ball.state = 'flying';
      const pts = trajectory(tx, ty), dur = reduce ? 1 : 600, start = performance.now(), g0 = REST.y + REST.r * 0.9, g1 = Math.max(RAIL + 20, ty + 24);
      const step = (now) => { if (!alive) return; const t = Math.min(1, (now - start) / dur), [x, y] = pts[Math.round(t * 40)]; ball.x = x; ball.y = y; ball.r = REST.r - (REST.r - 13) * t; ball.ground = g0 + (g1 - g0) * t; if (t < 1) { requestAnimationFrame(step); return; } if (target) { smash(target); resetBall(450); } else miss(); };
      requestAnimationFrame(step);
    }
    function miss() { const start = performance.now(), y0 = ball.y; const fall = (now) => { if (!alive) return; const t = Math.min(1, (now - start) / 380); ball.y = y0 + (ball.ground - ball.r - y0) * t * t; if (t < 1) requestAnimationFrame(fall); else { hint.textContent = ui.miss; resetBall(350); } }; requestAnimationFrame(fall); }
    function resetBall(delay) { setTimeout(() => { ball = { x: REST.x, y: REST.y, r: REST.r, state: 'rest' }; }, delay); }
    let actx = null;
    function glass() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const len = actx.sampleRate * 0.35, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let n = 0; n < len; n++) d[n] = (Math.random() * 2 - 1) * Math.pow(1 - n / len, 3); const src = actx.createBufferSource(); src.buffer = buf; const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; const gn = actx.createGain(); gn.gain.value = 0.3; src.connect(hp).connect(gn).connect(actx.destination); src.start(); } catch { /* no sound is fine */ } }
    function smash(b) {
      b.broken = true; opened.add(b.id);
      if (!ctx.revisit) ctx.flags.set('v', [...opened]);
      ball.flash = 0.95; ball.fx = b.x; ball.fy = b.y - 55;
      for (let n = 0; n < 38; n++) shards.push({ x: b.x + (Math.random() - 0.5) * 22, y: b.y - 55 + (Math.random() - 0.5) * 70, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 9 - 2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: 4 + Math.random() * 7, life: 50 + Math.random() * 30, c: Math.random() < 0.25 ? C.shard : b.st.glass });
      glass(); hint.textContent = screen.hint; progress();
      setTimeout(() => alive && openCard(b), reduce ? 0 : 560);
    }

    /* ---- the card (the lesson's K1 detail look) and the summary table ---- */
    const tile = (cls, ic, label, body) => h('section', { class: 'br-tile ' + cls }, h('p', { class: 'br-lab' }, h('span', { class: 'br-labic', 'aria-hidden': 'true' }, icon(ic, { size: 16 })), h('span', {}, label)), body);
    function show(...children) { card.replaceChildren(...children); scrim.hidden = false; zones.main.dataset.card = 'open'; }
    function openCard(b) {
      lastKey = document.activeElement;
      current?.stop?.();
      // (Noy, 6 Dec 2026) no "Chart" / "Map" label on the card: it looked like a button; the kind stays as data
      const m = media(b.media, ui); current = m; card.dataset.kind = b.media.kind;
      const all = opened.size === dims.length;
      const cont = h('button', { class: 'w-btn br-cont', type: 'button', dataset: { action: 'rangeBack' } }, h('span', {}, all ? ui.seeAll : ui.back), icon('arrow-right', { size: 18 }));
      cont.addEventListener('click', () => { current?.stop?.(); if (all) openTable(); else close(); });
      show(h('div', { class: 'br-head' }, h('span', { class: 'br-badge', 'aria-hidden': 'true' }, icon(b.icon, { size: 26 })), h('h2', { id: 'br-title', class: 'br-title' }, `${b.n} · ${b.name}`)),
        h('div', { class: 'br-body' }, h('div', { class: 'br-media' }, m),
          h('div', { class: 'br-stack' }, tile('br-q', 'help-circle', ctx.ui.dm.question, h('p', {}, b.question)), tile('br-v', 'eye', ctx.ui.dm.values, h('ul', { class: 'br-chips' }, b.values.map((v) => h('li', {}, v)))), tile('br-i', 'lightbulb', ctx.ui.dm.insight, h('p', {}, b.insight)))),
        h('div', { class: 'br-foot' }, h('span', { class: 'br-foot-count' }, fmt(ui.count, { i: opened.size, n: dims.length })), cont));
      m.start?.();
      cont.focus({ preventScroll: true });
    }
    function openTable() {
      lastKey = lastKey || document.activeElement;
      const done = h('button', { class: 'w-btn br-cont', type: 'button', dataset: { action: 'rangeDone' } }, h('span', {}, ui.done));
      done.addEventListener('click', close);
      show(h('div', { class: 'br-head' }, h('span', { class: 'br-badge', 'aria-hidden': 'true' }, icon('file-text', { size: 26 })), h('h2', { id: 'br-title', class: 'br-title' }, ui.table)),
        h('table', { class: 'br-table' }, h('thead', {}, h('tr', {}, ui.cols.map((c) => h('th', { scope: 'col' }, c)))), h('tbody', {}, dims.map((d) => h('tr', {}, h('th', { scope: 'row' }, d.name), h('td', {}, d.values.join(', ')), h('td', {}, d.insight))))),
        h('div', { class: 'br-foot' }, h('p', { class: 'br-key-line' }, screen.keyLine), done));
      done.focus({ preventScroll: true });
    }
    function close() { current?.stop?.(); current = null; scrim.hidden = true; delete zones.main.dataset.card; (lastKey && document.contains(lastKey) ? lastKey : keys.find((k) => k.dataset.open === 'false') || keys[0]).focus({ preventScroll: true }); lastKey = null; }
    tableBtn.addEventListener('click', openTable);
    const onKey = (e) => { if (e.key === 'Escape' && !scrim.hidden) { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey);

    progress();
    document.fonts?.ready.then(() => { if (alive) raf = requestAnimationFrame(frame); });
    return { unmount() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); current?.stop?.(); document.removeEventListener('keydown', onKey); delete zones.main.dataset.card; } };
  },
};
