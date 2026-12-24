// EAI M4 L3: the screens around the seven first samples, and the lesson's chapters (planning/build-content.mjs merges
// them; the samples O3, B5, C2, C5, D1, E1, E3 stay in that file). Board: planning/BOARD.md with the swaps of
// planning/HANDOFF.md (22 Dec 2026): each screen judged for itself, the photo behind only where it fits the content.
export function rest({ P, track, photo, TRACKER, COVER }) {
  const choice = (id, correct, bloom = 'Understand') => ({ id, type: 'choice', correctResponse: correct, scored: true, bloom, result: 'graded' });
  const tip = (kind, t) => ({ coach: { kind, tip: t }, hint: t });
  const PH = {
    ch1: photo('assets/img/ch1-dusk-laptop.jpg', '75% 55%', 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' }),
    ch2: photo('assets/img/ch2-requests.jpg', '72% 40%', 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' }),
    ch3: photo('assets/img/ch3-list.jpg', '70% 50%', 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' }),
    ch4: photo('assets/img/ch4-checklist.jpg', '70% 55%', 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' }),
    ch5: photo('assets/img/page-desk.jpg', '60% 50%', 'New, see assets/img/prompts/page-desk.txt', { place: 'left-middle' }),
    ch6: photo('assets/img/ch6-handover-cool.jpg', '70% 55%', 'New, see assets/img/prompts/chapters.txt', { place: 'left-middle' }),
    team: photo('assets/img/b4-team-table.jpg', '50% 50%', 'New, see assets/img/prompts/chapters.txt'),
  };
  const opener = (id, ch, n, title, lead, icon, ph, src) => ({ id, chapter: ch, template: 'opener', presentation: true, step: { verb: 'Read', icon: 'learn' }, ...tip('idea', lead),
    instruction: title, number: String(n), lead, points: [{ icon }], photo: ph, ground: { kind: 'full' }, tracking: [], sources: [src] });
  const single = (id, ch, title, top, options, ph, taughtBy, src, highlight) => ({ id, chapter: ch, template: 'decision', variant: 'single', step: { verb: 'Choose', icon: 'pointer' },
    ...tip('practice', 'Read all the answers before you choose. You get one try.'), instruction: title, layout: 'stage-decision',
    stage: { top: { kind: 'line', text: top, ...(highlight ? { highlight } : {}) }, bottom: { kind: 'options', arrange: 'stack' } },
    options: options.map(([label, correct, feedback], i) => ({ id: 'abcd'[i], label, correct, feedback })), advance: 'after-correct',
    ground: { kind: 'darkblur', tone: 'soft' }, photo: ph,
    tracking: [{ ...choice(`${P}${id}_1`, 'abcd'[options.findIndex((o) => o[1])], 'Apply'), scored: !!taughtBy }], ...(taughtBy ? { taughtBy } : {}), sources: [src] });
  const FIG = {"O5":["page-desk.jpg","62% 45%"],"C4":["ch3-list.jpg","80% 55%"],"C6":["laptop-desk.jpg","50% 60%"],"D2":["ch4-checklist.jpg","78% 62%"],"D5":["ch4-checklist.jpg","18% 60%"]}; // the picture beside each writing screen
  const spec = (id, ch, title, context, lead, open, need, extra = {}) => ({ id, chapter: ch, template: 'specPage', step: { verb: 'Write', icon: 'write' },
    ...tip('own', extra.tip || 'Write about your own idea. One full sentence is enough for each answer.'), instruction: title, context, lead, open,
    example: { button: 'See an example', title: 'The request tracker', lines: open.map((n) => ({ n, text: TRACKER[n] })) },
    note: extra.note || 'Dummy data, nothing personal.', need, ground: { kind: 'dots' }, photo: false, ...(extra.screen || {}),
    ...(FIG[id] ? { figure: { src: `assets/img/${FIG[id][0]}`, position: FIG[id][1] } } : {}),
    tracking: open.map((n, i) => track(`${P}${id}_${i + 1}`)), sources: extra.sources || [] });
  // The two films. `src` is the hosted file link (stage 06, section 6a); while it is empty the screen plays the placeholder.
  const FILMS = {
    C1: { file: 'm4l3-c1-v1', src: 'https://player.vimeo.com/progressive_redirect/playback/1257776402/rendition/1080p/file.mp4%20%281080p%29.mp4?loc=external&signature=3e315d2c1b234ad4fcacf322b8d458bc09a54e31b2258a7aab194feae11dcf1d' },
    E2: { file: 'm4l3-e2-v2', src: 'https://player.vimeo.com/progressive_redirect/playback/1257776401/rendition/1080p/file.mp4%20%281080p%29.mp4?loc=external&signature=0d0262da6fa32811396de7601de2e7ba628a8eb301cc7dc5e9f085944564bac6' },
  };
  const film = (id, ch, title, name, n, dur, len, segs, src) => ({ id, chapter: ch, template: 'video', step: { verb: 'Watch', icon: 'watch' },
    ...tip('idea', 'Watch it once through. The next screen uses what you saw.'), instruction: `Watch: ${title}`, title: name, showTitle: false, ghost: null,
    media: FILMS[n].src
      ? { src: FILMS[n].src, poster: `assets/video/${FILMS[n].file}-poster.jpg`, captions: [{ lang: 'en', label: 'English', src: `assets/video/${FILMS[n].file}.en.vtt` }], duration: dur, length: len, temp: false, captionPlaces: [] }
      : { src: `assets/video/temp/${n}-placeholder.mp4`, poster: '', captions: [{ lang: 'en', label: 'English', src: `assets/video/temp/${n}-placeholder.en.vtt` }], duration: dur, length: len, temp: true, captionPlaces: [] },
    production: { $comment: `The approved film ${FILMS[n].file} (Noy, 24 Dec 2026): narration as in assets/video/${FILMS[n].file}.transcript.txt, times from its cues.${FILMS[n].src ? '' : ' Still on the placeholder file until the film is hosted (MED-24).'}`, segments: segs.map(([time, narration]) => ({ time, narration })) },
    stops: [], ground: { kind: 'darkblur' }, tracking: [], sources: [src] });

  const screens = [
    // ------------------------------------------------------------ opening
    { id: 'O4', chapter: 'ch0', template: 'input', step: { verb: 'Write', icon: 'write' }, ...tip('own', 'Look at the last line of your Lesson 2 record: one thing the platform decided unasked.'),
      instruction: 'What did the platform decide for you in Lesson 2?',
      stage: { top: { kind: 'line', text: 'Take the last line of your Lesson 2 record.' }, bottom: { kind: 'privacy', icon: 'shield', text: 'No names or identifying details.', action: 'save' } },
      fields: [{ id: 'decided', label: 'It decided', placeholder: 'A field, a default, a screen you never asked for', maxLength: 140, multiline: true, demo: 'It sorted the list by the date each request was added', store: `${P}DECIDED`, trackingId: `${P}O4_1` }],
      saveWhenFilled: true, feedback: { saved: 'Saved. Keep it in mind: in a minute you will see which part of your brief left it open.', empty: 'Write one thing first. Not sure? A list order nobody asked for.' },
      advance: 'after-save', ground: { kind: 'half', side: 'left', size: 'narrow' }, photo: photo('assets/img/laptop-desk.jpg', '50% 50%', 'New, see assets/img/prompts/laptop-desk.txt'),
      tracking: [track(`${P}O4_1`)], sources: ['M4 L3 deck slide 2 notes (one thing the platform decided unasked, kept for slide 9)', 'M4 L2 home practice, item 4'] },
    { ...spec('O5', 'ch0', 'This page is what you leave with', 'Your specification', 'Eight answers, one page. Start by naming one idea.', [], 'Name your idea, then save',
      { tip: 'Pick one idea only. A process you mapped in Module 1 or 2 is a good one.', note: 'One idea only. Dummy data, nothing personal.',
        screen: { example: undefined, ideaField: { label: 'Your idea, in a few words', placeholder: 'For example: leave requests in one place', trackingId: `${P}O5_1` }, showAll: true },
        sources: ['M4 L3 deck slide 3 (the deliverable), slide 7 notes (the whole specification fits on one page), slide 10 (eight questions), slide 21 (choose one idea)'] }),
      tracking: [track(`${P}O5_1`)] },

    // ------------------------------------------------------------ 1 Who decides
    opener('W1', 'ch1', 1, 'Who decides', 'If you do not decide, the build tool fills the gaps by itself.', 'pointer', PH.ch1, 'M4 L3 deck slide 4'),
    { id: 'A1', chapter: 'ch1', template: 'decision', variant: 'risk', step: { verb: 'Choose', icon: 'pointer' }, ...tip('own', 'Think of the line you just wrote. Which of the five did your brief leave open?'),
      instruction: 'Which part did your brief leave open?', stage: { top: { kind: 'line', text: 'Five parts make up what you ask for. Place the line you just wrote.' } },
      options: [
        { id: 'a', label: 'Interface', sub: 'What do you see?', icon: 'explore', feedback: 'A screen or a layout you never described. The platform drew it for you.' },
        { id: 'b', label: 'Data', sub: 'What is stored?', icon: 'list', feedback: 'A field, a type or a default you never set. The platform chose it.' },
        { id: 'c', label: 'Logic', sub: 'What happens?', icon: 'lightning', feedback: 'A rule you never wrote: an order, a filter, what happens on save.' },
        { id: 'd', label: 'User', sub: 'Who is it for?', icon: 'pointer', feedback: 'It guessed who uses it and what they need to see first.' },
        { id: 'e', label: 'Feel', sub: 'What should it feel like?', icon: 'guess', feedback: 'Colours, tone, density. "Clean and calm" leaves almost all of it open.' },
      ],
      closing: 'That is not a failure of the tool. It is a decision you handed over without noticing.',
      advance: 'after-any', ground: { kind: 'darkblur', tone: 'soft' }, photo: PH.ch1,
      tracking: [{ id: `${P}A1_1`, type: 'choice', correctResponse: null, scored: false, bloom: 'Analyze', result: 'neutral' }],
      sources: ['M4 L3 deck slide 9 (five parts; "a decision you handed over without noticing") and its notes (place the example, ask which part was left open)'] },
    { id: 'A2', chapter: 'ch1', template: 'explorer', variant: 'tiles', layout: 'tiles', styles: ['four-cards'], step: { verb: 'Explore', icon: 'explore' }, ...tip('idea', 'Flip all four. They describe the same request tracker in four different ways.'),
      instruction: 'Four words that are not the same thing', lead: 'Flip each one to see it on the request tracker.', ghost: { type: 'open' }, advance: 'after-all-opened',
      tiles: [
        { n: 1, icon: 'guess', title: 'Idea', back: 'What could be built: "a request tracker".', photo: { src: 'assets/img/ch1-dusk-laptop.jpg', position: '82% 70%' } },
        { n: 2, icon: 'flag', title: 'Problem', back: 'What does not work, for someone: "we miss requests".', photo: { src: 'assets/img/ch2-requests.jpg', position: '88% 30%' } },
        { n: 3, icon: 'arrows', title: 'Value hypothesis', back: 'Why it might help: one list, so nothing gets missed.', photo: { src: 'assets/img/b4-team-table.jpg', position: '30% 45%' } },
        { n: 4, icon: 'file-check', title: 'Product', back: 'The concrete thing you build: a list and an add form.', photo: { src: 'assets/img/laptop-desk.jpg', position: '50% 55%' } },
      ],
      keyLine: 'A feature is value only if it solves a defined problem.',
      ground: { kind: 'dots' }, photo: false, tracking: [], sources: ['M4 L3 deck slide 5 (four distinctions and its foot line); the tracker lines from slides 13 and 15'] },
    { id: 'A3', chapter: 'ch1', template: 'keyParts', presentation: true, step: { verb: 'Read', icon: 'learn' }, ...tip('idea', 'A prompt is used once. The page stays true across every prompt you write.'),
      label: 'Key idea', instruction: 'A prompt is for now. A specification stays',
      parts: [
        { id: 'prompt', title: 'A prompt', text: 'What to build now. You will write many.', case: '"Add a filter by status."' },
        { id: 'spec', title: 'A specification', text: 'For whom, why, how, and what not.', case: '"Every request lands in one list."' },
        { id: 'stop', title: 'Stopping', text: 'The cheapest part of the build.', case: 'Less rebuilding.' },
      ],
      caseToggle: 'Show it on the tracker', caseLabel: 'Tracker', ground: { kind: 'darkblur' }, photo: PH.ch1, tracking: [],
      sources: ['M4 L3 deck slide 6 (prompt, specification, "stopping is not a delay") and slide 7 (more precision, less rebuilding, easier to test)'] },
    { id: 'A4', chapter: 'ch1', template: 'decision', variant: 'rounds', layout: 'wide', step: { verb: 'Choose', icon: 'pointer' }, ...tip('practice', 'Ask: will this line still be true after the next prompt?'),
      instruction: 'On the page, or in a prompt?', context: 'Three lines about the request tracker',
      rules: { label: 'Where does each line belong?', items: ['On the page', 'In a prompt'] },
      options: [{ id: 'a', label: 'On the page', icon: 'file-check', sub: 'A decision that stays true' }, { id: 'b', label: 'In a prompt', icon: 'lightning', sub: 'A task for right now' }],
      rounds: [
        { id: 'r1', badge: 'Line 1', line: 'The user is a team member who needs one place for every request.', correct: 'a', trackingId: `${P}A4_1`, feedback: { a: 'Who it is for stays true for the whole product.', b: 'Not a task for now: who it is for stays true across every prompt.' } },
        { id: 'r2', badge: 'Line 2', line: 'Now add a Save button to the form.', correct: 'b', trackingId: `${P}A4_2`, feedback: { a: 'This is one task for this moment. It goes in a prompt.', b: 'One task, handed over now, used once.' } },
        { id: 'r3', badge: 'Line 3', line: 'Not in this version: notifications and sharing.', correct: 'a', trackingId: `${P}A4_3`, feedback: { a: 'What not to build is a decision of the product. It stays.', b: 'A boundary is decided once and holds for every prompt. It belongs on the page.' } },
      ],
      advance: 'after-all-rounds', ground: { kind: 'dots' }, photo: false,
      tracking: [choice(`${P}A4_1`, 'a'), choice(`${P}A4_2`, 'b'), choice(`${P}A4_3`, 'a')], taughtBy: 'A3', sources: ['M4 L3 deck slide 6; items written from its two definitions (MAT-09)'] },

    // ------------------------------------------------------------ 2 Problem first
    opener('W2', 'ch2', 2, 'Problem first', 'A good problem comes before a good idea.', 'flag', PH.ch2, 'M4 L3 deck slide 8 (the foot line)'),
    { id: 'B1', chapter: 'ch2', template: 'explorer', variant: 'tiles', layout: 'tiles', styles: ['four-cards'], step: { verb: 'Explore', icon: 'explore' }, ...tip('idea', 'Three questions about the person come before any word about the solution.'),
      instruction: 'Do not jump straight to features', lead: 'Open them in order. The solution comes last.', ghost: { type: 'open' }, advance: 'after-all-opened', ordered: true,
      tiles: [
        { n: 1, icon: 'pointer', title: 'Who', back: 'Who exactly is the person.', photo: { src: 'assets/img/b4-team-table.jpg', position: '74% 38%' } },
        { n: 2, icon: 'flag', title: 'What hurts', back: 'What does not work for them today.', photo: { src: 'assets/img/ch2-requests.jpg', position: '70% 78%' } },
        { n: 3, icon: 'arrows', title: 'What changes', back: 'Which outcome they need.', photo: { src: 'assets/img/ch3-list.jpg', position: '85% 50%' } },
        { n: 4, icon: 'file-check', title: 'Only then', back: 'You start talking about a solution.', photo: { src: 'assets/img/page-desk.jpg', position: '55% 45%' } },
      ],
      keyLine: 'The same move as Module 2, one level down: one process, one user, one product.',
      ground: { kind: 'darkblur' }, photo: PH.ch2, tracking: [], sources: ['M4 L3 deck slide 8 (the problem space; the Module 2 link)'] },
    single('B3', 'ch2', 'Who exactly is the tracker for?', 'Question 1. Not everyone: one central person, in their situation.', [
      ['Everyone in the company', false, 'Everyone is nobody. You cannot name a problem for "everyone".'],
      ['Team leads', false, 'A job title is a start. Push once more: in which situation?'],
      ['A team member who gets requests in chat, by email and at the desk, and has to keep track of them', true, 'One person, and how they cope today. Now you can name their problem.'],
    ], PH.ch2, null, 'M4 L3 deck slide 12 (one central person: situation, context, goal) and its notes (a job title first; push for a situation)', 'one central person'),
    { id: 'B4', chapter: 'ch2', template: 'voices', step: { verb: 'Sort', icon: 'sort' }, ...tip('practice', 'Does the line name a thing to build, or a moment where something goes wrong?'),
      instruction: 'Listen: a product, or a moment?', ground: { kind: 'full' }, photo: PH.team,
      people: [
        { id: 'maya', name: 'Maya', role: 'Team member', tag: [200, 404], head: [262, 268], ring: 150 },
        { id: 'priya', name: 'Priya', role: 'Team member', tag: [376, 396], head: [436, 300], ring: 130 },
        { id: 'tom', name: 'Tom', role: 'Team member', tag: [838, 372], head: [896, 284], ring: 130 },
        { id: 'lucas', name: 'Lucas', role: 'Team member', tag: [1066, 424], head: [1122, 276], ring: 170 },
      ],
      lines: [
        { who: 'maya', text: 'We need a request-management app.', role: 'product', bubble: [300, 84], tail: 120, audio: 'assets/audio/b4/b4-1-maya.mp3', feedback: { correct: 'It names a thing to build, not what goes wrong.', wrong: 'It names an app. Nothing in it says what goes wrong.' } },
        { who: 'priya', text: 'We miss requests because there is no single place that collects what the team has to handle.', role: 'moment', bubble: [470, 70], tail: 90, audio: 'assets/audio/b4/b4-2-priya.mp3', feedback: { correct: 'A situation: something goes wrong, and you know why.', wrong: 'No product is named here. It describes what goes wrong.' } },
        { who: 'tom', text: 'A dashboard with filters would sort this out.', role: 'product', bubble: [520, 96], tail: 420, audio: 'assets/audio/b4/b4-3-tom.mp3', feedback: { correct: 'A feature. It still does not say what the problem is.', wrong: 'A dashboard is a feature, not a moment where something goes wrong.' } },
        { who: 'lucas', text: 'Last week two of us answered the same request, and another one got no answer at all.', role: 'moment', bubble: [690, 60], tail: 430, audio: 'assets/audio/b4/b4-4-lucas.mp3', feedback: { correct: 'A real moment where something went wrong.', wrong: 'Nothing to build is named. It is a moment where something went wrong.' } },
      ],
      roles: { product: 'Names a product', moment: 'Names a moment' }, nextVoice: 'Next voice', pitchButton: 'To the problem statement',
      pitch: { instruction: 'Choose whose line goes on the page', before: 'The line that tells you what to build and what to leave out is', mid: '\'s. The line that names only a product is', after: '\'s.',
        blanks: [{ id: 'page', answer: 'priya', label: 'On the page' }, { id: 'weak', answer: 'maya', label: 'Only a product' }],
        feedback: { correct: 'The precise version names a moment where something goes wrong.', wrong: 'Priya\'s line names the moment and its cause. Maya\'s names only a product.' },
        note: 'The problem describes a situation, not a feature.' },
      tracking: [{ id: `${P}B4_1`, type: 'matching', correctResponse: '', scored: true, bloom: 'Understand', result: 'graded', key: '1.product,2.moment,3.product,4.moment' },
        { id: `${P}B4_2`, type: 'choice', correctResponse: '', scored: false, bloom: 'Apply', result: 'graded', key: 'priya,maya' }],
      taughtBy: 'B1', sources: ['M4 L3 deck slide 13 (weak and precise description; "a situation, not a feature") and its notes (the room rewrites statements out loud)', 'Lines 3 and 4 and the four first names: written for the lesson (BOARD, an addition shown to Noy)'] },

    // ------------------------------------------------------------ 3 One scenario
    opener('W3', 'ch3', 3, 'One scenario', 'One short story beats ten features.', 'arrows', PH.ch3, 'M4 L3 deck slide 14'),
    film('C1', 'ch3', 'one request, start to finish', 'One request, start to finish', 'C1', 61, '1:01', [
      ['0:04', 'A small team handles requests all day. They arrive in chat, by email, and at someone\'s desk.'], ['0:11', 'No single place collects them, so some get missed.'],
      ['0:14', 'That is the before. What has to change is this: every request lands in one list.'], ['0:21', 'Now comes the main scenario, once, from start to finish.'],
      ['0:25', 'A team member opens the request list. The list is a view.'], ['0:30', 'They click Add request. The button is a component.'],
      ['0:34', 'They fill in the required fields and save. Saving is an action.'], ['0:39', 'The request appears in the list.'],
      ['0:42', 'And the next morning, this is where they look first.'], ['0:45', 'One short story beats ten features.'], ['0:49', 'A second main scenario would mean the prioritising has not happened yet.'],
    ], 'M4 L3 deck slides 13, 14, 17 (planning/films.md, film 1)'),
    single('C3', 'ch3', 'A room-booking tool. You can keep one scenario', 'If the other two were impossible, which one would you keep?', [
      ['See which rooms are busiest this month', false, 'Useful later. With no bookings in it, there is nothing to see.'],
      ['Get a reminder before the meeting', false, 'A reminder needs bookings first. It supports the story, it is not the story.'],
      ['Book a room and see the booking in the list', true, 'This is the story the product exists for. The rest can wait.'],
    ], PH.ch3, 'C1', 'M4 L3 deck slide 14 (one main scenario) and its notes ("which one would they keep if the other two were impossible")'),
    spec('C4', 'ch3', 'Write what changes, and your one scenario', 'Your idea, questions 3 and 4', 'More than one scenario means you have not prioritised yet.', [3, 4], 'Write both answers, then save',
      { tip: 'Question 4 is one story, start to finish: the user comes in, does one thing, gets value.', sources: ['M4 L3 deck slide 14 (outcome and one main scenario)'] }),
    spec('C6', 'ch3', 'Write your minimum, and what the user does', 'Your idea, questions 5 and 6', 'Say what is outside this version too. That is a decision.', [5, 6], 'Write both answers, then save',
      { tip: 'In answer 5 write what this version cannot do without, then what is outside it.', sources: ['M4 L3 deck slides 16 (the MVP; out of scope is a decision) and 17 (screens and actions)'] }),

    // ------------------------------------------------------------ 4 Data and checks
    opener('W4', 'ch4', 4, 'Data and checks', 'A product is judged when things do not go to plan.', 'check', PH.ch4, 'M4 L3 deck slide 19'),
    spec('D2', 'ch4', 'Write your data: the thing, and its fields', 'Your idea, question 7', 'For each field: its type, required or not, its default.', [7], 'Write your answer, then save',
      { tip: 'Name the one thing you track. Then each field with its type, whether it is required, and its default.', sources: ['M4 L3 deck slide 18 (entity, fields; type, required, default)'] }),
    spec('D5', 'ch4', 'Write checks you can answer yes or no', 'Your idea, question 8', '"Works well" cannot be checked. "Cannot be saved without a name" can.', [8], 'Write your checks, then save',
      { tip: 'Three to five checks, each a yes or a no. Add one for when things go wrong.', sources: ['M4 L3 deck slide 19 (a good criterion gets a yes or a no; edge cases)', 'Practice page eai-m4l3-class task 04 (its two examples)'] }),
    { id: 'D6', chapter: 'ch4', template: 'flags', variant: 'map', layout: 'flags', step: { verb: 'Mark', icon: 'flag' }, ...tip('practice', 'Read each answer against its own question: a situation? one scenario? only what cannot wait?'),
      instruction: 'Flag the three answers that fail', lead: 'Three answers on this page fail. Click a card to flag it.', context: 'Someone else\'s page: an inquiry tracker for a small shop',
      dragHelp: 'helpFields', flagLabel: 'Fails', flags: [{ id: 'f1' }, { id: 'f2' }, { id: 'f3' }],
      map: [
        { n: 1, title: 'Who', text: 'A shop owner who answers inquiries between customers', correct: false, feedback: 'One person, in their situation. It holds.' },
        { n: 2, title: 'Problem', text: 'An inquiry-management app', correct: true, feedback: 'A headline, not a situation. Go back one question: who, and what goes wrong?' },
        { n: 3, title: 'Change', text: 'No open inquiry is left without an answer', correct: false, feedback: 'It says what has to be different. It holds.' },
        { n: 4, title: 'Scenario', text: 'Add an inquiry. Also send reminders. Also sync with email', correct: true, feedback: 'Three scenarios: the prioritising has not happened yet.' },
        { n: 5, title: 'Minimum', text: 'The form, the list, reminders, email sync and reports', correct: true, feedback: 'A minimum that is too wide: "build everything", neatly phrased.' },
        { n: 6, title: 'See and do', text: 'Open list, Add inquiry, fill the fields, Save', correct: false, feedback: 'The main scenario as screens and actions. It holds.' },
        { n: 7, title: 'Information', text: 'An inquiry: subject, date, status', correct: false, feedback: 'One thing and its fields. It holds.' },
        { n: 8, title: 'Checks', text: 'An inquiry can be added. It appears in the open list', correct: false, feedback: 'Two checks you can answer yes or no. It holds.' },
      ],
      feedbackCorrect: 'All three have the same cure: go back one question and answer it properly.',
      advance: 'after-all-placed', ground: { kind: 'darkblur' }, photo: PH.ch4,
      tracking: [{ id: `${P}D6_1`, type: 'choice', correctResponse: '2,4,5', multiple: true, scored: true, bloom: 'Analyze', result: 'graded' }],
      taughtBy: 'C5', sources: ['M4 L3 deck slide 20 (three failures, one cure)', 'The page: written for the lesson on the Hebrew source deck\'s second example, inquiry tracking in a small business (an addition shown to Noy)'] },

    // ------------------------------------------------------------ 5 Spec to build
    opener('W5', 'ch5', 5, 'Spec to build', 'Do not compress the whole project into one giant prompt.', 'lightning', PH.ch5, 'M4 L3 deck slide 22'),
    film('E2', 'ch5', 'five rounds, five checks', 'Five rounds, five checks', 'E2', 67.6, '1:08', [
      ['0:04', 'The specification is written, and now the build begins. It does not happen in one giant prompt.'], ['0:11', 'Round one is the basic structure, with one prompt.'], ['0:15', 'Then comes one check. Is the structure there?'],
      ['0:19', 'Round two is the form and the save. Check it. Does a request really save?'], ['0:25', 'Round three is the list and the empty state. Check both.'],
      ['0:30', 'Round four is the acceptance checks, criterion by criterion.'], ['0:34', 'When a check fails, record the gap, fix one change, and test again.'],
      ['0:40', 'Why only one? If you change three things and the result improves, you do not know which one did it, and you cannot repeat it.'],
      ['0:49', 'One change, one check, one conclusion.'], ['0:53', 'Only then comes round five, the extensions.'], ['0:57', 'A round you can check is worth more than a leap you cannot.'],
    ], 'M4 L3 deck slides 22, 25, 26 (planning/films.md, film 2)'),
    single('E4', 'ch5', 'You sent two changes together. The check still fails', 'What do you do next?', [
      ['Send a third change on top', false, 'Now three changes are mixed. You know even less about what each one does.'],
      ['Go back, send one change, then test', true, 'One change, one check. Now a result tells you something.'],
      ['Move on to the extensions', false, 'A failed check stays open. Extensions come only after the core passes.'],
    ], PH.ch5, 'E2', 'M4 L3 deck slide 26 (why one change at a time)'),
    { id: 'E5', chapter: 'ch5', template: 'keyParts', presentation: true, step: { verb: 'Read', icon: 'learn' }, ...tip('idea', 'Swap the tracker for any small product: the eight questions stay the same.'),
      label: 'Another product', instruction: 'The same eight questions on a personal task list',
      parts: [
        { id: 'problem', title: 'The problem', text: 'Someone misses what they meant to do.', case: 'No single place collects it.' },
        { id: 'core', title: 'The core', text: 'Creating a task, and viewing it.', case: 'As in the tracker.' },
        { id: 'not', title: 'Not now', text: 'Notifications, sharing, a calendar link.', case: 'The same three.' },
      ],
      caseToggle: 'Compare with the tracker', caseLabel: 'Tracker', ground: { kind: 'darkblur', tone: 'soft' }, photo: PH.ch5, tracking: [],
      sources: ['M4 L3 deck slide 27 (the transfer: a personal task list; the frame does not depend on the tool or the type of application)'] },

    // ------------------------------------------------------------ 6 Your pack
    opener('W6', 'ch6', 6, 'Your pack', 'One pack, one page. Then you build the core.', 'file-check', PH.ch6, 'M4 L3 deck slide 29'),
    { id: 'F1', chapter: 'ch6', template: 'ownPrompt', step: { verb: 'Write', icon: 'write' }, ...tip('own', 'Read the three blocks. Fix a word if you need to, then copy the prompt for your build.'),
      instruction: 'Your first prompt, from your own page', context: 'Your specification', lead: 'Three blocks, built from your answers. Copy it for your build.',
      blocks: [
        { id: 'context', name: 'Context', rows: [{ label: 'The user:', q: 1 }, { label: 'The problem:', q: 2 }] },
        { id: 'structure', name: 'Structure', rows: [{ label: 'What the user sees and does:', q: 6 }, { label: 'The information:', q: 7 }] },
        { id: 'boundaries', name: 'Boundaries', rows: [{ label: 'Build only this:', q: 5 }], end: 'Use dummy data only.' },
      ],
      opening: 'Build a small application for this idea:', empty: 'Not written yet', copy: 'Copy the prompt', copied: 'Copied. Paste it into your build platform.', need: 'Copy your prompt',
      ground: { kind: 'dots' }, photo: false, tracking: [track(`${P}F1_1`)], sources: ['M4 L3 deck slide 24 (the first prompt: context, structure, boundaries; core only)'] },
    { id: 'F2', chapter: 'ch6', template: 'coachReview', step: { verb: 'Review', icon: 'list' }, ...tip('own', 'Ask me to go over your page. I will ask, you decide.'),
      instruction: 'Your review partner is the coach', context: 'Your page, before you build',
      button: 'Review my page with the coach', or: 'No coach here? Check the same three points yourself:',
      rows: [
        { id: 'q1', text: 'Is there exactly one main scenario?', trackingId: `${P}F2_1`, fix: 'C4', fixLabel: 'Open answers 3 and 4' },
        { id: 'q2', text: 'Does every field have a type, required or not, and a default?', trackingId: `${P}F2_2`, fix: 'D2', fixLabel: 'Open answer 7' },
        { id: 'q3', text: 'Can every check be answered yes or no?', trackingId: `${P}F2_3`, fix: 'D5', fixLabel: 'Open answer 8' },
      ],
      need: 'Review with the coach, or answer all three', ground: { kind: 'darkblur', tone: 'soft' }, photo: PH.ch6,
      tracking: [1, 2, 3].map((n) => ({ id: `${P}F2_${n}`, type: 'choice', correctResponse: null, scored: false, bloom: 'Evaluate', result: 'neutral' })),
      sources: ['M4 L3 deck slide 28 notes (the trainer audits three things; "the partner running the criteria is the part that teaches")', 'COA-07: the coach takes the partner\'s seat'] },
    { id: 'F4', chapter: 'ch6', template: 'packPage', step: { verb: 'Finish', icon: 'file-check' }, ...tip('own', 'Copy your page first. The home practice has a box for each part.'),
      instruction: 'Your home practice: build the core', context: 'Your page is ready', lead: 'Copy your page, then open the home practice.',
      steps: ['Paste your specification and your checks.', 'Build the core only, one round at a time.', 'Check the result, criterion by criterion.', 'Name one thing the platform decided for you.'],
      copy: 'Copy my page', copied: 'Copied', open: 'Open the home practice', empty: 'Not written yet', note: 'Hand it in there as a PDF, before the next lesson. Keep the build small. Dummy data only.',
      need: 'Open the home practice', ground: { kind: 'dots' }, photo: false,
      tracking: [], sources: ['M4 L3 deck slide 29 (the pack: six lines; one main scenario and a handful of build rounds; dummy data)', 'Home practice page eai-m4l3-home (four tasks, Save as PDF)'] },
    { id: 'F5', chapter: 'ch6', template: 'keyParts', presentation: true, step: { verb: 'Read', icon: 'learn' }, ...tip('idea', 'Need, specification, build, test, fix, extend. Say the cycle once before you close.'),
      label: 'What you take with you', instruction: 'We do not plan everything. We do not build blind',
      parts: [
        { id: 'q', title: 'Eight questions', text: 'Together, the specification.', case: 'Need, specification.' },
        { id: 'b', title: 'Specification to build', text: 'The page is the truth. The prompt is the task.', case: 'Build.' },
        { id: 't', title: 'Test against the page', text: 'One criterion, one change at a time.', case: 'Test, fix, extend.' },
      ],
      caseToggle: 'Show the cycle', caseLabel: 'Cycle', ground: { kind: 'darkblur' }, photo: COVER, tracking: [],
      sources: ['M4 L3 deck slide 30 (the three cards, the cycle, the closing line)'] },
    { id: 'R1', chapter: 'ch6', template: 'result', presentation: true, step: { verb: 'Finish', icon: 'finish' }, ...tip('idea', 'Your score comes from the scored questions along the lesson. Review any chapter listed here.'),
      instruction: 'You got {x} of {n} right', passNote: 'Your score: {p} of 100. Pass mark: {pass}.', ringAlt: 'Your score: {p} of 100', reviewLabel: 'Review Chapter {n}',
      passed: { chip: 'Passed', text: 'You can tell a decision from a guess, and check a build against it.' }, notPassed: { chip: 'Not passed', text: 'Look again at what you missed before you build.' },
      ground: { kind: 'darkblur', tone: 'soft' }, photo: PH.ch6, tracking: [], sources: ['SCO-01 to SCO-03'] },
    { id: 'END', chapter: 'ch6', template: 'end', step: { verb: 'Finish', icon: 'finish' }, presentation: true, ...tip('hello', 'Take your page to the home practice, and build the core.'),
      instruction: 'Lesson complete', accent: 'complete', sub: 'Now build the core, and check it against your own page.',
      passed: { chip: 'Passed' }, notPassed: { chip: 'Not passed' }, advance: 'none', tracking: [], next: 'Your home practice: build the core and compare it with your checks.', photo: COVER,
      sources: ['M4 L3 deck slide 30 (the closing line), slide 29 (the homework)'] },
  ];
  const order = {
    ch0: ['O1', 'O2', 'O3', 'O4', 'O5'], ch1: ['W1', 'A1', 'A2', 'A3', 'A4'], ch2: ['W2', 'B3', 'B1', 'B4', 'B5'],
    ch3: ['W3', 'C1', 'C3', 'C4', 'C2', 'C5', 'C6'], ch4: ['W4', 'D1', 'D2', 'D6', 'D5'], ch5: ['W5', 'E1', 'E2', 'E4', 'E3', 'E5'], ch6: ['W6', 'F1', 'F2', 'F4', 'F5', 'R1', 'END'],
  };
  const titles = { ch0: 'Opening', ch1: 'Who decides', ch2: 'Problem first', ch3: 'One scenario', ch4: 'Data and checks', ch5: 'Spec to build', ch6: 'Your pack' };
  const photos = { ch0: COVER, ch1: PH.ch1, ch2: PH.ch2, ch3: PH.ch3, ch4: PH.ch4, ch5: PH.ch5, ch6: PH.ch6 };
  const chapters = Object.keys(order).map((id, n) => ({ id, n, title: titles[id], photo: photos[id], screens: order[id], inSlice: true, pauseMarker: null }));
  return { screens, chapters };
}
