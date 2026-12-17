# -*- coding: utf-8 -*-
"""Заглушки по мотивам росписи на стене К2: угловатые фигуры «как из бумаги», тёмный фон (чёрный, тёмно-синий,
тёмно-фиолетовый, тёмно-зелёный), цветные фигуры с мягкими градиентами, кольца и шестигранники.
У каждой обложки своя тема: свой набор символов (скалы — гора, ёлка, костёр; дети — ладошка, звезда, сердце…),
а фигуры, цвета и плотность общие — поэтому картинки разные, но одной серии.
Файлы: site/assets/img/ph/stena-<тема>-<формат>.svg (h 4:3, w 16:9, v 4:5, s 9:16).
Запуск: python tools/mural_art.py (или из build_site.py)."""
import io, os, math, random

OUT = os.path.join(os.path.dirname(__file__), '..', 'site', 'assets', 'img', 'ph')
BG, INK = '#F3EEE6', '#1E1E1E'
RED, YEL, BLU, GRN = '#D9493E', '#F2C14E', '#2FA8E0', '#3DAA4A'
ACCENTS = [RED, YEL, BLU, GRN]
FMT = {'h': (1600, 1200), 'w': (1600, 900), 'v': (1200, 1500), 's': (900, 1600)}


def poly(*pts):
    return 'M' + ' L'.join('%g %g' % p for p in pts) + 'Z'


def ngon(cx, cy, r, n, a0=0):
    return [(round(cx + r * math.cos(a0 + math.tau * i / n), 1), round(cy + r * math.sin(a0 + math.tau * i / n), 1)) for i in range(n)]


def star_pts(cx, cy, R, r, n=5):
    return [(round(cx + (R if i % 2 == 0 else r) * math.cos(-math.pi / 2 + math.pi * i / n), 1),
             round(cy + (R if i % 2 == 0 else r) * math.sin(-math.pi / 2 + math.pi * i / n), 1)) for i in range(2 * n)]


# Алфавит фигур: рисунок в поле 100×100. (путь(и), цвет по умолчанию, допустимый наклон в градусах)
# Путь с дыркой — через fill-rule="evenodd". Строка '!' в начале — белая деталь поверх (снег на горе).
SH = {
    'hand': ([poly((24, 96), (20, 60), (6, 42), (14, 35), (30, 50), (30, 14), (40, 12), (42, 46), (46, 6), (57, 6), (57, 46),
                   (61, 10), (71, 10), (69, 48), (74, 24), (84, 26), (78, 60), (72, 96))], INK, 25),
    'tree': ([poly((50, 0), (62, 20), (38, 20)), poly((46, 18), (54, 18), (54, 100), (46, 100)),
              poly((28, 30), (50, 26), (50, 34), (30, 38)), poly((50, 40), (74, 36), (72, 44), (50, 48)),
              poly((20, 54), (50, 50), (50, 58), (22, 62)), poly((50, 64), (82, 60), (80, 68), (50, 72)),
              poly((14, 78), (50, 74), (50, 82), (16, 86))], INK, 6),
    'moon': ([poly((62, 4), (30, 12), (14, 42), (22, 74), (56, 94), (40, 72), (34, 46), (42, 22))], INK, 30),
    'star': ([poly(*star_pts(50, 52, 50, 21))], YEL, 25),
    'mountain': ([poly((2, 92), (40, 18), (54, 42), (66, 28), (98, 92)), '!' + poly((40, 18), (31, 36), (37, 33), (42, 40), (47, 31))], INK, 0),
    'pin': ([poly((50, 98), (14, 50), (14, 24), (32, 6), (68, 6), (86, 24), (86, 50)) + poly(*ngon(50, 32, 15, 6))], INK, 15),
    'nut': ([poly(*ngon(50, 50, 46, 6, .3)) + poly(*ngon(50, 50, 25, 6, .3))], INK, 40),
    'carabiner': ([poly((30, 6), (64, 4), (82, 20), (86, 60), (72, 94), (34, 96), (14, 76), (12, 30)) +
                   poly((36, 18), (60, 16), (72, 28), (74, 58), (64, 82), (40, 84), (26, 70), (24, 34)),
                   poly((76, 38), (96, 34), (98, 54), (78, 58))], GRN, 35),
    'fire': ([poly((50, 2), (62, 26), (72, 12), (80, 40), (94, 28), (94, 70), (76, 96), (24, 96), (6, 70), (6, 32), (20, 46), (26, 18), (38, 32)) +
              poly((50, 86), (30, 66), (28, 52), (38, 44), (50, 54), (62, 44), (72, 52), (70, 66))], RED, 8),
    'drop': ([poly((50, 2), (78, 50), (80, 72), (66, 94), (34, 94), (20, 72), (22, 50))], BLU, 15),
    'arrow': ([poly((8, 84), (58, 34), (46, 22), (92, 8), (78, 54), (66, 42), (16, 92))], INK, 35),
    'sign': ([poly((44, 22), (53, 22), (53, 100), (44, 100)), poly((14, 6), (78, 4), (94, 18), (80, 32), (16, 32))], INK, 10),
    'hold': ([poly((14, 40), (30, 12), (64, 8), (90, 30), (92, 62), (70, 90), (32, 92), (8, 70)) + poly(*ngon(46, 44, 9, 6))], INK, 90),
    'trophy': ([poly((16, 4), (84, 4), (80, 40), (62, 56), (58, 72), (72, 76), (74, 94), (26, 94), (28, 76), (42, 72), (38, 56), (20, 40)) +
                poly(*star_pts(50, 26, 13, 6))], INK, 5),
    'chalk': ([poly((20, 30), (80, 30), (86, 94), (14, 94)), poly((14, 14), (86, 14), (86, 28), (14, 28)), poly((44, 14), (40, 2), (60, 2), (56, 14))], INK, 15),
    'heart': ([poly((50, 92), (8, 46), (12, 18), (32, 8), (50, 24), (68, 8), (88, 18), (92, 46))], RED, 20),
    'clock': ([poly(*ngon(50, 50, 47, 8, .39)) + poly(*ngon(50, 50, 35, 8, .39)), poly((46, 20), (54, 20), (54, 48), (72, 60), (68, 67), (46, 54))], INK, 0),
    'snow': (['ROT' + poly((45, 2), (55, 2), (55, 98), (45, 98))], BLU, 30),
    'bolt': ([poly((58, 2), (20, 56), (46, 56), (34, 98), (82, 38), (56, 38), (68, 2))], YEL, 15),
    'logs': ([poly((4, 20), (16, 8), (96, 80), (84, 92)), poly((84, 8), (96, 20), (16, 92), (4, 80))], INK, 10),
    'eye': ([poly((2, 50), (28, 22), (72, 22), (98, 50), (72, 78), (28, 78)) + poly(*ngon(50, 50, 20, 6)), poly(*ngon(50, 50, 9, 6))], INK, 15),
    'vee': ([poly((6, 4), (30, 4), (50, 62), (70, 4), (94, 4), (62, 96), (38, 96))], INK, 15),
    'shoe': ([poly((4, 66), (30, 48), (50, 26), (66, 30), (70, 50), (94, 62), (98, 84), (8, 88)), '!' + poly((40, 52), (62, 46), (64, 54), (42, 60))], INK, 15),
    'dumbbell': ([poly((2, 30), (20, 30), (20, 44), (80, 44), (80, 30), (98, 30), (98, 70), (80, 70), (80, 56), (20, 56), (20, 70), (2, 70))], INK, 35),
    'steam': (['STROKE M22 96 L34 74 L20 52 L34 30 L22 8', 'STROKE M50 96 L62 74 L48 52 L62 30 L50 8', 'STROKE M78 96 L90 74 L76 52 L90 30 L78 8'], INK, 10),
    'book': ([poly((2, 22), (46, 14), (50, 20), (54, 14), (98, 22), (98, 88), (54, 82), (50, 90), (46, 82), (2, 88)), '!' + poly((50, 22), (52, 22), (52, 84), (50, 84))], INK, 10),
    'rope': (['STROKE M8 14 L86 24 L14 40 L90 54 L12 70 L84 86'], INK, 20),
    'tee': ([poly((22, 8), (40, 4), (50, 14), (60, 4), (78, 8), (98, 32), (82, 46), (76, 40), (76, 96), (24, 96), (24, 40), (18, 46), (2, 32))], INK, 10),
    'bottle': ([poly((38, 2), (62, 2), (62, 14), (72, 26), (72, 96), (28, 96), (28, 26), (38, 14)), '!' + poly((28, 48), (72, 48), (72, 66), (28, 66))], INK, 15),
}

# Темы обложек: символы по смыслу; первые — крупные «главные»
THEMES = {
    'skaly':  ('Выезд на скалы', ['mountain', 'tree', 'fire', 'moon', 'pin', 'carabiner', 'logs', 'arrow', 'star', 'rope', 'drop']),
    'deti':   ('Детская секция', ['hand', 'star', 'heart', 'arrow', 'hold', 'drop', 'bolt', 'nut', 'vee', 'eye']),
    'sorevn': ('Соревнования', ['trophy', 'star', 'bolt', 'hold', 'arrow', 'clock', 'vee', 'heart', 'nut']),
    'pervyj': ('Первый раз / пробная', ['hand', 'hold', 'shoe', 'chalk', 'arrow', 'heart', 'star', 'eye', 'carabiner']),
    'ofp':    ('ОФП и тренировки', ['dumbbell', 'bolt', 'clock', 'hand', 'arrow', 'drop', 'nut', 'heart']),
    'shop':   ('Магазин', ['tee', 'chalk', 'bottle', 'carabiner', 'shoe', 'star', 'heart', 'nut']),
    'blog':   ('Блог', ['book', 'eye', 'pin', 'arrow', 'star', 'hold', 'moon', 'drop']),
    'sauna':  ('Сауна и отдых', ['steam', 'drop', 'moon', 'heart', 'snow', 'clock', 'star']),
}


# --- Тёмная версия (по просьбе Макса): тёмные фоны, цветные фигуры, мягкий контраст, лёгкие градиенты ---
# Фон по теме: чёрный, тёмно-синий, тёмно-фиолетовый, тёмно-зелёный
DARK = {'black': '#141416', 'navy': '#121a30', 'purple': '#1d1533', 'green': '#122520'}
THEME_BG = {'skaly': 'green', 'deti': 'green', 'sorevn': 'purple', 'pervyj': 'navy', 'ofp': 'black', 'shop': 'black', 'blog': 'navy', 'sauna': 'purple'}
# Градиенты фигур: коралл→малиновый, фиолетовый→синий, жёлтый→коралл, зелёный→бирюзовый, молочный→сиреневый
GRAD = [('#F07A5F', '#C2416E'), ('#8B6CD6', '#4A5BC4'), ('#F2C14E', '#E8715A'), ('#4DB37E', '#2E8FA8'), ('#E9E1D3', '#A996D6')]
# Фигуры как на рефе: концентрические шестигранники, кольца, полукруг
SH['hexrings'] = (['STROKE6 ' + ''.join(poly(*ngon(50, 50, r, 6, .52)) for r in (47, 37, 27, 17))], INK, 30)
SH['rings'] = (['STROKE6 ' + ''.join('M%d 50 A%d %d 0 1 1 %d 50 A%d %d 0 1 1 %d 50Z' % (50 - r, r, r, 50 + r, r, r, 50 - r) for r in (47, 37, 27))], INK, 0)
SH['arcs'] = (['STROKE6 ' + ''.join('M%d 98 A%d %d 0 0 1 %d 98' % (50 - r, r, r, 50 + r) for r in (46, 36, 26))], INK, 90)
SH['half'] = (['M4 60 A46 46 0 0 1 96 60Z'], INK, 180)
SH['disc'] = ([poly(*ngon(50, 50, 48, 40))], INK, 0)
FILL = ['hexrings', 'rings', 'half', 'disc', 'arcs']


def shade(hexc, k):
    c = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(min(255, max(0, int(v * k))) for v in c)


def shape_svg(key, x, y, size, rot, color, bg):
    parts, _, _ = SH[key]
    k = size / 100
    out = []
    for p in parts:
        if p.startswith('!'):
            out.append('<path d="%s" fill="%s"/>' % (p[1:], bg))
        elif p.startswith('ROT'):
            out += ['<path d="%s" fill="%s" transform="rotate(%d 50 50)"/>' % (p[3:], color, a) for a in (0, 60, 120)]
        elif p.startswith('STROKE6'):
            out.append('<path d="%s" fill="none" stroke="%s" stroke-width="5"/>' % (p[8:], color))
        elif p.startswith('STROKE'):
            out.append('<path d="%s" fill="none" stroke="%s" stroke-width="10" stroke-linejoin="miter"/>' % (p[7:], color))
        else:
            out.append('<path d="%s" fill="%s" fill-rule="evenodd"/>' % (p, color))
    return '<g transform="translate(%.0f %.0f) rotate(%d) scale(%.3f) translate(-50 -50)" opacity="%s">%s</g>' % (
        x, y, rot, k, '.92', ''.join(out))


def compose(theme, w, h, seed=0):
    rnd = random.Random(sum(map(ord, theme)) * 31 + seed)
    bg = DARK[THEME_BG[theme]]
    keys = THEMES[theme][1]
    u = min(w, h)
    defs = ''.join('<linearGradient id="g%d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (i, a, b)
                   for i, (a, b) in enumerate(GRAD))
    # фон: крупные тёмные плоскости чуть светлее фона — глубина, как на рефе
    back = '<rect width="%d" height="%d" fill="%s"/>' % (w, h, bg)
    for _ in range(4):
        x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(.35, .6) * max(w, h)
        a0 = rnd.uniform(0, math.tau)
        pts = [(x + r * math.cos(a0 + t), y + r * math.sin(a0 + t)) for t in (0, 2.2, 4.1)]
        back += '<path d="%s" fill="%s"/>' % (poly(*[(round(a), round(b)) for a, b in pts]), shade(bg, rnd.uniform(1.25, 1.6)))
    sizes = [.62, .44, .38, .32, .28, .25, .22, .2, .18, .16, .15, .14]
    placed, out = [], []
    gi = rnd.randrange(len(GRAD))
    si = 0
    for i, sz in enumerate(sizes):
        S = sz * u * (1 + .1 * rnd.random())
        r = S * .5
        for _ in range(1500):
            if i == 0:
                x, y = rnd.uniform(.3, .7) * w, rnd.uniform(.3, .7) * h
            else:
                x, y = rnd.uniform(.02, .98) * w, rnd.uniform(.02, .98) * h
            if all(math.hypot(x - a, y - b) > (r + rr) * .9 + u * .012 for a, b, rr in placed):
                break
        else:
            continue
        placed.append((x, y, r))
        # смысловые символы темы чередуются с геометрией рефа (кольца, шестигранники, полукруги)
        if i % 3 == 2:
            key = FILL[(i // 3) % len(FILL)]
        else:
            key = keys[si % len(keys)]; si += 1
        maxrot = SH[key][2]
        gi = (gi + 1 + rnd.randrange(2)) % len(GRAD)
        out.append(shape_svg(key, x, y, S, rnd.uniform(-maxrot, maxrot), 'url(#g%d)' % gi, bg))
    return '<defs>%s</defs>%s%s' % (defs, back, ''.join(out))


def build():
    os.makedirs(OUT, exist_ok=True)
    files = []
    for t in THEMES:
        for fk, (w, h) in FMT.items():
            svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>\n' % (w, h, w, h, compose(t, w, h))
            fn = 'stena-%s-%s.svg' % (t, fk)
            io.open(os.path.join(OUT, fn), 'w', encoding='utf-8', newline='\n').write(svg)
            files.append(fn)
    return files


if __name__ == '__main__':
    print(len(build()), 'файлов')
