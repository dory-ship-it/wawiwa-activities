// Shared look: palette, world bending, geometry kit, materials, sky dome, post-processing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const C = { navy: '#0C2233', navyMid: '#255777', teal: '#5AB3AA', deep: '#2E6E76', red: '#EE3124', trim: '#cfd8dc', half: '#a9c0cf', pale: '#bfe3df', mist: '#F5F7F8', ink: '#0e1c24', aqua: '#3fe0d0' };
export const col = (h) => new THREE.Color(h);

// One set of uniforms shared by every material, so the whole world bends, lights up and rises together.
export const U = {
  uBend: { value: new THREE.Vector2(0, 0.0011) },
  uTime: { value: 0 },
  uDist: { value: 0 },
  uLit: { value: 0.35 },   // how many windows are lit
  uPower: { value: 1 },    // 0 = blackout: every emissive part goes dark
  uAlarm: { value: 0 },
  uWet: { value: 0 },
};

let seed = 11;
export const reseed = (s) => { seed = s; };
export const rnd = (a = 1, b) => { seed = (seed * 1664525 + 1013904223) >>> 0; const r = seed / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
export const pick = (a) => a[Math.floor(rnd(a.length))];

const BEND_VERT = `
#include <project_vertex>
{
  vec4 wb = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    wb = instanceMatrix * wb;
  #endif
  wb = modelMatrix * wb;
  float bd = max(0.0, -wb.z);
  wb.x += bd * bd * uBend.x;
  wb.y -= bd * bd * uBend.y;
  mvPosition = viewMatrix * wb;
  gl_Position = projectionMatrix * mvPosition;
}`;

// Adds the bend to any built-in material; `extra` may patch the shader further.
export function bend(mat, extra, key = '') {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform vec2 uBend;\n' + sh.vertexShader.replace('#include <project_vertex>', BEND_VERT);
    if (extra) extra(sh);
  };
  mat.customProgramCacheKey = () => 'bend' + key;
  return mat;
}
export function bentPoint(v) { // the same bend for screen-space labels
  const d = Math.max(0, -v.z);
  v.x += d * d * U.uBend.value.x; v.y -= d * d * U.uBend.value.y;
  return v;
}

// ---------- geometry kit: many small parts merged into one mesh ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();

function bevelBox(w, h, d, r) {
  // a box with a real bevel: 8 corners x 3 vertices, flat shaded, catches the light on its edges
  r = Math.min(r, w * 0.3, h * 0.3, d * 0.3);
  const X = w / 2, Y = h / 2, Z = d / 2, x = X - r, y = Y - r, z = Z - r, P = [];
  const quad = (a, b, c, e) => P.push(...a, ...b, ...c, ...a, ...c, ...e);
  const tri = (a, b, c) => P.push(...a, ...b, ...c);
  for (const s of [1, -1]) {
    const f = (a, b, c, e) => (s > 0 ? quad(a, b, c, e) : quad(e, c, b, a));
    f([s * X, -y, z], [s * X, -y, -z], [s * X, y, -z], [s * X, y, z]);
    f([-x, s * Y, z], [x, s * Y, z], [x, s * Y, -z], [-x, s * Y, -z]);
    f([-x, -y, s * Z], [x, -y, s * Z], [x, y, s * Z], [-x, y, s * Z]);
  }
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const f = (flip, p, q, u, v) => (flip ? quad(p, q, u, v) : quad(v, u, q, p));
    f(a * b > 0, [a * X, b * y, z], [a * X, b * y, -z], [a * x, b * Y, -z], [a * x, b * Y, z]);
    f(a * b > 0, [-x, a * Y, b * z], [-x, a * y, b * Z], [x, a * y, b * Z], [x, a * Y, b * z].slice());
    f(a * b < 0, [a * X, -y, b * z], [a * X, y, b * z], [a * x, y, b * Z], [a * x, -y, b * Z]);
    for (const c of [1, -1]) {
      const p = [a * X, b * y, c * z], q = [a * x, b * Y, c * z], u = [a * x, b * y, c * Z];
      a * b * c > 0 ? tri(p, q, u) : tri(u, q, p);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
}

export class Kit {
  constructor() { this.parts = []; }
  // o: {p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz], c:color, glow, gloss, ao}
  add(geo, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.attributes.position.count, c = col(o.c || C.mist), colr = new Float32Array(n * 3), mt = new Float32Array(n * 2);
    g.computeBoundingBox();
    const y0 = g.boundingBox.min.y, yh = Math.max(0.001, g.boundingBox.max.y - y0), ao = o.ao ?? 0.25;
    for (let i = 0; i < n; i++) {
      const t = (g.attributes.position.getY(i) - y0) / yh, k = o.glow ? 1 : 1 - ao * (1 - t);
      colr[i * 3] = c.r * k; colr[i * 3 + 1] = c.g * k; colr[i * 3 + 2] = c.b * k;
      mt[i * 2] = o.glow || 0; mt[i * 2 + 1] = o.gloss ?? 0.35;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(mt, 2));
    const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s || [1, 1, 1];
    _m.compose(_v.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...s));
    g.applyMatrix4(_m);
    this.parts.push(g);
    return this;
  }
  box(w, h, d, o = {}) { return this.add(o.plain || Math.min(w, h, d) < 0.17 ? new THREE.BoxGeometry(w, h, d) : bevelBox(w, h, d, o.bev ?? 0.05), o); }
  cyl(r1, r2, h, o = {}, seg = 16) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), o); }
  ball(r, o = {}, d = 2) { return this.add(new THREE.IcosahedronGeometry(r, d), { ao: 0.35, ...o }, d); }
  soft(r, o = {}) { return this.add(new THREE.SphereGeometry(r, 18, 12), o); }
  torus(R, r, o = {}, arc = Math.PI * 2, seg = 40) { return this.add(new THREE.TorusGeometry(R, r, 8, seg, arc), { ao: 0, ...o }); }
  rrect(w, h, r, d, o = {}) { return this.add(slab(w, h, r, d), { ao: 0.1, ...o }); }
  build() { const g = mergeGeometries(this.parts); this.parts = []; g.computeBoundingSphere(); g.boundingSphere.radius += 60; return g; }
}

export function slab(w, h, r, d) { // rounded rectangle with depth, front face at +z
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(0.03, d * 0.3);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -d / 2 + b);
  return g;
}

// The kit material: vertex colour, plus per-part glow and gloss.
export function kitMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  return bend(m, (sh) => {
    sh.vertexShader = 'attribute vec2 aMat; varying vec2 vMat;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat;');
    sh.fragmentShader = 'varying vec2 vMat; uniform float uPower; uniform float uAlarm; uniform float uTime;\n' + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(1.0 - vMat.y, 0.06, 1.0);')
      .replace('#include <emissivemap_fragment>', `
        float al = uAlarm * (0.55 + 0.45 * sin(uTime * 7.0));
        totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(0.9, 0.05, 0.02), al * 0.85) * vMat.x * uPower;`);
  }, 'kit');
}

// ---------- facades: rounded towers with a window shader ----------
export function tower(w, d, h, o = {}) {
  const r = Math.min(o.r ?? 1.2, w / 2.01, d / 2.01), seg = 5, pts = [];
  for (let c = 0; c < 4; c++) for (let i = 0; i <= seg; i++) {
    const a = (c + i / seg) * Math.PI / 2, cx = (c === 0 || c === 3 ? 1 : -1) * (w / 2 - r), cz = (c < 2 ? 1 : -1) * (d / 2 - r);
    pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
  }
  const P = [], N = [], F = [], K = [], c = col(o.c || C.deep), sd = o.seed ?? Math.floor(rnd(100)), st = o.style ?? Math.floor(rnd(4)), y0 = o.y || 0;
  const put = (x, y, z, nx, ny, nz, u, v) => { P.push(x, y, z); N.push(nx, ny, nz); F.push(u, v, sd, ny > 0.5 ? -1 : st); K.push(c.r, c.g, c.b); };
  let len = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const q = [[a, 0, len], [a, h, len], [b, h, len + L], [a, 0, len], [b, h, len + L], [b, 0, len + L]];
    for (const [p, y, u] of q) put(p[0], y0 + y, p[1], p[2], 0, p[3], u, y);
    len += L;
    for (const [px, pz] of [[0, 0], [b[0], b[1]], [a[0], a[1]]]) put(px, y0 + h, pz, 0, 1, 0, px, pz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aFac', new THREE.Float32BufferAttribute(F, 4)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  if (o.ry) g.rotateY(o.ry);
  g.translate(o.x || 0, 0, o.z || 0);
  return g;
}
export function facadeMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });
  return bend(m, (sh) => {
    sh.vertexShader = 'attribute vec4 aFac; varying vec4 vFac;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFac = aFac;');
    sh.fragmentShader = `varying vec4 vFac; uniform float uLit; uniform float uPower; uniform float uTime;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float gWin; vec3 gGlow; float gSd;
      float edge(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
      ` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        gWin = 0.0; gGlow = vec3(0.0); gSd = floor(vFac.z + 0.5);
        vec3 wall = diffuseColor.rgb;
        if (vFac.w > -0.5) {
          vec2 cell = vFac.w < 0.5 ? vec2(1.7, 2.3) : (vFac.w < 1.5 ? vec2(5.2, 2.6) : (vFac.w < 2.5 ? vec2(1.1, 7.2) : vec2(2.6, 3.2)));
          vec2 g = vFac.xy / cell, id = floor(g), f = fract(g);
          vec2 fw = clamp(fwidth(g), 0.0, 0.5);
          float w = edge(f.x, 0.16, 0.84, fw.x) * edge(f.y, 0.2, 0.86, fw.y);
          if (vFac.w > 0.5 && vFac.w < 1.5) w = edge(f.y, 0.3, 0.88, fw.y) * edge(f.x, 0.02, 0.98, fw.x);
          if (vFac.w > 1.5 && vFac.w < 2.5) w = edge(f.x, 0.22, 0.9, fw.x) * edge(f.y, 0.04, 0.97, fw.y);
          float far = smoothstep(0.35, 0.5, max(fw.x, fw.y));
          w = mix(w, 0.5, far);
          float ground = 1.0 - smoothstep(4.4, 4.5, vFac.y);
          float rh = h21(id + gSd);
          float on = step(1.0 - uLit, rh) * (0.6 + 0.4 * h21(id.yx + 3.1));
          float blind = step(0.35 + 0.5 * h21(id + 7.7), f.y);
          vec3 glass = mix(vec3(0.02, 0.09, 0.13), vec3(0.05, 0.24, 0.29), f.y);
          wall *= 0.86 + 0.14 * smoothstep(0.0, 14.0, vFac.y);
          wall *= 1.0 - 0.25 * edge(f.y, 0.0, 0.05, fw.y + 0.01);
          vec3 warm = mix(vec3(1.0, 0.66, 0.26), vec3(1.0, 0.86, 0.6), rh);
          gGlow = warm * on * w * (0.55 + 0.45 * blind) * (0.35 + 0.65 * f.y);
          if (ground > 0.0) { // lit shopfronts at street level
            vec2 gg = vec2(vFac.x / 4.2, vFac.y / 4.4); vec2 ff = fract(gg); vec2 gw = clamp(fwidth(gg), 0.0, 0.5);
            float shop = edge(ff.x, 0.08, 0.92, gw.x) * edge(gg.y, 0.06, 0.74, gw.y);
            float sr = h21(floor(gg) + gSd);
            w = mix(w, shop, ground); gGlow = mix(gGlow, vec3(1.0, 0.78, 0.45) * shop * (0.25 + 0.5 * uLit) * (0.5 + 0.5 * sr) * (0.4 + ff.y * 0.6), ground);
          }
          gWin = w;
          diffuseColor.rgb = mix(wall, glass, w);
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.72, 0.12, gWin);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gWin * 0.55;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gGlow * 1.5 * uPower;');
  }, 'facade');
}

// ---------- sky ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { ...U, top: { value: col('#1c6f9c') }, mid: { value: col('#62bfc0') }, hor: { value: col('#ffd9a0') }, sunC: { value: col('#ffd9a0') }, sunD: { value: new THREE.Vector3(0.5, 0.25, -1).normalize() }, cloud: { value: 0.6 }, stars: { value: 0 }, flash: { value: 0 }, drop: { value: 0 }, env: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 top, mid, hor, sunC, sunD; uniform float uTime, cloud, stars, flash, drop, env;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<4;i++){ s += a*n(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = d.y + drop;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.24, y)); c = mix(c, top, smoothstep(0.2, 0.75, y));
        float sd = max(0.0, dot(d, sunD));
        c += sunC * (pow(sd, 6.0) * 0.22 + pow(sd, 60.0) * 0.5);
        c += sunC * smoothstep(0.9975, 0.9985, sd) * (1.0 - env) * 5.0 * step(0.01, sunC.r);
        if (y > 0.015) {
          vec2 q = d.xz / (y + 0.16); vec2 mv = vec2(uTime * 0.006, uTime * 0.004);
          float k = fbm(q * 1.15 + mv), k2 = fbm(q * 1.15 + mv + sunD.xz * 0.12);
          float cv = smoothstep(0.62 - cloud * 0.3, 0.86 - cloud * 0.2, k) * smoothstep(0.015, 0.16, y);
          vec3 lit = mix(mid * 0.75 + hor * 0.25, hor * 0.7 + sunC * 0.6, clamp(0.5 + (k - k2) * 3.5, 0.0, 1.0));
          c = mix(c, lit, cv * 0.8);
          c += vec3(0.55, 0.8, 1.0) * flash * (0.25 + cv);
        }
        if (stars > 0.0 && y > 0.05) { vec2 s = floor(d.xz / (d.y + 0.3) * 90.0); float r = h(s); c += step(0.9965, r) * stars * (0.5 + 0.5 * sin(uTime * 2.0 + r * 900.0)) * smoothstep(0.05, 0.4, y); }
        gl_FragColor = vec4(c, 1.0);
      }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 24), m);
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  return mesh;
}

// ---------- post: bloom, speed blur, colour grade ----------
export class Post {
  constructor(r) {
    this.r = r;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 px;\n' + fs, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, ...u }, depthTest: false, depthWrite: false, toneMapped: false });
    this.bright = mk('void main(){ vec3 c = min(texture2D(t, v).rgb, vec3(8.0)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.08, 2.0, l), 1.0); }');
    this.down = mk('void main(){ vec3 c = texture2D(t, v).rgb * 4.0; c += texture2D(t, v + px).rgb + texture2D(t, v - px).rgb + texture2D(t, v + vec2(px.x, -px.y)).rgb + texture2D(t, v - vec2(px.x, -px.y)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }');
    this.up = mk('uniform sampler2D b; void main(){ vec3 c = vec3(0.0); c += texture2D(t, v + vec2(px.x, 0.0)).rgb + texture2D(t, v - vec2(px.x, 0.0)).rgb + texture2D(t, v + vec2(0.0, px.y)).rgb + texture2D(t, v - vec2(0.0, px.y)).rgb; c = c * 2.0 + texture2D(t, v + px).rgb + texture2D(t, v - px).rgb + texture2D(t, v + vec2(px.x, -px.y)).rgb + texture2D(t, v - vec2(px.x, -px.y)).rgb; gl_FragColor = vec4(texture2D(b, v).rgb + c / 12.0, 1.0); }', { b: { value: null } });
    this.final = mk(`uniform sampler2D b; uniform float bloom, expo, blur, vig, sat, time, desat, aspect; uniform vec2 focus; uniform vec4 flash; uniform vec3 ring; uniform vec3 ringC;
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      void main(){
        vec2 uv = v, q = (v - ring.xy) * vec2(aspect, 1.0); float rd = length(q) + 1e-4;
        float w = exp(-pow((rd - ring.z) / 0.07, 2.0)) * step(0.001, ring.z) * max(0.0, 1.0 - ring.z / 2.2);
        uv -= q / rd / vec2(aspect, 1.0) * w * 0.05;
        vec3 c = texture2D(t, uv).rgb;
        if (blur > 0.002) { vec2 dir = (uv - focus); float a = blur * smoothstep(0.18, 0.75, length(dir * vec2(aspect, 1.0))); for (int i = 1; i < 7; i++) c += texture2D(t, uv - dir * a * float(i) / 7.0).rgb; c /= 7.0; }
        c += texture2D(b, uv).rgb * bloom;
        c += ringC * w * 1.6;
        c *= expo;
        c = aces(c);
        c = pow(c, vec3(1.0 / 2.2));
        float g = dot(c, vec3(0.3, 0.59, 0.11));
        c = mix(vec3(g), c, sat * (1.0 - desat));
        c = mix(c, c * vec3(0.72, 0.95, 1.08), desat * 0.6);
        float d = length((v - 0.5) * vec2(1.15, 1.0)); c *= 1.0 - vig * smoothstep(0.35, 0.95, d);
        c = mix(c, flash.rgb, flash.a);
        c += (fract(sin(dot(v * 917.0 + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
        gl_FragColor = vec4(c, 1.0);
      }`, { b: { value: null }, bloom: { value: 0.55 }, expo: { value: 0.95 }, blur: { value: 0 }, vig: { value: 0.3 }, sat: { value: 1.16 }, time: { value: 0 }, desat: { value: 0 }, aspect: { value: 1 }, focus: { value: new THREE.Vector2(0.5, 0.55) }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, ring: { value: new THREE.Vector3(0.5, 0.5, 0) }, ringC: { value: col(C.aqua) } });
    this.u = this.final.uniforms; this.rts = [];
    this.hdr = !!(r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
  }
  size(w, h, msaa) {
    const type = this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.main?.dispose(); this.rts.forEach((x) => x.forEach((y) => y.dispose())); this.rts = [];
    this.main = new THREE.WebGLRenderTarget(w, h, { type, samples: msaa });
    let a = Math.max(2, w >> 1), b = Math.max(2, h >> 1);
    for (let i = 0; i < 5; i++) { const o = { type, depthBuffer: false }; this.rts.push([new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)]); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
    this.u.aspect.value = w / h;
  }
  pass(m, src, dst, tex2) {
    m.uniforms.t.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); if (tex2) m.uniforms.b.value = tex2.texture;
    this.quad.material = m; this.r.setRenderTarget(dst); this.r.render(this.scene, this.cam);
  }
  render(scene, cam) {
    const R = this.rts;
    this.r.setRenderTarget(this.main); this.r.render(scene, cam);
    this.pass(this.bright, this.main, R[0][0]);
    for (let i = 1; i < R.length; i++) this.pass(this.down, R[i - 1][0], R[i][0]);
    let up = R[R.length - 1][0];
    for (let i = R.length - 2; i >= 0; i--) { this.pass(this.up, up, R[i][1], R[i][0]); up = R[i][1]; }
    this.pass(this.final, this.main, null, up);
  }
}

// ---------- canvas textures ----------
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
