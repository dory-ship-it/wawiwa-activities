// EAI M5 L5: writes content/m5l5.json, every word the learner sees. Run: node planning/build-content.mjs, then npm run stamp.
// The kit's strings (ui) start from the sibling lesson M5 L4; this lesson's own words are below.
// Never show here the trainer-only category keys (planning/_teaching-cases.md).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const at = (p) => new URL(p, import.meta.url);
const ui = JSON.parse(readFileSync(at('../../eai-m5l4-selfstudy/content/m5l4.json'), 'utf8')).ui;
ui.header = 'Module 5 · Lesson 5 · Agents or simpler automation';

const P = 'M5L5_';
const photo = (src, place = 'left-middle', position = '80% 50%') => ({ src: `assets/img/${src}`, position, temp: false, alt: '', source: 'New, made for this lesson; originals in planning/img-src', place });
const COVER = { src: 'assets/img/o1-course-cover.jpg', position: '70% 40%', temp: false, alt: '', source: 'Implementor course cover, copied from EAI M5 L4 (its O1)' };
const PH = { ch0: COVER, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`ch${n}`, photo(`ch${n}.jpg`)])) };
const dots = { ground: { kind: 'dots' }, photo: false };
const dark = (c) => ({ ground: { kind: 'darkblur' }, photo: PH[c] });
const ICON = { Practice: 'hand', Try: 'hand', Write: 'write', Mark: 'flag', Guess: 'guess', Choose: 'pointer', Sort: 'sort', Explore: 'explore', Game: 'target', Reflect: 'lightbulb', Homework: 'file-check', Read: 'learn', Watch: 'watch', Start: 'start', Map: 'map', Finish: 'finish', Spot: 'search', Build: 'check-circle' };
const scr = (id, chapter, template, verb, tip, o) => ({ id, chapter, template, step: { verb, icon: ICON[verb] }, coach: { kind: ['Write', 'Reflect', 'Homework'].includes(verb) ? 'own' : ['Read', 'Watch', 'Map'].includes(verb) ? 'idea' : 'practice', tip }, hint: tip, tracking: [], ghost: { type: 'open', auto: true }, ...o });
const neutral = (id, bloom) => ({ id: P + id, type: 'choice', correctResponse: null, scored: false, bloom, result: 'neutral' });
const opener = (n, title, lead, src) => { const s = scr(`W${n}`, `ch${n}`, 'opener', 'Read', lead, { presentation: true, instruction: title, number: String(n), lead, points: [], photo: PH[`ch${n}`], ground: { kind: 'full' }, sources: src }); delete s.ghost; return s; };

const HR = { leave: 'Leave policy', parental: 'Parental policy', balance: 'Own balance', rep: 'Ask an HR rep' };

const screens = [
  { ...scr('O1', 'ch0', 'title', 'Start', 'Today you choose, from what you saw in your own tests.', { presentation: true, instruction: 'When to Use Agents vs Simpler Automation', kicker: 'Module 5 · Lesson 5', sub: 'Choosing a solution for a real organization', quote: 'The more complex solution gets no bonus.', start: 'startLesson', photo: COVER, sources: ['M5 L5 deck slide 1'] }), ghost: undefined },
  scr('O2', 'ch0', 'moduleMap', 'Map', 'Open a lesson to see what it adds.', { ghost: { type: 'tabs', target: 'l6', delay: 1200 }, ...dots, presentation: true, eyebrow: 'Where you are', instruction: 'Today you choose the right solution', line: 'Click a lesson to see what it adds.', cue: false, layout: 'wide', styles: ['calm'], stations: [
    { id: 'l1', n: '01', kicker: 'What an agent is', status: 'done', text: 'Done: who decides the next step.' },
    { id: 'l2', n: '02', kicker: 'The Service Desk', status: 'done', text: 'Done: a form that a person approves.' },
    { id: 'l3', n: '03', kicker: 'The Knowledge assistant', status: 'done', text: 'Done: answers from approved documents.' },
    { id: 'l4', n: '04', kicker: 'Test and prove', status: 'done', format: 'Self-study', text: 'Done: numbers from your own tests.' },
    { id: 'l5', n: '05', kicker: 'Agent or not', status: 'today', open: true, format: 'Self-study', text: 'Today: decide what fits an organization.' },
    { id: 'l6', n: '06', kicker: 'Your own agent', status: 'next', text: 'Next: you build and test one agent.' },
    { id: 'l7', n: '07', kicker: 'One agent or two', status: 'next', text: 'Later: compare two ways to build.' }], sources: ['M5 L5 deck slide 2', 'M5 lesson titles'] }),
  scr('O3', 'ch0', 'twoBills', 'Try', 'Watch what is the same on both sides, and what is not.', { ...dark('ch0'), instruction: 'Send the same reminder two ways', lead: 'One is a fixed rule, the other is an AI agent. Click Send both.', waitLead: 'Both are sending the same message.', done: 'The same reminder, a longer bill. So an agent needs a good reason.',
    message: '“Every Friday: please log your hours.”', sent: 'Reminder sent', billTitle: 'The bill', send: 'Send both', ready: 'Same message, same Friday, same people.', point: 'The same reminder. A longer bill.',
    billFor: 'Friday reminder', totalLabel: 'Cost',
    // a bill's line: what you pay for | how much
    ways: [{ kind: 'rule', title: 'A fixed rule', total: 'Low', bill: ['Steps|set once', 'Model calls|none', 'Flow|one to look after'] },
      { kind: 'agent', title: 'An agent', total: 'High', bill: ['Model calls|several, every time', 'Permissions|to set', 'Tool log|to read', 'Tests|again and again', 'Prompts, tools|need an owner'] }],
    need: 'Click Send both', words: { max: 75, why: 'the two bills are what the screen compares' }, sources: ['M5 L5 deck slide 3', 'Slide 8, the cost and maintenance rows'] }),

  opener(3, 'Who decides', 'Delegate the task, not the responsibility.', ['M5 L5 deck slide 15']),
  scr('C1', 'ch3', 'comic', 'Guess', 'Look for the moment the lab asked, and what came after it.', { ...dark('ch3'), instruction: 'Luna, the AI that managed people', lead: 'You met Luna in Lesson 1. Click Next panel to read what happened.', askLead: 'Before the last panel: who has the last word? Take a guess.', done: 'Luna recommended. People decided, and people told the employee.', next: 'Next panel', count: 'Panel {n} of {total}',
    panels: [
      { img: 'assets/img/c1.jpg', at: '50% 14%', text: '2026, an experiment: Luna, an AI agent, manages a lab’s real employees.' },
      { img: 'assets/img/c2.jpg', at: '50% 34%', text: 'Luna, the software, ran hiring, shifts and time off.' },
      { img: 'assets/img/c3.jpg', at: '50% 40%', text: 'Then one employee kept coming late.' },
      { img: 'assets/img/c4.jpg', at: '50% 42%', text: 'The lab asked Luna about it. Only then did it recommend dismissal.' },
      { img: 'assets/img/c5.jpg', at: '50% 30%', text: 'The lab, as the employer, reviewed it. People delivered the decision.' }],
    ask: 'Who has the last word?', answers: [{ label: 'Luna', said: 'You guessed Luna. It only recommended.' }, { label: 'The lab’s people', said: 'You guessed the people. They decided.' }],
    point: 'A recommendation is not permission to act.', source: 'From the lab’s own report on a controlled experiment, not independent research',
    need: 'Open all the panels', words: { max: 95, why: 'five picture captions tell the case' }, tracking: [neutral('C1_1', 'Understand')], sources: ['M5 L5 deck slides 14, 15'] }),

  opener(4, 'Worth the price', 'You pay for an agent when the path can’t be set in advance.', ['M5 L5 deck slides 3, 18']),
  scr('D1', 'ch4', 'pathGame', 'Practice', 'Ask what this question needs before it can be answered.', { ...dots, instruction: 'Write the path before the request arrives', done: 'When no path can be set in advance, an agent is worth its price.',
    order: { lead: 'The Service Desk first. Click the steps in the order they should run.', ask: 'We need 12 laptops', first: 'Sort', steps: ['Draft', 'Approval', 'Save'], tray: ['Save', 'Draft', 'Approval'], trayTitle: 'Steps',
      full: 'Your path is written. See if it works.', runLead: 'Run the request through your path.', run: 'Run the request', wait: 'The request is on its way.', fixLead: 'Put the steps in another order.',
      wrong: { Approval: 'It stopped at Approval. There is no draft to approve yet.', Save: 'It stopped at Save. There is no draft to save yet.', 'Draft,Save': 'It stopped at Save. Nobody has approved it yet.' }, back: 'Try another order',
      others: ['A second monitor, please', 'Can I get new software?'], more: 'It works. Two more requests are waiting.', moreLead: 'Send them through the same path.', runMore: 'Run two more',
      point: 'One path, written once. Every service desk request fits it.', pointLead: 'Now try the same with questions to HR.', next: 'Go to HR questions' },
    hr: { names: HR, answer: 'Answer', noStep: 'No step for this', runLead: 'The first HR path is written for you. Run a question through it.', run: 'Run the question', wait: 'The question is on its way.', trayTitle: 'It needs', addLead: 'Write its path. Click everything this question needs.', again: 'The next question', againLead: 'Run the next question.',
      count: '{n} paths written', countOne: '1 path written', works: 'It works now.', firstOk: 'It went through. Now the next question.',
      questions: [
        { text: 'How many vacation days carry over?', path: ['leave'] },
        { text: 'I’m back from parental leave. What is my balance?', path: ['leave', 'parental', 'balance'], stop: 'It stopped. Reading the leave policy is not enough here.', missing: { parental: 'The rules are there now. But whose days are we counting?', balance: 'The days are there now. But which rules cover parental leave?' }, extra: { rep: 'No need to ask a person: the policies and the balance answer it.' } },
        { text: 'How many days do I have left?', path: ['balance'], stop: 'It stopped again. No path starts with this question.', extra: { leave: 'The leave policy gives the rules, not this person’s own count.', parental: 'Nothing in this question is about parental leave.', rep: 'No need to ask a person: the balance shows it.' } },
        { text: 'Can I bring my dog to work?', path: ['rep'], stop: 'It stopped again. No policy covers this one.', extra: { leave: 'The leave policy says nothing about dogs.', parental: 'The parental policy says nothing about dogs.', balance: 'The balance counts days off. It can’t answer this.' } },
        { text: 'I’m moving to part time. What happens to my days?', path: ['leave', 'balance', 'rep'] },
        { text: 'We both work here. Can we share parental leave?', path: ['parental', 'rep'] }],
      choiceLead: 'What would you do now?', choice: ['4 paths written. A new kind of question has just arrived.', 'Path 5 is written. And another new kind has just arrived.', '6 paths, and tomorrow brings new questions.'], write: 'Write path {n}', agent: 'Let an agent choose the step' },
    agent: { any: 'Any HR question', name: 'Agent', wait: 'The same four sources. Now the agent chooses which ones, each time.', show: [1, 3, 4], title: 'This justifies an agent', reasons: ['Steps or tools must be chosen as it runs', 'Writing every path is impossible, or not worth it', 'The flexibility is worth its price'], note: 'Only a few kinds of question? A few written paths are a good choice too.', point: 'It chose a different way for each question. Nobody wrote those paths.' },
    need: 'Play to the end', words: { max: 80, why: 'a game: the requests and the steps are its pieces' }, sources: ['M5 L5 deck slide 18', 'The Service Desk of M5 L2 and the HR questions of M5 L3; the questions are examples written for the lesson'] }),

  opener(5, 'Your decision', 'Decide by evidence, not by gut feeling.', ['M5 L5 deck slide 20']),
  scr('E4', 'ch5', 'takeAway', 'Try', 'Read the request again: who has to understand it?', { ...dark('ch5'), instruction: 'Which parts does the Service Desk really need?', lead: 'It turns a request into a form. Take off the top part: is the form still right?', moreLead: 'The form is still right, and the bill is shorter. Take off the next part.', failLead: 'Now the form is empty. Put the last part back.', done: 'It needs only two parts: fixed steps, and AI that reads the request.',
    from: 'An employee writes', request: '“Two people join us on Monday. Can they get laptops?”',
    // the tower, top part first; the base always stays
    parts: [{ icon: 'settings', text: 'Code written just for it' }, { icon: 'fork', text: 'An agent picks the steps' }, { icon: 'spark', text: 'AI reads the request' }, { icon: 'list', text: 'Fixed steps, in order' }], take: 'Take off', putBack: 'Put it back', needed: 'Needed',
    formTitle: 'The form', right: 'Right', empty: 'Empty', filled: [['Type', 'Equipment'], ['What', '2 laptops'], ['When', 'Monday']], approve: 'Next: a person approves it', stuck: 'Nothing to approve',
    billTitle: 'The bill', billFor: 'Service Desk', totalLabel: 'Cost',
    // one entry for each version: is the form right, the bill, the version's name and what happened
    steps: [
      { ok: 1, total: 'High', bill: ['Model calls|several', 'Permissions|to set', 'Tool log|to read', 'Tests|often', 'Code|to maintain'], name: 'Custom agent', say: 'all four parts. It works, but look at the bill.' },
      { ok: 1, total: 'Lower', bill: ['Model calls|several', 'Permissions|to set', 'Tool log|to read', 'Tests|often'], name: 'Configured agent', say: 'a ready-made agent does the same, with no code to maintain.' },
      { ok: 1, total: 'Low', bill: ['Model calls|one or two', 'Tests|often'], name: 'Automation with an AI step', say: 'every request takes the same steps, so nobody has to pick them.' },
      { ok: 0, total: 'Lowest', bill: ['Model calls|none'], name: 'Automation without AI', say: 'people write in their own words, and a fixed rule can’t read them.' }],
    point: 'the simplest option that still works. That is the one to choose.',
    paths: { support: { hint: 'before you take this one off: who will read the request?' }, stretch: { guessLead: 'Predict first: which part can’t you take off? Click it.', guess: 'One of the top three parts is really needed.', guessRight: 'As you predicted: ', guessWrong: 'you predicted another part. This is the one it needs: only AI can read free text.' } },
    need: 'Take parts off until the form is empty, then put the last one back', words: { max: 95, why: 'the request, the parts, the form and the bill are the material' }, sources: ['M5 L5 deck slides 9, 24', 'The Service Desk form of M5 L2; the request is an example written for the lesson'] }),

  { ...scr('END', 'ch5', 'end', 'Finish', 'Finish your decision in the home practice.', { presentation: true, photo: COVER, instruction: 'Lesson complete', accent: 'complete', passed: { chip: 'Passed' }, notPassed: { chip: 'Not passed' }, advance: 'none', homework: { href: '@links.homework' }, sources: ['BRD-10', 'M5 L5 deck slide 28'] }), ghost: undefined },
];

const titles = ['Opening', 'Already there', 'Four options', 'Who decides', 'Worth the price', 'Your decision', 'Who owns it'];
const base = 'https://dory-ship-it.github.io/wawiwa-activities/enterprise-ai-implementation/';
const content = {
  $comment: 'EAI M5 L5 self-study: every word the learner sees. Written by planning/build-content.mjs: change it there.',
  schemaVersion: 1,
  lesson: { id: 'eai-m5l5-selfstudy', code: 'M5L5', program: 'Enterprise AI Implementation Specialist', module: 'Module 5', title: 'When to Use Agents vs Simpler Automation', lang: 'en', dir: 'ltr', contentVersion: 'Build 1, 27 Dec 2026: the four special screens', ownTypesSeen: 'Noy approved the sketches on 27 Dec 2026 (stop 1)', slice: screens.map((s) => s.id),
    personalPath: 'yes, silent (approved 27 Dec 2026): the eight items of A3 and B4 set it, the unscored C2, E1 and E4 change; scored screens are the same for everyone. Logic: levelOf() in templates/m5l5.js',
    completion: { rule: 'finish', passMark: 70 }, lmsReport: { skip: [] } },
  ui, links: { homework: `${base}eai-m5l5-home/`, practice: `${base}eai-m5l5-class/` }, tooltips: {}, characters: {},
  chapters: titles.map((title, i) => ({ id: `ch${i}`, n: i, title, photo: PH[`ch${i}`], screens: screens.filter((s) => s.chapter === `ch${i}`).map((s) => s.id), inSlice: true, pauseMarker: null })).filter((c) => c.screens.length),
  screens,
};
mkdirSync(at('../content/'), { recursive: true });
writeFileSync(at('../content/m5l5.json'), JSON.stringify(content, null, 1) + '\n');
console.log(screens.length, 'screens written');
