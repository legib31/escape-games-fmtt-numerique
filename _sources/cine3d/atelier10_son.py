"""Bandes-son de atelier10_scenes.py : python atelier10_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)"""
import sys
from son import *
from tri10_suite_son import I, fond, musique, accord, blop, tr


def pas(p, f0, f1, pan0=-.6, pan1=0, v=.3, pas_=7):
    """Petits pas de Boulon : semelle + servo."""
    n = 0
    for f in range(f0 + pas_, f1 + 1, pas_):
        k = (f - f0) / max(1, f1 - f0); q = pan0 + (pan1 - pan0) * k
        p.pose(choc_sourd(150 if n % 2 else 128, .13), I(f), v, q, .15); p.pose(moteur(.2, 150, 230), I(f - 5), v * .28, q); n += 1


def vent(d, v0, v1):
    """Souffle du ventilateur, de la vitesse v0 à v1 (tours par seconde)."""
    n = int(d * SR); v = np.linspace(v0, v1, n); ph = np.cumsum(v * 3) / SR
    return fondu(filtre(bruit(d), 180, 1300) * (.55 + .45 * np.sin(2 * np.pi * ph)) * (.3 + v / 13) + np.sin(2 * np.pi * np.cumsum(60 + v * 14) / SR) * .06 * v / 9, .15, .15)


def pschit(d=.6):
    return filtre(bruit(d), 1800, 8000) * env(int(d * SR), .02, d * .6) * .8


def court_circuit(p, f, v=.6, pan=0):
    p.pose(gresille(.16, f), I(f), v, pan, .25); p.pose(filtre(bruit(.12), 2500, 11000) * env(int(.12 * SR), .001, .05), I(f), v * .7, pan, .2)


def intro():
    d = 13.9; p = Piste(d); fond(p, d); noir = 186
    pas(p, 1, 50, -.8, 0); musique(p, d, (DO_, FA_), [76, 79, 84, 79, 76, 0, 74, 0, 77, 81, 84, 81, 77, 0, 76, 0], 116, 1, .85, 100)
    tr(p, 24, [(620, 760), (760, 700), (700, 880)], .4, -.3, .13)
    p.pose(vent(I(105), 1.6, 5), 0, .22, 0); p.pose(vent(I(170) - I(104), 5, 13), I(104), .5, 0); p.pose(vent(.6, 13, 0), I(170), .4, 0)
    for f in (74, 86, 104, 110): p.pose(pschit(.7), I(f), .3, .2 if f in (74, 104) else -.2, .2)
    tr(p, 80, [(560, 560), (520, 480)], .35); tr(p, 106, [(760, 1200), (1200, 1500)], .5)
    # la tension monte
    x = osc([90, 130, 190, 320], I(noir) - I(108), 'scie'); p.pose(fondu(filtre(x, 60, 1500) * np.linspace(.15, 1, len(x)) ** 1.5, .3, .02) * .5, I(108), .4, 0, .2)
    for i, f in enumerate(range(116, 184, 9)): p.pose(bip(700 + 70 * i, .07), I(f), .22 + .02 * i, .3)
    for i in range(20): p.pose(metal(260 + 30 * (i % 3), .09, .5), I(118 + i * 3.3), .1 + .012 * i, -.2 + .1 * (i % 5))
    for f in (151, 166, 178): court_circuit(p, f, .75, .1)
    p.pose(extinction(1.0), I(noir), 1.0, 0, .3); p.pose(choc_sourd(60, .7), I(noir), .9, 0, .4); p.pose(caisse(.6, 50), I(noir), .8, 0, .4)
    al = I(200)
    while al < d - 1.2: p.pose(alarme(.9), al, .17, .5, .35); al += 1.0
    for i in range(4): f = 214 + i * 13; p.pose(bip((880, 740, 622, 494)[i], .16), I(f), .5, -.1 + .15 * i, .3); p.pose(choc_sourd(110 - i * 10, .2), I(f), .45, .1, .2)
    p.pose(cuivre([50, 56, 62], .5), I(262), .5, .1, .4); p.pose(cuivre([49, 55, 61], 1.2), I(270), .55, .1, .4)
    for f in (270, 276): p.pose(gresille(.07, f), I(f), .25, -.2)
    tr(p, 286, [(820, 740), (720, 640), (600, 430)], .5, -.2, .17); p.pose(cordes([45, 52, 57, 60], 2.2, .4), I(280), .28, 0, .5)
    return p


def secu():
    d = 9; p = Piste(d); fond(p, d); pas(p, 1, 48, -.8, -.1)
    musique(p, d, (LAM_, REM_, LAM_, MI_), [0, 69, 0, 72, 0, 76, 0, 72, 0, 74, 0, 77, 0, 74, 0, 69], 104, 1, .75, 165)
    x = filtre(bruit(I(168)), 400, 2600) * .25 + osc(212, I(168), 'scie') * .05; p.pose(fondu(x * (1 + .3 * np.sin(2 * np.pi * 23 * t_(I(168)))), .3, .5), 0, .2, .5, .2)
    for i, (f, pan) in enumerate(((66, -.5), (100, .1), (134, .5))):
        p.pose(souffle(.35, 500, 2600), I(f - 10), .35, pan); p.pose(cuivre([57 + i * 2, 63 + i * 2], .35), I(f), .45, pan, .35); p.pose(choc_sourd(120, .2), I(f), .4, pan); p.pose(marimba(81 + i * 2, .4), I(f + 2), .3, pan, .3)
        tr(p, f + 6, [(760 + i * 60, 1150 + i * 60)], .34, -.2)
    tr(p, 172, [(780, 980), (980, 1320)], .45, -.1); accord(p, 176, (57, 64, 69, 73))
    return p


def mdp():
    d = 9; p = Piste(d); fond(p, d); pas(p, 1, 26, -.9, -.5)
    for i in range(6): p.pose(plastique(.09), I(24 + i * 5), .5, .1); p.pose(bip(988, .04), I(24 + i * 5), .18, .1)
    p.pose(cuivre([51, 57], .28), I(62), .6, .1, .3); p.pose(cuivre([50, 56], .6), I(70), .6, .1, .3); p.pose(bip(196, .35, 'scie'), I(62), .4, .1)
    tr(p, 67, [(1100, 760), (760, 700)], .5, -.5)
    musique(p, d, (REM_, SIB_, FA_, DO_), [0, 0, 77, 0, 81, 0, 77, 0, 0, 0, 74, 0, 77, 0, 74, 0], 104, 84, .75)
    for i, (f, pan) in enumerate(((88, .5), (100, -.4), (112, .6))): p.pose(souffle(.25, 500, 2500), I(f - 3), .3, pan); blop(p, f, 74 + i * 3, .38, pan); blop(p, f + 22, 86 + i * 2, .34, pan); p.pose(cloche(86 + i * 2, .9), I(f + 23), .12, pan, .4)
    tr(p, 140, [(780, 980), (980, 1320), (1320, 1500)], .45, -.5, .1); accord(p, 160, (58, 65, 70, 74))
    return p


def msg():
    d = 9.5; p = Piste(d); fond(p, d); pas(p, 1, 28, -.9, -.4); p.pose(souffle(.7, 200, 1500), I(4), .5, .1); p.pose(choc_sourd(110, .25), I(21), .45, .1)
    for i in range(4): f = 26 + i * 13; p.pose(cloche(84 + (0, 3, 7, 10)[i], .5), I(f), .32, .1, .3); p.pose(marimba(84 + (0, 3, 7, 10)[i], .3), I(f), .34, .1, .3); p.pose(marimba(89 + (0, 3, 7, 10)[i], .3), I(f + 3), .3, .1, .3)
    musique(p, d, (FA_, DO_), [77, 0, 81, 0, 84, 0, 81, 0], 108, 1, .55, 82)
    n = int(.95 * SR); x = np.sin(2 * np.pi * np.cumsum(np.linspace(1500, 620, n)) / SR) * .2; p.pose(fondu(x, .05, .1), I(84), .45, .35, .4)      # l'hameçon descend
    for i in range(6): p.pose(tic(.03, 4000), I(84) + i * .15, .2, .35)
    p.pose(metal(1900, .4, .4), I(107), .35, .35, .4); p.pose(crissement(.25), I(114), .3, .3); p.pose(souffle(.4, 500, 3200), I(114), .5, .2); p.pose(cuivre([50, 56, 61], .6), I(116), .5, .1, .4)
    tr(p, 119, [(900, 1500), (1500, 1300)], .5, -.4)
    for f, ok in ((140, 0), (148, 0), (156, 1), (164, 1)):
        if ok: p.pose(marimba(84, .4), I(f), .4, .4, .3); p.pose(marimba(91, .4), I(f + 2), .36, .4, .3)
        else: p.pose(cuivre([48, 54], .25), I(f), .5, .4, .3)
    musique(p, d, (REM_, SIB_), [74, 0, 77, 0, 74, 0, 70, 0], 100, 170, .6)
    tr(p, 184, [(620, 700), (700, 620)], .4, -.4, .14); p.pose(cordes([50, 57, 62, 67], 1.6, .2), I(190), .26, 0, .5)
    return p


def circuit():
    d = 9.5; p = Piste(d); fond(p, d); pas(p, 1, 30, .9, .5)
    musique(p, d, (DO_, LAM_, FA_, SOL_), [72, 0, 76, 0, 79, 0, 76, 0, 69, 0, 72, 0, 76, 0, 72, 0], 108, 1, .65)
    for i in range(5): blop(p, 30 + i * 8, 72 + (0, 2, 4, 7, 9)[i], .36, -.6 if i < 3 else .6)
    for f0 in (92, 152):
        n = int(I(31) * SR) + 1; x = np.sin(2 * np.pi * np.cumsum(np.linspace(420, 1250, n)) / SR); p.pose(fondu(x * .2 * (1 + .5 * np.sin(2 * np.pi * 26 * np.arange(n) / SR)), .05, .02), I(f0), .5, 0, .3)
        court_circuit(p, f0 + 30, .8, .3); p.pose(extinction(.45), I(f0 + 31), .4, .3)
        p.pose(crissement(.15), I(f0 + 30), .15, 0)
    tr(p, 126, [(780, 700), (660, 480)], .48, .5, .15); tr(p, 186, [(560, 620), (620, 860)], .42, .5, .14)
    p.pose(cordes([53, 57, 60, 65], 1.6, .2), I(192), .26, 0, .5)
    return p


def boite():
    d = 8.5; p = Piste(d); fond(p, d); pas(p, 1, 40, -.9, -.4)
    musique(p, d, (LAM_, FA_), [69, 0, 72, 0, 0, 0, 71, 0], 96, 1, .6, 52)
    for f in (56, 67): p.pose(crissement(.25), I(f), .35, 0); tr(p, f, [(380, 520)], .4, -.4, .2); p.pose(choc_sourd(75, .35), I(f + 9), .8, .1, .3); p.pose(metal(240, .4, .7), I(f + 9), .4, .1, .3)
    for i in range(8): p.pose(metal(1500 + 90 * (i % 3), .12, .5), I(58 + i * 4), .26 * (1 - i / 10), .1, .2)
    for i in range(4): f = 84 + i * 7; p.pose(souffle(.9, 400, 3000), I(f), .5, -.6 + .4 * i, .3); p.pose(marimba((76, 79, 83, 88)[i], .6), I(f + 22), .44, -.3 + .2 * i, .4); p.pose(cloche((76, 79, 83, 88)[i], 1.0), I(f + 22), .17, -.3 + .2 * i, .4)
    tr(p, 95, [(760, 1250)], .42, -.4); tr(p, 144, [(880, 1100), (1100, 1480)], .45, -.3)
    musique(p, d, (FA_, SOL_), [72, 76, 79, 76, 74, 79, 83, 79], 112, 136, .75); accord(p, 172, (60, 67, 72, 76))
    return p


def victoire():
    d = 12; p = Piste(d); fond(p, d); on = 146
    for i in range(4): p.pose(metal(1500 + 90 * (i % 3), .12, .5), I(7 + i * 3), .35, .1, .2)
    p.pose(metal(900, .5), I(18), .6, .1, .4); p.pose(crissement(.5), I(23), .35, .1); p.pose(choc_sourd(100, .3), I(36), .5, .1, .3); p.pose(metal(1300, .3), I(34), .35, .3, .3)
    for i, m in enumerate((67, 71, 74, 79, 83, 86, 91)): p.pose(cloche(m, 1.4), I(26) + i * .07, .2, -.3 + .1 * i, .6)
    p.pose(cordes([55, 62, 67, 71], 2.6, .3), I(26), .3, 0, .6)
    for i in range(6): p.pose(souffle(.8, 500, 3200), I(30 + i * 4), .4, -.3 + .15 * i, .3); p.pose(metal((620, 1300, 1900, 2100, 980, 760)[i], .3, .5), I(52 + i * 4), .18, -.3 + .15 * i, .4)
    p.pose(souffle(1.4, 300, 1800), I(50), .35, .2, .4); p.pose(cordes([60, 67, 72, 76], 2.8, 1.2, 2600), I(66), .34, 0, .5)
    for i in range(10): p.pose(cloche(79 + (0, 4, 7, 12, 16)[i % 5], .7), I(64) + i * .2, .08 + .01 * i, .5 - .1 * i, .5)
    court_circuit(p, 115, .6); p.pose(caisse(.6, 60), I(115), .9, 0, .4); up = np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 1320, int(.6 * SR))) / SR) * .3; p.pose(fondu(up, .02, .1), I(116), .5, 0, .4)
    tr(p, 122, [(880, 1300), (1300, 1760)], .55, 0, .12); p.pose(vent(d - I(118) - .3, 0, 4.5), I(118), .2, 0)
    p.pose(caisse(.6, 64), I(on + 2), .8, 0, .4)
    B = 60 / 132
    for i, (t, ch) in enumerate(((0, [60, 64, 67]), (.75, [60, 64, 67]), (1, [62, 65, 69]), (1.5, [64, 67, 72]), (2.5, [65, 69, 72]), (3, [67, 71, 74]), (4, [60, 64, 67, 72]))): p.pose(cuivre(ch, .35 if i < 6 else .9), I(on + 8) + t * B, .6, 0, .45); p.pose(caisse(.4, 62), I(on + 8) + t * B, .5 if t in (0, 1.5, 3, 4) else .28)
    musique(p, d, (DO_, FA_, SOL_, DO_), [84, 88, 91, 88, 84, 0, 89, 93, 96, 93, 89, 0, 86, 91, 95, 91], 132, on + 8 + round(4.5 * B * 24), .9)
    for i in range(16): p.pose(cloche(84 + (0, 4, 7, 12, 7, 4)[i % 6], .8), I(170) + i * .14, .11, -.6 + 1.2 * (i % 5) / 4, .5)
    for i, f in enumerate(range(161, 280, 11)): p.pose(choc_sourd(130, .14), I(f), .3, -.2, .15)
    for f, q in ((178, [(880, 1300), (1300, 1760)]), (212, [(1100, 1600)]), (244, [(1000, 1500), (1500, 2000)])): tr(p, f, q, .4, -.2, .1)
    return p


DO_, LAM_, FA_, SOL_, REM_, SIB_, MI_ = (48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50), (50, 53, 57), (46, 50, 53), (40, 44, 47)
if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]
    {f.__name__: f for f in (intro, secu, mdp, msg, circuit, boite, victoire)}[nom]().ecrire(out, fin=.5)
    print('son', nom, 'ok')
