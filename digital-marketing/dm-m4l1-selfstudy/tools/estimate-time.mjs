// kit 0.3.2: the estimated minutes of each chapter, as the chapters menu shows them (src/estimate.js). Run it from a
// lesson's folder:  node tools/estimate-time.mjs            a table: chapter, screens, workbook parts, film minutes,
//                                                           the kit's estimate, the lesson's own `minutes`, what the menu shows
//                   node tools/estimate-time.mjs --screens  every screen's weight too
// The plan of a lesson lists these estimates; the lesson sets a chapter's `minutes` only where the estimate is wrong.
import { readContent } from './kit.mjs';
import { screenMinutes, estimateChapter, chapterMinutes } from '../src/estimate.js';

const content = readContent();
const byId = Object.fromEntries(content.screens.map((s) => [s.id, s]));
const perScreen = process.argv.includes('--screens');
const rows = content.chapters.map((c, i) => {
  const ids = (c.screens || []).filter((id) => byId[id]);
  const parts = ids.filter((id) => byId[id].template === 'workbookStop' && byId[id].part != null).length;
  const film = ids.reduce((s, id) => s + (Number(byId[id].media?.duration) > 0 && ['video', 'podcastStage', 'podcast', 'call'].includes(byId[id].template) ? Number(byId[id].media.duration) / 60 : 0), 0);
  return { n: i + 1, title: c.title, screens: ids.length, parts, film: film.toFixed(1), estimate: estimateChapter(c, byId), own: Number(c.minutes) > 0 ? Number(c.minutes) : '', shown: chapterMinutes(c, byId), ids };
});
const head = ['Ch', 'Title', 'Screens', 'WB parts', 'Film min', 'Estimate', 'Own minutes', 'Menu shows'];
const table = rows.map((r) => [r.n, r.title, r.screens, r.parts, r.film, r.estimate, r.own, r.shown].map(String));
const w = head.map((h, k) => Math.max(h.length, ...table.map((t) => t[k].length)));
const line = (cells) => cells.map((c, k) => (k === 1 ? c.padEnd(w[k]) : c.padStart(w[k]))).join('  ');
console.log(line(head));
for (const [i, t] of table.entries()) {
  console.log(line(t));
  if (perScreen) for (const id of rows[i].ids) console.log(`      ${id.padEnd(6)} ${byId[id].template.padEnd(14)} ${screenMinutes(byId[id]).toFixed(2)}`);
}
const sum = (k) => rows.reduce((s, r) => s + (Number(r[k]) || 0), 0);
console.log(`Total: estimate ${sum('estimate')} min, menu ${sum('shown')} min`);
