// Converts the published block's caption files (story_content/<id>_captions.js, URL-encoded WebVTT)
// into plain .vtt files under assets/captions/en/ (the Portuguese ones are built by tools/build-pt.mjs
// into assets/captions/pt-PT/).
// Work-order decision 11: a track whose media was cut (assets/media/cuts.json) is re-timed, and the cue
// fixes Dor approved are applied: i18n/pt-PT.json → captions marks a cue of a cut track with
// "drop": true (its words were removed) or "enNew" (its new English text).
// Run:  node tools/extract-captions.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCuts, mapTime, parseVtt, writeVtt, normCue } from './cuts-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sc = join(root, 'source/storyline-published/story_content');
const out = join(root, 'assets/captions/en'); mkdirSync(out, { recursive: true });
const cuts = loadCuts(root);
const marks = JSON.parse(readFileSync(join(root, 'i18n/pt-PT.json'), 'utf8')).captions;
let n = 0, total = 0, source = 0;
for (const f of readdirSync(sc).filter(f => f.endsWith('_captions.js')).sort()) {
  const id = f.replace('_captions.js', '');
  const src = readFileSync(join(sc, f), 'utf8');
  const m = /globalLoadJsAsset\('[^']+',\s*(\{.*\})\);?\s*$/s.exec(src);
  if (!m) { console.warn('skip', f); continue; }
  const json = JSON.parse(m[1]);
  const cap = json.captions?.find(c => /^en/.test(c.langCode)) || json.captions?.[0];
  if (!cap) continue;
  const vtt = parseVtt(decodeURIComponent(cap.data));
  source += vtt.cues.length;
  const track = marks[id];
  if (!track) throw new Error(`${id}: no entry in i18n/pt-PT.json → captions`);
  if (track.cues.length !== vtt.cues.length) throw new Error(`${id}: ${vtt.cues.length} cues in the source, ${track.cues.length} in i18n/pt-PT.json`);
  const cut = cuts.find(c => c.object === id);
  const marked = track.cues.some(c => c.drop || c.enNew);
  if (marked && !cut) console.warn(`NOTE ${id}: cue fixes are marked but the media is not cut (no entry in assets/media/cuts.json); the source captions are kept as they are`);
  const cues = [];
  vtt.cues.forEach((c, i) => {
    const mark = track.cues[i];
    if (normCue(mark.en) !== normCue(c.text)) throw new Error(`${id} cue ${i + 1}: the source says "${normCue(c.text)}", i18n/pt-PT.json says "${normCue(mark.en)}"`);
    if (!cut) { cues.push(c); return; }
    if (mark.drop) return;
    const start = mapTime(c.start, cut), end = mapTime(c.end, cut);
    if (end - start < 200) throw new Error(`${id} cue ${i + 1}: almost nothing is left of it after the cut, but it is not marked "drop"`);
    cues.push({ start, end, text: mark.enNew || c.text });
  });
  writeFileSync(join(out, id + '.vtt'), writeVtt({ header: vtt.header, cues }));
  console.log(`${id}: ${vtt.cues.length} → ${cues.length} cues${cut ? ` (re-timed for the ${cut.removedMs} ms cut)` : ''}`);
  n++; total += cues.length;
}
console.log(`${n} caption files written to assets/captions/en/: ${total} cues (${source} in the source)`);
