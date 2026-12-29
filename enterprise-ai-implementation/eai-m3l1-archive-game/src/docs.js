// The eight documents. Each is its own big object, so a student sees what the data is, not a cardboard box.
import * as THREE from 'three';
import { Kit, C } from '../engine/src/gfx.js';
const P = Math.PI, paper = '#fbfaf5', line = '#9fb0b8', dark = '#173a50';
const lines = (k, x, y, z, n, w, r = [0, 0, 0], step = 0.16) => { for (let i = 0; i < n; i++) k.box(w * (i === n - 1 ? 0.6 : 1), 0.045, 0.02, { p: [x - (i === n - 1 ? w * 0.2 : 0), y - i * step, z], r, c: line, plain: true }); };
const tray = (k) => { k.cyl(0.92, 0.98, 0.2, { p: [0, 0.22, 0], c: '#f3ede0', gloss: 0.6 }, 36); k.cyl(0.99, 0.99, 0.06, { p: [0, 0.13, 0], c: C.navy, gloss: 0.6 }, 36); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * P + P / 4; k.soft(0.1, { p: [Math.cos(a) * 0.7, 0.09, Math.sin(a) * 0.7], c: '#2b3d46', gloss: 0.7 }); } };
const B = [
  (k) => { // Press release: a megaphone on a bundle of newspapers
    for (let i = 0; i < 3; i++) k.box(1.15, 0.12, 0.86, { p: [0, 0.4 + i * 0.13, 0], r: [0, (i - 1) * 0.12, 0], c: i % 2 ? '#ece7da' : paper, bev: 0.03 });
    k.cyl(0.55, 0.16, 0.95, { p: [0.14, 1.28, 0.1], r: [P / 2 - 0.3, 0, -0.5], c: C.red, gloss: 0.6 }, 28); k.torus(0.55, 0.06, { p: [0.35, 1.42, 0.54], r: [-0.3, 0.45, 0], c: '#fff', gloss: 0.7 }); k.cyl(0.18, 0.18, 0.3, { p: [-0.12, 1.12, -0.42], r: [P / 2 - 0.3, 0, -0.5], c: '#fff', gloss: 0.7 }, 18); k.box(0.13, 0.42, 0.15, { p: [0.02, 0.92, -0.05], r: [0.2, 0, 0], c: dark });
  },
  (k) => { // Team wiki: an open book
    for (const s of [-1, 1]) { k.box(0.82, 0.07, 1.1, { p: [s * 0.4, 0.78, 0.05], r: [0.5, 0, s * 0.2], c: C.deep, bev: 0.03 }); for (let i = 0; i < 3; i++) k.box(0.76 - i * 0.03, 0.05, 1.02, { p: [s * 0.385, 0.83 + i * 0.045, 0.07], r: [0.5, 0, s * (0.2 + i * 0.03)], c: i === 2 ? paper : '#e9e3d4', plain: true }); for (let i = 0; i < 5; i++) k.box(0.5, 0.02, 0.045, { p: [s * 0.4, 1.13 - i * 0.075, -0.2 + i * 0.135], r: [0.5, 0, s * 0.26], c: line, plain: true }); }
    k.box(0.1, 0.02, 0.75, { p: [0.16, 0.93, 0.32], r: [0.5, 0, 0.1], c: C.red, plain: true }); k.box(0.9, 0.42, 0.5, { p: [0, 0.5, -0.1], c: dark, bev: 0.06 });
  },
  (k) => { // Pricing deck: a presentation on an easel, with a price tag
    for (const s of [-1, 1]) k.cyl(0.035, 0.045, 1.8, { p: [s * 0.42, 1.12, -0.12], r: [0.1, 0, s * -0.12], c: '#8a6242' }, 8);
    k.rrect(1.6, 1.06, 0.08, 0.1, { p: [0, 1.4, 0.06], r: [-0.12, 0, 0], c: dark, gloss: 0.6 }); k.rrect(1.46, 0.92, 0.05, 0.05, { p: [0, 1.405, 0.12], r: [-0.12, 0, 0], c: paper });
    [0.24, 0.38, 0.55, 0.7].forEach((h, i) => k.box(0.2, h, 0.05, { p: [-0.48 + i * 0.27, 1.03 + h / 2, 0.16 - h * 0.05], r: [-0.12, 0, 0], c: i === 3 ? C.red : C.teal, plain: true }));
    k.rrect(0.42, 0.56, 0.1, 0.07, { p: [0.72, 0.92, 0.3], r: [-0.12, 0, -0.35], c: C.gold, gloss: 0.5 }); k.torus(0.06, 0.02, { p: [0.63, 1.12, 0.32], c: dark }); k.box(0.2, 0.05, 0.03, { p: [0.72, 0.92, 0.35], r: [0, 0, -0.35], c: dark, plain: true }); k.box(0.2, 0.05, 0.03, { p: [0.69, 0.82, 0.36], r: [0, 0, -0.35], c: dark, plain: true });
  },
  (k) => { // Security diagram: a blueprint of a network with a lock in the middle
    const y0 = 1.32, on = (x, y, d = 0.1) => [x, y0 + y, d]; for (const s of [-1, 1]) k.box(0.08, 1.5, 0.08, { p: [s * 0.6, 0.95, -0.06], c: '#8a6242' });
    k.rrect(1.66, 1.24, 0.1, 0.07, { p: [0, y0, 0], c: '#dfe8ea', gloss: 0.5 }); k.rrect(1.52, 1.1, 0.05, 0.05, { p: [0, y0, 0.05], c: C.navyMid });
    for (const [x, y] of [[-0.54, 0.34], [0.54, 0.34], [-0.54, -0.34], [0.54, -0.34]]) { k.box(Math.hypot(x, y), 0.045, 0.03, { p: on(x / 2, y / 2, 0.09), r: [0, 0, Math.atan2(y, x)], c: C.aqua, plain: true }); k.rrect(0.32, 0.24, 0.07, 0.05, { p: on(x, y, 0.11), c: '#ffffff', gloss: 0.5 }); k.box(0.18, 0.045, 0.03, { p: on(x, y, 0.16), c: C.teal, plain: true }); }
    k.rrect(0.46, 0.38, 0.14, 0.07, { p: on(0, -0.06, 0.16), c: C.red, gloss: 0.6 }); k.torus(0.14, 0.045, { p: on(0, 0.16, 0.16), c: '#ffffff', gloss: 0.7 }); k.soft(0.05, { p: on(0, -0.05, 0.25), c: '#ffffff' }); k.box(1.4, 0.14, 0.7, { p: [0, 0.38, 0], c: dark });
  },
  (k) => { // Job ad: a poster board with a person and a plus
    for (const s of [-1, 1]) k.box(0.09, 1.9, 0.09, { p: [s * 0.62, 1.2, 0], c: '#8a6242' }); k.box(1.42, 1.35, 0.09, { p: [0, 1.42, 0], c: '#c99a66', bev: 0.03 }); k.rrect(0.98, 1.14, 0.05, 0.03, { p: [0, 1.44, 0.07], r: [0, 0, 0.04], c: paper }); k.soft(0.05, { p: [0, 1.95, 0.12], c: C.red, gloss: 0.8 });
    k.soft(0.17, { p: [-0.1, 1.66, 0.1], s: [1, 1, 0.3], c: C.teal }); k.soft(0.28, { p: [-0.1, 1.32, 0.1], s: [1, 0.72, 0.25], c: C.teal }); k.box(0.25, 0.07, 0.04, { p: [0.3, 1.72, 0.1], c: C.red, plain: true }); k.box(0.07, 0.25, 0.04, { p: [0.3, 1.72, 0.1], c: C.red, plain: true }); lines(k, 0, 1.06, 0.1, 2, 0.7); k.box(1.5, 0.12, 0.6, { p: [0, 0.38, 0], c: dark });
  },
  (k) => { // Org chart: boxes and lines
    const bx = (x, y, c, w = 0.42) => { k.rrect(w, 0.3, 0.07, 0.24, { p: [x, y, 0], c, gloss: 0.5 }); }; bx(0, 1.95, C.navyMid, 0.56); for (const x of [-0.55, 0, 0.55]) { bx(x, 1.35, C.teal); k.box(0.05, 0.16, 0.05, { p: [x, 1.57, 0], c: dark, plain: true }); } for (const x of [-0.74, -0.37, 0.37, 0.74]) { k.soft(0.13, { p: [x, 0.86, 0], c: '#f3ede0', gloss: 0.6 }); k.box(0.04, 0.26, 0.04, { p: [x * 0.95, 1.08, 0], c: dark, plain: true }); }
    k.box(1.15, 0.05, 0.05, { p: [0, 1.65, 0], c: dark, plain: true }); k.box(0.05, 0.2, 0.05, { p: [0, 1.74, 0], c: dark, plain: true }); k.box(0.07, 0.95, 0.07, { p: [0, 0.78, -0.1], c: dark }); k.box(1.0, 0.12, 0.6, { p: [0, 0.38, 0], c: dark });
  },
  (k) => { // Salaries: a payslip envelope and stacks of coins
    k.box(1.25, 0.82, 0.12, { p: [-0.05, 0.95, -0.28], r: [-0.2, 0, 0], c: '#e3d6bd', bev: 0.03 }); k.rrect(1.02, 0.7, 0.04, 0.03, { p: [-0.05, 1.33, -0.32], r: [-0.2, 0, 0], c: paper }); lines(k, -0.05, 1.56, -0.32, 2, 0.75, [-0.2, 0, 0], 0.13); k.box(0.9, 0.07, 0.13, { p: [-0.33, 1.12, -0.26], r: [-0.2, 0, -0.55], c: '#cdbf9f', plain: true }); k.box(0.9, 0.07, 0.13, { p: [0.23, 1.12, -0.26], r: [-0.2, 0, 0.55], c: '#cdbf9f', plain: true });
    [[-0.45, 4], [0.02, 6], [0.48, 3]].forEach(([x, n]) => { for (let i = 0; i < n; i++) k.cyl(0.2, 0.2, 0.075, { p: [x + (i % 2) * 0.02, 0.37 + i * 0.085, 0.34], c: i % 2 ? '#ffc53a' : C.gold, gloss: 0.8 }, 22); });
  },
  (k) => { // API keys: one very large key, and its small copies
    k.torus(0.4, 0.13, { p: [0, 1.75, 0], c: C.gold, gloss: 0.85 }, P * 2, 36); k.cyl(0.1, 0.1, 1.15, { p: [0, 0.85, 0], c: C.gold, gloss: 0.85 }, 18); k.box(0.36, 0.15, 0.15, { p: [0.22, 0.5, 0], c: C.gold, gloss: 0.85 }); k.box(0.28, 0.15, 0.15, { p: [0.18, 0.78, 0], c: C.gold, gloss: 0.85 }); k.torus(0.13, 0.12, { p: [0, 1.24, 0], r: [P / 2, 0, 0], c: '#d99a0c', gloss: 0.8 });
    for (const s of [-1, 1]) { k.torus(0.15, 0.05, { p: [s * 0.55, 0.98, 0.1], r: [0, s * 0.4, 0], c: '#c9d6da', gloss: 0.85 }); k.box(0.07, 0.5, 0.06, { p: [s * 0.55, 0.62, 0.1], c: '#c9d6da', gloss: 0.85 }); k.box(0.14, 0.06, 0.06, { p: [s * 0.55 + 0.08, 0.46, 0.1], c: '#c9d6da', gloss: 0.85 }); }
  },
];
export function docGeo(i) { const k = new Kit(); tray(k); B[i](k); return k.build(); }
