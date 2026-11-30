# Her renge kendi folyo balon şekli: kalp, yıldız, yuvarlak, damla, elmas, çiçek.
import math, urllib.parse
INK = '#2a1a5e'
COLS = [  # açık, orta, koyu
  ('#ff9aa6', '#ff4d62', '#c21f3c'),   # kırmızı
  ('#ffef9a', '#ffc63a', '#d98a00'),   # sarı
  ('#a8f5cf', '#2fd18a', '#0e8f5a'),   # yeşil
  ('#b6dcff', '#3f9cff', '#1a5fd0'),   # mavi
  ('#e0c8ff', '#a36bff', '#6b33d1'),   # mor
  ('#ffc9e8', '#ff6fbf', '#cf3a8e'),   # pembe
]
def star(cx, cy, R, r, n=5):
    pts = []
    for i in range(n * 2):
        a = -math.pi / 2 + i * math.pi / n
        rr = R if i % 2 == 0 else r
        pts.append(f'{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}')
    return ' '.join(pts)
SHAPES = [
  ('path', 'M50 84 C24 66 9 52 9 33 C9 19 19 10 31 10 C40 10 46 15 50 22 C54 15 60 10 69 10 C81 10 91 19 91 33 C91 52 76 66 50 84Z', (50, 84)),
  ('polygon', star(50, 47, 44, 21), (50, 88)),
  ('path', 'M50 6 C73 6 89 23 89 44 C89 66 70 82 50 84 C30 82 11 66 11 44 C11 23 27 6 50 6Z', (50, 84)),
  ('path', 'M50 5 C50 5 85 41 85 60 C85 76 70 87 50 87 C30 87 15 76 15 60 C15 41 50 5 50 5Z', (50, 87)),
  ('polygon', '28,10 72,10 92,34 50,86 8,34', (50, 86)),
  ('flower', None, (50, 86)),
]
def flower(fill, stroke, sw):
    o = ''
    for i in range(5):
        a = -math.pi / 2 + i * 2 * math.pi / 5
        o += f'<circle cx="{50 + 22 * math.cos(a):.1f}" cy="{46 + 22 * math.sin(a):.1f}" r="20" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
    return o + f'<circle cx="50" cy="46" r="22" fill="{fill}"/>'
def shape(kind, d, fill, stroke, sw, extra=''):
    if kind == 'path': return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"{extra}/>'
    if kind == 'polygon': return f'<polygon points="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"{extra}/>'
    return flower(fill, stroke, sw)
def svg(i):
    l, m, dk = COLS[i]
    kind, d, (kx, ky) = SHAPES[i]
    g = f'<defs><radialGradient id="g{i}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="{l}"/><stop offset="0.45" stop-color="{m}"/><stop offset="1" stop-color="{dk}"/></radialGradient></defs>'
    o = g
    # kontur, gövde
    o += shape(kind, d, INK, INK, 9)
    if kind == 'flower':
        o += flower(f'url(#g{i})', 'none', 0)
    else:
        o += shape(kind, d, f'url(#g{i})', f'url(#g{i})', 3)
    # elmasın yüzeyleri
    if i == 4:
        o += f'<path d="M8 34 H92 M28 10 L38 34 L50 86 M72 10 L62 34 L50 86 M38 34 L50 10 L62 34" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-linejoin="round"/>'
    # ip ve düğüm
    o += f'<path d="M{kx} {ky + 3} q-4 5 0 9" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>'
    o += f'<path d="M{kx - 5} {ky + 5} L{kx + 5} {ky + 5} L{kx} {ky - 1}Z" fill="{dk}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    # parlama ve alt gölge
    hx, hy, hr = [(30, 26, 1), (42, 38, 0.8), (34, 24, 1), (40, 48, 0.9), (32, 22, 0.8), (36, 30, 0.9)][i]
    o += f'<ellipse cx="{hx}" cy="{hy}" rx="{9 * hr:.1f}" ry="{6 * hr:.1f}" fill="#fff" opacity="0.85" transform="rotate(-30 {hx} {hy})"/>'
    o += f'<circle cx="{hx + 11 * hr:.1f}" cy="{hy - 5 * hr:.1f}" r="{2.4 * hr:.1f}" fill="#fff" opacity="0.8"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{o}</svg>'
css = ''
for i in range(6):
    s = svg(i)
    open(f'/home/claude/balon/art/b{i}.svg', 'w').write(s)
    uri = 'data:image/svg+xml,' + urllib.parse.quote(s, safe=' /:=,.()-')
    css += f'.b.c{i} {{ background: url("{uri}") center / contain no-repeat !important; }}\n'
open('/home/claude/balon/art/balloons.css', 'w').write(css)
print(len(css))
