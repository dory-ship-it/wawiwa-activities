// AI in Data L10, L12 and L14 (version B): what the kit's review test (tools/test-review.mjs, npm run test:review)
// answers and opens. The lesson has no kit decision screen, so the test answers the lesson's first question of hers
// (her right option, then Check), read from the content.
import { readFileSync } from 'node:fs';
const KIT = JSON.parse(readFileSync(new URL('../kit.json', import.meta.url), 'utf8'));
const C = JSON.parse(readFileSync(new URL('../' + KIT.content, import.meta.url), 'utf8'));
const Q = C.screens.find((s) => s.template === 'gQuiz');
export default {
  answerScreen: Q.id,
  answer: async (page) => { await page.click(`.g-quiz .w-ans[data-id="${Q.options.find((o) => o.correct).id}"]`); await page.click('[data-action="check"]:not(:disabled)'); },
  screens: ['O2', 'O3', KIT.review.coachScreen],
};
