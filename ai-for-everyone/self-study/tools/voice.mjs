// Portuguese voices: the narrator and the three avatars, generated with ElevenLabs.
// One source: the script of a track is the "pt" text of its cues in i18n/pt-PT.json (captions = script).
// Voices, model and settings: i18n/voice.json.
//
// For every track whose voice, model, settings or script changed (cache: i18n/voice-cache.json) it
//   1. asks  POST /v1/text-to-speech/{voice_id}/with-timestamps  for the audio and its character times,
//   2. brings the audio to the loudness in voice.json (ffmpeg loudnorm) and writes
//        assets/media/pt-PT/<track>.mp3          a narration track (the page plays it in Portuguese)
//        assets/media/pt-PT/<track>.audio.mp3    an avatar track (the audio for the lip sync)
//   3. writes assets/media/pt-PT/<track>.timing.json: the English and the Portuguese start and end of every cue,
// then rewrites the Portuguese captions (assets/captions/pt-PT/*.vtt, on the times of the Portuguese voice)
// and assets/media/pt-PT/index.json (what the page reads).
// An avatar track whose audio changed needs a new lip-synced video: the old one, if there is one, said the
// old words, so it is removed and the page shows the English video with Portuguese captions until the new
// one is saved at the "lipsync" path of voice.json.
//
// The API key is read from the environment only (ELEVENLABS_API_KEY; in GitHub Actions: the repo secret of
// that name). It is never printed and never written to a file. Without it nothing is generated (exit 0).
//
// Run:  node tools/voice.mjs            generate what changed
//       node tools/voice.mjs --dry      list the tracks, what would be generated and the character count
//       node tools/voice.mjs --force    generate every track again (spends the characters of all of them)
//       node tools/voice.mjs --only 5ja3woZkoe3,6FxuIoGHztM   only these tracks
// Needs Node 22 (built-in fetch) and ffmpeg + ffprobe. No dependencies.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, appendFileSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseVtt, writeVtt } from './cuts-lib.mjs';
import { describeTracks, cueTimesFromAlignment, ptCaptionFiles, buildIndex, readTiming, PT_MEDIA, EN_CAPTIONS, CACHE_FILE, INDEX_FILE } from './voice-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const FORCE = args.includes('--force');
const ONLY = args.includes('--only') ? String(args[args.indexOf('--only') + 1] || '').split(',').filter(Boolean) : null;
// every environment value is defaulted with ||, never ??: an absent Actions expression arrives as an empty string
const KEY = process.env.ELEVENLABS_API_KEY || '';
const REAL_API = 'https://api.elevenlabs.io';
const API = (process.env.ELEVENLABS_API_URL || REAL_API).replace(/\/+$/, ''); // another address is for tests only (tools/voice-mock.mjs)
const MOCK = API !== REAL_API;
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';
const SUMMARY = process.env.GITHUB_STEP_SUMMARY || '';
const OUTPUT = process.env.GITHUB_OUTPUT || '';

const { voice, tracks, problems } = describeTracks(root);
if (problems.length) { console.error('VOICES: i18n/voice.json and i18n/pt-PT.json do not agree. Nothing was generated.\n- ' + problems.join('\n- ')); process.exit(1); }
if (ONLY) for (const id of ONLY) if (!tracks.some(t => t.id === id)) { console.error(`--only: no track "${id}" in i18n/voice.json`); process.exit(1); }

const cachePath = join(root, CACHE_FILE);
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
cache.$comment = 'Cost guard of tools/voice.mjs. Per track: the sha256 of (voice id, model, settings, script) its audio was made from. A track is sent to ElevenLabs again only when that hash changes or its files are missing. Do not edit by hand.';
cache.tracks = cache.tracks || {};
const saveCache = () => writeFileSync(cachePath, JSON.stringify(cache, null, 1) + '\n');

// ---------- what needs generating ----------
for (const t of tracks) {
  const c = cache.tracks[t.id];
  const files = existsSync(join(root, t.audio)) && existsSync(join(root, t.timing));
  t.reason = FORCE ? 'forced' : !c ? 'never generated' : c.hash !== t.hash ? 'voice, settings or script changed' : !files ? 'its files are missing' : null;
  if (ONLY && !ONLY.includes(t.id)) t.reason = null;
}
const todo = tracks.filter(t => t.reason);
const totalChars = tracks.reduce((a, t) => a + t.chars, 0);
const todoChars = todo.reduce((a, t) => a + t.chars, 0);

console.log(`Portuguese voices: ${tracks.length} tracks (${tracks.filter(t => t.kind === 'narration').length} narration, ${tracks.filter(t => t.kind === 'avatar').length} avatar), model ${voice.model_id}, ${voice.loudness_lufs} LUFS`);
for (const t of tracks) console.log(`  ${t.id}  screen ${String(t.screen).padStart(2)}  ${t.kind.padEnd(9)}  ${String(t.chars).padStart(4)} characters  ${t.cues.length} cue${t.cues.length === 1 ? ' ' : 's'}  voice ${t.voiceKey} (${t.voiceName})  ${t.reason ? '→ generate: ' + t.reason : 'cached'}`);
console.log(`  total: ${tracks.length} tracks, ${totalChars} characters; to generate now: ${todo.length} track${todo.length === 1 ? '' : 's'}, ${todoChars} characters`);

const summary = (lines) => { if (SUMMARY) appendFileSync(SUMMARY, lines.join('\n') + '\n'); };
const output = (k, v) => { if (OUTPUT) appendFileSync(OUTPUT, `${k}=${v}\n`); };

if (DRY) { console.log('--dry: nothing was sent and nothing was written.'); process.exit(0); }
if (!KEY) {
  console.log('ELEVENLABS_API_KEY not set: nothing generated');
  summary(['### AIFE Portuguese voices', '', 'ELEVENLABS_API_KEY not set: nothing generated.', '', `Waiting: ${todo.length} track(s), ${todoChars} characters.`]);
  output('tracks', ''); output('chars', '0'); output('lipsync', '');
  process.exit(0);
}

// ---------- ffmpeg ----------
function run(cmd, argv) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${cmd} could not start (${r.error.code || r.error.message}). Install ffmpeg.`);
  if (r.status !== 0) throw new Error(`${cmd} failed: ${(r.stderr || '').trim().split('\n').slice(-3).join(' | ')}`);
  return r;
}
const durationMs = (file) => Math.round(parseFloat(run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout) * 1000);
const TRUE_PEAK = -1.5, LRA = 11;
function measure(file, loops = 0) {
  const r = run(FFMPEG, ['-hide_banner', '-nostats', ...(loops ? ['-stream_loop', String(loops)] : []), '-i', file, '-af', `loudnorm=I=${voice.loudness_lufs}:TP=${TRUE_PEAK}:LRA=${LRA}:print_format=json`, '-f', 'null', '-']);
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(r.stderr);
  if (!m) throw new Error('ffmpeg loudnorm printed no measurement');
  const j = JSON.parse(m[0]);
  return { i: parseFloat(j.input_i), tp: parseFloat(j.input_tp), lra: parseFloat(j.input_lra), thresh: parseFloat(j.input_thresh), offset: parseFloat(j.target_offset) };
}
/** Decision 8: bring a file to voice.loudness_lufs, 44.1 kHz, channels as returned. → what was measured after. */
function normalise(src, dest, kbps, rate) {
  const len = durationMs(src);
  const enc = ['-ar', String(rate), '-c:a', 'libmp3lame', '-b:a', kbps + 'k', '-map_metadata', '-1'];
  // loudnorm needs about 3 s to measure: a shorter clip (screen 15's one line) is measured looped and
  // brought to the level with one plain gain, kept under the true-peak ceiling
  const short = len < 3500;
  let m = measure(src, short ? Math.ceil(7000 / Math.max(200, len)) : 0);
  if (!Number.isFinite(m.i)) throw new Error('the audio is silent (no loudness measured)');
  if (short) {
    const gain = Math.min(voice.loudness_lufs - m.i, TRUE_PEAK - m.tp);
    run(FFMPEG, ['-hide_banner', '-nostats', '-y', '-i', src, '-af', `volume=${gain.toFixed(2)}dB`, ...enc, dest]);
  } else {
    run(FFMPEG, ['-hide_banner', '-nostats', '-y', '-i', src, '-af', `loudnorm=I=${voice.loudness_lufs}:TP=${TRUE_PEAK}:LRA=${LRA}:measured_I=${m.i}:measured_TP=${m.tp}:measured_LRA=${m.lra}:measured_thresh=${m.thresh}:offset=${m.offset}:linear=true`, ...enc, dest]);
  }
  const after = measure(dest, short ? Math.ceil(7000 / Math.max(200, len)) : 0);
  return { before: m.i, after: after.i, short };
}

// ---------- the API ----------
const fmt = /^mp3_(\d+)_(\d+)$/.exec(voice.output_format || '');
if (!fmt) { console.error(`i18n/voice.json: output_format "${voice.output_format}" is not an mp3 format (mp3_<rate>_<kbps>); this tool writes mp3 files.`); process.exit(1); }
try { run(FFMPEG, ['-version']); run(FFPROBE, ['-version']); } catch (e) { console.error('VOICES: ' + e.message + ' Nothing was sent.'); process.exit(1); }

let sent = 0;
async function speak(t) {
  const url = `${API}/v1/text-to-speech/${encodeURIComponent(t.voiceId)}/with-timestamps?output_format=${encodeURIComponent(voice.output_format)}`;
  const body = JSON.stringify({ text: t.script, model_id: voice.model_id, voice_settings: voice.voice_settings });
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res;
    try { res = await fetch(url, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, body, signal: AbortSignal.timeout(180000) }); }
    catch (e) { last = 'no answer (' + (e.name === 'TimeoutError' ? 'timed out' : (e.cause?.code || e.message)) + ')'; await new Promise(r => setTimeout(r, 2000 * attempt)); continue; }
    sent += t.chars; // the service answered: the text reached it
    if (res.ok) {
      const j = await res.json();
      if (!j.audio_base64) throw new Error('the answer holds no audio');
      return j;
    }
    let detail = '';
    try { const j = await res.json(); detail = typeof j.detail === 'string' ? j.detail : (j.detail?.message || j.detail?.status || JSON.stringify(j).slice(0, 200)); } catch { /* not JSON */ }
    last = `HTTP ${res.status}${detail ? ': ' + detail : ''}`;
    if (res.status !== 429 && res.status < 500) break; // a wrong key, a wrong voice id, no characters left: trying again changes nothing
    await new Promise(r => setTimeout(r, 3000 * attempt));
  }
  throw new Error(last);
}

// ---------- generate ----------
mkdirSync(join(root, PT_MEDIA), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'aife-voice-'));
const done = [], failed = [], lipsyncNeeded = [], removedLipsync = [];
for (const t of todo) {
  try {
    const answer = await speak(t);
    const raw = join(tmp, t.id + '.raw.mp3');
    writeFileSync(raw, Buffer.from(answer.audio_base64, 'base64'));
    const { cues: ptCues, exact } = cueTimesFromAlignment(t.script, t.spans, answer.alignment || answer.normalized_alignment);
    const outFile = join(tmp, t.id + '.mp3');
    const loud = normalise(raw, outFile, fmt[2], fmt[1]);
    const ptDurationMs = durationMs(outFile);
    const enVtt = parseVtt(readFileSync(join(root, EN_CAPTIONS, t.id + '.vtt'), 'utf8'));
    if (enVtt.cues.length !== ptCues.length) throw new Error(`${enVtt.cues.length} English cues in ${EN_CAPTIONS}/${t.id}.vtt, ${ptCues.length} Portuguese cues`);
    ptCues.forEach((c) => { c.end = Math.min(c.end, ptDurationMs); });
    const timing = {
      $comment: 'Cue times of this track in the English media and in the generated Portuguese audio (ms). Written by tools/voice.mjs; the page re-times the screen with them.',
      track: t.id, screen: t.screen, kind: t.kind, voice: t.voiceKey, hash: t.hash,
      enMedia: t.enMedia, enDurationMs: durationMs(join(root, t.enMedia)),
      ptMedia: t.audio, ptDurationMs,
      cues: ptCues.map((c, i) => ({ enStart: enVtt.cues[i].start, enEnd: enVtt.cues[i].end, ptStart: c.start, ptEnd: c.end })),
    };
    writeFileSync(join(root, t.audio), readFileSync(outFile));
    writeFileSync(join(root, t.timing), JSON.stringify(timing, null, 1) + '\n');
    cache.tracks[t.id] = { hash: t.hash, screen: t.screen, kind: t.kind, voice: t.voiceKey, voiceId: t.voiceId, chars: t.chars, generated: new Date().toISOString(), ...(MOCK ? { mock: true } : {}) };
    saveCache(); // right away: a later failure must not make this track cost its characters twice
    if (t.kind === 'avatar') {
      lipsyncNeeded.push(t.id);
      if (existsSync(join(root, t.lipsync))) { rmSync(join(root, t.lipsync)); removedLipsync.push(t.id); }
    }
    done.push(t.id);
    console.log(`  ✓ ${t.id} (screen ${t.screen}, ${t.kind}): ${t.chars} characters → ${(ptDurationMs / 1000).toFixed(1)} s (English: ${(timing.enDurationMs / 1000).toFixed(1)} s), loudness ${loud.before.toFixed(1)} → ${loud.after.toFixed(1)} LUFS${loud.short ? ' (short clip: plain gain)' : ''}${exact ? '' : '; the alignment did not match the script letter for letter, cue times are approximate'}`);
  } catch (e) {
    failed.push(`${t.id} (screen ${t.screen}): ${e.message}`);
    console.error(`  ✗ ${t.id} (screen ${t.screen}): ${e.message}`);
  }
}
rmSync(tmp, { recursive: true, force: true });

// captions and the index follow the files that are there now (cheap, no API)
const cap = ptCaptionFiles(root, writeVtt);
if (cap.missing.length) { failed.push(...cap.missing); console.error('  ✗ captions: ' + cap.missing.join('; ')); }
else for (const [f, text] of cap.files) { if (!existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== text) writeFileSync(join(root, f), text); }
writeFileSync(join(root, INDEX_FILE), buildIndex(root));
saveCache();

const stillEnglish = tracks.filter(t => !readTiming(root, t)).map(t => t.id);
const waitingLipsync = tracks.filter(t => t.kind === 'avatar' && readTiming(root, t) && !existsSync(join(root, t.lipsync))).map(t => t.id);
console.log(`Tracks regenerated: ${done.length ? done.join(' ') : 'none'}`);
console.log(`Characters sent: ${sent}`);
if (lipsyncNeeded.length) console.log(`Lip sync needed: ${lipsyncNeeded.join(' ')}`);
if (removedLipsync.length) console.log(`Old lip-synced video removed (it said the old words): ${removedLipsync.join(' ')}`);
summary([
  '### AIFE Portuguese voices', '',
  `Tracks regenerated: ${done.length ? done.map(id => '`' + id + '`').join(' ') : 'none'}`, '',
  `Characters sent: ${sent}`, '',
  ...(lipsyncNeeded.length ? [`**Lip sync needed: ${lipsyncNeeded.join(' ')}**`, '', ...lipsyncNeeded.map(id => { const t = tracks.find(x => x.id === id); return `- \`${id}\` (screen ${t.screen}, voice ${t.voiceKey}): audio \`${t.audio}\` → save the lip-synced video as \`${t.lipsync}\``; }), ''] : []),
  ...(removedLipsync.length ? [`Old lip-synced video removed (it said the old words): ${removedLipsync.join(' ')}. Until the new one is saved the page shows the English video with Portuguese captions.`, ''] : []),
  ...(waitingLipsync.length ? [`Avatar tracks with Portuguese audio and no lip-synced video yet: ${waitingLipsync.join(' ')}`, ''] : []),
  ...(stillEnglish.length ? [`Tracks still in English (no Portuguese audio): ${stillEnglish.join(' ')}`, ''] : []),
  ...(failed.length ? ['**Failed:**', '', ...failed.map(f => '- ' + f), ''] : []),
]);
output('tracks', done.join(' ')); output('chars', String(sent)); output('lipsync', lipsyncNeeded.join(' '));
if (failed.length) { console.error(`VOICES: ${failed.length} problem(s). What was generated is kept and will not be sent again.`); process.exit(1); }
