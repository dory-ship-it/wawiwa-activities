#!/usr/bin/env python3
"""Builds the lesson's content file from Talia's Mission Guide, word for word (version B, on the self-study kit).

The builder for her Lesson 14 form (Lessons 10 and 12 have their own, from the same base): a header and her pills,
then sections (her opening section, M1 .. M10, Before You Leave), each an h2 ("M1 · Trace What Leaves"), her minutes
line (p.meta, "18 minutes · Try 10 · Check 3 ..."), then parts under h3 ("Try", "Check", "Apply", "Annotated Replay 1
· ...") with paragraphs, lists, AI prompts with her Copy button (details.prompt), questions with a line of feedback per
option (div.q), her "Check your result" boxes (div.help), Learn cards, "Stuck?" cards, Pause cards, real-run excerpts
(div.pr, div.ai, each with her "who" line), a table, a case line (pre.case). What is the lesson's own is in
planning/lesson.json (which page, which files, which game); this file holds no lesson text. Every learner-facing string
is read from her page, her two Copy messages from her page's own script.

What this file does decide: where a long part is split over screens (by the measured height of each block,
planning/heights.json; planning/breaks.json by hand), which kit icon a step gets, and which student file a bold file
name downloads.

Run from the lesson folder:  npm run build   (python3 planning/build-content.py && node tools/stamp.mjs)
The independent proof that nothing was lost or added is tests/parity.py (PARITY-REPORT.md).
"""
import json, os, re, sys
from collections import Counter
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.dirname(HERE)
CFG = json.load(open(os.path.join(HERE, 'lesson.json'), encoding='utf-8'))
SRC = os.path.normpath(os.path.join(LESSON, CFG['source']))
OUT = os.path.join(LESSON, CFG['content'])
VERBATIM = "SME text kept verbatim (Talia's condition)"
N = CFG['n']

# ---------------------------------------------------------------- a small HTML tree
VOID = {'input', 'br', 'img', 'meta', 'link', 'hr'}
BLOCK = {'ul', 'ol', 'table', 'div', 'p', 'pre', 'h3', 'h2', 'details', 'section'}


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
        return ''.join(k if isinstance(k, str) else ('\n' if k.tag == 'br' else k.text()) for k in self.kids)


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
    """Inline content as runs: plain text, bold (her strong), her italics (em)."""
    runs = []

    def walk(n, marks):
        for k in n.kids:
            if isinstance(k, str):
                runs.append([squash(k), dict(marks)])
            elif k.tag in skip or any(c in skip for c in k.cls):
                continue
            elif k.tag in ('b', 'strong'):
                walk(k, {**marks, 'b': True})
            elif k.tag in ('i', 'em'):
                walk(k, {**marks, 'i': True})
            elif k.tag == 'br':
                runs.append([' ', dict(marks)])
            elif k.tag == 'a' and k.attrs.get('href'):
                walk(k, {**marks, 'href': k.attrs['href']})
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
    merged = [[squash(t), m] for t, m in merged if t]
    if len(merged) == 1 and not merged[0][1]:
        return merged[0][0]
    return [{'t': t, **m} for t, m in merged]


def plain(r):
    return r if isinstance(r, str) else ''.join(x['t'] for x in r)


def one(n):
    return squash(n.text()).strip()


def lines_of(n):
    """Her text with its own line breaks (a prompt, a real-run excerpt): spaces inside a line squashed, the lines kept."""
    t = n.text().replace('\r', '')
    out = [squash(l).strip() for l in t.split('\n')]
    while out and not out[0]:
        out.pop(0)
    while out and not out[-1]:
        out.pop()
    return re.sub(r'\n{3,}', '\n\n', '\n'.join(out))


# ---------------------------------------------------------------- the source page
raw = open(SRC, encoding='utf-8').read()
tree = Tree()
tree.feed(raw)
body = tree.root.first(tag('body'))
header = body.first(tag('header'))
H1 = one(header.first(tag('h1')))
SUB = one(header.first(tag('p')))          # "AI for Smarter Data Work · Self-study Mission Guide · Skill 6 Recurring Report"
PROGRAM, SUB_REST = SUB.split(' · ', 1)     # her course name leads the line
FOOT = one(body.first(tag('footer')))
NAV = {a.attrs['href'].lstrip('#'): one(a) for a in body.first(tag('nav')).all(tag('a'))}   # her pills, by section id
NAV_ORDER = list(NAV.values())

# her page's script: her two Copy messages, word for word ("Copied" / "Select the text and copy")
SCRIPT = re.search(r'<script>(.*?)</script>', raw, re.S).group(1)
m = re.search(r"b\.textContent=ok\?'([^']*)':'([^']*)'", SCRIPT)
if not m:
    sys.exit('her copy script changed: the two messages were not found')
GUIDE = {'copied': m.group(1), 'copyFail': m.group(2),
         '$comment': "Her page's own interface lines, read from her script: what her Copy button says after a copy, and when the copy did not work."}

FILE_RE = re.compile(r'^[A-Za-z0-9_.-]+\.(xlsx|docx|pdf|html|csv|md|txt)$')
FILES = {}
for name in CFG['files']:
    FILES[name] = {'href': 'assets/files/' + name, 'download': True}
    if not os.path.exists(os.path.join(LESSON, 'assets', 'files', name)):
        sys.exit('student file missing in assets/files: ' + name)
# her game: the live game page, unchanged, opened inside the lesson (as in Lessons 4, 6, 8)
for name, link in CFG['games'].items():
    FILES[name] = {'href': '@links.' + link, 'game': True}
NO_FILE = {}  # bold file names with no student file: listed in the build report


def files_of(*riches):
    """A download row for every bold file name in these texts that has a student file."""
    items = []
    for r in riches:
        for run in ([] if isinstance(r, str) else r):
            name = run['t'].strip()
            if run.get('b') and FILE_RE.match(name):
                if name in FILES:
                    if name not in [i['name'] for i in items]:
                        items.append({'name': name, **FILES[name]})
                else:
                    NO_FILE[name] = NO_FILE.get(name, 0) + 1
    return {'type': 'files', 'items': items} if items else None


def with_files(block, *riches):
    f = files_of(*riches)
    return [block, f] if f else [block]


# ---------------------------------------------------------------- her blocks
def is_quiz(n):
    return n.tag == 'div' and 'q' in n.cls


def is_learn(n):
    return n.tag == 'div' and 'card' in n.cls and 'learn' in n.cls


def quiz_of(n):
    """Her question: the question line, then each option with its own line of feedback."""
    kids = n.els()
    question = one(kids[0])
    opts = []
    for i, k in enumerate(kids):
        if k.tag == 'button' and 'opt' in k.cls:
            fb = kids[i + 1]
            assert fb.tag == 'p' and 'fb' in fb.cls, 'an option without its feedback line'
            opts.append({'id': chr(97 + len(opts)), 'label': one(k), 'fb': one(fb), **({'correct': True} if k.attrs.get('data-ok') == '1' else {})})
    if [o for o in opts if o.get('correct')].__len__() != 1:
        sys.exit('a question without exactly one right option: ' + question)
    return {'question': question, 'options': opts, 'ans': next(i for i, o in enumerate(opts) if o.get('correct'))}


def table_of(n):
    t = n.first(tag('table'))
    head = [one(x) for x in t.all(tag('th'))]
    rows = [[one(c) for c in tr.els() if c.tag == 'td'] for tr in t.first(tag('tbody')).els() if tr.tag == 'tr']
    return {'type': 'table', 'head': head, 'rows': rows}


def reveal_of(details, q=None):
    """A details element of hers: its summary is the button, what it holds opens under it."""
    kids = details.els()
    body = [k for k in kids if k.tag != 'summary']
    if len(body) == 1 and body[0].tag == 'div' and 'reveal' in body[0].cls:
        body = body[0].els()
    b = {'type': 'reveal', 'summary': one(details.first(tag('summary'))), 'blocks': blocks_of(body)}
    if q is not None:
        b['q'] = q
    return b


def blocks_of(nodes):
    """Source elements, in order, as content blocks."""
    out = []
    for n in nodes:
        c = n.cls
        if n.tag == 'p' and 'meta' in c:
            out.append({'type': 'p', 'kind': 'meta', 'text': rich(n)})   # her note line on a replay
        elif n.tag == 'p' and 'video' in c:
            out.append({'type': 'p', 'kind': 'note', 'text': rich(n)})   # her placeholder for a film to come
        elif n.tag == 'p':
            r = rich(n)
            if plain(r):
                out += with_files({'type': 'p', 'text': r}, r)
        elif n.tag in ('ol', 'ul'):
            items = [rich(li) for li in n.els() if li.tag == 'li']
            out += with_files({'type': 'list', 'ordered': n.tag == 'ol', 'items': items}, *items)
        elif n.tag == 'details' and 'prompt' in c:
            out.append({'type': 'prompt', 'label': one(n.first(tag('summary'))), 'text': lines_of(n.first(tag('pre'))), 'copy': one(n.first(has('copy')))})
        elif n.tag == 'details':
            out.append(reveal_of(n))
        elif n.tag == 'div' and 'help' in c:
            out += [reveal_of(d) for d in n.els()]                     # her "Check your result" boxes
        elif n.tag == 'div' and 'pause' in c:
            kids = n.els()
            out.append(reveal_of(kids[1], q=rich(kids[0])))           # her Pause question and its Compare
        elif n.tag == 'div' and 'stuck' in c:
            out.append({'type': 'p', 'kind': 'stuck', 'text': rich(n.first(tag('p')))})
        elif n.tag == 'div' and 'card' in c:
            # her card: a title (h4) and what it holds ("Files for this lesson", "Troubleshooting Ladder")
            kids = n.els()
            title = one(kids[0]) if kids and kids[0].tag == 'h4' else None
            out.append({'type': 'box', **({'title': title} if title else {}), 'blocks': blocks_of(kids[1:] if title else kids)})
        elif n.tag == 'div' and ('pr' in c or 'ai' in c):
            out.append({'type': 'turn', 'kind': 'you' if 'pr' in c else 'ai', 'label': one(n.first(has('who'))), 'text': lines_of(n.first(tag('pre')))})
        elif n.tag == 'div' and 'scroll' in c:
            out.append(table_of(n))
        elif n.tag == 'pre':
            out.append({'type': 'pre', 'text': lines_of(n)})          # her case line
        else:
            sys.exit('unread source element: <%s class="%s">' % (n.tag, ' '.join(c)))
    return out


# ---------------------------------------------------------------- how much fits on one screen
# Rough heights in stage pixels; the measure is planning/heights.json, written by tests/fit-report.mjs --write (each
# block's real height in the browser, answers open). A block with no measure yet gets the estimate below; run the
# report and build again. planning/breaks.json corrects a part by hand.
CPL, LINE = 104, 30
PANEL, HEAD, GAP, SAFE = 536, 64, 14, 6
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
        return lines(plain(b['text']), CPL) * LINE + (26 if b.get('kind') else 0)
    if t == 'list':
        return sum(lines(plain(i), CPL - 8) * 28 + 8 for i in b['items'])
    if t == 'turn':
        return 44 + lines(b['text'], CPL - 4) * 25 + 26
    if t == 'cards':
        return sum(lines(b_['title'] + ' ' + plain(b_['text']), CPL - 10) * 32 + 30 for b_ in b['items'])
    if t == 'reveal':
        return lines(plain(b.get('q', '')), CPL) * LINE + 56 + sum(est(x) + 10 for x in b['blocks']) + 20
    if t in ('files', 'prompt'):
        return 58
    if t == 'box':
        return 40 + sum(est(x) + 10 for x in b['blocks'])
    if t == 'table':
        return 40 + len(b['rows']) * 46
    if t == 'pre':
        return 24 + lines(b['text'], CPL) * 26
    return 40


def pack(blocks, budget, breaks=None):
    """Blocks in order over as few screens as fit. What is never parted: a files row from the block that names the
    file; her AI prompts from the steps that run them ("open it below"); the AI's excerpt from the prompt it answers."""
    units = []
    for b in blocks:
        prev = units[-1][-1] if units else None
        stay = prev is not None and (
            b['type'] == 'files'
            or (b['type'] == 'prompt' and prev['type'] in ('list', 'prompt', 'files'))
            or (b['type'] == 'turn' and b['kind'] != 'you' and prev['type'] == 'turn'))
        if stay:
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


def budget_of():
    return PANEL - HEAD - SAFE


BREAKS = {}
if os.path.exists(os.path.join(HERE, 'breaks.json')):
    BREAKS = json.load(open(os.path.join(HERE, 'breaks.json')))
    BREAKS.pop('$comment', None)

# ---------------------------------------------------------------- steps: her part names, a kit icon each
ICONS = [
    (r'^Start', 'start'), (r'^(Mission|M\d)', 'flag'), (r'^Replay', 'history'), (r'^Try$', 'hand'), (r'^Apply', 'workbook'), (r'^Learn', 'learn'),
    (r'CHECK|Check', 'check-circle'), (r'^Go deeper', 'document'), (r'^Close', 'finish'), (r'^Troubleshooting', 'stairs'),
    (r'^Snag', 'list'), (r'^Annotated', 'history'), (r'^Run', 'speech'), (r'^What the AI said', 'lightbulb'), (r'^Recovery', 'wrench'),
    (r'', 'route'),
]
SPARE = ['compass', 'search', 'eye', 'ruler', 'tag', 'folder', 'lightbulb', 'wrench', 'speech', 'list', 'route']


class Chapter:
    def __init__(self, idx, title, minutes):
        self.idx, self.id, self.title, self.minutes = idx, 'm%d' % idx, title, minutes
        self.screens, self.verbs, self.icons = [], set(), set()

    def step(self, verb):
        if verb in self.verbs:
            return {'join': True}
        icon = next(i for p, i in ICONS if re.search(p, verb))
        if icon in self.icons:
            icon = next(i for i in SPARE if i not in self.icons)
        self.verbs.add(verb)
        self.icons.add(icon)
        return {'verb': verb, 'icon': icon}


SCREENS, CHAPTERS, TRACK = [], [], []
# her films (version A: a Vimeo player where her line said "coming soon"); in the kit the same cut as a local file,
# keyed by the id of her section the film stands in (planning/films.json; none: no film in this lesson)
_FP = os.path.join(HERE, 'films.json')
FILMS = {k: v for k, v in json.load(open(_FP, encoding='utf-8')).items() if not k.startswith('$')} if os.path.exists(_FP) else {}

PHOTO = {'src': 'assets/img/nora-desk.jpg', 'position': '50% 50%', 'temp': False, 'place': 'left-middle',
         'source': "A still from the course's own films (wawiwa-video/public/shots/aiid/scene_last.jpg, Nora at her desk), 1920 x 1080."}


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


def page(ch, verb, instruction, blocks, dark=False, **more):
    # the look (Dor, 3 Dec 2026: lean on the kit's design): a Learn or Close page is a key idea, on the kit's dark
    # ground; every page the learner works on is on the light dots ground. No photo behind her text.
    s = {'template': 'gPage', 'presentation': True, 'instruction': instruction, 'tone': 'dark' if dark else 'light',
         'ground': {'kind': 'darkblur' if dark else 'dots'}, 'photo': False}
    s.update({k: v for k, v in more.items() if v})
    s['blocks'] = blocks
    return add(ch, s, verb)


def pages(ch, verb, instruction, blocks, k, chip=None, dark=False):
    keyed(blocks, k)
    out = None
    for n, scr_blocks in enumerate(pack(blocks, budget_of(), breaks=BREAKS.get(k))):
        out = page(ch, verb, instruction, scr_blocks, dark=dark, chip=chip, source=k, cont=bool(n) or None)
    return out


sections = body.first(tag('main')).all(tag('section'))
for mi, sec in enumerate(sections):
    sid = sec.attrs['id']                      # start, m1 .. mn, r1, r2, close
    kids = sec.els()
    h2 = one(kids[0])                          # "M1 · Trace What Leaves", "Your Workflow Is on Trial", "Before You Leave"
    kids = kids[1:]
    meta = None
    if kids and 'meta' in kids[0].cls:
        meta = one(kids[0])                    # "18 minutes · Try 10 · Check 3 · Learn 2 · Apply 3"
        kids = kids[1:]
    label, _, name = h2.partition(' · ')
    mm = re.match(r'([\d.]+) minutes', meta or '')
    minutes = float(mm.group(1)) if mm else 0   # (Before You Leave states no minutes: none are added)
    ch = Chapter(mi, h2, minutes)
    CHAPTERS.append(ch)

    if mi == 0:
        add(ch, {'template': 'title', 'presentation': True, 'kicker': PROGRAM, 'instruction': H1, 'sub': SUB_REST, 'quote': '', 'start': 'startLesson',
                 'styles': ['g-title'], 'photo': {k: v for k, v in PHOTO.items() if k != 'place'}, 'layout': 'title'}, NAV[sid])
    opener = {'template': 'opener', 'presentation': True, 'instruction': name or label, 'lead': meta, 'ground': {'kind': 'full'}}
    if name:
        opener['label'] = label
    num = re.fullmatch(r'M(\d+)', label)
    if num:
        opener['number'] = num.group(1)
    else:
        opener['squareIcon'] = {'start': 'flag', 'close': 'finish'}.get(sid, 'history')
    add(ch, opener, None if mi == 0 else NAV[sid])

    # her parts: an h3 ("Try") and what follows it; what stands before the first h3 is the section's own text
    parts, cur = [], {'name': None, 'nodes': []}
    for k in kids:
        if k.tag == 'h3':
            if cur['name'] or cur['nodes']:
                parts.append(cur)
            cur = {'name': one(k), 'nodes': []}
        else:
            cur['nodes'].append(k)
    if cur['name'] or cur['nodes']:
        parts.append(cur)

    last = None
    for pi, part in enumerate(parts):
        key = '%s.%d' % (ch.id, pi)
        pname = part['name'] or name or label  # the section's own text: under the section's name (a stated repeat)
        verb = part['name'] or (NAV[sid] if mi else None)
        if sid.startswith('r') or (verb and len(verb) > 16):
            # (a long part name is no step of its own in the bar: "Troubleshooting Ladder", "Run A · the prompt",
            # "What the AI said (excerpt)" do not fit side by side beside the coach button; its screens join the
            # step before. A replay section is one step, her pill "Replay 1")
            verb = None
        dark = sid == 'close'
        run, vi = [], 0

        def flush():
            global last
            if run:
                last = pages(ch, verb, pname, blocks_of(run), '%s.a%d' % (key, vi), dark=dark)
                run.clear()
        nq = 0
        for n in part['nodes']:
            if is_quiz(n):
                flush()
                vi += 1
                nq += 1
                q = quiz_of(n)
                tid = 'L%d_%sQ_%d' % (N, sid.upper(), nq)
                TRACK.append(tid)
                last = add(ch, {'template': 'gQuiz', 'presentation': True, 'instruction': pname, 'source': '%s question' % key,
                                'ground': {'kind': 'dots'}, 'photo': False, 'question': q['question'], 'options': q['options'],
                                'tracking': [{'id': tid, 'type': 'choice', 'correctResponse': chr(97 + q['ans']), 'scored': True, 'bloom': 'Apply', 'result': 'graded'}]},
                           verb)
            elif is_learn(n):
                # her Learn card: a key idea, on its own page on the kit's dark ground, her card title as the heading
                flush()
                vi += 1
                kk = n.els()
                last = pages(ch, None, one(kk[0]), blocks_of(kk[1:]), '%s.a%d' % (key, vi), dark=True)
                vi += 1
            elif n.tag == 'div' and 'vid' in n.cls:
                # her film: the line before the player ("Optional video:") is its title line; the film gets a screen of its own
                tp = run.pop()
                assert plain(rich(tp)).startswith('Optional video'), sid
                flush()
                vi += 1
                last = add(ch, {'template': 'video', 'presentation': True, 'instruction': pname, 'title': plain(rich(tp)), 'source': key,
                                'ground': {'kind': 'darkblur'}, 'media': FILMS[sid], 'stops': []}, verb)
            else:
                run.append(n)
        flush()
    if mi == len(sections) - 1:
        last['blocks'].append({'type': 'foot', 'text': FOOT})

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
    if t in ('p', 'foot'):
        return words(plain(b['text']))
    if t == 'list':
        return sum(words(plain(i)) for i in b['items'])
    if t == 'turn':
        return words(b.get('label')) + words(b['text'])
    if t == 'cards':
        return sum(words(c['title']) + words(plain(c['text'])) for c in b['items'])
    if t == 'reveal':
        return words(plain(b.get('q', ''))) + words(b['summary']) + sum(block_words(x) for x in b['blocks'])
    if t == 'box':
        return words(b.get('title')) + sum(block_words(x) for x in b['blocks'])
    if t == 'table':
        return sum(words(x) for x in b['head']) + sum(words(x) for r in b['rows'] for x in r)
    if t == 'pre':
        return words(b['text'])
    if t == 'prompt':
        return words(b['label'])           # (closed on the page: its text opens over the stage)
    if t == 'files':
        return sum(1 for f in b['items'])
    return 0


for s in SCREENS:
    if s['template'] == 'gPage':
        n = sum(block_words(b) for b in s['blocks'])
        s['wordCount'] = n
        if n > 45:
            s['words'] = {'max': n, 'why': VERBATIM}
    elif s['template'] == 'gQuiz':
        # (everything on the screen once the question is answered: her part name, her tag, the question, the options,
        # her feedback opening and her reason)
        n = words(s['instruction']) + words(s['question']) + sum(words(o['label']) for o in s['options']) + max(words(o['fb']) for o in s['options'])
        s['wordCount'] = n
        if n > 45:
            s['words'] = {'max': n, 'why': VERBATIM}

# ---------------------------------------------------------------- the coach (ours, not hers: planning/coach.json)
COACH = json.load(open(os.path.join(HERE, 'coach.json'), encoding='utf-8'))


def coach_of(s):
    """The kit's coach kind of a screen and which of our tips it gets, from what the screen is."""
    t, head = s['template'], s.get('instruction', '')
    blocks = s.get('blocks', [])
    if t == 'title':
        return 'hello', 'title'
    if t == 'opener':
        return 'idea', 'opener'
    if t == 'video':
        return 'idea', 'video'
    if t == 'gQuiz':
        return 'practice', 'quiz'
    if any(f.get('game') for b in blocks if b['type'] == 'files' for f in b['items']):
        return 'practice', 'game'
    if any(b['type'] == 'reveal' for b in blocks) and not (re.match(r'^(Try|Apply)', head) or any(b['type'] == 'prompt' for b in blocks)):
        return 'practice', 'selfcheck'   # (her PAUSE / Pause questions, her "Check your result" boxes)
    if s['chapter'] == CHAPTERS[-1].id:
        return 'idea', 'close'
    if blocks and all(b['type'] == 'p' and b.get('kind') == 'stuck' for b in blocks):
        return 'idea', 'stuck'
    if head.startswith('Go deeper'):
        return 'idea', 'deeper'
    if any(b['type'] == 'turn' for b in blocks):
        return 'idea', 'replay'
    if re.match(r'^(Try|Apply|Troubleshooting|Snag)', head) or any(b['type'] == 'prompt' for b in blocks):
        return 'practice', 'task'
    return 'idea', 'learn'


for s in SCREENS:
    kind, tip = coach_of(s)
    s['coach'] = {'kind': kind, 'tip': COACH['tips'][tip], 'tipDrafted': True}

# ---------------------------------------------------------------- the content file
ui = json.load(open(os.path.join(HERE, 'ui.json'), encoding='utf-8'))
ui['header'] = H1
ui['menu']['kicker'] = PROGRAM
ui['coach']['demoOn'] = 'O3'
ui['record']['fileName'] = CFG['record']
content = {
    '$comment': "AI in Data, Lesson %d, self-study on the kit (version B). WRITTEN BY planning/build-content.py from Talia's Mission Guide (%s): do not edit by hand, change the builder and run it again." % (N, CFG['source']),
    'schemaVersion': 1,
    'lesson': {
        'id': CFG['id'], 'code': CFG['code'], 'program': PROGRAM, 'module': '', 'title': H1.split(' · ', 1)[1], 'lang': 'en', 'dir': 'ltr',
        'contentVersion': 'Version B, built from the Mission Guide (version A, 6 Dec 2026)',
        'slice': [s['id'] for s in SCREENS],
        'completion': {'rule': 'finish', 'passMark': 70,
                       '$comment': "The kit asks every lesson for scored questions and a pass mark of 70. Her CHECK questions carry it (the first answer counts); the lesson shows no score and has no result screen, because her guide has none."},
    },
    'ui': ui,
    'guide': GUIDE,
    'links': dict((link, CFG['live'] + CFG['gamePages'][link] + '/') for link in CFG['games'].values()),
    'tooltips': {}, 'characters': {}, 'diagrams': {},
    'chapters': [{'id': c.id, 'n': c.idx, 'title': c.title, 'photo': {k: v for k, v in PHOTO.items()}, 'minutes': c.minutes, 'screens': c.screens,
                  'inSlice': True, 'pauseMarker': None} for c in CHAPTERS],
    'screens': SCREENS,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(content, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(OUT, 'a').write('\n')
print('%s: %d screens in %d chapters (%s)' % (CFG['content'], len(SCREENS), len(CHAPTERS), ', '.join('%s %d' % (c.id, len(c.screens)) for c in CHAPTERS)))
print('questions (scored, first answer): %d' % len(TRACK))
print('pages over the kit word budget (allowed, verbatim): %d' % len([s for s in SCREENS if s.get('words')]))
print('coach (ours, live for learners): ' + ', '.join('%s %d' % kv for kv in Counter(coach_of(s)[1] for s in SCREENS).items()))
print('bold file names with no student file (no button): ' + (', '.join('%s x%d' % kv for kv in NO_FILE.items()) or 'none'))
print('her pills, in her order: ' + ' | '.join(NAV_ORDER))
