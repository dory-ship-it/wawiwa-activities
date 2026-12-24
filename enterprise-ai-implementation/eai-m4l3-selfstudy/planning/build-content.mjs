// Builds content/m4l3.json for EAI M4 L3 (the board, planning/BOARD.md, STOP 1 of 22 Dec 2026).
// The ui strings start from EAI M3 L2's content (the same course, the same kit); everything else is this lesson's.
// Run from the lesson folder: node planning/build-content.mjs
// STATE: the STOP 2 build: the frame screens and one sample of each new screen structure. The rest follows her OK.
import { readFileSync, writeFileSync } from 'node:fs';
import { rest } from './content-rest.mjs';

const prev = JSON.parse(readFileSync('../eai-m3l2-selfstudy/content/m3l2.json', 'utf8'));
const P = 'M4L3_';
const track = (id, o = {}) => ({ id, type: 'fill-in', correctResponse: null, scored: false, bloom: 'Apply', result: 'neutral', ...o });
const photo = (src, position, source, extra = {}) => ({ src, position, temp: false, alt: '', source, ...extra });
const COVER = photo('assets/img/o1-course-cover.jpg', '70% 40%', 'Implementor course cover, copied from EAI M3 L2 (its O1)');

// ---------------------------------------------------------------- the worked example: the request tracker
// Deck slides 13 to 19 fix its problem, tiers, steps, fields and checks; the rows are dummy data written for the lesson.
const app = {
  name: 'Request tracker', title: 'Requests', add: 'Add request', addTitle: 'Add request', back: 'Back to the list', save: 'Save', edit: 'Edit',
  caps: { filter: 'Filter', notify: 'Notify', share: 'Share', calendar: 'Calendar' }, coreOff: ['edit', 'status', 'filter', 'notify', 'share', 'calendar'], late: 'Overdue', noSubject: '(no subject)', error: 'Add a subject to save',
  example: 'Example screen, made for this lesson',
  photo: { src: 'assets/img/laptop-desk.jpg', alt: '', temp: false, source: 'New, see assets/img/prompts/laptop-desk.txt' },
  cols: { subject: 'Subject', category: 'Category', due: 'Due date', priority: 'Priority', status: 'Status' },
  statuses: ['Open', 'In progress', 'Done'],
  rows: [
    { id: 'r1', subject: 'New laptop for the design desk', category: 'Equipment', due: '12 Jan 2027', priority: 'High', status: 'Open' },
    { id: 'r2', subject: 'Update the holiday calendar', category: 'Admin', due: '3 Feb 2027', priority: 'Low', status: 'In progress' },
    { id: 'r3', subject: 'Access to the shared drive', category: 'Access', due: '1 Mar 2027', priority: 'Medium', status: 'Open' },
  ],
};
const R4 = { id: 'r4', subject: 'Projector for room 2', category: 'Equipment', due: '20 Jan 2027', status: 'Open' };
const R5 = { id: 'r5', subject: '', category: 'Equipment', due: '25 Jan 2027', status: 'Open' };
const R6 = { id: 'r6', subject: 'Renew the parking permits', category: 'Admin', due: '4 Jan 2027', status: 'Open' };
const TODAY = 'Today: 15 Jan 2027';

// ---------------------------------------------------------------- the learner's object: one page (LRN-OBJ)
const QT = { 1: 'B5_1', 2: 'B5_2', 3: 'C4_1', 4: 'C4_2', 5: 'C6_1', 6: 'C6_2', 7: 'D2_1', 8: 'D5_1' }; // (ids as M4L3_<screen>_<n>)
const q = (n, label, placeholder, max, rows = 3, kind = 'text') => ({ n, label, placeholder, max, rows, kind, store: `${P}Q${n}`, trackingId: `${P}${QT[n]}` });
const page = {
  title: 'My specification', ideaKey: `${P}IDEA`, ideaFallback: 'Your idea', trackLabel: 'The eight questions',
  questions: [
    q(1, 'Who is it for?', 'One person, in their situation', 220),
    q(2, 'Which problem?', 'A situation, not a feature', 220),
    q(3, 'What has to change?', 'What is different once it works', 200),
    q(4, 'What is the main scenario?', 'One story, start to finish', 260, 3),
    q(5, 'What is the minimum?', 'What this version cannot do without', 220),
    q(6, 'What do they see and do?', 'Screens and actions, in order', 260, 3),
    q(7, 'Which information?', 'The thing you track, and its fields', 260, 3),
    q(8, 'How will we know it works?', 'Checks you can answer yes or no', 320, 3),
  ],
};
// the tracker's own page (written for the lesson from slides 13 to 19 and the Lesson 2 brief; FACTS 9.1)
const TRACKER = {
  1: 'A team member who gets requests in chat, by email and at the desk, and has to keep track of them.',
  2: 'We miss requests because there is no single place that collects what the team has to handle.',
  3: 'Every request lands in one list the whole team can see.',
  4: 'Open the list, add a request, see it in the list.',
  5: 'Create a request and view it. Outside this version: editing, filters, notifications, sharing, a calendar link.',
  6: 'Request list, Add request, the required fields, Save, the request in the list.',
  7: 'A request. Subject: text, required. Due date: a date. Status: a choice, default Open.',
  8: 'A request can be created. It cannot be saved without a subject. A past date is marked.',
};

// ---------------------------------------------------------------- screens
const screens = [
  {
    id: 'O1', chapter: 'ch0', template: 'title', step: { verb: 'Start', icon: 'start' }, presentation: true,
    coach: { kind: 'hello', tip: 'Today you write the page a build should start from.' }, hint: 'Today you write the page a build should start from.',
    instruction: 'From Need to Specification', kicker: 'Module 4 · Lesson 3',
    sub: 'From a mapped business need to a short specification and the first prompt you build from',
    quote: 'We do not plan everything. We do not build blind.',
    start: 'startLesson', photo: COVER, tracking: [], sources: ['M4 L3 deck slide 1 (title, subtitle, quote)'],
  },
  {
    id: 'O2', chapter: 'ch0', template: 'moduleMap', step: { verb: 'Map', icon: 'map' }, presentation: true,
    coach: { kind: 'idea', tip: 'Open a station to see what each lesson of the module adds.' }, hint: 'Open a station to see what each lesson of the module adds.',
    eyebrow: 'Where you are', instruction: 'Lesson 2 built an app. Today you decide what to ask for',
    line: 'Module 4 takes one need from an idea to a working tool.', cue: false,
    ghost: { type: 'tabs', target: 'l4', delay: 1200 }, ground: { kind: 'dots' }, layout: 'wide', styles: ['calm'],
    stations: [
      { id: 'l1', n: '01', kicker: 'The ground', status: 'done', text: 'Done: what Vibe Coding is, and the four stages from need to tested version.' },
      { id: 'l2', n: '02', kicker: 'The first app', status: 'done', text: 'Done: the request tracker, built from a finished brief, tested and published.' },
      { id: 'l3', n: '03', kicker: 'Specification', status: 'today', open: true, format: 'Self-study', text: 'Today: decide what to ask for, precisely enough to check the answer.' },
      { id: 'l4', n: '04', kicker: 'UX and UI', status: 'next', format: 'Self-study', text: 'Next: make the tool you built easy to use.' },
      { id: 'l5', n: '05', kicker: 'Behind the dashboard', status: 'later', format: 'Self-study', text: 'Later: the data and layers under the screens.' },
    ],
    tracking: [], sources: ['M4 L3 deck slide 2 (where we are; the pivot sentence)', 'Self-study mapping: M4 L3 to L5 self-study'],
  },
  {
    id: 'O3', chapter: 'ch0', template: 'briefBuild', step: { verb: 'Explore', icon: 'explore' },
    coach: { kind: 'idea', tip: 'Press Send, then open each numbered point. Ask who took that decision.' }, hint: 'Press Send, then open each numbered point. Ask who took that decision.',
    instruction: 'Send your Lesson 2 brief again',
    context: 'The request tracker, from Lesson 2', lead: 'Press Send. Then open the four numbered points.',
    promptLabel: 'Your brief',
    brief: 'Build an internal request tracker for a small team. The user is a team member who needs one place that collects everything the team has to handle. Create a home screen showing what is due and what is late, a request list page, and a form to add a request. Each request has a subject, a category, a due date, a priority and a status. Allow filtering by category and by status, and updating the status. Keep the design clean and calm, and usable on a laptop and on a phone. Use dummy data only.',
    built: { off: ['notify', 'share', 'calendar'] },
    send: 'Send', before: 'This is the brief you sent in Lesson 2.', ask: 'It built an app. Four things in it were never in your brief.', countLine: '{n} of {total}',
    points: [
      { id: 'layout', at: 'layout', name: 'Layout', text: 'Where each part sits was never in the brief. The platform chose.' },
      { id: 'types', at: 'types', name: 'Field types', text: 'The brief named the fields, not their types. The platform chose each one.' },
      { id: 'order', at: 'order', name: 'List order', text: 'Which request comes first? The brief never said. The platform chose.' },
      { id: 'colours', at: 'colours', name: 'Colours', text: '"Clean and calm" was all you wrote. Every colour is the platform\'s pick.' },
    ],
    keyLine: 'Every decision you skip still gets taken. It just does not get taken by you.',
    needSend: 'Send the brief first', needPoints: 'Open all four points',
    words: { max: 60, why: 'the Lesson 2 brief is shown word for word, as the learner sent it' },
    tracking: [], sources: ['M4 L2 deck slide 15 (the shared brief, word for word) and its notes (left open: layout, colours, field types, list order)', 'M4 L3 deck slide 4 (every decision you skip still gets taken)'],
  },
  {
    id: 'B5', chapter: 'ch2', template: 'specPage', step: { verb: 'Write', icon: 'write' },
    coach: { kind: 'own', tip: 'Name one person and the moment something goes wrong for them. Not a product.' }, hint: 'Name one person and the moment something goes wrong for them. Not a product.',
    instruction: 'Write your first two answers',
    context: 'Your idea, questions 1 and 2', lead: 'One full sentence each. Hard to write means not decided yet.',
    open: [1, 2],
    example: { button: 'See an example', title: 'The request tracker', lines: [1, 2].map((n) => ({ n, text: TRACKER[n] })) },
    note: 'One idea only. Dummy data, nothing personal.', need: 'Write both answers, then save',
    figure: { src: 'assets/img/ch2-requests.jpg', position: '86% 28%' },
    tracking: [track(`${P}B5_1`), track(`${P}B5_2`)],
    sources: ['M4 L3 deck slides 12, 13 (questions 1 and 2) and 21 (full sentences; "that is the answer that is not decided yet")', 'Practice page eai-m4l3-class (one idea only, dummy data, nothing personal)'],
  },
  {
    id: 'C2', chapter: 'ch3', template: 'trackerName', variant: 'rounds', styles: ['on-dark'], ground: { kind: 'darkblur' }, step: { verb: 'Choose', icon: 'pointer' },
    coach: { kind: 'practice', tip: 'Look at what is lit, then name it.' }, hint: 'Look at what is lit, then name it.',
    instruction: 'Name the lit part',
    context: 'The request tracker, question 6', lead: 'A view, a component and an action are three different things.',
    roundLine: 'Round {n} of {total}.', next: 'Next round', need: 'Name all three parts',
    options: [{ id: 'view', label: 'A view' }, { id: 'component', label: 'A component' }, { id: 'action', label: 'An action' }],
    rounds: [
      { id: 'r1', trackingId: `${P}C2_1`, correct: 'view', view: { screen: 'form', lit: 'form' }, ask: 'The whole Add request form is lit.',
        feedback: { view: 'Yes. The whole form is a view.', component: 'Not quite. A component is one part on a screen. The whole form is a view.', action: 'Not quite. Nothing is being done here. The form is a view.' } },
      { id: 'r2', trackingId: `${P}C2_2`, correct: 'component', view: { screen: 'list', lit: 'status' }, ask: 'One status tag is lit.',
        feedback: { view: 'Not quite. The view is the whole screen. The tag is a component on it.', component: 'Yes. The status tag is a component.', action: 'Not quite. Changing a status would be an action. The tag itself is a component.' } },
      { id: 'r3', trackingId: `${P}C2_3`, correct: 'action', view: { screen: 'list', lit: 'add' }, ask: 'The user presses Add request and the form opens.',
        feedback: { view: 'Not quite. The form that opens is a view. Opening it is an action.', component: 'Not quite. The button is a component. Pressing it to open the form is an action.', action: 'Yes. Opening the form is an action.' },
        after: { screen: 'form', lit: '' } },
    ],
    tracking: [1, 2, 3].map((n, k) => ({ id: `${P}C2_${n}`, type: 'choice', correctResponse: 'abc'[k], scored: true, bloom: 'Understand', result: 'graded' })),
    taughtBy: 'C1', sources: ['M4 L3 deck slide 17 (a view, a component and an action are three different things; name each on the tracker)'],
  },
  {
    id: 'C5', chapter: 'ch3', template: 'trackerTiers', step: { verb: 'Explore', icon: 'explore' },
    coach: { kind: 'idea', tip: 'Ask of each one: can the main scenario finish without it?' }, hint: 'Ask of each one: can the main scenario finish without it?',
    instruction: 'Switch off what the first version can live without',
    context: 'The request tracker, question 5', lead: 'The main scenario: add a request, see it in the list.',
    need: 'Switch some off, then check', check: 'Check my first version',
    caps: [
      { id: 'create', name: 'Creating a request', tier: 'core' }, { id: 'notify', name: 'Notifications', tier: 'future' },
      { id: 'edit', name: 'Editing', tier: 'supporting' }, { id: 'view', name: 'Viewing the list', tier: 'core' },
      { id: 'filter', name: 'Filtering', tier: 'supporting' }, { id: 'share', name: 'Sharing', tier: 'future' },
      { id: 'status', name: 'Changing the status', tier: 'supporting' }, { id: 'calendar', name: 'A calendar link', tier: 'future' },
    ],
    tierNames: { core: 'Core', supporting: 'Supporting', future: 'Future' },
    feedback: { retry: 'Not quite: {n} are in the wrong position. Ask of each: can the main scenario finish without it?', correct: 'Right. Only the core is left.', shown: 'Not quite. This is the core: creating a request and viewing it.' },
    seam: 'In Lesson 2 the brief asked for all of it at once.',
    keyLine: 'Now you build the core only.',
    tracking: [], sources: ['M4 L3 deck slide 15 (core, supporting, future, now) and slide 11 notes (what specifying it first would have changed)'],
  },
  {
    id: 'D1', chapter: 'ch4', template: 'trackerField', step: { verb: 'Explore', icon: 'explore' },
    coach: { kind: 'idea', tip: 'Try both types. Read the dates from the top each time.' }, hint: 'Try both types. Read the dates from the top each time.',
    instruction: 'Choose a type for the due date',
    context: 'The request tracker, question 7', lead: 'Try both. Watch the order of the list.',
    field: { name: 'Due date', typeLabel: 'Store it as', start: ['r2', 'r3', 'r1'],
      types: [
        { id: 'text', name: 'Text', order: ['r3', 'r1', 'r2'], tone: 'bad', note: 'As text it sorts 1, 12, 3. March comes before January.' },
        { id: 'date', name: 'A date', order: ['r1', 'r2', 'r3'], tone: 'good', note: 'As a date it sorts January, February, March.' },
      ] },
    sorted: 'Sorted by due date', need: 'Try both types',
    keyLine: 'Three decisions per field: type, required (must be filled), default (starting value).',
    tracking: [], sources: ['M4 L3 deck slide 18 (entity, fields; type, required, default) and its notes (a date stored as text looks fine until you sort by it)'],
  },
  {
    id: 'E1', chapter: 'ch5', template: 'promptDerive', step: { verb: 'Explore', icon: 'explore' },
    coach: { kind: 'idea', tip: 'Each block comes from answers already on the page. Nothing is written from scratch.' }, hint: 'Each block comes from answers already on the page. Nothing is written from scratch.',
    instruction: 'Build the first prompt from the page',
    context: 'The request tracker\'s page', lead: 'Three blocks, in this order. Click each one.',
    promptLabel: 'The first prompt',
    pageTitle: 'Specification: request tracker',
    lines: Object.entries(TRACKER).map(([n, text]) => ({ n: Number(n), text })),
    blocks: [
      { id: 'context', name: 'Context', cta: 'Build it from answers 1 and 2', from: 'from answers 1 and 2', lines: [1, 2], text: 'Build an internal request tracker for a small team. The user is a team member who needs one place that collects everything the team has to handle.' },
      { id: 'structure', name: 'Structure', cta: 'Build it from answers 6 and 7', from: 'from answers 6 and 7', lines: [6, 7], text: 'Create a request list page and a form to add a request. A request has a subject (text, required), a due date (a date) and a status (a choice, default Open).' },
      { id: 'boundaries', name: 'Boundaries', cta: 'Build it from answer 5', from: 'from answer 5', lines: [5], text: 'Do not build yet: editing, filters, notifications, sharing or a calendar link. Use dummy data only.' },
    ],
    keyLine: 'Boundaries is the block people leave out. It stops the tool inventing scope.', need: 'Build all three blocks',
    tracking: [], sources: ['M4 L3 deck slides 23 (specification, prompt, check, improve) and 24 (context, structure, boundaries; the boundaries block)', 'The prompt text: written for the lesson from the tracker\'s page (FACTS 9.1)'],
  },
  {
    id: 'E3', chapter: 'ch5', template: 'trackerRun', step: { verb: 'Play', icon: 'lightning' },
    coach: { kind: 'practice', tip: 'Do what the check says in the app, then judge only what you saw.' }, hint: 'Do what the check says in the app, then judge only what you saw.',
    instruction: 'It looks good. Does it pass?',
    context: 'A first build of the request tracker', lead: 'Five checks. Do each one in the app, then give your verdict.',
    idBase: `${P}E3`, need: 'Run all five checks, then fix one gap',
    labels: { yes: 'Yes, it passes', no: 'No, it fails', passes: 'Passes', fails: 'Fails', verdict: 'Now your verdict:', look: 'Look at the result' },
    checks: [
      { name: 'You can create a request', try: 'Press Add request.', passes: true, before: { screen: 'list', lit: 'add' }, after: { screen: 'list', rows: ['r4', 'r1', 'r2', 'r3'], extra: [R4], fresh: 'r4' },
        right: 'A request was created.', miss: 'Look again: a new request was created. It passes.' },
      { name: 'You cannot save without a subject', try: 'Subject is empty. Press Save.', passes: false, before: { screen: 'form', lit: 'save', form: { category: R5.category, due: R5.due } }, after: { screen: 'list', rows: ['r5', 'r4', 'r1', 'r2', 'r3'], extra: [R4, R5], fresh: 'r5' },
        right: 'It saved a request with no subject.', miss: 'It saved with an empty subject. That is a fail.' },
      { name: 'The request appears in the list', try: 'Find the projector request.', tryButton: 'Look at the list', passes: true, before: { screen: 'list', rows: ['r5', 'r4', 'r1', 'r2', 'r3'], extra: [R4, R5] }, after: { screen: 'list', rows: ['r5', 'r4', 'r1', 'r2', 'r3'], extra: [R4, R5], fresh: 'r4' },
        right: 'It is there, in the list.', miss: 'The projector request is in the list. It passes.' },
      { name: 'The empty list is clear', try: 'Open the list with no requests in it.', tryButton: 'Empty the list', passes: true, before: { screen: 'list', rows: ['r5', 'r4', 'r1', 'r2', 'r3'], extra: [R4, R5] }, after: { screen: 'list', rows: ['none'], empty: 'No requests yet. Add the first one.' },
        right: 'The empty list says what to do.', miss: 'The empty list says what to do next. It passes.' },
      { name: 'A past date is marked', try: 'One request was due on 4 Jan. Find it.', tryButton: 'Show the list', passes: false, before: { screen: 'list', rows: ['none'], empty: 'No requests yet. Add the first one.' }, after: { screen: 'list', rows: ['r6', 'r1', 'r2', 'r3'], extra: [R6], sortLabel: TODAY, fresh: 'r6' },
        right: '4 January has passed, and nothing marks it.', miss: '4 January has passed and nothing marks it. That is a fail.' },
    ],
    fix: {
      title: 'Two checks failed. Choose one gap to fix first.', sent: 'One change sent: "{change}"', retest: 'Test that check again',
      again: 'It passes now. One change, one check, one conclusion. The other gap gets its own round.',
      options: [
        { id: 'f2', label: 'Saving with no subject', change: 'When Subject is empty, block the save and show an error.', fixed: { screen: 'form', form: { category: R5.category, due: R5.due }, error: 'subject' } },
        { id: 'f5', label: 'The unmarked past date', change: 'Mark a request whose due date has passed as overdue.', fixed: { screen: 'list', rows: ['r6', 'r1', 'r2', 'r3'], extra: [R6], sortLabel: TODAY, mark: ['r6'] } },
      ],
    },
    keyLine: '"Looks good" still does not mean "works correctly".',
    tracking: [1, 2, 3, 4, 5].map((n) => track(`${P}E3_${n}`)),
    taughtBy: 'D3, E2', sources: ['M4 L3 deck slide 19 (the five checks, the three edge cases), slide 26 (criterion by criterion, record the gap, fix one change, test again; "looks good")', 'Slide 28 notes (one criterion that failed on the first pass)', 'Which checks fail: written for the lesson, at two of the slide\'s edge cases (FACTS 9.3)'],
  },
];

// this lesson's own screens stand on the light dots ground (round 2, 22 Dec 2026); the check wants the ground named
for (const s of screens) if (!s.ground && ['briefBuild', 'specPage', 'trackerName', 'trackerTiers', 'trackerField', 'trackerRun', 'promptDerive'].includes(s.template)) { s.ground = { kind: 'dots' }; s.photo = false; }

// the rest of the lesson (planning/content-rest.mjs), merged in chapter order
const more = rest({ P, track, photo, TRACKER, COVER });
const byId = Object.fromEntries([...screens, ...more.screens].map((s) => [s.id, s]));
const chapters = more.chapters;
const all = chapters.flatMap((ch) => ch.screens.map((id) => { if (!byId[id]) throw new Error('no screen ' + id); return { ...byId[id], chapter: ch.id }; }));

const { where, ...ui } = prev.ui;
const content = {
  $comment: 'EAI M4 L3 self-study: every word the learner sees. Built by planning/build-content.mjs from the board (planning/BOARD.md, 22 Dec 2026).',
  schemaVersion: prev.schemaVersion,
  lesson: {
    id: 'eai-m4l3-selfstudy', code: 'M4L3', program: 'Enterprise AI Implementation Specialist', module: 'Module 4',
    title: 'From Need to Specification', lang: 'en', dir: 'ltr',
    contentVersion: 'Build 2, 22 Dec 2026: every screen; the two films and the voices are placeholders; kit 0.3.24',
    slice: chapters.flatMap((c) => c.screens),
    completion: { rule: 'finish', passMark: 70, $comment: 'Pass mark 70, one attempt, no retake (SCO-02).' },
    lmsReport: { skip: [] },
  },
  ui: { ...ui, coach: { ...ui.coach, demoOn: 'O2', lines: { ...ui.coach.lines, own: 'Working on your own page? Ask me.' } } },
  links: { homework: 'https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l3-home/' },
  tooltips: {},
  characters: {},
  app,
  page,
  chapters,
  screens: all,
};
writeFileSync('content/m4l3.json', JSON.stringify(content, null, 2) + '\n');
console.log('content/m4l3.json:', all.length, 'screens,', chapters.length, 'chapters');
