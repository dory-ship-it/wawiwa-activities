// closeOpener: the kit's statement opener (F4) that also finishes the lesson. EAI M2 L5 has no final check, so nothing
// called finishLesson and the LMS never got passed / failed or the score (found by the first whole-lesson walk, 10 Dec
// 2026). As in EAI M2 L3 (its closing bridge): reaching the last screen before the result finishes the lesson, so R1
// and END read the score and the status. The look and the content are the kit opener's, unchanged.
import { opener } from '../src/templates/intro.js?v=712094d7';

export const closeOpener = {
  scene: opener.scene,
  mount(ctx) {
    const r = opener.mount(ctx);
    if (!ctx.revisit && !ctx.finished()) ctx.finishLesson();
    return r;
  },
};
