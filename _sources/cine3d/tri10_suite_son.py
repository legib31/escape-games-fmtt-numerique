"""Bandes-son de tri10_suite.py : python tri10_suite_son.py <scène> <sortie.wav>
Les instants sont en images (24 par seconde), les mêmes que dans l'animation."""
import sys
from son import *

I = lambda f: (f - 1) / 24


def fond(p, d, niv=.8):
    amb = filtre(bruit(d), 60, 380) * .14 + osc(55, d) * .01
    p.pose(fondu(amb, .4, .6), 0, niv, 0, .1)


def musique(p, d, acc, mel, bpm=104, f0=1, niv=1., fin=None):
    """Petite musique douce : pizz + marimba, un accord par mesure de 4 temps."""
    B = 60 / bpm; t = I(f0); k = 0; stop = d - .9 if fin is None else I(fin)
    while t < stop:
        m = (k // 8) % len(acc); a = acc[m]; c = k % 8
        if c in (0, 4): p.pose(pizz(a[0] - (0 if c == 0 else 5), .5), t, .34 * niv, -.15, .3)
        if c in (2, 6): p.pose(pizz(a[1 + (c == 6)] + 12, .3), t, .2 * niv, .2, .3)
        n = mel[k % len(mel)]
        if n: p.pose(marimba(n), t, .27 * niv, -.3 + .6 * (k % 2), .35)
        if c == 0: p.pose(cordes([x + 12 for x in a[1:]], min(B * 4.3, max(.6, stop - t + .5)), .3), t, .15 * niv, .1, .4)
        t += B / 2; k += 1


def accord(p, f, ms=(60, 67, 72, 76), v=.8):
    for i, m in enumerate(ms): p.pose(cloche(m + 12, 1.4), I(f) + i * .05, .2 * v, -.3 + .2 * i, .5)
    p.pose(cordes(list(ms), 1.6, .1), I(f), .22 * v, 0, .5)


def blop(p, f, m=76, v=.34, pan=0): p.pose(marimba(m, .3), I(f), v, pan, .3); p.pose(bip(880 * 2 ** ((m - 81) / 12), .06), I(f), .12, pan)


def tr(p, f, notes, v=.42, pan=-.4, d=.12): p.pose(voix_tritou(notes, d), I(f), v, pan, .3)


DO, LAM, FA, SOL, REM, SIB = (48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50), (50, 53, 57), (46, 50, 53)


def aimant():
    d = 9; p = Piste(d); fond(p, d)
    musique(p, d, (DO, LAM, FA, SOL), [72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 0, 0, 0, 77, 0, 76, 0, 72, 0, 74, 0, 74, 0, 79, 0, 83, 0, 79, 0], 108, 1, .8)
    p.pose(moteur(1.8, 60, 105), I(2), .34, .05, .2); p.pose(roulement(1.1), I(3), .3, -.6); p.pose(choc_sourd(120, .2), I(45), .4, .05)
    p.pose(caisse(.5, 60), I(58), .8, .05, .3); bz = osc(98, 6.1, 'scie') * .05 + osc(196, 6.1) * .06; p.pose(fondu(filtre(bz, None, 900), .15, 1.2), I(58), .75, .05, .15); p.pose(gresille(.12, 2), I(58), .5, .05)
    for f, q, pan, v in ((70, 540, .15, 1.0), (72, 900, -.1, .7), (77, 1500, .3, .6)): p.pose(metal(q, .8), I(f), v, pan, .4); p.pose(choc_sourd(110, .2), I(f), .4, pan)
    for i in range(5): p.pose(metal(1900, .08, .4), I(60) + i * .06, .1, -.05 + .05 * i)
    tr(p, 73, [(760, 1300), (1300, 1700)], .5); tr(p, 112, [(620, 760)], .34); tr(p, 144, [(880, 1100), (1100, 1480)], .45)
    p.pose(souffle(.35, 400, 2600), I(131), .25, -.5); accord(p, 156)
    return p


def biais():
    d = 10; p = Piste(d); fond(p, d)
    p.pose(roulement(1.2), I(1), .3, .3); p.pose(moteur(1.0, 70, 120), I(2), .25)
    musique(p, d, (REM, SIB, FA, DO), [74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 70, 0, 74, 0, 77, 0], 100, 1, .6, 186)
    for a, b in ((34, 1), (48, 0), (62, 1)): x = osc(620 if b else 1150, .58) * np.linspace(.4, 1, int(.58 * SR))[:len(osc(620, .58))]; p.pose(fondu(x * .16, .05, .1), I(a), .55, .15, .3)
    for f in range(34, 76, 6): p.pose(tic(), I(f), .28, .2)
    p.pose(bip(1046, .1), I(78), .4, .1); p.pose(bip(1568, .16), I(82), .4, .1); p.pose(marimba(84), I(82), .3)
    p.pose(roulement(1.0), I(97), .45, -.3); p.pose(souffle(.4, 300, 2200), I(97), .3)
    for j in range(2):
        blop(p, 112 + j * 34, 72 + j * 3, .3, -.5)
        for i in range(3): blop(p, 117 + j * 34 + i * 7, 76 + j * 3 + i * 3, .32, -.6 + .15 * i)
    p.pose(crissement(.2), I(180), .2, 0); p.pose(gresille(.18, 4), I(194), .5, .3); p.pose(cuivre([50, 56], .5), I(194), .5, .2, .4); p.pose(cuivre([49, 55], .8), I(203), .5, .2, .4)
    tr(p, 200, [(820, 760), (720, 660), (600, 450)], .5, -.05, .15); p.pose(cordes([50, 57, 62, 65], 1.6, .2), I(208), .3, 0, .5)
    return p


def fiches():
    d = 9; p = Piste(d); fond(p, d)
    for f in (8, 11, 14, 17): p.pose(metal(300, .15, .5), I(f), .3, -.4, .2); p.pose(choc_sourd(140, .12), I(f), .35, -.4)
    tr(p, 12, [(500, 560)], .3); p.pose(roulement(.4), I(22), .7, -.3); p.pose(metal(420, .6), I(30), .7, -.3, .3); p.pose(choc_sourd(95, .3), I(30), .7, -.3)
    musique(p, d, (FA, DO, SIB, DO), [77, 81, 84, 81, 77, 0, 76, 0, 79, 84, 79, 0, 76, 0, 74, 0], 112, 32, .85)
    for i in range(4):
        f = 32 + i * 9; p.pose(souffle(1.0, 500, 3400), I(f), .55, -.3 + .25 * i, .3)
        for k in range(7): p.pose(filtre(bruit(.035), 1500, 7000) * env(int(.035 * SR), .002, .02), I(f + 2) + k * .075, .26 * (1 - k * .09), -.3 + .25 * i, .1)
        blop(p, f + 25, 72 + (0, 4, 7, 12)[i], .32, -.2 + .25 * i); blop(p, 129 + i * 7, 77 + (0, 4, 7, 12)[i], .34, -.2 + .25 * i)
    tr(p, 30, [(760, 1300), (1300, 1750)], .5, -.5); tr(p, 130, [(880, 1100), (1100, 1480)], .42, -.5); accord(p, 160, (53, 60, 65, 69))
    return p


def arbre():
    d = 10; p = Piste(d); fond(p, d)
    musique(p, d, (LAM, FA, DO, SOL), [69, 0, 72, 0, 76, 0, 72, 0, 77, 0, 72, 0, 69, 0, 72, 0], 112, 1, .7)
    p.pose(roulement(1.0), I(1), .35, -.6)
    for f, m in ((6, 69), (28, 72), (34, 76), (48, 79), (56, 81)): blop(p, f, m, .32, .1)
    for f in (22, 30, 42, 50): p.pose(souffle(.35, 700, 3600), I(f), .28, 0, .3)
    for f0, f1, pan, ms, son in ((64, 100, -.35, (72, 76, 79), metal(700, .5)), (92, 146, .05, (74, 77, 81), metal(2100, .5)), (124, 178, .4, (76, 79, 84), choc_sourd(130, .25))):
        p.pose(choc_sourd(150, .15), I(f0 + 9), .3, 0); p.pose(bip(660, .07), I(f0 + 13), .2)
        for k in range(f0 + 17, f1 - 6, 18): p.pose(souffle(.42, 420, 2400), I(k), .34, pan * .6, .3); p.pose(bip(880, .07), I(k), .16, pan)
        p.pose(son, I(f1), .6, pan, .4)
        for i, m in enumerate(ms): p.pose(marimba(m, .4), I(f1 + 1) + i * .07, .34, pan, .3)
        tr(p, f1 + 5, [(900, 1250)], .34, -.6, .1)
    tr(p, 192, [(880, 1100), (1100, 1480), (1480, 1760)], .45, -.5, .1); accord(p, 196, (57, 64, 69, 72))
    return p


def code():
    d = 8.5; p = Piste(d); fond(p, d); p.pose(fondu(osc(82, 8, 'scie') * .03, .5, 1), 0, .5, .1)
    musique(p, d, (LAM, FA, DO, SOL), [0, 0, 76, 0, 0, 0, 72, 0], 92, 1, .7, 100)
    for i in range(7): p.pose(bip((784, 880, 988, 1046)[i % 4], .07), I(1 + i * 7), .2, -.2 + .12 * (i % 4), .3)
    p.pose(roulement(1.0), I(1), .35, -.6)
    for i, m in enumerate((69, 72, 76, 79)):
        f = 34 + i * 10; p.pose(souffle(.9, 400, 3000), I(f), .5, -.3 + .3 * i, .3); p.pose(marimba(m + 12, .6), I(f + 21), .42, -.2 + .2 * i, .4); p.pose(cloche(m + 12, 1.0), I(f + 21), .16, -.2 + .2 * i, .4)
    tr(p, 46, [(760, 1200)], .42, -.5); tr(p, 108, [(880, 1100), (1100, 1480)], .45, -.5)
    musique(p, d, (FA, SOL), [72, 76, 79, 76, 74, 79, 83, 79], 112, 104, .8)
    for f in (118, 142, 166, 190): p.pose(bip(1318, .1), I(f), .24, .4, .4)
    accord(p, 172, (60, 67, 72, 76))
    return p


def victoire():
    d = 11; p = Piste(d); fond(p, d)
    up = osc(1, 1.4); n = len(up); fr = 70 * (9 ** (np.arange(n) / n)); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(fr) / SR) * .22, .1, .2), I(4), .7, 0, .4)
    for f in (20, 25, 30): p.pose(gresille(.06, f), I(f), .35); p.pose(bip(990, .06), I(f), .25)
    for i, m in enumerate((72, 76, 79, 84)): p.pose(marimba(m), I(34) + i * .08, .4, 0, .4); p.pose(bip(523 * 2 ** ((m - 72) / 12), .08), I(34) + i * .08, .15)
    p.pose(moteur(.7, 80, 200), I(29), .4, 0, .2); tr(p, 48, [(760, 1300), (1300, 1800)], .5, .3)
    musique(p, d, (DO, FA, SOL, DO), [72, 76, 79, 84, 79, 76, 77, 81, 84, 81, 77, 74, 79, 83, 86, 83], 126, 58, .95, 200)
    for f, a, b, pan, son in ((84, 102, 112, -.15, metal(620, .5)), (126, 145, 155, -.35, metal(2100, .5)), (168, 189, 199, -.55, choc_sourd(120, .25))):
        p.pose(pince_(), I(f + 1), .4, .1, .25); p.pose(moteur(.7, 95, 190), I(f + 3), .28, 0, .2); p.pose(son, I(b), .6, pan, .4)
        for i, m in enumerate((79, 84, 88)): p.pose(marimba(m, .4), I(b + 1) + i * .06, .34, pan, .35)
    # fanfare
    B = 60 / 132
    for i, (t, ch) in enumerate(((0, [60, 64, 67]), (.75, [60, 64, 67]), (1, [62, 65, 69]), (1.5, [64, 67, 72]), (2.5, [65, 69, 72]), (3, [67, 71, 74]), (4, [60, 64, 67, 72]))): p.pose(cuivre(ch, .35 if i < 6 else 1.0), I(201) + t * B, .62, 0, .45); p.pose(caisse(.4, 62), I(201) + t * B, .55 if t in (0, 1.5, 3, 4) else .3)
    for i in range(16): p.pose(cloche(84 + (0, 4, 7, 12, 7, 4)[i % 6], .8), I(203) + i * .13, .13, -.6 + 1.2 * (i % 5) / 4, .5)
    p.pose(filtre(bruit(1.2), 2500, 9000) * env(int(1.2 * SR), .004, .7), I(200), .3, 0, .5)
    for f, q in ((208, [(880, 1300), (1300, 1760)]), (224, [(1100, 1600)]), (238, [(1000, 1500), (1500, 2000)])): tr(p, f, q, .4, .5, .1)
    return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]
    {f.__name__: f for f in (aimant, biais, fiches, arbre, code, victoire)}[nom]().ecrire(out, fin=.5)
    print('son', nom, 'ok')
