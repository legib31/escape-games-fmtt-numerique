"""Bande-son de intro_tri10.py : python intro_tri10_son.py <sortie.wav>
Les instants sont donnés en images (24 par seconde), les mêmes que dans l'animation."""
import sys
from son import *

I = lambda f: (f - 1) / 24
FIN = 480
BUG = 134
p = Piste(FIN / 24)

# ------------------------------------------------ ambiance
amb = filtre(bruit(FIN / 24), 60, 380) * .16 + osc(55, FIN / 24) * .012 + osc(110.4, FIN / 24) * .007
p.pose(fondu(amb, .4, .6), 0, 1, 0, .1)
tap = filtre(bruit(FIN / 24), 250, 1100) * (.5 + .5 * np.sin(2 * np.pi * 5.3 * t_(FIN / 24))) * .055
tap *= np.interp(np.arange(len(tap)) / SR, [I(117), I(122), I(150), I(158)], [1, .12, .12, 1])      # le tapis cale pendant le bug
p.pose(fondu(tap, .4, .6), 0, 1, .35, .15)

# ------------------------------------------------ plan 1 : musique douce du matin (do majeur, 100 à la noire)
TP = 60 / 100
for i, m in enumerate([72, 76, 79, 84, 83, 79, 76, 79, 74, 77, 81, 84, 83]):
    if i * TP / 2 < I(118):
        p.pose(marimba(m), .05 + i * TP / 2, .34, -.25 + .5 * (i % 2), .35)
for k, (b, ch) in enumerate((((48, 55), (64, 67, 71)), ((53, 60), (65, 69, 72)), ((55, 62), (65, 71, 74)))):
    t = .05 + k * TP * 3
    if t < I(110):
        p.pose(cordes(ch, min(TP * 3.4, I(121) - t), .35), t, .2, .1, .4)
        for j, m in enumerate(b):
            p.pose(pizz(m, .5), t + j * TP, .4, -.1, .25)
p.pose(moteur(.9, 80, 150), I(1), .15, .2)
p.pose(moteur(1.7, 75, 135), I(24), .2, 0)
p.pose(moteur(1.0, 80, 150), I(68), .17, -.1)
p.pose(pince_(), I(21), .35, .25)
p.pose(pince_(), I(63), .3, -.35)
p.pose(choc_sourd(110, .3), I(73), .5, -.45)
p.pose(roulement(3.6), I(4), .07, .5)
for f, n in ((36, [(880, 1100), (1100, 1320)]), (76, [(990, 1240), (1240, 1100), (1100, 1480)])):
    p.pose(voix_tritou(n, .08), I(f), .13, .6, .4)
p.pose(bip(1175, .1), I(33), .12); p.pose(bip(1568, .12), I(35), .12)

# ------------------------------------------------ plan 2 : le bug
for i, f in enumerate((117, 119, 121, 124, 126, 128)):
    p.pose(gresille(.07 + .03 * (i % 3), i), I(f), .75, (-.4, .4)[i % 2], .3)
p.pose(metal(2300, .3), I(119), .16, .3)
p.pose(extinction(.5), I(118), .5)
p.pose(extinction(.4), I(128), .55)
p.pose(reveil_mechant(1.3), I(BUG), .85, 0, .4)
p.pose(caisse(.9, 46), I(BUG), 1.1, 0, .5)
p.pose(cuivre([38, 45, 50, 53], 1.6), I(BUG), .85, 0, .5)
p.pose(moteur(.6, 60, 110), I(BUG + 1), .25)
al = alarme(I(FIN) - I(BUG))
niv = np.interp(np.arange(len(al)) / SR + I(BUG), [I(BUG), I(156), I(160), I(270), I(274), I(366), I(370), I(480)], [.7, .7, .42, .42, .26, .26, .4, .3])
p.pose(al * niv, I(BUG), .55, .1, .5)

# ------------------------------------------------ plans 3 à 5 : poursuite (ré mineur, 144 à la noire)
B = 60 / 144
t0 = I(157)
suite = [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (58, 62, 65)), (36, (60, 64, 67))]
osti = [62, 69, 65, 69, 74, 69, 65, 64]
nb = 0
t = t0
while t < I(478):
    mes = nb // 8                                     # une mesure = 8 croches
    calme = I(271) <= t < I(314)                      # Tritou : la musique se retient
    apres = I(316) <= t < I(367)
    fin = t >= I(442)
    ac = suite[mes % 4]
    k = nb % 8
    if calme:
        if k % 2 == 0:
            p.pose(pizz(ac[0] + 24 + (0, 7, 3, 7)[k // 2]), t, .34, -.3, .35)
    elif apres:
        if k in (0, 3, 6):
            p.pose(pizz(ac[1][k % 3] + 12), t, .34, .3, .4)
        if k == 0:
            p.pose(basse(ac[0] + 12, .5), t, .3)
    else:
        p.pose(basse(ac[0] + (12 if k in (3, 6) else 0), .22), t, .5 if not fin else .34, 0, .08)
        p.pose(marimba(osti[k] + (ac[0] - 38 if ac[0] != 38 else 0) + 12, .3), t, .26 if not fin else .16, (-.45, .45)[k % 2], .3)
        p.pose(tic(), t, .2 if k % 2 else .32, .3, .05)
        if k in (0, 5):
            p.pose(caisse(.45, 56), t, .62, 0, .2)
        if k == 4:
            p.pose(filtre(bruit(.18), 900, 6000) * env(int(.18 * SR), .001, .1) * 1.4, t, .42, -.1, .4)
        if k == 0:
            p.pose(cuivre(ac[1], .5), t, .3, .15, .4)
            p.pose(cordes([m + 12 for m in ac[1]], B * 4.2, .05, 2600), t, .16, -.15, .4)
    t += B / 2
    nb += 1

# lancers
for f, d, pan0, pan1, son in ((186, 13, 0, -.6, choc_sourd(130, .3)), (228, 13, 0, -.35, plastique()), (405, 15, .1, -.5, metal(2100, .5)), (440, 16, .1, -.4, metal(1250, .35))):
    p.pose(souffle(d / 24 + .12), I(f) - .06, .62, (pan0 + pan1) / 2, .3)
    p.pose(son, I(f + d), .7, pan1, .5)
p.pose(metal(1250, .35), I(199), .32, -.6, .5)
for f in (160, 170, 196, 214, 238, 254, 373, 393, 412, 430, 448):
    p.pose(moteur(.55, 95, 230), I(f), .3, .05, .3)
for f in (169, 211, 251, 389, 425):
    p.pose(pince_(), I(f), .42, .25, .3)
for f in (291, 337):                                  # derrière Tritou, il continue
    p.pose(pince_(), I(f), .3, -.35, .4)
for f in (279, 293, 319, 340):
    p.pose(moteur(.5, 95, 230), I(f), .16, -.35, .4)
p.pose(choc_sourd(125, .35), I(363), .4, -.7, .6)      # le carton tombe au loin
p.pose(souffle(.6, 250, 3000), I(262), .9, .3, .3)

# Tritou
p.pose(roulement(.85), I(270), .5, .4, .2)
p.pose(crissement(), I(287), .5, .15, .3)
p.pose(voix_tritou([(700, 980), (980, 1500)], .11), I(294), .55, .1, .3)
p.pose(souffle(.6, 400, 3600), I(303), .95, -.35, .2)
p.pose(metal(540, 1.4), I(316), 1.15, -.2, .5)
p.pose(metal(812, .9), I(316) + .012, .55, -.2, .4)
p.pose(choc_sourd(90, .4), I(316), .9, -.1, .3)
for i in range(7):                                    # la boîte vibre sur l'aimant
    p.pose(metal(1180, .12, .4), I(319) + i * .052, .28 * .78 ** i, -.2, .3)
p.pose(voix_tritou([(1500, 1900), (1700, 1200)], .09), I(321), .5, .1, .3)
p.pose(bip(620, .07), I(330), .2); p.pose(bip(620, .07), I(354), .2)
p.pose(voix_tritou([(760, 700), (660, 520)], .2, .05), I(346), .5, 0, .35)
p.pose(voix_tritou([(900, 1350)], .13), I(431), .45, -.3, .35)
p.pose(voix_tritou([(820, 760), (720, 690), (640, 470)], .15, .04), I(447), .5, -.3, .4)
p.pose(moteur(.8, 60, 120), I(456), .4, .2, .4)
# dernier accord, suspendu
p.pose(caisse(1.2, 44), I(462), 1., 0, .6)
p.pose(cuivre([38, 45, 53, 57, 61], 1.2), I(462), .7, 0, .6)

p.ecrire(sys.argv[1] if len(sys.argv) > 1 else 'intro.wav', fin=.5)
print('son ok')
