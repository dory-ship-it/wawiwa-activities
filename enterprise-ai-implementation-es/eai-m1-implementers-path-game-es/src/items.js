// Things on the road: answers, files, settings, barriers. Plus the reviewer's drone, the answer cards and the finish arch.
import * as THREE from 'three';
import { Kit, kitMat, bend, slab, canvasTex, C, col } from './gfx.js';

export const LX = [-2.4, 0, 2.4];
let mat, geos = {}, faces = {}, words;
const basic = (map, o = {}) => bend(new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, ...o }), null, 'face');

function label(text, fg, bg, w = 512, h = 160) {
  const k = [text, fg, bg, w, h].join(); if (faces[k]) return faces[k];
  const t = canvasTex(w, h, (c) => {
    if (bg) { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, h * 0.24); c.fill(); }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = h * 0.62; do { c.font = `800 ${fs}px Inter, Arial, sans-serif`; fs -= 3; } while (c.measureText(text).width > w * 0.86 && fs > 12);
    c.fillText(text, w / 2, h * 0.54);
  });
  return (faces[k] = basic(t));
}
function glyph(kind, c1) { // drawn marks, no font needed
  const k = 'g' + kind + c1; if (faces[k]) return faces[k];
  const t = canvasTex(256, 256, (c) => {
    c.strokeStyle = c1; c.fillStyle = c1; c.lineWidth = 34; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    if (kind === 'ok') { c.moveTo(56, 134); c.lineTo(108, 186); c.lineTo(202, 76); c.stroke(); }
    else if (kind === 'no') { c.moveTo(70, 70); c.lineTo(186, 186); c.moveTo(186, 70); c.lineTo(70, 186); c.stroke(); }
    else if (kind === 'dots') { for (const x of [64, 128, 192]) { c.beginPath(); c.arc(x, 128, 20, 0, 7); c.fill(); } }
    else if (kind === 'arrow') { c.moveTo(128, 212); c.lineTo(128, 50); c.moveTo(58, 118); c.lineTo(128, 46); c.lineTo(198, 118); c.stroke(); }
    else if (kind === 'lock') { c.lineWidth = 24; c.arc(128, 104, 44, Math.PI, 0); c.lineTo(172, 130); c.moveTo(84, 104); c.lineTo(84, 130); c.stroke(); c.beginPath(); c.roundRect(58, 118, 140, 100, 18); c.fill(); }
    else if (kind === 'smile') { c.lineWidth = 20; c.arc(128, 128, 88, 0, 7); c.stroke(); c.beginPath(); c.arc(98, 108, 11, 0, 7); c.fill(); c.beginPath(); c.arc(158, 108, 11, 0, 7); c.fill(); c.beginPath(); c.arc(128, 128, 48, 0.4, 2.74); c.stroke(); }
    else { c.font = '900 210px Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kind, 128, 140); }
  });
  return (faces[k] = basic(t));
}
const plane = new THREE.PlaneGeometry(1, 1);

export function initItems(w) {
  words = w; mat = kitMat({ envMapIntensity: 0.8 });
  const G = (n, f) => { const k = new Kit(); f(k); geos[n] = k.build(); };
  const bubble = (c, rim, gl) => (k) => { k.rrect(1.5, 1.2, 0.36, 0.34, { c, gloss: 0.75, glow: gl }); k.rrect(1.66, 1.36, 0.42, 0.16, { p: [0, 0, -0.06], c: rim, glow: 1.5 }); k.cyl(0.02, 0.24, 0.5, { p: [-0.3, -0.74, 0], r: [0, 0, Math.PI - 0.35], c }, 10); };
  G('ansWait', bubble('#f7fafb', '#9db4bd', 0.15)); G('ansOk', bubble('#5fd0c2', C.aqua, 0.35)); G('ansNo', bubble('#ff5a48', C.red, 0.45));
  const folder = (c, rim) => (k) => { k.rrect(1.7, 1.25, 0.12, 0.1, { p: [0, 0, -0.1], c, ao: 0.2, gloss: 0.4 }); k.rrect(0.7, 0.4, 0.1, 0.1, { p: [-0.42, 0.62, -0.1], c, gloss: 0.4 }); k.rrect(1.5, 1.15, 0.05, 0.05, { p: [0.05, 0.12, -0.02], c: '#ffffff' }); k.rrect(1.7, 1.1, 0.12, 0.12, { p: [0, -0.08, 0.08], c, ao: 0.25, gloss: 0.5 }); k.rrect(1.84, 1.24, 0.16, 0.06, { p: [0, -0.06, -0.2], c: rim, glow: 1.3 }); };
  G('filePub', folder('#5fd0c2', C.aqua)); G('fileInt', folder('#3b86ad', '#5fb8e0')); G('fileConf', folder(C.red, C.red)); G('fileBlank', folder('#d8cdb8', '#b9ad95'));
  G('wall', (k) => { k.rrect(4.5, 3.1, 0.2, 0.5, { c: C.red, gloss: 0.5 }); k.rrect(1.8, 0.8, 0.16, 0.5, { p: [-1.2, 1.7, 0], c: C.red, gloss: 0.5 }); k.rrect(4.7, 3.3, 0.26, 0.2, { p: [0, 0, -0.2], c: '#ff6a50', glow: 1.4 }); });
  const gate = (c, rim) => (k) => { k.rrect(7.6, 3.1, 0.24, 0.5, { c, gloss: 0.5 }); k.rrect(7.85, 3.35, 0.3, 0.2, { p: [0, 0, -0.2], c: rim, glow: 1.4 }); };
  G('gateNew', gate(C.navyMid, '#9fc4d8')); G('gate', gate(C.red, '#ff6a50')); G('gateOk', gate(C.deep || '#2E6E76', C.aqua)); G('gateHalf', gate(C.navyMid, '#ffffff'));
  G('set', (k) => { k.rrect(1.5, 0.78, 0.38, 0.26, { c: C.navy, gloss: 0.7 }); k.rrect(1.36, 0.64, 0.31, 0.1, { p: [0, 0, 0.12], c: C.aqua, glow: 1.3 }); k.cyl(0.28, 0.28, 0.2, { p: [0.34, 0, 0.2], r: [Math.PI / 2, 0, 0], c: '#ffffff', gloss: 0.8 }, 24); });
  G('orb', (k) => { k.cyl(0.62, 0.62, 0.2, { r: [Math.PI / 2, 0, 0], c: C.teal, gloss: 0.85, glow: 0.3 }, 32); k.torus(0.62, 0.09, { c: '#ffffff', glow: 1.0 }); });
  G('orbQ', (k) => { k.cyl(0.62, 0.62, 0.2, { r: [Math.PI / 2, 0, 0], c: '#8fa3ab', gloss: 0.5 }, 32); k.torus(0.62, 0.09, { c: '#b7c6cc', glow: 0.2 }); });
  G('low', (k) => { for (const s of [-0.85, 0.85]) k.box(0.16, 0.95, 0.5, { p: [s, 0.48, 0], c: C.navy, gloss: 0.6 }); k.box(2.15, 0.52, 0.22, { p: [0, 0.68, 0], c: C.mist, bev: 0.08 }); for (let i = 0; i < 4; i++) k.box(0.26, 0.5, 0.25, { p: [-0.78 + i * 0.52, 0.68, 0], r: [0, 0, 0], c: C.red, bev: 0.02, glow: 0.5 }); for (const s of [-0.85, 0.85]) k.soft(0.13, { p: [s, 1.06, 0], c: '#ffffff', glow: 3 }); });
  G('high', (k) => { for (const s of [-1.08, 1.08]) k.box(0.18, 3.2, 0.3, { p: [s, 1.6, 0], c: C.navy, gloss: 0.6 }); k.box(2.4, 1.5, 0.4, { p: [0, 2.15, 0], c: C.mist, bev: 0.1, gloss: 0.5 }); for (let i = 0; i < 4; i++) k.box(0.2, 1.9, 0.42, { p: [-0.8 + i * 0.55, 2.15, 0], r: [0, 0, -0.6], s: [1, 0.78, 1], c: C.navy, bev: 0.02 }); k.box(2.3, 0.08, 0.44, { p: [0, 1.38, 0], c: C.red, glow: 3 }); });
  G('block', (k) => { k.box(2.1, 2.5, 1.5, { p: [0, 1.25, 0], c: C.navyMid, bev: 0.16, gloss: 0.5 }); k.box(1.7, 2.1, 0.1, { p: [0, 1.25, 0.74], c: '#163a52', bev: 0.05 }); for (const a of [0.78, -0.78]) k.box(0.3, 2.1, 0.08, { p: [0, 1.25, 0.82], r: [0, 0, a], c: C.red, glow: 1.8 }); k.box(2.14, 0.1, 1.54, { p: [0, 2.42, 0], c: C.red, glow: 1.4 }); });
  G('sign', (k) => { k.rrect(2.3, 2.3, 0.4, 0.2, { c: '#0f3c4a', gloss: 0.7 }); k.rrect(2.5, 2.5, 0.46, 0.1, { p: [0, 0, -0.06], c: C.aqua, glow: 2 }); });
  G('signBad', (k) => { k.rrect(2.3, 2.3, 0.4, 0.2, { c: '#4a1512', gloss: 0.7 }); k.rrect(2.5, 2.5, 0.46, 0.1, { p: [0, 0, -0.06], c: C.red, glow: 2 }); });
  G('drone', (k) => { k.cyl(0.62, 0.62, 0.16, { r: [Math.PI / 2, 0, 0], c: '#f5f7f8', gloss: 0.8 }, 36); k.torus(0.64, 0.07, { p: [0, 0, 0.05], c: C.aqua, glow: 2 }); for (const s of [-1, 1]) { k.box(0.5, 0.08, 0.14, { p: [s * 0.82, 0.12, 0], c: C.navy, gloss: 0.7 }); k.torus(0.24, 0.045, { p: [s * 1.16, 0.14, 0], r: [Math.PI / 2, 0, 0], c: '#f5f7f8', gloss: 0.8 }); k.cyl(0.2, 0.2, 0.02, { p: [s * 1.16, 0.14, 0], c: C.aqua, glow: 0.8 }, 20); } });
  G('vbox', (k) => { k.box(2.3, 1.1, 2.2, { c: '#10202a', bev: 0.2, gloss: 0.85 }); k.box(2.34, 0.08, 2.24, { p: [0, -0.2, 0], c: C.aqua, glow: 2.2 }); for (const x of [-1, 1]) for (const z of [-0.8, 0.8]) { k.torus(0.42, 0.07, { p: [x * 1.55, 0.35, z], r: [Math.PI / 2, 0, 0], c: C.trim, gloss: 0.7 }); k.cyl(0.36, 0.36, 0.02, { p: [x * 1.55, 0.35, z], c: '#ffe2a0', glow: 0.7 }, 20); } });
  G('arch', (k) => { for (const s of [-1, 1]) { k.box(1.3, 8.4, 1.3, { p: [s * 5.3, 4.1, 0], c: '#f5f7f8', bev: 0.3, gloss: 0.8 }); k.box(0.2, 7.6, 0.1, { p: [s * 5.3, 4.1, 0.68], c: C.aqua, glow: 2.2 }); k.torus(1.0, 0.16, { p: [s * 5.3, 8.8, 0], c: C.trim, gloss: 0.8 }); k.soft(0.6, { p: [s * 5.3, 8.8, 0], c: C.aqua, glow: 1.8 }); } k.rrect(10.6, 2.3, 0.6, 1, { p: [0, 7.6, 0], c: C.navy, gloss: 0.8 }); k.rrect(10.9, 2.6, 0.7, 0.6, { p: [0, 7.6, -0.1], c: C.aqua, glow: 1.1 }); });
  for (const n of ['ok', 'no', 'dots', 'arrow', 'lock', 'smile', '?', '+1']) glyph(n, '#fff');
}

const FACE = {
  ansWait: ['dots', '#5c7480', 1, 0.2], ansOk: ['ok', '#ffffff', 1, 0.2], ansNo: ['no', '#ffffff', 1, 0.2], orb: ['+1', '#5a3a00', 0.8, 0.13], orbQ: ['?', '#2b3d46', 0.85, 0.13], sign: ['arrow', '#9ffcf0', 1.8, 0.13], signBad: ['no', '#ffd9d4', 1.8, 0.13],
};
const TAG = { filePub: ['public', '#0f5f58'], fileInt: ['internal', '#123f58'], fileConf: ['confidential', '#a81208'] };

export class Item {
  constructor(kind, lane, at, o = {}) {
    Object.assign(this, { lane, at, dead: false, t: Math.random() * 6 }, o); // the phase of the bob only
    this.g = new THREE.Group(); this.body = new THREE.Mesh(undefined, mat); this.body.castShadow = true; this.face = new THREE.Mesh(plane, null); this.tag = new THREE.Mesh(plane, null); this.body.frustumCulled = this.face.frustumCulled = this.tag.frustumCulled = false; this.face.renderOrder = this.tag.renderOrder = 2;
    this.g.add(this.body, this.face, this.tag); this.set(kind); this.pop = 0;
  }
  set(kind) {
    this.kind = kind; this.body.geometry = geos[kind];
    const f = FACE[kind], t = TAG[kind]; this.face.visible = !!f; this.tag.visible = !!t || !!this.word;
    if (f) { this.face.material = glyph(f[0], f[1]); this.face.scale.set(f[2], f[2], 1); this.face.position.set(0, 0, f[3]); }
    if (t) { this.tag.material = label(words.tags[t[0]], '#ffffff', t[1], 640, 180); this.tag.scale.set(1.62, 0.46, 1); this.tag.position.set(0, -0.08, 0.16); if (kind === 'fileConf') { this.face.visible = true; this.face.material = glyph('lock', '#fff'); this.face.scale.set(0.42, 0.42, 1); this.face.position.set(-0.42, 0.62, -0.02); } }
    if (kind === 'fileBlank') { this.face.visible = true; this.face.material = glyph('?', '#8d816a'); this.face.scale.set(0.8, 0.8, 1); this.face.position.set(0, -0.08, 0.16); }
    if (this.word && this.plate) { const p = { set: [2.3, 0.56, 0.78, 0.2], low: [2.05, 0.5, 0.7, 0.2], high: [2.2, 0.54, 2.2, 0.27] }[this.plate]; this.tag.material = label(this.word, '#ffffff', '#0c2233', 640, 156); this.tag.scale.set(p[0], p[1], 1); this.tag.position.set(0, p[2], p[3]); }
    else if (this.word) { this.tag.material = label(this.word, this.wc || '#ffffff', null, 768, 200); this.tag.scale.set(4, 1.04, 1); this.tag.position.set(0, this.wy || 0, 0.3); }
    this.solid = ['low', 'high', 'block', 'wall'].includes(kind);
  }
  update(dt, D) {
    this.t += dt; this.pop = Math.min(1, this.pop + dt * 3);
    const z = (this.z = D - this.at), e = this.pop < 1 ? 1 + 2.2 * Math.pow(this.pop - 1, 3) + 1.2 * Math.pow(this.pop - 1, 2) : 1;
    const flat = this.kind === 'wall' || this.kind.startsWith('gate'); const y = flat ? 1.75 : this.kind.startsWith('sign') ? 3.9 : this.solid ? 0.12 : (this.y ?? 1.15) + Math.sin(this.t * 2.6) * 0.08;
    this.g.position.set(this.x ?? LX[this.lane], y, z); this.g.scale.setScalar(Math.max(0.01, e) * (this.scale || 1));
    if (this.kind.startsWith('sign')) this.g.visible = z < -3.5; if (this.glass) this.g.visible = z < 0.5;
    if (!this.solid && !flat && !this.kind.startsWith('sign')) this.g.rotation.y = Math.sin(this.t * 1.7) * 0.22;
  }
}

export function makeDrone(tex) {
  const g = new THREE.Group(), b = new THREE.Mesh(geos.drone, mat), f = new THREE.Mesh(new THREE.CircleGeometry(0.58, 36), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); f.position.z = 0.1; b.castShadow = true;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.3, 1, 10, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col(C.aqua).multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  g.add(b, f); g.userData.beam = beam; return g;
}
export const vendorBox = () => { const g = new THREE.Group(), b = new THREE.Mesh(geos.vbox, mat), t = new THREE.Mesh(plane, label(words.tags.vendorDrive, '#ffffff', null, 1024, 160)); t.scale.set(2.2, 0.34, 1); t.position.set(0, 0.12, 1.13); g.add(b, t); return g; };
export const makeArch = () => { const g = new THREE.Group(), b = new THREE.Mesh(geos.arch, mat), t = new THREE.Mesh(plane, label(words.tags.golive, '#ffffff', null, 1024, 220)); b.castShadow = true; b.frustumCulled = t.frustumCulled = false; t.scale.set(9, 1.93, 1); t.position.set(0, 7.6, 0.56); g.add(b, t); return g; };

// ---------- answer cards ----------
export class Card {
  constructor(text, lane, blocked) {
    this.text = text; this.lane = lane; this.blocked = blocked; this.g = new THREE.Group(); this.sel = 0; this.pop = 0; this.key = '';
    this.fm = bend(new THREE.MeshBasicMaterial({ toneMapped: false }), null, 'frame'); this.frame = new THREE.Mesh(undefined, this.fm); this.pm = bend(new THREE.MeshBasicMaterial({ toneMapped: false }), null, 'cardface'); this.panel = new THREE.Mesh(plane, this.pm); this.g.add(this.frame, this.panel); this.frame.frustumCulled = this.panel.frustumCulled = false;
  }
  // the largest type that fits; the three cards of one gate share the smallest of the three
  lines(c, fs, mw) { c.font = `800 ${fs}px Inter, Arial, sans-serif`; const out = []; let l = '', wide = false; for (const x of this.text.replace(/(\w+-\w+-)(?=\w{5})/g, '$1 ').split(' ')) { if (c.measureText(x).width > mw) wide = true; const n = l ? l + (l.endsWith('-') ? '' : ' ') + x : x; if (c.measureText(n).width > mw) { out.push(l); l = x; } else l = n; } out.push(l); out.wide = wide; return out; }
  dims(w, h, pxm) { const W = Math.min(1024, Math.max(256, Math.round(w * pxm * 1.5))); return [W, Math.round(W * h / w)]; }
  measure(w, h, pxm) { const [W, H] = this.dims(w, h, pxm), c = (Card.pen ??= document.createElement('canvas').getContext('2d')); let fs = W * 0.16; for (; fs > 10; fs -= 1) { const l = this.lines(c, fs, W * 0.86); if (!l.wide && l.length * fs * 1.12 <= H * 0.84) break; } return fs; }
  fit(w, h, pxm, fs) { // redraw the text for this size on screen
    const key = [w.toFixed(2), h.toFixed(2), Math.round(pxm)].join(); if (key === this.key) return; this.key = key; this.w = w; this.h = h;
    this.frame.geometry.dispose(); this.frame.geometry = slab(w, h, Math.min(w, h) * 0.13, 0.22); const [W, H] = this.dims(w, h, pxm); this.fontPx = fs / W * w * pxm;
    this.pm.map?.dispose();
    this.pm.map = canvasTex(W, H, (c) => {
      const m = W * 0.035, R = Math.min(W, H) * 0.11; c.fillStyle = '#0a2433'; c.fillRect(0, 0, W, H); c.fillStyle = this.blocked ? C.red : '#ffffff'; c.beginPath(); c.roundRect(m, m, W - 2 * m, H - 2 * m, R); c.fill();
      c.fillStyle = this.blocked ? '#fff' : C.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = this.lines(c, fs, W * 0.86); l.forEach((x, i) => c.fillText(x, W / 2, H / 2 + (i - (l.length - 1) / 2) * fs * 1.12 + fs * 0.04));
    });
    this.pm.needsUpdate = true; this.panel.scale.set(w * 0.965, h * 0.965, 1); this.panel.position.z = 0.118;
  }
}
export { words as itemWords, glyph };
