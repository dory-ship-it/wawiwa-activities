// NOT RUN ANY MORE (30 Dec 2026): content/m4l5.json is the source since the uniformity round; running this would undo it.
// EAI M4 L5: writes content/m4l5.json, every word the learner sees. Run: node planning/build-content.mjs, then npm run stamp.
// The kit's strings (ui) start from the sibling lesson M4 L4; this lesson's own words are below.
// `lead` lines say one thing to do now (Noy, 27 Dec 2026): start with the exact action, name the exact thing.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const at = (p) => new URL(p, import.meta.url);
const ui = JSON.parse(readFileSync(at('../../eai-m4l4-selfstudy/content/m4l4.json'), 'utf8')).ui;
ui.header = 'Module 4 · Lesson 5 · Behind the Dashboard';
ui.coach.demoOn = 'O2'; ui.moduleMap.label = 'The seven lessons of Module 4';

const photo = (src) => ({ src: `assets/img/${src}`, position: '80% 50%', temp: false, alt: '', source: 'New, prompts and seeds in planning/HANDOFF.md', place: 'left-middle' });
const COVER = { src: 'assets/img/o1-course-cover.jpg', position: '70% 40%', temp: false, alt: '', source: 'Implementor course cover, copied from EAI M4 L4 (its O1)' };
const PH = { ch0: COVER, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`ch${n}`, photo(`ch${n}.jpg`)])) };
const dots = { ground: { kind: 'dots' }, photo: false };
const dark = (c) => ({ ground: { kind: 'darkblur' }, photo: PH[c] });
const ICON = { Practice: 'hand', Try: 'hand', Write: 'write', Mark: 'flag', Guess: 'guess', Choose: 'pointer', Match: 'lanes', Explore: 'explore', Build: 'wrench', Sketch: 'sketch', Reflect: 'lightbulb', Homework: 'file-check', Read: 'learn', Watch: 'watch', Start: 'start', Map: 'map', Finish: 'finish', Label: 'label', Spot: 'search' };
const scr = (id, chapter, template, verb, tip, o) => ({ id, chapter, template, step: { verb, icon: ICON[verb] }, coach: { kind: ['Write', 'Sketch', 'Reflect'].includes(verb) ? 'own' : ['Read', 'Watch', 'Map'].includes(verb) ? 'idea' : 'practice', tip }, hint: tip, tracking: [], ghost: { type: 'open', auto: true }, ...o });
const graded = (id, type, correctResponse, bloom, scored = true) => ({ id, type, correctResponse, scored, bloom, result: 'graded' });
const own = (id, n, bloom = 'Apply') => Array.from({ length: n }, (_, i) => ({ id: `M4L5_${id}_${i + 1}`, type: 'fill-in', correctResponse: null, scored: false, bloom, result: 'neutral' }));
const L = (i) => String.fromCharCode(97 + i);
const opener = (n, title, lead, src) => { const s = scr(`W${n}`, `ch${n}`, 'opener', 'Read', lead, { presentation: true, instruction: title, number: String(n + 1), lead, points: [], photo: PH[`ch${n}`], ground: { kind: 'full' }, sources: src }); delete s.ghost; return s; };
const film = (id, chapter, name, title, tip, src, topic, captionPlaces = []) => {
  const f = (x) => `assets/video/m4l5-${name}${x}`, here = existsSync(at(`../${f('.mp4')}`)); const secs = here ? JSON.parse(readFileSync(at('films.json'), 'utf8'))[name] : 0;
  return here ? scr(id, chapter, 'video', 'Watch', tip, { photo: false, instruction: `Watch: ${topic}`, title, showTitle: false, ghost: null, media: { src: f('.mp4'), poster: f('-poster.jpg'), captions: [{ lang: 'en', label: 'English', src: f('.en.vtt') }], duration: secs, length: `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`, temp: false, captionPlaces }, stops: [], sources: src }) : null;
};
// photos inside work screens: the course's own, from M1 L4 and M2 L3 (planning/HANDOFF.md lists each source)
const pic = (n) => `assets/img/pic-${n}.jpg`;
const DUMMY = 'written for the lesson, approved in the plan';

const screens = [
  { ...scr('O1', 'ch0', 'title', 'Start', 'Today you look under the app you built.', { presentation: true, instruction: 'Behind the Dashboard: Data, Layers and System Management', kicker: 'Module 4 · Lesson 5', sub: 'What your app knows, what it does, and how to ask it', quote: 'The interface is not the system. It is the window into it.', start: 'startLesson', photo: COVER, sources: ['M4 L5 deck slide 1'] }), coach: { kind: 'hello', tip: 'Today you look under the app you built.' }, ghost: undefined },
  scr('O2', 'ch0', 'moduleMap', 'Map', 'Open a lesson to see what it adds.', { ...dots, presentation: true, eyebrow: 'Where you are', instruction: 'Today you look under your app', line: 'Click a lesson to see what it adds.', cue: false, ghost: { type: 'tabs', target: 'l6', delay: 1200 }, layout: 'wide', styles: ['calm'],
    stations: [
      { id: 'l1', n: '01', kicker: 'The ground', status: 'done', text: 'Done: what Vibe Coding is, and the four stages from need to tested version.' },
      { id: 'l2', n: '02', kicker: 'The first app', status: 'done', text: 'Done: the request tracker, built from a finished brief, tested and published.' },
      { id: 'l3', n: '03', kicker: 'Specification', status: 'done', format: 'Self-study', text: 'Done: one page that says what to build, and how you will check it.' },
      { id: 'l4', n: '04', kicker: 'UX and UI', status: 'done', format: 'Self-study', text: 'Done: what slows your colleagues down, and what to fix first.' },
      { id: 'l5', n: '05', kicker: 'Behind the dashboard', status: 'today', open: true, format: 'Self-study', text: 'Today: what your app knows, its rules, and how to find what went wrong.' },
      { id: 'l6', n: '06', kicker: 'Connections', status: 'next', text: 'Next: your system starts to talk to other systems.' },
      { id: 'l7', n: '07', kicker: 'Permissions', status: 'next', text: 'Later: who may come in, and what each person may do.' },
    ], sources: ['M4 L5 deck slide 2', 'M4 L6 and L7 decks: titles'] }),
  scr('O3', 'ch0', 'fourHonest', 'Reflect', '"Not yet" is a useful answer. It tells you what to look for.', { ...dark('ch0'), instruction: 'What do you know about the app you built?', lead: 'Click one answer for each question. Nobody scores this.', yes: 'I know', no: 'Not yet', sheet: 'My system sheet', open: 'To find out', after: 'You will close these lines during the lesson: {n} are open.', afterAll: 'Good. Today you check that your answers are true.', done: 'Your sheet is ready. You fill it as you go.',
    items: [
      { key: 'M4L5_Q1', trackingId: 'M4L5_O3_1', ask: 'Where is the text I typed stored?', line: 'Where my text is stored', known: 'I know where my text is stored' },
      { key: 'M4L5_Q2', trackingId: 'M4L5_O3_2', ask: 'How would I know that an action failed?', line: 'How to see that something failed', known: 'I know how to see a failure' },
      { key: 'M4L5_Q3', trackingId: 'M4L5_O3_3', ask: 'What happens if I delete something by mistake?', line: 'What happens after a delete', known: 'I know what a delete does' },
      { key: 'M4L5_Q4', trackingId: 'M4L5_O3_4', ask: 'Which rule does it follow that you never asked for?', line: 'A rule that nobody wrote', known: 'I know its unwritten rule' },
    ], tracking: [1, 2, 3, 4].map((n) => ({ id: `M4L5_O3_${n}`, type: 'choice', correctResponse: null, scored: false, bloom: 'Evaluate', result: 'neutral' })), need: 'Answer all four', words: { max: 70, why: 'four short questions about the learner’s own app' }, sources: ['M4 L5 deck slides 3, 14, 18 (notes: the questions worth asking)'] }),

  opener(1, 'One click', 'The user sees one click. Six things happen behind it.', ['M4 L5 deck slides 4, 5']),
  scr('A1', 'ch1', 'beSystem', 'Practice', 'Ask at every step: what would go wrong for the user if you skipped it?', {
    ...dots, instruction: 'What happens after someone clicks Save?', lead: 'Click Save. Then do the work the user never sees.', after: 'One click for the user, six steps for the system.',
    userTitle: 'What the user sees', jobTitle: 'What you do, as the system', onLead: 'Read what happened. Then click Next step.',
    form: { title: 'New order', customer: 'Customer', amount: 'Amount', due: 'Due date', save: 'Save', saving: 'Saving…', v: { customer: 'Harbour Cafe', amount: '90', bad: '30 Feb 2027', good: '28 Feb 2027' } },
    steps: ['The user acts', 'The system checks', 'A rule runs', 'A record is created', 'An answer comes back', 'The screen updates'],
    art: pic('click'), idle: 'You are the system. Your work starts when someone clicks Save.',
    jobs: {
      2: { ask: 'Step 2: one field has a mistake. Click it.', kind: 'fields', options: [{ id: 'customer', say: 'This customer exists. Look at another field.' }, { id: 'amount', say: '90 is a number, so it is fine. Look at another field.' }, { id: 'due', ok: true, say: 'February has no 30th day. You sent it back, and the user corrected the date.' }] },
      3: { ask: 'Step 3: nobody typed a status. Click the one a new order should get.', kind: 'choice', options: [{ id: 'shipped', label: 'Shipped', say: 'Nothing has left yet. Choose again.' }, { id: 'new', label: 'New', ok: true, say: 'A rule filled it in. The user never saw this field.' }, { id: 'paid', label: 'Paid', say: 'Nobody has paid yet. Choose again.' }] },
      4: { ask: 'Step 4: drag the blue order into the table where it belongs.', kind: 'drag', card: 'Harbour Cafe · 90 · 28 Feb · New', tables: [{ id: 'customers', name: 'Customers', cols: ['Name', 'City'], rows: [['Oak Bakery', 'Leeds'], ['Luna Studio', 'London']], say: 'This table holds customers. An order goes into the other one.' }, { id: 'orders', name: 'Orders', cols: ['No.', 'Customer', 'Amount', 'Due', 'Status'], rows: [['1041', 'Oak Bakery', '120', '19 Feb', 'New'], ['1042', 'Luna Studio', '45', '22 Feb', 'New']], row: ['1043', 'Harbour Cafe', '90', '28 Feb', 'New'], ok: true, say: 'The order is now a row, and the system gave it a number: 1043.' }] },
      5: { ask: 'Step 5: the user is still waiting. Click the best answer to send.', kind: 'choice', options: [{ id: 'nothing', label: 'Send nothing. The row is there.', say: 'Then the user clicks Save again, and you get a second order.' }, { id: 'done', label: 'Done.', say: 'What is done? Tell the user what happened.' }, { id: 'saved', label: 'Order 1043 was saved.', ok: true, say: 'It says what happened, and gives a number to look for.' }] },
      6: { ask: 'Step 6: the user still sees the old screen. Click Update the screen.', kind: 'press', go: 'Update the screen' },
    },
    next: 'Next step', list: { title: 'Orders', cols: ['No.', 'Customer', 'Status'], rows: [['1043', 'Harbour Cafe', 'New'], ['1042', 'Luna Studio', 'New'], ['1041', 'Oak Bakery', 'New']], msg: 'Order 1043 was saved.' },
    end: ['The user saw one click.', 'Six things happened.'], endText: 'Any one of the six can fail while the other five work.',
    need: 'Do all six steps', words: { max: 90, why: 'one step at a time is on the screen' }, sources: ['M4 L5 deck slides 4, 5', `The order and the wrong date: ${DUMMY}`],
  }),
  scr('A2', 'ch1', 'suspects', 'Mark', 'The message did arrive. So which steps worked for certain?', {
    ...dark('ch1'), instruction: 'It said "saved", but the order is missing. What could have failed?', lead: 'Click the two steps that could have failed.', yours: 'Your mark', checkLead: 'Two steps are marked. Click Check.', done: 'First ask which step failed. Ask why later.',
    art: pic('phone'), said: '"I saved an order. The app told me it worked. But my order is not in the list."', list: 'Orders', msg: 'Your order was saved.', empty: 'No orders yet',
    options: [{ id: 's1', name: 'The user acts', no: 'Your mark. The message arrived, so there was a click.' }, { id: 's2', name: 'The system checks' }, { id: 's3', name: 'A rule runs' }, { id: 's4', name: 'A record is created', correct: true, why: 'Maybe no row was ever created.' }, { id: 's5', name: 'An answer comes back', no: 'Your mark. The message arrived, so this step ran.' }, { id: 's6', name: 'The screen updates', correct: true, why: 'Maybe the row is there and the list is old.' }],
    feedback: { why: 'Mark two steps first', retry: '{n} of 2 is right. Which steps did the message not prove?', correct: 'Either step can cause this. The app’s log tells you which one. You open a log in chapter 6.', shown: 'It is step 4 or 6: no row was created, or the list is old. The log tells you.' },
    tracking: [{ ...graded('M4L5_A2_1', 'choice', 'd,f', 'Analyze', false), multiple: true }], taughtBy: 'A1', need: 'Find the two steps', words: { max: 70, why: 'the six steps are the ones the learner just did' }, sources: ['M4 L5 deck slide 5, notes: step 4 or step 6'],
  }),
  scr('A3', 'ch1', 'twoWeeks', 'Guess', 'Who meets each problem, and when?', {
    ...dots, instruction: 'Two things break on Monday. When will someone notice?', lead: 'Click a day.', weeks: ['Week 1', 'Week 2'], days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    faults: [{ name: 'The Save button is cut off on small screens', lead: 'Problem 1: click the day you think someone will notice it.', at: 0, mark: 'Noticed', real: 'Monday, 9:05. The first user could not save.' }, { name: 'Confirmation emails are not sent', lead: 'Problem 2: click the day you think someone will notice it.', at: 8, mark: 'Noticed', real: 'Ten days later. A customer called to ask.' }],
    ready: 'Both guesses are on the calendar.', runLead: 'Click Run the two weeks to see what really happens.', run: 'Run the two weeks', keyLine: 'Broken on the screen: seen at once. Broken behind it: found late.', done: 'So you look behind the screen before a customer calls.',
    need: 'Guess twice, then run the weeks', words: { max: 60, why: 'the two problems and the calendar' }, sources: ['M4 L5 deck slide 6', `The two problems and their days: ${DUMMY}`],
  }),
  film('F1V', 'ch1', 'invoice', 'Where an invoice goes', 'Follow the invoice down, floor by floor.', ['M4 L5 deck slides 7, 15, 22'], 'where an invoice goes', [{ from: 64.5, to: 73.9, place: 'top' }]), // up while the film names the floor at the bottom
  scr('A5', 'ch1', 'layerPick', 'Choose', 'Ask which layer does this job, not why it broke.', {
    ...dots, variant: 'pair', instruction: 'Something broke. Which layer do you open?', chose: 'You chose {m}.', lead: 'Click the layer where the repair is. One try, and it counts.', onLead: 'Read why. Then click Next report.', count: 'Report {n} of {total}', next: 'Next report', done: 'A problem belongs to a layer, and so does the repair.',
    options: [{ id: 'ui', label: 'Interface', sub: 'The screens people see' }, { id: 'logic', label: 'Business logic', sub: 'The rules that decide' }, { id: 'data', label: 'Data', sub: 'The records and their fields' }, { id: 'files', label: 'Files', sub: 'Documents and uploads' }, { id: 'host', label: 'Hosting', sub: 'Where it all runs' }, { id: 'users', label: 'Users and permissions', sub: 'Who may do what, on every layer', all: true }],
    reports: [
      { trackingId: 'M4L5_A5_1', text: 'Orders past their due date are not marked late.', correct: 'logic', why: 'A rule decides what counts as late. The repair is in the business logic.' },
      { trackingId: 'M4L5_A5_2', text: 'The order is there. The photo attached to it does not open.', correct: 'files', why: 'The order is fine. The photo it points to is gone from the files.' },
      { trackingId: 'M4L5_A5_3', text: 'A customer can open another customer’s orders.', correct: 'users', why: 'The orders are right. The wrong person can see them, so it is about permissions.' },
    ],
    tracking: [graded('M4L5_A5_1', 'choice', 'b', 'Apply'), graded('M4L5_A5_2', 'choice', 'd', 'Apply'), graded('M4L5_A5_3', 'choice', 'f', 'Apply')], taughtBy: 'F1V', need: 'Answer all three reports', words: { max: 80, why: 'the six layers are the answers' }, sources: ['M4 L5 deck slides 7, 15, 22', `The three reports: ${DUMMY}`],
  }),

  opener(2, 'What it knows', 'A system is not its screens. It is what it knows, and the rules about it.', ['M4 L5 deck slide 9']),
  scr('B1', 'ch2', 'cardsToTable', 'Build', 'One card is one request. Look at what each card has in common.', {
    ...dots, instruction: 'How does an app store three requests?', lead: 'Drag the first card into the box.', art: pic('cards'), drop: 'Drop a card here', leads: ['Drag the first card into the box on the right.', 'Drag the second card in.', 'Drag the last card in.'], landed: ['The card became one row.', 'Each detail went to its own column.', 'Three cards became one table. These are its three words.'],
    entity: 'Requests', cols: ['Subject', 'Category', 'Due date'], cards: [['New laptop', 'Equipment', '12 Jan 2027'], ['Badge', 'Access', '14 Jan 2027'], ['Printer toner', 'Supplies', '1 Mar 2027']],
    wordLead: 'Click {w} to see it in the table.', 
    terms: [{ id: 'entity', name: 'Entity', text: 'The kind of thing', say: 'Entity: the whole table. This app keeps requests.' }, { id: 'record', name: 'Record', text: 'One of them', say: 'Record: one row. One request that somebody sent.' }, { id: 'field', name: 'Field', text: 'One detail', say: 'Field: one column. The same detail for every request.' }],
    done: 'With these three words you can read any table.', need: 'Fill the table, then click the three words', words: { max: 50, why: 'the three cards are the material' }, sources: ['M4 L5 deck slide 10 and its notes (the request tracker of lessons 2 and 3)'],
  }),
  scr('B2', 'ch2', 'typeColumns', 'Match', 'Ask what you want to do with the column later: add, sort, or open?', {
    ...dark('ch2'), variant: 'cases', instruction: 'What kind of information is in each column?', lead: 'Click the type that fits the column {c}. Use each type once.', checkLead: 'Every column has a type. Click Check. You have two tries.', lastTry: 'Click Check. This is your last try.', asText: 'type?', done: 'Today is 20 Feb. The table can now add, sort, warn and open files.',
    cards: [{ id: 1, name: 'Customer', column: 'link' }, { id: 2, name: 'Amount', column: 'number' }, { id: 3, name: 'Due date', column: 'date' }, { id: 4, name: 'Paid', column: 'yesno' }, { id: 5, name: 'Invoice', column: 'file' }, { id: 6, name: 'Note', column: 'text' }],
    types: [{ id: 'text', label: 'Text' }, { id: 'date', label: 'Date and time' }, { id: 'link', label: 'Link to a customer' }, { id: 'number', label: 'Number' }, { id: 'file', label: 'File' }, { id: 'yesno', label: 'Yes or no' }],
    rows: [['Harbour Cafe', '90', '28 Feb 2027', 'yes', 'invoice-1043.pdf', 'Leave at the door'], ['Oak Bakery', '120', '19 Feb 2027', 'no', 'invoice-1041.pdf', 'Ring twice'], ['Luna Studio', '45', '22 Feb 2027', 'yes', 'invoice-1042.pdf', 'Call first']],
    liveRows: [['Oak Bakery', '120', '19 Feb 2027|late', 'no', 'invoice-1041.pdf', 'Ring twice'], ['Luna Studio', '45', '22 Feb 2027', 'yes', 'invoice-1042.pdf', 'Call first'], ['Harbour Cafe', '90', '28 Feb 2027', 'yes', 'invoice-1043.pdf', 'Leave at the door']],
    sums: ['Opens the customer', 'Total: 255', 'Sorted by date', '1 not paid', 'Opens the file', ''],
    feedback: { why: 'Give every column a type first', retry: '{n} of 6 are right. The others are empty again.', correct: 'The type decides what you can do later. A date stored as text cannot be sorted or marked late.', shown: 'A dashed line marks the ones you had wrong. A date stored as text cannot be sorted or marked late.' },
    tracking: [graded('M4L5_B2_1', 'matching', '1.link,2.number,3.date,4.yesno,5.file,6.text', 'Apply')], taughtBy: 'B1', need: 'Give each column a type', words: { max: 90, why: 'the table is the material' }, sources: ['M4 L5 deck slide 11 and its foot line', `The three orders: ${DUMMY}`],
  }),
  scr('B3', 'ch2', 'tieThreads', 'Match', 'Read the small line on each card: it names who it belongs to.', {
    ...dots, instruction: 'How do two tables belong together?', no: 'Look again: {a} does not name {b}.', next: 'Next pair', onLead: 'Look at the shape of the lines. Then click Next pair.', done: 'These links turn separate tables into one system.',
    pairs: [
      { tables: ['People', 'Access cards'], left: ['Anna', 'Ben'], right: [{ name: 'Card 07', note: 'Belongs to Ben', to: [1] }, { name: 'Card 12', note: 'Belongs to Anna', to: [0] }], lead: 'Connect the two tables: draw a line from each card to its person.', say: 'One to one: each person has one card.', shape: 'One to one', icon: [[32, 32]] },
      { tables: ['Customers', 'Orders'], left: ['Harbour Cafe', 'Oak Bakery'], right: [{ name: 'Order 1043', note: 'For Harbour Cafe', to: [0] }, { name: 'Order 1047', note: 'For Harbour Cafe', to: [0] }, { name: 'Order 1041', note: 'For Oak Bakery', to: [1] }], lead: 'Connect the two tables: draw a line from each order to its customer.', say: 'One to many: one customer, many orders.', shape: 'One to many', icon: [[32, 10], [32, 32], [32, 54]] },
      { tables: ['Students', 'Courses'], left: ['Anna', 'Ben'], right: [{ name: 'Excel course', note: 'Anna and Ben', to: [0, 1] }, { name: 'First aid course', note: 'Anna and Ben', to: [0, 1] }], lead: 'Connect the two tables: draw a line from each course to both students.', say: 'Many to many: each student has many courses, each course has many students.', shape: 'Many to many', icon: [[14, 14], [14, 50], [50, 14], [50, 50]] },
    ],
    need: 'Connect all three pairs', sources: ['M4 L5 deck slide 12', `The names on the cards: ${DUMMY}`],
  }),
  scr('B4', 'ch2', 'renameTwo', 'Try', 'Two screens can look the same and hold different things.', {
    ...dark('ch2'), instruction: 'A customer changes its name. Do its orders follow?', lead: 'Two apps show the same three orders. Click Change the name.',
    label: 'Customer:', old: 'Harbour Cafe', name: 'Harbour Kitchen', save: 'Change the name to Harbour Kitchen',
    systems: [{ id: 'link', name: 'App 1', after: 'Each order is linked to the customer.' }, { id: 'copy', name: 'App 2', after: 'Each order only holds a copy of the name.' }],
    cols: ['Order', 'Customer', 'Amount'], rows: [['1043', '90'], ['1047', '60'], ['1052', '150']],
    savedLead: 'Compare the two lists. Then click Search for Harbour Kitchen.', saved: 'App 1 shows the new name. App 2 still shows the old one.', find: 'Search for Harbour Kitchen', found: { link: '3 orders found', copy: '0 orders found' }, none: 'No orders for Harbour Kitchen',
    foundLead: 'The same search gives two different answers.', keyLine: 'Two things are connected only if the app itself knows the link.',
    need: 'Change the name, then search', sources: ['M4 L5 deck slide 12, foot line and notes'],
  }),
  scr('B5', 'ch2', 'crudLife', 'Practice', 'Watch the table below after every click.', {
    ...dots, instruction: 'What can an app do with one record?', app: 'Request tracker', under: 'The table behind it', cols: ['Subject', 'Category', 'Status'], rows: [['New laptop', 'Equipment', 'Open'], ['Printer toner', 'Supplies', 'Open']], mine: ['Badge for a new colleague', 'Access', 'Open'], done: 'Done',
    ops: [
      { name: 'Create', word: 'Add it', scene: 'A new colleague needs a badge.', btn: 'Add the request', lead: 'Click Add the request. Then look at the table below.', say: 'Create: a new row appeared.' },
      { name: 'Read', word: 'Find it', scene: 'You want to see the badge request.', btn: 'Find the badge', lead: 'Now click Find the badge.', say: 'Read: the app found the row and changed nothing.' },
      { name: 'Update', word: 'Change it', scene: 'The badge is ready.', btn: 'Mark it as done', lead: 'Now click Mark it as done.', say: 'Update: the same row, a new value.' },
      { name: 'Delete', word: 'Remove it', scene: 'The request is not needed any more.', btn: 'Delete the request', lead: 'Now click Delete the request.', say: 'Delete: the row is gone. In your app, who may do this?' },
    ], gone: 'The badge request no longer exists.', last: 'Almost every business app does these same four things.', need: 'Do all four actions', words: { max: 60, why: 'one action at a time, and its table' }, sources: ['M4 L5 deck slide 13'],
  }),
  scr('B6', 'ch2', 'drawSystem', 'Sketch', 'Open your app beside this page. If you cannot see something, that is a finding.', {
    ...dark('ch2'), instruction: 'What does the app you built keep?', lead: 'Click an answer, or type your own. No app? Use the example.', addLead: 'Click Add to my drawing.', count: '{n} of {total}', add: 'Add to my drawing', example: 'Use the example', or: 'Or type your own:', orField: 'Or add another detail:', placeholder: 'Type here', fieldPh: 'Name of the detail', typePh: 'Its type', addField: 'Add', types: ['Text', 'Number', 'Date', 'Yes or no', 'File', 'Link'], single: { key: 'M4L5_S3', value: 'Only one thing', sets: 'M4L5_S4', to: 'One thing, no connection', clears: 'M4L5_S5' }, sheet: 'My system', added: 'The tool added:', ph: ['The main thing', 'Its details', 'connected to', 'The second thing'], all: 'This is the structure\nof the system you built.', done: 'You can now see what your app keeps, and how it is connected.',
    items: [
      { key: 'M4L5_S1', trackingId: 'M4L5_B6_1', ask: 'What is the main thing your app keeps?', quick: ['Requests', 'Orders', 'Customers', 'Products'], example: 'Orders' },
      { key: 'M4L5_S2', trackingId: 'M4L5_B6_2', ask: 'Which details does it keep about each one?', lead: 'Click at least three details that your app has.', fields: ['Name: Text', 'Amount: Number', 'Due date: Date', 'Status: Text', 'Approved: Yes or no', 'Document: File'], example: 'Name: Text; Amount: Number; Due date: Date; Status: Text' },
      { key: 'M4L5_S3', trackingId: 'M4L5_B6_3', ask: 'Which second thing is connected to it?', quick: ['Customers', 'People', 'Comments', 'Only one thing'], example: 'Customers' },
      { key: 'M4L5_S4', trackingId: 'M4L5_B6_4', unless: true, ask: 'What is the shape of the connection?', how: 'Read your drawing from the top. Many orders, one customer: many to one.', quick: ['One to many', 'Many to one', 'Many to many', 'One to one', 'Not connected'], example: 'Many to one' },
      { key: 'M4L5_S5', trackingId: 'M4L5_B6_5', unless: true, ask: 'Does the app know they are connected?', how: 'Change a name in one place. Does it change in the other?', quick: ['Yes, it is a link', 'No, it is only text', 'I could not tell'], example: 'No, it is only text' },
      { key: 'M4L5_S6', trackingId: 'M4L5_B6_6', ask: 'What did the tool add that you never asked for?', quick: ['Nothing that I can see', 'An extra column', 'An extra screen'], example: 'A colour tag on every order' },
    ], tracking: own('B6', 6), need: 'Finish your drawing', words: { max: 60, why: 'one question at a time; the drawing is the learner’s own' }, sources: ['M4 L5 deck slides 12, 28 (stage A)', 'Home practice page, parts 01 and 02'],
  }),

  opener(3, 'Rules and truth', 'It works. But is the information inside it right?', ['M4 L5 deck slides 14, 16']),
  scr('C1', 'ch3', 'wakeRule', 'Explore', 'Watch the second line. When does it change by itself?', {
    ...dark('ch3'), instruction: 'Which rules run without anyone asking?', lead: 'Click {b} until something else changes by itself.', onLead: 'You found the rule. Read it, then click Next app.', count: 'App {n} of {total}', next: 'Next app', sleeping: 'A rule is hiding in this app', if: 'If', then: 'then', keyLine: 'If you do not write a rule, something decides it for you.', done: 'Which rule does your own app follow that you never asked for?',
    apps: [
      { title: 'A shop', label: 'Your order', values: ['20', '30', '40', '50', '60'], plus: 'Add 10', out: ['Delivery', '6', 'Free'], rule: ['the order passes 50', 'delivery is free'], who: 'Who chose 50? Nobody wrote it down.', say: 'You only added items. A rule changed the delivery.' },
      { title: 'A course', label: 'People signed up', values: ['17 of 20', '18 of 20', '19 of 20', '20 of 20', '21'], plus: 'Add a person', out: ['Newest person', 'A seat', 'The waiting list'], rule: ['the course is full', 'the person goes to a waiting list'], who: 'Is a waiting list what you want?', say: 'You only added a person. A rule sent them to a list.' },
      { title: 'An approval', label: 'Status', values: ['New', 'In review', 'Approved'], plus: 'Move to the next status', out: ['Approval date', 'Empty', '14 Jan 2027'], rule: ['the status becomes Approved', 'today’s date is recorded'], who: 'Did you know your app keeps this date?', say: 'You only changed the status. A rule wrote the date.' },
      { title: 'A request, due on 14 January', label: 'Today', values: ['12 January', '13 January', '14 January', '15 January'], plus: 'Go to the next day', out: ['Mark', 'On time', 'Late'], rule: ['the due date has passed', 'the request is marked late'], who: 'Are weekends counted? Someone has to decide.', say: '' },
    ], need: 'Find the rule in all four apps', words: { max: 60, why: 'one app at a time' }, sources: ['M4 L5 deck slide 14: the four if-then pairs', `The numbers and dates: ${DUMMY}`],
  }),
  scr('C2', 'ch3', 'gateWalk', 'Try', 'Does every order have to come through your form?', {
    ...dark('ch3'), instruction: 'Can an order get past your rule?', lead: '',
    zones: [{ name: 'The order form', sub: 'On the customer’s screen' }, { name: 'The server', sub: 'Accepts every order', sub2: 'Checks every order' }, { name: 'The saved orders', sub: 'In the data' }],
    art: pic('server'), plate: 'Max 10% off', side: 'Another way in: an imported file', order: 'Order {n}', disc: '40% off', rows: [['Order 1048', '5%'], ['Order 1049', '10%']], refused: 'Refused', drop: 'Bring the order here', slot: 'Put the rule here',
    says: ['', 'The form stopped it. 40% is more than 10%.', 'It got in. It never met the form, so it never met the rule.', 'The server now checks every order that arrives.', 'Refused. Now every way in passes the rule.'],
    leads: ['The rule is 10% off at most. Drag the order to the saved orders.', 'Now drag the order along the dotted line. It comes from a file, not from the form.', 'Drag a copy of the rule to the server.', 'A new order tries the dotted line. Drag it.', 'A rule that matters runs on the server, not only in the form.'],
    need: 'Get past the rule, then stop it', words: { max: 60, why: 'the three places and the order' }, sources: ['M4 L5 deck slides 14 (notes), 20', `The 10 percent rule: ${DUMMY}`],
  }),
  scr('C3', 'ch3', 'quietFaults', 'Practice', 'Read the lower table after every action, not the message.', {
    ...dots, instruction: 'The app says "saved". Is the information right?', lead: 'Click {b}. Then look at the table below.', onLead: 'Look at the blue cells. Then click Next task.',
    app: 'The app you see', under: 'The data behind it', next: 'Next task', count: 'Mistakes: {n} of {total}', nobody: 'nobody', empty: 'empty',
    cols: ['No.', 'Customer', 'City', 'Amount', 'Status', 'Created'],
    rows: [['1041', 'Oak Bakery', 'Leeds', '120', 'New', '09:02'], ['1042', 'Luna Studio', 'London', '45', 'New', '09:10']],
    tasks: [
      { id: 'double', task: 'Harbour Cafe orders goods for 90.', screen: [['Customer', 'Harbour Cafe'], ['Amount', '90']], btn: 'Place order', slow: 'Nothing happens. Click Place order again.', msg: 'Order saved. Thank you!', name: 'A double click', text: 'A double click: the same order was saved twice.' },
      { id: 'orphan', task: 'Oak Bakery has closed.', screen: [['Customer', 'Oak Bakery']], btn: 'Delete customer', msg: 'Customer deleted.', name: 'An orphan', text: 'An orphan: this order now belongs to nobody.' },
      { id: 'half', task: 'Luna Studio will send the amount later.', screen: [['Customer', 'Luna Studio'], ['Amount', '']], btn: 'Save order', msg: 'Order saved.', name: 'A half-finished record', text: 'A half-finished record: an order with no amount.' },
      { id: 'thrice', task: 'Two colleagues typed orders for Harbour Cafe.', screen: [['Customer', 'Harbor Cafe'], ['Customer', 'Harbour Caffe']], btn: 'Save both', msg: '2 orders saved.', name: 'One customer, three names', text: 'Three spellings, so the app sees three customers.' },
      { id: 'unsaved', task: 'Order 1042 has left the shop.', screen: [['Order', '1042'], ['Status', 'New']], done: [['Order', '1042'], ['Status', 'Shipped']], btn: 'Mark as shipped', msg: 'Status: Shipped.', name: 'A change that never saved', text: 'It says Shipped on the screen, and New in the data.' },
      { id: 'two', task: 'Luna Studio moved to Bristol.', screen: [['Customer', 'Luna Studio'], ['City', 'London']], done: [['Customer', 'Luna Studio'], ['City', 'Bristol']], btn: 'Update customer', msg: 'Customer updated.', name: 'Two versions', text: 'Two versions: Bristol on the customer page, London on the orders.' },
    ],
    report: { open: 'Open the daily report', go: 'Look at the blue cells. Then click Open the daily report.', title: 'The daily report', lead: 'The app works, and its information is wrong.', app: 'What the app reports', real: 'What really happened', a: ['7 orders', '445 in sales', '0 errors'], b: ['6 orders, one saved twice', '355, and one amount unknown', '6 mistakes'], ends: 'Nothing crashed. Would you send this report?' },
    need: 'Do all six tasks', words: { max: 90, why: 'one task at a time is on the screen' }, sources: ['M4 L5 deck slide 16: the six failures', `The shop, its tasks and its report: ${DUMMY}`],
  }),
  scr('C4', 'ch3', 'flagRows', 'Spot', 'Read across each row. Then compare it with the row above.', {
    ...dark('ch3'), instruction: 'Which orders can you not trust?', lead: 'Find three problems. Click one row for each. Marked: {n} of 3.', checkLead: 'Three rows are marked. Click Check. You have two tries.', lastTry: 'Click Check. This is your last try.', missed: 'They were in the data. The screen never warned you.', cols: ['Order', 'Customer', 'Amount', 'Due date', 'Created'], empty: 'empty', flagged: 'Marked', yours: 'Your mark', same: { r1202: 'r1203' }, done: 'You found them in the data. The screen never warned you.',
    options: [['1201', 'Pine Hotel', '310', '18 Jan 2027', '08:41:10'], ['1202', 'Bloom Florist', '75', '19 Jan 2027', '08:52:03'], ['1203', 'Bloom Florist', '75', '19 Jan 2027', '08:52:06', 'Saved twice'], ['1204', 'North Gym', '', '', '09:05:44', 'Half-finished'], ['1205', 'Pine Hotel', '95', '22 Jan 2027', '09:20:31'], ['1206', 'Deleted customer', '140', '25 Jan 2027', '09:31:02', 'An orphan']].map((r) => ({ id: `r${r[0]}`, label: r[0], row: r.slice(0, 5), fault: r[5], correct: !!r[5] })),
    feedback: { why: 'Mark three rows first', retry: '{n} of 3 are right. Two rows can share one problem: mark only one of them.', correct: 'One was saved twice (1202 and 1203), one is half-finished, and one belongs to nobody.', shown: 'One was saved twice (1202 and 1203), one is half-finished, and one belongs to nobody.' },
    tracking: [{ ...graded('M4L5_C4_1', 'choice', 'c,d,f', 'Analyze'), multiple: true }], taughtBy: 'C3', need: 'Find the three rows', words: { max: 90, why: 'the table is the material' }, sources: ['M4 L5 deck slide 16', `The six orders: ${DUMMY}`],
  }),

  opener(4, 'The dashboard', 'Do not memorise where to click. Ask which question each area answers.', ['M4 L5 deck slide 17']),
  scr('D1', 'ch4', 'twoDash', 'Choose', 'Think about what the area is for, not about its name.', {
    ...dots, variant: 'pair', instruction: 'Where in the dashboard is the answer?', lead: 'Read the question. Then click the menu item that answers it.', chose: 'You chose {m}.', onLead: 'Read what you found. Then click Next question.', count: 'Question {n} of {total}', next: 'Next question', closed: 'Click a menu item to open it.', done: 'Names change from tool to tool. The questions stay the same.',
    tools: [{ name: 'The dashboard of an app builder', menu: ['Data', 'Functions', 'Logs', 'Analytics', 'Files', 'Publish', 'Import and export', 'Backups'], icons: ['database', 'lightning', 'list', 'chart-line', 'folder', 'world-www', 'arrows', 'rotate-ccw'] }, { name: 'The dashboard of another tool', menu: ['Deploy', 'Database', 'Storage', 'Run output', 'Version history', 'Server code', 'Usage', 'Scripts'] }],
    asks: [
      { tool: 0, ask: 'Is the order I typed really stored?', right: 'Data', lines: ['1043   Harbour Cafe   90   New', '1042   Luna Studio    45   New'], why: 'Data shows every record the app keeps.' },
      { tool: 0, ask: 'Why did the customer get no email?', right: 'Logs', lines: ['09:33:10   Confirmation email   failed', '09:33:11   Cause: no email address'], why: 'Logs list what really happened, and what failed.' },
      { tool: 0, ask: 'What marks an order as late?', right: 'Functions', lines: ['Mark late orders', 'Runs every day at 08:00'], why: 'Functions hold the rules, and when they run.' },
      { tool: 0, ask: 'Where is the invoice document?', right: 'Files', lines: ['invoice-1043.pdf', 'invoice-1042.pdf'], why: 'Files hold whole documents. The order only points to them.' },
      { tool: 0, ask: 'How do I take all my orders out to a spreadsheet?', right: 'Import and export', lines: ['orders.csv   Export', 'orders.csv   Import'], why: 'Import and export moves many records at once.' },
      { tool: 0, ask: 'I deleted an order by mistake. Can I bring it back?', right: 'Backups', lines: ['Yesterday, 23:00   Restore', 'Sunday, 23:00      Restore'], why: 'Backups bring back an earlier copy of all the data.', next: 'Try another tool' },
      { tool: 1, trackingId: 'M4L5_D1_1', lead: 'Another tool, other names. From here each answer counts. One try.', ask: 'Why did the customer get no email?', right: 'Run output', lines: ['09:33:10   send_email   failed', '09:33:11   no address on the record'], why: 'The same question as before. Here the log is called Run output.' },
      { tool: 1, trackingId: 'M4L5_D1_2', lead: 'Click the item that answers the question. One try, and it counts.', ask: 'How many people used the app this week?', right: 'Usage', lines: ['People this week: 34', 'Orders this week: 61'], why: 'Usage is this tool’s name for analytics.' },
      { tool: 1, trackingId: 'M4L5_D1_3', lead: 'Click the item that answers the question. One try, and it counts.', ask: 'What is the web address of the app?', right: 'Deploy', lines: ['Live at: orders.example.com', 'Last published: today, 11:20'], why: 'Deploy is this tool’s name for publishing: where the app lives.' },
    ],
    need: 'Answer all nine questions', words: { max: 70, why: 'eight menu items are the answers, the email question comes twice; one question at a time' }, sources: ['M4 L5 deck slides 8, 17, 18, 21', 'The two menus: general names, no product (plan, 24 Dec 2026)'],
  }),
  scr('D2', 'ch4', 'fieldTrace', 'Explore', 'Follow the line from the form to the table.', {
    ...dark('ch4'), instruction: 'Is everything on this form really stored?', lead: 'Click {f}. See where it goes in the table.', form: 'New customer', under: 'The table where customers are stored', auto: '2 Jan 2027', cols: ['Name', 'Email', 'City', 'Created'],
    inputs: [{ name: 'Name', value: 'Harbour Cafe', to: 0, say: 'The name is stored in its column.' }, { name: 'Email', value: 'orders@example.com', to: 1, say: 'The email is stored too.' }, { name: 'Phone', value: '555 0100', to: -1, say: 'The phone number goes nowhere. The table has no column for it.' }, { name: 'City', value: 'London', to: 2, say: 'The city is stored in its column.' }],
    keyLine: 'If it is not in the table, the system does not have it.', done: 'Three fields are stored. The phone number is lost.', need: 'Click all four fields', words: { max: 60, why: 'one form and one table' }, sources: ['M4 L5 deck slide 19 and its foot line', `The form: ${DUMMY}`],
  }),
  scr('D3', 'ch4', 'weekPick', 'Choose', 'Look for a week where one line moves and the other does not.', {
    ...dark('ch4'), instruction: 'In which week did something strange start?', lead: 'Click the week you would ask about.', week: 'Week', weeksName: 'Week', alt: 'Two lines over eight weeks. Visits stay near 70 until week 5 and jump to 172 in week 6. Orders stay near 40 in all eight weeks.', right: 6,
    lines: [{ name: 'Visits', v: [66, 70, 64, 72, 68, 172, 188, 182] }, { name: 'Orders', v: [38, 42, 40, 44, 41, 43, 40, 44] }],
    howTitle: 'How to read it', how: ['One line is visits to the app.', 'The other is orders.', 'More visits usually mean more orders.'], whyTitle: 'Week 6', whys: ['Visits more than doubled.', 'Orders did not change.', 'Is something repeating by mistake, or is someone using the app in a new way?'],
    yes: 'The visits jumped, and no orders came with them.', chose: 'You chose week {m}.', no: 'It is week 6: the visits jumped, and no orders came with them.', done: 'A jump with no business reason needs a question.',
    options: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `w${n}`, label: `Week ${n}`, correct: n === 6 })), tracking: [graded('M4L5_D3_1', 'choice', 'f', 'Analyze', false)], need: 'Choose one week', words: { max: 60, why: 'how to read the chart, in three short lines' }, sources: ['M4 L5 deck slide 21', `The numbers: ${DUMMY}`],
  }),
  scr('D4', 'ch4', 'lookOwn', 'Write', 'If you cannot find an area, write that down. It is a finding.', {
    ...dark('ch4'), instruction: 'What does your own app’s dashboard tell you?', lead: 'Look in your app. Then click an answer. No app? Use the example.', addLead: 'Click Add to my sheet.',
    sheet: 'My system sheet', count: '{n} of {total}', add: 'Add to my sheet', example: 'Use the example', or: 'Or type what you found:', all: 'Five lines about a system you built.\n"I could not find it" is a finding too.', done: 'Your sheet has five new lines.', placeholder: 'Type here',
    items: [
      { id: 'd1', key: 'M4L5_D1', short: 'A record I added', ask: 'Is a record you added really stored?', how: 'Open the data area and look for it.', quick: ['Yes, it is there', 'No, it is missing', 'I could not find the data'], example: 'Yes. Order 1043 is there, with today’s date.', trackingId: 'M4L5_D4_1' },
      { id: 'd2', key: 'M4L5_D2', short: 'The last failed action', ask: 'What was the last thing that failed?', how: 'Open the log. Copy the newest line that failed.', quick: ['Nothing has failed', 'I could not find a log'], example: '10:02:17 order status update, failed', trackingId: 'M4L5_D4_2' },
      { id: 'd3', key: 'M4L5_D3', short: 'A rule nobody wrote', ask: 'Is there a rule you never asked for?', how: 'Open the functions. Read what each one does.', quick: ['An email goes out by itself', 'I found none', 'I could not find the functions'], example: 'Delivery becomes free above 50. I never wrote that.', trackingId: 'M4L5_D4_3' },
      { id: 'd4', key: 'M4L5_D4', short: 'Who can open a file', ask: 'Who can open your files?', how: 'Copy a file link. Open it in a private window.', quick: ['It opens for anyone', 'It asks me to sign in', 'I have no files'], example: 'It opens for anyone. I need to close it.', trackingId: 'M4L5_D4_4' },
      { id: 'd5', key: 'M4L5_D5', short: 'A key in a chat', ask: 'Did you ever paste a password or a key into the chat?', how: 'A key is a secret code. If you pasted one, replace it.', quick: ['Yes. I will replace it', 'No, never'], example: 'Yes, once. I replaced the key today.', trackingId: 'M4L5_D4_5' },
    ],
    tracking: own('D4', 5), need: 'Write all five lines', words: { max: 80, why: 'the sheet names the five things the learner goes to find' }, sources: ['M4 L5 deck slides 19 to 22 (what to check) and 28 (stage B)'],
  }),

  opener(5, 'Evidence', 'Bring evidence and you get a repair. Bring frustration and you get a guess.', ['M4 L5 deck slide 23']),
  film('F2V', 'ch5', 'sentence', 'From "it does not work" to one useful sentence', 'Watch what changes in the sentence each time.', ['M4 L5 deck slides 23, 24'], 'one sentence that gets a repair'),
  scr('E2', 'ch5', 'logCase', 'Mark', 'The log has the time of every step. Start with what did work.', {
    ...dots, instruction: 'Is the order form really broken?', lead: 'Question {n}: click the line in the log that answers it.', checkLead: 'Every question has a line. Click Check. You have two tries.', lastTry: 'Click Check. This is your last try.', moreLead: 'Read the result. Then click One more check.', leadData: 'Two orders came three seconds apart. Click Data and look at them.', verdictLead: 'Compare the two orders. Then click your answer.',
    said: '"The order form is broken! My customer got no confirmation email."', tabs: ['Logs', 'Data'], slot: 'Click a line in the log',
    log: [['09:14:02', 'New order created', 'succeeded'], ['09:14:05', 'New order created', 'succeeded'], ['09:21:47', 'User signed in', 'succeeded'], ['09:33:10', 'Confirmation email', 'failed'], ['09:33:11', 'Cause: the record has no email address', 'failed'], ['09:40:22', 'Order status updated', 'succeeded']],
    questions: [{ id: 'q1', ask: '1. Does the form still save orders?', right: [0, 1] }, { id: 'q2', ask: '2. What failed?', right: [3] }, { id: 'q3', ask: '3. Why did it fail?', right: [4] }],
    whyCheck: 'Answer all three first',
    feedback: { retry: '{n} of 3 are right. The others are empty again.', correct: 'The orders were saved. One of them has no email address, so its email failed.', shown: 'The orders were saved. One of them has no email address, so its email failed.' },
    toData: 'One more check',
    dataCols: ['Order', 'Customer', 'Amount', 'Email', 'Created'], data: [['1061', 'Pine Hotel', '90', 'orders@example.com', '09:14:02'], ['1062', 'North Gym', '35', '', '09:14:05']], empty: 'empty',
    ask: 'Is this one order, saved twice?', locked: 'Open Data first',
    verdicts: [{ id: 'yes', label: 'Yes, a double click', why: 'The customers and the amounts are different. These are two real orders.' }, { id: 'no', label: 'No, two real orders', correct: true, why: 'Another customer, another amount. The short time between them proves nothing.' }],
    yours: 'Your answer', right: 'Right answer', keyLine: 'A log does not guess. It records. Check before you decide.',
    tracking: [{ ...graded('M4L5_E2_1', 'choice', 'b,d,e', 'Analyze'), multiple: true }, graded('M4L5_E2_2', 'choice', 'b', 'Evaluate')],
    need: 'Finish the investigation', words: { max: 120, why: 'the six log lines are the evidence the learner works on' }, taughtBy: ['C3'], sources: ['M4 L5 deck slide 25: the log and its three conclusions', `The complaint and the two orders: ${DUMMY}`],
  }),
  scr('E3', 'ch5', 'sendMsg', 'Choose', 'Which message leaves the tool nothing to guess?', {
    ...dark('ch5'), instruction: 'Which message gets you a safe repair?', lead: 'Read the three messages. Then send one. One try, and it counts.', send: 'Send this one', yours: 'What you sent', better: 'What works better', otherT: 'What a vague message does', broke: 'worked before', done: 'One cause, one repair, and you approve it first.', parts: ['Order form', 'Email check', 'Emails', 'Customer page', 'Order list', 'Status'],
    options: [
      { id: 'a', label: 'The form does not work and my customer is angry. Please look at everything and fix it today.', touch: [0, 2, 3, 4, 5], broke: 4, result: 'It guessed. It changed five parts and broke one.', why: 'The tool had to guess. Give it the line from the log.' },
      { id: 'b', label: 'The confirmation email fails. The log says: no email address. Do not change code. Find the cause and suggest one repair.', touch: [1], broke: -1, correct: true, result: 'It suggested one repair. You said yes, and one part changed: the email check.', why: 'You gave the evidence, one task, and a limit.' },
      { id: 'c', label: 'The log says: no email address. Rebuild the form, the emails and the customer page.', touch: [0, 2, 3, 4], broke: 4, result: 'It rebuilt four parts and broke one that worked.', why: 'Good evidence, but you asked for far too much.' },
    ],
    tracking: [graded('M4L5_E3_1', 'choice', 'b', 'Evaluate')], taughtBy: 'E2', need: 'Send one message', words: { max: 90, why: 'the three messages are the material' }, sources: ['M4 L5 deck slide 26', `The three messages: ${DUMMY}`],
  }),
  scr('E4', 'ch5', 'alwaysList', 'Write', 'Think of the things your colleagues would miss on the first day.', {
    ...dots, instruction: 'What must still work after every change?', lead: 'Click an idea to add it, or type your own in the list.', noLead: 'Last one: click something your app must refuse.', title: 'Always works', refuseTitle: 'Never allowed', ideasTitle: 'Ideas for the list', art: pic('check'), noTitle: 'Your app must refuse', keyLine: 'After every change, go through this list. Change one thing at a time.', done: 'This is your list to run after every change.',
    ideas: ['Save a new record', 'Find it in the list', 'Change its status', 'Open an attached file', 'Sign in', 'Search', 'Delete a record'], noIdeas: ['An empty form', 'A date that does not exist', 'A negative amount'],
    fields: [1, 2, 3, 4, 5, 6].map((n) => ({ label: n < 6 ? `Must always work, ${n}` : 'Must be refused', store: `M4L5_W${n}`, trackingId: `M4L5_E4_${n}`, placeholder: '' })), tracking: own('E4', 6), need: 'Fill the list', words: { max: 60, why: 'ideas the learner picks from' }, sources: ['M4 L5 deck slide 27', 'M4 L7 deck slide 43: lesson 5 brings test scenarios'],
  }),

  opener(6, 'Your system, on one page', 'One page that says what your system is, and what it did.', ['M4 L5 deck slides 28, 29']),
  scr('F1', 'ch6', 'buildRequest', 'Write', 'Quote the log as it is. Do not explain it.', {
    ...dark('ch6'), instruction: 'What will you ask the tool to repair?', lead: '', example: 'Use the example', yours: 'Your message to the tool', copy: 'Copy the message', copied: 'Copied', storeAll: 'M4L5_REQ', keyLine: 'You can send it in the home practice. Copy it now if you like.', done: 'Your message is ready: a problem, evidence and a limit.', t: { log: 'The log shows:', ask: 'Do not change code. Find the cause and suggest one repair.', keep: 'This must keep working:' },
    fields: [
      { label: 'What goes wrong, and when?', store: 'M4L5_R1', trackingId: 'M4L5_F1_1', slot: 'What goes wrong', lead: 'Type what goes wrong, or click Use the example.', placeholder: 'It happens when…', example: 'A status goes back to New when I refresh' },
      { label: 'What does the log or the data show?', store: 'M4L5_R2', from: 'M4L5_D2', skip: ['Nothing has failed', 'I could not find a log'], trackingId: 'M4L5_F1_2', slot: 'Your evidence', lead: 'Now add a line from the log or the data. Nothing failed? Use the example.', placeholder: 'Copy the line', example: '10:02:17 order status update, failed' },
      { label: 'What must keep working?', store: 'M4L5_R3', from: 'M4L5_W1', trackingId: 'M4L5_F1_3', slot: 'What must keep working', lead: 'Last one: what must keep working?', placeholder: 'From your list', example: 'Save a new record' },
    ], tracking: own('F1', 3), need: 'Fill the three parts', words: { max: 80, why: 'the message is built from the learner’s own words' }, sources: ['M4 L5 deck slides 24, 26, 28 (stage C)'],
  }),
  scr('F2', 'ch6', 'systemSheet', 'Write', 'Go back to the mistakes of chapter 4. Which one could happen in your app?', {
    ...dark('ch6'), instruction: 'This is the system you built', lead: '', add: 'Add', four: 'Your four questions from the start', done: 'Your system is not a black box any more.', answers: ['Stored: in the data area, one row each', 'Failed: the log says so, with the time', 'Deleted: look in the backups', 'Unwritten rules: they are in the functions'],
    cols: [
      { name: 'What it is', draw: { main: 'M4L5_S1', details: 'M4L5_S2', second: 'M4L5_S3', shape: 'M4L5_S4', single: 'Only one thing', none: 'Not written yet', link: 'connected to' }, lines: [{ name: 'Added by the tool', keys: ['M4L5_S6'], none: 'Not written yet' }, { name: 'A rule nobody wrote', keys: ['M4L5_D3'], none: 'Not written yet' }] },
      { name: 'What it did', lines: [{ name: 'The last failure', keys: ['M4L5_D2'], none: 'Not written yet' }, { name: 'What I ask to repair', keys: ['M4L5_R1'], none: 'Not written yet' }, { name: 'Most likely mistake here', keys: ['M4L5_X1'] }, { name: 'What I would count', keys: ['M4L5_X2'] }] },
    ],
    asks: [
      { store: 'M4L5_X1', trackingId: 'M4L5_F2_1', ask: 'Which mistake is most likely in your app?', lead: 'Two lines are open. Click the most likely mistake.', quick: ['A double click', 'An orphan', 'A half-finished record', 'One customer, three names', 'A change that never saved', 'Two versions'], placeholder: 'Or type your own' },
      { store: 'M4L5_X2', trackingId: 'M4L5_F2_2', ask: 'What would you count to see that people really use it?', lead: 'Last line: click the one thing you would count.', quick: ['A record was saved', 'A request was closed', 'A file was uploaded'], placeholder: 'Or type your own' },
    ], tracking: own('F2', 2), need: 'Finish the two open lines', words: { max: 110, why: 'the sheet is the learner’s own page' }, sources: ['M4 L5 deck slides 21, 28, 29'],
  }),
  scr('F3', 'ch6', 'coachTwo', 'Reflect', 'The question without an answer is the more useful one.', {
    ...dark('ch6'), instruction: 'What did you learn about your own app?', lead: 'Click an answer or type your own. Then click Send.', sendLead: 'Click Send.', art: pic('evening'), send: 'Send', placeholder: 'Type your answer', more: 'You can go on talking to the coach.', open: 'Open the coach', done: 'Remember these two answers for the next lesson.',
    asks: [
      { store: 'M4L5_T1', trackingId: 'M4L5_F3_1', ask: 'What did you find in your app that you did not know was there?', quick: ['A field I never asked for', 'A rule nobody wrote', 'A failed action'], back: 'Good find. Now decide who says if it stays.', backs: { 'A failed action': 'Good find. Copy its line from the log into your home practice.' }, backOwn: 'Good. Write it on your system sheet.' },
      { store: 'M4L5_T2', trackingId: 'M4L5_F3_2', ask: 'Which question could you not answer?', quick: ['Where a rule runs', 'Who can open my files', 'How to bring back a record'], back: 'Now you know where to look first. Open that area of your dashboard today.' },
    ], tracking: own('F3', 2, 'Evaluate'), need: 'Answer both questions', words: { max: 60, why: 'a short talk, one question at a time' }, sources: ['M4 L5 deck slides 28, 30'],
  }),
  scr('F4', 'ch6', 'packHome', 'Homework', 'The page has four boxes. Copy one part into each.', {
    ...dark('ch6'), instruction: 'Your home practice: one page about your system', lead: 'Click Open the home practice. It opens in a new tab.', done: 'Copy each part here. Paste it into the box with the same number.', open: 'Open the home practice', copy: 'Copy', copied: 'Copied', ready: 'Your four parts', none: 'not written yet', note: 'Invented data only. Save the page as PDF for next lesson.',
    steps: ['Open the page, then come back here', 'Copy each part into its box', 'Explain the log line and the likely mistake', 'Send your message to the tool', 'Write what came back'],
    parts: [
      { n: '01', name: 'The structure', lines: [{ name: 'It keeps', keys: ['M4L5_S1', 'M4L5_S3'], drop: 'Only one thing' }, { name: 'Fields', keys: ['M4L5_S2'] }, { name: 'Connection', keys: ['M4L5_S4', 'M4L5_S5'] }] },
      { n: '02', name: 'What nobody wrote down', lines: [{ name: 'Added by the tool', keys: ['M4L5_S6'] }, { name: 'A rule nobody wrote', keys: ['M4L5_D3'] }] },
      { n: '03', name: 'The evidence', lines: [{ name: 'From the log', keys: ['M4L5_D2'] }, { name: 'A record I checked', keys: ['M4L5_D1'] }] },
      { n: '04', name: 'Risk, measure, request', lines: [{ name: 'Most likely mistake', keys: ['M4L5_X1'] }, { name: 'One event to count', keys: ['M4L5_X2'] }, { name: 'My message', keys: ['M4L5_REQ'] }] },
    ], need: 'Open the home practice', words: { max: 80, why: 'four steps and four parts to copy' }, sources: ['M4 L5 deck slide 29', 'Home practice page eai-m4l5-home'],
  }),
  { ...scr('F5', 'ch6', 'closeLine', 'Read', 'Three habits for every app you build.', { ...dark('ch6'), presentation: true, instruction: 'Three habits to keep', lead: ' ', lines: ['Test before you publish', 'Work with invented data', 'Ask for evidence, not for a guess'], art: [pic('tick'), pic('hide'), pic('torch')], nextLabel: 'Next lesson:', next: 'The System Connects to the World', sources: ['M4 L5 deck slide 30'] }), ghost: undefined },
  { ...scr('R1', 'ch6', 'result', 'Finish', 'Your score comes from the scored questions along the lesson. Review any chapter listed here.', { ...dots, presentation: true, instruction: 'You got {x} of {n} right', passNote: 'Your score: {p} of 100. Pass mark: {pass}.', ringAlt: 'Your score: {p} of 100', reviewLabel: 'Review Chapter {n}', passed: { chip: 'Passed', text: 'You can look under an app and find out what happened.' }, notPassed: { chip: 'Not passed', text: 'Look again at what you missed before you change your app.' }, sources: ['SCO-01 to SCO-03'] }), ghost: undefined },
  { ...scr('END', 'ch6', 'end', 'Finish', 'Finish your sheet in the home practice.', { presentation: true, photo: COVER, instruction: 'Lesson complete', accent: 'complete', passed: { chip: 'Passed' }, notPassed: { chip: 'Not passed' }, advance: 'none', homework: { href: '@links.homework' }, sources: ['BRD-10', 'M4 L5 deck slide 29'] }), coach: { kind: 'hello', tip: 'Finish your sheet in the home practice.' }, ghost: undefined },
].filter(Boolean);
// the scored keys the kit checks: for two graded questions in one screen of ours, `situations` holds their options
const get = (id) => screens.find((s) => s.id === id);
const E2 = get('E2'); E2.variant = 'pair';
E2.situations = [{ trackingId: 'M4L5_E2_1', options: E2.log.map((l, i) => ({ label: `${l[0]} ${l[1]}`, correct: [1, 3, 4].includes(i) })) }, { trackingId: 'M4L5_E2_2', options: E2.verdicts }];
const A5 = get('A5'); A5.situations = A5.reports.map((r) => ({ trackingId: r.trackingId, options: A5.options.map((o) => ({ label: o.label, correct: o.id === r.correct })) }));
const D1 = get('D1'); const D1s = D1.asks.filter((a) => a.trackingId);
D1.situations = D1s.map((a) => ({ trackingId: a.trackingId, options: D1.tools[a.tool].menu.map((m) => ({ label: m, correct: m === a.right })) }));
D1.tracking = D1s.map((a) => graded(a.trackingId, 'choice', L(D1.tools[a.tool].menu.indexOf(a.right)), 'Apply'));

// what each saved line is, for the live coach (src/coach/live.js reads store + label): the question the learner answered
const COACH = [['Q1', 'Opening question, where my text is stored'], ['Q2', 'Opening question, how to see a failure'], ['Q3', 'Opening question, what a delete does'], ['Q4', 'Opening question, a rule nobody asked for'],
  ['S1', 'Main thing the app keeps'], ['S2', 'Its details and their types'], ['S3', 'Second thing connected to it'], ['S4', 'Shape of the connection'], ['S5', 'Does the app know they are connected'], ['S6', 'Added by the tool, never asked for'],
  ['D1', 'Is a record I added really stored'], ['D2', 'The last thing that failed, from the log'], ['D3', 'A rule I never asked for'], ['D4', 'Who can open my files'],
  ...[1, 2, 3, 4, 5].map((n) => [`W${n}`, `Must always work, ${n}`]), ['W6', 'Must be refused'], ['R1', 'Repair message, what goes wrong and when'], ['R2', 'Repair message, evidence'], ['R3', 'Repair message, what must keep working'],
  ['X1', 'Most likely mistake in my app'], ['X2', 'What I would count to see real use'], ['T1', 'What I found that I did not know was there'], ['T2', 'The question I could not answer']];
get('O1').coachLines = COACH.map(([k, label]) => ({ store: `M4L5_${k}`, label }));

const titles = ['Opening', 'One click', 'What it knows', 'Rules and truth', 'The dashboard', 'Evidence', 'Your system sheet'];
const content = {
  $comment: 'EAI M4 L5 self-study: every word the learner sees. Written by planning/build-content.mjs: change it there.',
  schemaVersion: 1,
  lesson: { id: 'eai-m4l5-selfstudy', code: 'M4L5', program: 'Enterprise AI Implementation Specialist', module: 'Module 4', title: 'Behind the Dashboard: Data, Layers and System Management', lang: 'en', dir: 'ltr', contentVersion: 'Build 2, 27 Dec 2026: the whole lesson', ownTypesSeen: 'Noy saw the first six on 24 Dec 2026 and asked for clearer interactions (27 Dec); the rest are shown in the whole-lesson review', slice: screens.map((s) => s.id), personalPath: 'none: every chapter practises a different skill (layers, column types, wrong data, dashboard areas, evidence), so early answers do not show how a learner will do later; the last chapter is the learner\u2019s own app, which is already personal', completion: { rule: 'finish', passMark: 70 }, lmsReport: { skip: [] } },
  ui, links: { homework: 'https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/eai-m4l5-home/' }, tooltips: {}, characters: {},
  chapters: titles.map((title, i) => ({ id: `ch${i}`, n: i, title, photo: PH[`ch${i}`], screens: screens.filter((s) => s.chapter === `ch${i}`).map((s) => s.id), inSlice: true, pauseMarker: null })),
  screens,
};
mkdirSync(at('../content/'), { recursive: true });
writeFileSync(at('../content/m4l5.json'), JSON.stringify(content, null, 1) + '\n');
console.log(screens.length, 'screens written');
