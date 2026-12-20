// The card media registry (kit 0.2.11; first built for DM M2 L2 K1, the bottle range, Noy and Dor, 6 Dec 2026).
// One small piece of media that teaches beside a card's text, a different kind on every card ("every few cards
// something else", 1 Dec 2026). Any screen type may use it: renderMedia(media, strings) returns one element; some
// kinds give it start() (called once the card is on screen) and stop() (called when the card closes).
// Kinds (media.kind), each with its own fields (every kind: alt, for screen readers; label, the kind's name for the
// record: not shown, Noy 6 Dec 2026, a "Chart" pill looked like a button):
//   bars       { title, bars: [[label, value 0..100], ...] }       a bar chart, the first bar in the accent colour
//   searches   { title, rows: [[term, figure, width px], ...] }     horizontal bars with their figures
//   picture    { you, them }                                       one small block against a wall of blocks
//   map        { title }                                           a map with pulsing pins
//   feed       { }                                                 a phone feed, its posts coming in one by one
//   calendar   { title, them, you }                                two months of content side by side
//   animation  { words: [4 words], end }                           four words gather into one ring; a replay arrow
//   narration  { src, length, note }                               a real voice: Listen, Pause, Resume, Listen again
//   image      { src, caption?, fit?: contain | cover, position? } a real picture from the lesson's assets (kit 0.3.7)
// The charts say "(example)" after their title (strings.example): the figures are illustrations.
// Strings: ui.media (src/ui-defaults.json): example, listen, pause, resume, again, replay. A screen type may pass
// its own merged over them. Colours: the --wl-md-* tokens (src/tokens.css; a profile may change them).
// Look: base.css, the w-md- block. A new kind: registerMedia('kind', (m, strings, C) => element).
import { h, reducedMotion } from './util.js?v=09bcce85';
import { icon } from './icons.js?v=09bcce85';

const TOKENS = { aqua: '--wl-md-aqua', gold: '--wl-md-gold', tq: '--wl-md-teal', white: '--wl-md-white', muted: '--wl-md-muted', ground: '--wl-md-ink',
  slate2: '--wl-md-slate', mist: '--wl-md-mist', line1: '--wl-md-line-1', line2: '--wl-md-line-2', coral: '--wl-md-coral' };
// the colours, read from the tokens when a card opens (a profile's own values win)
export function mediaColours() {
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, cs.getPropertyValue(v).trim()]));
}
const svgEl = (markup) => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
const F = 'font-family="Assistant, Arial, sans-serif"';
const open = (m) => `<svg class="w-md-svg" viewBox="0 0 520 240" role="img" aria-label="${m.alt}">`;

const KINDS = {
  bars(m, ui, C) {
    const ex = (t) => `${t} (${ui.example})`;
    return svgEl(`${open(m)}<text x="24" y="34" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text><line x1="40" y1="200" x2="500" y2="200" stroke="rgba(255,255,255,.25)"/>${m.bars.map(([l, v], n) => { const hh = Math.round(v * 1.4); return `<rect x="${70 + n * 110}" y="${200 - hh}" width="64" height="${hh}" rx="7" fill="${n === 0 ? C.gold : C.tq}"><animate attributeName="height" from="0" to="${hh}" dur=".8s" fill="freeze"/><animate attributeName="y" from="200" to="${200 - hh}" dur=".8s" fill="freeze"/></rect><text x="${102 + n * 110}" y="224" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${l}</text>`; }).join('')}</svg>`);
  },
  searches(m, ui, C) {
    const ex = (t) => `${t} (${ui.example})`;
    return svgEl(`${open(m)}<text x="24" y="34" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text>${m.rows.map(([l, v, w], n) => `<text x="24" y="${88 + n * 52}" fill="${C.white}" font-size="16" font-weight="700" ${F}>${l}</text><rect x="180" y="${72 + n * 52}" height="24" rx="6" width="${w}" fill="${C.tq}"><animate attributeName="width" from="0" to="${w}" dur=".8s" fill="freeze"/></rect><text x="${190 + w}" y="${90 + n * 52}" fill="${C.muted}" font-size="14" ${F}>${v}</text>`).join('')}</svg>`);
  },
  picture(m, ui, C) {
    return svgEl(`${open(m)}<rect x="40" y="80" width="120" height="90" rx="9" fill="${C.gold}"/><rect x="52" y="94" width="96" height="10" rx="4" fill="${C.ground}" opacity=".5"/><text x="100" y="198" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${m.you}</text>${Array.from({ length: 18 }, (_, n) => `<rect x="${220 + (n % 6) * 46}" y="${40 + Math.floor(n / 6) * 42}" width="38" height="32" rx="5" fill="${C.tq}" opacity="0"><animate attributeName="opacity" from="0" to="${0.45 + (n % 3) * 0.2}" begin="${n * 0.04}s" dur=".3s" fill="freeze"/></rect>`).join('')}<text x="358" y="198" fill="${C.white}" font-size="15" font-weight="700" text-anchor="middle" ${F}>${m.them}</text><text x="24" y="30" fill="${C.aqua}" font-size="15" font-weight="700" ${F}>(${ui.example})</text></svg>`);
  },
  map(m, ui, C) {
    const ex = (t) => `${t} (${ui.example})`;
    return svgEl(`${open(m)}<path d="M50 90 q40 -44 110 -22 q34 32 0 64 q-64 32 -110 -42z M220 70 q66 -34 126 0 q22 44 -32 64 q-76 10 -94 -64z M380 104 q52 -34 112 10 q-10 54 -74 54 q-52 -22 -38 -64z" fill="${C.slate2}"/>${[[110, 92, 0], [292, 80, 0.2], [312, 108, 0.4], [446, 124, 0.6]].map(([x, y, d], n) => `<circle cx="${x}" cy="${y}" r="${n === 2 ? 11 : 8}" fill="${C.gold}"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${C.gold}"><animate attributeName="r" from="10" to="28" begin="${d}s" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" begin="${d}s" dur="1.6s" repeatCount="indefinite"/></circle>`).join('')}<text x="24" y="218" fill="${C.aqua}" font-size="16" font-weight="700" ${F}>${ex(m.title)}</text></svg>`);
  },
  feed(m, ui, C) {
    return svgEl(`${open(m)}<rect x="170" y="16" width="180" height="210" rx="18" fill="${C.mist}"/>${[0, 1, 2].map((n) => `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${n * 0.2}s" dur=".35s" fill="freeze"/><circle cx="196" cy="${52 + n * 62}" r="13" fill="${C.tq}"/><rect x="218" y="${42 + n * 62}" width="110" height="9" rx="4.5" fill="${C.line1}"/><rect x="218" y="${57 + n * 62}" width="76" height="9" rx="4.5" fill="${C.line2}"/></g>`).join('')}</svg>`);
  },
  calendar(m, ui, C) {
    const ex = (t) => `${t} (${ui.example})`;
    const cols = [C.tq, C.gold, C.aqua], you = [3, 10, 17, 24];
    return svgEl(`${open(m)}<text x="24" y="32" fill="${C.aqua}" font-size="17" font-weight="700" ${F}>${ex(m.title)}</text>${Array.from({ length: 28 }, (_, n) => { const x = 24 + (n % 7) * 34, y = 50 + Math.floor(n / 7) * 40; return `<rect x="${x}" y="${y}" width="28" height="32" rx="5" fill="${C.slate2}"/>${n % 3 !== 2 ? `<rect x="${x + 4}" y="${y + 4}" width="20" height="24" rx="4" fill="${cols[n % 3]}" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${n * 0.05}s" dur=".2s" fill="freeze"/></rect>` : ''}`; }).join('')}<text x="24" y="226" fill="${C.white}" font-size="15" font-weight="700" ${F}>${m.them}</text>${Array.from({ length: 28 }, (_, n) => { const x = 290 + (n % 7) * 30, y = 50 + Math.floor(n / 7) * 40; return `<rect x="${x}" y="${y}" width="24" height="32" rx="5" fill="${C.slate2}"/>${you.includes(n) ? `<rect x="${x + 4}" y="${y + 4}" width="16" height="24" rx="4" fill="${C.gold}"/>` : ''}`; }).join('')}<text x="290" y="226" fill="${C.white}" font-size="15" font-weight="700" ${F}>${m.you}</text></svg>`);
  },
  animation(m, ui, C) {
    const cols = [C.gold, C.tq, C.aqua, C.coral];
    const dots = Array.from({ length: 28 }, (_, n) => { const a = n * 2.39, r = 90 + (n % 5) * 14, x0 = 260 + Math.cos(a) * r * 1.9, y0 = 120 + Math.sin(a) * r * 0.9, x1 = 260 + Math.cos(n * Math.PI / 14) * 52, y1 = 120 + Math.sin(n * Math.PI / 14) * 52; return `<circle r="6" fill="${cols[n % 4]}" cx="${x0}" cy="${y0}"><animate attributeName="cx" values="${x0};${x0};${x1}" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/><animate attributeName="cy" values="${y0};${y0};${y1}" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/><animate attributeName="r" values="6;6;4.5" keyTimes="0;.35;1" dur="2.6s" begin="indefinite" fill="freeze"/></circle>`; }).join('');
    const words = m.words.map((w, n) => `<text x="${[70, 450, 80, 440][n]}" y="${[44, 44, 214, 214][n]}" fill="${cols[n]}" font-size="17" font-weight="800" text-anchor="middle" ${F}>${w}<animate attributeName="opacity" values="1;1;.45" keyTimes="0;.5;1" dur="2.6s" begin="indefinite" fill="freeze"/></text>`).join('');
    const ring = (r, c, k) => `<circle cx="260" cy="120" r="${r}" fill="none" stroke="${c}" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;0;1" keyTimes="0;${k};1" dur="2.6s" begin="indefinite" fill="freeze"/></circle>`;
    const svg = svgEl(`${open(m)}${dots}${words}${ring(34, C.white, 0.7)}${ring(18, C.tq, 0.75)}<text x="260" y="204" fill="${C.white}" font-size="19" font-weight="800" text-anchor="middle" opacity="0" ${F}>${m.end}<animate attributeName="opacity" values="0;0;1" keyTimes="0;.8;1" dur="2.6s" begin="indefinite" fill="freeze"/></text></svg>`);
    const run = () => svg.querySelectorAll('animate').forEach((a) => a.beginElement());
    // (Noy, 6 Dec 2026: "Play again" covered a word) a small round replay arrow in the corner, its name for screen readers
    const again = h('button', { class: 'w-md-replay', type: 'button', 'aria-label': ui.replay, title: ui.replay }, icon('rotate-ccw', { size: 18 }));
    again.addEventListener('click', run);
    const wrap = h('div', { class: 'w-md-anim' }, svg, again);
    wrap.start = () => setTimeout(run, reducedMotion() ? 0 : 350);
    return wrap;
  },
  // kit 0.3.7 (DM M4 L1): a real picture from the lesson's assets (a capture, a drawing, an animated SVG), with an optional
  // caption under it; alt is required (check)
  image(m) {
    const img = h('img', { src: m.src, alt: m.alt || '', loading: 'eager', decoding: 'async' });
    if (m.position) img.style.objectPosition = m.position;
    return h('figure', { class: 'w-md-image', dataset: { fit: m.fit || 'contain' } }, img, m.caption ? h('figcaption', {}, m.caption) : null);
  },
  // a real voice, short, with Pause / Resume / Listen again; stopped when the card closes
  narration(m, ui) {
    const audio = h('audio', { src: m.src, preload: 'auto' });
    const label = h('span', {}, `${ui.listen}, ${m.length}`);
    const ic = h('span', { class: 'w-md-ic', 'aria-hidden': 'true' }, icon('play', { size: 16 }));
    const btn = h('button', { class: 'w-btn w-md-listen', type: 'button', 'aria-label': ui.listen }, ic, label);
    const wave = h('div', { class: 'w-md-wave', dataset: { on: 'false' }, 'aria-hidden': 'true' }, Array.from({ length: 26 }, (_, n) => { const i = h('i'); i.style.height = 14 + ((n * 37) % 45) + 'px'; i.style.animationDelay = (n % 7) * 0.1 + 's'; return i; }));
    const set = (name, text) => { ic.replaceChildren(icon(name, { size: 16 })); label.textContent = text; btn.setAttribute('aria-label', text); };
    btn.addEventListener('click', () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); }); // (kit 0.3.1: a card closed right after Listen aborts the play: no page error)
    audio.addEventListener('play', () => { wave.dataset.on = 'true'; set('pause', ui.pause); });
    audio.addEventListener('pause', () => { wave.dataset.on = 'false'; if (!audio.ended) set('play', ui.resume); });
    audio.addEventListener('ended', () => { wave.dataset.on = 'false'; audio.currentTime = 0; set('play', ui.again); });
    const wrap = h('div', { class: 'w-md-narr' }, audio, btn, wave, h('p', { class: 'w-md-note' }, m.note));
    wrap.stop = () => audio.pause();
    return wrap;
  },
};

// the kinds a content file may name (tools/check.mjs reads this list)
export const MEDIA_KINDS = ['bars', 'searches', 'picture', 'map', 'feed', 'calendar', 'animation', 'narration', 'image'];
export function registerMedia(kind, make) { KINDS[kind] = make; if (!MEDIA_KINDS.includes(kind)) MEDIA_KINDS.push(kind); }
// one media element for m ({ kind, ... }); strings: ui.media merged with the caller's own
export function renderMedia(m, strings = {}) {
  const make = KINDS[m?.kind];
  return make ? make(m, strings, mediaColours()) : null;
}
