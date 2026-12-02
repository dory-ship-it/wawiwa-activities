// Applies the text fixes of i18n/en-fixes.json (source fixes Dor approved, work-order decision 11) to
// the English content. A fix replaces a whole run on its screen; "match": "substring" replaces a part
// of a run; a fix with "field" starting with "title" replaces the screen's menu/tab title.
// Throws when a "from" string is not found, so a fix can never be silently lost.
export function applyTextFixes(content, fixes) {
  const done = [];
  for (const f of fixes) {
    const sc = content.screens.find(s => s.n === f.screen);
    if (!sc) throw new Error(`en-fixes: no screen ${f.screen}`);
    let hits = 0;
    if (/^title/.test(f.field || '')) {
      if (sc.title === f.from) { sc.title = f.to; hits++; }
    } else {
      for (const paras of Object.values(sc.text || {})) {
        if (!Array.isArray(paras)) continue;
        for (const p of paras) for (const r of p.runs || []) {
          if (f.match === 'substring') { if (r.t.includes(f.from)) { r.t = r.t.split(f.from).join(f.to); hits++; } }
          else if (r.t === f.from) { r.t = f.to; hits++; }
        }
      }
    }
    if (!hits) throw new Error(`en-fixes: screen ${f.screen}: text not found: "${f.from}"`);
    done.push(`screen ${f.screen}${f.field ? ' ' + f.field.split(' ')[0] : ''}: ${hits} run${hits > 1 ? 's' : ''} → "${f.to.trim().slice(0, 70)}${f.to.trim().length > 70 ? '…' : ''}"`);
  }
  return done;
}
