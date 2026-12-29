// The six screens with a structure of their own (C2, C5, D1, E3, E5, F2). Imported by _content.mjs; node planning/_content.mjs writes
// the lesson. The game's rounds are proven here: before the fix all four get in; after the right one only the wrong person is stopped;
// a wrong fix never does that.
const I = 'assets/img/m8l8/';
const face = (n) => `${I}face-${n}.jpg`;
const T = (id, type, correctResponse, bloom, description, objective) => [{ id: `M8L8_${id}_1`, type, description, correctResponse, scored: true, bloom, result: 'graded', objective }];
const src = (...n) => n.map((x) => 'deck s' + x);
const coach = (kind, tip) => ({ kind, tip, tipDrafted: true });
const dots = { kind: 'dots' }, dark = { kind: 'darkblur' };
const floor = (position) => ({ src: I + 'office-floor.jpg', position, place: 'center', temp: false, source: 'Course photo, from DM M4 L1' });

/* C2 */
const co = (img, fn, ind, n) => ({ img: face(img), name: `${fn}, ${ind.toLowerCase()}`, note: `${n} employees`, has: { 'Job function': fn, Industry: ind, 'Company size': n <= 200 ? '51 to 200' : '201 to 500' } });
const C2 = { id: 'C2', chapter: 'ch3', template: 'audienceBoxes', ghost: { type: 'choice', auto: true }, step: { verb: 'Try' }, minutes: 2, notScored: true, scoreLine: false, tracking: [], ground: dots,
  instruction: 'What makes your audience bigger or smaller?', lead: 'Press the two plus buttons, one after the other. Watch how many people are in.',
  labels: { panel: 'Your audience settings', people: 'Who sees the ad', count: '{n} of {all}', bigger: 'Bigger', smaller: 'Smaller', stopped: 'Out: {box}', or: 'or', and: 'and' },
  boxes: [{ name: 'Job function', values: ['IT'] }, { name: 'Company size', values: ['51 to 200'] }],
  people: [co(0, 'IT', 'Software', 120), co(4, 'IT', 'Software', 180), co(1, 'IT', 'Retail', 90), co(5, 'IT', 'Software', 300), co(6, 'IT', 'Banking', 450), co(7, 'Sales', 'Software', 150)],
  moves: [{ id: 'size', box: 'Company size', value: '201 to 500', label: '201 to 500' }, { id: 'software', add: true, box: 'Industry', value: 'Software', label: 'Industry: Software' }],
  lines: { size: 'Bigger. The box now takes two sizes, and either one is enough.', software: 'Smaller. There is one more box to match, so the retailer is out.',
    'size,software': 'Smaller. There is one more box to match, so the retailer and the bank are out.', 'software,size': 'Bigger. The box now takes two sizes, so a larger software company is in.' },
  keyLine: 'More values in a box: more people. More boxes: fewer people.', needLabel: 'Press both plus buttons first', words: { max: 60, why: 'Six short profiles (two words and a number each): the learner watches who is in' }, sources: src(24, 26, 27), coach: coach('practice', 'Before you press, guess: will more people get in, or fewer?') };

/* C5 */
const box = (name, ...values) => ({ name, values });
const not = (name, ...values) => ({ name: name.toLowerCase(), values, not: true });
const who = (img, name, note, has, fits) => ({ img: face(img), name, note, has, fits });
const JOB = box('Job title', 'Salesperson', 'Broker'), RE = box('Industry', 'Real estate');
const IT = box('Location', 'Italy'), HR = box('Job title', 'HR Manager', 'Safety Manager');
const DEV = box('Job title', 'Programmer', 'Developer'), PHP = box('Skills', 'PHP'), Y3 = box('Experience', '3 years or more');
const SME = box('Company size', '11 to 200'), OWN = box('Job title', 'Owner', 'IT Manager');
const ENG = box('Location', 'England'), INT = box('Interests', 'Career change', 'Online courses');
const rounds = [
  { name: 'real estate', brief: 'Real estate salespeople who use Excel.', boxes: [JOB, RE, box('Skills', 'Sales', 'Excel')], out: 1,
    people: [who(5, 'Real estate broker', 'Skills: sales, Excel', ['Broker', 'Real estate', 'Sales', 'Excel'], 'This broker uses Excel, so the software fits.'), who(1, 'Salesperson, real estate', 'Skills: sales, homes', ['Salesperson', 'Real estate', 'Sales'], ''), who(7, 'Real estate broker', 'Skills: Excel, sales', ['Broker', 'Real estate', 'Sales', 'Excel'], 'This broker uses Excel, so the software fits.'), who(4, 'Salesperson, real estate', 'Skills: sales, Excel', ['Salesperson', 'Real estate', 'Sales', 'Excel'], 'This salesperson uses Excel, so the software fits.')],
    how: { instruction: 'How did he get in?', lead: 'He never listed Excel. Choose the change that stops him and keeps the other three.' },
    fixes: [{ id: 'a', label: 'Remove “Broker” from the first box', boxes: [box('Job title', 'Salesperson'), RE, box('Skills', 'Sales', 'Excel')], reply: 'He is still inside, and you lost two brokers who use Excel.' }, { id: 'b', right: true, label: 'Give Excel a box of its own', boxes: [JOB, RE, box('Skills', 'Sales'), box('Skills', 'Excel')] }, { id: 'c', label: 'Add “Property” to the skills box', boxes: [JOB, RE, box('Skills', 'Sales', 'Excel', 'Property')], reply: 'He is still inside. One more value in a box only lets more people in.' }],
    done: { instruction: 'Now everyone in the room knows Excel', lead: 'In one box, “Sales or Excel” let him in on sales alone. In its own box, Excel is a must.', stopped: 'Stopped at the Excel box' } },
  { name: 'workshops in Italy', brief: 'Firms in Italy with over 50 employees. By law, they need our workshops.', boxes: [IT, HR], out: 2,
    people: [who(3, 'Safety Manager', '220 employees', ['Italy', 'Safety Manager', '51 and above'], 'More than 50 employees, so this firm needs the workshops.'), who(0, 'HR Manager', '400 employees', ['Italy', 'HR Manager', '51 and above'], 'More than 50 employees, so this firm needs the workshops.'), who(6, 'HR Manager', '12 employees', ['Italy', 'HR Manager'], ''), who(2, 'HR Manager', '900 employees', ['Italy', 'HR Manager', '51 and above'], 'More than 50 employees, so this firm needs the workshops.')],
    how: { instruction: 'How did a firm of 12 get in?', lead: 'The right country and the right job, but the firm is too small. Choose the change that stops it.' },
    fixes: [{ id: 'a', right: true, label: 'Add a box: 51 employees and above', boxes: [IT, HR, box('Company size', '51 and above')] }, { id: 'b', label: 'Remove “Safety Manager”', boxes: [IT, box('Job title', 'HR Manager')], reply: 'The small firm is still inside, and you lost a Safety Manager who fits.' }, { id: 'c', label: 'Add “Office Manager” to the titles', boxes: [IT, box('Job title', 'HR Manager', 'Safety Manager', 'Office Manager')], reply: 'The small firm is still inside. One more title only lets more people in.' }],
    done: { instruction: 'Company size did the work', lead: 'The job title told you who to talk to. The size told you who needs the workshops.', stopped: 'Stopped at the size box' } },
  { name: 'a hard-to-find programmer', brief: 'PHP programmers with 3 years or more, but not from Apple.', boxes: [DEV, PHP, Y3], out: 0,
    people: [who(4, 'Developer at Apple', 'PHP, 6 years', ['Developer', 'PHP', '3 years or more', '5 years or more', 'Apple'], ''), who(2, 'Programmer at a bank', 'PHP, 4 years', ['Programmer', 'PHP', '3 years or more'], 'PHP, 4 years, and not from Apple. A good match.'), who(6, 'Developer at a hotel chain', 'PHP, 7 years', ['Developer', 'PHP', '3 years or more', '5 years or more'], 'PHP, 7 years, and not from Apple. A good match.'), who(7, 'Programmer at a museum', 'PHP, 9 years', ['Programmer', 'PHP', '3 years or more', '5 years or more'], 'PHP, 9 years, and not from Apple. A good match.')],
    how: { instruction: 'The boxes never mention Apple', lead: 'The title, the skill and the years all match. Choose the change that keeps Apple out.' },
    fixes: [{ id: 'a', label: 'Ask for 5 years or more', boxes: [DEV, PHP, box('Experience', '5 years or more')], reply: 'The person from Apple has 6 years and stays. You lost the programmer at the bank.' }, { id: 'b', label: 'Add “Java” to the skills box', boxes: [DEV, box('Skills', 'PHP', 'Java'), Y3], reply: 'Nobody left. One more skill in the box only lets more people in.' }, { id: 'c', right: true, label: 'Exclude the company Apple', boxes: [DEV, PHP, Y3, not('Company', 'Apple')] }],
    done: { instruction: 'Exclude keeps one group out', lead: 'First you say who gets in. Then “Exclude” takes out the people you do not want.', stopped: 'Excluded: Apple' } },
  { name: 'worried small firms', brief: 'Small firms that care about data security.', boxes: [SME, OWN], out: 3,
    people: [who(5, 'Owner, 40 employees', 'Skills: data security', ['11 to 200', 'Owner', 'Data security'], 'A small firm, and data security is on the profile.'), who(1, 'IT Manager, 90 employees', 'Skills: data security', ['11 to 200', 'IT Manager', 'Data security'], 'A small firm, and data security is on the profile.'), who(0, 'Owner, 150 employees', 'Skills: data security', ['11 to 200', 'Owner', 'Data security'], 'A small firm, and data security is on the profile.'), who(3, 'IT Manager, 60 employees', 'Skills: web design', ['11 to 200', 'IT Manager'], '')],
    how: { instruction: 'Size and title are not enough', lead: 'They say who could buy, not who cares about security. Choose the change that shows it.' },
    fixes: [{ id: 'a', label: 'Remove “IT Manager”', boxes: [SME, box('Job title', 'Owner')], reply: 'One IT Manager is out, but so is the other one, who does care about security.' }, { id: 'b', right: true, label: 'Add a skills box: data security', boxes: [SME, OWN, box('Skills', 'Data security')] }, { id: 'c', label: 'Add bigger firms to the size box', boxes: [box('Company size', '11 to 200', '201 to 500'), OWN], reply: 'Nobody left. One more size in the box only lets more people in.' }],
    done: { instruction: 'A skill shows what they care about', lead: 'LinkedIn has no box for “worried”. The skills on a profile are the closest sign.', stopped: 'Stopped at the skills box' } },
  { name: 'career changers', brief: 'Working people in England who want a new career.', boxes: [ENG, INT], out: 1,
    people: [who(7, 'Teacher', '4 years of experience', ['England', 'Career change', '3 to 5 years'], 'Already working, and ready for a change.'), who(6, 'Student', 'No experience yet', ['England', 'Online courses'], ''), who(4, 'Shop manager', '5 years of experience', ['England', 'Online courses', '3 to 5 years'], 'Already working, and ready for a change.'), who(2, 'Nurse', '3 years of experience', ['England', 'Career change', '3 to 5 years'], 'Already working, and ready for a change.')],
    how: { instruction: 'A student has no career to change yet', lead: 'The interests match, but this person never worked. Choose the change that stops students.' },
    fixes: [{ id: 'a', label: 'Remove “Career change”', boxes: [ENG, box('Interests', 'Online courses')], reply: 'The student is still inside, and you lost the teacher and the nurse.' }, { id: 'b', label: 'Add “Studying” to the interests', boxes: [ENG, box('Interests', 'Career change', 'Online courses', 'Studying')], reply: 'Nobody left. One more interest in the box only lets more people in.' }, { id: 'c', right: true, label: 'Add a box: 3 to 5 years’ experience', boxes: [ENG, INT, box('Experience', '3 to 5 years')] }],
    done: { instruction: 'Experience keeps the students out', lead: 'LinkedIn has no box for “not a student”. Years of experience do that job.', stopped: 'Stopped at the experience box' } },
];
const hits = (p, b) => b.values.some((v) => p.has.includes(v)), inn = (p, bs) => bs.every((b) => (b.not ? !hits(p, b) : hits(p, b)));
rounds.forEach((r, i) => {
  const say = (m) => { throw new Error(`C5 round ${i + 1}: ${m}`); };
  if (!r.people.every((p) => inn(p, r.boxes))) say('someone is not in before the fix');
  r.fixes.forEach((f) => { const only = r.people.every((p, j) => inn(p, f.boxes) === (j !== r.out)); if (only !== !!f.right) say(`fix ${f.id} breaks the rule`); });
  if (r.fixes.filter((f) => f.right).length !== 1) say('needs one right fix');
});
const C5 = { id: 'C5', chapter: 'ch3', template: 'slippedIn', step: { verb: 'Play', icon: 'flag' }, minutes: 6, notScored: true, scoreLine: false, tracking: [], ground: dark, photo: { src: I + 'entrance.jpg', position: '50% 50%', place: 'center', temp: false, source: 'Generated for this lesson (Z-Image Turbo)' },
  instruction: 'Who slipped in?', lead: 'Your settings let these four people see the ad. One of them should not.', briefs: rounds, labels: { for: 'The ad is for', find: 'Click the person who should not see the ad.', change: 'Choose the change that keeps this person out.', settings: 'Your audience settings', round: 'Round {i} of {n}', next: 'Round {i}: {name}', and: 'and', or: 'or', not: 'Exclude:', lost: 'You lost this person' },
  keyLine: 'Read every audience as a person. Then ask who else fits it.', needLabel: 'Play all five rounds first', words: { max: 75, why: 'One brief, its boxes and four short profiles: the game is to read them' }, sources: src(28, 29, 30, 31, 32, 33, 34, 35, 38, 39, 42, 43), coach: coach('practice', 'Read the brief, then check each person against it, not against the boxes.') };

/* D1 */
const ad = (id, label, zone, slot, more, text) => ({ id, label, zone, slot, text, ...more });
const D1 = { id: 'D1', chapter: 'ch4', template: 'pageFill', step: { verb: 'Explore' }, minutes: 3, notScored: true, scoreLine: false, tracking: [], ground: dots,
  instruction: 'Where do people meet each ad?', lead: 'This LinkedIn page has no ads yet. Click an ad and see where it lands.',
  zones: [{ id: 'feed', name: 'The feed', slots: 6 }, { id: 'side', name: 'Beside the feed', slots: 3 }, { id: 'inbox', name: 'The inbox', slots: 2 }],
  leads: { feed: 'It lands in the feed. Click the other ads and see where they go.', side: 'It lands beside the feed. Click the other ads and see where they go.', inbox: 'It lands in the inbox. Click the other ads and see where they go.' },
  ads: [ad('text', 'Text ad', 'side', 0, { img: I + 'ad-text.jpg', title: 'VP of Learning?', small: 'Text ad' }, 'A few words and a small picture, on a computer only. You pay per click.'),
    ad('document', 'Document ad', 'feed', 4, { img: I + 'ad-document.jpg', by: 'Marketing trends' }, 'A report or a guide that people read without leaving the feed.'),
    ad('message', 'Message ad', 'inbox', 0, { img: face(5), title: 'CodeLane', small: 'Message ad', buttons: ['Get started'] }, 'One message with one button. You pay for every message you send.'),
    ad('video', 'Video', 'feed', 2, { img: I + 'ad-video.jpg', by: 'LinkedIn' }, 'Shows how something works, right in the feed.'),
    ad('follower', 'Follower ad', 'side', 2, { img: I + 'ad-follower.jpg', title: 'Golden Phase', small: 'Follower ad', buttons: ['Follow'] }, 'Speaks to the person by name and asks them to follow your page.'),
    ad('single', 'Single image', 'feed', 0, { img: I + 'ad-single.jpg', by: 'FixDex' }, 'One picture and a few lines of text.'),
    ad('event', 'Event ad', 'feed', 3, { img: I + 'ad-event.jpg', by: 'Flexis webinar' }, 'Brings people to a webinar or another event.'),
    ad('conversation', 'Conversation ad', 'inbox', 1, { img: face(1), title: 'FixDex', small: 'Conversation ad', buttons: ['Yes', 'Not now'] }, 'A message with answer buttons, so the person can choose what to hear next.'),
    ad('carousel', 'Carousel', 'feed', 1, { img: I + 'ad-carousel.jpg', by: 'B2B treats' }, 'A few pictures in a row. People swipe through them.'),
    ad('spotlight', 'Spotlight ad', 'side', 1, { img: I + 'ad-spotlight.jpg', title: 'Donald, get advice', small: 'Spotlight ad' }, 'Speaks to the person by name and sends them to your site.'),
    ad('job', 'Job ad', 'feed', 5, { by: 'FixDex is hiring', title: 'Software Engineer' }, 'Shows an open job to people who could do it.')],
  sheet: { href: 'https://dory-ship-it.github.io/wawiwa-activities/digital-marketing/dm-m8l8-handout/m8-l8-ad-format-reference.pdf', label: 'All formats on one page (PDF)' }, final: { instruction: 'Eleven ads, three places', lead: 'LinkedIn can also show ads in apps outside it, the Audience Network. Leave it off for now.' }, needLabel: 'Place all eleven ads first', words: { max: 80, why: 'Eleven names of ads: the learner presses them one by one' }, sources: src(44, 45, 46, 47, 48), coach: coach('idea', 'Which of these ads did you see on LinkedIn this week?') };

/* E3 */
const E3 = { id: 'E3', chapter: 'ch5', template: 'toneAds', variant: 'cases', scoreTries: 2, step: { verb: 'Choose' }, minutes: 2, ground: dark, photo: floor('40% 50%'), instruction: 'Which ads are too pushy for work?', lead: 'Four ads, one at a time. Your reader is between two meetings.', promoted: 'Promoted', ask: 'How does this ad sound at work?', reader: face(4),
  says: { good: 'Good', pushy: 'Too pushy', ads: 'The four ads', ad: 'Ad {n}', right: 'You were right', wrong: 'Not “{x}”. Read it again.', shown: 'You chose “{x}”. The green one is the answer.' },
  cards: [{ n: 1, by: 'A training company', tone: 'a', column: 'pushy', img: I + 'tone-training.jpg', at: '50% 40%', text: 'Want to become a successful leader? Our course is the only way. Sign up now and become a boss!', push: 'Our course is the only way.', reply: 'The only way? No, thanks.' }, { n: 2, by: 'A consulting firm', tone: 'b', column: 'good', img: I + 'tone-firm.jpg', at: '50% 35%', text: 'Need expert advice to drive your business forward? Our seasoned consultants are here to help. Let’s talk.', reply: 'I need help with that now.' }, { n: 3, by: 'A training company', tone: 'a', column: 'good', img: I + 'team.jpg', at: '50% 40%', text: 'Sharpen your leadership skills with our professional training course. Start your journey to success today.', reply: 'I know what I would get.' }, { n: 4, by: 'A consulting firm', tone: 'b', column: 'pushy', img: I + 'tone-call.jpg', at: '50% 35%', text: 'Running a business without our consulting services? Big mistake! Contact us now, before it’s too late!', push: 'Big mistake!', reply: 'Are they threatening me?' }],
  retry: 'The ones with a cross came back. Does the ad offer something, or push?', final: { title: 'What your reader says to each ad', lead: 'All four right. At work, shouting sounds desperate. Open each ad again.', leadShown: 'At work, shouting sounds desperate. Open each ad and see the answer.' },
  needLabel: 'Judge all four ads first', tracking: T('E3', 'matching', '1.pushy,2.good,3.good,4.pushy', 'Evaluate', 'Which ads are too pushy for a reader at work?', 'Write an ad for a person at work'), taughtBy: 'W5', ghost: { obvious: true }, words: { max: 60, why: 'One of slide 58’s ads at a time, word for word' }, sources: src(57, 58), coach: coach('practice', 'Read each ad out loud, as if a stranger said it to you at work.') };

/* E5 */
const E5 = { id: 'E5', chapter: 'ch5', template: 'shareQuiz', scoreTries: 1, step: { verb: 'Choose' }, minutes: 2, ground: dots, instruction: '1,000 messages went out', lead: 'A company invited people to its webinar by message ad. Of those who opened it, what share clicked?',
  steps: [{ icon: 'speech', n: '1,000', text: 'got the message' }, { icon: 'eye', n: '150', text: 'opened it' }, { icon: 'external-link', n: '30', text: 'clicked' }],
  wall: { n: 150, title: 'The 150 people who opened it', alt: '150 small people, one for each person who opened the message. The share you choose is coloured.', start: 'Choose an answer, and see how many of them it is.', tryLine: '{x} of the people who opened it.', doneLine: 'These are the 30 who clicked: 20%.' },
  options: [{ id: 'a', label: '3%', share: 0.03, count: '3% is only about 5 people.', feedback: 'You divided by all 1,000. Only the 150 who opened it could click.' }, { id: 'b', label: '15%', share: 0.15, count: '15% is about 23 people.', feedback: 'That is the share who opened it. The question is who clicked, out of those 150.' }, { id: 'c', label: '20%', share: 0.2, correct: true, count: '', feedback: '30 ÷ 150 = 20%. You counted only the people who opened it.' }, { id: 'd', label: '50%', share: 0.5, count: '50% is 75 people.', feedback: 'Half of 150 is 75, and only 30 clicked.' }],
  verdictWrong: 'Not quite. 30 ÷ 150 = 20%', keyLine: '850 never opened it. Start with the subject line, the title they see first.', hint: 'Who could click?', needLabel: 'Choose an answer first',
  tracking: T('E5', 'choice', 'c', 'Apply', 'Of the people who opened the message, what share clicked?', 'Read the results of a message ad'), ghost: { obvious: true }, taughtBy: 'this screen’s three steps and its picture', sources: src(61, 62), coach: coach('practice', 'Find the people who opened it. The clicks can only come from them.') };

/* F2 */
const part = (name, w, tone, img) => ({ name, w, tone, ...(img === undefined ? {} : { img: face(img) }) });
const same = (...p) => ({ saw: p, clicked: p });
const F2 = { id: 'F2', chapter: 'ch6', template: 'breakDown', step: { verb: 'Explore' }, minutes: 3, notScored: true, scoreLine: false, tracking: [], ground: dark, photo: floor('80% 60%'), instruction: 'Many saw it, few clicked. Why?', lead: 'You wanted senior executives in software to click. Break the report down and see who did.',
  card: { tag: 'Campaign A', title: 'Written for senior executives' }, labels: { by: 'Break down by', saw: '100% of the people who saw it', clicked: '100% of the people who clicked', ask: 'Who are they?' },
  views: [{ id: 'size', label: 'Company size', line: 'Company size explains nothing: the two bars look the same. Try another one.', ...same(part('Under 200', 40, 'a'), part('201 to 1,000', 35, 'b'), part('Over 1,000', 25, 'c')) }, { id: 'fn', label: 'Job function', line: 'Job function explains nothing: the two bars look the same. Try another one.', ...same(part('Engineering', 45, 'a'), part('IT', 33, 'b'), part('Operations', 22, 'c')) },
    { id: 'level', label: 'Seniority', answer: true, line: 'Executives saw the ad most, but nearly all the clicks came from mid-level people.', saw: [part('Senior executives', 60, 'a', 3), part('Mid-level', 28, 'hot', 1), part('Others', 12, 'c')], clicked: [part('Senior executives', 8, 'a'), part('Mid-level', 84, 'hot', 1), part('Others', 8, 'c')] }],
  final: { instruction: 'Mid-level people clicked, not the executives' }, keyLine: 'Can mid-level people buy? Then aim at them, and rewrite the ad.', needLabel: 'Find out who clicked first', words: { max: 50, why: 'The labels of a report: two bars, three buttons' }, sources: src(70, 71), coach: coach('practice', 'Look for a button where the two bars are different.') };

export const NEW = { C2, C5, D1, E3, E5, F2 };
