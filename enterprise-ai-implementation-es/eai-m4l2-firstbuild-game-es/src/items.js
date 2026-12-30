// Things on the bridge: word tokens, barriers, the drawn plan. And the three answer cards.
import * as THREE from 'three';
import { Kit, kitMat, bend, slab, canvasTex, C } from '../engine/src/gfx.js';
export const LX = [-2.5, 0, 2.5], FONT = 'Inter, JP, Arial, sans-serif';
const plane = new THREE.PlaneGeometry(1, 1), geos = {}, faces = {}; let mat;

// words on a canvas, as large as they fit; "\n" is a fixed break, Japanese without breaks splits by character count
export function lines(c, t, w, h, start, wt = 800, lh = 1.14) {
  const jp = /[ぁ-んァ-ヶ一-龯]/.test(t), src = t.split('\n'); let f = start, L;
  for (; f > 9; f--) { c.font = `${wt} ${f}px ${FONT}`; L = []; let bad = false; for (const s of src) { if (jp) { L.push(s); if (c.measureText(s).width > w) bad = true; continue; } let l = ''; for (const x of s.split(' ')) { if (c.measureText(x).width > w) bad = true; const n = l ? l + ' ' + x : x; if (l && c.measureText(n).width > w) { L.push(l); l = x; } else l = n; } L.push(l); } if (!bad && L.length * f * lh <= h) break; }
  return { f, L, lh };
}
export function write(c, t, x, y, w, h, start, color, wt) { const r = lines(c, t, w, h, start, wt); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; r.L.forEach((l, i) => c.fillText(l, x, y + (i - (r.L.length - 1) / 2) * r.f * r.lh + r.f * 0.04)); return r.f; }
export const basic = (map, o = {}) => bend(new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, ...o }), null, 'face');
export function face(t, color = '#fff', w = 512, h = 256, max = 0.42) { const k = [t, color, w, h, max].join('|'); return (faces[k] ??= basic(canvasTex(w, h, (c) => write(c, t, w / 2, h / 2, w * 0.92, h * 0.9, h * max, color)))); }

export function initItems() {
  mat = kitMat({ envMapIntensity: 0.8 }); const G = (n, f) => { const k = new Kit(); f(k); geos[n] = k.build(); }, P = Math.PI;
  const tok = (body, rim) => (k) => { k.rrect(2.2, 1.3, 0.3, 0.26, { c: body, gloss: 0.75 }); k.rrect(2.34, 1.44, 0.35, 0.14, { p: [0, 0, -0.05], c: rim, glow: 1.5 }); };
  G('tok', tok('#f7fafb', C.aqua)); G('ok', tok('#2fae9f', C.aqua)); G('bad', tok(C.red, '#ff7a5a')); G('was', tok('#8fa3ab', '#6d838d')); G('guess', tok('#dbe5ea', C.half));
  G('low', (k) => { for (const s of [-0.9, 0.9]) k.box(0.16, 0.95, 0.5, { p: [s, 0.48, 0], c: C.navy, gloss: 0.6 }); k.box(2.25, 0.52, 0.22, { p: [0, 0.68, 0], c: C.mist, bev: 0.08 }); for (let i = 0; i < 4; i++) k.box(0.26, 0.5, 0.25, { p: [-0.8 + i * 0.53, 0.68, 0], c: C.red, bev: 0.02, glow: 0.5 }); for (const s of [-0.9, 0.9]) k.soft(0.13, { p: [s, 1.06, 0], c: '#ffffff', glow: 3 }); });
  G('high', (k) => { for (const s of [-1.1, 1.1]) k.box(0.18, 3.2, 0.3, { p: [s, 1.6, 0], c: C.navy, gloss: 0.6 }); k.box(2.45, 1.5, 0.4, { p: [0, 2.15, 0], c: C.mist, bev: 0.1, gloss: 0.5 }); for (let i = 0; i < 4; i++) k.box(0.2, 1.9, 0.42, { p: [-0.8 + i * 0.55, 2.15, 0], r: [0, 0, -0.6], s: [1, 0.78, 1], c: C.navy, bev: 0.02 }); k.box(2.35, 0.08, 0.44, { p: [0, 1.38, 0], c: C.red, glow: 3 }); });
  G('block', (k) => { k.box(2.2, 2.3, 1.4, { p: [0, 1.15, 0], c: C.navyMid, bev: 0.16, gloss: 0.5 }); k.box(1.9, 1.96, 0.1, { p: [0, 1.15, 0.7], c: '#163a52', bev: 0.05 }); k.box(2.24, 0.1, 1.44, { p: [0, 2.2, 0], c: C.red, glow: 1.6 }); k.box(2.24, 0.1, 1.44, { p: [0, 0.12, 0], c: C.red, glow: 1.6 }); });
  G('path', (k) => { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(0.95, 0.03, 0.2, { p: [s * 0.36, 0, i * 3.2], r: [0, s * 0.62, 0], c: C.aqua, glow: 1.7, plain: true }); });
}
const COL = { tok: C.ink, guess: C.navyMid, ok: '#ffffff', bad: '#ffffff', was: '#ffffff' };

export class Item {
  constructor(kind, lane, at, o = {}) {
    Object.assign(this, { lane, at, dead: false, t: at % 6, pop: 0 }, o); this.g = new THREE.Group(); this.body = new THREE.Mesh(undefined, mat); this.body.castShadow = kind !== 'path'; this.face = new THREE.Mesh(plane, null); this.body.frustumCulled = this.face.frustumCulled = false; this.face.renderOrder = 2; this.g.add(this.body, this.face); this.set(kind);
  }
  set(kind) {
    this.kind = kind; this.body.geometry = geos[kind]; this.solid = ['low', 'high', 'block'].includes(kind); this.token = kind in COL; this.face.visible = true;
    if (this.token) { this.face.material = face(this.word, COL[kind]); this.face.scale.set(2.1, 1.05, 1); this.face.position.set(0, 0, 0.16); }
    else if (kind === 'block') { this.face.material = this.word ? face(this.word, '#ffffff', 512, 256, 0.36) : face('✕', '#ff5a48', 256, 256, 0.9); this.word ? this.face.scale.set(1.8, 0.9, 1) : this.face.scale.set(1.3, 1.3, 1); this.face.position.set(0, 1.15, 0.78); }
    else this.face.visible = false;
  }
  update(dt, D) {
    this.t += dt; const z = (this.z = D - this.at); if (this.late && z < -this.late) { this.g.visible = false; return; }
    if (this.late && !this.g.visible && !this.dead) { this.g.visible = true; this.pop = 0; } this.pop = Math.min(1, this.pop + dt * 3.4); const e = 1 + 2.2 * Math.pow(this.pop - 1, 3) + 1.2 * Math.pow(this.pop - 1, 2);
    this.g.position.set(LX[this.lane], this.token ? 1.25 + Math.sin(this.t * 2.6) * 0.07 : 0.1, z); this.g.scale.setScalar(Math.max(0.01, e)); if (this.kind === 'path') this.g.scale.set(1, 1, 1);
  }
}

// a wide, low card: the phrases of the text go on two lines of about the same length
const two = (t) => { const p = t.split('\n'); if (p.length < 3) return t; let b = 1, d = 1e9; for (let i = 1; i < p.length; i++) { const x = Math.abs(p.slice(0, i).join('').length - p.slice(i).join('').length); if (x < d) { d = x; b = i; } } return p.slice(0, b).join('') + '\n' + p.slice(b).join(''); };
export class Card {
  constructor(text, lane) { this.text = text; this.lane = lane; this.g = new THREE.Group(); this.sel = 0; this.key = ''; this.fm = bend(new THREE.MeshBasicMaterial({ toneMapped: false }), null, 'frame'); this.frame = new THREE.Mesh(undefined, this.fm); this.pm = bend(new THREE.MeshBasicMaterial({ toneMapped: false }), null, 'cardface'); this.panel = new THREE.Mesh(plane, this.pm); this.g.add(this.frame, this.panel); this.frame.frustumCulled = this.panel.frustumCulled = false; }
  measure(w, h, pxm) { const W = Math.min(1024, Math.max(256, Math.round(w * pxm * 1.5))), H = Math.round(W * h / w), c = (Card.c ??= document.createElement('canvas').getContext('2d')); return lines(c, h < w * 0.4 ? two(this.text) : this.text, W * 0.86, H * 0.84, W * 0.17).f; }
  fit(w, h, pxm, f) { // redraw the text for this size on screen; the three cards share one type size
    const key = [w.toFixed(2), h.toFixed(2), Math.round(pxm), f].join(); if (key === this.key) return; this.key = key; this.frame.geometry.dispose(); this.frame.geometry = slab(w, h, Math.min(w, h) * 0.13, 0.22);
    const W = Math.min(1024, Math.max(256, Math.round(w * pxm * 1.5))), H = Math.round(W * h / w); this.pm.map?.dispose(); this.px = f / W * w * pxm;
    this.pm.map = canvasTex(W, H, (c) => { const m = W * 0.035; c.fillStyle = '#0a2433'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(m, m, W - 2 * m, H - 2 * m, Math.min(W, H) * 0.11); c.fill(); write(c, h < w * 0.4 ? two(this.text) : this.text, W / 2, H / 2, W * 0.86, H * 0.84, f, C.ink); });
    this.pm.needsUpdate = true; this.panel.scale.set(w * 0.965, h * 0.965, 1); this.panel.position.z = 0.118;
  }
}
