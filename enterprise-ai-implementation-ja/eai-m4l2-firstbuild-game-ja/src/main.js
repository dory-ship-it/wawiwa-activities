// The First Build. Pick a move, play what it leads to, see the verdict, and add the part to the rocket. Then launch what you built.
// Words: content/<lang>.json. The bridge, the sky and the rocket: world.js. Tokens, barriers and cards: items.js.
import { shell, $, $$, show, calm, touch, fill, clamp, lerp, damp, el, put, U, C, rnd, THREE } from '../engine/src/shell.js';
import { FX } from '../engine/src/fx.js';
import { Wawi } from '../engine/src/wawi.js';
import { World } from './world.js';
import { Item, Card, LX, initItems } from './items.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), KEYS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
const G = (window.G = { state: 'load', D: 0, v: 0, t: 0, picks: {}, calls: {}, bot: null, dive: 0, fogK: 1, dark: 0, desat: 0 });
let S, W, T, snd, world, rk, fx, wawi, items = [], cards = [], cardG;
const zoneOf = (i) => i >> 1, setState = (s) => { G.state = s; G.t = 0; };

async function boot() {
  S = await shell(G, { playing: ['tut', 'run', 'decide', 'seg'], start, step, size: () => fitCards() }); W = S.W; T = S.T; snd = S.snd; snd.mood = 'climb'; S.shadowBox(16, 22);
  initItems(); S.bar(0.25); world = new World(S, W); rk = world.rocket; S.bar(0.5); fx = new FX(S.scene); wawi = await new Wawi().load(S.scene, () => S.bar(0.7)); cardG = new THREE.Group(); S.scene.add(cardG); S.sun.position.set(20, 40, 20);
  for (let i = 0; i < 8; i++) el('i', '', undefined, $('#dots')); for (let z = 3; z >= 0; z--) { world.show(z); S.bar(0.75 + (3 - z) * 0.07); await new Promise((r) => setTimeout(r)); }
  // the first screen shows the rocket as it should be
  KEYS.forEach((_, i) => rk.set(i, 'strong', true)); G.D = 20; world.update(G.D); controls(); S.ready();
}

// ---------- controls ----------
function controls() {
  const act = (G.act = (a) => {
    if (G.state === 'decide') { if (a === 'left' || a === 'right') steer(a); else if (a === 'jump') dive(); return; }
    if (!['run', 'seg', 'tut'].includes(G.state)) return;
    if (a === 'left' || a === 'right') steer(G.mirror ? { left: 'right', right: 'left' }[a] : a); if (a === 'jump' && wawi.jump()) snd.fx('jump'); if (a === 'roll' && wawi.slide()) snd.fx('roll'); G.did = a;
  });
  const K = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', Enter: 'jump', ArrowDown: 'roll', KeyS: 'roll' };
  addEventListener('keydown', (e) => { if (e.repeat || e.metaKey || e.ctrlKey || ['intro', 'outro', 'pause', 'load', 'read'].includes(G.state) || document.activeElement?.tagName === 'BUTTON') return; const a = K[e.code]; if (a) { e.preventDefault(); act(a); } });
  const c = $('#c'); let p = null;
  c.addEventListener('pointerdown', (e) => { c.focus({ preventScroll: true }); p = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }; try { c.setPointerCapture(e.pointerId); } catch {} });
  c.addEventListener('pointermove', (e) => { if (!p || p.id !== e.pointerId || p.used) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, m = clamp(Math.min(S.vw, S.vh) * 0.055, 20, 60); if (Math.abs(dx) > m && Math.abs(dx) > Math.abs(dy)) { act(dx > 0 ? 'right' : 'left'); p.used = true; } else if (Math.abs(dy) > m) { act(dy < 0 ? 'jump' : 'roll'); p.used = true; } });
  c.addEventListener('pointerup', (e) => {
    if (!p || p.used) { p = null; return; } const x = e.clientX, y = e.clientY; p = null;
    if (G.state === 'decide') { let b = 0, bd = 1e9; cards.forEach((q, i) => { const a = S.at(q.g.position), d = S.tall ? Math.abs(a.y - y) : Math.abs(a.x - x); if (d < bd) { bd = d; b = i; } }); if (b === wawi.lane) dive(); else { wawi.lane = b; snd.fx('pick', b); } }
    else act(x < S.vw * 0.36 ? 'left' : x > S.vw * 0.64 ? 'right' : 'jump');
  });
  c.addEventListener('pointercancel', () => { p = null; });
}
function steer(a) { const n = clamp(wawi.lane + (a === 'left' ? -1 : 1), 0, 2); if (n !== wawi.lane) { wawi.lane = n; snd.fx(G.state === 'decide' ? 'pick' : 'lane', n); } }

// ---------- flow ----------
function start() {
  snd.start(); show('#intro', false); show('#outro', false); show('#hud', true); G.picks = {}; G.calls = {}; G.single = null; clear(); rk.reset(); wawi.reset(); wawi.yawT = Math.PI; world.show(0); dots(); snd.fx('world'); $('#c').focus(); G.tut = 0; setState('tut'); tut();
}
const STEPS = [['lane', ['left', 'right'], ['←', '→']], ['jump', ['jump'], ['↑']], ['roll', ['roll'], ['↓']]];
function tut() {
  const s = STEPS[G.tut]; if (!s) { show('#tut', false); return decide(0); } const h = $('#tut'); h.textContent = ''; if (touch) el('i', s[0], undefined, h).id = 'hand'; else for (const k of s[2]) el('kbd', '', k, h); h.append(' ' + T.tut[s[0]]); show('#tut', true); G.did = null; const at = G.D + 34;
  if (s[0] === 'lane') add('block', 1, at); else for (let i = 0; i < 3; i++) add(s[0] === 'jump' ? 'low' : 'high', i, at); G.tutAt = at;
}
function add(k, lane, at, o) { const i = new Item(k, lane, at, o); S.scene.add(i.g); items.push(i); i.update(0, G.D); return i; }
function clear() { items.forEach((i) => S.scene.remove(i.g)); items = []; show('#row', false); G.seg = null; G.mirror = false; G.dark = 0; G.fogK = 1; U.uAlarm.value = 0; }
// first the situation, then the question with its three cards
function decide(i) {
  clear(); S.pick(''); G.i = i; const k = KEYS[i], c = (G.call = W.gates[k]); if (zoneOf(i) !== world.z || G.single) { world.show(zoneOf(i)); S.ring(0.5, 0.45, C.aqua); S.flash('#ffffff', 0.45); snd.fx('world'); }
  wawi.lane = 1; G.pose = 'decide'; dots(true); snd.setLevel(0.2); S.card({ title: c.topic, text: c.setup, btn: T.see, then: options });
}
function options() {
  const c = G.call; cards.forEach((q) => cardG.remove(q.g)); cards = c.opts.map((o, j) => { const q = new Card(o[0], j); cardG.add(q.g); return q; }); setState('decide'); G.dive = 0; dots(); fitCards(); put($('#ask'), c.prompt); put($('#steer'), touch ? T.steerTouch : T.steerKeys);
}
function dive() { if (G.state !== 'decide' || G.t < 0.8) return; setState('dive'); G.steered = true; show('#ask', false); show('#steer', false); snd.fx('lane'); wawi.jump(); }
function choose() {
  const o = G.call.opts[wawi.lane], p = cards[wawi.lane].g.position; G.picks[KEYS[G.i]] = { q: o[1], text: o[0].replace(/\n/g, ''), why: o[2] }; delete G.calls[KEYS[G.i]];
  // no verdict yet: the student plays it first
  fx.burst(wawi.x, 1.9, -1.6, ['#ffffff', C.aqua, C.pale], 110, 13); cards.forEach((q, j) => { q.gone = 0.001; if (j === wawi.lane) cardG.remove(q.g); }); S.ring(0.5, 0.5, '#ffffff'); S.flash('#ffffff', 0.45); snd.fx('boom'); S.shake(0.35); G.time = 0.35; snd.setLevel(1); begin(KEYS[G.i], o[1]); G.pose = 'seg'; S.pick(G.picks[KEYS[G.i]].text); S.card({ title: G.seg.r.cap, btn: T.go, then: () => { setState('seg'); dots(); } }); dots(true);
}
function verdict() {
  const k = KEYS[G.i], p = G.picks[k], c = G.calls[k]; clear(); setState('verdict'); G.shown = false; rk.set(G.i, p.q); snd.fx('lane'); wawi.lane = 1; dots();
}
function next() { if (G.single || G.i >= 7) return finish(); decide(G.i + 1); }
function finish() { clear(); S.pick(''); G.single = null; world.show(3); setState('finish'); wawi.lane = 1; snd.setLevel(0.2); }
function launch() {
  G.top = rk.H;
  setState('launch'); const w = KEYS.filter((k) => G.picks[k].q === 'weak'), h = KEYS.filter((k) => G.picks[k].q === 'mixed'); G.end = w.length ? 'bad' : h.length ? 'half' : 'good'; G.lose = w.map((k, n) => ({ i: KEYS.indexOf(k), at: 3.1 + n * 0.5 })); G.vy = 0; snd.setLevel(1); snd.fx('world'); snd.fx('thunder'); rk.flame.visible = true;
}

// ---------- what each move leads to ----------
const LANE = [2, 0, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0], other = (l, i) => (i % 2 ? [(l + 1) % 3, (l + 2) % 3] : [(l + 2) % 3, (l + 1) % 3]);
function begin(key, q) {
  clear(); const r = W.runs[key][q], s = (G.seg = { key, q, r, d0: G.D, v: 13, rows: [], len: 200, n: 0 }), at = (m) => G.D + m; if (r.rule) G.calls[key] = { ok: 0, n: 0 };
  const row = (m, w, o = {}) => { const x = { at: at(m), cells: w.map((c, l) => add(c.kind || 'tok', l, at(m), c)), ...o }; s.rows.push(x); return x; };
  const sort = (rows, m0, gap) => rows.forEach(([g, b], i) => { const l = LANE[(i + G.i * 2) % 12], o = other(l, i), w = []; w[l] = { word: g[0], good: true }; b.slice(0, 2).forEach((t, j) => (w[o[j]] = { word: t })); row(m0 + i * gap, w); });
  const maze = (n, m0, gap, o = {}) => { for (let i = 0; i < n; i++) { const l = LANE[(i + G.i * 3 + (o.off || 0)) % 12], [a, b] = other(l, i), z = at(m0 + i * gap); add('block', a, z, { ...o, word: o.words?.[i % o.words.length] }); add(i % 3 === 1 ? 'low' : i % 3 === 2 ? 'high' : 'block', b, z, { ...o, word: i % 3 ? undefined : o.words?.[(i + 2) % o.words.length] }); if (o.path) add('path', o.path(i, l, a), z - gap + 4 + 16, { }); } };
  const guess = (n, m0, gap) => { for (let i = 0; i < n; i++) { const l = LANE[i + 1]; row(m0 + i * gap, [0, 1, 2].map((j) => ({ kind: 'guess', word: '?', good: j === l }))); } };
  s.v = 10.5; const R0 = 44, GP = 25;
  if (r.rows) { sort(r.rows, R0, GP); s.len = R0 + (r.rows.length - 1) * GP + 8; }
  else if (r.set) { const o = [[0, 1, 2], [2, 3, 0], [1, 0, 3], [3, 2, 1], [0, 3, 2], [2, 1, 3]]; s.had = new Set(); o.forEach((x, i) => row(R0 + i * GP, x.map((j) => ({ word: r.set[j], id: j })))); s.len = 900; }
  else if (r.changes) { s.had = new Set(); s.exp = 'c'; const o = [['c', 't', 'c'], ['t', 'c', 'c'], ['c', 'c', 't'], ['c', 't', 'c'], ['t', 'c', 'c'], ['c', 't', 'c'], ['c', 'c', 't']]; let n = 0; o.forEach((x, i) => row(R0 + i * GP, x.map((j) => (j === 't' ? { word: r.test, id: 't' } : { word: r.changes[n++ % 3], id: 'c' + ((n - 1) % 3) })))); s.len = 900; deal(s); }
  else if (key === 'g7' && q === 'strong') { s.v = 11; for (let i = 0; i < 10; i++) { const l = LANE[(i + 3) % 12], [a, b] = other(l, i), w = []; w[l] = { word: String(i + 1), good: true }; w[a] = { word: String(i + 2) }; w[b] = { word: String(i ? i : 3) }; row(R0 + i * 17, w); } s.len = R0 + 9 * 17 + 8; }
  else {
    s.v = 13; const k = key + q;
    if (k === 'g1mixed') { s.v = 11.5; maze(9, 48, 16, { words: r.words }); s.len = 190; } else if (k === 'g8weak') { s.v = 12; maze(9, 48, 16, { words: r.words }); U.uAlarm.value = 0.5; s.len = 190; }
    else if (k === 'g2strong') { maze(8, 56, 21, { path: (i, l, a) => (i === 4 ? a : l) }); s.len = 212; }
    else if (k === 'g2mixed') { maze(9, 52, 19, { late: 25 }); G.fogT = 0.24; s.len = 212; }
    else if (k === 'g2weak') { maze(5, 46, 17); maze(5, 160, 17); s.twice = 126; s.len = 240; }
    else if (k === 'g3weak') { s.v = 14; maze(9, 52, 19); s.alarm = true; s.len = 212; }
    else if (k === 'g4mixed' || k === 'g7mixed') { const n = k === 'g4mixed' ? 3 : 5; for (let i = 0; i < n; i++) { const l = LANE[i + 2]; add('tok', l, at(44 + i * 12), { word: k === 'g4mixed' ? W.runs.g4.strong.set[i] : String(i + 1), good: true, free: true }); } maze(6, 44 + n * 12 + 14, 19, { late: 25 }); s.len = 44 + n * 12 + 118; }
    else if (k === 'g4weak') { maze(9, 52, 19, { late: 24 }); s.len = 212; }
    else if (k === 'g5weak') { s.v = 12; maze(8, 52, 20); s.flip = [70, 112, 160]; s.len = 206; }
    else if (k === 'g5mixed') { s.back = 1.3; maze(8, 92, 18); s.len = 232; }
    else if (k === 'g6weak') { s.v = 10.5; guess(5, 44, 24); s.len = 150; } else if (k === 'g1weak') { s.v = 10.5; guess(5, 44, 24); s.len = 150; }
    else if (k === 'g6mixed') { s.v = 10.5; guess(3, 44, 24); maze(3, 118, 19); s.len = 170; }
    else if (k === 'g7weak') { maze(9, 52, 19, { late: 24 }); s.dark = 1; s.len = 212; }
    else if (k === 'g8mixed') { maze(7, 54, 21, { late: 26 }); G.fogT = 0.3; s.len = 196; }
  }
}
function segTick(dt) {
  const s = G.seg, m = G.D - s.d0;
  if (s.back > 0) { s.back -= dt; G.desat = 0.6; if (!s.bk) { s.bk = true; world.show(0); snd.fx('rewind'); S.flash('#ffffff', 0.5); } if (s.back <= 0) { G.desat = 0; world.show(zoneOf(G.i)); S.flash('#ffffff', 0.4); } }
  if (s.twice && m > s.twice) { s.twice = 0; G.rew = 0.5; S.pop(T.twice, '#ffffff', 1.6); snd.fx('rewind'); S.flash('#ffffff', 0.5); S.ring(0.5, 0.5, C.aqua); }
  if (s.flip?.length && m > s.flip[0]) { s.flip.shift(); G.mirror = !G.mirror; S.pop('⇄', '#ffffff', 1.2); snd.fx('power'); S.flash('#d9e6ec', 0.35); S.shake(0.4); }
  if (s.alarm) { U.uAlarm.value = 1; G.dark = 0.45; if (rnd() < dt * 9) fx.emit({ x: rnd(-4, 4), y: rnd(1, 3), z: 2, vx: rnd(-5, 5), vy: rnd(3, 7), vz: -rnd(2, 8), c: '#ffffff', size: 0.5, asp: 1.35, g: 1.5, drag: 0.8, life: 1.8, glow: 0.95 }); }
  if (s.dark) G.dark = 0.85; wawi.lampA = s.dark || 0; G.fogK = damp(G.fogK, G.fogT || 1, 2, dt);
  // the next three words, large, at the top
  const r = s.rows.find((x) => !x.done), row = $('#row'); if (r) { if (s.cur !== r && (!s.hold || (s.hold -= dt) <= 0)) { s.cur = r; s.hold = 0; [...row.children].forEach((e, i) => { e.textContent = r.cells[i].word; e.className = s.had?.has(r.cells[i].id) ? 'was' : ''; }); show(row, true); } if (s.cur === r) [...row.children].forEach((e, i) => e.classList.toggle('at', i === wawi.lane)); }
  else if (s.rows.length && (s.hold -= dt) <= 0) show(row, false);
  if (r && G.D > r.at + 1.2) { r.done = true; s.hold = 0.3; }
  if (m > s.len) verdict();
}
const right = (i, msg) => { const s = G.seg, c = G.calls[s.key]; if (c && !i.free) { c.ok++; c.n++; } snd.fx('get', s.n++); fx.burst(i.g.position.x, 1.3, 0, [C.aqua, C.pale, '#ffffff'], 22, 6); if (msg) S.pop(msg, C.aqua, 1.8); }, wrong = (i, msg) => { const s = G.seg, c = G.calls[s.key]; if (c) c.n++; s.n = 0; hurt(0.3); i.body && i.set('bad'); fx.burst(i.g.position.x, 1.3, 0, [C.red, '#ffffff'], 26, 7); if (msg) S.pop(msg, '#ffb3a6', 2); };
function touchTok(i) {
  const s = G.seg; if (!s) return; const r = s.rows.find((x) => x.cells.includes(i)); if (r?.done) return; i.dead = true; const e = r && $('#row').children[i.lane], mark = (ok) => { if (r) { r.done = true; s.hold = 0.45; e?.classList.add(ok ? 'ok' : 'no'); } };
  if (s.r.set) { const dup = s.had.has(i.id); mark(!dup); if (dup) wrong(i, s.r.rule); else { s.had.add(i.id); right(i, i.id === 3 ? T.bug : ''); s.rows.forEach((x) => x.cells.forEach((c) => { if (!x.done && c.id === i.id) c.set('was'); })); if (s.had.size === 4) s.len = G.D - s.d0 + 9; } return done(s); }
  if (s.r.changes) { const t = i.id === 't', ok = t === (s.exp === 't') && !(s.had.has(i.id) && !t); mark(ok); if (!ok) wrong(i, t ? s.r.rule2 : s.exp === 't' ? s.r.rule : s.r.rule2); else { right(i); if (!t) { s.had.add(i.id); deal(s); } s.exp = t ? 'c' : 't'; if (t && s.had.size === 3) s.len = G.D - s.d0 + 9; } return done(s); }
  mark(i.good); if (i.good) right(i); else wrong(i, i.kind === 'guess' ? T.guess : s.r.rule);
}
// every coming row offers a change that is still open, and shows the finished ones as finished
const deal = (s) => { const left = [0, 1, 2].filter((j) => !s.had.has('c' + j)), old = [0, 1, 2].filter((j) => s.had.has('c' + j)); s.rows.forEach((x, n) => { if (x.done) return; x.cells.filter((c) => c.id !== 't').forEach((c, j) => { const id = j < left.length ? left[(j + n) % left.length] : (old[n % old.length] ?? 0); c.id = 'c' + id; c.word = s.r.changes[id]; c.set(s.had.has(c.id) ? 'was' : 'tok'); }); }); };
const done = (s) => { if (!s.rows.some((x) => !x.done)) s.len = Math.min(s.len, G.D - s.d0 + 9); };
function hurt(slow = 0.55) { wawi.hit(); snd.fx('bump'); S.shake(0.5); S.flash('#ff3a26', 0.25); G.slow = slow; }

// ---------- HUD ----------
function dots(now) { $$('#dots i').forEach((e, i) => { const p = G.picks[KEYS[i]], on = i === G.i && (now || ['decide', 'dive', 'seg'].includes(G.state)); e.className = (p && !on ? p.q : '') + (on ? ' on' : ''); }); }
function outro() {
  setState('outro'); show('#hud', false); S.clearMsg(); const o = $('#outro'); o.textContent = ''; el('h2', '', T.res[G.end], o);
  KEYS.forEach((k, i) => { const p = G.picks[k], r = el('div', 'row', undefined, o), g = W.gates[k]; el('i', p.q, undefined, r); const d = el('div', '', undefined, r); el('b', '', g.topic, d); el('span', '', p.text, d); if (p.q !== 'strong') { const b = el('button', '', T.fix, r); b.onclick = () => { leave(); show('#hud', true); G.single = k; rk.clear(i); decide(i); }; } });
  el('p', '', T.next, o); const f = el('div', 'foot', undefined, o), b = el('button', 'go', T.over, f); b.onclick = () => { leave(); start(); }; show(o, true); o.scrollTop = 0;
}
function leave() { show('#outro', false); wawi.reset(); wawi.yawT = Math.PI; wawi.root.position.set(0, 0, 0); rk.body.position.y = 0; rk.body.rotation.z = 0; rk.flame.visible = false; KEYS.forEach((k, i) => rk.set(i, G.picks[k].q, true)); G.D = 20; $('#c').focus(); }

// ---------- one step ----------
function step(dt, real) {
  const s = G.seg; let v = { intro: 0, tut: 10.5, decide: 0, read: 0, dive: 9, seg: s?.v, verdict: 9, finish: 15, launch: 0, outro: 0 }[G.state] ?? 0; if (s?.back > 0) v = -70; G.slow = Math.max(0, (G.slow || 0) - dt); if (G.slow > 0) v *= 0.45;
  if (G.state === 'finish') v = Math.max(0, Math.min(16, (G.left ?? 60) * 0.9)); G.v = damp(G.v, v, s?.back > 0 ? 9 : 4.5, dt); const D0 = G.D; G.D = Math.max(0, G.D + G.v * dt); if (s?.back > 0) { s.d0 += G.D - D0; items.forEach((i) => (i.at += G.D - D0)); }
  for (const i of items) {
    i.update(dt, G.D); if (i.dead && i.kind !== 'bad') { i.g.visible = false; continue; } if (i.dead || i.kind === 'path') continue; const near = Math.abs(LX[i.lane] - wawi.x) < 1.2 && i.z > -0.6 && i.z - (G.D - D0) < 0.75; if (!near) continue;
    if (i.solid) { const over = (i.kind === 'low' && wawi.y > 0.62) || (i.kind === 'high' && wawi.roll > 0.02); if (!over) { i.dead = true; hurt(); fx.burst(i.g.position.x, 1.2, 0, [C.pale, C.red, '#ffffff'], 28, 8); G.hits = (G.hits || 0) + 1; } } else if (i.token) touchTok(i);
  }
  if (items.length && items[0].z > 9) items = items.filter((i) => { if (i.z > (i.kind === 'path' ? 24 : 9)) { S.scene.remove(i.g); return false; } return true; });
  if (G.state === 'tut') { if (G.D > G.tutAt + 3) { G.tut++; tut(); } else if (STEPS[G.tut][1].includes(G.did)) show('#tut', false); }
  else if (G.state === 'decide') { show('#ask', G.t > 0.2); show('#steer', G.t > (G.steered ? 12 : 1)); }
  else if (G.state === 'dive') { G.dive += dt / 0.5; if (G.dive >= 1) choose(); }
  else if (G.state === 'seg') segTick(dt);
  else if (G.state === 'verdict') { const p = G.picks[KEYS[G.i]]; if (!G.shown && G.t > 1.05) { G.shown = true; snd.fx(p.q); S.shake(p.q === 'weak' ? 0.8 : 0.3); S.flash({ strong: '#d9fffa', mixed: '#d9e6ec', weak: '#ff3a26' }[p.q], 0.4); if (p.q === 'weak') wawi.hit(); const a = S.at(partAt(G.i)); S.ring(a.x / S.vw, 1 - a.y / S.vh, { strong: C.aqua, mixed: C.half, weak: C.red }[p.q]); if (p.q === 'strong') { const q = partAt(G.i); fx.burst(q.x, q.y, q.z, [C.aqua, C.pale, '#ffffff'], 90, 16, { size: 0.5, world: false }); } G.pose = 'verdict'; S.card({ title: T.q[p.q], text: p.why, tone: p.q + ' low', btn: G.single || G.i > 6 ? T.toLaunch : T.nextMove, then: next }); } }
  else if (G.state === 'finish') { G.left = -rk.g.position.z - 36; if (G.left < 0.6 && G.t > 3) launch(); }
  else if (G.state === 'launch') flight(dt);
  else if (G.state === 'outro' && G.end === 'good' && Math.floor(G.t * 8) !== Math.floor((G.t - dt) * 8)) { const q = S.cam.position; fx.emit({ x: q.x + rnd(-14, 14), y: q.y + rnd(6, 10), z: q.z - rnd(10, 24), vx: rnd(-1, 1), vy: -1, vz: 0, g: 1.5, drag: 1.2, c: [C.pale, C.teal, C.red, '#ffffff'][Math.floor(rnd(4))], size: 0.26, asp: 1.5, life: 3.4, world: false }); }
  if (G.bot) bot();
  const fly = ['launch', 'outro'].includes(G.state); wawi.update(dt, fly ? 0 : G.v, fly ? 0 : G.state === 'decide' || G.state === 'dive' || (G.state === 'read' && G.pose === 'decide') ? (G.cardLane || 2.4) * (wawi.lane - 1) : LX[wawi.lane]); if (wawi.landed) { wawi.landed = false; if (!fly) { snd.fx('land'); fx.burst(wawi.x, 0.3, 0.3, ['#ffffff', '#d7e4e6'], 10, 3, { glow: 0.9, size: 0.14, life: 0.5 }); } }
  // the pad comes closer with every gate
  const far = G.state === 'finish' ? null : G.state === 'intro' ? -62 : ['launch', 'outro'].includes(G.state) ? rk.g.position.z : -(118 - ((G.i || 0) + (G.state === 'verdict' || (G.state === 'read' && G.pose === 'verdict') ? 1 : 0)) * 4.5); if (far === null) rk.g.position.z += G.v * dt; else rk.g.position.z = damp(rk.g.position.z || far, far, G.state === 'intro' ? 50 : 2, dt); rk.g.position.y = 2.2;
  if (fly) { const on = rk.parts.filter((p) => !p.gone).pop(); G.top = damp(G.top ?? rk.H, on === rk.parts[7] ? rk.H : on ? on.y0 + on.h / 2 : 0, 3, dt); const y = rk.g.position.y + rk.body.position.y + G.top + 0.1; wawi.root.position.y = G.state === 'launch' && G.t < 0.9 ? lerp(0, y, Math.min(1, G.t / 0.9)) + Math.sin(Math.min(1, G.t / 0.9) * Math.PI) * 9 : y; wawi.root.position.z = lerp(0, rk.g.position.z, Math.min(1, G.state === 'launch' ? G.t / 0.9 : 1)); wawi.blob.visible = false; wawi.root.scale.setScalar(G.state === 'launch' ? 1 + 1.5 * Math.min(1, G.t) : 2.5); } else { wawi.root.scale.setScalar(1); wawi.root.position.y = 0; wawi.root.position.z = 0; wawi.blob.visible = true; }
  rk.update(dt); drawCards(dt); world.update(G.D); world.fr.visible = G.state !== 'verdict' && G.state !== 'intro' && !(G.state === 'read' && G.pose === 'verdict'); fx.update(dt, G.D - D0); light(dt); camera(dt, real);
}
const partAt = (i) => V3(rk.g.position.x, rk.g.position.y + rk.parts[i].y0 + rk.body.position.y, rk.g.position.z + 3.5);

// The launch: weak parts break off and the rocket comes back; half parts hold but do not get far.
function flight(dt) {
  const b = rk.body, t = G.t, f = rk.flame.material.uniforms.k, end = G.end; if (t < 1.6) { f.value = clamp(t - 0.6, 0, 1); S.shake(0.25); smoke(dt); return; }
  const back = end === 'bad' && t > 3.4 + G.lose.length * 0.5; if (t < 3) smoke(dt);
  let a = end === 'good' ? 17 : end === 'half' ? (b.position.y > 46 ? -G.vy * 1.4 : 14) : back ? -13 : 12; G.vy = clamp(G.vy + a * dt, -30, 60); b.position.y += G.vy * dt; f.value = damp(f.value, back ? 0 : end === 'half' && b.position.y > 46 ? 0.5 : 1.25, 5, dt); b.rotation.z = end === 'good' ? 0 : Math.sin(t * (end === 'bad' ? 5 : 2.4)) * (end === 'bad' ? 0.07 : 0.03);
  for (const l of G.lose) if (!l.off && t > l.at) { l.off = true; const p = rk.parts[l.i], q = partAt(l.i); p.gone = 1; p.vx = l.i % 2 ? 9 : -9; p.vy = 4; fx.burst(q.x, q.y, q.z, [C.red, C.pale, '#ffffff'], 90, 18, { size: 0.55, world: false }); snd.fx('weak'); S.shake(0.9); S.flash('#ff3a26', 0.3); S.pop(W.gates[KEYS[l.i]].topic, '#ffb3a6', 1.3); }
  rk.parts.forEach((p) => { if (p.gone) { p.vy -= 22 * dt; p.g.position.x += p.vx * dt; p.g.position.y += p.vy * dt - G.vy * dt * 0.4; p.g.rotation.z += dt * 3; p.g.rotation.x += dt * 2; } });
  if (back && b.position.y <= 0) { b.position.y = 0; G.vy = 0; b.rotation.z = 0; if (!G.landed) { G.landed = true; S.shake(1); snd.fx('boom'); for (let i = 0; i < 50; i++) puff(); } G.lt = (G.lt || 0) + dt; if (G.lt > 1.1) { G.lt = 0; G.landed = false; outro(); } }
  if (end === 'good' && t > 6.4) { snd.fx('win'); outro(); } if (end === 'half' && t > 7) outro(); if (t > 14) outro();
}
const puff = () => { const a = rnd(6.28); fx.emit({ x: Math.cos(a) * 3, y: 2.5, z: rk.g.position.z + Math.sin(a) * 3, vx: Math.cos(a) * rnd(8, 18), vy: rnd(0, 4), vz: Math.sin(a) * rnd(8, 18), g: -1, drag: 1.4, size: rnd(1.2, 2.6), c: ['#ffffff', '#ffe2c0', '#cfd9dd'][Math.floor(rnd(3))], life: rnd(1, 2), glow: 0.9, world: false }); }, smoke = (dt) => { for (let i = 0; i < dt * 130; i++) puff(); };

function drawCards(dt) {
  if (!cards.length) return; const on = G.state === 'decide' || G.state === 'dive', e = Math.min(1, G.dive) ** 2;
  cards.forEach((q, i) => {
    if (q.gone) { q.gone += dt * 2.6; q.g.position.y -= dt * 14 * q.gone; q.g.position.z += G.v * dt; if (q.gone > 1.6) cardG.remove(q.g); return; } if (!on) return;
    const born = clamp((G.t - 0.15 - i * 0.1) / 0.5, 0, 1), k = G.state === 'dive' ? 1 : 1 + 2.4 * Math.pow(born - 1, 3) + 1.4 * Math.pow(born - 1, 2), sel = wawi.lane === i; q.sel = damp(q.sel, sel ? 1 : 0, 12, dt); const x = S.tall ? 0 : (i - 1) * G.cs, cy = G.cy + (S.tall ? (1 - i) * G.rs : 0), z = -G.cardZ;
    q.g.position.set(x, cy + Math.sin(U.uTime.value * 1.8 + i) * 0.05 + (1 - k) * -5, z); q.g.scale.setScalar(Math.max(0.01, k) * (0.955 + 0.085 * q.sel)); q.g.rotation.set(0, S.tall ? 0 : -(i - 1) * 0.1, 0); q.g.visible = born > 0; if (G.state === 'dive') { if (sel) q.g.position.set(lerp(x, wawi.x, e), lerp(cy, 1.7, e), lerp(z, -1.2, e)); else q.g.position.y -= e * 6; }
    q.fm.color.set(sel ? C.aqua : '#3c6b84').multiplyScalar(sel ? 1.25 + 0.25 * Math.sin(U.uTime.value * 6) : 0.9); q.pm.color.setScalar(0.74 + 0.34 * q.sel);
  });
}
function fitCards() {
  if (!S || !cards.length || !G.camZ) return; const f = Math.tan(THREE.MathUtils.degToRad(G.bf) / 2), dc = S.tall ? 13 : 9.6; G.cardZ = dc - G.camZ; const vis = 2 * f * dc * S.cam.aspect; G.cs = Math.min(S.tall ? 3.75 : 4.7, vis * 0.325); G.cy = S.tall ? 5.1 : 2.9; G.cardLane = Math.min(2.4, G.cs * G.camZ / dc); const w = S.tall ? vis * 0.86 : G.cs * 0.945, h = w * (S.tall ? 0.25 : 0.66); G.rs = h * 1.15; const px = S.vh / (2 * f * dc) * S.dpr, k = [w, h, px].join(); if (cards.k === k) return; cards.k = k; const t = Math.min(...cards.map((q) => q.measure(w, h, px))); cards.forEach((q) => q.fit(w, h, px, t));
}
function light(dt) {
  const l = world.l, k = G.dark; U.uPower.value = 1 - k * 0.6; S.sun.intensity = damp(S.sun.intensity, l.sunI * (1 - k * 0.8), 6, dt); S.hemi.intensity = damp(S.hemi.intensity, l.hemi * (1 - k * 0.7), 6, dt); S.scene.environmentIntensity = l.env * (1 - k * 0.7); const f = G.fogK; S.scene.fog.near = l.fog[0] * (f < 0.9 ? f * 0.4 : 1); S.scene.fog.far = l.fog[1] * f; if (!G.seg) { G.fogT = 0; G.fogK = damp(G.fogK, 1, 2, dt); }
  S.post.u.desat.value = damp(S.post.u.desat.value, G.desat, 5, dt); const st = fx.streak.uniforms; st.vel.value = Math.abs(G.v); st.rain.value = 0; st.amt.value = G.state === 'launch' ? 0 : Math.max(0, (Math.abs(G.v) - 12) / 40);
}
let cp, cl;
function camera(dt, real) {
  const read = G.state === 'read', st = read ? G.pose : G.state, c = S.cam, tall = S.tall, dec = st === 'decide' || st === 'dive', cz = tall ? 8.6 : 6.4, cy = tall ? 4.3 : 3.5, bf = (G.bf = tall ? 74 : 56); G.camZ = cz; if (dec) fitCards(); let p, l, fov = bf, k = 6;
  if (st === 'intro' || st === 'load') { const a = 0.55 + Math.sin(U.uTime.value * 0.3) * 0.08; p = tall ? V3(1.6, 1.3, 7.4) : V3(-Math.sin(a) * 1.6 + 1.2, 1.35, 6.2); l = tall ? V3(0.4, 5.6, -20) : V3(-5.6, 8.2, -40); wawi.yawT = 0.35; fov = tall ? 62 : 46; k = 30; hero0(tall); }
  else if (st === 'launch' || st === 'outro') { const y = rk.body.position.y, z = rk.g.position.z, o = st === 'outro' && !tall ? 24 : 0, a = 0.35 + G.t * 0.03; p = V3(Math.sin(a) * 40, y * 0.92 + 13, z + Math.cos(a) * (tall ? 62 : 46)); l = V3(o, y + (tall ? (st === 'outro' ? -3 : 16) : 19), z); k = st === 'launch' ? 3.4 : 2; fov = tall ? 66 : 50; }
  else { const lx = wawi.x * (dec ? 0.12 : 0.6); p = V3(lx, cy + wawi.y * 0.14, cz); l = V3(lx * 0.8, dec ? 2.5 : 2.1, -8); if (st === 'verdict') { const z = read ? 1 : Math.min(1, G.t / 0.8), e = z * z * (3 - 2 * z), q = partAt(G.i); fov = lerp(bf, tall ? 40 : 26, e); l.lerp(V3(q.x, q.y - (tall ? 9 : 5.5), q.z), e); k = 14; } }
  cp ??= p.clone(); cl ??= l.clone(); if (G.cam0 !== (st === 'launch' || st === 'outro')) { G.cam0 = st === 'launch' || st === 'outro'; } const e = 1 - Math.exp(-k * real); cp.lerp(p, e); cl.lerp(l, e); c.position.copy(cp); c.lookAt(cl); c.rotation.z += -wawi.lean * 0.05 * (dec || G.cam0 ? 0 : 1); G.fov = damp(G.fov ?? fov, fov + (calm || dec || st !== 'seg' ? 0 : clamp((G.v - 10) * 1.2, 0, 8)), 6, real); c.fov = G.fov; c.updateProjectionMatrix();
  U.uBend.value.y = damp(U.uBend.value.y, ['launch', 'outro', 'intro'].includes(st) ? 0 : 0.0003, 2, dt); U.uBend.value.x = 0; const f = S.sun.position; S.sun.target.position.set(0, 0, G.cam0 ? rk.g.position.z : -8); S.sun.position.set(...world.l.dir).normalize().multiplyScalar(50).add(S.sun.target.position);
}
const hero0 = (tall) => { wawi.x = tall ? 1.2 : 1.6; };
// a test player: G.bot = list of the quality to pick at each gate
function bot() {
  const want = Array.isArray(G.bot) ? G.bot[G.i] : 'strong'; if (G.state === 'decide' && G.t > (G.botWait ?? 5)) { wawi.lane = G.call.opts.findIndex((o) => o[1] === want); if (G.t > (G.botWait ?? 5) + 0.7) dive(); } if (!['seg', 'tut'].includes(G.state)) return; const s = G.seg;
  const see = items.filter((i) => !i.dead && i.kind !== 'path' && i.g.visible && i.z < 0.5 && i.z > -Math.max(8, G.v * 0.85)); if (!see.length) return; const z = Math.max(...see.map((i) => i.z)), row = see.filter((i) => Math.abs(i.z - z) < 1.5);
  const ok = (i) => (s?.r.set ? !s.had.has(i.id) : s?.r.changes ? (i.id === 't') === (s.exp === 't') && !(i.id !== 't' && s.had.has(i.id)) : i.good), cost = [0, 1, 2].map((l) => row.reduce((c, i) => (i.lane !== l ? c : c + (i.token ? (ok(i) ? -5 : 3) : { block: 9, low: 1, high: 1 }[i.kind])), l === wawi.lane ? -0.1 : 0)); if (G.botBad && row[0].token) cost.forEach((_, i) => (cost[i] *= -1));
  const b = cost.indexOf(Math.min(...cost)); if (b !== wawi.lane) steer(b < wawi.lane ? 'left' : 'right'); const h = row.find((i) => i.lane === wawi.lane); if (h?.kind === 'low' && h.z > -G.v * 0.3 && wawi.y === 0) G.act('jump'); if (h?.kind === 'high' && h.z > -G.v * 0.28 && wawi.roll === 0) G.act('roll'); if (G.state === 'tut') G.did = STEPS[G.tut][1][0];
}
G.go = { decide, choose, finish, launch, begin, outro, verdict, start, setState }; G.x = () => ({ world, rk, wawi, items, cards, fx, snd });
boot().catch((e) => S?.fail ? S.fail(e) : console.error(e));
