// NOT RUN ANY MORE (30 Dec 2026): content/m4l4.json is the source since the uniformity round; running this would undo it.
// Builds content/m4l4.json for EAI M4 L4 (planning/BOARD.md, STOP 1 of 22 Dec 2026).
// The ui strings start from EAI M3 L2's content (the same course, the same kit); everything else is this lesson's.
// Run from the lesson folder: node planning/build-content.mjs
// STATE: the whole lesson, 41 screens (24 Dec 2026).
import { readFileSync, writeFileSync } from 'node:fs';
import { AUDITS } from './audits.mjs';

const prev = JSON.parse(readFileSync('../eai-m3l2-selfstudy/content/m3l2.json', 'utf8'));
const P = 'M4L4_';
const photo = (src, position, source, extra = {}) => ({ src, position, temp: false, alt: '', source, ...extra });
const COVER = photo('assets/img/o1-course-cover.jpg', '70% 40%', 'Implementor course cover, copied from EAI M4 L3 (its O1)');
const chp = (n, file, pos) => [`ch${n}`, photo(`assets/img/${file}.jpg`, pos, 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' })];
const PH = Object.fromEntries([chp(1, 'ch1-screen', '80% 50%'), chp(2, 'ch2-aisle', '80% 50%'), chp(3, 'ch3-cabinet', '80% 50%'), chp(4, 'ch4-doors', '80% 50%'), chp(5, 'ch5-corridor', '80% 50%'), chp(6, 'ch6-shift', '80% 50%')]);
const tip = (kind, t) => ({ coach: { kind, tip: t }, hint: t });
const DOTS = { ground: { kind: 'dots' }, photo: false };
const dark = (n) => ({ ground: { kind: 'darkblur' }, photo: PH[`ch${n}`] });
const abc = (i) => 'abcdefgh'[i];
const graded = (id, i, bloom, o = {}) => ({ id, type: 'choice', correctResponse: Array.isArray(i) ? i.map(abc).join(',') : abc(i), scored: true, bloom, result: 'graded', ...o });
const opener = (id, ch, n, title, lead, icon, src) => ({ id, chapter: ch, template: 'opener', presentation: true, step: { verb: 'Read', icon: 'learn' }, ...tip('idea', lead),
  instruction: title, number: String(n + 1), lead, points: [], photo: PH[ch], ground: { kind: 'full' }, tracking: [], sources: [src] });

// ---------------------------------------------------------------- the worked example: the request tracker (M4 L3's app, now as a product)
const app = {
  name: 'Request tracker', list: 'Requests', add: 'Add request', edit: 'Edit request', archive: 'Archive', reports: 'Reports', search: 'Search requests',
  save: 'Save', cancel: 'Cancel', count: '12',
  cols: { s: 'Subject', c: 'Category', d: 'Due date', st: 'Status' },
  f: { subject: 'Subject', category: 'Category', due: 'Due date', priority: 'Priority', notes: 'Notes', status: 'Status' },
  st: { open: 'Open', prog: 'In progress', done: 'Done' },
  rows: [
    { s: 'New laptop for the design desk', c: 'Equipment', d: '12 Jan 2027', st: 'open' },
    { s: 'Access to the shared drive', c: 'Access', d: '18 Jan 2027', st: 'prog' },
    { s: 'Update the holiday calendar', c: 'Admin', d: '3 Feb 2027', st: 'done' },
    { s: 'Projector for the meeting room', c: 'Equipment', d: '9 Feb 2027', st: 'open' },
    { s: 'New chairs for reception', c: 'Equipment', d: '16 Feb 2027', st: 'prog' },
    { s: 'Printer toner, second floor', c: 'Admin', d: '1 Mar 2027', st: 'open' },
  ],
  badge: { s: 'Badge for the new team member', c: 'Access', d: '14 Jan 2027', st: 'open' },
  // the crowded home of A3 and A4
  home: {
    nav: ['Home', 'Requests', 'Archive', 'Reports', 'Teams', 'Settings'], search: 'Search',
    banner: 'Spring update is here. See what is new, change your colours and invite your team.',
    buttons: ['Add request', 'Export', 'Invite', 'Import list', 'New report', 'Add request +'],
    tiles: [['48', 'All requests'], ['12', 'Open'], ['9', 'In progress'], ['27', 'Done'], ['3', 'Late']],
    chart: 'Requests by month', late: 'Late this week', none: 'No data',
  },
};

// ---------------------------------------------------------------- the learner's object: the handover note (LRN-OBJ)
const note = {
  title: 'Handover note', part: 'Findings', cols: { what: 'Problem', where: 'Where', sev: 'Severity' }, pickKey: `${P}PICK`, exampleTool: 'Request tracker (the example)',
  toolKey: `${P}TOOL`, flowKey: `${P}FLOW`, findingKeys: [1, 2, 3, 4, 5, 6].map((n) => `${P}F${n}`), requestKeys: [1, 2, 3].map((n) => `${P}R${n}`),
  auditKeys: [1, 2, 3].map((n) => `${P}A${n}`), severityKeys: [1, 2, 3].map((n) => `${P}AS${n}`), reportKey: `${P}REPORT`, detailKey: `${P}DETAILS`,
  userRows: [['Who is the user?', 'WHO'], ['What are they trying to do?', 'TASK'], ['What counts as success?', 'SUCCESS'], ['What gets in the way?', 'WAY']].map(([label, k]) => ({ label, key: `${P}${k}` })), exampleLeft: ['The empty Archive says "No data".', 'The edit screen says Update, not Save.', 'The icons come in two styles.'],
  leftKeys: [1, 2, 3].map((n) => `${P}L${n}`), sentenceKeys: [1, 2, 3, 4].map((n) => `${P}Q${n}`),
};

// the five words of the lesson (deck slide 6: the names and their questions)
const WORDS = [
  { id: 'hierarchy', label: 'Hierarchy', q: 'What does the eye land on first?' },
  { id: 'primary', label: 'Primary action', q: 'Where is the one important button?' },
  { id: 'consistency', label: 'Consistency', q: 'Does the same thing look the same?' },
  { id: 'load', label: 'Load', q: 'What could be removed from this screen?' },
  { id: 'states', label: 'States', q: 'What happens when there is no data?' },
];

const REPORT = [
  { id: 'r1', problem: 'Save gives no sign. Requests get saved twice.', where: 'Request form', sev: 'Blocking', correct: true },
  { id: 'r2', problem: 'On a phone, Save is off the screen.', where: 'Request form', sev: 'Blocking', correct: true },
  { id: 'r4', problem: 'The empty Archive says "No data".', where: 'Archive', sev: 'Damaging', off: '3 is in the Archive, not on the way to a new request.' },
  { id: 'r5', problem: 'The edit screen says Update, not Save.', where: 'Edit screen', sev: 'Damaging', off: '4 is on the edit screen, not on the way to a new request.' },
  { id: 'r3', problem: 'A past due date answers "Invalid input".', where: 'Request form', sev: 'Damaging', correct: true },
  { id: 'r6', problem: 'The icons come in two styles.', where: 'Side menu', sev: 'Cosmetic', off: '6 is cosmetic: it stops nobody.' },
  { id: 'r7', problem: 'The shadows are uneven.', where: 'Home', sev: 'Cosmetic', off: '7 is cosmetic: it stops nobody.' },
].map((r) => ({ ...r, label: r.problem }));

const EXAMPLE_REQUESTS = ['When Save works, show "Request saved" in the form, with a link to the request.', 'On a phone, keep the Save button at the bottom of the screen.', 'When the due date has passed, show under the field: "Choose today or a later date."'];
const neutral = (id, type, bloom = 'Apply') => ({ id, type, correctResponse: null, scored: false, bloom, result: 'neutral' });
const film = (name, duration, length, transcript, temp = false) => ({ src: `assets/video/${name}.mp4`, poster: `assets/video/${name}-poster.jpg`, captions: [{ lang: 'en', label: 'English', src: `assets/video/${name}.en.vtt` }], duration, length, temp, captionPlaces: [] });
const EXAMPLE = { tool: 'Request tracker (the example)', flow: 'A team member adds a request and sees it in the list.' };

const screens = [
  // ============================================================= opening
  {
    id: 'O1', chapter: 'ch0', template: 'title', step: { verb: 'Start', icon: 'start' }, presentation: true,
    ...tip('hello', 'Today you make a working tool easy to use.'), coach: { kind: 'hello', tip: 'Today you make a working tool easy to use.' },
    instruction: 'UX and UI Improvement for Internal Tools', kicker: 'Module 4 \u00b7 Lesson 4',
    sub: 'From "it works" to "my colleagues use it"',
    quote: 'A tool can be correct, attractive and infuriating at the same time.',
    start: 'startLesson', photo: COVER, tracking: [], sources: ['M4 L4 deck slide 1 (title, quote)'],
  },
  {
    id: 'O2', chapter: 'ch0', template: 'moduleMap', step: { verb: 'Map', icon: 'map' }, presentation: true,
    ...tip('idea', 'Open a station to see what each lesson of the module adds.'),
    eyebrow: 'Where you are', instruction: 'Today you make your tool easy to use',
    line: 'Click a lesson to see what it adds.', cue: false,
    ghost: { type: 'tabs', target: 'l5', delay: 1200 }, ground: { kind: 'dots' }, layout: 'wide', styles: ['calm'],
    stations: [
      { id: 'l1', n: '01', kicker: 'The ground', status: 'done', text: 'Done: what Vibe Coding is, and the four stages from need to tested version.' },
      { id: 'l2', n: '02', kicker: 'The first app', status: 'done', text: 'Done: the request tracker, built from a finished brief, tested and published.' },
      { id: 'l3', n: '03', kicker: 'Specification', status: 'done', format: 'Self-study', text: 'Done: one page that says what to build, and how you will check it.' },
      { id: 'l4', n: '04', kicker: 'UX and UI', status: 'today', open: true, format: 'Self-study', text: 'Today: find what slows your colleagues down, and choose what to fix.' },
      { id: 'l5', n: '05', kicker: 'Behind the dashboard', status: 'next', format: 'Self-study', text: 'Next: the data and layers under the screens.' },
    ],
    tracking: [], sources: ['M4 L4 deck slide 2 (where we are)', 'Self-study mapping: M4 L3 to L5 self-study'],
  },
  {
    id: 'O3', chapter: 'ch0', template: 'saveApp', step: { verb: 'Explore', icon: 'explore' }, ground: { kind: 'darkblur' }, photo: COVER,
    ...tip('idea', 'Press Save and watch the screen. What does it tell you?'),
    instruction: 'Save this request. How do you know it worked?', lead: 'A new colleague starts on Monday and needs a badge. You ask for it in your team\'s tool. Press the green Save button.', endTitle: 'It was saved. The screen did not say so.',
    form: { subject: app.badge.s, category: app.badge.c, due: app.badge.d, priority: 'Medium', notes: 'Starts on Monday. Needs floor 2 and both meeting rooms.' },
    pressed: 'You pressed Save. Now answer the question in the dark box.', ask: 'Was your request saved?',
    answers: [{ id: 'yes', label: 'Yes', reply: 'You guessed right, but you had to guess. Compare the two screens.' }, { id: 'no', label: 'No', reply: 'It was, and you had no way to know. Compare the two screens.' }, { id: 'unsure', label: 'I cannot tell', reply: 'Nobody could tell. Compare the two screens.' }],
    cards: [{ title: 'When the screen says nothing', text: 'You are not sure, so you save again, or ask a colleague. Now the request is there twice.' }, { title: 'When the screen says it worked', text: 'You know you are done, and you move on.' }], saved: 'Request saved', nothing: 'No message',
    keyLine: 'Today you find places like this in a tool, and write how to fix them.', need: 'Press Save, then answer the question', words: { max: 80, why: 'the explanation after the try: what happens with and without the message' },
    tracking: [], sources: ['M4 L4 deck slides 1, 2, 10 (a save with no sign; working is not usable)'],
  },
  {
    id: 'O4', chapter: 'ch0', template: 'noteParts', step: { verb: 'Read', icon: 'learn' }, presentation: true, ground: { kind: 'darkblur' }, photo: COVER,
    ...tip('idea', 'Everything you write in this lesson goes onto this one page.'),
    instruction: 'Today you write a handover note', lead: 'One page: what to fix first, and why. It fills up as you work.',
    cols: ['Problem', 'Where', 'Severity', 'My request', 'Left, and why'],
    parts: [
      { name: 'The tool', text: 'And the one thing it is there to do.' },
      { name: 'The findings', text: 'What is wrong, and how much it hurts.' },
      { name: 'Four sentences', text: 'Why one of your fixes matters.' },
    ],
    tracking: [], sources: ['M4 L4 deck slide 3 (the objectives and the deliverable)', 'Class and home practice pages (the handover note)'],
  },
  {
    id: 'O5', chapter: 'ch0', template: 'toolPick', step: { verb: 'Choose', icon: 'pointer' }, ground: { kind: 'darkblur' }, photo: COVER,
    ...tip('own', 'Take the tool you built in Lesson 2 or 3. No build? The example works just as well.'),
    instruction: 'Which tool will you check today?', lead: 'In this lesson you look for problems in one tool, and write how to fix them. Click the tool you will use.',
    own: { title: 'My own tool', text: 'You built one in Lesson 2 or 3. Open it in another window.', lead: 'Now write its name and its one task.', tool: 'Name of the tool', toolPh: 'What do you call it?', flow: 'The one task it is there for, start to finish', flowPh: 'A colleague opens it, and at the end...' },
    example: { title: 'The example tracker', text: 'You have no tool of your own? Check this one: a team keeps its requests in it.', lead: 'You chose the example. Press Next.', note: 'Questions about "your tool" are filled in for you. Near the end you write three short requests yourself.', ...EXAMPLE },
    need: 'Choose the tool you will check', needOwn: 'Write its name and its task',
    tracking: [neutral(`${P}O5_1`, 'fill-in'), neutral(`${P}O5_2`, 'fill-in')], sources: ['M4 L4 deck slide 28 (the one flow the tool exists for, start to finish)'],
  },
  // ============================================================= 1 Name the fault
  opener('W1', 'ch1', 1, 'Name the fault', '"It feels off" cannot be fixed. A named fault can.', 'pointer', 'M4 L4 deck slides 5, 6'),
  {
    id: 'A1', chapter: 'ch1', template: 'layersApp', step: { verb: 'Explore', icon: 'explore' }, ...dark(1),
    ...tip('idea', 'Drag the handle to the right, or press it once.'),
    instruction: 'Every screen has three layers', lead: 'Drag the turquoise handle to the right to see them.', open: 'One screen. Three layers.', handle: 'Pull the screen apart',
    layers: [
      { id: 'look', name: 'The look', q: 'How does it look?' },
      { id: 'path', name: 'The path', q: 'Did I succeed?', steps: ['Open the list', 'Add request', 'See it saved'] },
      { id: 'why', name: 'The reason', q: 'Why does it exist?', text: 'A team lead needs one place that shows what the team still has to handle.' },
    ],
    keyLine: 'The AI gives you the look almost for free.', need: 'Pull the screen apart first', words: { max: 50, why: 'three layers side by side, each with the question the deck gives it' },
    tracking: [], sources: ['M4 L4 deck slides 4, 5 (three layers and their questions; what the AI gives almost free)'],
  },
  {
    id: 'A2', chapter: 'ch1', template: 'sortDeck', layout: 'sort-deck', step: { verb: 'Sort', icon: 'sort' }, ...DOTS,
    ...tip('practice', 'Ask: is it how it looks, how the task goes, or whether we need it at all?'),
    instruction: 'Which layer is the complaint about?', band: 'Drag each complaint to its layer. It counts in your score, with two tries.',
    columns: [{ id: 'look', label: 'The look', sub: 'How does it look?', icon: 'eye' }, { id: 'path', label: 'The path', sub: 'Did I succeed?', icon: 'route' }, { id: 'why', label: 'The reason', sub: 'Why does it exist?', icon: 'help-circle' }],
    cards: [
      { n: 1, text: 'The buttons are three different blues', column: 'look', tag: 'What the eye sees', feedback: { correct: 'Colour is something you see. That is the look.', wrong: 'Colour is something you see. That is the look.' } },
      { n: 2, text: 'I never know if it saved', column: 'path', tag: 'No sign of success', feedback: { correct: 'They cannot tell if they succeeded.', wrong: 'They cannot tell if they succeeded: the path.' } },
      { n: 3, text: 'Nobody here needs this report', column: 'why', tag: 'No one to serve', feedback: { correct: 'No design fixes a screen nobody needs.', wrong: 'It asks why the screen exists: the reason.' } },
      { n: 4, text: 'The text is too small to read', column: 'look', tag: 'What the eye sees', feedback: { correct: 'Text size is the look.', wrong: 'Text size is what you see: the look.' } },
      { n: 5, text: 'Six clicks to change one status', column: 'path', tag: 'A long way', feedback: { correct: 'The way through is too long.', wrong: 'The way through is too long: the path.' } },
      { n: 6, text: 'We need approvals, not a list of requests', column: 'why', tag: 'The wrong problem', feedback: { correct: 'It solves a different problem.', wrong: 'It solves a different problem: the reason.' } },
    ],
    taughtBy: 'A1', tracking: [{ id: `${P}A2_1`, type: 'matching', correctResponse: '1.look,2.path,3.why,4.look,5.path,6.why', scored: true, bloom: 'Understand', result: 'graded' }],
    sources: ['M4 L4 deck slide 5 and its notes (sort a real complaint into a layer)', 'The six complaints: written for the lesson (MAT-09)'],
  },
  {
    id: 'A3', chapter: 'ch1', template: 'lookApp', step: { verb: 'Explore', icon: 'explore' }, ...dark(1),
    ...tip('idea', 'Look where your eye goes by itself. Do not search.'),
    instruction: 'Where does your eye go first?', lead: 'Press the button, look at the screen, then click the place you saw first.',
    start: 'Show me the screen', stays: 'It stays for two seconds.', watching: 'Look at it.',
    where: 'Click the place you saw first.', gone: 'Only a blur is left. Click the place you saw first.', cover: 'The hidden screen. Click where your eye went.',
    marked: 'Four colleagues tried the same screen in our example.', you: 'You', verdict: 'Four colleagues, four different places. This screen has no hierarchy.', toWords: 'See the five words',
    wordsLead: 'Five words for what is wrong here. Click each one.', words5: WORDS,
    need: 'Look, click, then open the five words', words: { max: 55, why: 'the five words and their questions, word for word from the deck; the learner opens them one at a time' },
    tracking: [], sources: ['M4 L4 deck slide 6 (the five words and their questions; look for two seconds)'],
  },
  {
    id: 'A4', chapter: 'ch1', template: 'wordPin', variant: 'rounds', step: { verb: 'Choose', icon: 'pointer' }, ...DOTS,
    ...tip('practice', 'Ask what the colleague could not do: find, compare, or take it all in.'),
    instruction: 'What is wrong with this screen?', scoreNote: 'Counts in your score. One try for each complaint.', lead: 'Read what a colleague says, then click the word that names the problem.', question: 'Choose one word',
    options: WORDS.filter((w) => w.id !== 'hierarchy').map(({ id, label }) => ({ id, label })), next: 'Next complaint', need: 'Name both complaints', count: 'Complaint {n} of {total}', yours: 'Your answer', right: 'Right answer',
    rounds: [
      { id: 'r1', trackingId: `${P}A4_1`, correct: 'primary', ask: 'I looked for the button for a minute.',
        feedback: {
          primary: 'Six buttons, six colours. The one important button has nothing that sets it apart, so finding it takes a minute.',
          consistency: 'The buttons do differ, but the complaint is about finding one of them. That is the primary action.',
          load: 'There is a lot here, but the complaint is about finding one button. That is the primary action.',
          states: 'States are about an empty, slow or failed screen. This one is about finding the button: the primary action.' } },
      { id: 'r2', trackingId: `${P}A4_2`, correct: 'load', ask: 'This page tells me everything at once.',
        feedback: {
          primary: 'No button is missing in this complaint. There is too much on the page: that is load.',
          consistency: 'Nothing here is compared with another screen. There is too much on the page: that is load.',
          load: 'Too much to take in at once is load. Now ask what could be removed from this screen.',
          states: 'The page has data, and it has too much of it. That is load.' } },
    ],
    tracking: [graded(`${P}A4_1`, 0, 'Understand'), graded(`${P}A4_2`, 2, 'Understand')],
    taughtBy: 'A3', sources: ['M4 L4 deck slide 6 (the vague complaints and the professional words)'],
  },
  // ============================================================= 2 Three paths
  opener('W2', 'ch2', 2, 'Three paths', 'People use a tool as planned, in another way, or when something fails.', 'arrows', 'M4 L4 deck slide 8'),
  {
    id: 'B1', chapter: 'ch2', template: 'video', step: { verb: 'Watch', icon: 'watch' }, ground: { kind: 'darkblur' }, photo: PH.ch2,
    ...tip('idea', 'Watch where each of the three paths ends.'),
    // the new film, approved by Noy 24 Dec 2026
    instruction: 'Watch: one task, three paths', title: 'One task, three paths', showTitle: false, ghost: null, media: film('m4l4-three-paths-v2', 77.52, '1:17', ''),
    stops: [], tracking: [], sources: ['M4 L4 deck slides 8, 10 (planning/films.md, film 1)'],
  },
  {
    id: 'B2', chapter: 'ch2', template: 'windowPick', step: { verb: 'Choose', icon: 'pointer' }, ...DOTS,
    ...tip('practice', 'Think of the person who just typed it. What do they need now?'),
    instruction: 'The request already exists. What should the tool do?', scoreNote: 'Counts in your score. One try.', lead: 'A colleague typed it again, added the note "Needs a long cable" and pressed Save. Click the best result.',
    typed: 'Projector for the meeting room', note: 'Needs a long cable', noteAdded: 'Your note was added', exists: 'This request is already in the list',
    error: 'Error: duplicate entry', emptyField: 'Type a subject',
    options: [
      { id: 'clear', label: 'Clear the form, and show them an error', why: 'They typed everything and lost it. Opening the request keeps one request and their note.' },
      { id: 'move', label: 'Open it, and keep what they typed', correct: true, why: 'They land on the request that exists, and nothing they typed is lost.' },
      { id: 'copy', label: 'Save it as a second copy in the list', why: 'Now there are two of the same. Opening the first one keeps one request and their note.' },
    ],
    need: 'Choose one, then check', yours: 'Your answer', right: 'Right answer',
    tracking: [graded(`${P}B2_1`, 1, 'Apply')],
    taughtBy: 'B1', sources: ['M4 L4 deck slides 8, 10 (the alternative path; keep what they typed)'],
  },
  {
    id: 'B3', chapter: 'ch2', template: 'fourAsk', step: { verb: 'Write', icon: 'write' }, ...dark(2),
    ...tip('own', 'One short line for each. You answered the first three in Lesson 3 too.'),
    instruction: 'Who uses your tool, and for what?', lead: 'Answer about your tool: one short line in each box.', exampleLead: 'Already answered for the example tracker. Read the four answers, then press Next.', eg: 'For example:',
    fields: [
      { label: 'Who is the user?', icon: 'user', placeholder: 'One person, in their situation', store: `${P}WHO`, trackingId: `${P}B3_1`, example: 'A team member who gets requests in chat, by email and at the desk.' },
      { label: 'What are they trying to do?', icon: 'target', placeholder: 'The one task', store: `${P}TASK`, trackingId: `${P}B3_2`, example: 'Add a request, and see it in the list.' },
      { label: 'What counts as success?', icon: 'check-circle', placeholder: 'How do they know it worked?', store: `${P}SUCCESS`, trackingId: `${P}B3_3`, example: 'The request is in the list once, and the screen says so.' },
      { label: 'What gets in the way?', icon: 'x-square', placeholder: 'What stops or slows them?', store: `${P}WAY`, trackingId: `${P}B3_4`, example: 'Save gives no sign, so they press it twice.' },
    ],
    need: 'Answer the four questions',
    tracking: [1, 2, 3, 4].map((n) => neutral(`${P}B3_${n}`, 'fill-in')), sources: ['M4 L4 deck slide 9 (four questions; "go back to the specification")'],
  },
  {
    id: 'B4', chapter: 'ch2', template: 'realityNote', step: { verb: 'Write', icon: 'write' }, ...dark(2),
    ...tip('own', 'Do it for real in your tool. Then say only what the screen told you.'),
    instruction: 'Does your tool say what happened?', lead: 'A good tool says what happened. Try yours in another window. Each "No" goes into your note.', exampleLead: 'A good tool says what happened. Does the example tracker? Each "No" goes into your note.', endLead: 'Every "No" is a problem your colleagues meet too. Read your note, then press Next.', endLeadNone: 'Your tool passed all six. Press Next.',
    count: '{n} of {total}: do this in your tool', countExample: '{n} of {total}: a colleague does this in the tracker', yes: 'Yes', no: 'No', undo: 'Change the last answer', peek: 'No tool open? See what the tracker does', peekLabel: 'The tracker:',
    tries: [
      { do: 'Send the form with one field empty.', q: 'Does it say which field is missing?', where: 'The form', finding: 'It does not say which field is missing', tracker: 'It marks the empty field and says "Add a subject".' },
      { do: 'Add the same request twice.', q: 'Does it say that the request is already there?', where: 'The form', finding: 'It does not say the request already exists', tracker: 'It saves a second copy and says nothing.' },
      { do: 'Turn the connection off, and save.', q: 'Does it say what was kept?', where: 'The form', finding: 'It does not say if anything was kept', tracker: 'It says "Error 500". You do not know what was kept.' },
      { do: 'Open a list with nothing in it.', q: 'Does it say what the list is for?', where: 'Empty list', finding: 'It does not say what the empty list is for', tracker: 'The empty Archive says "No data".' },
      { do: 'Fill in half the form, and press Back.', q: 'Does it say what happens to your text?', where: 'The form', finding: 'It does not say what happened to the draft', tracker: 'The form closes. The draft is gone, with no question.' },
      { do: 'Fill in the form, and save.', q: 'Does it say that it was saved?', where: 'After saving', finding: 'It does not say it was saved', tracker: 'You stay on the form, and nothing changes.' },
    ],
    end: 'All six tried', endLine: '{n} findings are in your note.', endOne: 'One finding is in your note.', endNone: 'No findings. Try the same six on a phone.',
    need: 'Try all six', words: { max: 60, why: 'why the six tries matter, where to do them, one action and one question' }, tracking: [], sources: ['M4 L4 deck slide 11 (the six situations)', 'What the tracker does: written for the lesson (planning/FACTS.md 9)'],
  },
  // ============================================================= 3 Report first
  opener('W3', 'ch3', 3, 'Report first', 'Ask the AI for a report before it changes anything.', 'file-check', 'M4 L4 deck slide 12'),
  {
    id: 'C1', chapter: 'ch3', template: 'diffGame', step: { verb: 'Explore', icon: 'explore' }, ...DOTS,
    ...tip('idea', 'Compare the button, the words, the colours and the rows.'),
    instruction: 'Find six things the AI changed without being asked', lead: 'One is marked. Click five more on the right. Something is gone? Click the empty place.', first: 'colour',
    before: 'Before', afterLabel: 'After you asked:', asked: 'Improve the design.', submit: 'Submit', page: '1 of 2',
    changes: [
      { id: 'place', text: 'The button moved down', spot: 'Top right corner' }, { id: 'name', text: 'The button is called Submit', spot: 'The button at the bottom' },
      { id: 'colour', text: 'Every status is blue', spot: 'The statuses' }, { id: 'order', text: 'The order is reversed', spot: 'The subjects' },
      { id: 'rows', text: 'Only four rows fit', spot: 'The page number' }, { id: 'date', text: 'The due date is gone', spot: 'The space between subject and status' },
    ],
    count: '{n} of {total} found', same: 'That part did not change.', show: 'Show me one',
    keyLine: 'Six changes. You asked for none of them by name.', need: 'Find all six changes', words: { max: 60, why: 'the six changes appear one by one, as the learner finds them' },
    tracking: [], sources: ['M4 L4 deck slides 12, 13 ("improve the design" and what comes back)', 'The six changes: written for the lesson'],
  },
  {
    id: 'C2', chapter: 'ch3', template: 'promptCut', step: { verb: 'Explore', icon: 'explore' }, ...dark(3),
    ...tip('idea', 'Click an underlined part. The answer on the right changes.'),
    instruction: 'What goes wrong when part of the prompt is missing?', lead: 'Choose three underlined parts and click them, one at a time. The answer on the right changes.', moreLead: '{n} of {total} chosen. Click another underlined part.', doneLead: 'You removed three parts, and each time the AI did something you did not want.',
    paperTitle: 'UX audit', tool: 'The AI answers',
    // the printed request, word for word (deck slide 15); [id|text] is a part the learner can cross out
    lines: [
      { t: 'Run a UX audit of this screen. [code|Do not change any code.]' },
      { t: 'Identify problems in visual hierarchy, navigation, cognitive load, consistency, feedback and microcopy. [table|For each problem report:]' },
      { t: 'what the problem is, and exactly where it is', in: true }, { t: 'why it hurts the user, in one sentence', in: true },
      { t: '[severity|severity: blocking / damaging / cosmetic]', in: true }, { t: '[minimal|the smallest change that would resolve it]', in: true },
      { t: 'Sort by severity. [scope|Do not touch anything I did not ask you to review.]' },
      { t: '[stop|Stop and wait for my approval before making any change.]' },
    ],
    replies: {
      whole: { say: 'I found 7 problems. Nothing has changed.', rows: [['Save gives no sign', 'Blocking'], ['Save is off the screen on a phone', 'Blocking'], ['"Invalid input" on a past date', 'Damaging'], ['and 4 more', '']], line: 'Waiting for your approval.' },
      code: { say: 'On it. I am changing your code.', rows: [['Request form', '64 lines added'], ['Request list', '118 lines added'], ['Side menu', '41 lines added'], ['Colours', '22 lines added']], line: 'You asked for a report. It is already editing.' },
      table: { say: 'Overall the screen feels a bit busy.', text: 'The form could be friendlier and the colours could work together better. Consider a more modern layout, clearer buttons and more space.', line: 'An opinion. Nothing here to choose from.' },
      severity: { say: 'I found 7 problems. All are urgent.', rows: [['Save gives no sign', 'Urgent'], ['Uneven shadows', 'Urgent'], ['Two styles of icon', 'Urgent'], ['"Invalid input" on a past date', 'Urgent']], line: 'A small design detail is now as urgent as a lost request.' },
      minimal: { say: 'I suggest a new request form.', rows: [['Rebuild the form in four steps', ''], ['Replace the side menu', ''], ['Choose a new set of colours', '']], line: 'One missing message became a new form.' },
      scope: { say: 'I also reviewed the other screens.', rows: [['Request form', '7 findings'], ['Archive', '11 findings'], ['Reports', '14 findings'], ['Settings', '9 findings']], line: '41 findings. You asked about one screen.' },
      stop: { say: 'Report done. I planned all 7 fixes too.', rows: [['A sign after Save', 'Planned'], ['Save fits on a phone', 'Planned'], ['New error messages', 'Planned'], ['One set of icons', 'Planned']], line: 'You have not chosen yet. It has already moved on.' },
    },
    minSeen: 3, need: 'Cross out three parts', words: { max: 130, why: 'the audit request is shown word for word, as the deck prints it, and one short reply beside it' },
    tracking: [], sources: ['M4 L4 deck slide 15 (the UX audit, word for word), slides 13, 14 (what each line protects)', 'The replies: written for the lesson'],
  },
  {
    id: 'C3', chapter: 'ch3', template: 'slipGap', variant: 'rounds', step: { verb: 'Choose', icon: 'pointer' }, ...DOTS,
    ...tip('practice', 'Read the request without the empty line. What would the tool do that you did not want?'),
    instruction: 'What is missing from this request?', scoreNote: 'Counts in your score. One try for each request.', lead: 'One line is missing. Choose it from the four on the right.', head: 'Message to the AI',
    count: 'Request {n} of {total}', next: 'Next request', need: 'Complete both requests', slot: 'One line is missing here', yours: 'Your answer', right: 'Right answer',
    options: [
      { id: 'easy', label: 'Start with the problems that are easy to fix.' }, { id: 'scope', label: 'Check only the request form.' },
      { id: 'all', label: 'List every problem you can find.' }, { id: 'stop', label: 'Stop and wait for my approval.' },
      { id: 'look', label: 'Suggest a more modern look.' },
    ],
    rounds: [
      { id: 'r1', trackingId: `${P}C3_1`, correct: 'scope', show: ['easy', 'scope', 'all', 'look'], before: ['Run a UX audit. Do not change any code.'], after: ['For each problem: where it is, its severity, and the smallest change.'],
        feedback: { easy: 'The order can wait. This request never says which screen, so every screen gets reviewed.', all: 'A longer list does not help. This request never says which screen, so every screen gets reviewed.', scope: 'Without it, the whole product gets reviewed, and the one screen you care about is lost in the list.', look: 'That asks for a new look, not for a report. What is missing is which screen to check.' } },
      { id: 'r2', trackingId: `${P}C3_2`, correct: 'stop', show: ['easy', 'all', 'stop', 'look'], before: ['Run a UX audit of the request form only.', 'For each problem: where it is, and its severity.'], after: [],
        feedback: { easy: 'That tells it to start working. Nothing here tells it to wait for you.', all: 'A longer list does not make it wait. What is missing is the stop.', look: 'That starts a redesign. What is missing is the line that makes it wait for you.', stop: 'The report comes first, and nothing changes until you choose.' } },
    ],
    tracking: [graded(`${P}C3_1`, 1, 'Analyze'), graded(`${P}C3_2`, 3, 'Analyze')],
    taughtBy: 'C2', sources: ['M4 L4 deck slides 13, 14 (scope and the stop)'],
  },
  {
    id: 'C4', chapter: 'ch3', template: 'reportPick', step: { verb: 'Choose', icon: 'pointer' }, ...dark(3),
    ...tip('practice', 'Take the worst first, then stay on the one thing the tool is for.'),
    instruction: 'Which three problems do you fix first?', scoreNote: 'Counts in your score. Two tries.', scoreLeft: 'Counts in your score. One try left.', scoreDone: 'Counts in your score.', lead: 'You have one afternoon. The tracker has one job: add a request, then see it in the list. Click three rows.',
    count: '{n} of {total} chosen', pick: 3,
    options: REPORT, sevKey: [['Blocking', 'they cannot finish'], ['Damaging', 'they lose time or trust'], ['Cosmetic', 'it only looks wrong']], need: 'Choose three, then check', whyCheck: 'Choose three first',
    feedback: { retry: '{n} of 3 are right. Choose again.', correct: 'The worst come first, and all three sit on the one thing this tool is for.', shown: 'First come 1, 2 and 5.' },
    words: { max: 110, why: 'the seven findings are a printed report the learner chooses from' },
    multiple: true, tracking: [graded(`${P}C4_1`, [0, 1, 4], 'Evaluate', { multiple: true })],
    taughtBy: ['C2', 'A3'], sources: ['M4 L4 deck slides 13, 28 (rank by severity; stay on the main flow; three findings)', 'The report: written for the lesson (planning/BOARD.md C4)'],
  },
  {
    id: 'C5', chapter: 'ch3', template: 'auditRun', step: { verb: 'Write', icon: 'write' }, ...DOTS,
    ...tip('own', 'Change nothing in the prompt. The report comes first, the fixes come later.'),
    instruction: 'Run the audit on your tool', lead: 'Copy the prompt, run it in the AI tool you built with, and paste the report here.', exampleLead: 'Already run on the example tracker. Read the report, then press the turquoise button.', lead2: 'Copy the worst problems from your report into the rows. One is enough, three is better.', givenLead: 'The three worst problems of the tracker are in your note. Read them, then press Next.',
    promptTitle: 'UX audit', prompt: AUDITS.find((a) => a.id === 'ux').prompt, copy: 'Copy the prompt', copied: 'Copied',
    steps: ['Copy the prompt', 'Run it on one screen, unchanged', 'Paste the report here, without names or real data'],
    reportLabel: 'The report', reportPh: 'Paste what the tool answered.', toRows: 'Next: write the findings', useExample: 'I cannot run it now: continue with an example report',
    example: REPORT.map((r) => ({ what: r.problem, where: r.where, sev: r.sev, first: !!r.correct })),
    rowsTitle: 'Findings in your note', whatPh: 'Problem', wherePh: 'Where', sevLabel: 'Severity', sevs: ['Blocking', 'Damaging', 'Cosmetic'], back: 'Back to the prompt', exampleTag: 'The example', givenOwn: 'Three problems of the example tracker are in your note, marked as the example. Read them, then press Next.',
    need: 'Paste the report', need2: 'Write one row and its severity',
    words: { max: 60, why: 'three steps beside the full prompt, which the learner copies and does not study' },
    tracking: [neutral(`${P}C5_1`, 'fill-in', 'Analyze')], sources: ['M4 L4 deck slide 15 (the prompt, word for word), slide 28 notes (the prompt goes in unchanged)'],
  },
  {
    id: 'C6', chapter: 'ch3', template: 'cardBox', step: { verb: 'Choose', icon: 'pointer' }, ...dark(3),
    ...tip('practice', 'Each card checks one thing. Which one would find this problem?'),
    instruction: 'Which audit would find this problem?', lead: 'Read the message, then click the card that would find the problem.', scoredLead: 'This one counts in your score, and you have one try.', endLead: 'You answered all three. You can open the other prompts too, or press Next.', libTitle: 'Your eight audit prompts', libLead: 'Click a name to read or copy its prompt, or press Next. Use User flow first and Final polish last.',
    from: 'A colleague writes:', box: 'Eight audits', when: 'When:', copy: 'Copy the prompt', copied: 'Copied', next: 'Next question', all: 'The eight audits', openAll: 'See all eight prompts', rightCard: 'The right card', back: 'Put the card back',
    practice: [
      { q: 'The form works, but something about it feels wrong.', correct: 'ux', right: 'They feel a problem but cannot name it. This card finds it and names it.', wrong: 'The {card} card looks for one kind of problem. This colleague cannot say which kind it is yet. Try another card.', wrongLast: 'Final polish comes last, before handover. This form needs its own check first. Try another card.' },
      { q: 'We built five screens, and each has its own blue.', correct: 'system', right: 'Each screen chose its own blue. This card compares all five.', wrong: 'The {card} card does not compare the colours of five screens. Try another card.', wrongLast: 'Final polish comes last, before handover. Five blues need fixing first. Try another card.' },
    ],
    q: 'In our Dubai office, the menu and the arrows are on the wrong side.',
    options: AUDITS.map((a) => ({ id: a.id, label: a.name, correct: a.id === 'language' })), cards: AUDITS,
    feedback: { correct: 'Arabic runs from right to left. The Language card checks the words and the direction together.', wrong: 'Arabic runs from right to left. The Language card checks direction, icons and mixed text one by one.' },
    need: 'Answer all three questions', countLine: 'Question {n} of {total}', chose: 'You chose {card}.', notCounted: 'Practice, try until you find it', counted: 'Counts in your score, one try',
    words: { max: 170, why: 'the drawn card shows its full audit prompt, for the learner to copy' },
    tracking: [graded(`${P}C6_1`, 4, 'Apply')],
    taughtBy: 'C5', sources: ['M4 L4 deck slides 16, 27 (the eight audits and when to use each; the final polish prompt)', 'The other prompts: planning/audits.mjs'],
  },
  // ============================================================= 4 One button
  opener('W4', 'ch4', 4, 'One button', 'The same job needs the same button on every screen.', 'list', 'M4 L4 deck slides 17, 18'),
  {
    id: 'D1', chapter: 'ch4', template: 'driftApp', step: { verb: 'Explore', icon: 'explore' }, ...dark(4),
    ...tip('idea', 'Find the button that saves on each screen, and press it.'),
    instruction: 'Which button saves the request?', lead: 'Three screens of the same tool. Press the button that saves on each one.', count: 'Screen {n} of {total}', wrong: 'That button does not save. Try another one.', good: 'Screen {n} done. Find the button here too.',
    views: [
      { id: 'save', title: 'Add request', f: [['Subject', 'New chairs for reception'], ['Category', 'Equipment'], ['Due date', '16 Feb 2027']], hit: 'Save', others: ['Cancel'] },
      { id: 'upd', title: 'Edit request', f: [['Subject', 'New chairs for reception'], ['Status', 'In progress'], ['Due date', '16 Feb 2027']], hit: 'Update', others: ['Duplicate', 'Print'] },
      { id: 'sub', title: 'Nueva solicitud', lang: 'es', f: [['Asunto', 'Sillas nuevas para recepci\u00f3n'], ['Categor\u00eda', 'Equipamiento'], ['Fecha l\u00edmite', '16 feb 2027']], hit: 'Submit', others: ['Volver a la lista'] },
    ],
    endLead: 'One job: three names, three colours, three places.', was: 'Now', will: 'One button', one: ['Save', 'Save', 'Guardar'],
    keyLine: 'One button. Learned once, found every time.', need: 'Save on all three screens',
    tracking: [], sources: ['M4 L4 deck slide 18 (design drift: Save, Update, Submit)'],
  },
  {
    id: 'D2', chapter: 'ch4', template: 'dressApp', variant: 'cases', step: { verb: 'Match', icon: 'label' }, ...DOTS,
    ...tip('practice', 'Start with the one next step. Only one button on a screen gets that look.'),
    instruction: 'Which look does each button get?', scoreNote: 'Counts in your score. Two tries.', scoreLeft: 'Counts in your score. One try left.', scoreDone: 'Counts in your score.', lead: 'First click a look in the top row. Then click the button below that should get it.', railLabel: 'The four looks', pickFirst: 'Choose a look in the top row first. Then click this button.', right: 'Right answer',
    looks: [
      { id: 'quiet', name: 'Quiet', line: 'A way out' },
      { id: 'primary', name: 'Primary', line: 'The one next step' },
      { id: 'danger', name: 'Danger', line: 'Cannot be undone' },
      { id: 'secondary', name: 'Secondary', line: 'Useful, not the main one' },
    ],
    formTitle: 'New chairs for reception', formText: 'The request is ready. The team lead has to approve it.',
    cards: [{ id: 'delete', label: 'Delete request', column: 'danger' }, { id: 'draft', label: 'Save as draft', column: 'secondary' }, { id: 'cancel', label: 'Cancel', column: 'quiet' }, { id: 'send', label: 'Send for approval', column: 'primary' }],
    whyCheck: 'Give all four a look first', need: 'Dress the four buttons, then check',
    feedback: { correct: 'One main step, one clear danger. These four are now a rule: the AI may not invent a fifth.', retry: '{n} of 4 fit, and they stay. Choose again for the rest.', shown: 'Sending is the next step, deleting cannot be undone, a draft is useful, Cancel is the way out.' },
    taughtBy: 'D1', tracking: [{ id: `${P}D2_1`, type: 'matching', correctResponse: 'delete.danger,draft.secondary,cancel.quiet,send.primary', scored: true, bloom: 'Apply', result: 'graded' }],
    sources: ['M4 L4 deck slide 19 (one component, four variants)', 'The screen: written for the lesson (MAT-09)'],
  },
  {
    id: 'D3', chapter: 'ch4', template: 'decision', variant: 'single', layout: 'stage-decision', step: { verb: 'Choose', icon: 'pointer' }, ...dark(4),
    ...tip('practice', 'Finding something and being allowed to use it are two different things.'),
    instruction: 'You found the perfect font on another site. What now?',
    stage: { top: { kind: 'line', text: 'It looks right, and the site lets you download it. (Practice: not in your score.)' }, bottom: { kind: 'options', arrange: 'stack' } },
    options: [
      { id: 'a', label: 'Use it now, and ask about it later', correct: false, feedback: 'By then it is on every screen. Check the licence first, and write down where it came from.' },
      { id: 'b', label: 'Check its licence before it goes near the tool', correct: true, feedback: 'Fonts are the usual trap. Check it, adapt it, and write down where it came from.' },
      { id: 'c', label: 'Use it: the site is public, so it is free', correct: false, feedback: 'Public is not the same as free. "I found it" is not "I am allowed to use it".' },
    ],
    advance: 'after-correct', tracking: [graded(`${P}D3_1`, 1, 'Apply', { scored: false })], taughtBy: 'D2',
    sources: ['M4 L4 deck slide 19 ("I found it on the internet" is not "I am allowed to use it"; fonts are the usual trap)'],
  },
  // ============================================================= 5 Off the happy path
  opener('W5', 'ch5', 5, 'Off the happy path', 'On a phone, in another language, on the first day: does your tool still work?', 'flag', 'M4 L4 deck slide 20'),
  {
    id: 'E1', chapter: 'ch5', template: 'resizeApp', step: { verb: 'Explore', icon: 'explore' }, ...DOTS,
    ...tip('idea', 'Pull the right edge of the window to the left, or press it once.'),
    instruction: 'What happens to this screen on a phone?', lead: 'Drag the turquoise handle to the left.', handle: 'The right edge of the window',
    form: { subject: 'Wheelchair for ward 4', category: 'Equipment', due: '20 Jan 2027', status: 'In progress', notes: 'The left brake sticks. Ask the store for a spare.' },
    cut: { lead: 'On a phone, part of the form is cut off. Press "Now change the structure".', key: 'Save is outside the screen.', text: 'Every part is there. The colleague in the corridor cannot reach it.', go: 'Now change the structure' },
    fit: { lead: 'Design first for the place where they use it.', a: ['Standing, one hand', 'One column. Save sits right under the thumb.'], b: ['Sitting at a desk', 'Fields side by side, all in one view.'] },
    need: 'Drag the window, then change the structure',
    tracking: [], sources: ['M4 L4 deck slide 21 (shrinking is not adapting; the context decides)'],
  },
  {
    id: 'E2', chapter: 'ch5', template: 'turnApp', step: { verb: 'Mark', icon: 'flag' }, ...dark(5),
    ...tip('practice', 'You do not need Arabic. Look at where each part starts and which way it points.'),
    instruction: 'Which parts of this screen still face the wrong way?', scoreNote: 'Counts in your score. Two tries.', scoreLeft: 'Counts in your score. One try left.', scoreDone: 'Counts in your score.', lead: 'Arabic reads from right to left. Click the four parts that did not turn.',
    options: [
      { id: 'logo', label: 'Logo', correct: false, stay: 'A logo never turns.', off: 'A logo stays as it is. The menu, Back, the columns and the steps should turn.' },
      { id: 'back', label: 'Back', correct: true }, { id: 'menu', label: 'Side menu', correct: true }, { id: 'cols', label: 'Columns', correct: true }, { id: 'steps', label: 'Order of the steps', correct: true },
      { id: 'phone', label: 'Phone number', correct: false, stay: 'A phone number never turns.', off: 'A phone number reads the same way. The menu, Back, the columns and the steps should turn.' },
    ],
    ar: { back: '\u0631\u062c\u0648\u0639', menu: ['\u0627\u0644\u0637\u0644\u0628\u0627\u062a', '\u0627\u0644\u0623\u0631\u0634\u064a\u0641', '\u0627\u0644\u062a\u0642\u0627\u0631\u064a\u0631'], cols: ['\u0627\u0644\u0645\u0648\u0636\u0648\u0639', '\u0627\u0644\u0641\u0626\u0629', '\u0627\u0644\u062d\u0627\u0644\u0629'],
      rows: [['\u0643\u0631\u0627\u0633\u064a \u0644\u0644\u0627\u0633\u062a\u0642\u0628\u0627\u0644', '\u0645\u0639\u062f\u0627\u062a', '\u0645\u0641\u062a\u0648\u062d'], ['\u062a\u062d\u062f\u064a\u062b \u0627\u0644\u062a\u0642\u0648\u064a\u0645', '\u0625\u062f\u0627\u0631\u0629', '\u0645\u0643\u062a\u0645\u0644']],
      steps: ['\u0645\u0641\u062a\u0648\u062d', '\u0642\u064a\u062f \u0627\u0644\u062a\u0646\u0641\u064a\u0630', '\u0645\u0643\u062a\u0645\u0644'], phone: '\u0627\u0644\u0647\u0627\u062a\u0641', number: '020 7946 0112' },
    whyCheck: 'Mark four parts first', need: 'Mark four parts, then check',
    feedback: { correct: 'Turning the text is not supporting the language. The whole screen has to turn.', retry: '{n} of your four are right, and they stay marked. {why} Choose again.', shown: 'The menu, Back, the columns and the steps should turn.' },
    taughtBy: 'E1', tracking: [graded(`${P}E2_1`, [1, 2, 3, 4], 'Apply', { multiple: true })],
    sources: ['M4 L4 deck slide 22 (the quick fix against doing it properly)', 'The Arabic screen: written for the lesson'],
  },
  {
    id: 'E3', chapter: 'ch5', template: 'video', step: { verb: 'Watch', icon: 'watch' }, ground: { kind: 'darkblur' }, photo: PH.ch5,
    ...tip('idea', 'Watch what the screen says at each moment.'),
    instruction: "Watch: a new colleague's first morning", title: "A new colleague's first morning", showTitle: false, ghost: null, media: film('m4l4-first-morning-v3', 72.48, '1:12', ''),
    stops: [], tracking: [], sources: ['M4 L4 deck slides 23, 26 (planning/films.md, film 2)'],
  },
  {
    id: 'E4', chapter: 'ch5', template: 'firstDay', step: { verb: 'Choose', icon: 'pointer' }, ...dark(5),
    ...tip('practice', 'Think of the empty screen in the film. What did it say?'),
    instruction: 'What should an empty list show a new colleague?', scoreNote: 'Your first answer counts in your score.', lead: 'Choose the words for the empty screen, then see how your colleague reacts.',
    person: { src: 'assets/img/e4-colleague.jpg', alt: 'The new colleague from the film, at the desk, seen from the side' },
    slot: 'Your words appear here', thinks: 'Your colleague thinks:', before: 'First day. Where do I start?', first: { s: 'Ceiling lamp, second floor', c: 'Equipment', d: '14 Jan 2027', st: 'open' },
    options: [
      { id: 'a', label: 'Getting your requests. This can take a minute.', head: 'Getting your requests', line: 'This can take a minute.', correct: false, thought: 'It is still loading. I will wait.', feedback: 'Loading promises that something is coming. Nothing is. Choose other words.' },
      { id: 'b', label: 'No data. There are 0 requests in this list.', head: 'No data', line: 'There are 0 requests in this list.', correct: false, thought: 'Is it broken, or did I miss something?', feedback: 'True, and no help. They still do not know what to do. Choose other words.' },
      { id: 'c', label: 'No requests yet. Add the first one to start.', head: 'No requests yet', line: 'Add the first one to start.', correct: true, thought: 'I know what to do here.', feedback: 'The words say that the list is empty and what to do first.' },
    ],
    need: 'Find the words that help', lateText: 'Your first answer was not right. The right words say that the list is empty and what to do first.',
    tracking: [graded(`${P}E4_1`, 2, 'Understand')], taughtBy: 'E3',
    sources: ['M4 L4 deck slides 23, 26 (the empty state is built last and seen first; first success)', 'The colleague: a frame of film 2 (assets/video/m4l4-first-morning-v3.mp4)'],
  },
  {
    id: 'E5', chapter: 'ch5', template: 'wordsApp', step: { verb: 'Write', icon: 'write' }, ...DOTS,
    ...tip('own', 'Say what happened, what was kept, and what to do now.'),
    instruction: 'Make these four texts clearer', lead: 'Click a text in a turquoise frame and write a clearer one. Do at least two.', oneLead: '1 of 2 done. Compare your text with this one, then go back and choose another.', doneLead: 'You rewrote {n} texts. Do another one, or press Next.', closeMore: 'Back, choose another text', nextLead: '1 of 2 done. Now click another text and write a clearer one.', editLead: 'Now it says "{was}". Write a clearer text, then save it.', hintIn: 'Type your words here', compare: 'Save my text', ours: 'One way to say it', close: 'Back to the screen',
    parts: { happened: 'What happened', kept: 'What was kept', now: 'What to do now' },
    form: { subject: 'Projector for the meeting room', category: 'Equipment', due: '4 Jan 2027' }, today: 'Today: 11 Jan 2027',
    spots: [
      { id: 'err', side: 'left', was: 'Error 500: request failed', p: [['happened', 'We could not save your request.'], ['kept', 'Everything you typed is here, as a draft.'], ['now', 'Try again in a minute.']] },
      { id: 'inv', side: 'left', was: 'Invalid input', p: [['happened', 'This due date has already passed.'], ['kept', 'The rest of your request is still here.'], ['now', 'Choose today or a later date.']] },
      { id: 'sub', side: 'left', was: 'Submit', p: [['now', 'Save']] },
      { id: 'non', side: 'right', was: 'No data', p: [['happened', 'Nothing is archived yet. Your open requests are in the list.'], ['now', 'Mark one as Done and it moves here.']] },
    ],
    min: 2, need: 'Rewrite two of the four texts',
    tracking: [], sources: ['M4 L4 deck slide 24 (four texts that fail; what happened, what was kept, what to do now)'],
  },
  {
    id: 'E6', chapter: 'ch5', template: 'detailList', step: { verb: 'Check', icon: 'list' }, ...dark(5),
    ...tip('own', 'Not sure? Choose Not yet and look later.'),
    instruction: 'Does your tool have these eight details?', lead: 'Click Yes or Not yet on each card.', exampleLead: 'Already checked for the example tracker. Read the eight cards, then press Next.', exampleV: ['no', 'no', 'yes', 'yes', 'no', 'yes', 'yes', 'yes'],
    details: [
      { icon: 'diagram', text: 'All icons in one style' }, { icon: 'spark', text: 'Its own icon in the browser tab' }, { icon: 'tag', text: 'A clear name in the browser tab' }, { icon: 'write', text: 'Fonts with a licence' },
      { icon: 'help-circle', text: 'A helpful page when a link is broken' }, { icon: 'pointer', text: 'Works without a mouse' }, { icon: 'gauge', text: 'Opens fast' }, { icon: 'shield-check', text: 'Says what it does with your data' },
    ],
    yes: 'Yes', no: 'Not yet', count: '{n} of {total} checked', endNone: 'All eight are there.', endOne: 'One detail for later. It is in your note now.', endMany: '{n} details for later. They are in your note now.', need: 'Answer all eight lines',
    words: { max: 60, why: 'the eight details of the slide, one short line each, answered with one click' },
    tracking: [], sources: ['M4 L4 deck slides 7, 25 (trust details)'],
  },
  // ============================================================= 6 Your handover note
  opener('W6', 'ch6', 6, 'Your handover note', 'One page: what to fix first, what to leave, and why.', 'write', 'M4 L4 deck slides 28, 30'),
  {
    id: 'F1', chapter: 'ch6', template: 'promptBox', step: { verb: 'Write', icon: 'write' }, ...DOTS,
    ...tip('own', 'Name one thing the user will see after the fix.'),
    instruction: 'Choose three problems to fix in your tool', askTitle: 'Ask the AI to fix each problem', lead: 'Write one request for the problem marked on the left. The next one follows.', again: 'Choose other problems', pickLead: 'Click three. The rest you leave, with a reason.', pickGo: 'Fix these three', pickCount: '{n} of 3 chosen', pickNeed: 'Choose three findings', exampleFrom: 'On the tracker:',
    mine: 'Your three problems', fallback: 'Three problems in the tracker', findings: REPORT.filter((r) => r.correct).map((r) => ({ what: r.problem, where: r.where })),
    box: 'My requests to the AI', fill: 'Write the request for this problem', placeholder: 'When..., show...', add: 'Add this request', update: 'Save the change', example: 'See an example',
    examples: EXAMPLE_REQUESTS,
    vague: 'Too general. Write one thing the screen should do: "When..., show..."', done: 'One request for each problem. Send them one at a time.', max: 160,
    need: 'Write a request for each problem',
    tracking: [], sources: ['M4 L4 deck slides 13, 28 (one behaviour per request; "make it better")', 'Example requests: written for the lesson'],
  },
  {
    id: 'F2', chapter: 'ch6', template: 'noteFinish', step: { verb: 'Write', icon: 'write' }, ...dark(6),
    ...tip('own', 'A good reason to leave a finding: it stops nobody on the way through the main task.'),
    instruction: 'Give the reasons for your choices', lead: 'Left: say why a problem can wait, in one box or more. Right: explain one fix, in all four boxes.', exampleLead: 'Already written for the example tracker. Read it, then press Next.', noneLead: 'Explain one of your fixes in four sentences.', leftNone: 'You fix everything you found, so nothing is left.', eg: 'For example:',
    leftTitle: 'Left for now, and why', leftExample: 'Left for now, and why (the example tracker)', whyLabel: 'Why you leave it:', whyPh: 'I leave it because...', sentTitle: 'One fix in four sentences', need: 'One reason and four sentences',
    exampleLeft: REPORT.filter((r) => !r.correct).slice(0, 3).map((r) => r.problem),
    reasons: {
      'The empty Archive says "No data".': 'The archive is not on the way to a new request.', 'The edit screen says Update, not Save.': 'Few people edit. It goes in the next round.', 'The icons come in two styles.': 'Cosmetic. It stops nobody.', 'The shadows are uneven.': 'Cosmetic. It stops nobody.',
      'It does not say which field is missing': 'It happens rarely. It goes in the next round.', 'It does not say the request already exists': 'A second copy is easy to delete. Next round.', 'It does not say if anything was kept': 'The connection rarely drops. Next round.',
      'It does not say what the empty list is for': 'The archive is not on the way to a new request.', 'It does not say what happened to the draft': 'Few people leave in the middle. Next round.', 'It does not say it was saved': 'It goes together with the first fix.',
    },
    fields: [
      { label: 'Left 1', store: `${P}L1`, trackingId: `${P}F2_1`, example: 'The archive is not on the way to a new request.' },
      { label: 'Left 2', store: `${P}L2`, trackingId: `${P}F2_2`, example: 'Few people edit. It goes in the next round.' },
      { label: 'Left 3', store: `${P}L3`, trackingId: `${P}F2_3`, example: 'Cosmetic. It stops nobody.' },
      { label: 'The fault', placeholder: 'What is wrong?', store: `${P}Q1`, trackingId: `${P}F2_4`, example: 'Save gives no feedback.' },
      { label: 'Who it hurts', placeholder: 'Who, and how?', store: `${P}Q2`, trackingId: `${P}F2_5`, example: 'Everyone who adds a request: they save it twice.' },
      { label: 'What changes', placeholder: 'One behaviour', store: `${P}Q3`, trackingId: `${P}F2_6`, example: 'The form will say "Request saved", with a link to it.' },
      { label: 'Why it is better', placeholder: 'What can they do now?', store: `${P}Q4`, trackingId: `${P}F2_7`, example: 'They will know it worked, press once and move on.' },
    ],
    words: { max: 50, why: 'two short parts of the learner\'s own page' },
    tracking: [1, 2, 3, 4, 5, 6, 7].map((n) => neutral(`${P}F2_${n}`, 'fill-in', 'Evaluate')), sources: ['M4 L4 deck slides 28, 29 (the finding left with its reason; four sentences)'],
  },
  {
    id: 'F3', chapter: 'ch6', template: 'coachAsks', step: { verb: 'Review', icon: 'list' }, ...dark(6),
    ...tip('own', 'Tell me what you fix first. I will ask, you decide.'),
    instruction: 'Are you sure about your three fixes?', lead: 'Think of your note, and answer the four questions. There is no score.',
    coachText: 'Not sure about one of them? Talk it through.', button: 'Ask the coach', allYes: 'Four times yes. Your note is ready, press Next.',
    yes: 'Yes', no: 'Not yet', someNo: 'To change a reason, go back one screen. To change a problem or a request, go back two. Or press Next.',
    rows: [
      { id: 'q1', text: 'Are these three the worst for the main task?', trackingId: `${P}F3_1` },
      { id: 'q2', text: 'Can you say who each problem hurts?', trackingId: `${P}F3_2` },
      { id: 'q3', text: 'Does each request change one behaviour only?', trackingId: `${P}F3_3` },
      { id: 'q4', text: 'Do you have a reason for what you leave?', trackingId: `${P}F3_4` },
    ],
    need: 'Answer the four questions', words: { max: 60, why: 'the coach and the same four questions as a self-check' },
    tracking: [1, 2, 3, 4].map((n) => neutral(`${P}F3_${n}`, 'choice', 'Evaluate')), sources: ['M4 L4 deck slide 28 (the partner questions)', 'COA-07'],
  },
  {
    id: 'F4', chapter: 'ch6', template: 'packHome', step: { verb: 'Homework', icon: 'explore' }, ...dark(6),
    ...tip('workbook', 'Copy your note first, then open the home practice and paste it.'),
    instruction: 'What you do in the home practice', lead: 'First copy your note. Then open the home practice, and paste each part into its box.',
    steps: [
      { icon: 'wrench', name: 'Fix one at a time', text: 'Send one request, look at the result, then send the next.' },
      { icon: 'check-circle', name: 'Check each fix', text: 'On a laptop, on a phone, and in the language you use.' },
      { icon: 'file-check', name: 'Final polish, last', text: 'When every fix is in, run the Final polish prompt once.' },
    ],
    take: 'Take with you', copyNote: 'Copy my note', copyPolish: 'Copy the final polish prompt', copied: 'Copied', open: 'Open the home practice', note: 'Take a screenshot before the first fix and after the last. Bring your home practice page to the next lesson.',
    polish: AUDITS.find((a) => a.id === 'polish').prompt, t: { report: 'The audit report, unedited', requests: 'The three you fix, and the exact request for each', request: 'Request', left: 'The findings you do not fix, and why not', four: 'Four sentences on one fix', details: 'Details for later' },
    need: 'Copy your note, then open the home practice', needOpen: 'Now open the home practice', words: { max: 70, why: 'three steps, two copy buttons and what to bring' },
    tracking: [], sources: ['M4 L4 deck slides 27, 29 (the final polish; the homework)', 'Home practice page eai-m4l4-home'],
  },
  {
    id: 'F5', chapter: 'ch6', template: 'cycleLine', step: { verb: 'Read', icon: 'learn' }, presentation: true, ...dark(6),
    ...tip('idea', 'Five words to keep. They work on any tool, not only on yours.'),
    instruction: 'You did it in five steps', lead: 'This is your page. The same five steps work on any tool.', exampleLead: 'This is the example page. The same five steps work on any tool.',
    steps: [
      { icon: 'search', name: 'Audit', text: 'Find the problems' },
      { icon: 'list', name: 'Report', text: 'Where, and how bad' },
      { icon: 'target', name: 'Choose', text: 'Three to fix' },
      { icon: 'wrench', name: 'One change', text: 'One request at a time' },
      { icon: 'check-circle', name: 'Verify', text: 'Look again' },
    ],
    fix: 'Fix first', left: 'Left', home: 'At home: laptop, phone, language', none: 'Not written yet',
    exampleRows: REPORT.filter((r) => r.correct).map((r, i) => ({ what: r.problem, where: r.where, sev: r.sev, change: EXAMPLE_REQUESTS[i] })),
    exampleLeft: REPORT.filter((r) => !r.correct).slice(0, 3).map((r, i) => ({ what: r.problem, where: r.where, sev: r.sev, change: ['The archive is not on the way to a new request.', 'Few people edit. It goes in the next round.', 'Cosmetic. It stops nobody.'][i] })),
    nextLabel: 'Next lesson:', next: 'Behind the Dashboard: Data, Layers and System Management',
    tracking: [], sources: ['M4 L4 deck slide 30 (the cycle; the next lesson)', 'planning/BOARD.md F5: the five words on the learner\'s own note'],
  },
  {
    id: 'R1', chapter: 'ch6', template: 'result', presentation: true, step: { verb: 'Finish', icon: 'finish' }, ...DOTS,
    ...tip('idea', 'Your score comes from the scored questions along the lesson. Review any chapter listed here.'),
    instruction: 'You got {x} of {n} right', passNote: 'Your score: {p} of 100. Pass mark: {pass}.', ringAlt: 'Your score: {p} of 100', reviewLabel: 'Review Chapter {n}',
    passed: { chip: 'Passed', text: 'You can name a fault, and choose what to fix first.' }, notPassed: { chip: 'Not passed', text: 'Look again at what you missed before you change your tool.' },
    tracking: [], sources: ['SCO-01 to SCO-03'],
  },
  {
    id: 'END', chapter: 'ch6', template: 'end', step: { verb: 'Finish', icon: 'finish' }, presentation: true, photo: COVER,
    ...tip('hello', 'Take your note to the home practice, and make the first fix.'),
    instruction: 'Lesson complete', accent: 'complete', passed: { chip: 'Passed' }, notPassed: { chip: 'Not passed' }, advance: 'none',
    homework: { href: '@links.homework' }, tracking: [], sources: ['BRD-10', 'M4 L4 deck slide 29 (the homework)'],
  },
];

const titles = { ch0: 'Opening', ch1: 'Name the fault', ch2: 'Three paths', ch3: 'Report first', ch4: 'One button', ch5: 'Off the happy path', ch6: 'Your handover note' };
// the hand shows the first press on every screen with a move of its own, not only on the first one (INT-08, Noy 24 Dec 2026)
for (const s of screens) if (['saveApp', 'layersApp', 'lookApp', 'promptCut', 'cardBox', 'dressApp', 'resizeApp', 'wordsApp', 'fourAsk', 'auditRun', 'coachAsks', 'packHome', 'reportPick', 'turnApp', 'promptBox', 'noteFinish'].includes(s.template)) s.ghost = { type: 'open', auto: true };
  // plain choices, fields and marked buttons: the first move is in plain sight
  else if (['toolPick', 'wordPin', 'windowPick', 'realityNote', 'diffGame', 'slipGap', 'driftApp', 'detailList', 'firstDay'].includes(s.template)) s.ghost = { obvious: true };
// what each saved line is called when the learner sends it to the live coach
screens.find((s) => s.id === 'O5').caseFields = [['TOOL', 'My tool'], ['FLOW', 'Its main task'], ['WHO', 'Who the user is'], ['TASK', 'What they try to do'], ['SUCCESS', 'What counts as success'], ['WAY', 'What gets in the way'],
  ...[1, 2, 3].map((n) => ['A' + n, 'Finding from the audit ' + n]), ...[1, 2, 3, 4, 5, 6].map((n) => ['F' + n, 'Finding from my own try ' + n]), ...[1, 2, 3].map((n) => ['R' + n, 'My request ' + n]), ...[1, 2, 3].map((n) => ['L' + n, 'Left for now, and why ' + n]),
  ['Q1', 'The fault'], ['Q2', 'Who it hurts'], ['Q3', 'What changes'], ['Q4', 'Why it is better']].map(([k, label]) => ({ store: P + k, label }));
const chapters = Object.keys(titles).map((id, n) => ({ id, n, title: titles[id], photo: n ? PH[id] : COVER, screens: screens.filter((s) => s.chapter === id).map((s) => s.id), inSlice: true, pauseMarker: null }));

const { where, ...ui } = prev.ui;
const content = {
  $comment: 'EAI M4 L4 self-study: every word the learner sees. Built by planning/build-content.mjs from the board (planning/BOARD.md, 22 Dec 2026).',
  schemaVersion: prev.schemaVersion,
  lesson: {
    id: 'eai-m4l4-selfstudy', code: 'M4L4', program: 'Enterprise AI Implementation Specialist', module: 'Module 4',
    title: 'UX and UI Improvement for Internal Tools', lang: 'en', dir: 'ltr',
    contentVersion: 'Build 2, 24 Dec 2026: the whole lesson; kit 0.3.31',
    ownTypesSeen: 'Built before kit 0.3.30; accepted by the lessons manager 24 Dec 2026; Noy sees them in her whole-lesson review',
    slice: chapters.flatMap((c) => c.screens),
    completion: { rule: 'finish', passMark: 70, $comment: 'Pass mark 70, one attempt, no retake (SCO-02).' },
    lmsReport: { skip: [] },
  },
  ui: { ...ui, buttons: { ...ui.buttons, backToCheck: 'Back to my result' }, coach: { ...ui.coach, demoOn: 'O2', lines: { ...ui.coach.lines, own: 'Working on your own note? Ask me.' } } },
  links: { homework: 'https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l4-home/' },
  tooltips: {}, characters: {}, app, note, chapters, screens,
};
writeFileSync('content/m4l4.json', JSON.stringify(content, null, 2) + '\n');
console.log('content/m4l4.json:', screens.length, 'screens,', chapters.length, 'chapters');
