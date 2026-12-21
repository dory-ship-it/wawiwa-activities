// catalog-index: writes CATALOG-INDEX.md, one line per screen type (name, profiles, what it is for), from CATALOG.md
// (kit 0.3.21, Noy 21 Dec 2026: sessions read the short index; the full CATALOG entry only for the types they choose:
// grep "#### <type>" in CATALOG.md). The lessons manager runs it after every CATALOG change:
//   node <kit>/tools/catalog-index.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lines = readFileSync(join(KIT, 'CATALOG.md'), 'utf8').split(/\r?\n/);
const out = ['# Screen types: the short index', '',
  'Generated from CATALOG.md by tools/catalog-index.mjs. Read this whole; read a type\'s full CATALOG entry (`#### <type>`)',
  'only once you consider it (fields, conditions, rules). Section headings are CATALOG\'s.', ''];
let entry = null;
const flush = () => {
  if (!entry) return;
  const prof = entry.profiles ? ` (${entry.profiles})` : '';
  out.push(`- **${entry.name}**${prof}: ${entry.for || '(see CATALOG)'}`);
  entry = null;
};
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (/^#{2,3} /.test(l)) { flush(); out.push('', l.replace(/^#+/, '###'), ''); continue; }
  const m = l.match(/^#### (.+)/);
  if (m) { flush(); entry = { name: m[1].trim() }; continue; }
  if (!entry) continue;
  const f = l.match(/^- For: (.*)/);
  if (f) { let t = f[1]; while (lines[i + 1] && /^ {2}\S/.test(lines[i + 1])) t += ' ' + lines[++i].trim(); entry.for = t.length > 220 ? t.slice(0, 219) + '…' : t; continue; }
  const p = l.match(/^- Profiles: (.*)/);
  if (p) entry.profiles = p[1].replace(/\.$/, '');
}
flush();
const text = out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
writeFileSync(join(KIT, 'CATALOG-INDEX.md'), text);
console.log(`catalog-index: CATALOG-INDEX.md, ${Math.round(Buffer.byteLength(text) / 1024)} KB`);
