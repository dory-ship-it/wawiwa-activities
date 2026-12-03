// AI in Data L4 (version B): what the kit's review test (tools/test-review.mjs, npm run test:review) answers and opens.
// The lesson has no kit decision screen, so the test answers the first question of her Start Quiz (the right option).
export default {
  answerScreen: 'M0S04',
  answer: async (page) => { await page.click('.g-quiz .w-ans[data-id="b"]'); await page.click('[data-action="check"]:not(:disabled)'); },
  screens: ['O2', 'O3', 'M1S05'],
};
