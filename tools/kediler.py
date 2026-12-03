"""Balon Durağı – 32x32 piksel kediler. Parçalar katman katman çizilir; her parçanın kendi 1 px konturu,
alt-sağ gölgesi ve üst-sol parlaması olur. Çıktı: PNG'ler + oyuna gömülecek data URI'ler."""
import math, json, base64, io, sys, os
from PIL import Image

N = 32
INK = (42, 26, 94)

def hx(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

class Spr:
    def __init__(s):
        s.px = {}
    def put(s, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            s.px[(x, y)] = c
    def part(s, mask, fill, outline=True, shade=None, light=None, pattern=None):
        """mask: set of (x,y). fill: renk ya da (x,y)->renk."""
        for (x, y) in mask:
            c = fill(x, y) if callable(fill) else fill
            if pattern:
                c = pattern(x, y) or c
            edge = any((x + dx, y + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if edge and outline:
                s.put(x, y, INK); continue
            # ışık tam üstten: gölge altta, parlama üstte; sol ve sağ birebir aynı
            if shade is not None and ((x, y + 2) not in mask or ((x - 1, y + 1) not in mask and (x + 1, y + 1) not in mask)):
                c = mix(c, shade, 0.55)
            elif light is not None and ((x, y - 2) not in mask or ((x - 1, y - 1) not in mask and (x + 1, y - 1) not in mask)):
                c = mix(c, (255, 255, 255), light)
            s.put(x, y, c)
    def img(s, scale=1):
        im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        for (x, y), c in s.px.items():
            im.putpixel((x, y), c + (255,) if len(c) == 3 else c)
        return im.resize((N * scale, N * scale), Image.NEAREST) if scale > 1 else im

def ellipse(cx, cy, rx, ry):
    return {(x, y) for x in range(N) for y in range(N) if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1}

def tri(a, b, c):
    def sgn(p, q, r):
        return (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1])
    out = set()
    for x in range(N):
        for y in range(N):
            p = (x + 0.5, y + 0.5)
            d1, d2, d3 = sgn(p, a, b), sgn(p, b, c), sgn(p, c, a)
            if not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0)):
                out.add((x, y))
    return out

def blob_path(pts, r):
    m = set()
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        for k in range(9):
            t = k / 8
            rr = r[i] + (r[i + 1] - r[i]) * t if isinstance(r, list) else r
            m |= ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rr, rr)
    return m

# ------------------------------------------------------------------ kediler
CATS = {
    'ucrenk':  dict(fur='#fff6ea', chest='#ffffff', eye='#3c9a4a', patch=[('#ff9a3c', 'R'), ('#3b2f3f', 'L')]),
    'zipzip':  dict(fur='#aab1c4', chest='#eef0f5', eye='#2fae63', stripes='#6f7790'),
    'yumak':   dict(fur='#ffab4a', chest='#fff3dc', eye='#3f8f3f', stripes='#d9711a', yarn=True),
    'mirmir':  dict(fur='#7f8db0', chest='#b8c2dc', eye='#ffd23a', scarf='#7b45e0'),
    'golge':   dict(fur='#38323f', chest='#4d4658', eye='#62f08a', dark=True),
    'tembel':  dict(fur='#f6e6c8', chest='#fffaf0', eye='#5aa7ff', points='#8a5a3a', sleepy=True, cap='#6f9bff'),
    'komando': dict(fur='#d6c08a', chest='#efe3c2', eye='#3b6fb0', camo=['#a8854e', '#7a5f3c'], bandana='#e2323f', blasters=True, chubby=True),
    'pasa':    dict(fur='#ffffff', chest='#ffffff', eye='#ffb000', mustache='#7a4b26', brows=True),
    'yavru':   dict(fur='#ffffff', chest='#ffffff', eye='#4aa8ff', patch=[('#c3c9d8', 'R')], kitten=True),
}

def draw(c, pose):
    s = Spr()
    fur = hx(c['fur']); chest = hx(c['chest'])
    shade = mix(fur, INK, 0.45) if not c.get('dark') else mix(fur, (0, 0, 0), 0.5)
    wave, sad = pose == 'selam', pose == 'uzgun'
    fat = 1 if c.get('chubby') else 0
    # desen: (x,y) -> renk ya da None
    def furpat(x, y):
        if c.get('stripes'):
            st = hx(c['stripes'])
            if 6 <= y <= 8 and x in (13, 15, 16, 18) and y - 6 <= (2 if x in (15, 16) else 1):
                return st
            if y in (21, 24, 27) and (x <= 10 or x >= 22):
                return st
        if c.get('camo'):
            a, b = hx(c['camo'][0]), hx(c['camo'][1])
            for (cx, cy, rx, ry, col) in ((9, 6, 2.5, 1.6, a), (23, 6.5, 2.2, 1.6, b), (16, 4.5, 2, 1.2, a), (7, 22, 2.5, 2, b), (24, 21, 2.5, 2.5, a), (11, 27, 2, 1.5, a), (22, 27, 2, 1.5, b), (27, 24, 1.5, 2, b)):
                if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                    return col
            return None
        if c.get('points'):
            return None
        for col, side in c.get('patch', []):
            col = hx(col)
            if side == 'R' and ((x >= 17 and y <= 10) or (x >= 19 and 19 <= y <= 25)):
                return col
            if side == 'L' and ((x <= 12 and y <= 8 and x + y <= 17) or (x <= 9 and y >= 24)):
                return col
        return None
    # kuyruk (selamda sola alınır)
    tail_side = -1 if wave else 1
    tx = (lambda x: 31 - x) if tail_side < 0 else (lambda x: x)
    if sad:
        pts = [(tx(23), 29), (tx(27), 29.5), (tx(29.5), 28)]
        s.part(blob_path(pts, [1.8, 1.7, 1.5]), fur, shade=shade, pattern=furpat if not c.get('points') else (lambda x, y: hx(c['points'])))
    else:
        pts = [(tx(23), 28.5), (tx(27), 27.5), (tx(28.8), 24), (tx(28.6), 20), (tx(27.2), 17.5)]
        tm = blob_path(pts, [1.9, 1.8, 1.7, 1.6, 1.5])
        tp = (lambda x, y: hx(c['points']) if y < 23 else None) if c.get('points') else furpat
        s.part(tm, fur, shade=shade, light=0.25, pattern=tp)
    # arka kalçalar ve gövde
    kit = 1 if c.get('kitten') else 0
    for hxc in (9.5 - fat + kit * 2, 22.5 + fat - kit * 2):
        s.part(ellipse(hxc, 26.5 + kit, 4 + fat * 0.5 - kit, 4 - kit), fur, shade=shade, light=0.2, pattern=furpat)
    body = ellipse(16, 23.2 + kit * 1.5, 8.2 + fat * 1.6 - kit * 2, 7.2 - kit * 1.5)
    s.part(body, fur, shade=shade, light=0.2, pattern=furpat)
    s.part(ellipse(16, 23.6 + kit * 1.5, 4.6 + fat - kit, 5.4 - kit * 1.2), chest, outline=False, shade=mix(chest, INK, 0.25))
    # ön patiler
    paws = [(12.6 + kit, 29.6), (19.4 - kit, 29.6)]
    if wave:
        paws = [(12.6, 29.6)]
    pawc = hx(c['points']) if c.get('points') else chest
    for px_, py_ in paws:
        s.part(ellipse(px_, py_, 2.6, 1.9), pawc, shade=mix(pawc, INK, 0.3))
    # kafa
    hy = (12 if not sad else 12.6) + kit * 1.5
    head = ellipse(16, hy, 12.2 if not c.get('kitten') else 12.6, 8.8)
    # kulaklar
    if sad:
        earL, earR = tri((7, 4), (6, 10.5), (0, 12.5)), tri((25, 4), (26, 10.5), (32, 12.5))
        inL, inR = tri((5.6, 6.6), (5.4, 9.8), (2.4, 11)), tri((26.4, 6.6), (26.6, 9.8), (29.6, 11))
    else:
        earL, earR = tri((4, 9), (6, 0.5), (13, 4.2)), tri((28, 9), (26, 0.5), (19, 4.2))
        inL, inR = tri((6, 7), (6.8, 3), (10.8, 5)), tri((26, 7), (25.2, 3), (21.2, 5))
    earfill = hx(c['points']) if c.get('points') else fur
    for e, i in ((earL, inL), (earR, inR)):
        s.part(e, earfill, shade=shade, pattern=furpat if not c.get('points') else None)
        s.part(i, (255, 160, 190) if not c.get('dark') else (150, 90, 120), outline=False)
    s.part(head, fur, shade=shade, light=0.3, pattern=furpat)
    # ağız çevresi
    s.part(ellipse(16, hy + 4.4, 3.6, 2.2), chest, outline=False)
    # gözler
    ey = int(hy) - 1
    eye = hx(c['eye'])
    LINE = (205, 195, 235) if c.get('dark') else INK
    for exc in (9, 19):
        mirror = exc > 16
        if sad or (c.get('sleepy') and not wave):
            # kapalı göz: aşağı bakan kavis
            for dx, dy in ((0, 1), (1, 2), (2, 2), (3, 1)) if sad else ((0, 2), (1, 3), (2, 3), (3, 2)):
                s.put(exc + dx, ey + dy, LINE)
            continue
        # 4x5 iri göz
        rows = ['.oo.', 'okko', 'oeko', 'oeeo', '.oo.']
        for dy, row in enumerate(rows):
            if mirror:
                row = row[::-1]
            for dx, ch in enumerate(row):
                if ch == '.':
                    continue
                col = INK if ch == 'o' else (255, 255, 255) if ch == 'k' else eye
                s.put(exc + dx, ey + dy, col)
        s.put(exc + (2 if mirror else 1), ey + 3, mix(eye, (255, 255, 255), 0.35))
    if sad:
        for tx_ in (10, 21):
            s.put(tx_, ey + 3, (90, 190, 255)); s.put(tx_, ey + 4, (90, 190, 255)); s.put(tx_, ey + 5, (150, 220, 255))
        # kaşlar
        for x, y in ((8, ey - 1), (9, ey - 2), (22, ey - 2), (23, ey - 1)):
            s.put(x, y, LINE)
    if c.get('brows') and not sad:
        for x, y in ((9, ey - 2), (10, ey - 2), (11, ey - 1), (20, ey - 1), (21, ey - 2), (22, ey - 2)):
            s.put(x, y, INK)
    # yanaklar
    for x in (7, 8, 23, 24):
        s.put(x, ey + 5, (255, 140, 175))
    # burun ve ağız
    ny = int(hy) + 3
    s.put(15, ny, (255, 110, 150)); s.put(16, ny, (255, 110, 150))
    if c.get('mustache'):
        pass
    elif sad:
        for x, y in ((14, ny + 3), (15, ny + 2), (16, ny + 2), (17, ny + 3)):
            s.put(x, y, LINE)
    else:
        for x, y in ((14, ny + 1), (15, ny + 2), (16, ny + 2), (17, ny + 1)):
            s.put(x, y, LINE)
    # selam: kalkmış pati ve hareket çizgileri
    if wave:
        arm = blob_path([(23.2, 21.2), (25.6, 18.8), (27, 17)], [1.9, 1.8, 1.7])
        s.part(arm, fur, shade=shade, light=0.2, pattern=furpat)
        s.part(ellipse(27.6, 15.8, 2.6, 2.4), pawc, shade=mix(pawc, INK, 0.3))
        for x, y in ((30, 12), (31, 13), (30, 18), (31, 17)):
            s.put(x, y, (255, 200, 60))
    # aksesuarlar
    if c.get('mustache'):
        m = hx(c['mustache']); d = mix(m, INK, 0.4)
        for x in range(10, 22):
            s.put(x, ny + 1, m)
        for x in list(range(8, 14)) + list(range(18, 24)):
            s.put(x, ny + 2, d)
        for x, y in ((7, ny + 1), (6, ny), (6, ny - 1), (7, ny - 2), (8, ny - 2)):
            s.put(x, y, m); s.put(31 - x, y, m)
        s.put(15, ny + 1, d); s.put(16, ny + 1, d)
    if c.get('bandana'):
        b = hx(c['bandana']); bd = mix(b, INK, 0.35)
        by = int(hy) - 5
        for x in range(5, 27):
            if (x, by) in head and (x, by + 1) in head:
                s.put(x, by, b); s.put(x, by + 1, bd if x % 3 == 0 else b)
        for x, y in ((27, by), (28, by - 1), (29, by - 2), (28, by + 1), (29, by + 2), (30, by + 2)):
            s.put(x, y, b)
    if c.get('blasters'):
        GUN = ['..bb...',
               '.oooooo',
               'oOOOOOw',
               'oOOOOOo',
               'oOoooo.',
               'oOo....',
               'ooo....']
        col = {'o': INK, 'O': (255, 138, 31), 'w': (120, 210, 255), 'b': (63, 182, 255)}
        for sd in ((-1,) if wave else (-1, 1)):
            for gy, row in enumerate(GUN):
                for gx, ch in enumerate(row):
                    if ch != '.':
                        s.put(24 + gx if sd > 0 else 7 - gx, 21 + gy, col[ch])
    if c.get('scarf'):
        sc = hx(c['scarf']); scd = mix(sc, INK, 0.35)
        sy = int(hy) + 8
        for x in range(9, 24):
            s.put(x, sy, sc); s.put(x, sy + 1, scd if x % 2 else sc)
        for x, y in ((11, sy + 2), (11, sy + 3), (12, sy + 2), (12, sy + 4)):
            s.put(x, y, sc)
        s.put(19, sy + 1, (255, 214, 60))
    if c.get('cap'):
        cp = hx(c['cap']); cd = mix(cp, INK, 0.35)
        cy0 = int(hy) - 6
        s.part(tri((8, cy0 + 1.5), (24, cy0 + 1.5), (24, cy0 - 5.5)), cp, shade=cd, light=0.2,
               pattern=lambda x, y: (255, 255, 255) if (x + y) % 6 == 0 else None)
        s.part({(x, y) for x in range(8, 24) for y in (cy0, cy0 + 1)}, (255, 255, 255), shade=(200, 205, 230))
        s.part(ellipse(25.2, cy0 - 5, 1.9, 1.9), (255, 255, 255))
    if c.get('yarn') and not wave:
        y0 = ellipse(4.5, 28.5, 3.2, 3.2)
        s.part(y0, (232, 56, 79), shade=(160, 30, 60), light=0.25)
        for x, y in ((3, 27), (4, 28), (5, 29), (4, 26)):
            s.put(x, y, (255, 150, 165))
    if c.get('dark'):
        # siyah kedide kontur görünsün diye silüetin dışına ince açık hare
        pass
    return s.img()

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kedi_onizleme')
    os.makedirs(out, exist_ok=True)
    sheet = Image.new('RGBA', (N * 3 * 8 + 40, N * len(CATS) * 8 + 10 * len(CATS)), (120, 200, 255, 255))
    uris = {}
    for r, (k, c) in enumerate(CATS.items()):
        uris[k] = []
        for col, pose in enumerate(('normal', 'selam', 'uzgun')):
            im = draw(c, pose)
            im.save(f'{out}/{k}_{pose}.png')
            b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
            uris[k].append('data:image/png;base64,' + base64.b64encode(b.getvalue()).decode())
            big = im.resize((N * 8, N * 8), Image.NEAREST)
            sheet.paste(big, (col * (N * 8 + 20), r * (N * 8 + 10)), big)
    sheet.save(f'{out}/_sayfa.png')
    json.dump(uris, open(f'{out}/uris.json', 'w'))
    # oyuna gömülecek dosya: src/cats.js
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, '..', 'src', 'cats.js'), 'w', encoding='utf-8') as fh:
        fh.write('// tools/kediler.py ile üretildi; elle değiştirme. Her kedi: [normal, selam, üzgün] 32x32 PNG\n')
        fh.write('const CAT_SPRITES = ' + json.dumps(uris, separators=(',', ':')) + ';\n')
    print('ok', sum(len(v) for v in uris.values()))
