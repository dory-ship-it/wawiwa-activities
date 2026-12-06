// Shared by tools/voice.mjs, tools/build-pt.mjs and tools/check.mjs: the Portuguese voice tracks.
//   i18n/voice.json   model, settings, the voices and the 9 tracks (6 narration, 3 avatar)
//   i18n/pt-PT.json   the script of a track = the "pt" text of its cues (a cue with "drop": true is left out)
// One source: audio, Portuguese captions and Portuguese timings are all made from those cue texts.
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseVtt, normCue } from './cuts-lib.mjs';

export const PT_MEDIA = 'assets/media/pt-PT';
export const PT_CAPTIONS = 'assets/captions/pt-PT';
export const EN_CAPTIONS = 'assets/captions/en';
export const CACHE_FILE = 'i18n/voice-cache.json';
export const INDEX_FILE = PT_MEDIA + '/index.json';

const readJson = (root, p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

/** The words sent to the voice: the cues in order, one space between two cues, line breaks kept.
    spans[i] = where cue i sits in the text (from, to: offsets, "to" not included). */
export function buildScript(cueTexts) {
  let text = ''; const spans = [];
  for (const raw of cueTexts) {
    const t = String(raw).replace(/\r\n|\r/g, '\n').trim();
    if (text) text += ' ';
    spans.push({ from: text.length, to: text.length + t.length });
    text += t;
  }
  return { text, spans };
}

/** Every track of i18n/voice.json with its script, its hash and its files. problems: what is missing. */
export function describeTracks(root) {
  const voice = readJson(root, 'i18n/voice.json');
  const pt = readJson(root, 'i18n/pt-PT.json');
  const en = readJson(root, 'content/aife.en.json');
  const problems = [];
  const tracks = [];
  for (const [id, t] of Object.entries(voice.tracks || {})) {
    const where = `track ${id} (screen ${t.screen})`;
    const v = (voice.voices || {})[t.voice];
    if (!v || !v.id) problems.push(`${where}: voice "${t.voice}" has no id in i18n/voice.json → voices`);
    if (!['narration', 'avatar'].includes(t.kind)) problems.push(`${where}: kind must be "narration" or "avatar", found "${t.kind}"`);
    const cap = (pt.captions || {})[id];
    if (!cap) { problems.push(`${where}: no script: i18n/pt-PT.json → captions has no entry "${id}"`); continue; }
    const kept = cap.cues.filter(c => !c.drop);
    kept.forEach((c, i) => { if (!c.pt || !String(c.pt).trim()) problems.push(`${where}: cue ${i + 1} ("${normCue(c.enNew || c.en)}") has no Portuguese text`); });
    if (!kept.length) problems.push(`${where}: the script is empty`);
    const cues = kept.map(c => String(c.pt || '').replace(/\r\n|\r/g, '\n').trim());
    const { text, spans } = buildScript(cues);
    const enMedia = en.screens[t.screen - 1]?.media?.[id]?.src || null;
    if (!enMedia) problems.push(`${where}: content/aife.en.json has no media "${id}" on screen ${t.screen}`);
    else if (t.en_media && t.en_media !== enMedia) problems.push(`${where}: i18n/voice.json says the English media is ${t.en_media}, the content plays ${enMedia}`);
    if (t.kind === 'avatar' && !t.lipsync) problems.push(`${where}: an avatar track needs a "lipsync" path in i18n/voice.json`);
    // decision 7: a track is generated again only when this changes (voice, model, settings, script)
    const hash = createHash('sha256').update(JSON.stringify({
      voice_id: v?.id || '', model_id: voice.model_id, output_format: voice.output_format, voice_settings: voice.voice_settings,
      loudness_lufs: voice.loudness_lufs, cues,
    })).digest('hex');
    tracks.push({
      id, screen: t.screen, kind: t.kind, voiceKey: t.voice, voiceId: v?.id || '', voiceName: v?.name || '',
      cues, script: text, spans, chars: text.length, hash, enMedia,
      audio: `${PT_MEDIA}/${id}${t.kind === 'avatar' ? '.audio' : ''}.mp3`,
      timing: `${PT_MEDIA}/${id}.timing.json`,
      lipsync: t.kind === 'avatar' ? t.lipsync : null,
    });
  }
  return { voice, pt, tracks, problems };
}

/** The timing file of a track, when its audio is there too. */
export function readTiming(root, track) {
  if (!existsSync(join(root, track.timing)) || !existsSync(join(root, track.audio))) return null;
  try { return readJson(root, track.timing); } catch { return null; }
}

/** Cue times in the generated audio, from the character alignment the API returns.
    A cue starts with its first letter and ends with its last. → [{ start, end }] in ms. */
export function cueTimesFromAlignment(script, spans, alignment) {
  const chars = alignment?.characters, st = alignment?.character_start_times_seconds, et = alignment?.character_end_times_seconds;
  if (!Array.isArray(chars) || !Array.isArray(st) || !Array.isArray(et) || !chars.length || st.length !== chars.length || et.length !== chars.length) throw new Error('the response carries no usable character alignment');
  const isWs = (c) => /\s/.test(c);
  const A = []; // alignment entry of every non-space character it reports
  chars.forEach((c, i) => { for (const ch of String(c)) if (!isWs(ch)) A.push(i); });
  const S = []; // offset of every non-space character of the script
  for (let i = 0; i < script.length; i++) if (!isWs(script[i])) S.push(i);
  if (!A.length || !S.length) throw new Error('the alignment or the script is empty');
  const exact = A.length === S.length;
  const at = (k) => A[exact ? k : Math.min(A.length - 1, Math.round(k * (A.length - 1) / Math.max(1, S.length - 1)))];
  const out = spans.map((sp) => {
    let k1 = S.findIndex(o => o >= sp.from), k2 = -1;
    for (let k = S.length - 1; k >= 0; k--) if (S[k] < sp.to) { k2 = k; break; }
    if (k1 < 0 || k2 < k1) throw new Error('a cue has no letters');
    return { start: Math.round(st[at(k1)] * 1000), end: Math.round(et[at(k2)] * 1000) };
  });
  // in order, never overlapping, never empty
  out.forEach((c, i) => {
    if (i && c.start < out[i - 1].start + 1) c.start = out[i - 1].start + 1;
    if (i && out[i - 1].end > c.start) out[i - 1].end = c.start;
    if (c.end < c.start + 50) c.end = c.start + 50;
  });
  for (let i = 0; i < out.length - 1; i++) if (out[i].end > out[i + 1].start) out[i].end = Math.max(out[i].start + 1, out[i + 1].start);
  return { cues: out, exact };
}

/** The Portuguese caption files: the Portuguese cue texts of i18n/pt-PT.json on
      - the times of the generated Portuguese audio, when the track has it (assets/media/pt-PT/<id>.timing.json), or
      - the times of the English media (the English captions), while it has none.
    → { files: [[path, text]], cues, missing: [..] }. Used by build-pt (build and --check) and by voice.mjs. */
export function ptCaptionFiles(root, writeVtt) {
  const pt = readJson(root, 'i18n/pt-PT.json');
  const voiceTracks = existsSync(join(root, 'i18n/voice.json')) ? new Map(describeTracks(root).tracks.map(t => [t.id, t])) : new Map();
  const missing = []; const files = []; let cues = 0; const ids = [];
  for (const f of readdirSync(join(root, EN_CAPTIONS)).filter(f => f.endsWith('.vtt')).sort()) {
    const id = f.replace(/\.vtt$/, '');
    const vtt = parseVtt(readFileSync(join(root, EN_CAPTIONS, f), 'utf8'));
    const track = pt.captions[id];
    if (!track) { missing.push(`captions ${id}: no entry in i18n/pt-PT.json`); continue; }
    const kept = track.cues.filter(c => !c.drop);
    if (kept.length !== vtt.cues.length) { missing.push(`captions ${id}: ${vtt.cues.length} English cues, ${kept.length} Portuguese cues`); continue; }
    // match by the English text; index order is the fallback when the texts differ but the counts agree
    const byText = new Map(kept.map(c => [normCue(c.enNew || c.en), c]));
    const vt = voiceTracks.get(id);
    const timing = vt ? readTiming(root, vt) : null;
    const own = timing && Array.isArray(timing.cues) && timing.cues.length === kept.length ? timing : null;
    const outCues = vtt.cues.map((c, i) => {
      const m = byText.get(normCue(c.text)) || kept[i];
      if (!m.pt || !m.pt.trim()) missing.push(`captions ${id} cue ${i + 1}: no Portuguese text for "${normCue(c.text)}"`);
      return { start: own ? own.cues[i].ptStart : c.start, end: own ? own.cues[i].ptEnd : c.end, text: (m.pt || '').replace(/\r\n|\r/g, '\n') };
    });
    const source = own ? `the times of the Portuguese voice (${vt.timing})` : `the timings of ${EN_CAPTIONS}/${f}`;
    files.push([`${PT_CAPTIONS}/${id}.vtt`, writeVtt({ header: `WEBVTT\n\nNOTE\nKind: captions\nLanguage: pt-PT\nSource: i18n/pt-PT.json on ${source}`, cues: outCues })]);
    cues += outCues.length; ids.push(id);
  }
  return { files, cues, missing, ids };
}

/** assets/media/pt-PT/index.json: the one file the page reads to know which Portuguese voices exist.
    Built from the timing files that are there (with their audio); empty until the first voice run. */
export function buildIndex(root) {
  const { tracks } = describeTracks(root);
  const out = {
    $comment: 'Portuguese voices of the AI for Everyone self-study that exist as files. Written by tools/voice.mjs from the <track>.timing.json files beside it; read by the page (src/engine.js). A narration track listed here plays its "src" in Portuguese mode. An avatar track plays its "lipsync" video when that file exists; until then the English video plays with Portuguese captions. Times are ms.',
    tracks: {},
  };
  for (const t of tracks) {
    const timing = readTiming(root, t);
    if (!timing || !Array.isArray(timing.cues)) continue;
    out.tracks[t.id] = {
      screen: t.screen, kind: t.kind,
      ...(t.kind === 'narration' ? { src: t.audio } : { audio: t.audio, lipsync: t.lipsync }),
      enDurationMs: timing.enDurationMs, ptDurationMs: timing.ptDurationMs,
      cues: timing.cues.map(c => ({ enStart: c.enStart, enEnd: c.enEnd, ptStart: c.ptStart, ptEnd: c.ptEnd })),
    };
  }
  return JSON.stringify(out, null, 1) + '\n';
}
