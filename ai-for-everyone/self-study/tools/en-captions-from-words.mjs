// English captions for a video that speaks but has no caption track in the published block
// (voices work-order, decision 6: screen 12, "Drama over AI").
// i18n/pt-PT.json → captions marks such a track with "source": "words.json" and lists its English cues.
// The word timings of its media are in tools/data/<media>.words.json (faster-whisper, tools/word-timings.py).
// The words are grouped into the cues by their text: a cue starts with its first word and ends with its last.
// Nothing is guessed: when the words do not spell the cues exactly, the tool fails and writes nothing.
// Run:  node tools/en-captions-from-words.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeVtt } from './cuts-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const pt = read('i18n/pt-PT.json');
const en = read('content/aife.en.json');
const dataDir = join(root, 'tools/data');
const wordFiles = readdirSync(dataDir).filter(f => f.endsWith('.words.json')).map(f => ({ f, ...JSON.parse(readFileSync(join(dataDir, f), 'utf8')) }));
const key = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ''); // letters and digits only: "78", "%" → "78"

const tracksFromWords = () => Object.entries(pt.captions).filter(([, t]) => t.source === 'words.json').map(([id]) => id);

const problems = [];
const out = [];
for (const id of tracksFromWords()) {
  const track = pt.captions[id];
  const media = en.screens[track.screen - 1]?.media?.[id]?.src;
  const wf = wordFiles.find(w => w.file === media);
  if (!media || !wf) { problems.push(`${id}: no word timings in tools/data/ for ${media || 'its media (not in content/aife.en.json)'}`); continue; }
  const words = wf.words.filter(w => key(w.w)); // a lone "%" carries no letters: it belongs to the number before it
  let i = 0;
  const cues = [];
  for (const [n, c] of track.cues.entries()) {
    const want = key(c.en);
    let got = '', first = i;
    while (i < words.length && got.length < want.length) got += key(words[i++].w);
    if (got !== want) { problems.push(`${id} cue ${n + 1}: the words say "${words.slice(first, i).map(w => w.w).join(' ')}", i18n/pt-PT.json says "${c.en}"`); break; }
    // the end is the last spoken token of the cue, a trailing "%" included
    const lastWord = words[i - 1]; let end = lastWord.end;
    const raw = wf.words; const at = raw.indexOf(lastWord);
    for (let j = at + 1; j < raw.length && !key(raw[j].w); j++) end = raw[j].end;
    cues.push({ start: Math.round(words[first].start * 1000), end: Math.round(end * 1000), text: c.en });
  }
  if (cues.length === track.cues.length && i !== words.length) problems.push(`${id}: ${words.length - i} word(s) are left after the last cue ("${words.slice(i).map(w => w.w).join(' ')}")`);
  cues.forEach((c, n) => { if (!(c.end > c.start)) problems.push(`${id} cue ${n + 1} has no length`); if (n && c.start < cues[n - 1].end) problems.push(`${id} cue ${n + 1} starts before the cue before it ends`); });
  out.push({ id, file: wf.f, cues });
}
if (problems.length) { console.error('FAILED, nothing written:\n- ' + problems.join('\n- ')); process.exit(1); }
mkdirSync(join(root, 'assets/captions/en'), { recursive: true });
for (const t of out) {
  writeFileSync(join(root, 'assets/captions/en', t.id + '.vtt'), writeVtt({ header: `WEBVTT\n\nNOTE\nKind: captions\nLanguage: en\nSource: tools/data/${t.file} (word timings), cue texts from i18n/pt-PT.json`, cues: t.cues }));
  console.log(`${t.id}: ${t.cues.length} cues written to assets/captions/en/${t.id}.vtt (${(t.cues[0].start / 1000).toFixed(2)} s to ${(t.cues.at(-1).end / 1000).toFixed(2)} s)`);
}
if (!out.length) console.log('No track in i18n/pt-PT.json → captions is marked "source": "words.json".');
