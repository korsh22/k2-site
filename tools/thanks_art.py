# -*- coding: utf-8 -*-
"""Иллюстрация страницы «Спасибо»: три весёлые зацепки радуются на мате, вокруг конфетти.
Встраивается в страницу как inline-SVG (tools/build_site.py), движение — в css/landing.css (.ta-*)."""
import math, random
from cover_art import vol, HUE

INK, BONE = '#202020', '#f1efec'


def blob(cx, cy, r, k, n=9, sq=.92):
    rnd = random.Random(k)
    return [(round(cx + r * rnd.uniform(.9, 1.08) * math.cos(a), 1), round(cy + r * sq * rnd.uniform(.9, 1.06) * math.sin(a), 1))
            for a in (2 * math.pi * i / n + .2 for i in range(n))]


def limb(d, w, c): return '<path d="%s" fill="none" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round"/>' % (d, c, w)


def hand(x, y, r):  # ладонь в магнезии
    return '<circle cx="%d" cy="%d" r="%d" fill="%s" fill-opacity=".22"/><circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (x, y, r * 1.7, BONE, x, y, r, BONE)


def shoe(x, y, s, flip=1):  # скальник
    return ('<g transform="translate(%d %d) scale(%s %s)"><path d="M-16 -16h22c4 10 14 12 24 16 6 3 5 14-2 14h-42c-6 0-8-24-2-30z" fill="%s"/>'
            '<path d="M-20 14h50" stroke="#d9493e" stroke-width="6" stroke-linecap="round"/></g>') % (x, y, s * flip, s, BONE)


def face(cx, cy, s, eyes='open'):
    o = '<g transform="translate(%d %d) scale(%s)">' % (cx, cy, s)
    if eyes == 'open':
        for x in (-34, 34):
            o += '<circle cx="%d" cy="-18" r="19" fill="#fff"/><circle cx="%d" cy="-21" r="10" fill="%s"/><circle cx="%d" cy="-26" r="4" fill="#fff"/>' % (x, x + 2, INK, x + 6)
    else:  # зажмурились от радости
        o += limb('M-50 -12q16 -22 32 0', 8, INK) + limb('M18 -12q16 -22 32 0', 8, INK)
    o += '<path d="M-34 14h68c0 26-14 42-34 42s-34-16-34-42z" fill="%s"/><path d="M-18 47c4-12 32-12 36 0-5 6-11 9-18 9s-13-3-18-9z" fill="#d9493e"/>' % INK
    return o + '</g>'


def art():
    rnd = random.Random(7)
    o = '<svg class="ta" viewBox="0 0 640 560" role="img" aria-label="Весёлые зацепки радуются вашему заказу">'
    # мат
    o += '<path d="M50 478h540l30 46H20z" fill="#4a4a4a"/><path d="M20 524h600v20a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10z" fill="#3a3a3a"/>'
    for x, r in ((132, 62), (320, 100), (516, 66)):
        o += '<ellipse class="ta-sh" cx="%d" cy="500" rx="%d" ry="10" fill="#000" fill-opacity=".35"/>' % (x, r)
    c, t, y = HUE['coral'][0], HUE['teal'][0], HUE['ochre'][0]
    # главная
    o += '<g class="ta-j ta-j1">' + limb('M278 384v84', 20, '#8c3d48') + limb('M362 384v84', 20, '#8c3d48') + shoe(272, 478, 1.15, -1) + shoe(368, 478, 1.15)
    o += limb('M212 254q-54 -44 -50 -124', 20, '#8c3d48') + limb('M428 254q54 -44 50 -124', 20, '#8c3d48') + hand(162, 118, 19) + hand(478, 118, 19)
    o += vol(blob(320, 288, 128, 5, 10), (308, 262), c, .16) + face(320, 290, 1.3, 'shut') + '</g>'
    # маленькая слева
    o += '<g class="ta-j ta-j2">' + limb('M108 440v34', 13, '#a3623f') + limb('M152 440v34', 13, '#a3623f') + shoe(104, 482, .8, -1) + shoe(156, 482, .8)
    o += limb('M80 380q-34 -26 -36 -66', 13, '#a3623f') + limb('M184 384q28 -8 40 -36', 13, '#a3623f') + hand(44, 306, 13) + hand(226, 342, 13)
    o += vol(blob(130, 392, 66, 3), (124, 380), y, .16) + face(130, 392, .68, 'shut') + '</g>'
    # маленькая справа
    o += '<g class="ta-j ta-j3">' + limb('M494 436v38', 13, '#2b616b') + limb('M540 436v38', 13, '#2b616b') + shoe(490, 482, .8, -1) + shoe(544, 482, .8)
    o += limb('M464 384q-26 -8 -36 -36', 13, '#2b616b') + limb('M568 374q34 -28 34 -72', 13, '#2b616b') + hand(426, 342, 13) + hand(602, 294, 13)
    o += vol(blob(516, 384, 70, 11, 8), (510, 372), t, .16) + face(516, 386, .72) + '</g>'
    # конфетти
    cols = [HUE[k][0] for k in ('coral', 'ochre', 'teal', 'violet', 'bone')]
    pts = [(60, 60), (120, 200), (232, 40), (262, 110), (320, 34), (392, 78), (420, 22), (548, 52), (590, 150), (556, 226), (30, 170), (610, 236), (96, 108), (500, 190), (212, 170), (352, 122)]
    for i, (x, yy) in enumerate(pts):
        s = rnd.choice((9, 12, 15)); a = rnd.randrange(360)
        d = rnd.choice(('M0 %d L%d %d L-%d %d Z' % (-s, s, s * .8, s, s * .6), 'M-%d -%d h%d l-%d %d h-%d z' % (s, s * .5, s * 2, s * .4, s, s * 1.5)))
        o += '<g transform="translate(%d %d) rotate(%d)"><path class="ta-c" style="animation-delay:-%.1fs" d="%s" fill="%s"/></g>' % (x, yy, a, i * .43, d, cols[i % 5])
    return o + '</svg>'
