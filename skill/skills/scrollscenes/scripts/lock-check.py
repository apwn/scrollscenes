#!/usr/bin/env python3
"""lock-check.py - check that the sketch and the color pass of a Fresco pair line up (SS-06).

Usage:
  python3 lock-check.py SKETCH COLOR [SKETCH COLOR ...] [--max-shift 2]

For the left, center and right third of each pair it compares edge maps and finds the
shift (dx, dy, in pixels at 1200 px wide) where they match best.
PASS: every third lines up best within --max-shift pixels and the edge correlation is >= 0.6.
WARN: correlation below 0.6 (few lines to compare, judge by eye with a 50% overlay).
FAIL: a third lines up best more than --max-shift pixels away: the pair has drifted.
It checks alignment only. A pair can line up perfectly and still show another product than the
panel before: compare the product across panels with product-check.mjs.
Needs Pillow and numpy. Exit code 0 = no FAIL, 1 = FAIL, 2 = error.
"""
import sys
try:
    from PIL import Image, ImageFilter
    import numpy as np
except ImportError as e:
    print('ERROR: needs Pillow and numpy:', e); sys.exit(2)

args = sys.argv[1:]
max_shift = 2
if '--max-shift' in args:
    i = args.index('--max-shift'); max_shift = int(args[i + 1]); del args[i:i + 2]
if len(args) < 2 or len(args) % 2 or args[0] in ('-h', '--help'):
    print(__doc__); sys.exit(0 if args[:1] in (['-h'], ['--help']) else 2)

def edges(path):
    im = Image.open(path).convert('L')
    w = 1200
    im = im.resize((w, max(1, round(im.height * w / im.width))))
    return np.asarray(im.filter(ImageFilter.FIND_EDGES), dtype=float)

def corr(a, b):
    a = a - a.mean(); b = b - b.mean()
    d = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / d) if d else 0.0

worst = 'PASS'
rank = {'PASS': 0, 'WARN': 1, 'FAIL': 2}
for k in range(0, len(args), 2):
    s, c = edges(args[k]), edges(args[k + 1])
    if s.shape != c.shape:
        print(f'FAIL  {args[k]} / {args[k+1]}: different aspect ratio {s.shape} vs {c.shape}'); worst = 'FAIL'; continue
    h, w = s.shape
    out = []
    status = 'PASS'
    for name, x0, x1 in (('left', 0, w // 3), ('center', w // 3, 2 * w // 3), ('right', 2 * w // 3, w)):
        best = (-2, 0, 0)
        for dy in range(-8, 9):
            for dx in range(-8, 9):
                a = s[8:h - 8, x0 + 8:x1 - 8]
                b = c[8 + dy:h - 8 + dy, x0 + 8 + dx:x1 - 8 + dx]
                v = corr(a, b)
                if v > best[0]: best = (v, dx, dy)
        v, dx, dy = best
        out.append(f'{name} corr {v:.2f} shift ({dx},{dy})')
        if abs(dx) > max_shift or abs(dy) > max_shift: status = 'FAIL'
        elif v < 0.6 and status == 'PASS': status = 'WARN'
    if rank[status] > rank[worst]: worst = status
    print(f'{status}  {args[k]} / {args[k+1]}: ' + '; '.join(out))
print('Alignment only. Whether the product looks the same in every panel: product-check.mjs')
print('RESULT:', worst)
sys.exit(1 if worst == 'FAIL' else 0)
