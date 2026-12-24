// The eight audit prompts (C2, C5, C6). UX and Final polish: M4 L4 deck slides 15 and 27, word for word (FACTS 4).
// The other six: translated from the course's own source lesson (planning/_neighbours-notes.md 2.1 to 2.7), with the
// English deck's words: severity blocking / damaging / cosmetic, "handover" for Demo Day, the language your organisation uses.
export const AUDITS = [
  { id: 'flow', name: 'User flow', when: 'Before you fix single screens.', prompt: [
    'Map all the screens and the moves between them. Do not change any code.',
    'For the main process [describe it]:',
    '1. Write the happy path, step by step.\n2. Find missing alternative paths, error paths and edge cases.\n3. Find screens with no way out, or with no clear next step.\n4. Check: zero items, a large number of items, Back, two open tabs, and two people editing at once.',
    'Show a table: step, state, problem, severity, smallest change. Stop and wait for my approval.'] },
  { id: 'ux', name: 'UX', when: 'When a screen feels wrong and you cannot say why.', prompt: [
    'Run a UX audit of this screen. Do not change any code.',
    'Identify problems in visual hierarchy, navigation, cognitive load, consistency, feedback and microcopy. For each problem report:',
    '- what the problem is, and exactly where it is\n- why it hurts the user, in one sentence\n- severity: blocking / damaging / cosmetic\n- the smallest change that would resolve it',
    'Sort by severity. Do not touch anything I did not ask you to review.',
    'Stop and wait for my approval before making any change.'] },
  { id: 'system', name: 'Design system', when: 'After several rounds of building.', prompt: [
    'Scan the project. Do not change any code.',
    'Check: colours, typography, spacing, corner radius, shadows, buttons and components.',
    '- For each one, show every value in use and how many times it appears.\n- Mark values that are almost the same, and exceptions to the main pattern.\n- Propose a minimal design system from the most common values.',
    'Show a table: existing value, recommended value, impact, risk. Stop and wait for my approval.'] },
  { id: 'responsive', name: 'Responsive', when: 'Before handover, and after a big change of layout.', prompt: [
    'Check every screen at these widths: 360, 390, 430, 768, 1024, 1280 and 1920. Do not change any code.',
    'Report on:',
    '- sideways scrolling, cut text and images that spill out\n- anything clickable that is smaller than 44 x 44\n- tables, dialogs and navigation that break\n- actions that appear only on hover\n- fixed widths or heights that stop the screen from adapting',
    'Show a table: width, screen, problem, severity, smallest change. Stop and wait for my approval.'] },
  { id: 'language', name: 'Language', when: 'Before people use the tool in another language.', prompt: [
    'Check that the tool fully supports the language your organisation uses, and its direction. Do not change any code.',
    'Check: side menu, navigation, tables, forms, dialogs and breadcrumbs.',
    '1. Are the language and the direction set correctly?\n2. Find everything fixed to left or right, and propose settings that follow the language.\n3. Check icons that point: which must be mirrored, and which must not.\n4. Check numbers, dates and text that mixes two languages.\n5. Mark the fields that always run left to right: email, web address, phone and password.',
    'Show a table: blocking / damaging / cosmetic. Stop and wait for my approval.'] },
  { id: 'states', name: 'States', when: 'On every screen with data, and every form.', prompt: [
    'Go through every screen that shows data or holds a form. Do not change any code.',
    'Build a table: every row is a screen, every column is a state: loading, empty, error, success, validation and confirmation.',
    '- For each cell mark: present, missing, or present but poor.\n- Note empty states with no guidance, errors in technical language, and actions that cannot be undone and ask nothing first.',
    'Sort by severity and by effect on the main process. Stop and wait for my approval.'] },
  { id: 'microcopy', name: 'Microcopy', when: 'When the words sound generic or technical.', prompt: [
    'Collect every text the user sees. Do not change any code.',
    'Check: buttons, headings, labels, hints inside fields, errors, success messages, empty states and tooltips.',
    '- Mark text left in another language.\n- Mark errors that are technical, or that blame the user.\n- Mark unnatural wording, and one thing with two names.',
    'Show a table with better wording for each one. Stop and wait for my approval.'] },
  { id: 'polish', name: 'Final polish', when: 'Last, before handover.', prompt: [
    'Run a final audit of the whole product. Do not change any code.',
    'Check: design system, buttons, components, icons, typography, responsive behaviour, language and direction, states, forms, microcopy, page title, link preview, favicon, error page, first-run experience, accessibility, performance and privacy signals.',
    'For each category report a score out of five, the three most serious findings, and the effort to fix each one.',
    'Then list the ten actions with the highest impact for the effort involved. Mark which must be fixed before handover and which can wait.',
    'Stop and wait for my approval.'] },
];
