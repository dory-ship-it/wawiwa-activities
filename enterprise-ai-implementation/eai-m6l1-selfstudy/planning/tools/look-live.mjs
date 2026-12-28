// One look at the end of F1 with the live coach's button (look.mjs opens the lesson without the coach). Run: node planning/tools/look-live.mjs
import { open, S } from '../../tools/walk-lib.mjs';
import { STATES } from '../../tests/states.mjs';
const p = await open('?reset=1&screen=F1'); await p.setViewport({ width: 1280, height: 720 });
await STATES.find((x) => x[0] === 'F1' && x[1] === 'end open')[2](p);
await new Promise((r) => setTimeout(r, 1500));
await p.screenshot({ path: 'planning/shots-look/F1-live.jpg', quality: 80, type: 'jpeg' });
console.log(await p.evaluate(() => [...document.querySelectorAll('.cm-q button')].map((b) => b.textContent)), S.F1.title || '');
process.exit(0);
