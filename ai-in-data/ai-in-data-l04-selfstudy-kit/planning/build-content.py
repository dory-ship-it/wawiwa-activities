#!/usr/bin/env python3
"""Builds content/l04.json from Talia's Lesson 4 Mission Guide, word for word.

Source: ../ai-in-data-l04-mission-guide/index.html (version A, her page with the two films in place).
Every learner-facing string in the content is read from that page (its HTML and its script); this file
holds no lesson text. What this file does decide: where a long part is split over screens (PACK, BREAKS),
which kit icon a step gets, and which student file a bold file name downloads.

Run from the lesson folder:  python3 planning/build-content.py   (then: npm run stamp)
The independent proof that nothing was lost or added is tests/parity.py (PARITY-REPORT.md).
"""
import json, os, re, sys
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.dirname(HERE)
SRC = os.path.normpath(os.path.join(LESSON, '..', 'ai-in-data-l04-mission-guide', 'index.html'))
OUT = os.path.join(LESSON, 'content', 'l04.json')
UI = os.path.join(HERE, 'ui.json')            # the kit's interface strings for this lesson
FILMS = os.path.join(HERE, 'films.json')      # the two films: file, captions, length
VERBATIM = "SME text kept verbatim (Talia's condition)"
LIVE = 'https://dory-ship-it.github.io/wawiwa-activities/ai-in-data/'
# Talia's answers (her email of 5 Dec 2026, approved by Dor 6 Dec): three lines of hers that point to a place on her
# page ("below") say where the thing is in version B. Version B only: in version A the box and the prompt really are
# below. tests/parity.py holds its own copy of this list and reports it as "changed with Talia's approval, 5 Dec".
APPROVED = [
    ('Type your six counts below to check them.', 'Type your six counts in the box to check them.'),
    ('Paste them into the prompt below and send it. Do not paste real rows.', 'Paste them into the prompt on the next screen and send it. Do not paste real rows.'),
    (' of 6 match. Read the reason under each row, then read the Learn cards below.', ' of 6 match. Read the reason under each row, then read the Learn cards on the next screen.'),
]
APPROVED_USED = {}


def approved(t):
    for old, new in APPROVED:
        if t == old:
            APPROVED_USED[old] = APPROVED_USED.get(old, 0) + 1
            return new
    return t

# ---------------------------------------------------------------- a small HTML tree
VOID = {'input', 'br', 'img', 'meta', 'link', 'hr'}
BLOCK = {'ul', 'ol', 'table', 'div', 'p', 'pre', 'h4', 'h2', 'details', 'section'}


class Node:
    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.kids = tag, dict(attrs), []

    @property
    def cls(self):
        return (self.attrs.get('class') or '').split()

    def all(self, pred):
        out = []
        for k in self.kids:
            if isinstance(k, Node):
                if pred(k):
                    out.append(k)
                out += k.all(pred)
        return out

    def first(self, pred):
        r = self.all(pred)
        return r[0] if r else None

    def els(self):
        return [k for k in self.kids if isinstance(k, Node)]

    def text(self):
        return ''.join(k if isinstance(k, str) else k.text() for k in self.kids)


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('root', [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        if tag in BLOCK and self.stack[-1].tag == 'p':
            self.stack.pop()
        n = Node(tag, attrs)
        self.stack[-1].kids.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].kids.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].kids.append(data)


def has(c):
    return lambda n: c in n.cls


def tag(t):
    return lambda n: n.tag == t


def squash(s):
    return re.sub(r'\s+', ' ', s)


def rich(node, skip=()):
    """Inline content as runs: plain text, bold (b), her italics (i), the small ladder note (ladder)."""
    runs = []

    def walk(n, marks):
        for k in n.kids:
            if isinstance(k, str):
                runs.append([squash(k), dict(marks)])
            elif k.tag in skip or any(c in skip for c in k.cls):
                continue
            elif k.tag == 'b':
                walk(k, {**marks, 'b': True})
            elif k.tag == 'i':
                walk(k, {**marks, 'i': True})
            elif k.tag == 'span' and 'ladder' in k.cls:
                walk(k, {**marks, 'ladder': True})
            else:
                walk(k, marks)
    walk(node, {})
    merged = []
    for t, m in runs:
        if not t:
            continue
        if merged and merged[-1][1] == m:
            merged[-1][0] += t
        else:
            merged.append([t, m])
    if merged:
        merged[0][0] = merged[0][0].lstrip()
        merged[-1][0] = merged[-1][0].rstrip()
    merged = [[approved(squash(t)), m] for t, m in merged if t]
    if len(merged) == 1 and not merged[0][1]:
        return merged[0][0]
    return [{'t': t, **m} for t, m in merged]


def plain(r):
    return r if isinstance(r, str) else ''.join(x['t'] for x in r)


# ---------------------------------------------------------------- the source page
raw = open(SRC, encoding='utf-8').read()
tree = Tree()
tree.feed(raw)
body = tree.root.first(tag('body'))
header = body.first(tag('header'))
BRAND = squash(header.first(has('brand')).text()).strip()
H1 = squash(header.first(tag('h1')).text()).strip()
SUB = squash(header.first(has('sub')).text()).strip()
FOOT = squash(body.first(tag('footer')).text()).strip()
script = body.first(tag('script')).text()


def js(pattern):
    m = re.search(pattern, script, re.S)
    if not m:
        sys.exit('script pattern not found: ' + pattern)
    return m.group(1)


SORT = json.loads(js(r'var SORT=(\[\[.*?\]\]),CLASSES='))
CLASSES = json.loads(js(r'CLASSES=(\[.*?\]);'))
GUIDE = {
    '$comment': "Talia's own interface lines, read from the Mission Guide's script word for word (planning/build-content.py). Not kit strings.",
    'quizCorrect': js(r"fb\.textContent='(Correct\. )'\+fb\.dataset\.t"),
    'quizWrong': js(r"fb\.className='fb no';fb\.textContent='([^']+)'"),
    'copied': js(r"b\.textContent='(Copied)'"),
    'countsAll': js(r"f\.textContent=ok===tot\?'([^']+)'"),
    'countsSome': '{ok}' + js(r"ok\+'( of )'\+tot") + '{tot}' + js(r"tot\+'( match\.[^']+)'"),
    'cardCount': '{k}' + js(r"n\.textContent=\(k\+1\)\+'( of )'\+cs\.length") + '{n}',
    'beforeFirst': js(r"cur==0\?'([^']+)'"),
    'missionOf': js(r"cur==0\?'[^']+':'(Mission )'\+cur") + '{n}' + js(r"\+cur\+'( of 9)'"),
}

# Her sorting board, back (Talia, 5 Dec 2026: the kit's card sort may stay only if every row gets "Yes. " or
# "Not quite. " and the learner sees how many of 6 match; the kit's sort does neither, so her board is back, in the
# kit's look: templates/guide.js gSort). Her own lines, read from her script; her count line with Talia's approved
# "on the next screen" (the Learn cards are the next screens).
GUIDE.update({
    'sortChoose': js(r'<option value="">([^<]+)</option>'),
    'sortYes': js(r"\(g\?'(Yes\. )'"),
    'sortNo': js(r"\(g\?'Yes\. ':'(Not quite\. )'\)"),
    'sortDone': '{ok}' + approved(js(r"f\.textContent=ok\+'( of 6 match\.[^']+)'")),
})

FILE_RE = re.compile(r'^EN-[A-Za-z0-9-]+\.(xlsx|docx|pdf|html)$')
FILES = {
    'EN-AI4D-04-Practice-Workbook.xlsx': {'href': 'assets/files/EN-AI4D-04-Practice-Workbook.xlsx', 'download': True},
    'EN-AI4D-04-Prompt-Library.docx': {'href': 'assets/files/EN-AI4D-04-Prompt-Library.docx', 'download': True},
    'EN-AI4D-04-Reference-Card.pdf': {'href': 'assets/files/EN-AI4D-04-Reference-Card.pdf', 'download': True},
    'EN-AI4D-04-Reference-Document.docx': {'href': 'assets/files/EN-AI4D-04-Reference-Document.docx', 'download': True},
    'EN-AI4D-04-Capstone-Entry-4-Instructions.docx': {'href': 'assets/files/EN-AI4D-04-Capstone-Entry-4-Instructions.docx', 'download': True},
    # Talia, 5 Dec 2026: a button (copied from Lesson_04/4-Submission)
    'EN-AI4D-04-Submission-Brief.docx': {'href': 'assets/files/EN-AI4D-04-Submission-Brief.docx', 'download': True},
    # her two games: the live game pages, unchanged, opened inside the lesson (Dor, 3 Dec 2026): the button with her file
    # name lays the game over the stage, with Close to come back (templates/guide.js). The page may frame them because
    # they are on the coach page's origin (kit.json coach.url sets frame-src)
    'EN-AI4D-04-Activity-Change-It-Or-Not.html': {'href': '@links.changeItOrNot', 'game': True},
    'EN-AI4D-04-Activity-Where-Is-The-Failure.html': {'href': '@links.whereIsTheFailure', 'game': True},
}
NO_FILE = {}  # bold file names with no student file: listed in the build report
# Talia, 5 Dec 2026: no button for the Capstone workbook (the learner keeps the one started in Lesson 2). In the
# button's place, her line with the course's Lesson rule. No link: a Rise page has no stable address inside SCORM.
# Her words from her email, not from her page: tests/parity.py lists them as "added with Talia's approval, 5 Dec".
NOTE_INSTEAD = {
    'EN-AI-DATA-Capstone-Workbook-Template-v2.xlsx': ['Keep working in the Capstone Workbook you started in Lesson 2.', 'It is on the Capstone page of this course.'],
}


def files_of(*riches):
    """A download row for every bold file name in these texts that has a student file."""
    items = []
    for r in riches:
        for run in ([] if isinstance(r, str) else r):
            name = run['t'].strip()
            if run.get('b') and FILE_RE.match(name):
                if name in NOTE_INSTEAD:
                    continue
                if name in FILES:
                    if name not in [i['name'] for i in items]:
                        items.append({'name': name, **FILES[name]})
                else:
                    NO_FILE[name] = NO_FILE.get(name, 0) + 1
    return {'type': 'files', 'items': items} if items else None


def notes_of(*riches):
    out = []
    for r in riches:
        for run in ([] if isinstance(r, str) else r):
            name = run['t'].strip()
            if run.get('b') and name in NOTE_INSTEAD and not any(n['name'] == name for n in out):
                out.append({'type': 'note', 'name': name, 'lines': NOTE_INSTEAD[name]})
    return out


def with_files(block, *riches):
    f = files_of(*riches)
    return [block] + ([f] if f else []) + notes_of(*riches)


# ---------------------------------------------------------------- her blocks
def pre_of(n):
    return n.first(tag('pre')).text()


def blocks_of(nodes):
    """Source elements, in order, as content blocks."""
    out = []
    for n in nodes:
        c = n.cls
        if n.tag == 'p' and 'fb' in c:
            continue  # the empty line her script fills (the messages are in guide)
        if n.tag == 'button':
            continue  # read with its widget
        if n.tag == 'p':
            r = rich(n)
            if not plain(r):
                continue
            if 'rule' in c:
                out.append({'type': 'rule', 'text': r})
            else:
                b = {'type': 'p', 'text': r}
                if 'lead' in c:
                    b['kind'] = 'lead'
                out += with_files(b, r)
        elif n.tag in ('ol', 'ul'):
            items = [rich(li) for li in n.els() if li.tag == 'li']
            b = {'type': 'list', 'ordered': n.tag == 'ol', 'items': items}
            if 'steps' in c:
                b['steps'] = True
            out += with_files(b, *items)
        elif n.tag == 'table':
            rows = [[plain(rich(td)) for td in tr.els()] for tr in n.all(tag('tr'))]
            out.append({'type': 'table', 'head': rows[0], 'rows': rows[1:]})
        elif 'pbox' in c:
            b = {'type': 'pre', 'kind': 'prompt', 'label': squash(n.first(has('plabel')).text()).strip(), 'text': pre_of(n)}
            cp = n.first(has('copy'))
            if cp:
                b['copy'] = squash(cp.text()).strip()
            if b['text'].count('\n') > 18:
                b['cols'] = 2  # a long draft: her lines in two columns, one box, one Copy
            out.append(b)
        elif 'verbatim' in c:
            out.append({'type': 'pre', 'kind': 'verbatim', 'label': squash(n.first(has('vlabel')).text()).strip(), 'text': pre_of(n)})
        elif 'pause' in c:
            d = n.first(tag('details'))
            out.append({'type': 'reveal', 'q': rich(n.first(has('pq'))), 'summary': squash(d.first(tag('summary')).text()).strip(),
                        'blocks': blocks_of([k for k in d.els() if k.tag != 'summary'])})
        elif 'predict' in c:
            out.append({'type': 'checks', 'items': [squash(l.text()).strip() for l in n.all(tag('label'))]})
        elif 'counts' in c:
            rows = []
            for d in [x for x in n.els() if x.tag == 'div']:
                inp = d.first(tag('input'))
                row = {'label': squash(d.first(tag('label')).text()).strip()}
                if 'disabled' in inp.attrs:
                    row['value'] = inp.attrs['value']
                else:
                    row['answer'] = inp.attrs['data-a']
                rows.append(row)
            out.append({'type': 'counts', 'rows': rows})
        elif n.attrs.get('id') == 'sort':
            out.append({'type': 'sort', 'classes': CLASSES, 'rows': [{'text': t, 'class': k, 'why': w} for t, k, w in SORT]})
        elif n.tag == 'svg':
            m = re.search(r'<svg[^>]*class="cycle".*?</svg>', raw, re.S).group(0)
            out.append({'type': 'cycle', 'alt': re.search(r'aria-label="([^"]+)"', m).group(1),
                        'steps': re.findall(r'<text x="\d+" y="63">([^<]+)</text>', m), 'back': re.search(r'<text x="362"[^>]*>([^<]+)</text>', m).group(1)})
        elif n.tag == 'h4':
            out.append({'type': 'h', 'text': squash(n.text()).strip()})
        else:
            sys.exit('unread source element: <%s class="%s">' % (n.tag, ' '.join(c)))
    return out


# ---------------------------------------------------------------- how much fits on one screen
# Rough heights in stage pixels (tests/states + npm run test:fit are the proof; BREAKS corrects a part by hand).
# The measure: planning/heights.json, written by tests/fit-report.mjs --write (each block's real height in the browser,
# answers open). A block with no measure yet gets the estimate below; run the report and build again.
CPL, LINE, PRE_CPL, PRE_LINE = 104, 30, 112, 24
PANEL, PAD, HEAD, HEAD_PLAIN, GAP, SAFE = 536, 0, 110, 64, 14, 6
HEIGHTS = {}
if os.path.exists(os.path.join(HERE, 'heights.json')):
    HEIGHTS = json.load(open(os.path.join(HERE, 'heights.json')))


def lines(s, cpl):
    return sum(max(1, -(-len(l) // cpl)) for l in str(s).split('\n'))


def est(b):
    if b.get('k') in HEIGHTS:
        return HEIGHTS[b['k']]
    t = b['type']
    if t == 'p':
        return lines(plain(b['text']), CPL) * LINE
    if t == 'rule':
        return lines(plain(b['text']), CPL - 18) * LINE + 8
    if t == 'list':
        return sum(lines(plain(i), CPL - 8) * 28 + 8 for i in b['items'])
    if t == 'table':
        n = len(b['head'])
        return sum(max(lines(c, int(CPL * 1.05 / n)) for c in r) * 27 + 21 for r in [b['head']] + b['rows'])
    if t == 'pre':
        return 42 + 28 + lines(b['text'].rstrip('\n'), PRE_CPL) * PRE_LINE
    if t == 'reveal':
        return lines(plain(b['q']), CPL) * LINE + 56 + sum(est(x) + 10 for x in b['blocks']) + 20
    if t == 'files':
        return 58
    if t == 'note':
        return 64
    if t == 'checks':
        return -(-len(b['items']) // 2) * 70
    if t == 'cycle':
        return 170
    if t in ('counts', 'sort'):
        return 0  # placed by hand (PLACE)
    return 40


def pack(blocks, budget, breaks=None):
    """Blocks in order over as few screens as fit; a files row stays with the block that names the file."""
    units = []
    for b in blocks:
        if b['type'] in ('files', 'note') and units:
            units[-1].append(b)
        else:
            units.append([b])
    if breaks is not None:  # by hand: the unit index each screen starts at
        cuts = list(breaks) + [len(units)]
        return [[b for u in units[cuts[i]:cuts[i + 1]] for b in u] for i in range(len(cuts) - 1)]
    screens, cur, used = [], [], 0
    for u in units:
        hgt = sum(est(b) + GAP for b in u)
        if cur and used + hgt - GAP > budget:
            screens.append(cur)
            cur, used = [], 0
        cur += u
        used += hgt
    if cur:
        screens.append(cur)
    return screens


def keyed(blocks, k):
    for i, b in enumerate(blocks):
        b['k'] = '%s#%d' % (k, i)
    return blocks


def budget_of(row):
    # (row: the page has a line over its heading: her part name, its minutes or her card counter)
    return PANEL - PAD - (HEAD if row else HEAD_PLAIN) - SAFE


# Splits decided by hand after looking at the screens (key: mission.part, value: the unit index each screen
# starts at; a unit is one block with its files row).
BREAKS = {}
if os.path.exists(os.path.join(HERE, 'breaks.json')):
    BREAKS = json.load(open(os.path.join(HERE, 'breaks.json')))
    BREAKS.pop('$comment', None)

# ---------------------------------------------------------------- steps: her part names, a kit icon each
ICONS = [
    (r'^Start$', 'start'), (r'^Mission', 'flag'), (r'^Try$', 'hand'), (r'^Task', 'workbook'), (r'^Replay', 'history'),
    (r'^Learn', 'learn'), (r'^Check', 'check-circle'), (r'^Game', 'spark'), (r'^Video', 'watch'), (r'^Go deeper', 'document'),
    (r'^Pause', 'pause'), (r'^Close', 'finish'), (r'^Level', 'stairs'), (r'', 'route'),
]
SPARE = ['wrench', 'speech', 'compass', 'lightbulb', 'search', 'list', 'eye', 'ruler', 'tag', 'folder']


class Chapter:
    def __init__(self, idx, title, minutes):
        self.idx, self.id, self.title, self.minutes = idx, 'm%d' % idx, title, minutes
        self.screens, self.verbs, self.icons = [], set(), set()

    def step(self, verb):
        # (the bar holds the mission's title, the coach button and 77 px a step: beside the long title of Mission 1,
        # seven steps do not fit (tools/test-fit.mjs), so its last page, her optional pointer, sits under the step before)
        if verb in self.verbs or (self.id, verb) in JOIN_STEP:
            return {'join': True}
        icon = next(i for p, i in ICONS if re.search(p, verb))
        if icon in self.icons:
            icon = next(i for i in SPARE if i not in self.icons)
        self.verbs.add(verb)
        self.icons.add(icon)
        return {'verb': verb, 'icon': icon}


JOIN_STEP = {('m1', 'Go deeper')}
SCREENS, CHAPTERS, TRACK, TRACK_SORT = [], [], [], []
PHOTO = {'src': 'assets/img/nora-desk.jpg', 'position': '50% 50%', 'temp': False, 'place': 'left-middle',
         'source': "A still from the lesson's own films (wawiwa-video/public/shots/aiid/scene_last.jpg, Nora at her desk), 1920 x 1080."}


def add(ch, s, verb):
    n = len(ch.screens) + 1
    # (the kit's tools open the screens named O2 and O3 for their shell and menu checks: the first three keep the kit's names)
    sid = 'O%d' % n if ch.idx == 0 and n <= 3 else 'M%dS%02d' % (ch.idx, n)
    scr = {'id': sid, 'chapter': ch.id, 'coach': {'kind': 'locked'}, 'step': ch.step(verb) if verb else {'join': True}}
    scr.update(s)
    scr.setdefault('tracking', [])
    ch.screens.append(sid)
    SCREENS.append(scr)
    return scr


def part_icon(pname):
    return next(i for p, i in ICONS if re.search(p, pname))


def page(ch, verb, instruction, blocks, **more):
    # the look (Dor, 3 Dec 2026: lean on the kit's design): a Learn or Close page is a key idea, on the kit's dark
    # ground; every page the learner works on is on the light dots ground. No photo behind her text.
    pname = more.get('eyebrow') or instruction
    dark = bool(re.match(r'^(Learn|Close)', pname))
    s = {'template': 'gPage', 'presentation': True, 'instruction': instruction, 'tone': 'dark' if dark else 'light',
         'ground': {'kind': 'darkblur' if dark else 'dots'}, 'photo': False, 'partIcon': part_icon(pname) if more.get('eyebrow') else None}
    s.update({k: v for k, v in more.items() if v})
    s = {k: v for k, v in s.items() if v is not None}
    s['blocks'] = blocks
    return add(ch, s, verb)


def verb_of(pname, title):
    m = re.match(r'^(Task \d+)', title or '')
    if m:
        return m.group(1)
    return re.split(r'[·(]', pname)[0].strip().rstrip(',')


def deeper_page(ch, part, key, final):
    """Her optional pointer at the end of a mission: its bold lead is the heading, the rest the line under it."""
    global last_page
    r = rich(part)
    lead = r[0]['t'].strip()
    rest = r[1:]
    rest[0] = {**rest[0], 't': rest[0]['t'].lstrip()}
    blocks = with_files({'type': 'p', 'text': rest}, rest)
    if final:
        blocks.append({'type': 'foot', 'text': FOOT})
    last_page = page(ch, re.split(r'[(]', lead)[0].strip(), lead, blocks, source=key)


last_page = None
missions = body.all(has('mission'))
for mi, sec in enumerate(missions):
    mhead = sec.first(has('mhead'))
    mnum = squash(mhead.first(has('mnum')).text()).strip()
    mt = squash(mhead.first(has('mt')).text()).strip()
    h2 = plain(rich(mhead.first(tag('h2')), skip=('mt',)))
    minutes = int(re.search(r'(\d+) min\.$', mt).group(1))
    ch = Chapter(mi, h2 if mi == 0 else mnum + ' · ' + h2, minutes)
    CHAPTERS.append(ch)

    if mi == 0:
        add(ch, {'template': 'title', 'presentation': True, 'kicker': BRAND, 'instruction': H1, 'sub': SUB, 'quote': '', 'start': 'startLesson',
                 'styles': ['g-title'], 'photo': {k: v for k, v in PHOTO.items() if k != 'place'}, 'layout': 'title'}, mnum)
    opener = {'template': 'opener', 'presentation': True, 'instruction': h2, 'lead': mt,
              'label': GUIDE['beforeFirst'] if mi == 0 else GUIDE['missionOf'].replace('{n}', mnum),
              'ground': {'kind': 'full'}}
    if mi == 0:
        opener['squareIcon'] = 'flag'
    else:
        opener['number'] = mnum
    add(ch, opener, None if mi == 0 else 'Mission ' + mnum)

    kids = [k for k in sec.els() if 'mhead' not in k.cls]
    for pi, part in enumerate(kids):
        key = 'm%d.%d' % (mi, pi)
        if part.tag == 'details' and 'cut' in part.cls:
            # her collapsed list at the end of the mission: the same button on the mission's last screen
            last_page['aside'] = {'summary': squash(part.first(tag('summary')).text()).strip(), 'blocks': blocks_of([k for k in part.els() if k.tag != 'summary'])}
            continue
        if 'deeper' in part.cls:
            deeper_page(ch, part, key, mi == len(missions) - 1)
            continue
        if 'part' not in part.cls:
            sys.exit('unread mission child: ' + part.tag + ' ' + ' '.join(part.cls))
        pn = part.first(has('pname'))
        pname = plain(rich(pn, skip=('chip',)))
        chip = pn.first(has('chip'))
        chip = squash(chip.text()).strip() if chip else None
        items = [k for k in part.els() if 'pname' not in k.cls]
        title = squash(items[0].text()).strip() if items and items[0].tag == 'h4' else None
        if title:
            items = items[1:]
        head = {'eyebrow': pname if title else None, 'chip': chip, 'source': key}
        instruction = title or pname
        verb = verb_of(pname, title)

        # runs of plain blocks, with her widgets (cards, quiz, film, Stuck?) in their places
        run = []

        def flush(sub=''):
            global last_page
            if not run:
                return
            blocks = blocks_of(run)
            run.clear()
            k = key + sub
            keyed(blocks, k)
            side = [b for b in blocks if b['type'] in ('counts', 'sort')]
            for n, scr_blocks in enumerate(pack([b for b in blocks if b not in side], budget_of(title or chip), breaks=BREAKS.get(k))):
                last_page = page(ch, verb, instruction, scr_blocks, **head, cont=bool(n) or None)
            if side:
                # her counting box sits beside the steps that name it; her sorting board has a screen of its own
                w = side[0]
                button = squash(part.first(lambda x: x.tag == 'button' and x.attrs.get('id') in ('dhcheck', 'sortcheck')).text()).strip()
                if w['type'] == 'counts':
                    w['button'] = button
                    last_page['side'] = [w]
                else:
                    # her board on a screen of its own: her six changes, a class menu on each, her button; checked, every
                    # row says "Yes. " or "Not quite. " and her reason, and her line says how many of 6 match. It
                    # records nothing (as on her page; the kit's checks cannot read a key from a lesson template)
                    w['button'] = button
                    last_page = add(ch, {k: v for k, v in {'template': 'gSort', 'presentation': True, 'instruction': instruction, 'source': key + ' sort', 'cont': True,
                                         'tone': 'light', 'ground': {'kind': 'dots'}, 'photo': False, 'eyebrow': head['eyebrow'], 'chip': head['chip'],
                                         'partIcon': part_icon(pname), 'sort': w}.items() if v is not None}, verb)

        vi = 0
        for it in items:
            c = it.cls
            if 'cards' in c:
                flush('.a%d' % vi)
                vi += 1
                cards = it.all(has('card'))
                for ci, card in enumerate(cards):
                    cels = card.els()
                    ctitle = squash(cels[0].text()).strip()
                    cb = keyed(blocks_of(cels[1:]), '%s.c%d' % (key, ci))
                    counter = GUIDE['cardCount'].replace('{k}', str(ci + 1)).replace('{n}', str(len(cards))) if len(cards) > 1 else None
                    for n, scr_blocks in enumerate(pack(cb, budget_of(True), breaks=BREAKS.get('%s.c%d' % (key, ci)))):
                        last_page = page(ch, verb, ctitle, scr_blocks, eyebrow=pname, chip=chip, counter=counter, source='%s card %d' % (key, ci + 1), cont=bool(n) or None)
            elif 'quiz' in c:
                flush('.a%d' % vi)
                vi += 1
                qtitle = squash(it.first(tag('h4')).text()).strip()
                qs = it.all(has('qitem'))
                for qi, q in enumerate(qs):
                    correct = int(q.attrs['data-correct'])
                    opts = []
                    for o in q.all(has('opt')):
                        r = rich(o)
                        opts.append({'id': chr(97 + len(opts)), 'letter': r[0]['t'].strip(), 'label': ''.join(x['t'] for x in r[1:]).strip(), 'correct': len(opts) == correct})
                    tid = 'L4_M%dQ%d_1' % (mi, len([t for t in TRACK if t.startswith('L4_M%dQ' % mi)]) + 1)
                    TRACK.append(tid)
                    s = {'template': 'gQuiz', 'presentation': True, 'instruction': qtitle, 'eyebrow': pname, 'chip': chip, 'source': '%s question %d' % (key, qi + 1),
                         'round': [qi + 1, len(qs)], 'cont': bool(qi) or None, 'ground': {'kind': 'dots'}, 'photo': False, 'partIcon': part_icon(pname), 'question': squash(q.first(has('q')).text()).strip(), 'options': opts,
                         'fb': squash(q.first(has('fb')).text()).strip(),
                         'tracking': [{'id': tid, 'type': 'choice', 'correctResponse': chr(97 + correct), 'scored': True, 'bloom': 'Apply', 'result': 'graded'}]}
                    last_page = add(ch, {k: v for k, v in s.items() if v is not None}, verb)
            elif 'vid' in c:
                # her film: the bold line before the player is its title
                tp = run.pop()
                film = json.load(open(FILMS))[str(mi)]
                flush('.a%d' % vi)
                vi += 1
                last_page = add(ch, {'template': 'video', 'presentation': True, 'instruction': pname, 'title': plain(rich(tp)), 'source': key,
                                     'ground': {'kind': 'darkblur'}, 'media': film, 'stops': []}, verb)
            elif 'deeper' in c:
                flush('.a%d' % vi)
                vi += 1
                deeper_page(ch, it, key, mi == len(missions) - 1)
            elif it.tag == 'details' and ('stuck' in c or 'cut' in c):
                flush('.a%d' % vi)
                vi += 1
                last_page['aside'] = {'summary': squash(it.first(tag('summary')).text()).strip(), 'blocks': blocks_of([k for k in it.els() if k.tag != 'summary'])}
            else:
                run.append(it)
        flush('.a%d' % vi)

# the last screen has no Next
SCREENS[-1]['last'] = True

# ---------------------------------------------------------------- minutes, word allowances
for ch in CHAPTERS:
    mine = [s for s in SCREENS if s['chapter'] == ch.id]
    for s in mine:
        s['minutes'] = round(ch.minutes / len(mine), 2)


def words(t):
    return len([w for w in re.split(r'\s+', str(t or '')) if re.search(r'[A-Za-z0-9]', w)])


def block_words(b):
    t = b['type']
    if t in ('p', 'rule', 'foot'):
        return words(plain(b['text']))
    if t == 'list':
        return sum(words(plain(i)) for i in b['items'])
    if t == 'table':
        return sum(words(c) for r in [b['head']] + b['rows'] for c in r)
    if t == 'pre':
        return words(b['label']) + words(b['text'])
    if t == 'reveal':
        return words(plain(b['q'])) + sum(block_words(x) for x in b['blocks'])
    if t == 'checks':
        return sum(words(i) for i in b['items'])
    if t == 'counts':
        return sum(words(r['label']) for r in b['rows'])
    if t == 'sort':
        return sum(words(r['text']) + words(r['why']) for r in b['rows'])
    if t == 'cycle':
        return sum(words(x) for x in b['steps']) + words(b['back'])
    if t == 'note':
        return sum(words(x) for x in b['lines'])
    return 0


for s in SCREENS:
    if s['template'] == 'gPage':
        n = words(s.get('eyebrow')) + sum(block_words(b) for b in s['blocks'] + s.get('side', [])) + sum(block_words(b) for b in s.get('aside', {}).get('blocks', []))
        s['wordCount'] = n
        if n > 45:
            s['words'] = {'max': n, 'why': VERBATIM}
    elif s['template'] == 'gQuiz':
        # (a presentation screen for the kit: 45 words, the options counted. Counted here: everything on the screen
        # once the question is answered: her part name, heading, question, four options and her feedback)
        n = words(s.get('eyebrow')) + words(s['instruction']) + words(s['question']) + sum(1 + words(o['label']) for o in s['options']) + words(s['fb'])
        s['wordCount'] = n
        if n > 45:
            s['words'] = {'max': n, 'why': VERBATIM}
    elif s['template'] == 'gSort':
        # (her six changes are sentences and each has her reason: all of them are on the screen once the sort is checked)
        n = words(s.get('eyebrow')) + words(s['instruction']) + block_words(s['sort'])
        s['wordCount'] = n
        if n > 45:
            s['words'] = {'max': n, 'why': VERBATIM}

# ---------------------------------------------------------------- the coach (ours, not hers: planning/coach.json)
COACH = json.load(open(os.path.join(HERE, 'coach.json'), encoding='utf-8'))


def coach_of(s):
    """The kit's coach kind of a screen and which of our tips it gets, from what the screen is."""
    t, head = s['template'], s.get('instruction', '')
    blocks = s.get('blocks', []) + s.get('side', [])
    has = lambda kind: any(b['type'] == kind for b in blocks)
    if t == 'title':
        return 'hello', 'title'
    if t == 'opener':
        return 'idea', 'opener'
    if t == 'video':
        return 'idea', 'video'
    if t == 'gQuiz':
        return 'practice', 'quiz'
    if t == 'gSort':
        return 'practice', 'sort'
    if any(f.get('game') for b in blocks if b['type'] == 'files' for f in b['items']):
        return 'practice', 'game'
    if has('sort') or head.startswith('Sort '):
        return 'practice', 'sort'
    if head.startswith('Go deeper'):
        return 'idea', 'deeper'
    if head.startswith('Replay'):
        return 'idea', 'replay'
    if head == 'Check':
        return 'practice', 'selfcheck'
    if head.startswith('Pause point'):
        return 'idea', 'pause'
    if head.startswith('Task') or has('checks') or has('counts') or (s.get('eyebrow') or '').startswith('Level Up'):
        return 'practice', 'task'
    return 'idea', 'learn'


for s in SCREENS:
    kind, tip = coach_of(s)
    s['coach'] = {'kind': kind, 'tip': COACH['tips'][tip], 'tipDrafted': True}

# ---------------------------------------------------------------- the content file
ui = json.load(open(UI, encoding='utf-8'))
ui['header'] = H1
ui['menu']['kicker'] = BRAND
ui['coach']['demoOn'] = 'O3'
content = {
    '$comment': "AI in Data, Lesson 4, self-study on the kit (version B for Talia). WRITTEN BY planning/build-content.py from Talia's Mission Guide (../ai-in-data-l04-mission-guide/index.html): do not edit by hand, change the builder and run it again. Every lesson text is hers, word for word and in her order; tests/parity.py proves it (PARITY-REPORT.md). ui holds the kit's interface strings; guide holds her own interface lines.",
    'schemaVersion': 1,
    'lesson': {
        'id': 'aiid-l04-selfstudy', 'code': 'L4', 'program': BRAND, 'module': '', 'title': H1.split(' · ', 1)[1], 'lang': 'en', 'dir': 'ltr',
        'contentVersion': 'Version B for Talia, built from the Mission Guide (version A, 2 Dec 2026)',
        'slice': [s['id'] for s in SCREENS],
        'completion': {'rule': 'finish', 'passMark': 70,
                       '$comment': "The kit asks every lesson for scored questions and a pass mark of 70. Her 13 quiz questions carry it (the first answer counts); the lesson shows no score and has no result screen, because her guide has none."},
    },
    'ui': ui,
    'guide': GUIDE,
    'links': {'changeItOrNot': LIVE + 'ai-in-data-l04-change-it-or-not/', 'whereIsTheFailure': LIVE + 'ai-in-data-l04-where-is-the-failure/'},
    'tooltips': {}, 'characters': {}, 'diagrams': {},
    'chapters': [{'id': c.id, 'n': c.idx, 'title': c.title, 'photo': {k: v for k, v in PHOTO.items()}, 'minutes': c.minutes, 'screens': c.screens,
                  'inSlice': True, 'pauseMarker': None} for c in CHAPTERS],
    'screens': SCREENS,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(content, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(OUT, 'a').write('\n')
print('content/l04.json: %d screens in %d chapters (%s)' % (len(SCREENS), len(CHAPTERS), ', '.join('%s %d' % (c.id, len(c.screens)) for c in CHAPTERS)))
print('questions: %d; pages over the kit word budget (allowed, verbatim): %d' % (len(TRACK), len([s for s in SCREENS if s.get('words')])))
from collections import Counter as _C
print('coach (ours, live for learners since 6 Dec 2026): ' + ', '.join('%s %d' % kv for kv in _C(coach_of(s)[1] for s in SCREENS).items()))
print('bold file names with no student file (no button): ' + (', '.join('%s x%d' % kv for kv in NO_FILE.items()) or 'none'))
print("Talia's approved wording (5 Dec), times applied: " + '; '.join('"%s" x%d' % (o[:40], APPROVED_USED.get(o, 0)) for o, n in APPROVED))
if any(APPROVED_USED.get(o, 0) != 1 for o, n in APPROVED):
    sys.exit('an approved change was not applied exactly once')
