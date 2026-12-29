// SCORM 1.2 package (npm run package): dist/<kit.json id>-scorm12.zip, git-ignored, never committed.
// Runtime files only, found by following what the page really loads:
//   index.html, its stylesheets and the src/ import graph from src/main.js (unused modules stay out), the
//   lesson's own templates (kit.json "templates"), url(...) in those stylesheets, kit.json, the content file
//   and every assets/ path in the content and in src/.
// imsmanifest.xml at the zip root: one organization, one item, one SCO (adlcp:scormtype "sco",
// href index.html) listing every file. No dev tools, tests, planning, review or video sources.
// PK1: no adlcp:masteryscore, so the LMS never turns a score into passed / failed itself; the module
// alone sets lesson_status (incomplete until the finish, then passed or failed).
// Review mode stays out: review.html is never linked, and src/review/ (the toolbar the engine imports
// only with ?review=1, the review page, the word counter) is skipped; in the package ?review=1 runs
// without its toolbar.
// The zip is written with node:zlib (deflate raw + CRC-32), no zip library.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { ROOT } from './serve.mjs';
import { KIT, readContent } from './kit.mjs';

const OUT = join(ROOT, 'dist', `${KIT.id}-scorm12.zip`);
const content = readContent();
const SCO = String(KIT.scormId || KIT.id).replace(/[^\w-]/g, '-'); // the manifest's identifiers
const files = new Set();
const missing = [];
// a link's version stamp (tools/stamp.mjs, "?v=...") is part of the URL, not of the file name
const file = (p) => p.split('?')[0];
const read = (p) => readFileSync(join(ROOT, file(p)), 'utf8');
// kit 0.3.28: src/review/words.js goes in: the engine imports it at the top, and without it the packaged lesson stayed blank
const REVIEW_ONLY = /^(review\.html$|src\/review\/(?!words\.js$))/;
const add = (p) => {
  p = posix.normalize(file(p).replace(/\\/g, '/'));
  if (files.has(p) || REVIEW_ONLY.test(p)) return false;
  if (!existsSync(join(ROOT, p)) || !statSync(join(ROOT, p)).isFile()) { missing.push(p); return false; }
  files.add(p);
  return true;
};

// the page and its stylesheets (with their url() files)
add('index.html');
const html = read('index.html');
for (const [, href] of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) {
  if (!add(href)) continue;
  for (const [, u] of read(href).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) if (!u.startsWith('data:')) add(posix.join(posix.dirname(href), u));
}
// the module graph from the entry script
const queue = [...[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]), ...(KIT.templates || [])];
while (queue.length) {
  const p = queue.shift();
  if (!add(p)) continue;
  const src = read(p);
  // static (import / export ... from), side-effect (import './x.js') and dynamic (import('./x.js'))
  const specs = /(?:import|export)\s[^'";]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;
  for (const [, a, b] of src.matchAll(specs)) queue.push(posix.join(posix.dirname(p), a || b));
  for (const [, a] of src.matchAll(/['"](assets\/[^'"]+)['"]/g)) add(a);
}
// the content and every asset path in it (images, videos and captions, posters)
add('kit.json');
add(KIT.content);
add('src/ui-defaults.json'); // kit 0.2.0: the kit's default learner strings, fetched by src/engine.js loadContent
const walk = (v) => {
  if (typeof v === 'string') { if (/^assets\/\S+\.\w+$/.test(v) && !v.endsWith('.md')) add(v); } // prompt notes stay out
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk);
};
walk(content);
// kit 0.3.28: the files a packaged cues file names too (the podcast stage's icons), by their assets/ path or next to the cues
for (const p of [...files].filter((x) => /^assets\/.+\.json$/.test(x))) (function w(v) {
  if (typeof v === 'string') {
    if (/^assets\/\S+\.\w+$/.test(v)) add(v);
    else if (/^[\w./-]+\.(svg|png|jpg|webp|mp3|mp4)$/.test(v) && existsSync(join(ROOT, dirname(p), v))) add(posix.join(posix.dirname(p), v));
  } else if (Array.isArray(v)) v.forEach(w);
  else if (v && typeof v === 'object') Object.values(v).forEach(w);
})(JSON.parse(read(p)));
// kit 0.3.28 (EAI M3 L1, The Archive): a game in a sibling folder (kit.json siblings, "../<folder>/index.html" in the content) goes
// into the zip whole, under assets/siblings/<folder>/, and the packaged content points there; the live lesson keeps its link
const inside = new Map(); // zip path -> file on disk
const games = [...new Set([...JSON.stringify(content).matchAll(/"\.\.\/([\w-]+)\/index\.html"/g)].map((m) => m[1]))].filter((g) => (KIT.siblings || []).includes(g));
for (const g of games) (function dir(d, to) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) dir(p, to + '/' + n);
    else if (!n.endsWith('.md')) inside.set(to + '/' + n, p);
  }
})(join(ROOT, '..', g), 'assets/siblings/' + g);
const inGame = (v) => games.some((g) => v.startsWith('../' + g + '/'));
// any other file of a sibling folder (the films of a copy) stays out: the packaged lesson would not find it
const outside = [];
(function w(v) { if (typeof v === 'string') { if (/^\.\.\/\S+\.\w+$/.test(v) && !inGame(v)) outside.push(v); } else if (Array.isArray(v)) v.forEach(w); else if (v && typeof v === 'object') Object.values(v).forEach(w); })(content);

// kit 0.3.28: a file the lesson imports at its top must be in the zip, or nothing opens in the LMS
for (const p of [...files].filter((x) => x.endsWith('.js'))) for (const [, a, b] of read(p).matchAll(/^(?:import|export)\s[^'";]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|^import\s*['"](\.{1,2}\/[^'"]+)['"]/gm)) {
  const need = posix.normalize(posix.join(posix.dirname(p), file(a || b)));
  if (!files.has(need)) missing.push(`${need} (imported by ${p})`);
}
if (missing.length) { console.error('package: missing files\n  ' + missing.join('\n  ')); process.exit(1); }
const list = [...files, ...inside.keys()].sort();

// imsmanifest.xml (SCORM 1.2, ADL CP 1.2)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const title = esc(content.lesson.title);
const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="wawiwa-${SCO}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="wawiwa-${SCO}-org">
    <organization identifier="wawiwa-${SCO}-org">
      <title>${title}</title>
      <item identifier="wawiwa-${SCO}-item" identifierref="wawiwa-${SCO}-sco" isvisible="true">
        <title>${title}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="wawiwa-${SCO}-sco" type="webcontent" adlcp:scormtype="sco" href="index.html">
${list.map((f) => `      <file href="${esc(f)}"/>`).join('\n')}
    </resource>
  </resources>
</manifest>
`;

// zip writer
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const now = new Date();
const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
// PK1 (found in Blossom, 1 Nov 2026): an LMS may serve the package's files from its own page but answer
// images, video and fonts with a redirect to a signed cloud-storage URL on another host (Blossom: Oracle
// object storage). index.html's CSP allows them only from 'self', so in the package img-src, media-src
// and font-src also allow https:. Scripts, styles and fetches stay 'self'; the Pages copy stays strict.
const LMS_CSP = [[/img-src 'self' data:/, "img-src 'self' data: https:"], [/media-src 'self'/, "media-src 'self' https:"], [/font-src 'self'/, "font-src 'self' https:"]];
const packaged = (f) => {
  if (inside.has(f)) return readFileSync(inside.get(f));
  if (f === KIT.content && games.length) return Buffer.from(games.reduce((s, g) => s.replaceAll(`"../${g}/`, `"assets/siblings/${g}/`), readFileSync(join(ROOT, f), 'utf8')), 'utf8');
  if (f !== 'index.html') return readFileSync(join(ROOT, f));
  let s = readFileSync(join(ROOT, f), 'utf8');
  for (const [re, to] of LMS_CSP) { if (!re.test(s)) { console.error('package: CSP directive not found ' + re); process.exit(1); } s = s.replace(re, to); }
  return Buffer.from(s, 'utf8');
};
const entries = [['imsmanifest.xml', Buffer.from(manifest, 'utf8')], ...list.map((f) => [f, packaged(f)])];
const parts = [], central = [];
let offset = 0;
for (const [name, data] of entries) {
  const nameBuf = Buffer.from(name, 'utf8');
  const deflated = deflateRawSync(data, { level: 9 });
  const store = deflated.length >= data.length;
  const body = store ? data : deflated;
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(store ? 0 : 8, 8); local.writeUInt16LE(dosTime, 10); local.writeUInt16LE(dosDate, 12);
  local.writeUInt32LE(crc, 14); local.writeUInt32LE(body.length, 18); local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8);
  cen.writeUInt16LE(store ? 0 : 8, 10); cen.writeUInt16LE(dosTime, 12); cen.writeUInt16LE(dosDate, 14);
  cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(data.length, 24);
  cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
  parts.push(local, nameBuf, body);
  central.push(cen, nameBuf);
  offset += local.length + nameBuf.length + body.length;
}
const cenBuf = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
mkdirSync(dirname(OUT), { recursive: true });
const zip = Buffer.concat([...parts, cenBuf, end]);
writeFileSync(OUT, zip);

const temp = list.filter((f) => f.includes('/temp/'));
console.log(`package: ${entries.length} files (imsmanifest.xml + ${list.length})`);
console.log(`  ${list.filter((f) => f.startsWith('src/')).length} src modules and styles, ${list.filter((f) => f.startsWith('assets/')).length} assets`);
if (games.length) console.log(`  the game folder${games.length > 1 ? 's' : ''} ${games.join(', ')} inside the zip (${inside.size} files)`);
if (outside.length) console.log(`  WARNING ${outside.length} files from a sibling folder are NOT in the zip (the films of a copy that loads them from ../): in an LMS they will not load. Copy them into this lesson before a release:\n    ${[...new Set(outside)].join('\n    ')}`);
if (temp.length) console.log(`  WARNING ${temp.length} temp assets packaged (placeholders, replace before release):\n    ${temp.join('\n    ')}`);
if (!existsSync(join(ROOT, 'tools', 'scorm12-schemas'))) console.log('  note: no SCORM 1.2 .xsd files in tools/scorm12-schemas, the manifest names them but they are not packaged');
console.log(`  ${posix.relative(ROOT.replace(/\\/g, '/'), OUT.replace(/\\/g, '/'))} ${(zip.length / 1024 / 1024).toFixed(2)} MB (${zip.length} bytes)`);
