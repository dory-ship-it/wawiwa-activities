#!/usr/bin/env python3
"""Parity check (the gate): Talia's Mission Guide against this lesson's content, both ways.

  1. Nothing lost, order kept: every text node of the source page, in the source's order, is found in the content
     in the same order (word for word; only runs of white space are folded). Her prompts and verbatim replies are also
     compared character for character, line breaks included.
  2. Nothing added: every learner string in the content is one of the source's text nodes, one of the lines of her
     page's script, a string put together from those by a stated rule (a heading repeated on the next screen of the same
     part, a file name on its button, "Mission 3 of 9"), or a kit interface string (content.ui).
  3. Her numbers and keys: the right option of every question, the six counts, the class of every sort row.

It reads the source page with its own parser (it shares no code with planning/build-content.py) and walks the content
by an explicit list of fields; a field it does not know stops the run, so new text cannot slip in unseen.

Run from the lesson folder:  python3 tests/parity.py     writes PARITY-REPORT.md, exits 1 on any miss.
"""
import json, os, re, sys, datetime
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.dirname(HERE)
SRC = os.path.normpath(os.path.join(LESSON, '..', 'ai-in-data-l04-mission-guide', 'index.html'))
ORIGINAL = '/Volumes/WawiwaPRO-G40/Wawiwa/Claude Wawiwa/Curriculum/Slide Decks/ENAIFORDATA/_LATEST FROM PRODUCTION/AI in Data Course/Lesson_04/1-Student/EN-AI4D-04-Mission-Guide.html'
CONTENT = json.load(open(os.path.join(LESSON, 'content', 'l04.json'), encoding='utf-8'))
REPORT = os.path.join(LESSON, 'PARITY-REPORT.md')

# Talia's answers (her email of 5 Dec 2026, approved by Dor 6 Dec). Kept here apart from the builder's copy, so the gate
# checks the builder rather than trusting it.
#   APPROVED_B: three of her lines that say "below", changed in version B only (the box and the prompt are not below
#     there; in version A they are, so her page keeps her words).
#   APPROVED_A: her page itself (version A and so version B): the characters <b> and </b> taken out of the M9 card.
#   ADDED: her line where the Capstone workbook would have had a button (no link: a Rise page has no stable address).
APPROVED_B = [
    ('Type your six counts below to check them.', 'Type your six counts in the box to check them.'),
    ('Paste them into the prompt below and send it. Do not paste real rows.', 'Paste them into the prompt on the next screen and send it. Do not paste real rows.'),
    (' of 6 match. Read the reason under each row, then read the Learn cards below.', ' of 6 match. Read the reason under each row, then read the Learn cards on the next screen.'),
]
APPROVED_A = [
    ('Write your answer in the Snag_Log tab of <b>EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx</b>.', 'Write your answer in the Snag_Log tab of EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx.'),
]
ADDED = {'EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx': ['Keep working in the Capstone Workbook you started in Lesson 2.', 'It is on the Capstone page of this course.']}


def fold(s):
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------ the source: text nodes in order
class Source(HTMLParser):
    """Every text node of <body>, in order, with the chain of classes it sits in. Script and style are kept apart."""
    VOID = {'input', 'br', 'img', 'meta', 'link', 'hr'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.nodes, self.buf, self.script, self.pres, self.attrs = [], [], '', '', [], []

    def flush(self):
        if self.buf:
            self.nodes.append((self.buf, [t for t, _ in self.stack], ' '.join(c for _, c in self.stack)))
            self.buf = ''

    def handle_starttag(self, tag, attrs):
        self.flush()
        a = dict(attrs)
        self.attrs.append((tag, a))
        if tag not in self.VOID:
            self.stack.append((tag, (a.get('class') or '') + (' #' + a['id'] if a.get('id') else '')))

    def handle_startendtag(self, tag, attrs):
        self.flush()
        self.attrs.append((tag, dict(attrs)))

    def handle_endtag(self, tag):
        self.flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        tags = [t for t, _ in self.stack]
        if 'script' in tags:
            self.script += data
        elif 'style' in tags or 'body' not in tags:
            return
        else:
            self.buf += data


def read_source(path):
    s = Source()
    s.feed(open(path, encoding='utf-8').read())
    s.flush()
    return s


src = read_source(SRC)
# the source's own navigation: replaced by the kit's bar, menu, Previous and Next (listed in the report, not carried)
CHROME = ('pill', 'cnav', 'pager')
html_atoms, chrome, pre_texts = [], [], []
for text, tags, classes in src.nodes:
    if 'pre' in tags:
        pre_texts.append(text)
    t = fold(text)
    if not t:
        continue
    if any(re.search(r'(^| )%s( |$)' % c, classes) for c in CHROME):
        chrome.append(t)
    else:
        html_atoms.append(t)

approved_hits = {}
for old, new in APPROVED_B:
    if old in html_atoms:
        approved_hits[old] = html_atoms.count(old)
        html_atoms = [new if t == old else t for t in html_atoms]

# her script: the lines it writes on the page
js = src.script
SORT = json.loads(re.search(r'var SORT=(\[\[.*?\]\]),CLASSES=', js, re.S).group(1))
CLASSES = json.loads(re.search(r'CLASSES=(\[.*?\]);', js, re.S).group(1))
js_literals = [m.group(1) or m.group(2) or '' for m in re.finditer(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", js[js.index('(function(){'):])]
js_text = [l for l in js_literals if re.search(r'[A-Za-z]{2}', l) and re.search(r'[ .]', l) or l in ('Copied',)]
alt_texts = [a['aria-label'] for t, a in src.attrs if t == 'svg' and a.get('aria-label')]
answers_src = [a['data-a'] for t, a in src.attrs if t == 'input' and 'data-a' in a]
fixed_src = [a['value'] for t, a in src.attrs if t == 'input' and 'disabled' in a]
correct_src = [int(a['data-correct']) for t, a in src.attrs if 'data-correct' in a]

# ------------------------------------------------------------------ the content: learner strings in display order
problems, notes = [], []
atoms = []  # (text, origin, where)   origin: html | js | derived | repeat


def put(text, origin, where):
    if text is None:
        return
    t = fold(str(text))
    if t:
        atoms.append((t, origin, where))


def runs(r, where):
    if isinstance(r, str):
        put(r, 'html', where)
    else:
        for x in r:
            unknown(x, {'t', 'b', 'i', 'ladder'}, where + ' run')
            put(x['t'], 'html', where)


def unknown(obj, known, where):
    extra = set(obj) - known
    if extra:
        problems.append('%s: field(s) the parity check does not know: %s' % (where, ', '.join(sorted(extra))))


G = CONTENT['guide']
sort_classes = []
notes_seen = []
# Her sorting board is hers again (Talia, 5 Dec 2026), so every line of it is carried: none is left out.
if CONTENT.get('sortNotShown'):
    problems.append('content.sortNotShown is back: her sorting board must show all its lines (Talia, 5 Dec 2026)')
content_pres, content_answers, content_fixed, content_correct, content_sort = [], [], [], [], []
file_buttons, repeats = [], []


def block(b, where):
    t = b['type']
    w = '%s %s' % (where, t)
    if t in ('p', 'rule'):
        unknown(b, {'type', 'text', 'kind', 'k'}, w)
        runs(b['text'], w)
    elif t == 'foot':
        unknown(b, {'type', 'text', 'k'}, w)
        put(b['text'], 'html', w)
    elif t == 'list':
        unknown(b, {'type', 'ordered', 'steps', 'items', 'k'}, w)
        for i in b['items']:
            runs(i, w)
    elif t == 'table':
        unknown(b, {'type', 'head', 'rows', 'k'}, w)
        for row in [b['head']] + b['rows']:
            for c in row:
                put(c, 'html', w)
    elif t == 'pre':
        unknown(b, {'type', 'kind', 'label', 'text', 'copy', 'cols', 'k'}, w)
        put(b['label'], 'html', w)
        put(b['text'], 'html', w)
        content_pres.append(b['text'])
        put(b.get('copy'), 'html', w)
    elif t == 'reveal':
        unknown(b, {'type', 'q', 'summary', 'blocks', 'k'}, w)
        runs(b['q'], w)
        put(b['summary'], 'html', w)
        for x in b['blocks']:
            block(x, w)
    elif t == 'files':
        unknown(b, {'type', 'items', 'k'}, w)
        for f in b['items']:
            unknown(f, {'name', 'href', 'download', 'game'}, w)
            file_buttons.append((f['name'], where))
    elif t == 'checks':
        unknown(b, {'type', 'items', 'k'}, w)
        for i in b['items']:
            put(i, 'html', w)
    elif t == 'counts':
        unknown(b, {'type', 'rows', 'button', 'k'}, w)
        for r in b['rows']:
            unknown(r, {'label', 'value', 'answer'}, w)
            put(r['label'], 'html', w)
            if 'answer' in r:
                content_answers.append(r['answer'])
            else:
                content_fixed.append(r['value'])
        put(b['button'], 'html', w)
    elif t == 'sort':
        unknown(b, {'type', 'classes', 'rows', 'button', 'k'}, w)
        for c in b['classes']:
            put(c, 'js', w)
        for r in b['rows']:
            unknown(r, {'text', 'class', 'why'}, w)
            put(r['text'], 'js', w)
            put(r['why'], 'js', w)
            content_sort.append([r['text'], r['class'], r['why']])
        put(b['button'], 'html', w)
    elif t == 'note':
        # her line in place of a button (Talia, 5 Dec 2026): only for a file named ADDED, only her words, and the file
        # must be named in bold on the same screen
        unknown(b, {'type', 'name', 'lines', 'k'}, w)
        if ADDED.get(b['name']) != b['lines']:
            problems.append('%s: a note that is not Talia\'s approved line for %s' % (w, b['name']))
        notes_seen.append((b['name'], where))
        for x in b['lines']:
            put(x, 'talia', w)
    elif t == 'cycle':
        unknown(b, {'type', 'alt', 'steps', 'back', 'k'}, w)
        for s in b['steps']:
            put(s, 'html', w)
        put(b['back'], 'html', w)
        if b['alt'] not in alt_texts:
            problems.append('%s: the diagram description is not the source\'s aria-label' % w)
    else:
        problems.append('%s: a block type the parity check does not know' % w)


BASE = {'id', 'chapter', 'coach', 'step', 'template', 'presentation', 'tracking', 'minutes', 'source', 'wordCount', 'words', 'last', 'cont', 'instruction'}
prev, shown = None, {}
# the coach (Dor, 3 Dec 2026; live for learners since Talia allowed it, 5 Dec 2026): the only learner words that are ours. Every screen's tip must
# be one of the tips of planning/coach.json, marked as drafted; they are listed in the report, never mixed with hers.
COACH = json.load(open(os.path.join(HERE, '..', 'planning', 'coach.json'), encoding='utf-8'))
coach_tips = []
for s in CONTENT['screens']:
    c = s.get('coach') or {}
    unknown(c, {'kind', 'tip', 'tipDrafted'}, s['id'] + ' coach')
    if c.get('kind') not in ('hello', 'idea', 'practice'):
        problems.append('%s: coach kind %s' % (s['id'], c.get('kind')))
    if c.get('tip') not in COACH['tips'].values() or c.get('tipDrafted') is not True:
        problems.append('%s: a coach tip that is not one of planning/coach.json, or not marked as drafted' % s['id'])
    coach_tips.append(c.get('tip'))
for s in CONTENT['screens']:
    w = s['id']
    tpl = s['template']
    verb = s['step'].get('verb')
    if tpl == 'title':
        unknown(s, BASE | {'kicker', 'sub', 'quote', 'start', 'styles', 'photo', 'layout'}, w)
        put(s['kicker'], 'html', w)
        put(s['instruction'], 'html', w)
        put(s['sub'], 'html', w)
        put(s['quote'], 'html', w)
        put(verb, 'html', w + ' step')  # her "Start"
    elif tpl == 'opener':
        unknown(s, BASE | {'lead', 'label', 'ground', 'number', 'squareIcon'}, w)
        put(verb, 'derived', w + ' step')
        put(s.get('number'), 'html', w)
        put(s['label'], 'derived', w + ' label')
        put(s['instruction'], 'html', w)
        put(s['lead'], 'html', w)
    elif tpl == 'video':
        unknown(s, BASE | {'title', 'ground', 'media', 'stops'}, w)
        put(verb, 'derived', w + ' step')
        put(s['instruction'], 'html', w)
        put(s['title'], 'html', w)
        if s['stops']:
            problems.append(w + ': the film has stop questions (the source has none)')
    elif tpl in ('gPage', 'gQuiz', 'gSort'):
        # (tone, ground, photo, partIcon: the look only, no words: the kit's ground, no photo, the kit icon of her part)
        known = BASE | {'eyebrow', 'chip', 'counter', 'tone', 'ground', 'photo', 'partIcon'} | ({'blocks', 'side', 'aside'} if tpl == 'gPage' else {'sort'} if tpl == 'gSort' else {'round', 'question', 'options', 'fb'})
        if s.get('tone', 'light') not in ('light', 'dark') or s.get('photo') is not False or s.get('ground', {}).get('kind') not in ('dots', 'darkblur'):
            problems.append(w + ': a look field with an unknown value')
        unknown(s, known, w)
        put(verb, 'derived', w + ' step')
        # her part name, its minutes and its heading are hers the first time a part shows them; on the part's later
        # screens they are a stated repeat
        part = s['chapter'] + ' ' + s.get('source', w).split(' ')[0]
        seen = shown.setdefault(part, set())

        def head(text, where):
            if text:
                put(text, 'repeat' if text in seen else 'html', where)
                seen.add(text)
        if s.get('eyebrow'):
            head(s['eyebrow'], w + ' part name')
            head(s.get('chip'), w + ' minutes')
            put(s.get('counter'), 'derived', w + ' counter')
            head(s['instruction'], w + ' heading')
        else:
            head(s['instruction'], w + ' heading')
            head(s.get('chip'), w + ' minutes')
        if tpl == 'gSort':
            # her sorting board (Talia, 5 Dec 2026): her heading, her six changes, her four classes, her reasons, her
            # button, and her script's lines (in content.guide). Not scored, as on her page.
            block(s['sort'], w)
            sort_classes = list(s['sort']['classes'])
            if s['tracking']:
                problems.append(w + ': her sorting board records nothing (as on her page), but the screen has tracking')
        elif tpl == 'gPage':
            for b in s['blocks']:
                block(b, w)
            for b in s.get('side', []):
                block(b, w + ' side')
            if s.get('aside'):
                unknown(s['aside'], {'summary', 'blocks'}, w + ' aside')
                put(s['aside']['summary'], 'html', w + ' aside')
                for b in s['aside']['blocks']:
                    block(b, w + ' aside')
        else:
            put(s['question'], 'html', w)
            for o in s['options']:
                unknown(o, {'id', 'letter', 'label', 'correct'}, w + ' option')
                put(o['letter'], 'html', w)
                put(o['label'], 'html', w)
            put(s['fb'], 'html', w)
            content_correct.append([o['correct'] for o in s['options']].index(True))
            if [t['correctResponse'] for t in s['tracking']] != [chr(97 + content_correct[-1])]:
                problems.append(w + ': the tracking key is not the right option')
    else:
        problems.append('%s: a template the parity check does not know: %s' % (w, tpl))
    prev = s

# ------------------------------------------------------------------ 1. nothing lost, order kept
stream = [a for a in atoms if a[1] in ('html', 'repeat')]
pos, lost, where_found = 0, [], []
for t in html_atoms:
    hit = next((i for i in range(pos, len(stream)) if stream[i][0] == t and stream[i][1] == 'html'), None)
    if hit is None:
        anywhere = [a[2] for a in atoms if a[0] == t]
        lost.append((t, 'present on %s, but out of order' % anywhere[0] if anywhere else 'not in the content'))
    else:
        pos = hit + 1
if content_pres != pre_texts:
    bad = [i for i, (a, b) in enumerate(zip(content_pres, pre_texts)) if a != b]
    problems.append('prompts and verbatim replies: %d in the content, %d in the source; first difference at number %s' % (len(content_pres), len(pre_texts), bad[0] + 1 if bad else 'the end'))

# ------------------------------------------------------------------ 2. nothing added
html_set = set(html_atoms)
js_set = set(fold(x) for x in js_text) | set(CLASSES) | {x for row in SORT for x in row}
added = []
talia_added = [(t, w) for t, o, w in atoms if o == 'talia']
for t, origin, where in atoms:
    if origin in ('html', 'repeat') and t not in html_set:
        added.append((t, where))
    if origin == 'js' and t not in js_set:
        added.append((t, where + ' (script line)'))
repeats = [(t, w) for t, o, w in atoms if o == 'repeat']
# every html atom of the content is used by the order check exactly as often as the source has it, or is a stated repeat
from collections import Counter
need, have = Counter(html_atoms), Counter(t for t, o, _ in atoms if o == 'html')
twice = [(t, have[t], need[t]) for t in have if have[t] > need[t]]
for t, h, n in twice:
    added.append(('%s (%d times in the content, %d in the source)' % (t, h, n), 'an unstated repeat'))

# strings put together by a rule
derived_ok, derived_bad = [], []
src_all = ' \n '.join(html_atoms)
mnums = [t for t in html_atoms if re.fullmatch(r'\d', t)]
for t, origin, where in atoms:
    if origin != 'derived':
        continue
    if where.endswith('counter'):
        ok = bool(re.fullmatch(r'\d+ of \d+', t)) and fold(G['cardCount']) == '{k} of {n}' and "' of '" in js
        rule = "her card counter (script: k + ' of ' + n)"
    elif where.endswith('label'):
        ok = t == G['beforeFirst'] and ("'" + t + "'") in js or bool(re.fullmatch(r'Mission \d of 9', t)) and "'Mission '" in js and "' of 9'" in js
        rule = "her pager line (script: 'Before Mission 1' / 'Mission ' + n + ' of 9')"
    elif where.endswith('step'):
        ok = t in src_all or bool(re.fullmatch(r'Mission \d', t)) and "'Mission '" in js
        rule = 'the step name in the bar: the first words of her part or task name'
    else:
        ok, rule = False, '?'
    (derived_ok if ok else derived_bad).append((t, where, rule))
for name, where in file_buttons:
    here = [a[0] for a in atoms if a[2].startswith(where)]
    (derived_ok if name in here and name in html_set else derived_bad).append((name, where + ' file button', 'a button for a file she names in bold on the same screen'))

# her interface lines (content.guide) against her script
guide_bad, approved_guide = [], []
for k, v in G.items():
    if k == '$comment':
        continue
    for old, new in APPROVED_B:
        if new in v and ("'" + old.split('{')[0]) in js.replace("ok+'", "'"):
            approved_guide.append((k, old, new))
            v = v.replace(new, old)
    parts = [p for p in re.split(r'\{\w+\}', v) if p]
    if not all(("'" + p + "'") in js or ('>' + p + '<') in js or (p + "'") in js and ("'" + p) in js for p in parts):
        guide_bad.append('%s: %s' % (k, v))

# chapter titles, lesson title, header: her words
struct_bad = []
h2s = [fold(t) for t, tags, c in src.nodes if tags and tags[-1] == 'h2' and fold(t)]
for i, ch in enumerate(CONTENT['chapters']):
    want = h2s[i] if i == 0 else '%d · %s' % (i, h2s[i])
    if ch['title'] != want:
        struct_bad.append('chapter %s title: %s' % (ch['id'], ch['title']))
    mt = next(a for a in html_atoms if re.fullmatch(r'Starts at minute \d+\. (\d+) min\.', a) and html_atoms.index(a) >= 0 and a.startswith('Starts at minute') and a in [s['lead'] for s in CONTENT['screens'] if s['chapter'] == ch['id'] and s['template'] == 'opener'])
    if ch['minutes'] != int(re.search(r'(\d+) min\.$', mt).group(1)):
        struct_bad.append('chapter %s minutes: %s' % (ch['id'], ch['minutes']))
h1 = fold(next(t for t, tags, c in src.nodes if tags and tags[-1] == 'h1'))
brand = fold(next(t for t, tags, c in src.nodes if 'brand' in c))
if CONTENT['ui']['header'] != h1 or CONTENT['ui']['menu']['kicker'] != brand or CONTENT['lesson']['title'] not in h1 or CONTENT['lesson']['program'] != brand:
    struct_bad.append('the header, the menu line or the lesson title is not her header text')

# ------------------------------------------------------------------ 3. numbers and keys
for k in ('tooltips', 'characters', 'diagrams'):
    if CONTENT.get(k):
        problems.append('content.%s is not empty (her guide has none)' % k)
if content_answers != answers_src or content_fixed != fixed_src:
    problems.append('the six counts: content %s + %s, source %s + %s' % (content_fixed, content_answers, fixed_src, answers_src))
if content_correct != correct_src:
    problems.append('quiz keys: content %s, source %s' % (content_correct, correct_src))
if content_sort != SORT:
    problems.append('the sort rows (text, class, reason) differ from her script')
if sort_classes != CLASSES:
    problems.append('the four classes differ from her script')
for k in ('sortChoose', 'sortYes', 'sortNo', 'sortDone'):
    if k not in G:
        problems.append('content.guide.%s is missing: her sorting board\'s line' % k)
# every approved change used exactly once, and the added note where the file is named
used_b = {o: n for o, n in approved_hits.items()}
for k, o, n in approved_guide:
    used_b[o] = used_b.get(o, 0) + 1
for old, new in APPROVED_B:
    if used_b.get(old) != 1:
        problems.append('Talia\'s approved change is used %s times, not once: "%s"' % (used_b.get(old, 0), old))
    if not any(t == new for t, o, _ in atoms) and not any(n == new for _, _, n in approved_guide):
        problems.append('Talia\'s approved new line is not in the content: "%s"' % new)
if sorted(n for n, _ in notes_seen) != sorted(ADDED):
    problems.append('Talia\'s line for the Capstone workbook: expected once for %s, found %s' % (list(ADDED), notes_seen))
for name, where in notes_seen:
    if not any(a[0] == name for a in atoms if a[2].startswith(where)):
        problems.append('%s: Talia\'s note stands on a screen that does not name %s' % (where, name))

# the source page against Talia's original student file (only the two film placeholders may differ)
orig_note = 'not compared (the production folder is not mounted)'
if os.path.exists(ORIGINAL):
    o = read_source(ORIGINAL)
    oa = [fold(t) for t, tags, c in o.nodes if fold(t)]
    sa = [fold(t) for t, tags, c in src.nodes if fold(t)]
    only_o = [t for t in oa if t not in sa]
    only_s = [t for t in sa if t not in oa]
    orig_note = 'the same %d text nodes, except: only in her original %s; only in version A %s' % (len([t for t in oa if t in sa]), only_o or 'nothing', only_s or 'nothing')
    a_old = [o_ for o_, n_ in APPROVED_A]
    a_new = [n_ for o_, n_ in APPROVED_A]
    if sorted(only_s) != sorted(a_new) or any('Video link' not in t and t not in a_old for t in only_o) or sorted(t for t in only_o if t in a_old) != sorted(a_old) or o.script != src.script:
        problems.append('version A differs from Talia\'s original beyond the two film placeholders and her approved change of 5 Dec')

ui_strings = []


def collect(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if not k.startswith('$'):
                collect(v)
    elif isinstance(o, list):
        for v in o:
            collect(v)
    elif isinstance(o, str):
        ui_strings.append(o)


collect(CONTENT['ui'])

# ------------------------------------------------------------------ the report
misses = len(lost) + len(added) + len(derived_bad) + len(guide_bad) + len(struct_bad) + len(problems)
L = []
L.append('# Parity report: Lesson 4 Mission Guide (Talia) against the kit lesson (version B)')
L.append('')
L.append('Written by `tests/parity.py` on %s. Source: `ai-in-data/ai-in-data-l04-mission-guide/index.html`. Content: `content/l04.json`.' % datetime.date.today().isoformat())
L.append('')
L.append('**Result: %s.** %d misses.' % ('PASS' if not misses else 'FAIL', misses))
L.append('')
L.append('| Check | Result |')
L.append('|---|---|')
L.append('| Source text nodes carried, in the source\'s order | %d of %d |' % (len(html_atoms) - len(lost), len(html_atoms)))
L.append('| Prompts and verbatim replies, character for character | %d of %d |' % (sum(a == b for a, b in zip(content_pres, pre_texts)), len(pre_texts)))
L.append('| Learner strings in the content that are not hers (and not kit interface, and not the coach tips below) | %d |' % len(added))
L.append('| Coach tips: OURS, not hers (listed below) | %d different lines on %d screens |' % (len(set(coach_tips)), len(coach_tips)))
L.append('| Lines of her script carried (sort rows, classes, her feedback lines) | %d sort strings, %d classes, %d interface lines |' % (len(SORT) * 3, len(CLASSES), len(G) - 1))
L.append('| Her sorting board (Talia, 5 Dec 2026: hers again) | her 6 rows, 4 classes, her button and her 4 script lines ("Choose a class", "Yes. ", "Not quite. ", her count line) all shown |')
L.append('| Changed or added with Talia\'s approval, 5 Dec 2026 (listed below) | %d changed in version B only, %d changed in her page (both versions), %d lines added |' % (len(APPROVED_B), len(APPROVED_A), len(talia_added)))
L.append('| Quiz keys (right option of each question) | %d of %d the same |' % (sum(a == b for a, b in zip(content_correct, correct_src)), len(correct_src)))
L.append('| Count answers | %s |' % ('the same: ' + ', '.join(fixed_src + answers_src) if content_answers == answers_src and content_fixed == fixed_src else 'DIFFERENT'))
L.append('| Version A page against Talia\'s original student file | %s |' % orig_note)
L.append('')
if lost:
    L.append('## Lost or out of order')
    L += ['- "%s": %s' % x for x in lost]
    L.append('')
if added or derived_bad or guide_bad or struct_bad or problems:
    L.append('## Added, or not explained')
    L += ['- "%s" (%s)' % x for x in added]
    L += ['- "%s" (%s; rule: %s)' % x for x in derived_bad]
    L += ['- her interface line %s' % x for x in guide_bad]
    L += ['- %s' % x for x in struct_bad + problems]
    L.append('')
L.append('## What is in the content beside her text nodes, and why')
L.append('')
L.append('**Her own lines repeated as a heading (%d).** A part that takes more than one screen shows its part name, minutes and heading again on each screen; a quiz shows its name on every question. No new words.' % len(repeats))
L.append('')
rc = Counter(t for t, _ in repeats)
L += ['- "%s" x %d' % kv for kv in sorted(rc.items(), key=lambda kv: -kv[1])]
L.append('')
L.append('**Put together from her words by a rule (%d).**' % len(derived_ok))
L.append('')
dc = Counter((r, t) for t, w, r in derived_ok)
by_rule = {}
for (r, t), n in dc.items():
    by_rule.setdefault(r, []).append('%s%s' % (t, ' x %d' % n if n > 1 else ''))
L += ['- %s: %s' % (r, '; '.join(sorted(v))) for r, v in by_rule.items()]
L.append('- chapter names in the menu: her mission number and her mission title ("1 · What Comes Back? Find the Damage"); the bar and the menu line: her header.')
L.append('')
L.append('**Kit interface strings (%d, `content.ui`).** Buttons, the bar, the menu, the film player (Previous, Next, Close, Question 1 of 3, Captions, Transcript and so on). Not lesson content; none is shown inside her text.' % len(ui_strings))
L.append('')
L.append('## The coach: ours, not hers (live for learners: Talia allowed it, 5 Dec 2026)')
L.append('')
L.append('The coach is not part of Talia\'s guide. Talia allowed it for learners (her email, 5 Dec 2026; Dor approved 6 Dec); its texts are ours and she reviews them (`ai-in-data/AIID-coach-pack-for-Talia.md`). In the lesson it is the round button in the bar; nothing of it is shown inside her pages. Two things are ours:')
L.append('')
L.append('- **The live coach page** (`kit.json` coach.url: %s), framed in the coach panel. Its prompt, grounding pack and screen notes were written from her guide (Practice Studio, `activities/aiid-l04-coach`).' % COACH['url'])
L.append('- **%d offline tips** (`planning/coach.json`), shown only when the live page does not answer, as the reply to the chip "What do I do here?":' % len(set(coach_tips)))
tc = Counter(coach_tips)
L += ['  - "%s" x %d' % kv for kv in sorted(tc.items(), key=lambda kv: -kv[1])]
L.append('')
L.append('## Changed with Talia\'s approval, 5 Dec 2026')
L.append('')
L.append('Her email of 5 Dec 2026, approved by Dor on 6 Dec. Old text, then new text.')
L.append('')
L.append('**In version B only** (the box and the prompt are not below there; version A keeps her words):')
L.append('')
L += ['- "%s" -> "%s"' % (o.strip(), n.strip()) for o, n in APPROVED_B]
L.append('')
L.append('**In her page itself, so in both versions** (the characters `<b>` and `</b>` showed on screen in the M9 card "One Question About Your Own Data"):')
L.append('')
L += ['- "%s" -> "%s"' % (o, n) for o, n in APPROVED_A]
L.append('')
L.append('**Added, version B only** (her line where the Capstone workbook would have had a download button; no button, no link):')
L.append('')
L += ['- "%s" (%s)' % x for x in talia_added]
L.append('')
L.append('## Source text not carried, with why')
L.append('')
L.append('**(was, until 5 Dec 2026) Her sorting board\'s own lines.** Her board is back (Talia: the kit\'s card sort could stay only with feedback on every row and her count), so nothing of it is left out.')
L.append('')
L.append('')
cc = Counter(chrome)
L.append('**The source page\'s own navigation (%d labels).** The kit\'s bar, chapter menu, Previous and Next take their place: %s.' % (len(chrome), '; '.join('"%s" x %d' % kv for kv in cc.items())))
L.append('')
L.append('Everything else on her page is in the content.')
L.append('')
open(REPORT, 'w', encoding='utf-8').write('\n'.join(L))
print('parity: %s, %d misses (%d of %d source text nodes in order; %d prompts and replies exact; %d repeats; %d derived; %d navigation labels not carried; %d coach tips of ours on %d screens; Talia 5 Dec: %d changed in B, %d changed in her page, %d lines added). Report: PARITY-REPORT.md'
      % ('PASS' if not misses else 'FAIL', misses, len(html_atoms) - len(lost), len(html_atoms), sum(a == b for a, b in zip(content_pres, pre_texts)), len(repeats), len(derived_ok), len(chrome), len(set(coach_tips)), len(coach_tips), len(APPROVED_B), len(APPROVED_A), len(talia_added)))
for x in (lost[:12] + added[:12] + derived_bad[:12] + guide_bad + struct_bad + problems):
    print('  MISS', x)
sys.exit(1 if misses else 0)
