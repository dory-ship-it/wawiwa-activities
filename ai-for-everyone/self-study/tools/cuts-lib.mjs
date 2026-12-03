// Shared by the tools: the media cuts of work-order decision 11 (assets/media/cuts.json, written by
// tools/cut-media.mjs) and WebVTT reading/writing.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export function loadCuts(root) {
  const p = join(root, 'assets/media/cuts.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')).cuts : [];
}

// Where a moment of the original media lands after the cut (all in ms, relative to the media's start):
// before the cut it stays, inside the removed part it lands on the cut point, after it moves earlier.
export function mapTime(ms, cut) {
  if (ms <= cut.cutFromMs) return ms;
  if (ms < cut.cutToMs) return cut.cutFromMs;
  return ms - cut.removedMs;
}

const toMs = (s) => { const [h, m, rest] = s.trim().split(':'); const [sec, ms] = rest.split('.'); return ((+h) * 3600 + (+m) * 60 + (+sec)) * 1000 + (+(ms || 0).toString().padEnd(3, '0')); };
const fromMs = (ms) => { ms = Math.max(0, Math.round(ms)); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(r).padStart(3, '0')}`; };

// → { header: 'WEBVTT…' (everything before the first cue), cues: [{ start, end, text }] }; text keeps its line breaks
export function parseVtt(text) {
  const blocks = text.replace(/\r\n/g, '\n').trim().split(/\n\n+/);
  const header = [], cues = [];
  for (const b of blocks) {
    const lines = b.split('\n');
    const i = lines.findIndex(l => l.includes('-->'));
    if (i < 0) { if (!cues.length) header.push(b); continue; }
    const [a, z] = lines[i].split('-->');
    cues.push({ start: toMs(a), end: toMs(z.trim().split(' ')[0]), text: lines.slice(i + 1).join('\n') });
  }
  return { header: header.join('\n\n'), cues };
}
export function writeVtt({ header, cues }) {
  return (header || 'WEBVTT') + '\n\n' + cues.map(c => `${fromMs(c.start)} --> ${fromMs(c.end)}\n${c.text}`).join('\n\n') + '\n';
}
export const normCue = (t) => String(t).replace(/\s+/g, ' ').trim();
