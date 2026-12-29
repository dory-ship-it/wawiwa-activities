// Writes the lesson: node planning/_content.mjs (then npm run stamp). The shell (ui strings, lesson fields) comes from DM M8 L1.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { NEW } from './_new-screens.mjs';
import { REST } from './_rest-screens.mjs';
const L = new URL('../', import.meta.url), M = new URL('../../dm-m8l1-selfstudy/', import.meta.url);
const read = (u) => JSON.parse(readFileSync(u, 'utf8').replace(/^\uFEFF/, ''));
const put = (n, o) => writeFileSync(new URL(n, L), JSON.stringify(o, null, 2) + '\n');
const m = read(new URL('content/m8l1.json', M));
const kitVersion = read(new URL('../../../_selfstudy-kit/package.json', import.meta.url)).version;
const pkg = read(new URL('package.json', M));
put('package.json', { ...pkg, name: 'dm-m8l8-selfstudy', description: 'DM Module 8 Lesson 8 self-study lesson (LinkedIn Ads) on the shared self-study kit (_selfstudy-kit). SCORM 1.2.' });
put('kit.json', { $comment: 'DM M8 L8 self-study lesson (LinkedIn Ads) on the shared self-study kit (_selfstudy-kit). Own templates: planning/BOARD.md.', kit: kitVersion, profile: 'dm', id: 'dm-m8l8-selfstudy', scormId: 'dm-m8l8-selfstudy', code: 'M8L8', content: 'content/m8l8.json', storageKey: 'wawiwa.dm.m8l8.selfstudy', idPrefix: 'M8L8_', port: 8178, hub: { course: 'dm', lesson: 'm8l8' }, coach: { url: 'https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m8l8-coach/', caseKeys: [] }, review: { coachScreen: 'O2' },
  templates: ['audienceBoxes', 'slippedIn', 'pageFill', 'toneAds', 'shareQuiz', 'crowdPick', 'breakDown', 'objectiveLab', 'goneCard', 'draftCheck', 'budgetPanel', 'thirdDraft', 'worthSlider', 'turnPair', 'treeSplit', 'captureWalk', 'filterFall', 'bidSettings', 'adParts', 'oneSwitch', 'formFill'].map((n) => `templates/${n}.js`) });
const ORDER = 'O1 O2 O3 O4 W1 V1 A1 A2 A3 W2 B1 B2 B3 B4 WB1 W3 C1 C2 C3 C4 WB2 C7 C5 C6 W4 D1 D2 W5 E0 E1 E2 E3 E4 E5 WB3 W6 V2 F0 F1 F2 F3 WB4 P1 CL HS R END'.split(' ');
const shift = (s) => ({ ...s, chapter: 'ch' + (+s.chapter.slice(2) + 1) }); // the six were written with the board's chapter numbers
const all = { ...REST, ...Object.fromEntries(Object.entries(NEW).map(([k, s]) => [k, shift(s)])) };
const screens = ORDER.map((id) => { if (!all[id]) throw new Error('missing ' + id); return all[id]; });
if (Object.keys(all).length !== ORDER.length) throw new Error('a screen is not in the order');
for (const [ids, n] of [[['D2', 'F1', 'E3'], 2], [['E5', 'B2'], 1]]) for (const id of ids) all[id].scoreTries = n; // kit 0.3.37: our own scored types say their tries
const FILMS = new URL('planning/_films.json', L);
if (existsSync(FILMS)) for (const [v, f] of Object.entries(read(FILMS))) { const s = all[v.toUpperCase()]; if (f.src) { s.media.src = f.src; s.media.vimeo = f.vimeo; } if (f.poster) s.media.poster = f.poster; s.media.duration = f.duration; s.media.length = `${Math.floor(f.duration / 60)}:${String(Math.round(f.duration % 60)).padStart(2, '0')}`; s.stops.forEach((x, i) => { x.t = f.stops[i]; }); }
const cover = { src: 'assets/covers/dm.jpg', position: '100% 30%', temp: false, place: 'left-middle', source: 'The course cover (a kit asset since 0.3.9)' };
const ph = (n) => ({ src: `assets/img/m8l8/w${n}.jpg`, position: '100% 50%', temp: false, place: 'left-middle', source: 'Generated for this lesson (Z-Image Turbo); planning/PHOTOS.md' });
const C = [['Opening', cover], ['Worth the price', ph(1)], ['Campaign Manager', ph(2)], ['Who sees your ad', ph(3)], ['The formats', ph(4)], ['The ad and the bid', ph(5)], ['Did it work?', ph(6)]];
const ui = structuredClone(m.ui);
ui.header = 'Lesson 8 · LinkedIn Ads'; ui.menu.kicker = 'Module 8 · Lesson 8'; ui.moduleMap.label = 'Module 8';
Object.assign(ui.footer.locked, { explorer: 'Next, locked until you answer the question', client: 'Next, locked until you answer the client', poll: 'Next, locked until you choose one' });
Object.assign(ui.footer.need, { client: 'Answer the client to continue.', poll: 'Choose one to continue.', tiles: 'Open every card to continue.' });
const base = 'https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/';
put('content/m8l8.json', { $comment: 'DM M8 L8 LinkedIn Ads, written by planning/_content.mjs (planning/BOARD.md, SCRIPTS.md).', schemaVersion: m.schemaVersion,
  lesson: { ...m.lesson, id: 'dm-m8l8-selfstudy', code: 'M8L8', module: 'Module 8', title: 'LinkedIn Ads', contentVersion: 'Whole lesson, 28 Dec 2026', slice: ORDER, ownTypesSeen: 'Noy, 28 Dec 2026: slippedIn, pageFill, breakDown as sketches; audienceBoxes, objectiveLab, goneCard, draftCheck, budgetPanel, toneAds, shareQuiz replace screens after Noy’s notes on the whole lesson, 28 Dec 2026. The other ten follow types approved in earlier lessons (each file names its model).', personalPath: 'None. The first scored points test different skills, so they do not predict the later practice.' },
  ui, links: { workbook: base + 'dm-m8l8-class/', homework: base + 'dm-m8l8-home/' }, tooltips: {}, characters: {},
  chapters: C.map(([title, photo], n) => ({ id: 'ch' + (n + 1), n, title, photo, minutes: [5, 12, 22, 40, 8, 24, 31][n], screens: screens.filter((s) => s.chapter === 'ch' + (n + 1)).map((s) => s.id), inSlice: true, pauseMarker: null })),
  screens });
console.log('ok', kitVersion, screens.length, 'screens', screens.flatMap((s) => [...s.tracking, ...(s.stops || []).map((x) => x.tracking)]).filter((t) => t.scored).length, 'scored');
