// film: the kit's video template, with one change to its heading (EAI M2 L3, B1, F4, J2; round 6, 29 Nov 2026, Noy:
// "only Watch: in bold, the rest not"). Exported as `video`, so it takes the kit template's place for this lesson
// (src/engine.js merges the lesson's templates over the kit's); everything else is the kit's own player.
// A heading that starts with a word and a colon ("Watch:") gets that word in bold; the rest stays regular (CSS).
import { h } from '../src/util.js?v=X';
import { video as kitVideo } from '../src/templates/video.js?v=X';

export const video = {
  scene: kitVideo.scene,
  mount(ctx) {
    const r = kitVideo.mount(ctx);
    const el = ctx.zones.instruction;
    const m = /^([^:\s]+:)\s+(.+)$/.exec(el.textContent || '');
    if (m) el.replaceChildren(h('b', {}, m[1]), ' ', m[2]);
    return r;
  },
};
