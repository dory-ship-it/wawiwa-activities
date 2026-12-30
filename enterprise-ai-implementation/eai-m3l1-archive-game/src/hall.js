// The hall: a round library in warm light, four doors for the four levels, and the AI above them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, kitMat, canvasTex, C, U, col, rnd, pick, reseed, slab } from '../engine/src/gfx.js';
const P = Math.PI;
export const LC = ['#eef3f4', C.teal, C.navyMid, C.red]; // from open to closed: public, internal, confidential, restricted
export const LT = [C.ink, C.deep, C.navyMid, '#c21a10']; // the same four as text on white
export const DOOR = [[-7.5, -7.6, 0.3], [-2.55, -8.9, 0.09], [2.55, -8.9, -0.09], [7.5, -7.6, -0.3]]; // x, z, turn
export const PAD = DOOR.map(([x, z, r]) => [x + Math.sin(r) * 3.3, z + Math.cos(r) * 3.3]);
export const LOOK = { top: '#f7d9a8', mid: '#ffe6bd', hor: '#ffcf8e', fogC: '#d9a56c', sunC: '#fff0cf', sunD: [-0.5, 0.75, 0.4], dir: [-0.62, 1, 0.42], sunI: 2.9, sunL: '#ffe9cc', amb: '#e4eef2', gnd: '#8f6a4e', hemi: 1.15, env: 0.5, fog: [26, 70], expo: 0.86, cloud: 0, stars: 0 };

function floorTex() { // herringbone oak, drawn plank by plank
  return canvasTex(1024, 1024, (c, W) => {
    reseed(77); c.fillStyle = '#7d5a40'; c.fillRect(0, 0, W, W); const a = 64, n = 3, L = a * n, tones = ['#b98d68', '#ad805c', '#c49a76', '#a37654', '#cba685'];
    const plank = (x, y, w, h) => { for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { if (x + ox > W || y + oy > W || x + ox + w < 0 || y + oy + h < 0) continue; c.fillRect(x + ox + 1.2, y + oy + 1.2, w - 2.4, h - 2.4); c.globalAlpha = 0.1; const f = c.fillStyle; c.fillStyle = '#5a341a'; for (let i = 0; i < 3; i++) w > h ? c.fillRect(x + ox + 4, y + oy + 10 + i * 17, w - 8, 2) : c.fillRect(x + ox + 10 + i * 17, y + oy + 4, 2, h - 8); c.globalAlpha = 1; c.fillStyle = f; } };
    for (let j = -8; j < 24; j++) for (let i = -4; i < 12; i++) { const x = (i * 2 * L + j * a) % (W * 3), y = j * a; const k = Math.abs(i * 7 + j * 3); c.fillStyle = tones[k % 5]; plank(i * L * 2 + j * a, y, L, a); c.fillStyle = tones[(k + 2) % 5]; plank(i * L * 2 + j * a - a, y, a, L); void x; }
  });
}
const signTex = (t, h, c1) => canvasTex(1024, 384, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eef2f2'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = c1; c.fillRect(0, 0, W, 30);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = LT[LC.indexOf(c1)];
  let f = 150; do { c.font = `900 ${f}px Inter, sans-serif`; f -= 4; } while (c.measureText(t).width > W * 0.9); c.fillText(t, W / 2, 165); f = 64; do { c.font = `700 ${f}px Inter, sans-serif`; f -= 2; } while (c.measureText(h).width > W * 0.92); c.fillStyle = C.ink; c.fillText(h, W / 2, 305);
});

export class Hall {
  constructor(scene, W) {
    this.scene = scene; this.mat = kitMat({ envMapIntensity: 0.8 }); this.doors = []; this.pads = []; this.lamps = []; this.fill = [0, 0, 0, 0];
    const add = (g, m = this.mat, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = o.cast ?? true; x.receiveShadow = true; (o.to || scene).add(x); return x; }; this.add = add;
    // floor
    const t = floorTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(24, 64).rotateX(-P / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0, envMapIntensity: 0.55 })); fl.receiveShadow = true; scene.add(fl);
    const k = new Kit(); reseed(31);
    for (const [r, w, c] of [[10.6, 0.09, C.deep], [10.25, 0.03, C.deep], [2.3, 0.05, C.deep]]) k.torus(r, w, { p: [0, 0.0, -0.4], r: [P / 2, 0, 0], s: [1, 1, 0.12], c, gloss: 0.75 }, P * 2, 96);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * P; k.add(new THREE.CircleGeometry(i % 2 ? 1.1 : 1.9, 3, 0, P * 2), { p: [Math.sin(a) * 1.05, 0.006, -0.4 + Math.cos(a) * 1.05], r: [-P / 2, 0, a + P / 2], s: [1, 0.16, 1], c: i % 2 ? C.teal : C.deep, ao: 0, gloss: 0.6 }); }
    // the round wall: shelves full of books between pale columns, two floors high
    const fol = ['#c43a2c', '#2E6E76', '#f3e8d2', '#255777', '#dfe7ea', '#5AB3AA', '#f3e8d2', '#7b4a2c', '#173a50'], R0 = 13.6;
    const seg = (a, w, y, h, open) => {
      const M = (x, yy, z) => { const X = R0 * Math.sin(a) + Math.cos(a) * x - Math.sin(a) * z, Z = -0.6 - R0 * Math.cos(a) + Math.sin(a) * x + Math.cos(a) * z; return [X, yy, Z]; }, r = [0, -a, 0];
      k.box(w, h, 0.35, { p: M(0, y + h / 2, -0.75), r, c: '#6b4327', ao: 0.3 });
      if (open) return; const rows = Math.floor(h / 1.02);
      for (let i = 0; i <= rows; i++) k.box(w, 0.09, 0.85, { p: M(0, y + 0.06 + i * 1.02, -0.2), r, c: '#8d5b36', gloss: 0.4, ao: 0 });
      for (const s of [-1, 1]) k.box(0.12, h, 0.88, { p: M(s * w / 2, y + h / 2, -0.2), r, c: '#7a4d2d', ao: 0.2 });
      for (let i = 0; i < rows; i++) { let x = -w / 2 + 0.12; while (x < w / 2 - 0.3) { if (rnd() < 0.07) { x += rnd(0.2, 0.5); continue; } const b = rnd(0.13, 0.27), hh = rnd(0.62, 0.9); k.box(b * 0.92, hh, 0.52, { p: M(x + b / 2, y + 0.1 + i * 1.02 + hh / 2, -0.12), r: [0, -a, rnd() < 0.06 ? 0.14 : 0], c: pick(fol), plain: true, ao: 0.45, gloss: 0.3 }); x += b; } }
    };
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (0.98 + i * 0.36); seg(a, 4.4, 0, 5.2); seg(a, 4.4, 5.9, 5.2); }
    for (let i = 0; i < 7; i++) seg(-0.99 + i * 0.33 + 0, 4.3, 5.9, 5.2);
    const at = (a, r, y) => [r * Math.sin(a), y, -0.6 - r * Math.cos(a)];
    for (let i = -7; i <= 7; i++) { const a = i * 0.36 + (i ? 0 : 0); if (Math.abs(i) < 3 && i !== 0 && Math.abs(i) !== 2) continue; if (Math.abs(i) < 3) continue; const p = at(a - Math.sign(i) * 0.1, 12.9, 0); k.cyl(0.24, 0.28, 11, { p: [p[0], 5.5, p[2]], c: '#fbf3e4', gloss: 0.5 }, 18); k.cyl(0.4, 0.34, 0.35, { p: [p[0], 5.2, p[2]], c: C.trim, gloss: 0.7 }, 18); k.cyl(0.36, 0.44, 0.4, { p: [p[0], 0.2, p[2]], c: C.trim, gloss: 0.7 }, 18); }
    // gallery with a rail
    k.torus(12.75, 0.32, { p: [0, 5.6, -0.6], r: [P / 2, 0, 0], s: [1, 1, 0.6], c: '#fbf3e4', gloss: 0.5 }, P * 2, 90); k.torus(12.5, 0.05, { p: [0, 6.55, -0.6], r: [P / 2, 0, 0], c: C.trim, gloss: 0.8 }, P * 2, 90); k.torus(12.46, 0.035, { p: [0, 5.52, -0.6], r: [P / 2, 0, 0], c: '#ffdca0', glow: 2.2 }, P * 2, 90);
    for (let i = 0; i < 80; i++) { const p = at(i / 80 * 2 * P, 12.5, 6.1); k.box(0.05, 0.9, 0.05, { p, c: C.trim, gloss: 0.7, plain: true }); }
    // plants, reading lamps, ladders at the edges
    for (const s of [-1, 1]) { const x = s * 10.9, z = 1.4; k.cyl(0.62, 0.46, 0.85, { p: [x, 0.42, z], c: '#fbf3e4', gloss: 0.6 }, 24); for (let i = 0; i < 16; i++) { const a = i * 2.4, l = 0.7 + (i % 4) * 0.22; k.soft(0.3, { p: [x + Math.cos(a) * l * 0.6, 1.15 + (i % 5) * 0.27, z + Math.sin(a) * l * 0.6], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], s: [0.42, 1.7, 0.16], c: i % 3 ? '#2f8a6f' : '#5ab38a', gloss: 0.35 }); }
      const L = at(s * 1.52, 12.55, 0); for (const o of [-0.35, 0.35]) k.box(0.08, 5.8, 0.08, { p: [L[0], 2.8, L[2] + o], r: [0, 0, s * 0.12], c: C.trim, gloss: 0.7 }); for (let q = 0; q < 9; q++) k.box(0.06, 0.06, 0.7, { p: [L[0] + s * (q * 0.075 - 0.3), 0.5 + q * 0.62, L[2]], c: C.trim, gloss: 0.7 }); }
    // back wall round the doors
    DOOR.forEach(([x, z, r], i) => {
      const M = (a, y, b) => [x + Math.cos(r) * a + Math.sin(r) * b, y, z - Math.sin(r) * a + Math.cos(r) * b], R = [0, r, 0], c = LC[i];
      for (const s of [-1, 1]) { k.box(0.75, 4.1, 1.1, { p: M(s * 2.05, 2.05, -0.3), r: R, c: '#fbf3e4', gloss: 0.45, bev: 0.08 }); k.box(0.1, 3.5, 0.08, { p: M(s * 1.72, 1.85, 0.27), r: R, c, glow: 1.5 }); }
      k.box(4.85, 0.8, 1.15, { p: M(0, 4.35, -0.3), r: R, c: '#fbf3e4', gloss: 0.45, bev: 0.08 }); k.box(3.5, 0.1, 0.08, { p: M(0, 3.66, 0.27), r: R, c, glow: 1.5 });
      k.rrect(4.3, 1.62, 0.16, 0.16, { p: M(0, 4.62, 0.42), r: [-0.12, r, 0], c: C.navy, gloss: 0.6 });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(4.08, 1.53), new THREE.MeshBasicMaterial({ map: signTex(W.levels[i].name, W.levels[i].hint, c), toneMapped: false })); s.material.color.setScalar(0.86); s.position.set(...M(0, 4.62, 0.52)); s.rotation.set(-0.12, r, 0, 'YXZ'); scene.add(s);
      // the inside of each door
      if (i === 0) { k.add(new THREE.PlaneGeometry(4.2, 4), { p: M(0, 1.9, -2.2), r: R, c: '#bfeaf0', glow: 1.05, ao: 0.1 }); k.box(4, 0.1, 2.4, { p: M(0, 0.0, -1.2), r: R, c: '#8ac48a', ao: 0 }); for (const s2 of [-1, 1]) { k.ball(0.55, { p: M(s2 * 1.25, 1.0, -1.7), c: '#3f9a6f', gloss: 0.2 }); k.ball(0.4, { p: M(s2 * 0.95, 0.5, -1.4), c: '#69b98a', gloss: 0.2 }); } }
      else { k.box(4, 4, 0.2, { p: M(0, 1.9, -2.5), r: R, c: ['', '#e9f1f5', '#14303f', '#33201e'][i], ao: 0.4 }); for (const s2 of [-1, 1]) k.box(0.2, 4, 2, { p: M(s2 * 1.75, 1.9, -1.5), r: R, c: ['', '#d5e4ec', '#1a3a4d', '#3e2624'][i], ao: 0.4 }); k.box(3.4, 0.06, 2.2, { p: M(0, 0.0, -1.3), r: R, c: ['', '#9fd0ca', '#24506b', '#5a2f2a'][i], ao: 0 }); for (let y = 0; y < 3; y++) k.box(3.2, 0.08, 0.6, { p: M(0, 0.9 + y * 0.95, -2.1), r: R, c, glow: 0.35 }); k.box(1.6, 0.06, 0.4, { p: M(0, 3.5, -1.3), r: R, c: '#ffe2ae', glow: 2.6 }); }
      // the doors themselves: glass, office gates, a locked cabinet, a vault
      const D = [], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
      const leaf = (f, px, kind) => { const kk = new Kit(); f(kk); const m = add(kk.build(), this.mat, { to: g }); m.position.set(px, 0, 0); m.frustumCulled = false; D.push({ m, px, kind }); };
      if (i === 0) for (const s of [-1, 1]) leaf((q) => { q.box(0.09, 3.5, 0.1, { p: [-s * 0.78, 1.8, 0], c: '#fff', gloss: 0.8 }); q.box(0.09, 3.5, 0.1, { p: [s * 0.78, 1.8, 0], c: '#fff', gloss: 0.8 }); q.box(1.6, 0.1, 0.1, { p: [0, 0.1, 0], c: '#fff', gloss: 0.8 }); q.box(1.6, 0.1, 0.1, { p: [0, 3.5, 0], c: '#fff', gloss: 0.8 }); q.box(1.6, 0.06, 0.07, { p: [0, 1.6, 0], c: LC[0], glow: 0.6 }); }, s * 0.84, 'slide');
      if (i === 1) for (const s of [-1, 1]) leaf((q) => { q.box(1.55, 2.5, 0.12, { p: [-s * 0.8, 1.5, 0], c: C.teal, gloss: 0.6, bev: 0.05 }); q.rrect(1.0, 0.9, 0.1, 0.05, { p: [-s * 0.8, 2.0, 0.07], c: '#dcecf5', gloss: 0.8 }); q.box(0.09, 0.5, 0.12, { p: [-s * 1.4, 1.25, 0.12], c: '#fff', gloss: 0.8 }); }, s * 1.65, 'swing' + s);
      if (i === 2) for (const s of [-1, 1]) leaf((q) => { q.box(1.6, 3.5, 0.2, { p: [-s * 0.82, 1.8, 0], c: C.navyMid, gloss: 0.55, bev: 0.06 }); for (let y = 0; y < 3; y++) q.rrect(1.2, 0.86, 0.08, 0.06, { p: [-s * 0.82, 0.75 + y * 1.06, 0.1], c: '#33698c', gloss: 0.6 }); if (s < 0) { q.rrect(0.56, 0.5, 0.1, 0.18, { p: [1.62, 1.72, 0.22], c: C.navy, gloss: 0.7 }); q.torus(0.18, 0.055, { p: [1.62, 1.98, 0.22], c: '#dfe7ea', gloss: 0.85 }, P, 20); q.soft(0.07, { p: [1.62, 1.72, 0.32], c: '#ffffff', glow: 1 }); } }, s * 1.66, 'swing' + s);
      if (i === 3) leaf((q) => { q.cyl(1.72, 1.72, 0.4, { p: [1.72, 1.8, 0], r: [P / 2, 0, 0], c: '#c9d3d6', gloss: 0.8 }, 48); q.torus(1.55, 0.13, { p: [1.72, 1.8, 0.2], c: C.red, gloss: 0.6 }); q.cyl(0.95, 0.95, 0.2, { p: [1.72, 1.8, 0.24], r: [P / 2, 0, 0], c: '#9fb0b5', gloss: 0.8 }, 36); q.torus(0.58, 0.07, { p: [1.72, 1.8, 0.44], c: C.trim, gloss: 0.85 }); for (let a = 0; a < 6; a++) { const b = a / 6 * 2 * P; q.box(1.3, 0.09, 0.09, { p: [1.72, 1.8, 0.43], r: [0, 0, b / 2 * 1], c: C.trim, gloss: 0.85 }); q.cyl(0.12, 0.12, 0.2, { p: [1.72 + Math.cos(b) * 1.25, 1.8 + Math.sin(b) * 1.25, 0.26], r: [P / 2, 0, 0], c: '#7f9096', gloss: 0.8 }, 14); } }, -1.72, 'vault');
      this.doors.push({ g, D, open: 0, want: 0, x, z, r });
      // the pad, and a lit path into the door
      const [px, pz] = PAD[i], pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: col(c) }, t: U.uTime, hot: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec2 v; uniform vec3 c; uniform float t, hot; void main(){ float r = length(v) * 2.0; float a = smoothstep(1.0, 0.985, r); float ring = smoothstep(0.86, 0.88, r) * smoothstep(0.985, 0.96, r); float w = smoothstep(0.06, 0.0, abs(fract(r * 1.6 + t * 0.5) - 0.5) - 0.02) * (1.0 - r); vec3 k = c * (0.62 + 0.3 * hot) + c * w * (0.5 + hot); k = mix(k, vec3(1.0) * (1.1 + hot), ring); gl_FragColor = vec4(k, a * 0.94); }` });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5).rotateX(-P / 2), pm); p.position.set(px, 0.02, pz); p.renderOrder = 1; scene.add(p); const path = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9).rotateX(-P / 2), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(0.8), transparent: true, opacity: 0.55, depthWrite: false })); path.position.set(x + Math.sin(r) * 0.95, 0.015, z + Math.cos(r) * 0.95); path.rotation.y = r; scene.add(path);
      this.pads.push({ m: pm, x: px, z: pz });
    });
    k.build && (this.body = add(k.build(), this.mat)); this.body.frustumCulled = false;
    this._core(); this._shafts();
  }
  _core() { // the AI: a glass globe with light moving inside, fed by one pipe per level
    const g = (this.core = new THREE.Group()); g.position.set(0, 6.2, -6.2); this.scene.add(g);
    this.cu = { t: U.uTime, on: { value: 0.25 }, c: { value: col(C.aqua) }, hit: { value: 0 } };
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 24), new THREE.ShaderMaterial({ uniforms: this.cu, vertexShader: 'varying vec3 n, e, p; void main(){ p = position; n = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.0); e = -m.xyz; gl_Position = projectionMatrix * m; }',
      fragmentShader: `varying vec3 n, e, p; uniform float t, on, hit; uniform vec3 c; float h(vec3 q){ return fract(sin(dot(q, vec3(12.99, 78.23, 37.7))) * 43758.5); } float ns(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){ float f = 1.0 - max(0.0, dot(normalize(n), normalize(e))); vec3 q = p * 2.2 + vec3(0.0, t * 0.4, t * 0.25); float a = ns(q + ns(q * 1.7) * 1.6); float v = smoothstep(0.08, 0.0, abs(a - 0.5)) ; vec3 k = mix(vec3(0.03, 0.12, 0.17), c * 0.5, a) + c * v * (0.5 + 2.4 * on) + mix(c, vec3(1.0), 0.5) * pow(f, 2.6) * (0.9 + on) + vec3(1.0, 0.1, 0.05) * hit; gl_FragColor = vec4(k, 1.0); }` })); g.add(ball);
    const k = new Kit(); k.torus(1.45, 0.07, { c: C.trim, gloss: 0.85 }, P * 2, 60); for (let i = 0; i < 4; i++) k.soft(0.12, { p: [Math.cos(i * P / 2) * 1.45, Math.sin(i * P / 2) * 1.45, 0], c: '#fff', gloss: 0.9 }); this.r1 = new THREE.Mesh(k.build(), this.mat); k.torus(1.75, 0.05, { c: '#fbf3e4', gloss: 0.7 }, P * 2, 60); this.r2 = new THREE.Mesh(k.build(), this.mat); g.add(this.r1, this.r2);
    this.pipes = DOOR.map(([x, z, r], i) => { const a = new THREE.Vector3(x + Math.sin(r) * 0.6, 5.55, z + Math.cos(r) * 0.6), b = g.position.clone().add(new THREE.Vector3(Math.sign(x) * (i % 3 ? 0.5 : 1), 0, 0)), cv = new THREE.QuadraticBezierCurve3(a, new THREE.Vector3((a.x + b.x) / 2, 7.2, (a.z + b.z) / 2 - 0.5), b), u = { c: { value: col(LC[i]) }, on: { value: 0 }, t: U.uTime, pulse: { value: 0 } };
      const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.11, 10), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v; varying vec3 n; void main(){ v = uv; n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; varying vec3 n; uniform vec3 c; uniform float on, t, pulse; void main(){ float s = 0.55 + 0.45 * normalize(n).y; float w = smoothstep(0.75, 1.0, sin((v.x * 3.0 - t * 1.4) * 6.283)); gl_FragColor = vec4(mix(vec3(0.62, 0.56, 0.46) * s, c * (0.55 + w * 1.7), on) + c * pulse * 2.0, 1.0); }' })); this.scene.add(m); return { u, cv }; });
  }
  _shafts() { // late sun through high windows
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: U.uTime }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; uniform float t; void main(){ float a = smoothstep(0.0, 0.35, v.x) * smoothstep(1.0, 0.65, v.x) * smoothstep(0.0, 0.5, v.y) * smoothstep(1.02, 0.8, v.y); a *= 0.8 + 0.2 * sin(v.x * 17.0 + t * 0.3); gl_FragColor = vec4(vec3(1.0, 0.78, 0.46) * a * 0.16, 1.0); }' });
    this.shafts = []; for (const [x, z, w] of [[-7, -5, 2.6], [-3.4, -6.6, 1.8], [-9.6, -1.5, 2.4]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 13), m); s.position.set(x, 5.2, z); s.rotation.set(0.1, 0.35, -0.55); this.scene.add(s); this.shafts.push(s); }
  }
  update(dt, cam) {
    const t = U.uTime.value; this.r1.rotation.set(t * 0.5, t * 0.3, 0); this.r2.rotation.set(1.2 + Math.sin(t * 0.4) * 0.3, -t * 0.4, 0); this.core.position.y = 6.2 + Math.sin(t * 1.1) * 0.1; this.cu.hit.value *= Math.exp(-3 * dt);
    this.doors.forEach((d) => { const s = d.want - d.open; d.open += Math.sign(s) * Math.min(Math.abs(s), dt * 2.4); const e = d.open * d.open * (3 - 2 * d.open); for (const l of d.D) { if (l.kind === 'slide') l.m.position.x = l.px * (1 + e * 1.0); else if (l.kind === 'vault') { l.m.rotation.y = -e * 1.9; } else l.m.rotation.y = (l.kind === 'swing1' ? 1 : -1) * e * 1.75; } });
    for (const p of this.pipes) p.u.pulse.value *= Math.exp(-4 * dt); for (const p of this.pads) p.m.uniforms.hot.value *= Math.exp(-3 * dt);
  }
}
