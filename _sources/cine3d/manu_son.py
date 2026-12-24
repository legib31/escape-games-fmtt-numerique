"""Bandes-son de manu_scenes.py : python manu_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)
Marche d'automates : boîte à musique, basse à vent, tic-tac d'horloge, jets de vapeur."""
import sys, math
from son import *
from tri10_suite_son import I, fond, accord, blop, DO, LAM, FA, SOL, REM
MI = (40, 47, 52)
MEL = [76, 0, 72, 76, 81, 0, 79, 77, 76, 0, 74, 72, 74, 0, 71, 0, 77, 0, 74, 77, 81, 0, 77, 74, 76, 0, 71, 68, 69, 0, 0, 0]


def boite(m, d=1.2):
    """Lame de boîte à musique."""
    t = t_(d); f = note(m); x = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.99 * t) * np.exp(-t * 9) + .16 * np.sin(2 * np.pi * f * 6.1 * t) * np.exp(-t * 22); return fondu(x * np.exp(-t * 4.2) * .42, .001, .05)


def tuba(m, d=.3): return fondu(filtre(osc(note(m), d, 'scie') * .22 + osc(note(m), d) * .5, 40, 620) * env(int(d * SR), .012, d * .7), .008, .05)


def marche(p, d, acc=(LAM, REM, MI, LAM), mel=MEL, bpm=112, f0=1, niv=.8, fin=None):
    T = 60 / bpm; t0 = I(f0); end = I(fin) if fin else d - .4; n = 0
    while t0 + n * T / 2 < end - .15:
        t = t0 + n * T / 2; a = acc[(n // 8) % len(acc)]; k = n % 8; b = a[0] if a[0] < 46 else a[0] - 12
        if k in (0, 4): p.pose(tuba(b if k == 0 else b + 7 if b + 7 < 52 else b - 5), t, .5 * niv, -.1, .2)
        if k in (2, 6): [p.pose(pizz(m + 12, .25), t, .15 * niv, .2, .3) for m in a[1:]]
        q = mel[n % len(mel)]
        if q: p.pose(boite(q + 12), t, .3 * niv, -.15 + .3 * (n % 2), .45); p.pose(pizz(q, .3), t, .14 * niv, .1, .3)
        p.pose(tic(.03, 3400 if n % 2 == 0 else 2500), t, .2 * niv, .35 if n % 2 else -.35, .2); n += 1


def vap(p, f, v=.3, pan=0., d=.6): p.pose(fondu(filtre(bruit(d), 1500, 8500) * env(int(d * SR), .02, d * .5) * .6, .01, .1), I(f), v, pan, .35)


def pioupiou(p, f, s='salut', v=.4, pan=0., h=1.):
    """Bielle : sifflet de bouilloire miniature et ressort."""
    N = {'salut': (1500, 1900, 2300), 'oh': (1300, 2300), 'hm': (1250, 1150), 'non': (1500, 1250, 1500, 1250), 'triste': (1500, 1300, 1100), 'quoi': (1350, 1300, 1950), 'hourra': (1500, 1900, 2250, 2800)}[s]; t = I(f)
    for i, a in enumerate(N):
        d = .09 if len(N) > 2 and s != 'triste' else .15; b = (.94, 1.08) if s in ('salut', 'oh', 'quoi', 'hourra') else (1.05, .93); x = osc([a * h * b[0], a * h * b[1]], d) * .34 + osc([a * h * 1.5 * b[0], a * h * 1.5 * b[1]], d) * .07 + filtre(bruit(d), 2500, 7000) * .05; x *= .75 + .25 * np.sin(2 * np.pi * 42 * t_(d)); p.pose(fondu(x, .012, .035), t, v, pan, .35); t += d * .9


def aile(p, f, v=.3, pan=0.): p.pose(fondu(filtre(bruit(.1), 300, 1900) * np.hanning(int(.1 * SR)), .01, .03) * .8, I(f), v, pan, .2); p.pose(metal(1500, .08, .3), I(f), v * .18, pan, .2)


def bond(p, f0, f1, n=1, pan=0.):
    for i in range(n): a = f0 + (f1 - f0) * i / n; p.pose(fondu(osc([240, 560, 480], .16, 'tri') * .3, .01, .06), I(a), .34, pan, .2); b = f0 + (f1 - f0) * (i + 1) / n; p.pose(metal(900, .16, .4), I(b), .16, pan, .25); p.pose(choc_sourd(170, .1), I(b), .4, pan, .2)


def clong(p, f, g=420, v=.5, pan=0.): p.pose(metal(g, .8, .9), I(f), v, pan, .45); p.pose(choc_sourd(100, .22), I(f), v * .9, pan, .3)


def atelier(p, d, v=.05):
    """Souffle de la chaufferie et tic-tac au loin."""
    p.pose(fondu(filtre(bruit(d), 60, 260) * .3, .4, .6), 0, v * 3, 0, .2)
    for f in range(8, int(d * 24) - 10, 46): vap(p, f, v * 1.6, .3)


def base(d, niv=.75, bpm=112, **k): p = Piste(d); fond(p, d, .35); atelier(p, d); marche(p, d, bpm=bpm, niv=niv, **k); return p


def perceuse():
    d = 9.5; p = Piste(d); fond(p, d, .4); atelier(p, d); p.pose(tic(.05, 1200), I(12), .8, -.4); p.pose(choc_sourd(90, .25), I(13), .7, -.4)
    n = 8.4; x = osc([60, 180, 236, 236, 236, 236, 236], n, 'scie') * .1 + osc([120, 360, 472, 472, 472, 472, 472], n, 'carre') * .035 + filtre(bruit(n), 700, 3200) * .07; x *= .82 + .18 * np.sin(2 * np.pi * 23 * t_(n)); e = np.interp(t_(n), [0, .7, 1.6, 2.1, 3.0, n], [.2, 1, 1, .5, .3, .24]); p.pose(fondu(filtre(x, 90, 4200) * e, .1, .5), I(18), .75, -.45, .2)
    for i, f in enumerate((36, 47, 58, 72, 88, 106, 126, 148, 172, 198)): g = 1 if f < 60 else .45; p.pose(crissement(.3), I(f), .3 * g, -.45, .3); [p.pose(tic(.02, 5200 + 300 * j), I(f + 2 + j * 1.5), .22 * g, -.45, .4) for j in range(7)]
    pioupiou(p, 19, 'oh', .55, .1, 1.1); bond(p, 20, 31, 1, 0); p.pose(cuivre([57, 63], .5), I(20), .3, 0, .4); clong(p, 61, 300, .5, .4); [p.pose(fondu(osc(740, .1, 'carre') * .16, .01, .03), I(f), .34, .4, .3) for f in (61, 66)]; marche(p, d, bpm=112, f0=68, niv=.7)
    for i in range(4): f = 68 + i * 13; q = -.1 + .22 * i; blop(p, f, (76, 79, 81, 77)[i], .4, q); p.pose(tic(.04, 2100), I(f + 3), .4, q); (p.pose(cloche((84, 88, 91)[i], .9), I(f + 14), .34, q, .5) if i < 3 else (p.pose(fondu(osc([240, 170], .4, 'scie') * .16, .01, .08), I(f + 22), .7, q, .3), p.pose(choc_sourd(110, .2), I(f + 26), .6, q), p.pose(choc_sourd(100, .2), I(f + 30), .6, q)))
    pioupiou(p, 86, 'salut', .36, -.1); pioupiou(p, 133, 'non', .5, -.1, 1); pioupiou(p, 186, 'salut', .44, -.1, 1.1); aile(p, 188, .3); accord(p, 196, (57, 64, 69, 72)); return p


def metaux():
    d = 9.5; p = base(d, .7, 108); [p.pose(tic(.05, 1500 if i % 2 else 1900), I(20 + i * 2), .36, .5, .3) for i in range(14)]; p.pose(moteur(1.15, 70, 100), I(20), .34, .5); clong(p, 48, 260, .5, .5); p.pose(fondu(osc([130, 330], .5, 'scie') * .1, .05, .15), I(52), .5, .5, .3); p.pose(fondu(filtre(osc(98, 6.6, 'scie') * .06 + osc(196, 6.6) * .06, None, 800), .2, .8), I(56), .45, .5, .2)
    for i, f in enumerate((55, 58, 61, 64)): p.pose(metal(1300 + 220 * i, .16, .4), I(f), .16, -.5 + .15 * i)
    for i, f0 in enumerate((66, 79)): p.pose(souffle(.55, 400, 2600), I(f0), .4, .2); clong(p, f0 + 13, 520 - 120 * i, .75, .45); p.pose(crissement(.2), I(f0 + 13), .2, .45)
    pioupiou(p, 26, 'oh', .4, .2); bond(p, 54, 64, 1, .2); aile(p, 56, .4, .2); aile(p, 60, .3, .2); pioupiou(p, 82, 'oh', .48, .2, 1.2)
    for i in range(4): blop(p, 112 + i * 9, 72 + i * 3, .4, -.5 + .15 * i)
    pioupiou(p, 150, 'hm', .4, .2); pioupiou(p, 184, 'quoi', .48, .2); accord(p, 200, (57, 62, 65, 69)); return p


def outils():
    d = 9.5; p = base(d, .7, 114, fin=26); p.pose(roulement(1.4), I(26), .5); [p.pose(metal(700 + 130 * (i % 5), .12, .5), I(26 + i * 2.1), .16, -.4 + .16 * (i % 6)) for i in range(16)]
    for i, g in enumerate((1500, 1150, 1700, 980, 1300, 1250)): f = 59 + i * 6; q = -.6 + .24 * i; clong(p, f, g, .5, q); p.pose(metal(g * 1.12, .4, .6), I(f + 8), .22, q, .4); p.pose(souffle(.35, 500, 2200), I(f - 12), .18, q)
    pioupiou(p, 29, 'oh', .5, -.5, 1.1); [aile(p, f, .34, -.5) for f in range(44, 84, 6)]; bond(p, 42, 60, 2, -.5); pioupiou(p, 98, 'triste', .36, -.5); marche(p, d, bpm=114, f0=106, niv=.72)
    for i, m in enumerate((72, 76, 79)): q = -.5 + .5 * i; f = 112 + i * 14; p.pose(fondu(osc([300, 900], .35, 'tri') * .2, .02, .08), I(f), .5, q, .4); p.pose(cloche(m + 12, 1.2), I(f + 5), .34, q, .5); p.pose(cuivre([m - 12, m - 5], .35), I(f + 4), .3, q, .4)
    pioupiou(p, 180, 'salut', .46, -.5, 1.05); aile(p, 184, .3, -.5); accord(p, 200, (60, 64, 69, 72)); return p


def rouages():
    d = 9.5; p = base(d, .75, 120, f0=50); p.pose(choc_sourd(70, .4), I(26), .8, -.4, .4); p.pose(crissement(.4), I(27), .2, -.4); vap(p, 26, .4, -.4)
    f = 28.; v = 9.
    while f < 224: p.pose(choc_sourd(210, .07), I(f), .3, -.35, .25); p.pose(metal(820, .07, .4), I(f), .09, -.35, .2); p.pose(tic(.03, 2700), I(f + v / 2), .24, -.05, .25); v = max(4., v - .55); f += v
    bond(p, 26, 36, 1, .3); pioupiou(p, 30, 'oh', .44, .3); pioupiou(p, 62, 'salut', .38, .3)
    for f, m, q in ((62, 76, -.5), (74, 79, 0), (86, 72, -.5), (96, 76, 0)): blop(p, f, m, .4, q)
    for i, f in enumerate((112, 128, 146)): p.pose(souffle(.3, 500, 2400), I(f - 4), .22, .5); p.pose(cloche((79, 84, 88)[i], 1.0), I(f + 3), .32, .5, .5); clong(p, f + 3, 640, .2, .5)
    p.pose(fondu(osc([500, 1500, 2100], 1.1, 'tri') * .14, .05, .2), I(152), .5, .3, .4); [aile(p, f, .24, .3) for f in range(152, 180, 5)]; pioupiou(p, 182, 'hourra', .46, .3, .95); p.pose(boite(93), I(192), .3, .3, .5); accord(p, 200, (57, 64, 69, 76)); return p


def tableau():
    d = 9.5; p = base(d, .62, 108, fin=140)
    for i in range(4): p.pose(fondu(osc([700 + 90 * i, 1100 + 120 * i], .36, 'tri') * .13, .03, .06), I(12 + i * 8), .5, (-.4, .1, .1, -.4)[i], .3); p.pose(tic(.04, 1800), I(12 + i * 8), .4, 0); blop(p, 44 + i * 6, (72, 79, 76, 74)[i], .38, (-.5, 0, .4, 0)[i]); p.pose(tic(.03, 2500), I(66 + i * 4), .34, 0)
    p.pose(tic(.06, 900), I(84), .9, .4); p.pose(choc_sourd(130, .15), I(85), .7, .4); p.pose(fondu(osc([220, 660], .5, 'tri') * .2, .03, .15), I(86), .6, 0, .3); p.pose(cloche(88, 1.4), I(92), .36, 0, .5); p.pose(fondu(filtre(osc(110, 2.3, 'scie') * .06 + osc(220, 2.3) * .05, None, 900), .1, .05), I(87), .6, 0, .2)
    for i in range(18): p.pose(bip(note((84, 88, 91)[i % 3]), .04, 'sin'), I(88 + i * 3), .13, -.5 + .06 * i, .4)
    pioupiou(p, 98, 'hourra', .46, .5); bond(p, 98, 108, 1, .5); aile(p, 100, .3, .5)
    p.pose(choc_sourd(55, .5), I(142), 1.2, 0, .4); p.pose(gresille(.3, 3), I(142), .9, 0, .4); p.pose(gresille(.2, 5), I(150), .5, .3, .4); p.pose(fondu(filtre(bruit(.4), 900, 8000) * env(int(.4 * SR), .002, .2), .001, .1), I(142), .7, 0, .4); p.pose(extinction(1.0), I(146), .5, 0, .3); pioupiou(p, 144, 'oh', .55, .5, 1.3); bond(p, 142, 156, 1, .5)
    for i in range(4): clong(p, 161 + i * 3, 1400 - 160 * i, .28, (-.6, .2, .5, .2)[i])
    p.pose(cuivre([56, 62], .7), I(158), .36, 0, .4); [blop(p, 176 + i * 6, 70 + i * 2, .38, (-.5, .2, .5, .2)[i]) for i in range(4)]; pioupiou(p, 180, 'triste', .44, .5, .95); p.pose(cordes([45, 48, 52], 2.4, .4), I(162), .28, 0, .5); pioupiou(p, 206, 'quoi', .42, .5); accord(p, 208, (57, 60, 64, 69), .7); return p


def panne():
    d = 9.5; p = base(d, .62, 104, fin=78); clong(p, 7, 300, .5, -.5)
    for i in range(3): p.pose(fondu(osc([600 + 120 * i, 1000 + 160 * i], .42, 'tri') * .13, .03, .06), I(14 + i * 10), .5, (-.3, .2, 0)[i], .3)
    blop(p, 20, 79, .4, 0); p.pose(metal(1800, .3, .3), I(22), .2, 0, .4); blop(p, 30, 74, .4, .4); p.pose(tic(.05, 1300), I(33), .5, .4); bond(p, 46, 68, 2, .5); pioupiou(p, 48, 'hourra', .44, .5); [aile(p, f, .3, .5) for f in (48, 55, 62)]
    p.pose(tic(.06, 800), I(80), .8, 0); [p.pose(tuba(m, .34), I(84 + i * 6), .55, 0, .3) for i, m in enumerate((52, 50, 45))]; pioupiou(p, 98, 'oh', .46, .5, .85); clong(p, 97, 260, .3, 0); marche(p, d, bpm=104, f0=110, niv=.66)
    p.pose(metal(1100, .3, .4), I(114), .26, .3, .4); [(p.pose(souffle(.7, 250, 1300), I(f), .28, q), p.pose(cloche(m, .8), I(f + 14), .16, q, .5)) for f, q, m in ((134, 0, 81), (152, -.5, 84), (168, -.1, 79), (186, .4, 86))]; pioupiou(p, 128, 'hm', .4, .5); blop(p, 172, 72, .42, 0); p.pose(cloche(84, 1.0), I(175), .3, 0, .5); pioupiou(p, 208, 'salut', .46, .5); accord(p, 204, (57, 62, 65, 69)); return p


def vanne():
    d = 9.5; p = Piste(d); fond(p, d, .5); atelier(p, d, .09); n = 9.2; p.pose(fondu(filtre(bruit(n), 40, 200) * np.interp(t_(n), [0, 2.4, 3.4, n], [.25, .6, 1, 1]), .3, .5), 0, .8, -.2, .3)
    p.pose(fondu(osc([90, 130, 260], 3.2, 'scie') * .06 + osc([180, 260, 520], 3.2) * .06, .3, .2), I(4), .8, -.2, .3); [p.pose(tic(.04, 2200), I(4 + sum(max(2.2, 6 - .28 * j) for j in range(i))), .3 + .012 * i, .2 if i % 2 else -.2, .3) for i in range(24)]
    clong(p, 68, 220, .6, -.2); [vap(p, f, .5 + .1 * (i % 2), (-.6, .3, .1, -.5, .2)[i % 5], .9) for i, f in enumerate(range(62, 220, 13))]; [p.pose(metal(300 + 60 * (i % 3), .2, .6), I(70 + i * 7), .2, -.3, .3) for i in range(22)]
    for i in range(8): f = 76 + i * 20; p.pose(fondu(osc([520, 700, 520], .55, 'tri') * .2, .05, .12), I(f), .5 if f < 112 else .26, .1, .4)
    p.pose(cuivre([57, 60, 63], .8), I(84), .5, 0, .5); p.pose(choc_sourd(60, .5), I(84), 1.0, 0, .4); pioupiou(p, 86, 'oh', .55, 0, 1.25); bond(p, 86, 108, 2, 0); [aile(p, f, .36, 0) for f in range(86, 118, 5)]
    b = 60 / 132
    for k in range(int((I(222) - I(90)) / b * 2)): t = I(90) + k * b / 2; p.pose(tuba((45, 45, 48, 45, 44, 44, 47, 44)[k // 2 % 8] if k % 2 == 0 else 57, .16), t, .5 if k % 2 == 0 else .16, 0, .2); k % 4 == 0 and p.pose(caisse(.25, 56), t, .5, 0, .2)
    for i, m in enumerate((69, 0, 72, 71, 69, 0, 68, 0, 69, 71, 72, 0, 74, 72, 71, 68)): m and p.pose(boite(m + 12), I(112) + i * b / 2, .3, .1, .4)
    clong(p, 116, 420, .5, .5)
    for i in range(6): p.pose(tic(.05, 1500), I(127 + i * 7), .6, .3 + .06 * i); p.pose(boite((81, 83, 84, 86, 88, 89)[i]), I(128 + i * 7), .36, .3 + .06 * i, .4)
    pioupiou(p, 142, 'quoi', .46, 0, 1.1); pioupiou(p, 196, 'hourra', .5, 0, 1.1); [aile(p, f, .34, 0) for f in (198, 206, 214)]; p.pose(cuivre([57, 64, 69], .9), I(205), .4, 0, .5); return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]; {f.__name__: f for f in (perceuse, metaux, outils, rouages, tableau, panne, vanne)}[nom]().ecrire(out, fin=.5); print('son', nom, 'ok')
