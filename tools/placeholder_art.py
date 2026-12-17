# -*- coding: utf-8 -*-
"""Графика-заглушки вместо недостающих фото: три мотива в цветах сайта, один стиль.
  trassy  — стена с цветными трассами-стрелками (обложки услуг, блога, мероприятий)
  zacepki — крупные разноцветные зацепки (товары, цены, пустые места)
  figury  — плоские фигуры скалолазов на стене (тренеры, детская секция, пробная)
Каждый рисунок в 4 форматах: -h (4:3, шапки), -w (16:9), -v (4:5, карточки), -s (9:16, видео).
Файлы: site/assets/img/ph/<мотив>-<n>-<формат>.svg. Запуск: python tools/placeholder_art.py.
Рисунки воспроизводимы (фиксированный seed). Это заглушки: по мере появления фото заменить."""
import io, os, math, random

OUT = os.path.join(os.path.dirname(__file__), '..', 'site', 'assets', 'img', 'ph')
G, G2, G3, RED, STONE, STONE2, W = '#2D2D2D', '#3D3D3D', '#202020', '#D9493E', '#F1EFEC', '#E4E0DB', '#FFFFFF'
# цвета трасс и зацепок: фирменный красный + жёлтый уровня + три спокойных «зацепочных»
HOLD = ['#D9493E', '#F2C14E', '#4A86D9', '#4DB37E', '#E784B4', '#FFFFFF']
FMT = {'h': (1600, 1200), 'w': (1600, 900), 'v': (1200, 1500), 's': (900, 1600)}


def blob(cx, cy, r, rnd, n=7, k=.35):
    """Округлая «зацепка»: замкнутая кривая через случайные радиусы."""
    a0 = rnd.random() * math.tau
    pts = []
    for i in range(n):
        a = a0 + math.tau * i / n
        rr = r * (1 - k / 2 + k * rnd.random())
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a) * .8))
    d = 'M%.1f %.1f' % tuple((pts[0][j] + pts[-1][j]) / 2 for j in (0, 1))
    for i in range(n):
        p, q = pts[i], pts[(i + 1) % n]
        d += ' Q%.1f %.1f %.1f %.1f' % (p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    return d + 'Z'


def hold(cx, cy, r, col, rnd, bolt=True):
    s = '<path d="%s" fill="%s"/>' % (blob(cx, cy, r, rnd), col)
    s += '<path d="%s" fill="#000" fill-opacity=".14" transform="translate(%.1f %.1f)"/>' % (blob(cx, cy, r * .55, rnd), r * .18, r * .22)
    if bolt:
        s += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (cx - r * .1, cy - r * .1, max(r * .12, 3), G3)
    return s


def wall(w, h, rnd, bg=G, dots=G2, volumes=True):
    s = '<rect width="%d" height="%d" fill="%s"/>' % (w, h, bg)
    # точки-закладные стены — узором (файл остаётся лёгким)
    pid = 'd' + dots[1:]
    s += ('<pattern id="%s" width="64" height="64" patternUnits="userSpaceOnUse"><circle cx="32" cy="32" r="4" fill="%s"/></pattern>'
          '<rect width="%d" height="%d" fill="url(#%s)"/>') % (pid, dots, w, h, pid)
    if volumes:  # 2 больших объёма-треугольника с гранями
        for _ in range(2):
            x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(.18, .3) * min(w, h)
            p = [(x + r * math.cos(a), y + r * math.sin(a)) for a in [rnd.uniform(0, math.tau)] for a in (a, a + 2.1, a + 4.2)]
            s += '<path d="M%.0f %.0f L%.0f %.0f L%.0f %.0f Z" fill="%s"/>' % (p[0] + p[1] + p[2] + (G2 if bg == G else STONE2,))
            s += '<path d="M%.0f %.0f L%.0f %.0f L%.0f %.0f Z" fill="#000" fill-opacity=".12"/>' % (p[0] + p[1] + (x, y))
    return s


def smooth(pts):
    """Плавная линия через точки (Catmull-Rom → кубические кривые)."""
    d = 'M%.0f %.0f' % pts[0]
    for i in range(len(pts) - 1):
        p0, p1, p2 = pts[max(i - 1, 0)], pts[i], pts[i + 1]
        p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.0f %.0f %.0f %.0f %.0f %.0f' % (c1 + c2 + p2)
    return d


def trassy(w, h, seed):
    rnd = random.Random(seed)
    u = min(w, h)
    s = wall(w, h, rnd)
    cols = rnd.sample(HOLD[:5], 3)
    defs = ''.join('<marker id="a%d" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">'
                   '<path d="M0 0 L10 5 L0 10 Z" fill="%s"/></marker>' % (i, c) for i, c in enumerate(cols))
    for i, c in enumerate(cols):
        x = w * (.18 + .32 * i) + rnd.uniform(-.06, .06) * w
        pts, y = [], h * 1.02
        while y > -h * .02:
            pts.append((x, y))
            y -= u * rnd.uniform(.13, .19)
            x = min(max(x + rnd.uniform(-.13, .13) * u, w * .06), w * .94)
        s += '<path d="%s" fill="none" stroke="%s" stroke-width="%.0f" stroke-linecap="round" stroke-dasharray="%.0f %.0f" marker-end="url(#a%d)" opacity=".9"/>' % (
            smooth(pts), c, u * .012, u * .03, u * .025, i)
        for p in pts[1:-1]:
            s += hold(p[0] + rnd.uniform(-.03, .03) * u, p[1], u * rnd.uniform(.035, .055), c, rnd)
    return defs, s


def zacepki(w, h, seed):
    rnd = random.Random(seed)
    u = min(w, h)
    light = seed % 2 == 0
    s = wall(w, h, rnd, bg=STONE if light else G, dots=STONE2 if light else G2, volumes=False)
    placed = []
    for _ in range(400):
        if len(placed) >= 9:
            break
        r = u * rnd.uniform(.09, .2)
        x, y = rnd.uniform(-.05, 1.05) * w, rnd.uniform(-.05, 1.05) * h
        if all(math.hypot(x - a, y - b) > (r + rr) * .85 for a, b, rr in placed):
            placed.append((x, y, r))
    pal = [c for c in HOLD if not (light and c == W)] + ([G] if light else [])
    for i, (x, y, r) in enumerate(placed):
        s += hold(x, y, r, pal[(i + seed) % len(pal)], rnd)
    return '', s


# Позы: точки суставов относительно таза (0,0), рост фигуры ≈ 1. y вниз.
POSES = {
    'reach': dict(neck=(.02, -.30), head=(.04, -.41), el1=(.14, -.44), ha1=(.17, -.63), el2=(-.16, -.30), ha2=(-.21, -.46),
                  kn1=(.16, .08), fo1=(.10, .27), kn2=(-.12, .14), fo2=(-.21, .30)),
    'flag': dict(neck=(-.04, -.30), head=(-.06, -.41), el1=(-.12, -.46), ha1=(-.10, -.62), el2=(.14, -.38), ha2=(.18, -.54),
                 kn1=(.17, -.01), fo1=(.33, .08), kn2=(-.06, .16), fo2=(-.02, .33)),
    'dyno': dict(neck=(0, -.31), head=(0, -.42), el1=(-.11, -.47), ha1=(-.07, -.65), el2=(.11, -.48), ha2=(.12, -.66),
                 kn1=(-.15, .10), fo1=(-.10, .27), kn2=(.15, .08), fo2=(.13, .25)),
    'rest': dict(neck=(.03, -.30), head=(.05, -.41), el1=(.0, -.47), ha1=(.06, -.63), el2=(-.13, -.18), ha2=(-.08, -.04),
                 kn1=(.18, .04), fo1=(.16, .24), kn2=(-.10, .17), fo2=(-.14, .33)),
}


def figure(pose, x, y, H, body, accent, flip=False, rnd=None, holdcol=None):
    P = POSES[pose]
    f = -1 if flip else 1
    pt = lambda k: (x + f * P[k][0] * H, y + P[k][1] * H) if k != 'hip' else (x, y)
    lw, tw = H * .075, H * .14
    P = dict(P, sh=(P['neck'][0], P['neck'][1] + .035))  # плечи чуть ниже шеи
    line = lambda pts, wd, c: '<path d="M%s" fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" stroke-linejoin="round"/>' % (
        ' L'.join('%.1f %.1f' % pt(k) for k in pts), c, wd)
    s = ''
    if holdcol:  # зацепки под руками и ногами
        for k in ('ha1', 'ha2', 'fo1', 'fo2'):
            p = pt(k)
            s += hold(p[0], p[1] + (H * .025 if k[0] == 'h' else H * .03), H * .05, holdcol, rnd)
    s += line(['hip', 'kn2', 'fo2'], lw, body) + line(['sh', 'el2', 'ha2'], lw, body)
    s += line(['hip', 'neck'], tw, accent)
    s += line(['hip', 'kn1', 'fo1'], lw, body) + line(['sh', 'el1', 'ha1'], lw, body)
    hx, hy = pt('head')
    s += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (hx, hy, H * .07, body)
    bx, by = pt('hip')
    s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%.1f" fill="%s"/>' % (bx - f * H * .07 - H * .035, by - H * .01, H * .07, H * .08, H * .02, G3 if accent != G3 else RED)
    return s


def figury(w, h, seed):
    rnd = random.Random(seed)
    u = min(w, h)
    light = seed % 2 == 1
    s = wall(w, h, rnd, bg=STONE if light else G, dots=STONE2 if light else G2)
    # фоновые зацепки
    for _ in range(14):
        s += hold(rnd.uniform(0, w), rnd.uniform(0, h), u * rnd.uniform(.02, .04), rnd.choice(HOLD[:5]), rnd)
    poses = list(POSES)
    n = 2 if (w / h > 1.2 and seed % 2 == 0) else 1
    for i in range(n):
        H = u * (.62 if n == 1 else .5)
        x = w * ((.5 if n == 1 else (.32 + .38 * i)) + rnd.uniform(-.05, .05))
        y = h * .5 + H * .12
        body = G if light else W
        accent = HOLD[(seed + i * 2) % 5]
        s += figure(poses[(seed + i) % len(poses)], x, y, H, body, accent, flip=(seed + i) % 2 == 1, rnd=rnd, holdcol=HOLD[(seed + i * 2 + 1) % 5])
    return '', s


MOTIFS = {'trassy': trassy, 'zacepki': zacepki, 'figury': figury}
COUNT = 4


def build():
    os.makedirs(OUT, exist_ok=True)
    files = []
    for name, fn in MOTIFS.items():
        for n in range(1, COUNT + 1):
            for fk, (w, h) in FMT.items():
                defs, body = fn(w, h, n * 7 + len(name))
                svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d"><defs>%s</defs>%s</svg>\n' % (w, h, w, h, defs, body))
                fn_ = '%s-%d-%s.svg' % (name, n, fk)
                io.open(os.path.join(OUT, fn_), 'w', encoding='utf-8', newline='\n').write(svg)
                files.append(fn_)
    return files


if __name__ == '__main__':
    print(len(build()), 'файлов в', os.path.normpath(OUT))
