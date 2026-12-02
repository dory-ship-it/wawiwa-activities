#!/usr/bin/env python3
"""Builds assets/fonts/aife-sans-pt.woff: a Latin subset of Carlito Regular for the Portuguese text.

Why: the Calibri subset the published Storyline block embeds has no accented letters (á à â ã ç é ê í ó ô õ ú « »),
so Portuguese words would mix two fonts inside one word. Carlito is metric-compatible with Calibri (same widths
and line heights), so in Portuguese the regular slide text is set in this file as a whole (see src/frame.css).
Calibri Bold in the block has every Portuguese letter and is used as it is.

Licence: Carlito, Copyright (c) 2010-2013 tyPoland Lukasz Dziedzic, SIL Open Font License 1.1, Reserved Font
Name "Carlito". A subset is a modified version, so this file carries another family name ("AIFE Sans PT") and
keeps the copyright and licence records of the original (name IDs 0, 13, 14).

Run (macOS, needs fontTools):  python3 tools/subset-carlito.py [path/to/Carlito.ttc or Carlito-Regular.ttf]
"""
import os, sys
from fontTools.ttLib import TTFont, TTCollection
from fontTools.subset import Subsetter, Options

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = sys.argv[1] if len(sys.argv) > 1 else '/System/Library/PrivateFrameworks/FontServices.framework/Versions/A/Resources/Fonts/ApplicationSupport/Carlito.ttc'
OUT = os.path.join(ROOT, 'assets/fonts/aife-sans-pt.woff')
NAME = 'AIFE Sans PT'

if SRC.lower().endswith('.ttc'):
    font = next(f for f in TTCollection(SRC).fonts if f['name'].getDebugName(2) == 'Regular')
else:
    font = TTFont(SRC)

unicodes = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2122}
opt = Options()
opt.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']
opt.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
opt.name_languages = ['*']
opt.hinting = False
opt.notdef_outline = True
sub = Subsetter(opt)
sub.populate(unicodes=unicodes)
sub.subset(font)
for rec in font['name'].names:
    if rec.nameID in (1, 4, 16): rec.string = NAME
    elif rec.nameID == 6: rec.string = NAME.replace(' ', '')
    elif rec.nameID == 3: rec.string = NAME + ' (subset of Carlito Regular 1.103)'
font.flavor = 'woff'
font.save(OUT)
print('wrote', os.path.relpath(OUT, ROOT), os.path.getsize(OUT), 'bytes,', len(font.getBestCmap()), 'characters')
