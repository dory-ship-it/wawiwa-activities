// Build check: validates the content files (English and Portuguese) and the files they point at, and that
// the Portuguese files are exactly what tools/build-pt.mjs builds from the English and i18n/pt-PT.json
// (so: 0 untranslated runs, every player label translated, 52 cues per language), and that every voice
// track of i18n/voice.json has a voice id and a script. Exit code 1 on any problem.
// Run:  node tools/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseVtt } from './cuts-lib.mjs';
import { describeTracks, readTiming, buildIndex, CACHE_FILE, INDEX_FILE } from './voice-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const TOTAL = 22;
const KNOWN_TYPES = new Set(['cover-video', 'media-text', 'section', 'agenda', 'timeline-slider', 'reveal', 'carousel', 'audio-hotspots', 'youtube']);
const LANGS = [
  { code: 'en', file: 'content/aife.en.json', captions: 'assets/captions/en', note: '| Confidential' },
  { code: 'pt-PT', file: 'content/aife.pt-PT.json', captions: 'assets/captions/pt-PT', note: '| Confidencial' },
];

const layout = read('src/screens/layout.json');
const eachObj = (objs, fn) => { for (const o of objs || []) { fn(o); if (o.children) eachObj(o.children, fn); } };
const walkFiles = (v, path) => {
  if (typeof v === 'string') { if (/^(source|assets)\//.test(v) && !existsSync(join(root, v))) problems.push(`${path}: file not found ${v}`); }
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walkFiles(x, `${path}.${k}`);
};
walkFiles(layout, 'layout');
for (let n = 2; n <= TOTAL; n++) if (!layout.screens[n]) problems.push(`layout missing for screen ${n}`);
if (Object.keys(layout.screens).length !== TOTAL - 1) problems.push(`layout has ${Object.keys(layout.screens).length} screens, expected ${TOTAL - 1} (2 to ${TOTAL})`);

// caption tracks the layout uses
const tracks = new Set();
for (const s of Object.values(layout.screens)) { eachObj(s.objects, (o) => { if (o.video?.captions) tracks.add(o.video.captions); }); for (const a of Object.values(s.audio || {})) if (a.captions) tracks.add(a.captions); }

const cueCount = {};
for (const L of LANGS) {
  const content = read(L.file);
  const tag = `[${L.code}]`;
  if (content.lang !== L.code) problems.push(`${tag} "lang" is ${content.lang}`);
  if (!Array.isArray(content.screens) || content.screens.length !== TOTAL) problems.push(`${tag} expected ${TOTAL} screens, found ${content.screens?.length}`);
  const ids = new Set();
  content.screens.forEach((s, i) => {
    if (s.n !== i + 1) problems.push(`${tag} screen ${i + 1}: n is ${s.n}`);
    if (!s.id || ids.has(s.id)) problems.push(`${tag} screen ${s.n}: missing or duplicate id`);
    ids.add(s.id);
    if (!KNOWN_TYPES.has(s.type)) problems.push(`${tag} screen ${s.n}: unknown type "${s.type}"`);
    if (!s.title) problems.push(`${tag} screen ${s.n}: missing title`);
    if (s.n > 1 && layout.screens[s.n] && layout.screens[s.n].id !== s.id) problems.push(`${tag} screen ${s.n}: id differs from the layout`);
  });
  walkFiles(content, `${tag} content`);

  // no slide arrows (a textless shape whose click only navigates), every narration id is real media,
  // and nothing leads past the last screen (screens 23-33 of the shared Storyline are not part of this page)
  for (const [n, s] of Object.entries(layout.screens)) {
    const all = [...s.objects, ...Object.values(s.layers).flatMap(x => x.objects)];
    eachObj(all, (o) => {
      const acts = o.on?.click || [];
      if (o.kind === 'shape' && !o.text && acts.length && acts.every(a => a.goto !== undefined)) problems.push(`screen ${n}: slide arrow ${o.id} is still in the layout`);
      for (const a of acts) if (typeof a.goto === 'number' && (a.goto < 1 || a.goto > TOTAL)) problems.push(`screen ${n}: ${o.id} jumps to screen ${a.goto}`);
    });
    if (s.dragdrop) problems.push(`screen ${n}: a drag-and-drop is in the layout (screens 23-33 must stay out)`);
    const media = content.screens[n - 1]?.media || {};
    for (const id of s.narration || []) if (!media[id]?.src) problems.push(`${tag} screen ${n}: narration ${id} has no media`);
  }

  // footer rules: "© Wawiwa Tech" everywhere, no year, no author name; the cover note per language
  const all = JSON.stringify({ ...content, ui: Object.values(content.ui || {}) }); // the ui map is keyed on the English labels: only its values are shown
  if (/\b(19|20)\d\d\s*©/.test(all) || /©\s*(19|20)\d\d\b/.test(all)) problems.push(`${tag} a footer still carries a year`);
  if (/Oded/i.test(all)) problems.push(`${tag} an author name is still in the content`);
  if (content.footer?.text !== '© Wawiwa Tech') problems.push(`${tag} footer text must be "© Wawiwa Tech", found "${content.footer?.text}"`);
  const cover = content.screens[0]?.footer || {};
  if (cover.brand !== '© Wawiwa Tech' || cover.note !== L.note) problems.push(`${tag} cover footer must read "© Wawiwa Tech ${L.note}", found "${cover.brand} ${cover.note}"`);
  if (L.code === 'en' && /Confidencial/.test(all)) problems.push(`${tag} "Confidencial" must be "Confidential" in English`);
  if (L.code !== 'en' && /Confidential/.test(all)) problems.push(`${tag} "Confidential" must be "Confidencial" in Portuguese`);

  // captions: one file per track, in this language's folder
  let cues = 0;
  for (const id of tracks) {
    const p = `${L.captions}/${id}.vtt`;
    if (!existsSync(join(root, p))) { problems.push(`${tag} caption file not found ${p}`); continue; }
    const v = parseVtt(readFileSync(join(root, p), 'utf8'));
    if (!v.cues.length) problems.push(`${tag} ${p} has no cues`);
    v.cues.forEach((c, i) => { if (!(c.end > c.start) || !c.text.trim()) problems.push(`${tag} ${p} cue ${i + 1} is empty or has no length`); if (i && c.start < v.cues[i - 1].end) problems.push(`${tag} ${p} cue ${i + 1} starts before the cue before it ends`); });
    cues += v.cues.length;
  }
  cueCount[L.code] = cues;
}

// decision 11: every text fix is in the English content, and the media cuts are in use
const en = read('content/aife.en.json');
const fixes = read('i18n/en-fixes.json');
const enAll = JSON.stringify(en);
for (const f of fixes.text) {
  const q = (t) => JSON.stringify(t).slice(1, -1);
  if (/^title/.test(f.field || '')) { if (en.screens[f.screen - 1].title !== f.to) problems.push(`en-fixes: screen ${f.screen} title is not fixed`); continue; }
  if (!enAll.includes(q(f.to))) problems.push(`en-fixes: screen ${f.screen}: the fixed text is not in the content: "${f.to.trim().slice(0, 50)}…"`);
  if (enAll.includes(q(f.from))) problems.push(`en-fixes: screen ${f.screen}: the old text is still in the content: "${f.from.trim().slice(0, 50)}…"`);
}
const cutsPath = join(root, 'assets/media/cuts.json');
const cuts = existsSync(cutsPath) ? JSON.parse(readFileSync(cutsPath, 'utf8')) : { cuts: [], notes: ['assets/media/cuts.json not found'] };
for (const c of cuts.cuts) {
  if (!existsSync(join(root, c.file))) problems.push(`cuts: file not found ${c.file}`);
  if (en.screens[c.screen - 1].media?.[c.object]?.src !== c.file) problems.push(`cuts: screen ${c.screen} ${c.object} does not use ${c.file}`);
  // nothing on the slide's timeline may wait for the old media end
  const tl = layout.screens[c.screen].timeline;
  const last = Math.max(...tl.map(t => t.t));
  if (c.kind === 'video' && tl.some(t => t.actions.some(a => a.hide === c.object) && Math.abs(t.t - c.newDurationMs) > 100)) problems.push(`cuts: screen ${c.screen} still hides ${c.object} at the old time`);
  if (!(last < 67000)) problems.push(`cuts: screen ${c.screen} timeline was not re-timed`);
}

// the page must reference only files that exist
for (const f of ['index.html', 'src/engine.js', 'src/main.js', 'src/fit.js', 'src/frame.css', 'src/fonts.css', 'src/components/index.js', 'src/screen.js', 'src/screens/layout.json', 'source/storyline-published/html5/data/js/paths.js', 'tools/test-fit.mjs', 'package.json']) if (!existsSync(join(root, f))) problems.push(`missing ${f}`);
const fontsCss = readFileSync(join(root, 'src/fonts.css'), 'utf8');
for (const m of fontsCss.matchAll(/url\(([^)]+)\)/g)) { const p = join(root, 'src', m[1]); if (!existsSync(p)) problems.push(`fonts.css: file not found ${m[1]}`); }
// every Storyline font subset the slide fonts name must be declared (the names differ per published block)
const frameCss = readFileSync(join(root, 'src/frame.css'), 'utf8');
const declared = new Set([...fontsCss.matchAll(/font-family:'([^']+)'/g)].map(m => m[1]));
for (const line of frameCss.matchAll(/--font-[a-z-]+:\s*([^;]+);/g)) for (const fam of line[1].matchAll(/'([^']+)'/g)) if (/Charset|CharsBold/.test(fam[1]) && !declared.has(fam[1])) problems.push(`frame.css names the font "${fam[1]}", which fonts.css does not declare`);

// Portuguese: the same screens, objects and paragraphs as English, and up to date with the translations
{
  const en = read('content/aife.en.json'), pt = read('content/aife.pt-PT.json');
  if (pt.lang !== 'pt-PT') problems.push(`[pt-PT] "lang" must be pt-PT, found "${pt.lang}"`);
  for (let i = 0; i < TOTAL; i++) {
    const a = en.screens[i], b = pt.screens[i]; if (!a || !b) continue;
    const shape = (sc) => JSON.stringify([sc.id, sc.type, Object.entries(sc.text || {}).map(([id, v]) => [id, Array.isArray(v) ? v.map(p => (p.runs || []).length) : 'field']), sc.images, sc.media, sc.links]);
    if (shape(a) !== shape(b)) problems.push(`[pt-PT] screen ${i + 1}: objects, paragraphs, pictures or media differ from English`);
  }
  if (cueCount.en !== cueCount['pt-PT']) problems.push(`caption cues differ: en ${cueCount.en}, pt-PT ${cueCount['pt-PT']}`);
  if (cueCount.en !== 52) problems.push(`expected 52 caption cues per language (48 in the source, minus the 2 cut on screen 3, plus the 6 written for screen 12), found ${cueCount.en}`);
  const r = spawnSync(process.execPath, [join(root, 'tools/build-pt.mjs'), '--check'], { encoding: 'utf8' });
  if (r.status !== 0) problems.push('[pt-PT] ' + (r.stderr || r.stdout || 'tools/build-pt.mjs --check failed').trim());
}

// Portuguese voices (i18n/voice.json): every track has a voice id and a script in i18n/pt-PT.json, every
// narrated media of the page has a track, and the generated files agree with each other
const notes = [];
let voiceLine = '';
{
  const v = describeTracks(root);
  problems.push(...v.problems.map(p => 'voices: ' + p));
  const narrated = new Set(Object.values(layout.screens).flatMap(s => s.narration || []));
  for (const id of narrated) if (!v.tracks.some(t => t.id === id)) problems.push(`voices: ${id} is a voice of the page but has no track in i18n/voice.json`);
  for (const t of v.tracks) {
    if (!narrated.has(t.id)) problems.push(`voices: track ${t.id} of i18n/voice.json is not a voice of screen ${t.screen}`);
    if (!existsSync(join(root, 'assets/captions/en', t.id + '.vtt'))) problems.push(`voices: track ${t.id} has no English captions (assets/captions/en/${t.id}.vtt)`);
    const timing = readTiming(root, t);
    if (existsSync(join(root, t.timing)) !== existsSync(join(root, t.audio))) problems.push(`voices: track ${t.id}: its audio and its timing file must both be there or both be missing (${t.audio}, ${t.timing})`);
    if (timing && (!Array.isArray(timing.cues) || timing.cues.length !== t.cues.length)) notes.push(`voices: track ${t.id}: its audio has ${timing.cues?.length} cues, its script now has ${t.cues.length}; the voice workflow regenerates it on push`);
    else if (timing && timing.hash !== t.hash) notes.push(`voices: track ${t.id}: its audio is older than its script or voice settings; the voice workflow regenerates it on push`);
    if (t.lipsync && existsSync(join(root, t.lipsync)) && !timing) problems.push(`voices: ${t.lipsync} is there but track ${t.id} has no Portuguese audio: a lip-synced video without the audio it was made from`);
  }
  const cachePath = join(root, CACHE_FILE);
  if (existsSync(cachePath)) for (const [id, c] of Object.entries(JSON.parse(readFileSync(cachePath, 'utf8')).tracks || {})) if (c.mock) problems.push(`voices: track ${id} was made with tools/voice-mock.mjs (a test tone, not a voice): it must not be committed`);
  const indexPath = join(root, INDEX_FILE);
  if (!existsSync(indexPath)) problems.push(`voices: ${INDEX_FILE} is missing (the page reads it; tools/voice.mjs writes it)`);
  else if (readFileSync(indexPath, 'utf8') !== buildIndex(root)) problems.push(`voices: ${INDEX_FILE} does not list the timing files beside it; it is written by tools/voice.mjs, never by hand`);
  const withAudio = v.tracks.filter(t => readTiming(root, t));
  const avatars = v.tracks.filter(t => t.kind === 'avatar');
  voiceLine = ` Voices: ${v.tracks.length} tracks, each with a voice id and a script; Portuguese audio for ${withAudio.length}, lip-synced video for ${avatars.filter(t => existsSync(join(root, t.lipsync))).length} of ${avatars.length} avatars.`;
}

if (problems.length) { console.error('CHECK FAILED\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`OK: ${LANGS.map(l => l.code).join(' + ')}, ${TOTAL} screens each, all referenced files present, footer "© Wawiwa Tech" with no year and no author, cover note per language, Portuguese up to date with i18n/pt-PT.json (0 untranslated), ${fixes.text.length} text fixes in place, ${cuts.cuts.length} media cut${cuts.cuts.length === 1 ? '' : 's'} in use, caption cues: ${Object.entries(cueCount).map(([k, v]) => `${k} ${v}`).join(', ')}.${voiceLine}`);
for (const n of notes) console.log('NOTE: ' + n);
for (const n of cuts.notes || []) console.log('NOTE: ' + n);
