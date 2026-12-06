// Captions: WebVTT parsing and one caption controller per screen, shared by its videos and
// narration. The text itself is shown by the engine in a strip under the slide (P5.1 fix 1), never
// over the slide, so a caption can cover neither a button nor a line of text.
export function parseVTT(text) {
  const cues = [];
  const toMs = (s) => { const [h, m, rest] = s.trim().split(':'); const [sec, ms] = rest.split('.'); return ((+h) * 3600 + (+m) * 60 + (+sec)) * 1000 + (+(ms || 0)); };
  for (const block of text.replace(/\r\n/g, '\n').split(/\n\n+/)) {
    const lines = block.split('\n').filter(Boolean);
    const i = lines.findIndex(l => l.includes('-->'));
    if (i < 0) continue;
    const [a, b] = lines[i].split('-->');
    cues.push({ start: toMs(a), end: toMs(b.split(' ')[0] || b), text: lines.slice(i + 1).join(' ') });
  }
  return cues;
}

export function createCaptions(ctx) {
  const bound = new Map(); // media → cues
  const retime = (cues, times) => { if (times && times.length === cues.length) cues.forEach((c, i) => { c.start = times[i].start; c.end = times[i].end; }); return cues; };
  const refresh = () => {
    let text = '';
    if (ctx.cc.get()) for (const [m, cues] of bound) {
      if (m.paused || m.ended) continue;
      const t = m.currentTime * 1000;
      const cue = cues.find(c => t >= c.start && t <= c.end);
      if (cue) text = cue.text;
    }
    ctx.caption.set(text);
  };
  const unsub = ctx.cc.on(() => refresh());
  const wanted = new Map(); // media → the cue times it must use instead of the file's (see bind)
  return {
    // times: [{ start, end }] (ms) to put on the file's cues, one per cue: the Portuguese caption file is
    // timed for the Portuguese voice, so while the English media still plays its cues take the English times
    async bind(media, url, times = null) {
      wanted.set(media, times);
      try { const res = await fetch(url); if (!res.ok) return; bound.set(media, retime(parseVTT(await res.text()), wanted.get(media))); } catch { return; }
      for (const ev of ['timeupdate', 'pause', 'play', 'ended', 'seeked']) media.addEventListener(ev, refresh);
    },
    setTimes(media, times) { wanted.set(media, times); const cues = bound.get(media); if (cues) { retime(cues, times); refresh(); } },
    dispose() { unsub(); ctx.caption.set(''); },
  };
}
