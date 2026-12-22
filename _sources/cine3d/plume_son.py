"""Bandes-son de plume_scenes.py : python plume_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)"""
import sys
from son import *
from tri10_suite_son import I, fond, musique, accord, blop, DO, LAM, FA, SOL, REM
MI = (52, 55, 59)
MEL = [76, 0, 79, 0, 84, 0, 83, 79, 76, 0, 72, 0, 74, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 77, 79, 0, 83, 0, 86, 0, 84, 0]


def roucoule(p, f, n=2, v=.42, pan=0, haut=1., d=.2):
    """Rrrou rrrou."""
    for i in range(n): b = osc([380 * haut, 520 * haut, 430 * haut], d, 'tri') * .8 + osc([760 * haut, 1040 * haut, 860 * haut], d) * .2; b *= .62 + .38 * np.sin(2 * np.pi * 27 * t_(d)); p.pose(fondu(b, .02, .05) * .5, I(f) + i * (d + .05), v, pan, .3)


def ailes(p, f0, f1, n=6, v=.3, pan0=-.6, pan1=0):
    """Battements d'ailes."""
    f = f0; k = 0
    while f < f1: q = pan0 + (pan1 - pan0) * (f - f0) / max(1, f1 - f0); d = .1; p.pose(fondu(filtre(bruit(d), 250, 1500) * np.hanning(int(d * SR)), .01, .03) * .8, I(f), v * (1 if k % 2 == 0 else .6), q, .2); f += n / 2; k += 1


def papier(p, f, v=.3, pan=0): p.pose(fondu(filtre(bruit(.16), 1800, 7500) * env(int(.16 * SR), .01, .08) * .7, .005, .05), I(f), v, pan, .3)


def oiseaux(p, d, v=.06):
    rd = np.random.default_rng(3); t = .5
    while t < d - 1:
        for j in range(rd.integers(2, 5)): a = 2600 + rd.integers(1400); p.pose(fondu(osc([a, a * 1.25, a * .95], .07) * .3, .01, .03), t + j * .11, v, rd.uniform(-.8, .8), .5)
        t += rd.uniform(1.1, 2.4)


def notif(p, f, v=.35, pan=0, m=88): p.pose(cloche(m, .7), I(f), v * .6, pan, .4); p.pose(cloche(m + 5, .9), I(f + 3), v * .6, pan, .4)


def pose(p, f, v=.4, pan=0): p.pose(choc_sourd(150, .12), I(f), v, pan, .2)


def boing(p, f, v=.4, pan=0, g=1): p.pose(fondu(osc([300 * g, 640 * g], .14, 'tri') * .3, .01, .05), I(f), v, pan, .2)


def base(d, niv=.8, bpm=112, acc=(DO, LAM, FA, SOL), mel=MEL, f0=1, **k): p = Piste(d); fond(p, d, .35); oiseaux(p, d); musique(p, d, acc, mel, bpm, f0, niv, **k); return p


def intro():
    d = 12.9; p = base(d, .8, 116, fin=196); ailes(p, 1, 90, 6, .34, .8, 0); roucoule(p, 18, 2, .4, .4); p.pose(souffle(.7, 300, 1600), I(66), .3, -.2); pose(p, 92, .6)
    for i in range(7): papier(p, 88 + i * 3, .34, -.3 + .1 * i); papier(p, 108 + i * 3, .4, -.5 + .16 * i)
    roucoule(p, 98, 1, .45, 0, 1.4, .26)
    for i, m in enumerate((79, 83, 86, 91)): blop(p, 137 + i * 13, m, .4, -.6 + .4 * i); notif(p, 141 + i * 13, .3, -.6 + .4 * i, 84 + i * 2)
    p.pose(cordes([45, 52, 57, 60], 3.2, .5), I(200), .3, 0, .5); p.pose(cordes([41, 48, 53, 57], 2.2, .4), I(248), .28, 0, .5); [p.pose(marimba(m, .5), I(202 + i * 10), .22, -.3 + .1 * i, .4) for i, m in enumerate((76, 74, 72, 69, 72, 71, 69))]
    blop(p, 207, 72, .36, -.3); blop(p, 215, 69, .32, .3); roucoule(p, 222, 2, .42, 0, .8, .28); roucoule(p, 252, 1, .36, 0, .7, .34); return p


def outil():
    d = 9.5; p = base(d, .75)
    for i in range(5): f = 12 + i * 8; pose(p, f + 10, .4, -.5 + .25 * i); p.pose(marimba((72, 76, 79, 81, 84)[i], .5), I(f + 10), .4, -.5 + .25 * i, .4)
    for i in range(3): p.pose(souffle(.3, 400, 2400), I(62 + i * 11), .34, -.4 + .4 * i); p.pose(plastique(.2), I(70 + i * 11), .4, -.4 + .4 * i); blop(p, 112 + i * 7, 79 + i * 2, .36, -.4 + .4 * i)
    ailes(p, 42, 82, 6, .32, .9, .6); pose(p, 84, .5, .6); roucoule(p, 108, 1, .36, .6, 1.1); roucoule(p, 170, 2, .42, .5, 1.25); accord(p, 186, (60, 65, 69, 74)); return p


def loupe():
    d = 9.5; p = base(d, .7, 108, (LAM, FA, DO, SOL)); p.pose(souffle(1.1, 300, 2200), I(4), .4, -.6); papier(p, 30, .4); notif(p, 42, .45); ailes(p, 28, 64, 6, .32, .9, .4); pose(p, 66, .5, .4)
    for i in range(7): p.pose(tic(.03, 3200 + i * 150), I(48 + i * 6), .4, -.3, .2)
    blop(p, 68, 76, .36, .3)
    for a in (92, 136, 156): p.pose(souffle(.6, 250, 1100), I(a), .3, -.1)
    for i in range(5): blop(p, 104 + i * 8, 74 + i * 2, .3, -.6 if i < 4 else -.1)
    roucoule(p, 118, 1, .4, .4, 1.3); roucoule(p, 186, 2, .42, .4); accord(p, 192, (57, 64, 69, 72)); return p


def cc():
    d = 9.5; p = base(d, .75); ailes(p, 1, 38, 6, .34, -.9, -.6); pose(p, 40, .5, -.6); p.pose(souffle(.6, 300, 1700), I(8), .4, .6); p.pose(plastique(.3), I(26), .5, .6); papier(p, 38, .3, -.6)
    for i in range(5): blop(p, 30 + i * 8, (72, 74, 76, 79, 81)[i], .34, -.5 + .2 * i)
    for i in range(3): p.pose(choc_sourd(72, .35), I(87 + i * 9), .9, -.3 + .3 * i, .3); p.pose(plastique(.3), I(87 + i * 9), .5, -.3 + .3 * i, .3); blop(p, 122 + i * 8, 77 + i * 2, .36, -.3 + .3 * i)
    roucoule(p, 87, 1, .42, -.6, 1.4); boing(p, 87, .4, -.6); roucoule(p, 182, 2, .42, -.6, 1.15); accord(p, 188, (60, 64, 69, 74)); return p


def repondre():
    d = 9.5; p = base(d, .7, 112, (FA, SOL, DO, LAM)); notif(p, 26, .5)
    for i in range(3): blop(p, 44 + i * 7, 72 + i * 3, .36, -.4 + .4 * i)
    ailes(p, 58, 90, 6, .32, -.9, -.4); T = ((92, -.4, 72), (124, 0, 76), (156, .4, 79), (190, 0, 76))
    for f, q, m in T: pose(p, f, .6, q); p.pose(plastique(.2), I(f + 1), .5, q); p.pose(marimba(m, .5), I(f + 1), .4, q, .3); p.pose(bip(note(m + 12), .07), I(f + 2), .16, q)
    for f, q in ((109, -.2), (141, .2), (175, .2)): boing(p, f, .45, q); roucoule(p, f + 2, 1, .32, q, 1.3, .15)
    blop(p, 200, 84, .4, .1); roucoule(p, 204, 2, .42, 0); accord(p, 206, (60, 65, 69, 72)); return p


def groupe():
    d = 9.5; p = Piste(d); fond(p, d, .4); oiseaux(p, 2, .05); p.pose(souffle(.6, 200, 1200), I(2), .5); p.pose(choc_sourd(58, .5), I(14), 1.2, 0, .4); p.pose(plastique(.4), I(14), .5, 0, .3); pose(p, 22, .6); roucoule(p, 17, 1, .42, -.5, 1.5)
    p.pose(cordes([45, 48, 52], 4.6, .5, 1100), I(30), .3, 0, .4); p.pose(basse(33, .5), I(30), .4)
    for i in range(5):
        f = 36 + i * 15; q = -.15 if i % 2 == 0 else .15; p.pose(bip((520, 470, 560, 440, 400)[i], .1, 'carre') if False else fondu(osc((330, 300, 350, 280, 260)[i], .16, 'scie') * .14 + osc((332, 303, 354, 283, 263)[i], .16, 'scie') * .12, .005, .05), I(f + 1), .5 + .06 * i, q, .3); p.pose(plastique(.18), I(f), .5, q, .3); p.pose(basse(33 + (i % 2), .3), I(f), .5, 0, .2)
        for j in range(3): p.pose(tic(.025, 900), I(f + 2 + j * 2), .3, q)
    roucoule(p, 62, 1, .36, -.5, .8, .28); roucoule(p, 96, 1, .36, -.5, .7, .3)
    [p.pose(cloche(m, 1.3), I(118 + i * 4), .22, .5, .6) for i, m in enumerate((79, 83, 86, 91, 95, 98))]; p.pose(souffle(1.0, 500, 4200), I(118), .34, .5, .4); p.pose(choc_sourd(110, .3), I(142), .5, .5, .3); accord(p, 142, (60, 64, 67, 72), 1.1); p.pose(cuivre([60, 64, 67], .7), I(143), .32, .4, .4); blop(p, 152, 84, .4, .5)
    roucoule(p, 158, 2, .46, -.5, 1.25); boing(p, 158, .4, -.5); ailes(p, 170, 184, 8, .34, -.5, -.5); musique(p, d, (DO, FA, SOL, DO), MEL, 116, 150, .7); return p


def final():
    d = 8.5; p = base(d, .7); ailes(p, 18, 60, 6, .32, -.9, -.5); pose(p, 62, .5, -.5)
    for i in range(5): f = 14 + i * 13; q = -.4 + .2 * i; p.pose(souffle(1.0, 400, 3000), I(f), .45, (-.7, -.4, 0, .4, .7)[i], .3); m = (72, 76, 79, 81, 84)[i]; p.pose(marimba(m, .6), I(f + 26), .46, q, .4); p.pose(cloche(m + 12, 1.1), I(f + 26), .18, q, .5)
    for f in (44, 47, 96, 99): p.pose(metal(520, .12, .5), I(f), .2, 0, .3); p.pose(plastique(.15), I(f), .3)
    roucoule(p, 72, 1, .4, -.5, 1.35); roucoule(p, 116, 2, .44, -.5); boing(p, 132, .4, -.5); pose(p, 143, .35, -.5); accord(p, 168, (60, 64, 67, 72)); return p


def victoire():
    d = 12.9; p = Piste(d); fond(p, d, .35); oiseaux(p, 2.5, .05)
    for i in range(5): f = 6 + i * 6; p.pose(marimba((72, 76, 79, 84, 88)[i], .5), I(f + 3), .5, -.4 + .2 * i, .4); p.pose(bip(note((84, 88, 91, 96, 100)[i]), .1), I(f + 3), .2, -.4 + .2 * i, .3); pose(p, f + 8, .25, -.4 + .2 * i)
    p.pose(metal(700, .3, .6), I(42), .4, .3, .3); p.pose(cloche(91, 1.0), I(52), .4, .3, .5); roucoule(p, 45, 1, .4, -.5, 1.4)
    for i, f in enumerate((58, 61, 64, 67, 70)): p.pose(choc_sourd(120, .12), I(f), .5 + .08 * i, 0, .2); p.pose(plastique(.12), I(f), .3, 0, .2)
    p.pose(souffle(.6, 300, 3600), I(72), .6, 0, .4); p.pose(choc_sourd(66, .4), I(82), 1.0, 0, .4); p.pose(cuivre([60, 64, 67, 72], 1.0), I(82), .5, 0, .5); [p.pose(cloche(m, 1.4), I(82 + i * 2), .24, -.4 + .2 * i, .6) for i, m in enumerate((84, 88, 91, 96, 100))]
    rd = np.random.default_rng(2)
    for i in range(34): f = 80 + i * 3.6; papier(p, f, .26, rd.uniform(-.6, .6)); i % 3 == 0 and p.pose(souffle(.4, 600, 2600), I(f), .14, rd.uniform(-.6, .6))
    musique(p, d, (DO, FA, LAM, SOL), [84, 0, 84, 86, 88, 0, 84, 0, 81, 0, 84, 0, 89, 0, 88, 86, 84, 0, 88, 0, 91, 0, 88, 84, 86, 0, 83, 0, 79, 0, 83, 0], 132, 92, 1.05)
    for k in range(int((I(288) - I(92)) / (60 / 132))): t = I(92) + k * 60 / 132; p.pose(caisse(.25, 62), t, .5 if k % 2 == 0 else .22, 0, .2); p.pose(tic(.03, 7000), t + 30 / 132, .22, .3)
    ailes(p, 108, 240, 6, .26, -.5, .3); roucoule(p, 128, 2, .42, -.4, 1.25); roucoule(p, 196, 2, .4, .5, 1.3); pose(p, 244, .5)
    for i, f in enumerate(range(158, 292, 19)):                      # les enfants
        for q, h in ((-.5, 1), (.5, 1.18), (-.3, 1.35)): dd = .22; p.pose(fondu(filtre(osc([520 * h, 820 * h, 700 * h], dd, 'scie'), 500, 2800) * .1, .03, .1), I(f + 3 * (q > 0)), .3 + .04 * (i % 2), q, .5)
    p.pose(fondu(filtre(bruit(5.6), 500, 2600) * (.6 + .4 * np.sin(2 * np.pi * 1.3 * t_(5.6))), .5, .8) * .07, I(156), 1.0, 0, .4)
    for f in range(252, 292, 14): roucoule(p, f, 1, .4, 0, 1.4, .16)
    p.pose(cuivre([60, 64, 67, 72], 1.3), I(284), .5, 0, .5); p.pose(cloche(96, 1.4), I(284), .3, 0, .6); return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]; {f.__name__: f for f in (intro, outil, loupe, cc, repondre, groupe, final, victoire)}[nom]().ecrire(out, fin=.5); print('son', nom, 'ok')
