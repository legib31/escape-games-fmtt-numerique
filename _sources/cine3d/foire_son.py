"""Bandes-son de foire_scenes.py : python foire_son.py <scène> <sortie.wav> (instants en images, 24 par seconde)"""
import sys
from son import *
from tri10_suite_son import I, fond, accord, blop
from atelier10_son import pas, court_circuit

# valse originale : (basse, accord) par mesure, mélodie en (note, temps)
ACC = [(48, (64, 67, 72)), (43, (62, 67, 71)), (48, (64, 67, 72)), (41, (60, 65, 69)), (43, (62, 65, 71)), (48, (64, 67, 72)), (43, (62, 65, 71)), (48, (60, 64, 67))]
MEL = [(79, 1), (76, .5), (77, .5), (79, 1), (83, 2), (79, 1), (84, 1), (79, .5), (76, .5), (72, 1), (77, 2), (81, 1), (83, 1), (81, .5), (79, .5), (77, 1), (76, 1), (79, 1), (84, 1), (86, 1), (83, 1), (79, 1), (84, 3)]


def tuyau(m, d, v=1.):
    """Tuyau d'orgue de Barbarie."""
    f = note(m); x = osc(f, d, 'tri') * .6 + osc(f * 2.003, d) * .22 + osc(f * 3, d) * .1 + filtre(bruit(d), f * .9, f * 3) * .05; x *= 1 + .1 * np.sin(2 * np.pi * 5.6 * t_(d)); return fondu(x, .012, min(.07, d * .4)) * .4 * v


def valse(d, bpm=176, melodie=True, v=1.):
    """Valse en Do, d secondes, en mono."""
    B = 60 / bpm; x = np.zeros(int((d + 1) * SR)); put = lambda y, t: x.__setitem__(slice(int(t * SR), min(len(x), int(t * SR) + len(y))), x[int(t * SR):min(len(x), int(t * SR) + len(y))] + y[:max(0, len(x) - int(t * SR))]) if t < d else None
    k = 0
    while k * 3 * B < d:
        b, a = ACC[k % len(ACC)]; t = k * 3 * B; put(tuyau(b, B * .8, .75), t); put(caisse(.18, 70) * .16, t)
        for j in (1, 2): put(sum(tuyau(m, B * .42, .24) for m in a), t + j * B); put(tic(.04, 5200) * .12, t + j * B)
        k += 1
    if melodie:
        t = 0; i = 0
        while t < d: m, n = MEL[i % len(MEL)]; put(tuyau(m, n * B * .92, .7), t); put(tuyau(m + 12, n * B * .92, .16), t); t += n * B; i += 1
    return x[:int(d * SR)] * v


def joue(p, f0, f1, v=.6, **k): d = I(f1) - I(f0); p.pose(fondu(valse(d, **k), .15, .6), I(f0), v, 0, .3)


def lulu(p, f, notes, v=.4, pan=0, d=.12):
    x = []
    for a, b in notes: y = osc([a, b, b], d, 'tri') * .7 + osc([a * 2, b * 2, b * 2], d) * .22 + filtre(bruit(d), 1500, 5000) * .07; x += [fondu(y, .015, .045) * .42, np.zeros(int(.022 * SR))]
    p.pose(np.concatenate(x), I(f), v, pan, .3)


def pistache(p, f, n=3, v=.34, pan=.2, haut=1.):
    """Petits cris de singe."""
    for i in range(n): d = .085; y = osc([620 * haut, 1050 * haut, 800 * haut], d, 'tri') * .7 + osc([1240 * haut, 2100 * haut, 1600 * haut], d) * .25 + filtre(bruit(d), 700, 2600) * .22; p.pose(fondu(y, .01, .03) * .45, I(f) + i * .125, v, pan, .3)


def foule(d, v=1.): return fondu(filtre(bruit(d), 260, 1300) * (.7 + .3 * np.sin(2 * np.pi * .4 * t_(d))), .5, .8) * .12 * v


def grillons(p, d, v=.05):
    for i in range(int(d * 2.2)): p.pose(np.concatenate([fondu(osc(4300, .03), .008, .012), np.zeros(int(.02 * SR))] * 3) * .3, .2 + i * .45, v, .7 if i % 2 else -.7, .3)


def ressort_(d=.7): n = int(d * SR); return fondu(np.sin(2 * np.pi * np.cumsum(260 + 160 * np.sin(2 * np.pi * (6 + 14 * np.linspace(0, 1, n)) * t_(d))) / SR) * np.exp(-3 * np.linspace(0, 1, n)), .005, .1) * .5


def bond(p, f0, f1, n, pan=.5, v=.3):
    for i in range(n): p.pose(fondu(osc([300, 620], .13, 'tri') * .28, .01, .05), I(f0 + (f1 - f0) * i / n + 2), v * .7, pan); p.pose(choc_sourd(180, .1), I(f0 + (f1 - f0) * (i + 1) / n), v, pan)


def fusees(p, f, pan=0, v=.7):
    """La fusée siffle puis éclate avec un crépitement."""
    n = int(.62 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.linspace(700, 2100, n)) / SR) * .12, .05, .1), I(f) - .64, v * .7, pan, .4); p.pose(caisse(.8, 50), I(f), v, pan, .6); p.pose(filtre(bruit(.5), 200, 4200) * env(int(.5 * SR), .003, .2) * .6, I(f), v * .7, pan, .6)
    rd = np.random.default_rng(f)
    for i in range(26): p.pose(tic(.03, 3500 + rd.integers(3500)), I(f) + .15 + rd.random() * .9, v * .3 * rd.random(), pan + rd.uniform(-.3, .3), .5)


def intro():
    d = 12.9; p = Piste(d); fond(p, d, .6); p.pose(foule(3.4), 0, 1.0, 0, .3)
    x = valse(4.5); n = int((I(106)) * SR); t = np.arange(n) / SR; t0 = I(69); T = I(104) - t0; v = np.where(t < t0, 1, np.clip(1 - (t - t0) / T, 0, 1) ** 1.3); q = np.cumsum(v) / SR; p.pose(fondu(np.interp(q, np.arange(len(x)) / SR, x) * np.clip(v * 1.6, 0, 1), .25, .05), 0, .62, 0, .3)
    for f, a in ((70, .8), (76, .7), (82, .6)): court_circuit(p, f, a, .3)
    p.pose(extinction(1.2), I(84), .7, 0, .4); p.pose(crissement(.6), I(92), .4, -.3, .3); p.pose(choc_sourd(70, .5), I(103), .9, 0, .4); p.pose(metal(300, .6, .7), I(103), .4, -.2, .4); grillons(p, 12)
    p.pose(ressort_(.9), I(122), .6, .2, .3)
    for f, v in ((146, .5), (158, .35), (166, .2)): p.pose(ressort_(.35), I(f), v, -.1, .3); p.pose(metal(1500, .15, .5), I(f), v * .6, -.1)
    p.pose(metal(820, .4), I(137), .5, .3, .3); p.pose(roulement(1.2), I(138), .5, .1); [p.pose(tic(.03, 2600), I(138 + i * 2.2), .3, .3 - i * .04) for i in range(13)]; p.pose(metal(700, .3), I(176), .6, 0, .3); p.pose(metal(760, .2), I(182), .35, 0, .3)
    pas(p, 191, 226, .8, -.1); lulu(p, 228, [(620, 880), (880, 760)], .38); bond(p, 214, 252, 4, .5, .22); lulu(p, 262, [(700, 640), (600, 430)], .42, 0, .17); pistache(p, 276, 2, .3, .3, .75)
    p.pose(cordes([45, 52, 57, 60], 2.6, .6), I(236), .28, 0, .5); p.pose(cordes([41, 48, 53, 57], 2.2, .5), I(262), .28, 0, .5); [p.pose(marimba(m, .5), I(236 + i * 9), .2, -.2 + .1 * i, .5) for i, m in enumerate((72, 71, 69, 64, 65, 64, 60))]; return p


def sens():
    d = 9.5; p = Piste(d); fond(p, d, .5); grillons(p, 9, .03); pas(p, 1, 22, .9, .4); joue(p, 60, 226, .26, bpm=150, melodie=False)
    for f, v in ((20, .4), (26, .5)): p.pose(metal(420, .2, .6), I(f), v, 0, .3)
    p.pose(crissement(.45), I(28), .5, 0, .3); p.pose(choc_sourd(62, .5), I(42), 1.1, 0, .4); p.pose(metal(260, .8, .7), I(42), .7, 0, .4); p.pose(choc_sourd(75, .3), I(50), .6, 0, .3); p.pose(metal(320, .3, .6), I(50), .35, 0, .3); p.pose(souffle(.6, 200, 1400), I(43), .4, 0, .3)
    lulu(p, 40, [(900, 1500)], .45, .4); pistache(p, 46, 3, .3, -.5); [(p.pose(metal(900, .12, .7), I(f), .5, -.5, .3), p.pose(choc_sourd(150, .1), I(f), .4, -.5)) for f in (61, 64, 70, 73, 79, 82)]
    blop(p, 62, 76, .36, -.5); blop(p, 66, 81, .36, -.5)
    for i in range(4): blop(p, 101 + i * 9, 74 + i * 2, .36, -.3 + .2 * i)
    lulu(p, 136, [(560, 620), (620, 720)], .34, .5, .14); lulu(p, 168, [(700, 1050)], .4, .5, .16); accord(p, 176, (60, 67, 71, 76)); return p


def vitesse():
    d = 9.5; p = Piste(d); fond(p, d, .5); pas(p, 1, 34, .9, .1); joue(p, 14, 226, .3, bpm=168)
    for i in range(int((226 - 20) / 6)): p.pose(tic(.03, 2200 if i % 2 else 2700), I(20 + i * 6), .26, -.5)
    for i, f in enumerate(range(34, 220, 22)): p.pose(souffle(.35, 300, 1700), I(f), .42, .45, .3); p.pose(choc_sourd(110, .12), I(f), .3, .45)
    [p.pose(crissement(.25), I(f), .16, -.5) for f in (30, 92, 154, 216)]; pistache(p, 24, 3, .3, -.5); pistache(p, 86, 2, .24, -.5, 1.1); pistache(p, 190, 3, .26, -.5, 1.1)
    n = int(.5 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.full(n, 880.)) / SR) * .12 + np.sin(2 * np.pi * np.cumsum(np.full(n, 1108.)) / SR) * .1 + filtre(bruit(.5), 900, 4000) * .08, .03, .1), I(50), .6, .5, .4)
    for i in range(3): blop(p, 104 + i * 9, 79 + i * 3, .38, .1 + .25 * i); p.pose(metal(900 - 200 * i, .25, .5), I(105 + i * 9), .2, .1 + .25 * i)
    lulu(p, 112, [(700, 1150)], .4, .1); blop(p, 142, 72, .38, .3); blop(p, 156, 84, .38, .6); lulu(p, 166, [(620, 700), (700, 1050)], .4, .1); return p


def poulie():
    d = 9.5; p = Piste(d); fond(p, d, .5); pas(p, 1, 40, .9, .1); m = moteur(d, 95, 98); p.pose(fondu(m, .4, .6), 0, .2, -.2, .1); joue(p, 40, 226, .26, bpm=160)
    blop(p, 40, 76, .36, -.2); [p.pose(choc_sourd(200, .08), I(f), .3, -.6) for f in (72, 77, 83, 89)]; lulu(p, 66, [(640, 900)], .36)
    for f in (99, 116): n = int(.35 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.linspace(180, 420, n)) / SR) * .25 + filtre(bruit(.35), 300, 900) * .1, .02, .05), I(f), .55, .1, .2)
    for f in (109, 127): p.pose(ressort_(.35), I(f), .4, .1, .3); p.pose(choc_sourd(170, .1), I(f), .4, .1)
    p.pose(souffle(.5, 400, 2000), I(110), .4, .5, .3); blop(p, 112, 79, .36, .5); blop(p, 140, 84, .4, .2); lulu(p, 150, [(620, 700), (700, 1080)], .4, .1, .14); accord(p, 178, (60, 65, 69, 72)); return p


def levier():
    d = 9.5; p = Piste(d); fond(p, d, .5); grillons(p, 9, .03); joue(p, 1, 226, .26, bpm=150)
    for i, (a, b) in enumerate(((24, 38), (42, 56), (60, 75))): p.pose(ressort_(.3), I(a + 1), .4 + .1 * i, .4, .3); p.pose(fondu(osc([420, 900 + 200 * i], .3, 'tri') * .28, .02, .1), I(a + 2), .4, .4); p.pose(choc_sourd(100 - 8 * i, .3), I(b), .8 + .1 * i, .4, .3); p.pose(marimba(50, .3), I(b), .5, .3, .3); p.pose(crissement(.2), I(b + 2), .3, 0, .2); pistache(p, a + 5, 1 + (i == 2), .3, .4, 1 + .1 * i)
    pistache(p, 86, 2, .32, .4, .7); lulu(p, 96, [(560, 600), (600, 540)], .34, -.2, .15); p.pose(souffle(.4, 400, 2200), I(106), .4, .1); blop(p, 108, 74, .36, .1); blop(p, 118, 81, .4, .1); blop(p, 150, 77, .34, .7)
    for q in range(118, 224, 16): p.pose(souffle(.3, 300, 1100), I(q), .12, .1)
    lulu(p, 160, [(660, 760), (760, 1150)], .4, -.2); accord(p, 182, (57, 64, 69, 72)); return p


def cremaillere():
    d = 10; p = Piste(d); fond(p, d, .5); pas(p, 1, 26, -.9, -.6); joue(p, 98, 238, .28, bpm=160)
    p.pose(bip(1250, .16), I(12), .2, -.3, .5); p.pose(cloche(84, 1.0), I(16), .3, -.3, .5); p.pose(cloche(84, 1.0), I(21), .3, -.3, .5)
    for i, f in enumerate((30, 44, 58, 72, 86, 92)): p.pose(souffle(.4, 260, 1500), I(f - 2), .6 - .05 * i, -.4, .3); p.pose(choc_sourd(85, .2), I(f - 2), .6, -.4, .2)
    for i in range(17): u = i / 16; w = .5 + (.5 * (1 - (1 - 2 * u) ** 2) ** .5 if False else 0); p.pose(tic(.035, 1900), I(24 + 64 * (.5 - .5 * np.cos(np.pi * u)) if False else 24 + 64 * u), .45, -.4 + .1 * u); p.pose(metal(620, .08, .5), I(24 + 64 * u), .14, -.4)
    p.pose(fondu(moteur(2.8, 70, 92), .2, .4), I(24), .3, -.4, .2); p.pose(fondu(osc([300, 160, 70], .7, 'scie') * .1, .02, .3), I(88), .6, -.4, .3); p.pose(souffle(.9, 200, 2600), I(92), .5, -.4, .3); pistache(p, 40, 3, .28, -.3); pistache(p, 98, 2, .3, -.3, .75); lulu(p, 96, [(760, 600)], .4, -.7, .18)
    blop(p, 112, 72, .32, -.3); blop(p, 116, 79, .32, .3); p.pose(souffle(.7, 500, 3000), I(116), .4, .1, .3); blop(p, 130, 84, .38, 0); blop(p, 152, 77, .4, .0); lulu(p, 176, [(620, 700), (700, 1080)], .4, -.6); accord(p, 192, (60, 65, 69, 74)); return p


def final():
    d = 8.5; p = Piste(d); fond(p, d, .5); grillons(p, 8, .03); pas(p, 1, 30, -.9, -.4); joue(p, 1, 202, .24, bpm=140, melodie=False)
    for f in (30, 96, 100): court_circuit(p, f, .35, 0)
    for i in range(5): f = 20 + i * 14; p.pose(souffle(1.0, 400, 3000), I(f), .5, (-.7, -.4, 0, .4, .7)[i], .3); m = (72, 74, 76, 79, 83)[i]; p.pose(marimba(m + 12, .6), I(f + 26), .44, -.4 + .2 * i, .4); p.pose(cloche(m + 12, 1.1), I(f + 26), .16, -.4 + .2 * i, .5)
    bond(p, 26, 62, 4, .7, .2); lulu(p, 46, [(700, 1150)], .4, -.4); lulu(p, 118, [(880, 1100), (1100, 1480)], .42, -.4)
    for i, f in enumerate(range(112, 188, 18)): bond(p, f, f + 13, 1, .5, .24); pistache(p, f + 3, 2, .24, .5, 1.05)
    accord(p, 166, (60, 64, 67, 72)); return p


def victoire():
    d = 12.9; p = Piste(d); fond(p, d, .5); grillons(p, 2.6, .04)
    for i in range(5): p.pose(bip((660, 740, 830, 990, 1320)[i], .12), I(6 + i * 3), .3, 0, .3)
    p.pose(crissement(.35), I(34), .5, 0, .2); p.pose(choc_sourd(70, .4), I(42), 1.1, 0, .3); p.pose(metal(340, .5, .7), I(42), .6, 0, .3); court_circuit(p, 43, .6, 0); court_circuit(p, 46, .4, .2); lulu(p, 48, [(900, 1400)], .42, -.3)
    n = int(1.2 * SR); p.pose(fondu(np.sin(2 * np.pi * np.cumsum(np.geomspace(60, 420, n)) / SR) * .3 + osc(100, 1.2, 'scie') * .05, .1, .2), I(48), .55, 0, .3)
    for f, m in ((68, 60), (87, 64), (99, 67), (109, 72)): p.pose(caisse(.5, 60), I(f), .8, 0, .4); p.pose(cuivre([m, m + 4, m + 7], .5), I(f), .42, 0, .4); p.pose(cloche(m + 24, 1.2), I(f), .3, 0, .6)
    [p.pose(tic(.03, 6000), I(68 + i * .8), .22, -.5 + i / 15) for i in range(16)]
    x = valse(8.6, 184); n = int(8.2 * SR); t = np.arange(n) / SR; v = np.clip(t / 1.1, 0, 1) ** .7; q = np.cumsum(v) / SR; p.pose(fondu(np.interp(q, np.arange(len(x)) / SR, x) * np.clip(.2 + v, 0, 1), .05, .4), I(100), .66, 0, .3); p.pose(foule(7.6), I(112), 1.5, 0, .3)
    for i, (f, q) in enumerate(((150, -.5), (172, .5), (192, 0), (214, -.7), (232, .7), (252, -.3), (266, .4))): fusees(p, f, q, .55)
    for f in range(146, 284, 34): lulu(p, f, [(900, 1300), (1300, 1760)], .34, -.3, .1)
    for f in range(160, 290, 34): pistache(p, f, 3, .28, .4, 1.1)
    B = 60 / 184 * 3; p.pose(cuivre([60, 64, 67, 72], 1.3), I(284), .5, 0, .5); p.pose(cloche(96, 1.4), I(284), .3, 0, .6); return p


if __name__ == '__main__':
    nom, out = sys.argv[1], sys.argv[2]; {f.__name__: f for f in (intro, sens, vitesse, poulie, levier, cremaillere, final, victoire)}[nom]().ecrire(out, fin=.5); print('son', nom, 'ok')
