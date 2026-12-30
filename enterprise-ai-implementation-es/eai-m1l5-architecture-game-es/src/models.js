// The seven layers as seven small buildings on the same plinth: the model is one box of seven, no bigger than the others.
import { Kit, C } from '../engine/src/gfx.js';
const P = Math.PI, W = '#f5f7f8', N = C.navy, M = C.navyMid;
const plinth = (k) => { k.box(2.9, 0.34, 1.9, { p: [0, 0.17, 0], c: '#17405a', bev: 0.08, gloss: 0.6 }); k.box(2.94, 0.05, 1.94, { p: [0, 0.3, 0], c: C.aqua, glow: 1.5 }); };
const person = (k, x, z, c, s = 1) => { k.soft(0.15 * s, { p: [x, 0.34 + 0.72 * s, z], c: '#e0ac88' }); k.cyl(0.13 * s, 0.22 * s, 0.5 * s, { p: [x, 0.34 + 0.32 * s, z], c }, 14); };
const B = {
  1: (k) => { // Users & Interfaces: people in front of a phone and a screen
    k.rrect(1.5, 1.02, 0.1, 0.1, { p: [0.35, 1.25, -0.35], c: N, gloss: 0.7 }); k.rrect(1.36, 0.88, 0.06, 0.05, { p: [0.35, 1.25, -0.29], c: '#8fe6dc', glow: 0.75 }); k.box(0.2, 0.4, 0.12, { p: [0.35, 0.6, -0.4], c: W }); k.box(0.8, 0.07, 0.4, { p: [0.35, 0.38, -0.35], c: W });
    k.rrect(0.72, 0.28, 0.1, 0.04, { p: [0.16, 1.45, -0.25], c: W }); k.rrect(0.72, 0.28, 0.1, 0.04, { p: [0.54, 1.06, -0.25], c: C.teal }); k.rrect(0.62, 1.2, 0.12, 0.1, { p: [-0.9, 0.98, -0.1], r: [0, 0.35, 0], c: W, gloss: 0.8 }); k.rrect(0.52, 1.02, 0.08, 0.04, { p: [-0.88, 0.99, -0.04], r: [0, 0.35, 0], c: '#2a7f9c', glow: 0.6 });
    person(k, -0.35, 0.5, C.red); person(k, 0.25, 0.6, C.navyMid); person(k, 0.85, 0.5, C.teal);
  },
  2: (k) => { // Business Process: a line that carries work through three stations
    k.box(2.7, 0.2, 0.62, { p: [0, 0.62, 0.25], c: '#22333c', gloss: 0.5, bev: 0.09 }); for (let i = 0; i < 9; i++) k.cyl(0.07, 0.07, 0.6, { p: [-1.2 + i * 0.3, 0.7, 0.25], r: [P / 2, 0, 0], c: '#9fb0b8', gloss: 0.8 }, 10); for (const x of [-1.1, 1.1]) for (const z of [0, 0.5]) k.box(0.1, 0.3, 0.1, { p: [x, 0.45, z], c: W });
    [[-0.85, C.red], [0.02, C.navyMid], [0.85, C.teal]].forEach(([x, c], i) => { k.box(0.44, 0.4, 0.44, { p: [x, 0.98, 0.25], c, bev: 0.06, gloss: 0.4 }); k.box(0.46, 0.06, 0.12, { p: [x, 1.18, 0.25], c: W, plain: true }); k.box(0.12, 1.3, 0.12, { p: [x + 0.38, 1.0, -0.4], c: W, gloss: 0.6 }); k.box(0.12, 0.12, 0.75, { p: [x + 0.38, 1.66, -0.1], c: W, gloss: 0.6 }); k.cyl(0.13, 0.13, 0.06, { p: [x + 0.38, 1.56, 0.2], c: C.aqua, glow: 1.8 }, 16); });
    k.torus(0.3, 0.1, { p: [-1.05, 1.35, -0.45], c: M, gloss: 0.7 }, P * 2, 24); for (let i = 0; i < 8; i++) k.box(0.13, 0.13, 0.12, { p: [-1.05 + Math.cos(i * P / 4) * 0.43, 1.35 + Math.sin(i * P / 4) * 0.43, -0.45], r: [0, 0, i * P / 4], c: M, gloss: 0.7, plain: true });
  },
  3: (k) => { // Data Sources: three stores of records
    [[-0.85, 0.0, 4, C.teal], [0.05, -0.2, 5, W], [0.9, 0.1, 3, C.navyMid]].forEach(([x, z, n, c]) => { for (let i = 0; i < n; i++) { k.cyl(0.42, 0.42, 0.26, { p: [x, 0.5 + i * 0.32, z], c, gloss: 0.6, ao: 0.15 }, 32); k.cyl(0.4, 0.4, 0.06, { p: [x, 0.66 + i * 0.32, z], c: i === n - 1 ? c : C.aqua, glow: i === n - 1 ? 0 : 1.3 }, 32); for (let q = 0; q < 3; q++) k.soft(0.032, { p: [x - 0.2 + q * 0.1, 0.5 + i * 0.32, z + 0.4], c: q ? C.aqua : C.red, glow: 1.6 }); } });
  },
  4: (k) => { // Knowledge Sources: a bookcase and an open guide
    k.box(2.0, 1.66, 0.5, { p: [-0.2, 1.17, -0.35], c: '#7a4d2d', ao: 0.3 }); for (let r = 0; r < 3; r++) { k.box(1.86, 0.44, 0.1, { p: [-0.2, 0.68 + r * 0.52, -0.1], c: '#3f2817', plain: true }); let x = -1.08, i = r; const cs = [C.red, W, C.teal, C.trim, C.deep, W, '#c43a2c', M]; while (x < 0.6) { const b = 0.1 + ((i * 7) % 4) * 0.03; k.box(b, 0.36 + ((i * 5) % 3) * 0.03, 0.24, { p: [x + b / 2, 0.66 + r * 0.52, 0], c: cs[i % 8], plain: true, ao: 0.4 }); x += b + 0.015; i++; } }
    for (const s of [-1, 1]) { k.box(0.4, 0.05, 0.56, { p: [0.98 + s * 0.2, 0.9, 0.35], r: [0.45, 0, s * 0.18], c: C.red, plain: true }); k.box(0.37, 0.06, 0.52, { p: [0.98 + s * 0.19, 0.94, 0.36], r: [0.45, 0, s * 0.2], c: '#fbfaf5', plain: true }); } k.cyl(0.06, 0.16, 0.55, { p: [0.98, 0.6, 0.3], c: W, gloss: 0.6 }, 14);
  },
  5: (k) => { // Retrieval & Grounding: an arm with a lens picks the right page
    for (let i = 0; i < 6; i++) k.rrect(0.62, 0.78, 0.06, 0.05, { p: [-0.95 + i * 0.26, 0.76, 0.1 - i * 0.06], r: [-0.25, 0.25, 0], c: i === 3 ? C.aqua : '#fbfaf5', glow: i === 3 ? 0.7 : 0 }); k.box(1.9, 0.12, 0.8, { p: [-0.3, 0.4, 0], c: M });
    k.cyl(0.26, 0.34, 0.3, { p: [0.98, 0.49, -0.1], c: W, gloss: 0.7 }, 24); k.box(0.17, 1.1, 0.17, { p: [0.92, 1.1, -0.1], r: [0, 0, 0.12], c: C.red, gloss: 0.6 }); k.soft(0.17, { p: [0.85, 1.66, -0.1], c: W, gloss: 0.8 }); k.box(0.95, 0.14, 0.14, { p: [0.44, 1.76, -0.02], r: [0, 0.15, -0.22], c: C.red, gloss: 0.6 });
    k.torus(0.36, 0.07, { p: [-0.12, 1.42, 0.3], r: [-0.15, 0, 0], c: W, gloss: 0.85 }, P * 2, 32); k.cyl(0.33, 0.33, 0.03, { p: [-0.12, 1.42, 0.3], r: [P / 2 - 0.15, 0, 0], c: '#9ff3ea', glow: 0.55 }, 32); k.box(0.1, 0.34, 0.1, { p: [0.02, 1.76, 0.18], c: W });
  },
  6: (k) => { // Model: a core in a glass case, the same size as every other box
    for (const x of [-0.85, 0.85]) for (const z of [-0.62, 0.62]) k.box(0.12, 1.5, 0.12, { p: [x, 1.1, z], c: W, gloss: 0.8 }); k.box(1.86, 0.14, 1.4, { p: [0, 1.86, 0], c: W, gloss: 0.7, bev: 0.05 }); k.box(1.86, 0.14, 1.4, { p: [0, 0.42, 0], c: W, gloss: 0.7, bev: 0.05 });
    k.ball(0.42, { p: [0, 1.14, 0], c: C.aqua, glow: 1.5, ao: 0 }, 1); k.torus(0.6, 0.035, { p: [0, 1.14, 0], r: [1.2, 0.3, 0], c: C.trim, gloss: 0.8 }); k.torus(0.56, 0.03, { p: [0, 1.14, 0], r: [0.4, 1.0, 0], c: W, gloss: 0.8 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(0.3, 0.07, 0.07, { p: [s * 1.1, 0.62 + (i % 3) * 0.42, i < 3 ? -0.3 : 0.3], c: C.trim, gloss: 0.8, plain: true });
  },
  7: (k) => { // Prompt & System Instructions: the instruction sheet and its controls
    k.rrect(1.3, 1.55, 0.1, 0.1, { p: [-0.5, 1.15, -0.25], r: [-0.16, 0.12, 0], c: M, gloss: 0.6 }); k.rrect(1.12, 1.32, 0.05, 0.04, { p: [-0.5, 1.12, -0.18], r: [-0.16, 0.12, 0], c: '#fbfaf5' }); k.rrect(0.5, 0.2, 0.06, 0.12, { p: [-0.52, 1.88, -0.32], r: [-0.16, 0.12, 0], c: C.teal, gloss: 0.6 }); for (let i = 0; i < 5; i++) { k.box(i % 2 ? 0.5 : 0.68, 0.06, 0.03, { p: [-0.42 - (i % 2) * 0.09, 1.56 - i * 0.2, -0.22 + i * 0.033], r: [-0.16, 0.12, 0], c: i ? '#7e98a4' : C.red, plain: true }); k.soft(0.045, { p: [-0.9, 1.56 - i * 0.2, -0.14 + i * 0.033], c: C.teal, glow: 0.7 }); }
    k.box(1.0, 0.18, 1.1, { p: [0.82, 0.6, 0.15], r: [0.25, 0, 0], c: W, gloss: 0.6 }); for (let i = 0; i < 3; i++) { k.box(0.06, 0.05, 0.7, { p: [0.55 + i * 0.27, 0.72, 0.18], r: [0.25, 0, 0], c: '#22333c', plain: true }); k.box(0.2, 0.12, 0.12, { p: [0.55 + i * 0.27, 0.78 - [0.04, -0.03, 0.01][i], 0.18 + [0.18, -0.15, 0.05][i]], r: [0.25, 0, 0], c: [C.red, C.navyMid, C.aqua][i], glow: 0.5 }); }
  },
};
export const layerGeo = (id) => { const k = new Kit(); plinth(k); B[id](k); return k.build(); };
export function gateGeo() { const k = new Kit(); k.torus(0.62, 0.09, { c: C.aqua, glow: 1.7 }); k.torus(0.74, 0.05, { c: W, gloss: 0.8 }); k.soft(0.17, { p: [0, 0.2, 0], c: '#e0ac88' }); k.cyl(0.15, 0.27, 0.46, { p: [0, -0.18, 0], c: W }, 18); return k.build(); }
export function flagGeo() { const k = new Kit(); k.cyl(0.045, 0.055, 2.5, { p: [0, 1.25, 0], c: W, gloss: 0.8 }, 10); k.soft(0.1, { p: [0, 2.55, 0], c: C.trim, gloss: 0.8 }); k.cyl(0.25, 0.3, 0.12, { p: [0, 0.06, 0], c: N }, 18); return k.build(); }
