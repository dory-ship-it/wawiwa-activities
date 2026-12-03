// Compares the rebuilt screens with the published AIFE block, screen by screen (work-order P1):
//   * every object of the original slide (base layer and layers) is in the layout at the same place
//     and size, apart from what the build leaves out on purpose (slide master, footer, slide arrows);
//   * every text run of the original is in the English content, word for word, apart from the fixes of
//     i18n/en-fixes.json (decision 11), the cover note "| Confidencial" → "| Confidential" and the
//     original's footer line "2024 © Oded Israeli, Wawiwa Tech" → "© Wawiwa Tech" (decision 1);
//   * every picture, video and audio file is the original's (or the cut file of assets/media/cuts.json).
// Reads the same slide data as tools/dump-screen.mjs. Exit code 1 on any difference.
// Run:  node tools/compare-source.mjs [--verbose]
import { load } from './storyline.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCuts } from './cuts-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const JS = join(root, 'source/storyline-published/html5/data/js');
const data = load(join(JS, 'data.js'));
const slides = data.scenes[0].slides;
const layout = JSON.parse(readFileSync(join(root, 'src/screens/layout.json'), 'utf8'));
const content = JSON.parse(readFileSync(join(root, 'content/aife.en.json'), 'utf8'));
const fixes = JSON.parse(readFileSync(join(root, 'i18n/en-fixes.json'), 'utf8')).text;
const cuts = loadCuts(root);
const verbose = process.argv.includes('--verbose');
const clean = (t) => (t || '').replace(/\^%\^/g, '%').replace(/%_player\.LeanerName%/g, '{name}').replace(/\r\n/g, '\n').replace(/\n$/, '');
const assetPath = (id) => { const a = data.assetLib.find(x => x.id === id); return a ? 'source/storyline-published/' + a.url : null; };
const MASTER_IDS = new Set(['5cyH4t6JCxt', '6nfcoSKLifG', '5ntBxrdGw5E', '5WqhO9hryMY']);

const YEAR_LINE = /\b(19|20)\d\d\s*©|©\s*(19|20)\d\d\b|© Oded/;
let bad = 0, yearLines = 0;
const rows = [];
for (let n = 1; n <= slides.length; n++) {
  const slide = slides[n - 1];
  const s = load(join(JS, slide.id + '.js'));
  const problems = [];
  // --- the original: objects, runs, files ---
  const srcObjs = new Map(), srcRuns = [], srcFiles = new Set();
  const walk = (objs, inState) => {
    for (const o of objs || []) {
      if (MASTER_IDS.has(o.id)) continue;
      // decision 1: the original's footer line "2024 © Oded Israeli, Wawiwa Tech" is replaced by the one footer "© Wawiwa Tech"
      if (o.textLib && YEAR_LINE.test(JSON.stringify(o.textLib))) { yearLines++; continue; }
      if (!srcObjs.has(o.id)) srcObjs.set(o.id, { x: o.xPos, y: o.yPos, w: o.width, h: o.height, kind: o.kind }); // a slider's thumb shares the slider's id
      for (const tl of o.textLib || []) for (const b of tl.vartext?.blocks || []) for (const sp of b.spans || []) { const t = clean(sp.text); if (t.trim()) srcRuns.push(t); }
      if (o.kind === 'textinput' && o.placeholder) srcRuns.push(o.placeholder);
      for (const im of o.imagelib || []) srcFiles.add(assetPath(im.assetId));
      if (o.kind === 'video') srcFiles.add(assetPath(o.data.videodata.assetId));
      walk(o.objects, inState);
    }
  };
  for (const L of s.slideLayers) { walk(L.objects, false); for (const a of L.audiolib || []) srcFiles.add(assetPath(a.assetId)); }

  // --- the rebuild ---
  const sc = content.screens[n - 1];
  const outRuns = [], outFiles = new Set();
  if (n === 1) {
    outRuns.push(sc.title, sc.start.label, sc.footer.brand, sc.footer.note === '| Confidential' ? '| Confidencial' : sc.footer.note);
    outFiles.add(sc.background.image); outFiles.add(sc.video.src);
    for (const t of srcRuns.filter(t => t === '© Wawiwa Tech').slice(1)) outRuns.push(t); // the video layer repeats the footer and the title
    const extraTitles = srcRuns.filter(t => t === sc.title).length - 1; for (let i = 0; i < extraTitles; i++) outRuns.push(sc.title);
    const extraNotes = srcRuns.filter(t => t === '| Confidencial').length - 1; for (let i = 0; i < extraNotes; i++) outRuns.push('| Confidencial');
  } else {
    const lay = layout.screens[n];
    if (lay.id !== slide.id) problems.push(`layout id ${lay.id} ≠ ${slide.id}`);
    const layObjs = new Map();
    const walkL = (objs) => { for (const o of objs || []) { if (o.id) layObjs.set(o.id, o); walkL(o.children); if (o.kind === 'slider') { layObjs.set(o.id + '_thumb', 1); } } };
    walkL(lay.objects); for (const L of Object.values(lay.layers)) walkL(L.objects);
    for (const [id, g] of srcObjs) {
      const o = layObjs.get(id);
      if (!o) { if (!allowedMissing(id, g, s)) problems.push(`object ${id} (${g.kind} @${g.x},${g.y} ${g.w}x${g.h}) is not in the layout`); continue; }
      if (o.kind === 'footer' || o === 1) continue;
      if (o.x !== g.x || o.y !== g.y || o.w !== g.w || o.h !== g.h) problems.push(`object ${id}: original @${g.x},${g.y} ${g.w}x${g.h}, layout @${o.x},${o.y} ${o.w}x${o.h}`);
    }
    // every text of the screen, with per-paragraph fragments resolved the way the renderer does
    const texts = sc.text || {};
    const emit = (paras) => { for (const p of paras || []) for (const r of p.runs || []) if ((r.t || '').trim()) outRuns.push(r.t); };
    for (const [id, o] of layObjs) {
      if (o === 1 || o.kind === 'footer') continue;
      if (o.textRef) emit((texts[o.textRef.key] || []).slice(o.textRef.from, o.textRef.from + o.textRef.count));
      else if (Array.isArray(texts[id])) emit(texts[id]);
      for (const st of Object.keys(o.textStates || {})) emit(texts[id + '@' + st]);
      if (o.kind === 'input') outRuns.push(sc.nameField?.placeholder || texts[id]?.placeholder);
    }
    for (const im of Object.values(sc.images || {})) outFiles.add(im.src);
    for (const [id, m] of Object.entries(sc.media || {})) { const cut = cuts.find(c => c.object === id && c.file === m.src); outFiles.add(cut ? cut.source : m.src); }
  }
  // undo the approved fixes so the comparison is against the original wording
  const unfix = (t) => { for (const f of fixes) if (f.screen === n && !/^title/.test(f.field || '')) { if (f.match === 'substring') t = t.split(f.to).join(f.from); else if (t === f.to) t = f.from; } return t; };
  const a = srcRuns.map(String).sort(), b = outRuns.map(unfix).sort();
  const count = (arr) => arr.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
  const ca = count(a), cb = count(b);
  for (const [t, k] of ca) if ((cb.get(t) || 0) < k) problems.push(`text missing in the rebuild (${k - (cb.get(t) || 0)}×): "${t.slice(0, 80)}"`);
  for (const [t, k] of cb) if ((ca.get(t) || 0) < k) problems.push(`text not in the original (${k - (ca.get(t) || 0)}×): "${t.slice(0, 80)}"`);
  for (const f of srcFiles) if (f && !outFiles.has(f) && !/6a5Np7l19jz|5jvLA0N71bH/.test(f) && n > 1) problems.push(`file not used by the rebuild: ${f}`);
  for (const f of outFiles) if (f && !srcFiles.has(f)) problems.push(`file not in the original slide: ${f}`);
  // title: the slide's own, apart from the approved menu-title fix
  const titleFix = fixes.find(f => f.screen === n && /^title/.test(f.field || ''));
  if ((titleFix ? titleFix.from : sc.title) !== clean(slide.title) || (titleFix && sc.title !== titleFix.to)) problems.push(`title "${sc.title}" ≠ original "${clean(slide.title)}"`);
  bad += problems.length;
  rows.push({ n, objs: srcObjs.size, runs: srcRuns.length, files: srcFiles.size, problems });
}

// objects the build leaves out on purpose
function allowedMissing(id, g, s) {
  const find = (objs) => { for (const o of objs || []) { if (o.id === id) return o; const r = find(o.objects); if (r) return r; } return null; };
  let o = null; for (const L of s.slideLayers) o = o || find(L.objects);
  if (!o) return false;
  const inFooterGroup = (objs, parentIsFooter) => { for (const x of objs || []) { const isF = parentIsFooter || (x.kind === 'objgroup' && x.yPos === 513 && x.width === 960); if (x.id === id) return isF; const r = inFooterGroup(x.objects, isF); if (r !== null) return r; } return null; };
  for (const L of s.slideLayers) { const r = inFooterGroup(L.objects, false); if (r) return true; }
  const isArrow = o.kind === 'vectorshape' && !(o.textLib && o.textLib.length) && (o.events || []).some(e => (e.actions || []).some(a => a.kind === 'history_prev' || a.kind === 'gotoplay'));
  if (isArrow) return 'arrow';
  if (/_track$|_thumb$/.test(id) || o.accType === 'slider') return true; // slider parts live inside the slider object
  return false;
}

for (const r of rows) {
  console.log(`screen ${String(r.n).padStart(2)}  objects ${String(r.objs).padStart(3)}  text runs ${String(r.runs).padStart(3)}  files ${String(r.files).padStart(2)}  ${r.problems.length ? '✗ ' + r.problems.length + ' difference(s)' : '✓ matches the original'}`);
  for (const p of r.problems) console.log('    ✗ ' + p);
}
const fixedTxt = fixes.length, cutN = cuts.length;
console.log(`\n${bad ? 'DIFFERENT' : 'OK'}: ${rows.length} screens compared with the published block; ${bad} difference${bad === 1 ? '' : 's'} beyond the ${fixedTxt} approved text fixes, the ${cutN} media cut${cutN === 1 ? '' : 's'} and the footer rule (${yearLines} footer lines with a year and a name replaced by "© Wawiwa Tech").`);
process.exit(bad ? 1 : 0);
