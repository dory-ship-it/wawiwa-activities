// Writes the lesson: node planning/_content.mjs (then npm run stamp). The shell (ui strings, lesson fields) comes from DM M8 L1.
import { readFileSync, writeFileSync } from 'node:fs';
import { NEW } from './_new-screens.mjs';
const L = new URL('../', import.meta.url), M = new URL('../../dm-m8l1-selfstudy/', import.meta.url);
const read = (u) => JSON.parse(readFileSync(u, 'utf8').replace(/^\uFEFF/, ''));
const put = (n, o) => writeFileSync(new URL(n, L), JSON.stringify(o, null, 2) + '\n');
const m = read(new URL('content/m8l1.json', M));
const kitVersion = read(new URL('../../../_selfstudy-kit/package.json', import.meta.url)).version;
const pkg = read(new URL('package.json', M));
put('package.json', { ...pkg, name: 'dm-m8l8-selfstudy', description: 'DM Module 8 Lesson 8 self-study lesson (LinkedIn Ads) on the shared self-study kit (_selfstudy-kit). SCORM 1.2.' });
put('kit.json', { $comment: 'DM M8 L8 self-study lesson (LinkedIn Ads) on the shared self-study kit (_selfstudy-kit). Own templates: sketches of 28 Dec 2026 (planning/BOARD.md).', kit: kitVersion, profile: 'dm', id: 'dm-m8l8-selfstudy', scormId: 'dm-m8l8-selfstudy', code: 'M8L8', content: 'content/m8l8.json', storageKey: 'wawiwa.dm.m8l8.selfstudy', idPrefix: 'M8L8_', port: 8178, hub: { course: 'dm', lesson: 'm8l8' },
  templates: ['doorway', 'slippedIn', 'pageFill', 'toneFeed', 'wallQuiz', 'breakDown'].map((n) => `templates/${n}.js`) });
const photo = (n) => ({ src: `assets/img/m8l8/${n}.jpg`, position: '50% 50%', temp: false, place: 'center', source: 'planning/PHOTOS.md' });
const screens = Object.values(NEW);
const ch = (id, n, title, p) => ({ id, n, title, photo: photo(p), screens: screens.filter((s) => s.chapter === id).map((s) => s.id), inSlice: true, pauseMarker: null });
put('content/m8l8.json', { $comment: 'DM M8 L8 LinkedIn Ads, written by planning/_content.mjs (planning/BOARD.md, SCRIPTS.md).', schemaVersion: m.schemaVersion,
  lesson: { ...m.lesson, id: 'dm-m8l8-selfstudy', code: 'M8L8', module: 'Module 8', title: 'LinkedIn Ads', contentVersion: 'The six new screens, 28 Dec 2026', slice: screens.map((s) => s.id), ownTypesSeen: undefined, personalPath: 'None. The first nine scored points test five different skills, so they do not predict the later practice.' },
  ui: m.ui, links: { workbook: '', homework: '' }, tooltips: {}, characters: {},
  chapters: [ch('ch3', 3, 'Who gets in', 'entrance'), ch('ch4', 4, 'The formats', 'office-floor'), ch('ch5', 5, 'The ad and the bid', 'office-floor'), ch('ch6', 6, 'Did it work?', 'office-floor')],
  screens });
console.log('ok', kitVersion, screens.length, 'screens');
