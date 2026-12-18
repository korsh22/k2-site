# -*- coding: utf-8 -*-
"""Обложки карточек (пока нет фото): рельеф стены и один-два крупных предмета, приглушённые цвета.
Каждая обложка собрана вручную под смысл карточки — функция c_<имя>. Одна обложка — один цвет + тон фона.
Файлы: site/assets/img/ph/kart-<имя>.svg, 16:10. Важное — в полосе по центру: карточки режут картинку до 2:1 и 3:2.
Запуск: python tools/cover_art.py (или из build_site.py)."""
import io, os, math
from mural_art import SH, ngon, poly, OUT

W, H = 1600, 1000
BG = {'black': '#17171a', 'navy': '#151c2e', 'purple': '#1f1a30', 'green': '#15241f'}
# приглушённые пары: светлый край → тёмный край
HUE = {'coral': ('#c8624f', '#8c3d48'), 'violet': ('#7d6cb4', '#494584'), 'ochre': ('#cc9f55', '#a3623f'),
       'teal': ('#4f9a86', '#2b616b'), 'bone': ('#cdc5b9', '#8d839f'), 'blue': ('#5b7cb8', '#374a82')}
LIGHT = (-.5, -.86)  # свет сверху слева


def shade(c, k):
    v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(min(255, max(0, round(x * k))) for x in v)


def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(A, B))


def vol(pts, apex, color, contrast=.3, hole=0):
    """Гранёный объём: грани от вершины к краям, светлее со стороны света."""
    o = ''
    for i, p in enumerate(pts):
        q = pts[(i + 1) % len(pts)]
        mx, my = (p[0] + q[0]) / 2 - apex[0], (p[1] + q[1]) / 2 - apex[1]
        d = math.hypot(mx, my) or 1
        c = shade(color, 1 + contrast * (mx * LIGHT[0] + my * LIGHT[1]) / d)
        o += '<path d="%s" fill="%s" stroke="%s" stroke-width="1.5" stroke-linejoin="round"/>' % (poly(p, q, apex), c, c)
    if hole:
        o += '<path d="%s" fill="#000" fill-opacity=".45"/>' % poly(*ngon(apex[0], apex[1], hole, 6, .3))
    return o


def shadow(d, dx=26, dy=34):
    return '<path d="%s" transform="translate(%d %d)" fill="#000" fill-opacity=".28" fill-rule="evenodd"/>' % (d, dx, dy)


def arrow(x1, y1, x2, y2, w, fill='url(#g)'):
    """Прямая угловатая стрелка, как на росписи: хвост уже, к наконечнику шире."""
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    P = lambda t, s: (round(x1 + ux * t - uy * s, 1), round(y1 + uy * t + ux * s, 1))
    hl = w * 2.1
    d = poly(P(0, -w * .36), P(L - hl, -w * .5), P(L - hl * 1.12, -w * 1.35), P(L, 0), P(L - hl * .94, w * 1.35), P(L - hl, w * .5), P(0, w * .42))
    return shadow(d) + '<path d="%s" fill="%s"/>' % (d, fill)


def obj(key, cx, cy, size, rot=0, fill='url(#g)', cut='#17171a'):
    """Фигура из алфавита росписи (mural_art.SH)."""
    o = ''
    for p in SH[key][0]:
        if p[0] == '!':
            o += '<path d="%s" fill="%s"/>' % (p[1:], cut)
        else:
            o += '<path d="%s" fill="#000" fill-opacity=".28" fill-rule="evenodd" transform="translate(4 5)"/><path d="%s" fill="%s" fill-rule="evenodd"/>' % (p, p, fill)
    return '<g transform="translate(%g %g) rotate(%g) scale(%g) translate(-50 -50)">%s</g>' % (cx, cy, rot, size / 100, o)


def line(pts, w, color, dash=''):
    return '<path d="M%s" fill="none" stroke="%s" stroke-width="%g" stroke-linejoin="miter" stroke-linecap="butt"%s/>' % (
        ' L'.join('%g %g' % p for p in pts), color, w, ' stroke-dasharray="%s"' % dash if dash else '')


def hold(cx, cy, r, color, k=0, sq=.8):
    """Зацепка: гранёный объём с плоским верхом (сдвинут к свету) и отверстием под болт."""
    rr = [1, .8, 1.06, .92, .78, 1.02, .9]
    ring = lambda m, dx, dy: [(round(cx + dx + r * m * rr[(i + k) % 7] * math.cos(math.tau * i / 7 + k * .7), 1),
                               round(cy + dy + r * m * sq * rr[(i + k) % 7] * math.sin(math.tau * i / 7 + k * .7), 1)) for i in range(7)]
    out, top = ring(1, 0, 0), ring(.6, -r * .1, -r * .13)
    o = shadow(poly(*out), r * .12, r * .16)
    for i in range(7):
        n = (i + 1) % 7
        mx, my = (out[i][0] + out[n][0]) / 2 - cx, (out[i][1] + out[n][1]) / 2 - cy
        c = shade(color, .84 + .3 * (mx * LIGHT[0] + my * LIGHT[1]) / (math.hypot(mx, my) or 1))
        o += '<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (poly(out[i], out[n], top[n], top[i]), c, c)
    return o + '<path d="%s" fill="%s"/><path d="%s" fill="#000" fill-opacity=".5"/>' % (
        poly(*top), shade(color, 1.1), poly(*ngon(cx - r * .1, cy - r * .13, round(r * .13, 1), 6, .3)))


class Cover:
    def __init__(s, bg, hue):
        s.bg, s.hue = BG[bg], hue
        s.a, s.b = HUE[hue]
        s.mid = mix(s.a, s.b, .35)
        s.o = []

    def tone(s, k):
        return shade(s.bg, k)

    def add(s, *x):
        s.o += x

    def relief(s, kind):
        """Рельеф стены в тоне фона: крупные гранёные плоскости."""
        t = s.tone
        R = {
            'left': [([(-60, 1060), (-60, 240), (420, 90), (900, 1060)], (330, 620), 1.45)],
            'right': [([(1660, -60), (1660, 900), (1180, 1060), (760, 560), (1010, -60)], (1290, 430), 1.45)],
            'roof': [([(-60, -60), (1660, -60), (1660, 330), (1020, 520), (420, 250), (-60, 420)], (900, 190), 1.45)],
            'floor': [([(-60, 1060), (-60, 720), (520, 560), (1150, 760), (1660, 540), (1660, 1060)], (760, 860), 1.45)],
            'both': [([(-60, -60), (560, -60), (380, 560), (-60, 780)], (190, 260), 1.4), ([(1660, 1060), (900, 1060), (1180, 470), (1660, 250)], (1360, 790), 1.5)],
            'peak': [([(300, 1060), (800, 130), (1380, 1060)], (850, 720), 1.5)],
        }[kind]
        for pts, ap, k in R:
            s.add(vol(pts, ap, t(k), .22))

    def svg(s):
        seam = ''.join('<path d="M%d -10V1010" stroke="#000" stroke-opacity=".2" stroke-width="3"/>' % x for x in (533, 1066))
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d"><defs>'
                '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>'
                '</defs><rect width="%d" height="%d" fill="%s"/>%s%s</svg>\n') % (W, H, W, H, s.a, s.b, W, H, s.bg, seam, ''.join(s.o))


# ---------- Направления ----------
def c_probnaya():  # первая зацепка и стрелка вверх
    c = Cover('navy', 'coral'); c.relief('right')
    c.add(hold(560, 590, 300, c.mid), arrow(930, 560, 1270, 170, 74, c.tone(2.9))); return c

def c_kursy():  # три ступени
    c = Cover('black', 'ochre'); c.relief('roof')
    for i, (x, y) in enumerate([(330, 690), (680, 510), (1030, 330)]):
        c.add(vol([(x, y), (x + 70, y - 70), (x + 350, y - 70), (x + 350, 1060), (x, 1060)], (x + 70, y + 8), mix(c.b, c.a, i / 2), .18))
    return c

def c_gruppa():  # трое рядом
    c = Cover('green', 'teal'); c.relief('floor')
    c.add(hold(1200, 560, 215, c.tone(2.8), 2), hold(390, 600, 240, c.b, 1), hold(800, 440, 310, c.mid, 0)); return c

def c_individ():  # один карабин, крупно
    c = Cover('purple', 'violet'); c.relief('left')
    c.add(obj('carabiner', 830, 500, 860, 24)); return c

def c_samost():  # сам выбираешь путь: две стрелки
    c = Cover('black', 'coral'); c.relief('both')
    c.add(arrow(760, 880, 400, 200, 88, c.tone(3.1)), arrow(850, 880, 1210, 130, 108)); return c

# ---------- Курсы и пакеты ----------
def _chev(n, bg, hue, rel):  # уровень курса = число шевронов
    c = Cover(bg, hue); c.relief(rel)
    y0 = 500 + (n - 1) * 115
    for i in range(n):
        y = y0 - i * 230
        d = poly((480, y + 130), (800, y - 130), (1120, y + 130), (1120, y + 262), (800, y + 2), (480, y + 262))
        c.add(shadow(d, 18, 26), '<path d="%s" fill="%s"/>' % (d, mix(c.b, c.a, (i + 1) / n)))
    return c

def c_start(): return _chev(1, 'navy', 'coral', 'left')
def c_baza(): return _chev(2, 'green', 'ochre', 'right')
def c_rasshirennyj(): return _chev(3, 'purple', 'bone', 'both')

def c_nizhnyaya():  # верёвка через карабин
    c = Cover('navy', 'blue'); c.relief('roof')
    c.add(line([(690, 1040), (800, 560), (930, 250), (1230, -40)], 34, '#000000" stroke-opacity=".3'), line([(670, 1040), (780, 540), (910, 230), (1210, -40)], 34, HUE['bone'][0]),
          obj('carabiner', 800, 500, 680, 14)); return c

def c_uroven():  # выше: ступени и стрелка
    c = Cover('purple', 'coral'); c.relief('floor')
    c.add(arrow(380, 870, 1200, 150, 128)); return c

def c_sila():
    c = Cover('black', 'ochre'); c.relief('right')
    c.add(obj('dumbbell', 800, 500, 1150, -24)); return c

def c_vynoslivost():  # круги
    c = Cover('green', 'teal'); c.relief('left')
    for r, col in ((400, c.tone(2.1)), (290, c.b), (180, c.a)):
        c.add('<path d="%s" fill="none" stroke="%s" stroke-width="44"/>' % (poly(*ngon(860, 500, r, 8, .39)), col))
    return c

def c_skaly():  # гора и луна
    c = Cover('navy', 'bone'); c.relief('floor')
    c.add('<path d="%s" fill="%s"/>' % (poly(*ngon(1190, 270, 105, 9)), HUE['ochre'][0]),
          vol([(250, 1060), (730, 170), (900, 420), (1010, 340), (1420, 1060)], (790, 700), '#59618a', .3),
          vol([(730, 170), (622, 372), (700, 345), (760, 420), (828, 314)], (735, 330), c.a, .12)); return c

def c_tehnika():  # трасса от зацепки к зацепке
    c = Cover('purple', 'violet'); c.relief('right')
    P = [(380, 760), (690, 560), (860, 720), (1180, 300)]
    c.add(line(P, 16, c.tone(3), '46 26'))
    for (x, y), r, k in zip(P, (105, 125, 90, 160), (0, 2, 4, 1)):
        c.add(hold(x, y, r * 1.3, c.mid if r != 160 else HUE['coral'][0], k))
    return c

# ---------- Кому подойдёт / что даёт ----------
def c_dalshe():  # продолжение после пробной
    c = Cover('navy', 'teal'); c.relief('left')
    c.add(arrow(360, 500, 780, 500, 78, c.tone(2.8)), arrow(760, 500, 1270, 500, 100)); return c

def c_nol():  # с нуля: одна зацепка на пустой стене
    c = Cover('black', 'bone'); c.relief('roof')
    c.add(hold(800, 570, 310, c.mid, 1)); return c

def c_para():  # двое в связке
    c = Cover('green', 'ochre'); c.relief('both')
    c.add(obj('carabiner', 1060, 440, 680, -28, c.tone(2.9)), obj('carabiner', 600, 540, 720, 24)); return c

def c_snova():  # возвращение: стрелка с разворотом
    c = Cover('purple', 'coral'); c.relief('floor')
    d = 'M480 160 V600 L630 760 H970 L1120 600 V440'
    c.add('<path d="%s" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="96" transform="translate(22 28)"/>' % d,
          '<path d="%s" fill="none" stroke="url(#g)" stroke-width="96"/>' % d,
          '<path d="%s" fill="%s"/>' % (poly((930, 450), (1310, 450), (1120, 130)), c.a)); return c

def c_cel():  # вершина и флаг
    c = Cover('black', 'coral'); c.add(vol([(300, 1060), (800, 400), (1380, 1060)], (850, 800), '#4a4a52', .3))
    c.add('<path d="M812 110V430" stroke="%s" stroke-width="20"/>' % HUE['bone'][0],
          '<path d="%s" fill="url(#g)"/>' % poly((822, 110), (1290, 190), (1160, 280), (1270, 400), (822, 370))); return c

# ---------- Детям ----------
def c_deti_pervyj():  # поверх картинки текст и кнопки — зацепка в свободном углу справа сверху
    c = Cover('green', 'ochre'); c.relief('left')
    c.add(hold(1330, 320, 185, c.mid, 1)); return c

def c_deti_5():  # крупные «игровые» зацепки
    c = Cover('navy', 'ochre'); c.relief('floor')
    c.add(hold(500, 620, 260, c.mid, 0, .95), hold(1050, 420, 320, HUE['teal'][0], 3, .95)); return c

def c_deti_8():  # первая трасса
    c = Cover('green', 'coral'); c.relief('left')
    P = [(500, 760), (760, 500), (1120, 270)]
    c.add(line(P, 16, c.tone(3.4), '46 26'))
    for (x, y), r, k in zip(P, (120, 145, 170), (0, 2, 1)):
        c.add(hold(x, y, r * 1.3, c.mid, k))
    return c

def c_deti_11():  # нависание и рывок вверх
    c = Cover('purple', 'violet'); c.relief('roof')
    c.add(arrow(590, 920, 1010, 110, 124)); return c

def c_sorevn():
    c = Cover('purple', 'ochre'); c.relief('floor')
    c.add(obj('trophy', 800, 500, 760, 0)); return c

def c_deti_sobytiya():  # карточка почти квадратная, текст сверху, кнопка справа снизу
    c = Cover('navy', 'coral'); c.relief('both')
    c.add(obj('star', 590, 730, 400, 10)); return c


COVERS = {k[2:].replace('_', '-'): v for k, v in list(globals().items()) if k.startswith('c_')}


def build():
    os.makedirs(OUT, exist_ok=True)
    for k, f in COVERS.items():
        io.open(os.path.join(OUT, 'kart-%s.svg' % k), 'w', encoding='utf-8', newline='\n').write(f().svg())
    return list(COVERS)


if __name__ == '__main__':
    print(len(build()))
