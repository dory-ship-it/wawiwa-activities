// kit 0.3.15 (Noy, 14 Dec 2026: the top bar's steps "should say clearly what you do at each stage": Read, Learn, Watch;
// not "Done?", a question mark, or a name of the part): a step is an ACTION, from one list, each with one fixed icon.
// The list may grow with more action words (the lessons manager adds them here), never with words that name a part of one
// lesson. A screen takes its type's action by default; a lesson's own `step.verb` is used only when it is on the list.
// Consecutive screens with the same action are one step.
// (no icon is a question mark: Noy, 14 Dec 2026)
export const STEP_VERBS = {
  Start: 'start', Read: 'learn', Learn: 'learn', Watch: 'watch', Listen: 'volume', Explore: 'explore',
  Sort: 'sort', Match: 'lanes', Compare: 'lanes', Choose: 'pointer', Decide: 'target', Guess: 'guess',
  Write: 'write', Sketch: 'sketch', Label: 'label', Mark: 'flag', Spot: 'search', Play: 'lightning',
  Practice: 'hand', Try: 'hand', Plan: 'stairs', Build: 'wrench', Calculate: 'gauge', Rate: 'gauge',
  Map: 'map', Review: 'list', Reflect: 'lightbulb', Workbook: 'workbook', Homework: 'file-check',
  Check: 'check', Finish: 'finish',
};
// each kit type's action (a lesson's own type: its step.verb if on the list, else Practice)
const BY_TYPE = {
  title: 'Start', moduleMap: 'Start', goals: 'Read',
  opener: 'Read', concept: 'Read', keyParts: 'Read', keyColumns: 'Read', stages: 'Read', twoCols: 'Read',
  infographic: 'Read', closing: 'Read', deliverable: 'Read',
  video: 'Watch', podcastStage: 'Listen', podcast: 'Listen', voices: 'Listen', call: 'Listen',
  explorer: 'Explore', questionTiles: 'Explore', questionCards: 'Explore', dimensionMap: 'Explore', openTable: 'Explore',
  bring: 'Explore', revealTable: 'Explore', revealGame: 'Play',
  sortDeck: 'Sort', bpmn: 'Label', flags: 'Mark', highlight: 'Mark', spotCard: 'Spot',
  decision: 'Choose', warmup: 'Guess', quiz: 'Choose', client: 'Choose', dataTable: 'Choose', poll: 'Choose', caseFile: 'Choose',
  gauge: 'Rate', funnelCalc: 'Calculate', builder: 'Plan', checklist: 'Review',
  input: 'Write', handoff: 'Write', caseCard: 'Write',
  workbookStop: 'Workbook', homeStop: 'Homework',
  check: 'Check', result: 'Finish', end: 'Finish',
};
const norm = (v) => Object.keys(STEP_VERBS).find((k) => k.toLowerCase() === String(v || '').trim().toLowerCase()) || null;
export const isStepVerb = (v) => !!norm(v);
// { verb, icon, join } for a screen
export function stepOf(screen) {
  const own = norm(screen?.step?.verb);
  const type = screen?.template === 'revealGame' && screen?.mechanic === 'memory' ? 'Match'
    : screen?.template === 'handoff' && screen?.variant ? 'Workbook' : BY_TYPE[screen?.template];
  const verb = own || type || 'Practice';
  return { verb, icon: STEP_VERBS[verb], join: !!screen?.step?.join };
}
