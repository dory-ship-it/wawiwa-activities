// Self-study hub: three views from the URL hash.
//   #/                  every course
//   #/<course>          how the course makes its self-study, and its lessons by module
//   #/<course>/<lesson> the lesson: learner links, then its overview (the lesson's own review.html) below
// Lessons stay in their own folders; this page only links to them. Only what is needed is shown (Noy, 23 Nov 2026).

const root = document.getElementById('hub');
const crumbs = document.querySelector('.hb-crumbs');

// status marks: green done, orange ongoing, grey planned; an example lesson is not one of the course's lessons
const STATUS = { done: 'Done', ongoing: 'Ongoing', planned: 'Planned', example: 'Example' };

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}

const code = (l) => `M${l.module} L${l.lesson}`;
const lessonUrl = (l, file) => new URL(l.path + file, location.href).href;
const badge = (status) => h('span', { class: 'hb-badge', 'data-status': status },
  h('span', { class: 'hb-dot', 'aria-hidden': 'true' }), STATUS[status] || status);

let hub;

// (Noy, 28 Dec 2026: "can it change without a Push?") a lesson opened with "Open in Claude" shows as Ongoing at once, in this
// browser: the page is static, so the mark is kept here until hub.json, after the next Push, says the same for everyone.
const OPENED = 'hub-opened';
const readOpened = () => { try { return JSON.parse(localStorage.getItem(OPENED)) || {}; } catch (e) { return {}; } };
const writeOpened = (o) => { try { localStorage.setItem(OPENED, JSON.stringify(o)); } catch (e) { /* no storage: the status waits for the Push */ } };
function markOpened(c, f) {
  const mod = Number(f.module), les = Number(f.lesson);
  if (!mod || !les) return;
  const l = f.lesson_ref || c.lessons.find((x) => x.module === mod && x.lesson === les);
  if (l && l.status !== 'planned') return;
  const o = readOpened();
  o[`${c.id}/${l ? l.id : `m${mod}l${les}`}`] = { module: mod, lesson: les, title: (f.title || '').trim() || 'New lesson' };
  writeOpened(o);
  applyOpened();
}
function applyOpened() {
  const o = readOpened();
  for (const [key, x] of Object.entries(o)) {
    const [cid, lid] = key.split('/');
    const c = hub.courses.find((y) => y.id === cid);
    const l = c?.lessons.find((y) => y.id === lid || (y.module === x.module && y.lesson === x.lesson));
    if (l?.opened) continue;
    if (!c || (l && l.status !== 'planned')) delete o[key]; // the hub file has caught up
    else if (l) Object.assign(l, { status: 'ongoing', opened: key });
    else c.lessons.push({ id: lid, module: x.module, lesson: x.lesson, title: x.title, status: 'ongoing', opened: key, added: true });
  }
  writeOpened(o);
}
function undoOpened(c, l) {
  const o = readOpened();
  delete o[l.opened];
  writeOpened(o);
  if (l.added) { c.lessons.splice(c.lessons.indexOf(l), 1); location.hash = `#/${c.id}`; return; }
  l.status = 'planned';
  delete l.opened;
  render();
}

function setCrumbs(list) {
  crumbs.replaceChildren(...list.flatMap(([label, href], i) => [
    i ? h('span', { class: 'hb-sep', 'aria-hidden': 'true' }, '/') : null,
    href ? h('a', { href }, label) : h('span', { 'aria-current': 'page' }, label),
  ]).filter(Boolean));
}

function viewCourses() {
  document.body.dataset.view = 'courses';
  document.title = 'Self-study hub';
  setCrumbs([['All courses']]);
  const cards = hub.courses.map((c) => {
    const mapped = c.lessons.filter((l) => l.status !== 'example');
    const done = mapped.filter((l) => l.status === 'done').length;
    const examples = c.lessons.length - mapped.length;
    // the course's photo: the first screen of its first built lesson (decorative, the title names the course)
    const cover = c.cover ? h('img', { class: 'hb-cover', src: c.cover, alt: '', loading: 'lazy' }) : null;
    if (cover && c.coverPosition) cover.style.objectPosition = c.coverPosition;
    const meta = [`${mapped.length} self-study lesson${mapped.length === 1 ? '' : 's'}`, done ? `${done} done` : null, examples ? `${examples} example` : null].filter(Boolean).join(' · ');
    return h('li', {}, h('a', { class: 'hb-card hb-course', href: `#/${c.id}` },
      cover,
      h('span', { class: 'hb-course-body' },
        h('span', { class: 'hb-kicker' }, c.short),
        h('span', { class: 'hb-card-title' }, c.title),
        h('span', { class: 'hb-card-meta' }, meta))));
  });
  root.replaceChildren(
    h('h1', {}, 'Choose a course'),
    h('ul', { class: 'hb-grid' }, cards));
}

function viewCourse(c) {
  document.body.dataset.view = 'course';
  document.title = `${c.short} · Self-study hub`;
  setCrumbs([['All courses', '#/'], [c.short]]);
  const lessonCard = (l) => {
    const inner = [
      h('span', { class: 'hb-card-row' }, h('span', { class: 'hb-kicker' }, `Lesson ${l.lesson}`), badge(l.status)),
      h('span', { class: 'hb-card-title' }, l.title),
      l.note ? h('span', { class: 'hb-card-note' }, l.note) : null,
    ];
    // every lesson opens: a built one shows its overview, a planned one its materials
    const card = h('a', { class: 'hb-card hb-lesson', href: `#/${c.id}/${l.id}`, 'data-planned': l.path ? null : 'true' }, inner);
    // (Noy, 29 Nov 2026) a planned lesson can be built from its card: the button sits beside the link, not inside it
    return h('li', { class: l.path ? null : 'hb-has-build' }, card,
      l.path ? null : h('button', { class: 'hb-build-btn', type: 'button', onclick: () => openBuild(c, l) }, 'Build this lesson'));
  };
  // (Noy, 29 Nov 2026) one "+ Add a lesson" at the top of the lessons, not one per module
  const addBtn = h('button', { class: 'hb-btn hb-btn-main hb-add', type: 'button', onclick: () => openBuild(c, null) },
    h('span', { class: 'hb-add-mark', 'aria-hidden': 'true' }, '+'), 'Add a lesson');
  // one group per module, in order, under a soft heading
  const modules = [...new Set(c.lessons.map((l) => l.module))].sort((a, b) => a - b);
  const groups = modules.map((m) => h('section', { class: 'hb-module', 'aria-labelledby': `hb-m-${m}` },
    h('h3', { class: 'hb-module-head', id: `hb-m-${m}` }, `Module ${m}`, c.modules?.[m] ? h('span', {}, c.modules[m]) : null),
    h('ul', { class: 'hb-grid' }, c.lessons.filter((l) => l.module === m).sort((a, b) => a.lesson - b.lesson).map(lessonCard))));
  // how this course makes its self-study: one line each, and how it is made
  const profile = h('div', { class: 'hb-profile', role: 'list', 'aria-label': 'How this course makes its self-study' },
    c.profile.map((p) => h('section', { class: 'hb-prof', role: 'listitem' },
      h('h3', { class: 'hb-prof-label' }, p.label),
      h('p', { class: 'hb-prof-what' }, p.what),
      p.how?.length ? h('ul', { class: 'hb-prof-how' }, p.how.map((x) => h('li', {}, x))) : null)));
  // (Noy, 23 Nov 2026) the lessons are the point of this page: the profile stays folded until opened
  root.replaceChildren(
    h('h1', {}, c.title),
    h('details', { class: 'hb-fold' },
      h('summary', { class: 'hb-fold-head' }, h('span', { class: 'hb-chev', 'aria-hidden': 'true' }), 'How this course is made',
        h('span', { class: 'hb-fold-hint' }, c.profile.map((p) => p.label).join(' · '))),
      // (Noy, 10 Dec 2026) every course links its current self-study mapping, so each programme works from the latest one
      c.mapping?.url ? h('p', { class: 'hb-mapping' }, 'The course mapping: ',
        h('a', { href: c.mapping.url, target: '_blank', rel: 'noopener' }, c.mapping.label || 'Self-study mapping')) : null,
      profile),
    h('div', { class: 'hb-h2-row' }, h('h2', { class: 'hb-h2' }, 'Self-study lessons'), addBtn),
    ...groups);
}

// a material: [label, kind, id, "students"?]; with a Drive id it is a link, without one just its name
const DRIVE = { slides: 'https://docs.google.com/presentation/d/%/edit', doc: 'https://docs.google.com/document/d/%/edit',
  file: 'https://drive.google.com/file/d/%/view', folder: 'https://drive.google.com/drive/folders/%' };
function materialsBlock(c, l) {
  const list = Array.isArray(l.materials) ? l.materials : l.materials ? c.materialSet || [] : [];
  if (!list.length) return null;
  const item = ([label, kind, id, who]) => h('li', { class: 'hb-mat', 'data-students': who === 'students' ? 'true' : null },
    id && DRIVE[kind] ? h('a', { href: DRIVE[kind].replace('%', id), target: '_blank', rel: 'noopener' }, label) : h('span', {}, label),
    who === 'students' ? h('span', { class: 'hb-mat-tag' }, 'Students') : null);
  return h('section', { class: 'hb-materials', 'aria-labelledby': 'hb-mat-h' },
    h('h2', { class: 'hb-mat-head', id: 'hb-mat-h' }, 'Materials'),
    h('ul', { class: 'hb-mat-list' }, list.map(item)),
    !Array.isArray(l.materials) && c.materialsNote ? h('p', { class: 'hb-card-note' }, c.materialsNote) : null,
    l.check ? h('p', { class: 'hb-check' }, l.check) : null);
}

function viewLesson(c, l) {
  document.title = `${c.short} ${code(l)} · Self-study hub`;
  setCrumbs([['All courses', '#/'], [c.short, `#/${c.id}`], [code(l)]]);
  const id = h('div', { class: 'hb-lesson-id' },
    h('span', { class: 'hb-kicker' }, `${c.short} · Module ${l.module} · Lesson ${l.lesson}`),
    h('h1', {}, l.title),
    h('span', { class: 'hb-lesson-row' }, badge(l.status), l.note ? h('span', { class: 'hb-card-note' }, l.note) : null));
  if (!l.path) { // planned: what it is built from, and the way to build it
    document.body.dataset.view = 'planned';
    root.replaceChildren(h('div', { class: 'hb-lesson-head' }, id,
      h('button', { class: 'hb-btn hb-btn-main', type: 'button', onclick: () => openBuild(c, l) }, 'Build this lesson')),
      l.opened ? h('p', { class: 'hb-card-note' }, 'Opened from this browser. ',
        h('button', { class: 'hb-undo', type: 'button', onclick: () => undoOpened(c, l) }, 'Not started? Set it back to planned')) : '',
      materialsBlock(c, l) || h('p', { class: 'hb-card-note' }, 'No materials on Drive yet.'));
    return;
  }
  // (Noy, 23 Nov 2026) no overview framed inside the hub (its own scroll and a second menu were hard to use):
  // the Overview button opens the lesson's familiar overview as a full page; Back returns here
  // (Noy, 23 Nov 2026) the two ways in are the first thing to see: large, centred, under the title
  document.body.dataset.view = 'lesson';
  const learner = lessonUrl(l, 'index.html');
  const entry = (cls, href, title, sub, blank) => h('a', { class: 'hb-entry ' + cls, href, ...(blank ? { target: '_blank', rel: 'noopener' } : {}) },
    h('span', { class: 'hb-entry-title' }, title), h('span', { class: 'hb-entry-sub' }, sub));
  root.replaceChildren(
    h('div', { class: 'hb-hero' }, id,
      h('div', { class: 'hb-entries' },
        entry('hb-entry-main', lessonUrl(l, 'review.html'), 'Overview', 'Every screen of the lesson at a glance'),
        entry('', learner + '?reset=1', 'Open as a learner', 'As a student sees it, from the start', true)),
      h('p', { class: 'hb-learner-link' }, 'Learner link: ', h('a', { href: learner, target: '_blank', rel: 'noopener' }, learner))),
    materialsBlock(c, l));
}

// ---- Build with Claude (Noy, 29 Nov 2026) ----
// A planned lesson's "Build this lesson", or a module's "+ Add a lesson", opens a panel that writes the prompt for a new
// Claude Code chat: the wawiwa-self-study skill, the course profile, the lesson, its materials and its neighbours.
// The hub cannot build a lesson itself; it hands Claude everything the skill needs to start at stage 1.
const SKILL = '/wawiwa-self-study';
const PROFILE = { eai: 'courses/implementor.md', dm: 'courses/digital-marketing.md' };
const WORKDIR = 'C:\\Users\\noyam\\Desktop\\Wawiwa';
// Claude Desktop's documented link: a new Code chat in a folder, the prompt pre-filled, never sent by itself
// (support.claude.com "Open Claude Desktop with a link"; q up to about 14,000 characters; the folder asks to be trusted).
const claudeUrl = (prompt) => `claude://code/new?folder=${encodeURIComponent(WORKDIR)}&q=${encodeURIComponent(prompt)}`;

function materialLines(c, l) {
  const list = !l ? [] : Array.isArray(l.materials) ? l.materials : l.materials ? c.materialSet || [] : [];
  return list.map(([label, kind, id]) => (id && DRIVE[kind] ? `  - ${label}: ${DRIVE[kind].replace('%', id)}` : `  - ${label}`));
}

function neighbours(c, mod, les) {
  const all = c.lessons.filter((x) => x.status !== 'example' || x.path).slice()
    .sort((a, b) => a.module - b.module || a.lesson - b.lesson);
  const key = (x) => x.module * 1000 + x.lesson;
  const k = mod * 1000 + les;
  const before = all.filter((x) => key(x) < k).pop();
  const after = all.find((x) => key(x) > k);
  const line = (x) => `${code(x)} "${x.title}" (${STATUS[x.status] || x.status})`;
  return { before: before ? line(before) : null, after: after ? line(after) : null };
}

function buildPrompt(c, f) {
  const mod = Number(f.module) || '?';
  const les = Number(f.lesson) || '?';
  const title = (f.title || '').trim() || '(title to be confirmed from the deck)';
  const mats = materialLines(c, f.lesson_ref);
  const extra = (f.links || '').split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => `  - ${s}`);
  const nb = typeof mod === 'number' && typeof les === 'number' ? neighbours(c, mod, les) : {};
  const done = c.lessons.filter((x) => x.path).map((x) => `${code(x)} "${x.title}"`);
  const out = [
    `${SKILL}`,
    ``,
    `Build the self-study lesson ${c.short} M${mod} L${les}: "${title}".`,
    `- Course: ${c.title} (profile ${PROFILE[c.id] || 'none yet: run courses/_new-course.md first'})`,
    `- Hub entry: self-study-hub/hub.json, course "${c.id}"${f.lesson_ref ? `, lesson "${f.lesson_ref.id}"` : ' (new: add it to hub.json)'}`,
    `- Materials${mats.length ? ':' : ': none listed in the hub yet'}`,
    ...mats,
    ...(c.materialsNote && f.lesson_ref && !Array.isArray(f.lesson_ref.materials) ? ['  Their links are in Self-Study Standard/MATERIALS.md (kept out of the public hub).'] : []),
    ...(extra.length ? ['- More materials from Noy:', ...extra] : []),
    `- Self-study lessons around it in the hub: before ${nb.before || 'none'}; after ${nb.after || 'none'}. Also read the class lessons before and after it in the module (stage 1).`,
    ...(done.length ? [`- Built lessons in this course to keep the same family: ${done.join(', ')}`] : []),
    ...((f.notes || '').trim() ? ['- Notes from Noy:',...f.notes.trim().split(/\n+/).map((s) => `  ${s.trim()}`)] : []),
    ``,
    `Work in this one session, films and media too, by the course's film recipe; do not open other sessions. Kit gaps go to the lessons manager.`,
    `Start where the lesson stands: stage 1 for a new lesson (the skill reads its planning folder first).`,
    `First of all, set this lesson's hub status to "ongoing", commit that hub.json change alone (PRC-29). No Push call for it: Noy's hub shows Ongoing from the click, and the file goes up with the next Push. Never set "done" yourself: when the fix rounds feel finished, propose it to Noy.`,
  ];
  return out.join('\n');
}

let dlg;
function openBuild(c, l, module) {
  dlg?.remove();
  const f = { module: l ? l.module : module || '', lesson: l ? l.lesson : '', title: l ? l.title : '', links: '', notes: '', lesson_ref: l };
  const pre = h('pre', { class: 'hb-prompt', tabindex: '0', 'aria-label': 'The prompt for Claude' });
  const status = h('p', { class: 'hb-build-status', role: 'status' });
  const refresh = () => { pre.textContent = buildPrompt(c, f); };
  const field = (label, key, attrs = {}, multi = false) => {
    const input = multi ? h('textarea', { rows: '3', ...attrs }) : h('input', { type: 'text', ...attrs });
    input.value = f[key] ?? '';
    input.addEventListener('input', () => { f[key] = input.value; refresh(); });
    return h('label', { class: 'hb-field' }, h('span', {}, label), input);
  };
  // the prompt is also copied, in case the link opens Claude without it
  const copy = async (thenOpen) => {
    const p = buildPrompt(c, f);
    try { await navigator.clipboard.writeText(p); status.textContent = thenOpen ? 'Claude opens a new Code chat with the prompt filled in. Check it and press Enter. (It is also copied, if the box is empty: Ctrl+V.)' : 'Copied. Paste it into a new Claude Code chat (Ctrl+V).'; }
    catch (e) { status.textContent = thenOpen ? 'Claude opens with the prompt filled in. (Copying failed: if the box is empty, select the prompt above and copy it.)' : 'Could not copy automatically: select the prompt above and press Ctrl+C.'; }
    if (thenOpen) { markOpened(c, f); render(); location.href = claudeUrl(p); }
  };
  const isNew = !l;
  dlg = h('dialog', { class: 'hb-dialog', 'aria-labelledby': 'hb-build-h' },
    h('div', { class: 'hb-dialog-x' }, h('button', { class: 'hb-x', type: 'button', 'aria-label': 'Close', onclick: () => dlg.close() }, '×')),
    h('span', { class: 'hb-kicker' }, isNew ? `${c.short} · New lesson` : `${c.short} · Module ${l.module} · Lesson ${l.lesson}`),
    h('h2', { id: 'hb-build-h', class: 'hb-dialog-title' }, isNew ? 'Add a lesson and build it' : `Build "${l.title}"`),
    h('ol', { class: 'hb-steps' },
      h('li', {}, isNew ? 'Fill in the lesson and add its material links.' : 'Add any material links the hub does not have (optional).'),
      h('li', {}, 'Press "Open in Claude": a new Code chat opens in the Wawiwa folder with this prompt filled in.'),
      h('li', {}, 'Check it and press Enter. The skill takes it from there and asks before anything is built.')),
    isNew ? h('div', { class: 'hb-field-row' },
      field('Module', 'module', { inputmode: 'numeric', size: '3' }),
      field('Lesson', 'lesson', { inputmode: 'numeric', size: '3' }),
      field('Title', 'title', { placeholder: 'As on the deck' })) : null,
    field('More material links (one per line)', 'links', { placeholder: 'https://docs.google.com/…' }, true),
    field('Notes for Claude (optional)', 'notes', { placeholder: 'Anything special about this lesson' }, true),
    h('h3', { class: 'hb-mat-head' }, 'The prompt'),
    pre,
    h('div', { class: 'hb-actions' },
      h('button', { class: 'hb-btn hb-btn-main', type: 'button', onclick: () => copy(true) }, 'Open in Claude'),
      h('button', { class: 'hb-btn', type: 'button', onclick: () => copy(false) }, 'Copy the prompt')),
    status);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  refresh();
  dlg.showModal();
}

function viewMissing() {
  document.body.dataset.view = 'courses';
  setCrumbs([['All courses', '#/'], ['Not found']]);
  root.replaceChildren(h('h1', {}, 'This page is not in the hub'), h('p', {}, h('a', { href: '#/' }, 'Back to all courses')));
}

function render() {
  const [cid, lid] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const c = cid && hub.courses.find((x) => x.id === cid);
  const l = c && lid && c.lessons.find((x) => x.id === lid);
  if (!cid) viewCourses();
  else if (!c || (lid && !l)) viewMissing();
  else if (l) viewLesson(c, l);
  else viewCourse(c);
}

function route() {
  render();
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

let raw = '';
async function load() {
  const res = await fetch('hub.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const text = await res.text();
  if (text === raw) return false;
  hub = JSON.parse(text);
  raw = text;
  applyOpened();
  return true;
}

try {
  await load();
  addEventListener('hashchange', route);
  // (Noy, 28 Dec 2026: pushed, and an open hub still showed the old list) coming back to the tab reads the list again
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || document.querySelector('dialog[open]')) return;
    try { if (await load()) render(); } catch (e) { /* offline: the page keeps what it shows */ }
  });
  route();
} catch (e) {
  root.replaceChildren(h('h1', {}, 'The hub could not load'),
    h('p', {}, 'Open it through a web server (GitHub Pages or a local server), not as a file.'));
}
