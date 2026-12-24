"""Bandes-son de neon_scenes.py : python neon_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)
Musique « synthwave » : basse en croches, nappes larges, arpège brillant, caisse claire à grand écho coupé net."""
import sys, math
from functools import lru_cache
from son import *
from tri10_suite_son import I, DO, LAM, FA, SOL, REM
MIM = (52, 55, 59)
CHANT = [76, 0, 0, 0, 72, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 77, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 79, 0, 84, 0, 83, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 74, 0, 76, 0, 71, 0, 0, 0, 0, 0, 0, 0]


# ---------------------------------------------------------------- instruments
@lru_cache(None)
def croche(m, d):
    """Basse de synthé : deux dents de scie, filtre qui se referme."""
    x = osc(note(m), d, 'scie') + osc(note(m), d, 'scie', .006) + osc(note(m - 12), d) * .9; n = len(x); a = filtre(x, 35, 1100); b = filtre(x, 35, 300); e = env(n, .003, .09); return fondu((a * e + b * (1 - e)) * env(n, .004, d * 1.6), .003, .03) * .34


@lru_cache(None)
def nappe(ms, d):
    x = sum(osc(note(m + k), d, 'scie', q) for m in ms for k in (0, 12) for q in (-.005, .0045)); x = filtre(x, 160, 1500) * (1 + .12 * np.sin(2 * np.pi * .7 * t_(d))); return fondu(x, .22, .3) * .07


@lru_cache(None)
def arpege(m, d=.15): x = osc(note(m), d, 'carre') + osc(note(m), d, 'scie', .004) * .6; return fondu(filtre(x, 300, 3600) * env(len(x), .003, .1), .002, .03) * .3


@lru_cache(None)
def chant(m, d=.62):
    f = note(m) * (1 + .006 * np.sin(2 * np.pi * 5.2 * t_(d)) * np.linspace(0, 1, int(d * SR))); x = np.interp(t_(d), t_(d), f); y = osc(x, d, 'scie') + osc(x, d, 'scie', .005); return fondu(filtre(y, 200, 2600) * env(len(y), .015, d * 1.3), .012, .12) * .26


@lru_cache(None)
def claire():
    """Caisse claire des années 80 : long écho coupé net."""
    d = .26; x = filtre(bruit(d), 700, 6500) * np.where(t_(d) < .2, .75, np.maximum(0, 1 - (t_(d) - .2) / .05) * .75); x[:int(.05 * SR)] *= 1.5; return fondu(x + osc([230, 170], d) * env(len(x), .002, .06) * .5, .001, .02) * .7


def synthwave(p, d, acc=(LAM, FA, DO, SOL), bpm=112, f0=1, fin=None, niv=1., batterie=1., air=CHANT, arp=1., basse_=1.):
    """Un accord par mesure de 4 temps ; n compte les doubles croches."""
    T = 60 / bpm; t0 = I(f0); end = (I(fin) if fin else d - .35); n = 0
    while t0 + n * T / 4 < end - .1:
        t = t0 + n * T / 4; a = acc[(n // 16) % len(acc)]; k = n % 16; r = a[0] - 12 if a[0] >= 45 else a[0]
        if k == 0: L = min(4 * T, end - t); L > .6 and p.pose(nappe(tuple(a), round(L, 3)), t, .55 * niv, 0, .4)
        if k % 2 == 0 and basse_: p.pose(croche(r + (12 if k in (6, 14) else 0), round(T / 2 * .92, 3)), t, .62 * niv * basse_ * (.7 if k % 8 == 0 and batterie else 1), 0, .06)
        if arp: p.pose(arpege(a[(0, 1, 2, 1, 0, 2, 1, 2)[n % 8]] + (24 if n % 4 > 1 else 12)), t, .2 * niv * arp, .5 * math.sin(n * .9), .4)
        if air and n % 2 == 0:
            m = air[(n // 2) % len(air)]
            if m: p.pose(chant(m), t, .3 * niv, -.1, .55)
        if batterie:
            if k in (0, 8): p.pose(caisse(.24, 54), t, .5 * niv * batterie, 0, .06)
            if k in (4, 12): p.pose(claire(), t, .3 * niv * batterie, .05, .3)
            if k % 2 == 0: p.pose(tic(.03, 8000), t, .13 * niv * batterie, .3)
        n += 1


def ronron(p, d, niv=.5):
    """Fond de salle : transformateurs et néons qui bourdonnent."""
    x = filtre(bruit(d), 60, 320) * .16 + osc(50, d) * .02 + filtre(osc(100, d, 'scie'), 90, 900) * .012; p.pose(fondu(x, .3, .6), 0, niv, 0, .1)


def tension(p, f0, fin, niv=.5):
    """Basse grave qui bat, pour les moments inquiétants."""
    T = 60 / 112; t = I(f0); n = 0
    while t < I(fin) - .1: p.pose(croche(33 if n % 8 < 6 else 32, round(T / 2 * .9, 3)), t, niv); n % 4 == 0 and p.pose(caisse(.3, 44), t, niv * .8); t += T / 2; n += 1


def finale(p, f, ms=(57, 64, 69, 72, 76), v=.8):
    p.pose(nappe(tuple(ms[:4]), 1.8), I(f), .8 * v, 0, .5); p.pose(croche(ms[0] - 24, .9), I(f), .7 * v)
    for i, m in enumerate(ms): p.pose(arpege(m + 12, .3), I(f) + i * .055, .32 * v, -.4 + .2 * i, .55); p.pose(cloche(m + 12, 1.2), I(f) + i * .055, .1 * v, .4 - .2 * i, .5)


# ---------------------------------------------------------------- voix et bruitages
def kibi(p, f, s='salut', v=.4, pan=0.):
    """Petits miaulements électroniques."""
    C = {'salut': [(520, 900, 1050, 800)], 'oh': [(480, 1250)], 'hm': [(560, 470)], 'non': [(700, 430), (640, 390)], 'peur': [(900, 1500, 700, 1300)], 'quoi': [(500, 640, 1100)], 'joie': [(620, 980), (780, 1250), (980, 1500, 1250)], 'fier': [(520, 840), (700, 1180, 1000)]}[s]; t = I(f)
    for c in C:
        d = .16 if len(C) > 1 else .3; n = int(d * SR); q = osc(c, d, 'tri') * .55 + filtre(osc(c, d, 'scie'), 600, 2600) * .22; pas = SR // 9000; q = np.repeat(q[::pas], pas)[:n]; q = np.pad(q, (0, n - len(q))) * (.82 + .18 * np.sin(2 * np.pi * 42 * t_(d))); p.pose(fondu(filtre(q, 250, 5200), .02, .06) * .6, t, v, pan, .3); t += d * .92


def rire(p, f0, fin, v=.34, pan=0.):
    """Ricanement saccadé et grinçant de GL1TCH."""
    f = f0; i = 0
    while f < fin - 2:
        a = (210, 190, 230, 175)[i % 4]; d = .11; x = osc([a * 1.25, a * .85], d, 'carre') * .5 + osc([a * 2.5, a * 1.7], d, 'scie') * .22; x *= np.sign(np.sin(2 * np.pi * 63 * t_(d))) * .35 + .65; p.pose(fondu(filtre(x, 160, 2600), .006, .04) * .55, I(f), v * (1 - .3 * i / max(1, (fin - f0) / 4)), pan, .28); f += 4; i += 1


def grogne(p, f, v=.36, pan=0.): d = .5; x = osc([150, 190, 120], d, 'scie') * (np.sign(np.sin(2 * np.pi * 27 * t_(d))) * .4 + .6); p.pose(fondu(filtre(x, 90, 1500), .02, .1) * .5, I(f), v, pan, .25)


def zap(p, f, v=.36, pan=0., monte=False): c = [260, 2400] if monte else [2600, 180]; p.pose(fondu(filtre(osc(c, .22, 'scie'), 200, 6000), .003, .08) * .4, I(f), v, pan, .3); p.pose(gresille(.16, int(f)), I(f), v * .7, pan, .3)


def pof(p, f, m=76, v=.32, pan=0.): p.pose(arpege(m, .2), I(f), v, pan, .35); p.pose(cloche(m, .5), I(f), v * .35, pan, .4); p.pose(choc_sourd(180, .08), I(f), v * .5, pan, .15)


def clic(p, f, v=.3, pan=0., aigu=1.): p.pose(tic(.03, 3200 * aigu), I(f), v, pan, .15); p.pose(plastique(.07), I(f), v * .6, pan, .12)


def souf(p, f, d=.5, v=.36, pan=0., a=300, b=2600): p.pose(souffle(d, a, b), I(f), v, pan, .3)


def tape(p, f, v=.4, pan=0.): p.pose(choc_sourd(150, .11), I(f), v, pan, .2); p.pose(plastique(.1), I(f), v * .5, pan, .2)


# ---------------------------------------------------------------- les scènes
def hall():
    d = 9.5; p = Piste(d); ronron(p, d); synthwave(p, d, (LAM, FA), 112, 1, 44, .7, .6, None); synthwave(p, d, (FA, SOL, LAM, DO), 112, 100, None, .62, .8)
    kibi(p, 8, 'salut', .42, -.4); zap(p, 28, .4, 0, True); tape(p, 38, .5); rire(p, 40, 62, .4); [p.pose(bip(980 if i % 2 else 740, .08), I(40 + i * 4), .26, 0, .2) for i in range(6)]; p.pose(filtre(osc([60, 420], .85, 'scie'), 60, 1500) * .3 * np.linspace(0, 1, int(.85 * SR)) ** 2, I(41), .5)
    p.pose(choc_sourd(62, .7), I(62), 1.); p.pose(fondu(filtre(bruit(1.1), 80, 3800) * env(int(1.1 * SR), .002, .4), .002, .3) * 1.6, I(62), .7, 0, .4); p.pose(metal(410, .9), I(63), .3, .2, .4); zap(p, 63, .34, .3); kibi(p, 65, 'peur', .36, -.5)
    [p.pose(tic(.03, 4200), I(74 + i * 2.3), .26 - .012 * i, (-1) ** i * .5, .3) for i in range(13)]; p.pose(metal(300, .4), I(86), .3, .15, .3); souf(p, 66, .9, .3, .3)
    [(tape(p, f, .5, -.6), p.pose(metal(m, .3), I(f), .16, -.6, .25)) for f, m in ((88, 720), (91, 560), (94, 900))]; [pof(p, f, m, .26, .55) for f, m in ((93, 72), (96, 76), (99, 81))]; pof(p, 104, 69, .36, -.5); pof(p, 112, 76, .36, .5); kibi(p, 124, 'quoi', .34, -.2)
    [tape(p, f, .42, -.45) for f in (145, 159)]; pof(p, 142, 72, .3, -.5); kibi(p, 150, 'fier', .3, -.2); souf(p, 168, .5, .22, 0); [p.pose(bip(m, .07), I(f), .24, .4, .3) for f, m in ((191, 880), (197, 1175), (203, 1568))]; pof(p, 190, 79, .3, .5); kibi(p, 206, 'joie', .36); finale(p, 214, (57, 64, 69, 72, 76), .5); return p


def motdepasse():
    d = 9.5; p = Piste(d); ronron(p, d); tension(p, 1, 88, .55); synthwave(p, d, (FA, SOL, LAM, LAM), 112, 100, None, .6, .75); p.pose(roulement(.8), I(1), .45, -.6); p.pose(moteur(.85, 70, 120), I(1), .36, -.6)
    [(clic(p, 26 + i * 2.4, .42, .1), p.pose(bip(520 + 45 * i, .05), I(26 + i * 2.4), .2, .1)) for i in range(6)]; [p.pose(osc(f, .3, 'carre') * .16, I(46 + i * 6), .5, .1, .3) for i, f in enumerate((180, 130, 180, 130))]; p.pose(choc_sourd(80, .4), I(46), .8, .1); tape(p, 56, .45, .15); rire(p, 51, 84, .4, -.5)
    souf(p, 70, .8, .4, .6); souf(p, 87, .75, .55, 0, 200, 1800); p.pose(choc_sourd(110, .2), I(107), .6); p.pose(metal(520, .3), I(107), .16); kibi(p, 98, 'fier', .4, .5)
    [clic(p, 112 + i * 1.7, .24, .0, 1.3) for i in range(21)]; [p.pose(bip((880, 988, 1175)[i % 3], .035), I(112 + i * 1.7), .09, .1) for i in range(21)]; grogne(p, 140, .36, -.5)
    [(p.pose(plastique(.08), I(f), .26, -.5, .2), p.pose(choc_sourd(210, .06), I(f), .24, -.5, .2)) for f in range(150, 188, 3)]; pof(p, 168, 81, .4, .5); p.pose(metal(260, .5), I(172), .4, 0, .4); p.pose(choc_sourd(70, .4), I(172), .7); pof(p, 178, 84, .3, .5)
    zap(p, 188, .4, -.5); p.pose(fondu(filtre(osc([420, 60], .9, 'scie'), 60, 1400), .01, .2) * .3, I(190), .55, -.5, .25); [p.pose(fondu(filtre(bruit(.4), 1500, 6000), .05, .3) * .3, I(f), .3, -.5, .3) for f in (178, 190, 202)]; kibi(p, 180, 'joie', .4, .5); finale(p, 206, (57, 64, 69, 73, 76), .7); return p


def courriel():
    d = 9.5; p = Piste(d); ronron(p, d); synthwave(p, d, (LAM, FA), 112, 1, 60, .66, .55, CHANT[:32]); tension(p, 60, 140, .5); synthwave(p, d, (REM, LAM, FA, MIM), 112, 140, None, .55, .7, None)
    kibi(p, 10, 'quoi', .36, -.6); souf(p, 6, 1.1, .5, .5); p.pose(plastique(.2), I(43), .5, .1, .25); p.pose(bip(1175, .1), I(45), .3, .1, .4); p.pose(bip(1568, .14), I(48), .3, .1, .4); zap(p, 50, .36, .5, True); rire(p, 53, 64, .3, .5)
    [p.pose(tic(.02, 5200), I(56 + i * 1.3), .22, .4, .2) for i in range(20)]; p.pose(metal(1500, .8), I(82), .34, .1, .5); clic(p, 83, .4, .1); kibi(p, 97, 'peur', .42, -.5)
    [p.pose(osc(f, .16, 'carre') * .2, I(98 + i * 5), .6, 0, .3) for i, f in enumerate((660, 520, 660, 520))]; p.pose(choc_sourd(85, .35), I(98), .75); rire(p, 104, 130, .34, .5); pof(p, 122, 77, .4, .6); [p.pose(bip(1040, .12), I(f), .26, .6, .3) for f in (124, 129)]; pof(p, 136, 72, .36, .6); p.pose(choc_sourd(90, .25), I(136), .5, .5)
    kibi(p, 150, 'non', .4, -.5); [souf(p, f, .2, .16, -.4) for f in (156, 164, 172, 180, 188)]; kibi(p, 182, 'non', .34, -.5); rire(p, 168, 180, .22, .5); [p.pose(metal(1300, .3), I(f), .1, .1, .4) for f in (162, 184, 206)]; grogne(p, 200, .26, .5); finale(p, 212, (50, 57, 62, 65, 69), .55); return p


def pont():
    d = 9.5; p = Piste(d); ronron(p, d, .4); tension(p, 1, 100, .5); synthwave(p, d, (FA, SOL, LAM, DO), 112, 128, None, .64, .85)
    r = fondu(filtre(osc([95, 120, 105, 118, 96], 9.2, 'scie'), 80, 1600) * (.7 + .3 * np.sin(2 * np.pi * 23 * t_(9.2))), .3, .5) * .09; p.pose(r, 0, .7, .3, .15)
    [souf(p, f, .45, .34, -.6, 400, 3000) for f in (9, 51)]; [p.pose(bip(700 + 220 * (i % 3), .05), I(f + i * 3), .2, .1, .3) for f in (28, 70) for i in range(4)]; [(pof(p, f, 64, .36, .4), p.pose(osc(150, .22, 'carre') * .18, I(f + 1), .6, .4, .3)) for f in (34, 76)]; rire(p, 38, 62, .28, .6); kibi(p, 41, 'oh', .38, -.4); grogne(p, 84, .16, .6); kibi(p, 67, 'non', .3, -.3)
    zap(p, 88, .34, 0, True); pof(p, 97, 79, .36); souf(p, 100, .9, .5, 0); p.pose(fondu(osc([220, 880], .95, 'scie') * np.linspace(.1, 1, int(.95 * SR)), .02, .05) * .1, I(104), .5, 0, .4); p.pose(choc_sourd(75, .5), I(128), .95); finale(p, 128, (60, 64, 67, 72, 79), .9); kibi(p, 131, 'joie', .4); pof(p, 134, 76, .26, -.5); clic(p, 146, .5, -.5); p.pose(metal(900, .35), I(146), .3, -.5, .3)
    [(souf(p, f, .45, .28, -.6, 400, 3000), p.pose(gresille(.3, f), I(f + 6), .2, -.3, .3)) for f in (147, 177)]; [p.pose(bip((620, 910, 540, 760)[i], .05), I(168 + i * 3), .2, 0, .3) for i in range(4)]; pof(p, 178, 61, .32, .4); [p.pose(osc([420, 300], .16, 'tri') * .3, I(180 + i * 5), .5, .3, .3) for i in range(3)]; grogne(p, 160, .34, .6); grogne(p, 204, .26, .6); kibi(p, 198, 'fier', .4, -.4); finale(p, 214, (57, 64, 69, 72, 76), .5); return p


def binaire():
    d = 9.5; p = Piste(d); ronron(p, d); synthwave(p, d, (LAM, FA, DO, SOL), 112, 1, None, .56, .7, None); [pof(p, 8 + i * 5, m, .28, -.2 + .25 * i) for i, m in enumerate((69, 72, 76, 81))]; kibi(p, 20, 'salut', .32, -.6)
    for f, m, q in ((58, 69, -.2), (90, 76, .3), (120, 81, .6)): p.pose(fondu(osc([300, 900], .3, 'tri'), .02, .05) * .3, I(f - 27), .34, -.4, .3); souf(p, f - 17, .55, .34, -.3 + q * .5, 500, 4200); p.pose(choc_sourd(140, .15), I(f), .6, q); p.pose(cloche(m, 1.6), I(f), .5, q, .5); p.pose(cloche(m + 7, 1.2), I(f + 1), .2, q, .5); p.pose(filtre(osc(100, .5, 'scie'), 90, 2400) * env(int(.5 * SR), .003, .2) * .3, I(f), .4, q, .2); clic(p, f + 1, .3, q)
    kibi(p, 60, 'hm', .26, -.6); kibi(p, 126, 'joie', .42, -.5); [p.pose(arpege(m, .2), I(136 + i * 2), .3, -.2 + .1 * i, .4) for i, m in enumerate((69, 72, 76, 81, 84))]; pof(p, 137, 81, .3, .1); pof(p, 172, 76, .34, -.5); kibi(p, 178, 'quoi', .28, -.6); kibi(p, 201, 'fier', .34, -.5); finale(p, 210, (57, 64, 69, 72, 76), .6); return p


def toit():
    d = 9.5; p = Piste(d); v = fondu(filtre(bruit(d), 200, 900) * (.6 + .4 * np.sin(2 * np.pi * .23 * t_(d))), .4, .6); p.pose(v, 0, .2, 0, .2); synthwave(p, d, (LAM, FA, DO, SOL), 112, 1, None, .62, .8)
    kibi(p, 6, 'salut', .34, .3); pof(p, 19, 76, .4, -.5); [p.pose(bip(1320, .05), I(f), .12, -.35, .4) for f in range(42, 100, 6)]
    for f0, f1, m, a, b in ((52, 74, 72, -.5, -.2), (98, 122, 76, -.2, .2), (150, 174, 81, .2, .6)): p.pose(fondu(osc([420, 980, 760], (f1 - f0) / 24, 'tri'), .02, .1) * .16, I(f0), .6, (a + b) / 2, .35); souf(p, f0, .6, .26, a); tape(p, f1, .4, b); pof(p, f1, m, .4, b)
    pof(p, 60, 69, .28, -.4); pof(p, 80, 72, .28, -.2); pof(p, 178, 81, .3, .5); pof(p, 200, 84, .34, -.5); [p.pose(fondu(osc([300, 1400], .7, 'scie'), .05, .2) * .06, I(f), .6, q, .4) for f, q in ((78, 0), (128, .4))]; kibi(p, 77, 'hm', .26, .2); kibi(p, 123, 'oh', .3, .2); kibi(p, 175, 'joie', .4, .3); finale(p, 214, (60, 64, 67, 72, 76), .6); return p


def coeur():
    d = 9.5; p = Piste(d); ronron(p, d, .8); tension(p, 1, 104, .62); synthwave(p, d, (LAM, FA, REM, MIM), 112, 104, None, .56, .8, None); [p.pose(fondu(osc([520, 700, 520], .55), .1, .15) * .12, I(8 + i * 32), .5, .5 if i % 2 else -.5, .4) for i in range(4)]; p.pose(fondu(osc([40, 55, 38], 4.2, 'scie'), .4, .8) * .16, 0, .5)
    rire(p, 14, 52, .4); pof(p, 30, 57, .34); [(p.pose(choc_sourd(70, .5), I(f), .95), p.pose(metal(230, .7), I(f), .4, 0, .4), p.pose(plastique(.2), I(f), .4)) for f in (62, 74)]; grogne(p, 56, .4); kibi(p, 64, 'peur', .4, -.5); rire(p, 92, 122, .34); kibi(p, 98, 'hm', .34, -.5)
    p.pose(moteur(.95, 60, 140), I(104), .5, .5, .25); p.pose(choc_sourd(85, .35), I(126), .7, .5); [(pof(p, 138 + i * 7, m, .34, .2 + .1 * i), clic(p, 138 + i * 7, .26, .4)) for i, m in enumerate((69, 71, 72, 74, 76, 77))]; kibi(p, 150, 'quoi', .34, -.4); [p.pose(bip(1175 if i % 2 else 988, .06), I(195 + i * 4), .22, .2 + .1 * i, .35) for i in range(6)]; rire(p, 178, 196, .22); kibi(p, 204, 'fier', .42, -.4); finale(p, 212, (52, 59, 64, 68, 71), .75); return p


SCENES = {f.__name__: f for f in (hall, motdepasse, courriel, pont, binaire, toit, coeur)}
if __name__ == '__main__': SCENES[sys.argv[1]]().ecrire(sys.argv[2], fin=.5)
