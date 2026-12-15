// DM M4 L1: the keyboard-only walk (npm run walk; npm run test:scorm = the same path against the mock SCORM 1.2 API).
// The helpers and the checks every walk makes are the kit's (tools/walk-lib.mjs). Started at chapter 1 (TST-09);
// each chapter adds its screens as it is built.
import { SCORM, expect, open, arrive, act, tabTo, press, goNext, finishRun } from '../tools/walk-lib.mjs';

console.log(SCORM ? '\nmain path in an LMS (mock SCORM 1.2 API)' : '\nmain path, keyboard only');
const page = await open('?reset=1&live=0', { lms: SCORM ? {} : null });

/* Opening */
await arrive(page, 'O1');
await act(page, '[data-action="start"]');
await arrive(page, 'O2');
await goNext(page);
await arrive(page, 'O1F');
await finishRun('walk');
