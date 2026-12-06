#!/usr/bin/env python3
"""Parity check (the gate): Talia's Mission Guide against this lesson's content, both ways. For her Lesson 14 form
(Lessons 6 and 8, and 10 and 12, have their own).

  1. Nothing lost, order kept: every text node of the source page, in the source's order, is found in the content
     in the same order (word for word; only runs of white space are folded).
  2. Nothing added: every learner string in the content is one of the source's text nodes, a string put together
     from those by a stated rule (a heading repeated on the next screen of the same part, a file name on its button,
     the step names in the bar, her Learn card title as its page's heading), one of her script's two Copy messages,
     or a kit interface string (content.ui). The coach tips are ours and are listed apart.
  3. Her structure: chapter names and minutes, the header, her questions and their keys (data-ok).

It reads the source page with its own parser (it shares no code with planning/build-content.py) and walks the content
by an explicit list of fields; a field it does not know stops the run, so new text cannot slip in unseen. Which page and
which content: planning/lesson.json.

Run from the lesson folder:  python3 tests/parity.py     writes PARITY-REPORT.md, exits 1 on any miss.
"""
import json, os, re, sys, datetime
from collections import Counter
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.dirname(HERE)
CFG = json.load(open(os.path.join(LESSON, 'planning', 'lesson.json'), encoding='utf-8'))
SRC = os.path.normpath(os.path.join(LESSON, CFG['source']))
ORIGINAL = CFG['original']
CONTENT = json.load(open(os.path.join(LESSON, CFG['content']), encoding='utf-8'))
KIT = json.load(open(os.path.join(LESSON, 'kit.json'), encoding='utf-8'))
REPORT = os.path.join(LESSON, 'PARITY-REPORT.md')


def fold(s):
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------ the source: text nodes in order
class Source(HTMLParser):
    """Every text node of <body>, in order, with the chain of tags it sits in; a card's data-why after the card."""
    VOID = {'input', 'br', 'img', 'meta', 'link', 'hr'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.nodes, self.buf, self.script, self.cards = [], [], '', '', []

    def flush(self):
        if self.buf:
            self.nodes.append((self.buf, [t for t, _ in self.stack], ''))
            self.buf = ''

    def handle_starttag(self, tag, attrs):
        self.flush()
        a = dict(attrs)
        if 'data-ans' in a:
            self.cards.append({'id': a.get('id'), 'ans': int(a['data-ans']), 'why': fold(a.get('data-why', ''))})
        if tag not in self.VOID:
            self.stack.append((tag, a))

    def handle_startendtag(self, tag, attrs):
        self.flush()

    def handle_endtag(self, tag):
        self.flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                for t, a in self.stack[i:][::-1]:
                    if 'data-why' in a:
                        self.nodes.append((a['data-why'], [x for x, _ in self.stack[:i + 1]], 'why'))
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


RAW = open(SRC, encoding='utf-8').read()
src = read_source(SRC)
# not carried, with why (listed in the report): her page's own navigation pills (the kit's bar and menu take their place)
html_atoms, nav, part_names, h2s, metas = [], [], [], [], {}
last_h2 = None
for text, tags, kind in src.nodes:
    t = fold(text)
    if not t:
        continue
    if 'nav' in tags:
        nav.append(t)
        continue
    html_atoms.append(t)
    if 'h3' in tags:                      # (her part name sits in a tag inside the h3: <h3><span class='tag'>Try</span></h3>)
        part_names.append(t)
    if tags[-1] == 'h2':
        h2s.append(t)
        last_h2 = t
html_set = set(html_atoms)
# her questions: the right option of each (data-ok="1"), in order
QUIZ_KEYS = [[m == '1' for m in re.findall(r"data-ok='(\d)'", q)] for q in re.findall(r"<div class='q'>(.*?)</div>", RAW, re.S)]
H4S = [fold(re.sub(r'<[^>]+>', '', x)) for x in re.findall(r'<h4>(.*?)</h4>', RAW, re.S)]
# her minutes line under each section heading (p.meta)
for m in re.finditer(r"<h2>(.*?)</h2>(?:<p class='meta'>(.*?)</p>)?", RAW, re.S):
    h2 = fold(re.sub(r'<[^>]+>', '', m.group(1)))
    metas[h2] = fold(m.group(2) or '')
# her script's two feedback openings, exactly as her script writes them
SCRIPT_STRINGS = re.findall(r"'([^']*)'", src.script)

# ------------------------------------------------------------------ the content: learner strings in display order
problems = []
atoms = []  # (text, origin, where)   origin: html | derived | repeat | script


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
            unknown(x, {'t', 'b', 'i', 'href'}, where + ' run')
            if x.get('href') and ("href='%s'" % x['href']) not in RAW:
                problems.append('%s: a link that is not hers: %s' % (where, x['href']))
            put(x['t'], 'html', where)


def unknown(obj, known, where):
    extra = set(obj) - known
    if extra:
        problems.append('%s: field(s) the parity check does not know: %s' % (where, ', '.join(sorted(extra))))


file_buttons = []


def block(b, where):
    t = b['type']
    w = '%s %s' % (where, t)
    if t == 'p':
        unknown(b, {'type', 'text', 'kind', 'k'}, w)
        if b.get('kind') not in (None, 'stuck', 'note', 'meta'):
            problems.append('%s: an unknown kind of paragraph' % w)
        runs(b['text'], w)
    elif t == 'foot':
        unknown(b, {'type', 'text', 'k'}, w)
        put(b['text'], 'html', w)
    elif t == 'list':
        unknown(b, {'type', 'ordered', 'items', 'k'}, w)
        for i in b['items']:
            runs(i, w)
    elif t == 'box':
        unknown(b, {'type', 'title', 'blocks', 'k'}, w)
        put(b.get('title'), 'html', w)
        for x in b['blocks']:
            block(x, where)
    elif t == 'table':
        unknown(b, {'type', 'head', 'rows', 'k'}, w)
        for x in b['head'] + [c for r in b['rows'] for c in r]:
            put(x, 'html', w)
    elif t == 'pre':
        unknown(b, {'type', 'text', 'k'}, w)
        put(b['text'], 'html', w)
    elif t == 'prompt':
        unknown(b, {'type', 'label', 'text', 'copy', 'k'}, w)
        put(b['label'], 'html', w)
        put(b['text'], 'html', w)
        put(b['copy'], 'html', w + ' her Copy button')
    elif t == 'reveal':
        unknown(b, {'type', 'q', 'summary', 'blocks', 'k'}, w)
        if b.get('q') is not None:
            runs(b['q'], w)
        put(b['summary'], 'html', w)
        for x in b['blocks']:
            block(x, where)
    elif t == 'cards':
        unknown(b, {'type', 'items', 'k'}, w)
        for c in b['items']:
            unknown(c, {'title', 'text'}, w)
            put(c['title'], 'html', w)
            runs(c['text'], w)
    elif t == 'turn':
        unknown(b, {'type', 'kind', 'label', 'text', 'k'}, w)
        if b['kind'] not in ('you', 'ai'):
            problems.append('%s: an unknown kind of turn' % w)
        put(b['label'], 'html', w)
        put(b['text'], 'html', w)
    elif t == 'files':
        unknown(b, {'type', 'items', 'k'}, w)
        for f in b['items']:
            unknown(f, {'name', 'href', 'download', 'game'}, w)
            file_buttons.append((f['name'], where))
    else:
        problems.append('%s: a block type the parity check does not know' % w)


BASE = {'id', 'chapter', 'coach', 'step', 'template', 'presentation', 'tracking', 'minutes', 'source', 'wordCount', 'words', 'last', 'cont', 'instruction'}
shown = {}
# the coach: the only learner words that are ours. Every screen's tip must be one of the tips of planning/coach.json,
# marked as drafted; they are listed in the report, never mixed with hers.
COACH = json.load(open(os.path.join(LESSON, 'planning', 'coach.json'), encoding='utf-8'))
coach_tips = []
for s in CONTENT['screens']:
    c = s.get('coach') or {}
    unknown(c, {'kind', 'tip', 'tipDrafted'}, s['id'] + ' coach')
    if c.get('kind') not in ('hello', 'idea', 'practice'):
        problems.append('%s: coach kind %s' % (s['id'], c.get('kind')))
    if c.get('tip') not in COACH['tips'].values() or c.get('tipDrafted') is not True:
        problems.append('%s: a coach tip that is not one of planning/coach.json, or not marked as drafted' % s['id'])
    coach_tips.append(c.get('tip'))
    if s.get('tracking') and s['template'] != 'gQuiz':
        problems.append('%s: a tracked or scored item that is not one of her CHECK questions' % s['id'])


def heading(s, w, name):
    """Her part name: hers the first time a part shows it, a stated repeat on its later screens (and over her
    questions). A page of a section's own text (before its first part) stands under the section's name."""
    part = re.sub(r'(\.a\d+| question)$', '', s.get('source', w))
    seen = shown.setdefault(part, set())
    if name in part_names:
        put(name, 'repeat' if name in seen else 'html', w + ' part name')
        seen.add(name)
    elif name in H4S:
        put(name, 'repeat' if name in seen else 'html', w + ' her card title as the heading')
        seen.add(name)
    else:
        put(name, 'derived', w + ' section name')


quizzes, films = [], []
for s in CONTENT['screens']:
    w = s['id']
    tpl = s['template']
    verb = s['step'].get('verb')
    put(verb, 'derived', w + ' step')
    if tpl == 'title':
        unknown(s, BASE | {'kicker', 'sub', 'quote', 'start', 'styles', 'photo', 'layout'}, w)
        put(s['instruction'], 'html', w)
        # her header line is one line, "course · Self-study Mission Guide · Skill ...": shown as the small line over
        # the title (her course name) and the line under it (the rest)
        put(s['kicker'] + ' · ' + s['sub'], 'html', w + ' header line')
        if s['quote']:
            problems.append(w + ': a quote on the title screen (she wrote none)')
    elif tpl == 'opener':
        unknown(s, BASE | {'lead', 'label', 'ground', 'number', 'squareIcon'}, w)
        # her section heading is one line, "Mission 1 · Map the Pipeline to the Cards": the opener shows its two
        # halves; her minutes line ("About 14 minutes in total ...") is under it
        put(' · '.join(x for x in (s.get('label'), s['instruction']) if x), 'html', w + ' section heading')
        put(s.get('lead'), 'html', w + ' minutes line')
        if s.get('number') and s.get('label') != 'M' + s['number']:
            problems.append(w + ': the number on the opener is not her mission number')
    elif tpl == 'gPage':
        # (tone, ground, photo: the look only, no words)
        unknown(s, BASE | {'tone', 'ground', 'photo', 'blocks'}, w)
        if s.get('tone', 'light') not in ('light', 'dark') or s.get('photo') is not False or s.get('ground', {}).get('kind') not in ('dots', 'darkblur'):
            problems.append(w + ': a look field with an unknown value')
        heading(s, w, s['instruction'])
        for b in s['blocks']:
            block(b, w)
    elif tpl == 'gQuiz':
        unknown(s, BASE | {'ground', 'photo', 'question', 'options'}, w)
        heading(s, w, s['instruction'])
        put(s['question'], 'html', w + ' question')
        for o in s['options']:
            unknown(o, {'id', 'label', 'fb', 'correct'}, w + ' option')
            put(o['label'], 'html', w + ' option')
            put(o['fb'], 'html', w + ' its feedback')
        quizzes.append(s)
    elif tpl == 'video':
        # her film: a screen of its own where version A holds a Vimeo player, her line before it ("Optional video:") as its title
        unknown(s, BASE | {'title', 'ground', 'media', 'stops'}, w)
        heading(s, w, s['instruction'])
        put(s['title'], 'html', w + ' film title')
        if s['stops']:
            problems.append(w + ': the film has stop questions (the source has none)')
        m = s['media']
        for f in [m['src'], m['poster']] + [c['src'] for c in m.get('captions', [])]:
            if not os.path.exists(os.path.join(LESSON, f)):
                problems.append(w + ': film file missing: ' + f)
        films.append(s)
    else:
        problems.append('%s: a template the parity check does not know: %s' % (w, tpl))

players = len(re.findall(r'player\.vimeo\.com/video/', RAW))
if players != len(films):
    problems.append('%d film screens in the content, %d players in version A' % (len(films), players))

# her script's feedback openings: in content.guide, each exactly one string of her script
GUIDE = {k: v for k, v in CONTENT['guide'].items() if k != '$comment'}
for k, v in GUIDE.items():
    if v not in SCRIPT_STRINGS:
        problems.append('content.guide.%s is not a string of her page\'s script: "%s"' % (k, v))
if sorted(GUIDE) != ['copied', 'copyFail']:
    problems.append('content.guide holds lines other than her two Copy messages: %s' % sorted(GUIDE))

# her questions: the same number, the same key, the same reason, in order
if len(quizzes) != len(QUIZ_KEYS):
    problems.append('%d questions in the content, %d in her guide' % (len(quizzes), len(QUIZ_KEYS)))
for s, keys in zip(quizzes, QUIZ_KEYS):
    right = [bool(o.get('correct')) for o in s['options']]
    tr = s.get('tracking') or [{}]
    if right != keys or keys.count(True) != 1 or tr[0].get('correctResponse') != chr(97 + keys.index(True)) or not tr[0].get('id', '').startswith(KIT['idPrefix']):
        problems.append('%s: the key or the tracking id is not her question (data-ok %s)' % (s['id'], keys))

# ------------------------------------------------------------------ 1. nothing lost, order kept
stream = [a for a in atoms if a[1] in ('html', 'repeat')]
pos, lost = 0, []
for t in html_atoms:
    hit = next((i for i in range(pos, len(stream)) if stream[i][0] == t and stream[i][1] == 'html'), None)
    if hit is None:
        anywhere = [a[2] for a in atoms if a[0] == t]
        lost.append((t, 'present on %s, but out of order' % anywhere[0] if anywhere else 'not in the content'))
    else:
        pos = hit + 1

# ------------------------------------------------------------------ 2. nothing added
added = []
for t, origin, where in atoms:
    if origin in ('html', 'repeat') and t not in html_set:
        added.append((t, where))
repeats = [(t, w) for t, o, w in atoms if o == 'repeat']
need, have = Counter(html_atoms), Counter(t for t, o, _ in atoms if o == 'html')
for t in have:
    if have[t] > need[t]:
        added.append(('%s (%d times in the content, %d in the source)' % (t, have[t], need[t]), 'an unstated repeat'))

derived_ok, derived_bad = [], []
for t, origin, where in atoms:
    if origin != 'derived':
        continue
    if where.endswith('step'):
        ok = t in nav or t in part_names
        rule = 'the step name in the bar: her own pill for the section (Start, M1 .. Replay 1 .. Close) or her part name'
    elif where.endswith('section name'):
        ok = any(h == t or h.endswith(' · ' + t) for h in h2s)
        rule = "a page of a section's own text, under the section's name (her heading without its label)"
    else:
        ok, rule = False, '?'
    (derived_ok if ok else derived_bad).append((t, where, rule))
for name, where in file_buttons:
    here = [a[0] for a in atoms if a[2].split(' ')[0] == where]
    (derived_ok if name in here and name in html_set else derived_bad).append((name, where + ' file button', 'a button for a file she names in bold on the same screen'))

# ------------------------------------------------------------------ 3. her structure
struct_bad = []
if len(CONTENT['chapters']) != len(h2s):
    struct_bad.append('%d chapters, %d sections in her guide' % (len(CONTENT['chapters']), len(h2s)))
for ch, h2 in zip(CONTENT['chapters'], h2s):
    if ch['title'] != h2:
        struct_bad.append('chapter %s title: %s (her heading: %s)' % (ch['id'], ch['title'], h2))
    m = re.match(r'([\d.]+) minutes', metas.get(h2, ''))
    if ch['minutes'] != (float(m.group(1)) if m else 0):
        struct_bad.append('chapter %s minutes: %s (her line: %s)' % (ch['id'], ch['minutes'], metas.get(h2)))
h1 = fold(next(t for t, tags, k in src.nodes if tags and tags[-1] == 'h1'))
top = fold(next(t for t, tags, k in src.nodes if tags and tags[-1] == 'p' and 'header' in tags))
if CONTENT['ui']['header'] != h1 or not top.startswith(CONTENT['ui']['menu']['kicker'] + ' · ') or CONTENT['lesson']['title'] not in h1 or CONTENT['lesson']['program'] != CONTENT['ui']['menu']['kicker']:
    struct_bad.append('the header, the menu line or the lesson title is not her header text')
for k in ('tooltips', 'characters', 'diagrams'):
    if CONTENT.get(k):
        problems.append('content.%s is not empty (her guide has none)' % k)

# the source page against Talia's original student file (only a film in place of a "coming soon" line may differ)
orig_note = 'not compared (the production folder is not mounted)'
if os.path.exists(ORIGINAL):
    o = read_source(ORIGINAL)
    oa = Counter(fold(t) for t, tags, k in o.nodes if fold(t))
    sa = Counter(fold(t) for t, tags, k in src.nodes if fold(t))
    only_o = sorted((oa - sa).elements())
    only_s = sorted((sa - oa).elements())
    orig_note = 'the same %d text nodes, except: only in her original %s; only in version A %s' % (sum((oa & sa).values()), only_o or 'nothing', only_s or 'nothing')
    removed = Counter(x['text'] for x in CFG.get('removedByTalia', []))
    gone = sorted((Counter(only_o) & removed).elements())
    if gone != sorted(removed.elements()):
        problems.append('lesson.json removedByTalia: not every removed line is gone from version A (%s)' % sorted((removed - Counter(gone)).elements()))
    only_o = sorted((Counter(only_o) - removed).elements())
    if len(only_o) != len(only_s) or any(a.replace(' coming soon.', '', 1) != b for a, b in zip(only_o, only_s)) or o.script != src.script:
        problems.append('version A differs from Talia\'s original beyond the film in place of "coming soon" and the lines she took out')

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
misses = len(lost) + len(added) + len(derived_bad) + len(struct_bad) + len(problems)
L = []
L.append('# Parity report: Lesson %d Mission Guide (Talia) against the kit lesson (version B)' % CFG['n'])
L.append('')
L.append('Written by `tests/parity.py` on %s. Source: `%s`. Content: `%s`.' % (datetime.date.today().isoformat(), os.path.relpath(SRC, os.path.join(LESSON, '..', '..')), CFG['content']))
L.append('')
L.append('**Result: %s.** %d misses.' % ('PASS' if not misses else 'FAIL', misses))
L.append('')
L.append('| Check | Result |')
L.append('|---|---|')
L.append('| Source text nodes carried, in the source\'s order | %d of %d |' % (len(html_atoms) - len(lost), len(html_atoms)))
L.append('| Learner strings in the content that are not hers (and not kit interface, and not the coach tips below) | %d |' % len(added))
L.append('| Coach tips: OURS, not hers (listed below) | %d different lines on %d screens |' % (len(set(coach_tips)), len(coach_tips)))
L.append('| Her questions, each with her key and her line of feedback per option | %d of %d |' % (len(quizzes), len(QUIZ_KEYS)))
L.append('| Her script\'s two Copy messages, word for word | %s |' % '; '.join('"%s"' % v for v in GUIDE.values()))
L.append('| Version A page against Talia\'s original student file | %s |' % orig_note)
L.append('')
if lost:
    L.append('## Lost or out of order')
    L += ['- "%s": %s' % x for x in lost]
    L.append('')
if added or derived_bad or struct_bad or problems:
    L.append('## Added, or not explained')
    L += ['- "%s" (%s)' % x for x in added]
    L += ['- "%s" (%s; rule: %s)' % x for x in derived_bad]
    L += ['- %s' % x for x in struct_bad + problems]
    L.append('')
L.append('## What is in the content beside her text nodes, and why')
L.append('')
L.append('**Her own lines repeated as a heading (%d).** A part that takes more than one screen shows its part name again on each screen. No new words.' % len(repeats))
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
L.append('- one line of hers shown in two places: her header line (her course name over the title, the rest under it); her section heading on the opener (its label, "M1", and its name).')
L.append('- her Learn cards: each on its own page, her card title ("Learn · Five Places Data Goes") as the page heading.')
L.append('- chapter names in the menu: her section headings; the bar and the menu line: her header.')
L.append('- her AI prompts, closed as on her page: her summary is the button, her prompt opens over the stage with her own Copy button. Her real-run excerpts keep her lines and her "who" line.')
L.append('')
L.append('**Kit interface strings (%d, `content.ui`).** Buttons, the bar, the menu (Previous, Next, Check, Close and so on). Not lesson content; none is shown inside her text.' % len(ui_strings))
L.append('')
L.append('## The coach: ours, not hers')
L.append('')
L.append('The coach is not part of Talia\'s guide. Its texts are ours. Talia allowed the coach for learners in this course (her email, 5 Dec 2026; Dor approved this lesson 6 Dec) and gets its texts (`ai-in-data/AIID-coach-pack-for-Talia.md`). In the lesson it is the round button in the bar; nothing of it is shown inside her pages. Two things are ours:')
L.append('')
L.append('- **The live coach page** (`kit.json` coach.url: %s), framed in the coach panel. Its prompt, grounding pack and screen notes were written from her guide (Practice Studio, `activities/aiid-l%02d-coach`).' % (COACH['url'], CFG['n']))
L.append('- **%d offline tips** (`planning/coach.json`), shown only when the live page does not answer, as the reply to the chip "What do I do here?":' % len(set(coach_tips)))
tc = Counter(coach_tips)
L += ['  - "%s" x %d' % kv for kv in sorted(tc.items(), key=lambda kv: -kv[1])]
L.append('')
L.append('## Source text not carried, with why')
L.append('')
L.append('**Her page\'s own navigation (%d labels).** The kit\'s bar, chapter menu, Previous and Next take their place (her pills name the step in the bar): %s.' % (len(nav), '; '.join('"%s"' % t for t in nav)))
L.append('')
L.append('Everything else on her page is in the content.')
L.append('')
open(REPORT, 'w', encoding='utf-8').write('\n'.join(L))
print('parity: %s, %d misses (%d of %d source text nodes in order; %d questions with her key; %d repeats; %d derived; %d navigation labels not carried; %d coach tips of ours on %d screens). Report: PARITY-REPORT.md'
      % ('PASS' if not misses else 'FAIL', misses, len(html_atoms) - len(lost), len(html_atoms), len(quizzes), len(repeats), len(derived_ok), len(nav), len(set(coach_tips)), len(coach_tips)))
for x in (lost[:12] + added[:12] + derived_bad[:12] + struct_bad + problems):
    print('  MISS', x)
sys.exit(1 if misses else 0)
