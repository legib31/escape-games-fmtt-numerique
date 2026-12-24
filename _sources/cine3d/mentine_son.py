"""Bandes-son de mentine_scenes.py : python mentine_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)
Petite musique électronique de jeu vidéo : arpèges ronds, basse douce, cloches."""
import sys, math
from son import *
from tri10_suite_son import I, fond, accord, blop, DO, LAM, FA, SOL, REM
MI = (52, 55, 59)
MEL = [76, 0, 0, 79, 0, 0, 84, 0, 83, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 76, 0, 0, 81, 0, 79, 0, 74, 0, 71, 0, 74, 0]


def note_ronde(m, d, v=1., g='carre'):
    """Note de synthé adoucie."""
    x = osc(note(m), d, g) * .16 + osc(note(m), d) * .3; return fondu(filtre(x, 90, 3200) * env(int(d * SR), .006, d * .55), .004, .03) * v


def puce_musique(p, d, acc=(DO, LAM, FA, SOL), mel=MEL, bpm=118, f0=1, niv=.8, fin=None, rythme=1.):
    """Accords en arpèges de doubles croches, un accord par mesure de 4 temps."""
    T = 60 / bpm; t0 = I(f0); end = (I(fin) if fin else d - .4); n = 0
    while t0 + n * T / 4 < end - .1:
        t = t0 + n * T / 4; a = acc[(n // 16) % len(acc)]; k = n % 16; m = a[(0, 1, 2, 1)[n % 4]] + (24 if n % 8 >= 4 else 12)
        p.pose(note_ronde(m, .16), t, .17 * niv, .45 * math.sin(n * .7), .35)
        if k in (0, 6, 8, 14): p.pose(basse(a[0] - 12 if a[0] > 48 else a[0], .32), t, .34 * niv)
        if n % 2 == 0:
            q = mel[(n // 2) % len(mel)]
            if q: p.pose(note_ronde(q, .34), t, .3 * niv, .12, .45); p.pose(cloche(q + 12, .6), t, .05 * niv, -.2, .5)
        if rythme:
            if k in (0, 8): p.pose(caisse(.22, 58), t, .3 * niv * rythme, 0, .15)
            if k in (4, 12): p.pose(fondu(filtre(bruit(.11), 900, 5200) * env(int(.11 * SR), .002, .05), .002, .03) * .5, t, .2 * niv * rythme, .05, .3)
            if n % 4 == 2: p.pose(tic(.025, 7500), t, .13 * niv * rythme, .3)
        n += 1


def voix(p, f, s='salut', v=.42, pan=0., h=1.):
    """La petite voix électronique de Clé-Mentine."""
    N = {'salut': (620, 830, 990), 'oh': (560, 1050), 'hm': (520, 470), 'non': (640, 480, 360), 'triste': (560, 470, 380, 320), 'quoi': (600, 560, 880), 'ouf': (700, 420), 'hourra': (660, 880, 1100, 1320)}[s]; t = I(f)
    for i, a in enumerate(N):
        d = .1 if len(N) < 4 or s == 'hourra' else .15; b = (.96, 1.08) if s in ('salut', 'hourra', 'oh', 'quoi') else (1.05, .93); x = osc([a * h * b[0], a * h * b[1]], d, 'tri') * .5 + osc([a * 2 * h * b[0], a * 2 * h * b[1]], d) * .14; x *= .8 + .2 * np.sin(2 * np.pi * 34 * t_(d)); p.pose(fondu(x, .012, .03) * .6, t, v, pan, .3); t += d * .86


def hop(p, f, pan=0., g=1.): p.pose(fondu(osc([280 * g, 620 * g], .13, 'tri') * .3, .01, .05), I(f), .34, pan, .2)


def tap(p, f, pan=0., v=.4): p.pose(choc_sourd(165, .1), I(f), v, pan, .2); p.pose(plastique(.1), I(f), v * .5, pan, .2)


def sauts(p, f0, f1, n, a, b):
    for i in range(n): u = (i + .5) / n; hop(p, f0 + (f1 - f0) * i / n, a + (b - a) * u, 1 + .08 * i); tap(p, f0 + (f1 - f0) * (i + 1) / n, a + (b - a) * (i + 1) / n)


def papier(p, f, v=.3, pan=0): p.pose(fondu(filtre(bruit(.16), 1800, 7500) * env(int(.16 * SR), .01, .08) * .7, .005, .05), I(f), v, pan, .3)


def donnees(p, d, v=.05):
    """Murmure de la mémoire : petits bips très doux."""
    rd = np.random.default_rng(8); t = .3
    while t < d - .8: p.pose(bip(note(int(rd.choice((84, 86, 88, 91, 93, 96)))), .05, 'sin'), t, v, rd.uniform(-.8, .8), .6); t += rd.uniform(.12, .5)


def base(d, niv=.8, bpm=118, acc=(DO, LAM, FA, SOL), mel=MEL, f0=1, **k): p = Piste(d); fond(p, d, .4); donnees(p, d); puce_musique(p, d, acc, mel, bpm, f0, niv, **k); return p


def intro():
    d = 12.9; p = Piste(d); fond(p, d, .45); donnees(p, d); puce_musique(p, d, bpm=118, f0=1, niv=.55, fin=38, rythme=.6)
    p.pose(fondu(osc([1700, 1300, 520], 1.5, 'tri') * .3, .1, .05), I(4), .5, 0, .4); p.pose(souffle(1.5, 500, 2800)[::-1], I(4), .3, 0, .3); voix(p, 14, 'oh', .4, 0, 1.4); voix(p, 25, 'non', .4, 0, 1.6)
    p.pose(choc_sourd(56, .5), I(40), 1.25, 0, .4); p.pose(metal(380, .7, .8), I(40), .5, 0, .4); p.pose(plastique(.4), I(40), .8, 0, .3); p.pose(choc_sourd(110, .2), I(53), .55, 0, .3); [p.pose(gresille(.14, i), I(f), .42, (-.5, .5, -.2, .3)[i], .3) for i, f in enumerate((41, 45, 50, 56))]
    for i in range(8): q = (-.6, -.4, .4, .7, -.8, .4, .7, -.4)[i]; f1 = 41 + i + 24 + (i * 5) % 9; p.pose(souffle(.6, 500, 3000), I(42 + i * 2), .26, q); papier(p, f1, .5, q); tap(p, f1, q, .42)
    for i, f in enumerate(range(78, 132, 5)): p.pose(cloche((91, 95, 98, 95)[i % 4], .5), I(f), .12, .5 * math.cos(i * 1.2), .5)
    p.pose(fondu(osc([420, 520, 400, 500, 380], 2.0, 'tri') * .12, .1, .3), I(80), .4, 0, .4); voix(p, 100, 'hm', .3, 0, .8); voix(p, 134, 'oh', .55, 0, 1.25); p.pose(pizz(64), I(142), .5, -.4); p.pose(pizz(60), I(168), .5, .4); voix(p, 150, 'non', .4, -.3, 1.2); voix(p, 174, 'non', .4, .3, 1.1)
    p.pose(cordes([45, 52, 57, 60], 3.0, .5), I(197), .32, 0, .5); p.pose(cordes([41, 48, 53, 57], 2.6, .4), I(247), .3, 0, .5); [p.pose(note_ronde(m, .5), I(200 + i * 11), .3, -.3 + .1 * i, .5) for i, m in enumerate((76, 74, 72, 69, 72, 71, 69, 64))]
    voix(p, 203, 'triste', .46, 0, .95); blop(p, 210, 72, .38, -.4); blop(p, 218, 69, .34, .4); voix(p, 232, 'triste', .4, 0, .85); p.pose(souffle(.6, 300, 900)[::-1], I(262), .2); return p


def tapis():
    d = 9.5; p = base(d, .72); r = roulement(d - .4); p.pose(r, .02, .16, 0, .2)
    for i in range(28): p.pose(tic(.03, 1500), I(1 + i * 8), .16, -.3 + .6 * (i % 2), .2)
    for i in range(6): q = -.4 + .2 * i; p.pose(souffle(.5, 500, 2400)[::-1], I(20 + i * 8), .2, q); tap(p, 34 + i * 8, q, .42); p.pose(cloche((72, 74, 76, 79, 81, 84)[i], .9), I(34 + i * 8), .26, q, .5)
    sauts(p, 26, 66, 4, -.9, -.5); voix(p, 76, 'oh', .42, -.4, 1.2)
    for i in range(3): blop(p, 104 + i * 9, 76 + i * 3, .4, -.2 + .4 * i)
    voix(p, 154, 'hm', .38, -.4, 1); voix(p, 192, 'quoi', .46, -.4, 1.1); accord(p, 200, (60, 65, 69, 74)); return p


def bits():
    d = 9.5; p = base(d, .66, 112, (LAM, FA, DO, SOL)); p.pose(souffle(.8, 300, 2400), I(2), .4, -.6); tap(p, 20, -.5, .5); [p.pose(gresille(.16, i), I(f), .4, -.5, .3) for i, f in enumerate((24, 29, 58, 92, 97, 131, 176, 210))]
    for r in range(8):
        for k in range(8): p.pose(bip(note((72, 74, 76, 79, 81, 84, 86, 88)[r] + (0 if k % 2 else 7)), .045), I(26 + r * 9 + k), .17, -.35 + .1 * k, .3)
        p.pose(cloche((72, 74, 76, 79, 81, 84, 86, 88)[r], .8), I(26 + r * 9), .16, 0, .5); p.pose(cloche((72, 76, 79, 81, 84, 88, 91, 96)[r], 1.0), I(150 + r * 5), .22, 0, .6)
    sauts(p, 14, 54, 4, .9, .5); blop(p, 60, 76, .4, -.5); voix(p, 64, 'oh', .46, .5, 1.2); p.pose(souffle(1.4, 400, 3600), I(146), .24, 0, .4); voix(p, 128, 'hm', .36, .5, 1.1); voix(p, 196, 'quoi', .46, .5, 1.05); accord(p, 204, (57, 64, 69, 72)); return p


def tailles():
    d = 9.5; p = base(d, .66, 118, (FA, SOL, DO, LAM))
    for i in range(4): f = 8 + i * 8; q = -.6 + .2 * i; p.pose(choc_sourd(70 + i * 12, .3), I(f + 9), .8, q, .3); p.pose(plastique(.25), I(f + 9), .4, q, .3); p.pose(note_ronde((60, 64, 67, 72)[i], .5), I(f + 9), .5, q, .4); blop(p, 52 + i * 5, 72 + i * 2, .3, q); blop(p, 60 + i * 8, (76, 88, 72, 84)[i], .38, q)
    for i, f in enumerate((74, 98, 124)):
        p.pose(souffle(.7, 500, 2600)[::-1], I(f), .3, .5); p.pose(fondu(osc([240 + 60 * i, 620 + 130 * i], .2) * .5, .01, .08), I(f + 18), .7, .5, .35); p.pose(choc_sourd(100, .2), I(f + 18), .5, .5); p.pose(fondu(osc([200 + 90 * i, 330 + 130 * i], .55, 'tri') * .3, .05, .15), I(f + 19), .5, .5, .3)
    for f in range(154, 226, 16): p.pose(fondu(osc([880, 880], .16, 'carre') * .13 + osc([660, 660], .16) * .2, .01, .04), I(f), .5 if f < 190 else .26, .5, .3)
    voix(p, 58, 'hm', .34, .1, 1.1); hop(p, 156, .1, 1.3); voix(p, 156, 'oh', .55, .1, 1.45); tap(p, 167, .1); voix(p, 172, 'non', .42, .1, 1.3); voix(p, 194, 'quoi', .44, .1, 1); accord(p, 204, (60, 65, 69, 72)); return p


def rangement():
    d = 9.5; p = base(d, .72, 116); sauts(p, 16, 48, 3, -.9, -.6)
    for f, m, q in [(10, 60, 0)] + [(38 + i * 7, 67 + i * 2, -.3 + .3 * i) for i in range(3)] + [(78 + i * 6, 74 + (0, 2, 5, 7, 10)[i], -.5 + .22 * i) for i in range(5)]: blop(p, f, m + 12, .38, q); p.pose(marimba(m, .5), I(f), .42, q, .4)
    for f in (26, 66): p.pose(fondu(osc([500, 1500], .55, 'tri') * .16, .03, .1), I(f), .5, 0, .4); p.pose(souffle(.6, 1500, 5000), I(f), .16, 0, .4)
    voix(p, 58, 'oh', .4, -.6, 1.15); voix(p, 96, 'salut', .42, -.6, 1.1)
    for i in range(5): p.pose(souffle(.5, 500, 2600), I(122 + i * 6), .3, .7); papier(p, 138 + i * 6, .45, .6); tap(p, 138 + i * 6, .6, .4)
    voix(p, 146, 'quoi', .42, -.6, 1.2); blop(p, 166, 79, .4, .6); voix(p, 192, 'hm', .44, -.6, 1); accord(p, 200, (60, 64, 69, 74)); return p


def noms():
    d = 9.5; p = base(d, .7, 112, (LAM, FA, DO, SOL))
    for i in range(6): q = -.5 if i < 3 else .5; p.pose(souffle(.5, 500, 2800), I(8 + i * 9), .32, q); p.pose(plastique(.18), I(19 + i * 9), .42, q); p.pose(marimba((69, 72, 74, 76, 79, 81)[i], .5), I(19 + i * 9), .36, q, .4)
    sauts(p, 26, 60, 4, .9, .6); p.pose(metal(1100, .3, .4), I(66), .26, .3, .4); blop(p, 65, 79, .36, .3)
    for i, f in enumerate((86, 108, 130, 152)): p.pose(souffle(.8, 250, 1300), I(f), .3, (.2, -.4, 0, .2)[i]); p.pose(cloche((81, 84, 79, 86)[i], .8), I(f + 18), .16, (-.4, -.4, .1, .2)[i], .5)
    voix(p, 76, 'hm', .38, .6, 1.05); voix(p, 106, 'oh', .44, .6, 1.2); blop(p, 150, 72, .4, -.4); p.pose(marimba(76, .5), I(152), .4, -.4, .4); voix(p, 190, 'quoi', .46, .6, 1.1); accord(p, 200, (57, 64, 69, 72)); return p


def final():
    d = 8.5; p = base(d, .7, 118); sauts(p, 10, 50, 4, -.9, -.5)
    for i in range(5): f = 14 + i * 13; q = -.3 + .16 * i; m = (72, 76, 79, 81, 84)[i]; p.pose(souffle(1.0, 400, 3000), I(f), .42, (-.7, -.4, 0, .4, .7)[i], .3); p.pose(marimba(m, .6), I(f + 26), .46, q, .4); p.pose(cloche(m + 12, 1.1), I(f + 26), .18, q, .5)
    for f in (101, 104, 107, 110, 113, 116, 120, 122, 124, 126, 128, 130, 132, 137, 141, 145): p.pose(tic(.03, 2300), I(f), .34, .05, .3)
    p.pose(metal(300, .4, .5), I(148), .26, .05, .4); voix(p, 62, 'oh', .44, -.5, 1.2); voix(p, 114, 'salut', .46, -.5, 1.1); hop(p, 126, -.5, 1.2); tap(p, 138, -.5); voix(p, 166, 'salut', .4, -.5, 1.25); accord(p, 172, (60, 64, 67, 72)); return p


def victoire():
    d = 12.9; p = Piste(d); fond(p, d, .4); donnees(p, 3.2)
    for i in range(5): f = 6 + i * 6; m = (72, 76, 79, 84, 88)[i]; p.pose(marimba(m, .5), I(f + 3), .5, -.4 + .2 * i, .4); p.pose(bip(note(m + 12), .1), I(f + 3), .2, -.4 + .2 * i, .3); tap(p, f + 8, -.4 + .2 * i, .26)
    for k in range(12): p.pose(tic(.03, 2300), I(17 + k * 3), .34, 0, .3)
    voix(p, 46, 'oh', .46, -.5, 1.2); p.pose(metal(260, .5, .8), I(56), .6, .2, .4); p.pose(choc_sourd(90, .3), I(61), .9, .2, .4); p.pose(plastique(.2), I(61), .6, .2, .3); hop(p, 66, -.5, 1.3); tap(p, 76, -.5)
    p.pose(fondu(filtre(osc([150, 190, 130], 1.0, 'scie'), 150, 900) * .1, .15, .25), I(70), .7, -.2, .4); p.pose(souffle(1.0, 300, 4200), I(70), .46, 0, .5); [p.pose(cloche(m, 1.6), I(78 + i * 3), .24, -.4 + .2 * i, .6) for i, m in enumerate((79, 84, 88, 91, 96))]; p.pose(cuivre([60, 64, 67, 72], 1.0), I(92), .5, 0, .5); p.pose(choc_sourd(66, .4), I(92), .9, 0, .4)
    puce_musique(p, d, (DO, FA, LAM, SOL), [84, 0, 84, 86, 88, 0, 84, 0, 89, 0, 88, 86, 84, 0, 81, 0, 84, 0, 88, 0, 91, 0, 88, 84, 86, 0, 83, 0, 79, 0, 83, 0], 134, 94, 1.05)
    for i in range(16): q = .5 if i % 2 == 0 else -.5; p.pose(souffle(.5, 600, 3000), I(84 + i * 4.2), .2, q); papier(p, 86 + i * 4.2, .28, q)
    voix(p, 96, 'hourra', .5, -.5, 1); voix(p, 124, 'salut', .44, -.5, 1.2)
    for i in range(8): q = (-.7, -.45, .45, .7)[i % 4]; f = 158 + i * 9; p.pose(souffle(.5, 500, 2600)[::-1], I(f), .24, q); papier(p, f + 14, .42, q); p.pose(marimba((76, 79, 81, 84, 86, 88, 91, 96)[i], .5), I(f + 15), .42, q, .4)
    for n, f in enumerate(range(160, 288, 18)): hop(p, f, 0, 1.1 + .05 * (n % 3)); tap(p, f + 13, 0, .32); n % 2 == 0 and voix(p, f + 2, 'hourra' if n % 4 == 0 else 'salut', .4, 0, 1.15)
    for i, f in enumerate((168, 206, 244)): p.pose(choc_sourd(120, .2), I(f), .4, (-.5, .5, 0)[i], .5); [p.pose(tic(.03, 5200), I(f + 3 + j * 1.5), .18, (-.5, .5, 0)[i], .6) for j in range(9)]
    p.pose(cuivre([60, 64, 67, 72], 1.3), I(284), .5, 0, .5); p.pose(cloche(96, 1.4), I(284), .3, 0, .6); return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]; {f.__name__: f for f in (intro, tapis, bits, tailles, rangement, noms, final, victoire)}[nom]().ecrire(out, fin=.5); print('son', nom, 'ok')
