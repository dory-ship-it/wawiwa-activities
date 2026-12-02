// Downloads EVERYTHING the published Storyline block uses (photos, videos, audio,
// captions, slide data) into ../source/storyline-published/, keeping the original paths.
// Source: the AI for Everyone self-study block (Rise course "TechOf AI for Everyone", lesson
// "Optional Pre-workshop Self-Study"). The player lists every picture under story_content/ and under
// mobile/; only the mobile/ copies are published, so the 403 lines for story_content/*.png are expected.
// Run on Dor's Mac (needs internet):   node tools/fetch-assets.mjs
// Node 18+ (built-in fetch). Safe to re-run: existing files are skipped.

import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://articulateusercontent.com/rise/courses/Y5VbtBgcdX_CU3odT023EhvfYT0hNmJW/B0B5fTMzrg0TfRU-/';
const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'source', 'storyline-published');

const seen = new Set();
const failed = [];

async function exists(p) { try { await access(p); return true; } catch { return false; } }

async function get(path, asText) {
  if (seen.has(path)) return null;
  seen.add(path);
  const dest = join(OUT, path);
  const res = await fetch(BASE + path);
  if (!res.ok) { failed.push(`${res.status} ${path}`); return null; }
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(dirname(dest), { recursive: true });
  if (!(await exists(dest))) await writeFile(dest, buf);
  return asText ? buf.toString('utf8') : null;
}

// Every asset path the player references
const PATH_RE = /(?:story_content|mobile|html5\/data\/js|html5\/data\/css)\/[A-Za-z0-9_\-. %()]+?\.(?:png|jpe?g|gif|svg|mp4|mp3|m4a|webm|js|html|vtt|json|css|woff2?)/g;

function pathsIn(text) {
  const clean = text.replace(/\\\//g, '/');
  return [...new Set(clean.match(PATH_RE) || [])];
}

async function crawl(path) {
  const isText = /\.(js|html|json|vtt|css)$/i.test(path);
  const txt = await get(path, isText);
  if (txt) for (const p of pathsIn(txt)) await crawl(p);
}

// output.min.css holds the slide fonts (Calibri, Open Sans, Arial subsets) as base64 @font-face rules.
for (const p of ['story.html', 'html5/data/js/data.js', 'html5/data/js/frame.js', 'html5/data/js/paths.js', 'html5/data/css/output.min.css', 'mobile/fonts.json']) {
  await crawl(p);
}

console.log(`Downloaded/checked ${seen.size} files into ${OUT}`);
if (failed.length) { console.log('FAILED:\n' + failed.join('\n')); process.exitCode = 1; }
