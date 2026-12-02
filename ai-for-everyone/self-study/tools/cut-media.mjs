// Cuts the two screen-3 media files the way i18n/en-fixes.json → media asks (work-order decision 11).
// The originals in source/storyline-published/ are never touched: the cut files go to
// assets/media/*-fixed.* and assets/media/cuts.json records every cut point, so that
// tools/extract-screens.mjs can re-time the slide's timeline and tools/extract-captions.mjs the captions.
//
//   1. Avatar video (object 5mRgIKmoFbB): removes "and how AI is reshaping marketing, making tasks
//      easier." The cut points are the silences ffmpeg finds around those words (silencedetect, −35 dB)
//      inside the window the fix names; picture and sound are cut together with a short crossfade.
//   2. Narrator audio (captions 5ja3woZkoe3): removes "and how it's transforming marketing". The words are
//      located with word timings (tools/data/6GMs0qeAUBD.words.json, made by tools/word-timings.py with
//      faster-whisper base.en), then the exact edges are the silences next to them. Without that file the
//      audio is left uncut and reported (never cut blind).
//
// Needs ffmpeg and ffprobe on the PATH.   Run:  node tools/cut-media.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = 'source/storyline-published/';
const OUT = 'assets/media/';
mkdirSync(join(root, OUT), { recursive: true });
const fixes = JSON.parse(readFileSync(join(root, 'i18n/en-fixes.json'), 'utf8')).media;
const r3 = (x) => Math.round(x * 1000) / 1000;
const ms = (x) => Math.round(x * 1000);

function ff(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('ffmpeg failed:\n' + r.stderr.split('\n').slice(-12).join('\n'));
  return r.stderr;
}
function probe(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,duration,nb_frames,r_frame_rate', '-of', 'json', join(root, file)], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  const v = j.streams.find(s => s.codec_type === 'video'), a = j.streams.find(s => s.codec_type === 'audio');
  return { duration: +j.format.duration, video: v ? { duration: +v.duration, frames: +v.nb_frames, fps: v.r_frame_rate } : null, audio: a ? { duration: +a.duration } : null };
}
function silences(file, noiseDb, minDur) {
  const log = ff(['-i', join(root, file), '-vn', '-af', `silencedetect=noise=${noiseDb}dB:d=${minDur}`, '-f', 'null', '-']);
  const out = []; let start = null;
  for (const m of log.matchAll(/silence_(start|end): ([0-9.]+)/g)) { if (m[1] === 'start') start = +m[2]; else if (start !== null) { out.push({ start, end: +m[2] }); start = null; } }
  return out;
}

const cuts = [], notes = [];

/* ---------- 1. avatar video ---------- */
{
  const fix = fixes.find(f => f.object === '5mRgIKmoFbB');
  const file = SRC + fix.file, out = OUT + 'video_6HbJqqIXfNO-fixed.mp4';
  const WINDOW = [9.70, 14.35];          // from the fix: the words sit between these two moments
  const FPS = 30, F = 1 / FPS, HALF = 0.06; // 0.12 s crossfade (sound); the picture dissolves over 4 frames
  const before = probe(file);
  const sil = silences(file, -35, 0.08).filter(s => s.end > WINDOW[0] && s.start < WINDOW[1]);
  const first = sil[0], last = sil[sil.length - 1];
  if (!first || !last || first === last) throw new Error('avatar video: the two silences around the removed words were not found');
  // cut inside the pause after "evolved," and inside the pause before "By the end,": frame-accurate,
  // with the whole crossfade inside silence on both sides
  const cutFrom = Math.floor((first.end - 0.14) / F + 1e-6) * F;
  const cutTo = Math.floor((last.end - 0.06) / F + 1e-6) * F;
  if (cutFrom - HALF < first.start || cutFrom + HALF > first.end || cutTo + HALF > last.end || cutTo - HALF < last.start - 0.02) throw new Error('avatar video: the crossfade would touch speech; not cutting');
  const fa = Math.round(cutFrom / F), fb = Math.round(cutTo / F);
  const filter = [
    `[0:v]trim=end_frame=${fa + 2},setpts=PTS-STARTPTS[va]`,
    `[0:v]trim=start_frame=${fb - 2},setpts=PTS-STARTPTS[vb]`,
    `[va][vb]xfade=transition=fade:duration=${4 * F}:offset=${(fa - 2) * F}[v]`,
    `[0:a]atrim=end=${cutFrom + HALF},asetpts=PTS-STARTPTS[aa]`,
    `[0:a]atrim=start=${cutTo - HALF},asetpts=PTS-STARTPTS[ab]`,
    `[aa][ab]acrossfade=d=${2 * HALF}:c1=tri:c2=tri[a]`,
  ].join(';');
  ff(['-i', join(root, file), '-filter_complex', filter, '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuvj420p', '-color_range', 'pc', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '64k', '-ar', '22050', '-ac', '1', '-movflags', '+faststart', join(root, out)]);
  const after = probe(out);
  cuts.push({
    screen: 3, object: '5mRgIKmoFbB', kind: 'video', source: file, file: out,
    removed: 'and how AI is reshaping marketing, making tasks easier.',
    cutFromMs: ms(cutFrom), cutToMs: ms(cutTo), removedMs: ms(cutTo - cutFrom), crossfadeMs: ms(2 * HALF),
    oldDurationMs: ms(before.video.duration), newDurationMs: ms(after.video.duration),
    pauseLeftMs: ms((cutFrom - first.start) + (last.end - cutTo)),
    found: { silenceAfterEvolved: [r3(first.start), r3(first.end)], silenceBeforeByTheEnd: [r3(last.start), r3(last.end)], method: 'ffmpeg silencedetect, noise −35 dB, min 0.08 s, window 9.70–14.35 s' },
  });
  if (Math.abs((before.video.duration - after.video.duration) - (cutTo - cutFrom)) > 0.04) throw new Error('avatar video: the new duration does not match the cut');
}

/* ---------- 2. narrator audio ---------- */
{
  const fix = fixes.find(f => /narrator/.test(f.object));
  const file = SRC + fix.file, out = OUT + '6GMs0qeAUBD-fixed.mp3';
  const wordsPath = join(root, 'tools/data/6GMs0qeAUBD.words.json');
  const REMOVE = ['and', 'how', "it's", 'transforming', 'marketing'];
  const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
  let plan = null;
  if (!existsSync(wordsPath)) notes.push('narrator audio: no word timings (tools/data/6GMs0qeAUBD.words.json), left uncut');
  else {
    const words = JSON.parse(readFileSync(wordsPath, 'utf8')).words;
    const i = words.findIndex((w, k) => REMOVE.every((r, j) => norm(words[k + j]?.w || '') === r));
    if (i < 1 || norm(words[i - 1].w) !== 'basics') notes.push('narrator audio: the words to remove were not found in the word timings, left uncut');
    else {
      const basics = words[i - 1], firstGone = words[i + 1], lastGone = words[i + REMOVE.length - 1];
      const sil = silences(file, -35, 0.05);
      // end of "basics": the last gap that opens after the word began being timed as over and before "how" is done
      const gapA = sil.filter(s => s.start >= basics.end && s.start < firstGone.end).pop();
      // end of "marketing": the first real pause (≥ 0.2 s) that opens after the word
      const pauseB = sil.find(s => s.start >= lastGone.end && s.end - s.start >= 0.2);
      const HALF = 0.015;
      if (!gapA || !pauseB) notes.push('narrator audio: no clean silence next to the words, left uncut');
      else {
        const cutFrom = gapA.start + 0.02, cutTo = pauseB.start + 0.02;
        if (cutFrom + HALF > gapA.end || cutTo + HALF > pauseB.end) notes.push('narrator audio: the gap after "basics" is too short for a clean cut, left uncut');
        else plan = { cutFrom, cutTo, HALF, gapA, pauseB, basics, lastGone };
      }
    }
  }
  if (plan) {
    const { cutFrom, cutTo, HALF, gapA, pauseB, basics, lastGone } = plan;
    const before = probe(file);
    const filter = `[0:a]atrim=end=${cutFrom + HALF},asetpts=PTS-STARTPTS[a];[0:a]atrim=start=${cutTo - HALF},asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=${2 * HALF}:c1=tri:c2=tri[o]`;
    ff(['-i', join(root, file), '-filter_complex', filter, '-map', '[o]', '-c:a', 'libmp3lame', '-b:a', '56k', '-ar', '44100', '-ac', '1', join(root, out)]);
    const after = probe(out);
    cuts.push({
      screen: 3, object: '5ja3woZkoe3', kind: 'audio', source: file, file: out,
      removed: "and how it's transforming marketing",
      cutFromMs: ms(cutFrom), cutToMs: ms(cutTo), removedMs: ms(cutTo - cutFrom), crossfadeMs: ms(2 * HALF),
      oldDurationMs: ms(before.duration), newDurationMs: ms(after.duration),
      pauseLeftMs: ms((cutFrom - gapA.start) + (pauseB.end - cutTo)),
      found: { wordTimings: { basics: [basics.start, basics.end], marketing: [lastGone.start, lastGone.end], model: 'faster-whisper base.en, word_timestamps' }, gapAfterBasics: [r3(gapA.start), r3(gapA.end)], pauseAfterMarketing: [r3(pauseB.start), r3(pauseB.end)], method: 'word timings to find the words, then ffmpeg silencedetect (−35 dB, min 0.05 s) for the exact edges' },
    });
    if (Math.abs((before.duration - after.duration) - (cutTo - cutFrom)) > 0.06) throw new Error('narrator audio: the new duration does not match the cut');
  }
}

const manifest = { $comment: 'Media cuts of work-order decision 11 (i18n/en-fixes.json → media). Written by tools/cut-media.mjs; read by tools/extract-screens.mjs (media file + timeline) and tools/extract-captions.mjs (caption timings). Times are ms from the start of the ORIGINAL file.', cuts, notes };
writeFileSync(join(root, OUT, 'cuts.json'), JSON.stringify(manifest, null, 1) + '\n');
for (const c of cuts) console.log(`${c.kind} ${c.object}: cut ${c.cutFromMs / 1000} → ${c.cutToMs / 1000} s (−${c.removedMs / 1000} s), ${c.oldDurationMs / 1000} s → ${c.newDurationMs / 1000} s, pause left ${c.pauseLeftMs} ms → ${c.file}`);
for (const n of notes) console.log('NOT CUT: ' + n);
