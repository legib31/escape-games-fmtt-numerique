"""Bandes-son de plan_scenes.py : python plan_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)"""
import sys
from son import *
from tri10_suite_son import I, fond, musique, accord, blop
from atelier10_son import pas, court_circuit

DO, LAM, FA, SOL, REM, SIB, MI = (48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50), (50, 53, 57), (46, 50, 53), (40, 44, 47)


def voix(p, f, notes, v=.42, pan=-.4, d=.11):
    """Voix de Graphito : petite flûte en bois."""
    x = []
    for a, b in notes: y = osc([a, b, b], d, 'tri') * .8 + filtre(bruit(d), 1200, 4000) * .12 + osc([a * 3, b * 3, b * 3], d) * .1; x += [fondu(y, .012, .04) * .42, np.zeros(int(.02 * SR))]
    p.pose(np.concatenate(x), I(f), v, pan, .3)


def bond(p, f0, f1, n, pan0=-.6, pan1=0., v=.4):
    """Petits bonds du crayon : ressort au départ, toc de bois à l'arrivée."""
    T = (f1 - f0) / n
    for i in range(n):
        q = pan0 + (pan1 - pan0) * i / max(1, n - 1); d = .2; p.pose(fondu(osc([260, 480, 620], d, 'tri') * np.linspace(1, .2, int(d * SR)), .01, .05) * .3, I(f0 + i * T + T * .12), v * .5, q, .15)
        p.pose(marimba(55 + i % 2 * 3, .2), I(f0 + (i + 1) * T - 1), v, q, .15); p.pose(choc_sourd(210, .1), I(f0 + (i + 1) * T - 1), v * .6, q)


def papier(d=.5, v=1.):
    n = int(d * SR); return fondu(filtre(bruit(d), 1800, 8000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * np.cumsum(np.linspace(9, 16, n)) / SR))), .02, .12) * .5 * v


def mine(d):
    """Crayon qui trace sur le papier."""
    n = int(d * SR); return fondu(filtre(bruit(d), 1500, 5200) * (.6 + .4 * np.sin(2 * np.pi * 31 * t_(d))) + osc(330, d) * .012, .03, .05) * .5


def cadenas(p, f, d=24, pas_=6, pan=.2, v=.35):
    for i in range(5):
        F = d + i * pas_; k = 0; u = 0
        while u < 1: p.pose(tic(.03, 3500), I(f) + F / 24 * u, v * (.5 + .5 * u), pan - .1 + .05 * i); k += 1; u = 1 - (1 - k / 11) ** 1.0 if False else (k / 11) ** 1.7
        p.pose(metal(1700 + 120 * i, .14, .6), I(f + F), v * 1.3, pan - .1 + .05 * i, .25)


def intro():
    d = 12.9; p = Piste(d); fond(p, d); musique(p, d, (FA, DO, REM, SIB), [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 76, 0, 79, 0, 72, 0, 77, 0, 74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 70, 0, 74, 0], 100, 1, .8, 200)
    for f in (3, 16, 30, 44): p.pose(papier(.55), I(f), .45, .6 - .012 * f, .2); p.pose(souffle(.5, 300, 1800), I(f), .25, .5 - .01 * f)
    bond(p, 8, 44, 3, -.8, -.4); voix(p, 60, [(700, 700), (760, 900)], .36); p.pose(papier(.3), I(104), .3, .1)
    for i in range(7): p.pose(marimba((72, 74, 76, 77, 79, 81, 84)[i], .25), I(110 + i * 7), .14, .1, .3)
    voix(p, 108, [(800, 1200)], .4); voix(p, 156, [(880, 1100), (1100, 1480), (1320, 1760)], .46); p.pose(cloche(84, 1.4), I(160), .2, .2, .5)
    bond(p, 188, 210, 2, -.5, -.1)
    for f in (216, 232): p.pose(crissement(.22), I(f - 2), .3, .1); p.pose(choc_sourd(85, .3), I(f + 7), .75, .2, .3); p.pose(metal(330, .3, .6), I(f + 7), .4, .2, .3)
    voix(p, 214, [(420, 520)], .36, -.2, .2); voix(p, 230, [(420, 560)], .36, -.2, .2); cadenas(p, 214)
    p.pose(cuivre([53, 59], .35), I(248), .42, .1, .4); voix(p, 256, [(900, 760), (760, 560)], .46, -.1, .16)
    for i, m in enumerate((65, 69, 72, 76)): p.pose(cloche(m + 12, 1.8), I(264) + i * .09, .18, .1 * i, .6)
    p.pose(cordes([53, 57, 60, 64], 2.0, .4), I(262), .28, 0, .5); return p


def traits():
    d = 9.5; p = Piste(d); fond(p, d); bond(p, 1, 26, 2, -.8, -.5); p.pose(souffle(.6, 400, 2600), I(32), .5, -.4, .2)
    musique(p, d, (DO, FA, SOL, DO), [72, 76, 79, 76, 72, 76, 79, 76, 77, 81, 84, 81, 77, 81, 84, 81, 79, 83, 86, 83, 79, 83, 86, 83], 112, 44, .75)
    for a, b, q in ((47, 62, 0), (62, 69, .3), (70, 84, 0), (84, 92, -.3)): p.pose(mine((b - a) / 24), I(a), .55, q, .1); p.pose(marimba(72 + (a - 47) // 6, .2), I(b), .25, q, .3)
    p.pose(souffle(.6, 400, 2600), I(93), .45, -.3, .2); p.pose(marimba(55, .25), I(108), .5, -.5); voix(p, 100, [(880, 1300)], .4)
    for f, m, n in ((92, 76, 1), (122, 79, 2), (146, 83, 3), (174, 84, 4)): blop(p, f, m, .36, .5); p.pose(cloche(m, .8), I(f + 2), .12, .5, .4)
    for f, k in ((114, 6), (119, 6)): [p.pose(tic(.03, 4000), I(f) + i * .05, .28, 0) for i in range(k)]
    p.pose(mine(.5), I(138), .4, 0, .1); p.pose(mine(.5), I(164), .4, 0, .1); voix(p, 186, [(880, 1100), (1100, 1480)], .46); accord(p, 190, (60, 67, 72, 76)); return p


def vues():
    d = 9.5; p = Piste(d); fond(p, d)
    for i in range(17): f = 4 + i + 14; p.pose(marimba((60, 62, 64, 67, 69, 72, 74, 76, 79)[i % 9], .2), I(f), .26, -.3, .2); p.pose(choc_sourd(230 - i * 4, .08), I(f), .3, -.3)
    p.pose(roulement(1.6), I(1), .3, -.3); musique(p, d, (REM, SIB, FA, DO), [74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 70, 0, 74, 0, 77, 0], 104, 42, .7)
    for f, m, q in ((48, 72, -.2), (92, 76, -.3), (122, 79, -.6)): p.pose(souffle(.3, 600, 3000), I(f - 4), .4, q); blop(p, f, m, .4, q)
    p.pose(souffle(.8, 400, 3000), I(56), .5, .1, .3); p.pose(marimba(84, .4), I(76), .4, .2, .4); p.pose(papier(.3), I(70), .3, .2)
    for f, m, q in ((100, 77, .2), (130, 81, .5)): blop(p, f, m, .36, q); voix(p, f + 6, [(600, 900)], .0); p.pose(cloche(m, 1), I(f + 3), .15, q, .4)
    bond(p, 140, 168, 2, .9, .5); voix(p, 172, [(760, 1100), (1100, 1000)], .42, .5); accord(p, 200, (58, 65, 70, 74)); return p


def echelle():
    d = 9.5; p = Piste(d); fond(p, d); bond(p, 1, 30, 5, -.8, .1); musique(p, d, (SOL, DO, REM, SOL), [79, 0, 83, 0, 86, 0, 83, 0, 76, 0, 79, 0, 84, 0, 79, 0], 108, 1, .7)
    p.pose(souffle(1.0, 300, 2400), I(33), .5, .2, .2); p.pose(plastique(.15), I(65), .6, -.3); [p.pose(tic(.02, 5000), I(66) + i * .035, .22, -.5 + .03 * i) for i in range(9)]
    blop(p, 74, 76, .4, -.3); voix(p, 78, [(620, 680), (680, 900)], .4, .1, .13); voix(p, 106, [(760, 1300)], .42, .1)
    n = int(1.6 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.geomspace(1300, 180, n)) / SR) * .2, .05, .1), I(104), .5, .1, .4); p.pose(souffle(1.5, 300, 2600), I(106), .5, .3, .3); blop(p, 112, 79, .36, .2); blop(p, 118, 84, .36, .2)
    p.pose(choc_sourd(65, .5), I(142), 1.0, .5, .3); p.pose(marimba(43, .5), I(142), .6, .5, .3); p.pose(metal(520, .4), I(158), .3, .4, .2); p.pose(plastique(.2), I(164), .5, .6, .2); blop(p, 162, 88, .32, .5)
    voix(p, 150, [(880, 1100), (1100, 1480)], .45, .1); bond(p, 166, 178, 1, .1, .1); bond(p, 182, 194, 1, .1, .1); accord(p, 194, (55, 62, 67, 71)); return p


def cotes():
    d = 9; p = Piste(d); fond(p, d); bond(p, 1, 30, 3, .9, .4); musique(p, d, (FA, DO), [77, 0, 81, 0, 79, 0, 76, 0], 104, 1, .7, 44)
    n = int(.6 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.linspace(1500, 520, n)) / SR) * .25, .02, .05), I(44), .5, .3, .2)
    p.pose(cloche(96, .5), I(58), .3, .1, .3); p.pose(choc_sourd(90, .4), I(58), .8, .1, .3); p.pose(filtre(bruit(.5), 300, 2600) * env(int(.5 * SR), .003, .25), I(58), .9, .1, .3); voix(p, 60, [(1100, 1600), (1500, 1100)], .5, .4)
    for i in range(7): p.pose(fondu(osc([700 - 40 * i, 300], .07) * .3, .005, .03), I(68 + i * 5), .3, .1, .3)
    for f, q in ((84, 500), (90, 700), (96, 900)): p.pose(cloche(90 + q // 200, .25), I(f), .25, .4, .2); p.pose(choc_sourd(160, .1), I(f), .4, .4)
    for i in range(4): blop(p, 74 + i * 5, 74 - i * 2, .3, -.3 + .15 * i); blop(p, 98 + i * 7, 79 + i * 3, .38, .4 + .1 * (i % 2)); p.pose(cloche(79 + i * 3, .9), I(100 + i * 7), .13, .5, .4)
    voix(p, 88, [(700, 640), (600, 440)], .42, .4, .16); musique(p, d, (REM, SIB, DO), [74, 0, 77, 0, 81, 0, 77, 0], 100, 120, .7); voix(p, 164, [(620, 700), (700, 1000)], .42, .4, .13); p.pose(cordes([50, 57, 62, 65], 1.8, .3), I(170), .28, 0, .5); return p


def erreurs():
    d = 9.5; p = Piste(d); fond(p, d)
    for i, f in enumerate(range(8, 43, 8)): p.pose(choc_sourd(140 + 15 * (i % 2), .12), I(f), .4, -.8 + .1 * i, .15)
    musique(p, d, (DO, SOL), [72, 76, 79, 0, 72, 76, 79, 0, 74, 79, 83, 0, 74, 79, 83, 0], 116, 1, .7, 76)
    blop(p, 54, 79, .4, -.5); blop(p, 58, 84, .3, -.5); bond(p, 42, 72, 3, .9, .5); p.pose(souffle(.6, 400, 2400), I(74), .4, .5, .2)
    musique(p, d, (LAM, MI), [0, 69, 0, 0, 0, 68, 0, 0], 100, 84, .7, 164)
    for f in (92, 112, 130, 150): p.pose(souffle(.6, 500, 1700), I(f), .28, 0, .2); p.pose(marimba(69 + (f // 9) % 5, .2), I(f), .2, 0, .4)
    voix(p, 94, [(500, 560)], .32, .5, .16); voix(p, 132, [(540, 600)], .32, .5, .16)
    p.pose(cuivre([55, 61], .3), I(170), .55, .3, .4); p.pose(cuivre([54, 60], .7), I(179), .55, .3, .4); p.pose(choc_sourd(100, .3), I(172), .5, .4, .2); voix(p, 173, [(1000, 1500), (1500, 1300)], .46, .5)
    p.pose(fondu(osc([520, 420, 300], .5, 'tri') * .3, .02, .1), I(192), .4, -.5, .3); p.pose(fondu(osc([1500, 800], .1) * .3, .005, .04), I(213), .4, -.5, .4); p.pose(cordes([50, 55, 59, 62], 1.6, .2), I(196), .26, 0, .5); return p


def final():
    d = 8.5; p = Piste(d); fond(p, d); bond(p, 1, 32, 3, -.8, -.4); musique(p, d, (FA, SOL, LAM, FA), [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0], 104, 1, .6)
    for i in range(5): f = 20 + i * 14; p.pose(souffle(1.0, 400, 3000), I(f), .5, (-.7, -.4, 0, .4, .7)[i], .3); m = (72, 74, 76, 79, 81)[i]; p.pose(marimba(m + 12, .6), I(f + 26), .44, -.4 + .2 * i, .4); p.pose(cloche(m + 12, 1.1), I(f + 26), .16, -.4 + .2 * i, .5)
    voix(p, 48, [(760, 1250)], .42); voix(p, 114, [(880, 1100), (1100, 1480)], .45); cadenas(p, 128, 24, 5); accord(p, 174, (60, 65, 69, 72)); return p


def victoire():
    d = 12.9; p = Piste(d); fond(p, d); cadenas(p, 6, 22, 7, 0, .5)
    for i in range(5): p.pose(cloche((72, 76, 79, 84, 88)[i], 1.0), I(28 + i * 7), .26, -.2 + .1 * i, .4)
    p.pose(metal(420, .9), I(62), .8, .1, .4); p.pose(choc_sourd(80, .4), I(62), .7, .1, .3); p.pose(crissement(.5), I(70), .35, .1)
    for i, m in enumerate((67, 71, 74, 79, 83, 86, 91)): p.pose(cloche(m, 1.5), I(74) + i * .07, .22, -.3 + .1 * i, .6)
    p.pose(cordes([55, 62, 67, 71], 3.0, .4), I(72), .34, 0, .6); voix(p, 78, [(760, 1300), (1300, 1700)], .45, -.4)
    n = int(4.4 * SR); x = filtre(bruit(4.4), 90, 700) * np.linspace(.25, .7, n); p.pose(fondu(x, .4, .3), I(86), .5, .2, .2)      # moteur au ralenti
    musique(p, d, (DO, FA, SOL, DO), [72, 76, 79, 84, 79, 76, 77, 81, 84, 81, 77, 74, 79, 83, 86, 83], 126, 128, .9, 190); voix(p, 134, [(880, 1100), (1100, 1480), (1480, 1760)], .45, -.4)
    for i, f in enumerate(range(134, 286, 16)): p.pose(marimba(55, .2), I(f + 13), .4, -.4); p.pose(choc_sourd(200, .1), I(f + 13), .3, -.4)
    m = int(4.6 * SR); y = filtre(bruit(4.6), 120, 1800) * np.concatenate([np.linspace(.4, 1.2, int(.4 * SR)), np.linspace(1.2, .3, m - int(.4 * SR))]); p.pose(fondu(y, .02, .5), I(188), .55, 0, .3); p.pose(caisse(.7, 48), I(189), 1.0, .1, .4)
    p.pose(souffle(1.2, 300, 3200), I(206), .5, -.6, .3); p.pose(souffle(1.2, 300, 3200), I(250), .5, .6, .3)
    B = 60 / 132
    for i, (t, ch) in enumerate(((0, [60, 64, 67]), (.75, [60, 64, 67]), (1, [62, 65, 69]), (1.5, [64, 67, 72]), (2.5, [65, 69, 72]), (3, [67, 71, 74]), (4, [60, 64, 67, 72]))): p.pose(cuivre(ch, .35 if i < 6 else 1.2), I(194) + t * B, .62, 0, .45); p.pose(caisse(.4, 62), I(194) + t * B, .5 if t in (0, 1.5, 3, 4) else .28)
    for i in range(18): p.pose(cloche(84 + (0, 4, 7, 12, 7, 4)[i % 6], .8), I(198) + i * .14, .11, -.6 + 1.2 * (i % 5) / 4, .5)
    for f, q in ((214, [(880, 1300), (1300, 1760)]), (248, [(1100, 1600)]), (270, [(1000, 1500), (1500, 2000)])): voix(p, f, q, .4, -.4, .1)
    return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]; {f.__name__: f for f in (intro, traits, vues, echelle, cotes, erreurs, final, victoire)}[nom]().ecrire(out, fin=.5); print('son', nom, 'ok')
