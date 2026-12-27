// lesson-card: a short card of a built lesson, so the next lesson's session knows it without reading its whole content
// JSON (100 to 200 KB) or its deck (kit 0.3.21, Noy 21 Dec 2026: "the session should know the current lesson and the one
// before it, without it taking so much room"). Run it in the lesson's folder:
//   node <kit>/tools/lesson-card.mjs      writes planning/LESSON-CARD.md (keeps the "## Story and terms" part if it is there)
// The card: the lesson, its chapters with their photo, every screen in order (id, type, the h1), the films and podcasts,
// the scored items, the characters. The lesson's session adds "## Story and terms" by hand at release (5 to 10 lines:
// the case and its people, the running example, the key terms as taught, what the learner hands in, what the next
// lesson should not repeat). About 4 to 8 KB.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
// run in the lesson's folder, from the kit or the lesson's copy: node <kit>/tools/lesson-card.mjs
const ROOT = process.cwd();
if (!existsSync(join(ROOT, 'kit.json'))) { console.error('lesson-card: run it in a lesson folder (no kit.json here)'); process.exit(1); }

const kit = JSON.parse(readFileSync(join(ROOT, 'kit.json'), 'utf8'));
const c = JSON.parse(readFileSync(join(ROOT, kit.content), 'utf8'));
const L = c.lesson || {};
const strip = (t) => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const cut = (t, n = 90) => { const s = strip(t); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const typeOf = (s) => s.template + (s.variant ? '.' + s.variant : '') + (s.mode ? '.' + s.mode : '');
const byId = Object.fromEntries(c.screens.map((s) => [s.id, s]));
const slice = new Set(L.slice || c.screens.map((s) => s.id));
const scored = (s) => (s.tracking || []).filter((t) => t.scored).length + (s.stops || []).filter((st) => st.tracking?.scored).length;
const mediaSrc = (s) => s.media?.vimeo || s.media?.src || s.src || s.film?.src || '';

const out = [];
out.push(`# Lesson card: ${L.code || kit.code} "${strip(L.title)}"`, '');
out.push(`${L.program || ''}, ${L.module || ''}. Kit ${kit.kit}, profile ${kit.profile}. Content ${kit.content}.`,
  `Written by tools/lesson-card.mjs (${new Date().toISOString().slice(0, 10)}); the next lesson reads this card instead of the content.`, '');

out.push('## Chapters and screens', '');
for (const ch of c.chapters || []) {
  const ids = (ch.screens || []).filter((id) => slice.has(id));
  if (!ids.length) continue;
  const photo = ch.photo?.src ? ` (photo ${ch.photo.src.split('/').pop()})` : '';
  out.push(`- **${strip(ch.title)}**${photo}`);
  for (const id of ids) {
    const s = byId[id];
    if (!s) continue;
    const n = scored(s);
    out.push(`  - ${id} ${typeOf(s)}: ${cut(s.instruction || s.title || s.heading || '')}${n ? ` [scored ${n}]` : ''}`);
  }
}
out.push('');

const films = c.screens.filter((s) => slice.has(s.id) && ['video', 'podcastStage', 'call', 'voices'].includes(s.template));
if (films.length) {
  out.push('## Films, podcasts and voices', '');
  for (const s of films) out.push(`- ${s.id} ${s.template}: ${cut(s.title || s.instruction)}${mediaSrc(s) ? ` (${cut(mediaSrc(s), 60)})` : ''}`);
  out.push('');
}

const ch = c.characters && Object.keys(c.characters).length ? c.characters : null;
if (ch) {
  out.push('## Characters', '');
  for (const [k, v] of Object.entries(ch)) out.push(`- ${k}: ${cut(typeof v === 'string' ? v : [v.name, v.role, v.desc || v.description].filter(Boolean).join(', '), 120)}`);
  out.push('');
}

const mix = {};
c.screens.filter((s) => slice.has(s.id)).forEach((s) => { mix[typeOf(s)] = (mix[typeOf(s)] || 0) + 1; });
out.push('## Interaction mix', '', Object.entries(mix).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '), '');
const total = c.screens.filter((s) => slice.has(s.id)).reduce((a, s) => a + scored(s), 0);
out.push(`Scored items: ${total}; pass mark ${L.completion?.passMark ?? 70}.`, '');

const file = join(ROOT, 'planning', 'LESSON-CARD.md');
const keep = existsSync(file) ? (readFileSync(file, 'utf8').split(/^## Story and terms/m)[1] ?? null) : null;
out.push('## Story and terms', keep ? keep.trim() : '(the lesson\'s session writes 5 to 10 lines here at release: the case and its people, the running example, the key terms as taught, what the learner hands in, what the next lesson should not repeat)', '');
mkdirSync(join(ROOT, 'planning'), { recursive: true });
writeFileSync(file, out.join('\n'));
console.log(`lesson-card: planning/LESSON-CARD.md, ${Math.round(Buffer.byteLength(out.join('\n')) / 1024)} KB`);
