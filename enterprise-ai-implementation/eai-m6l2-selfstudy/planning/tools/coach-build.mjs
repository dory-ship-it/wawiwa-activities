// The live coach's source in Practice Studio, written from planning/COACH-PACK.md (the one home of its texts).
// Run from the lesson folder: node planning/tools/coach-build.mjs   then, in Practice-Studio: python build.py activities/eai-m6l2-coach --config config/center.coach-live.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const ID = 'eai-m6l2-coach', PS = resolve('../../../Practice-Studio/activities'), FROM = `${PS}/eai-m6l1-coach`, TO = `${PS}/${ID}`;
const md = readFileSync('planning/COACH-PACK.md', 'utf8').replace(/\r/g, ''), C = JSON.parse(readFileSync('content/m6l2.json', 'utf8'));
const part = (from, to) => { const a = md.indexOf(from); if (a < 0) throw new Error(from); const b = md.indexOf(to, a + from.length); return md.slice(a + from.length, b < 0 ? undefined : b).trim(); };
const system = part('### System (sent on every call)', '### Chat call'), grounding = part('## 4. Grounding pack (what the coach knows; Wawiwa IP only)', '\n---'), openings = part('## 2. Opening lines and chips', '\n---');
const table = (t) => t.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((x) => x.trim())).filter((r) => !/^(-+|Type|Screen)$/.test(r[0]));
const [types, screensT] = openings.split('Screen openings:'), row = ([k, line, chips]) => [k, { line, chips: chips.split(' · ') }];
const screens = Object.fromEntries([...part('## 3. Per-screen notes', '\n---').matchAll(/^- ([A-Za-z0-9]+) \((\w+)\): (.+)$/gm)].map((m) => [m[1], { type: m[2], note: m[3] }]));
const ids = C.screens.map((s) => s.id), miss = ids.filter((x) => !screens[x]), more = Object.keys(screens).filter((x) => !ids.includes(x)); if (miss.length || more.length) throw new Error(`no note: ${miss} / no screen: ${more}`);
for (const [id, s] of Object.entries(screens)) if (/practice|workbook|case/.test(s.type) && !(/Clue 1:/.test(s.note) && /Clue 2:/.test(s.note))) throw new Error(`${id}: two clues`);
const a = JSON.parse(readFileSync(`${FROM}/activity.json`, 'utf8')), o1 = C.screens.find((s) => s.id === 'O1');
a.meta = { ...a.meta, id: ID, lesson: 2, title: 'AI Coach · Operational Stability: Monitoring, Incident Basics & Maintenance', source_doc: 'wawiwa-activities/enterprise-ai-implementation/eai-m6l2-selfstudy/planning/COACH-PACK.md' };
a.chat.comment = a.chat.comment.replace('M6 L1', 'M6 L2'); a.chat.chapters = 7; a.chat.openings = { ...a.chat.openings, ...Object.fromEntries(table(types).map(row)) }; a.chat.screen_openings = Object.fromEntries(table(screensT).map(row)); a.chat.screens = screens;
a.chat.standalone_context = { ...a.chat.standalone_context, note: screens.O1.note, tip: o1.hint };
mkdirSync(TO, { recursive: true }); writeFileSync(`${TO}/activity.json`, `${JSON.stringify(a, null, 2)}\n`); writeFileSync(`${TO}/checks.json`, readFileSync(`${FROM}/checks.json`));
const old = readFileSync(`${FROM}/coach_prompts.md`, 'utf8').replace(/\r/g, ''), i = old.indexOf('> You are the Wawiwa AI Coach'), j = old.indexOf('\n---', i);
writeFileSync(`${TO}/coach_prompts.md`, (old.slice(0, i) + system.split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n') + '\n' + old.slice(j)).replace(/Lesson 1 \(in-lesson/, 'Lesson 2 (in-lesson').replace('eai-m6l1-selfstudy', 'eai-m6l2-selfstudy'));
writeFileSync(`${TO}/grounding_pack.md`, `# Grounding pack: EAI M6 L2 self-study coach\n\n${grounding}\n`);
console.log(`${Object.keys(screens).length} notes, ${Object.keys(a.chat.openings).length} openings, written to ${TO}`);
