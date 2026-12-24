"""Bielle, l'oiselle mécanique de la Manufacture."""
from kit import *
import kit
from persos_plan import Graphito
from persos_plume import Plume


def laiton(): return mat('b_laiton', '#e3a13a', rough=.3, metal=.85, coat=.35, tint=.08, grain=.04)
def cuivre_m(): return mat('b_cuivre', '#cd6c3e', rough=.32, metal=.8, coat=.3, tint=.08, grain=.04)
def bronze(): return mat('b_bronze', '#7d5424', rough=.42, metal=.8, tint=.08, grain=.05)


def rivets(P, pts, r=.014, m=None):
    for p in pts: ball('rv', r, p, m or bronze(), P, (1, 1, 1), seg=10)


class Bielle(Plume):
    """Oiseau de laiton d'environ 1,05 m, lunettes d'aviatrice et clé de remontoir dans le dos."""
    zs, rp = .262, .016

    def __init__(s, loc=(0, 0, 0), rot=0., k=1.):
        L, C, Z = laiton(), cuivre_m(), bronze(); LC = mat('b_clair', '#f3cf83', rough=.35, metal=.7, coat=.3, tint=.05, grain=.03); CU = mat('b_cuir', '#4a2716', rough=.7, tint=.12, bump=.1, scale=20); BL = mat('b_blanc', '#fff8ea', rough=.3, coat=.8); VE = mat('b_iris', '#22a98d', rough=.3, coat=.8, emit='#2fe0b8', power=.35); IN = mat('p_oeil', '#1d1712', rough=.15, coat=1); N = mat('b_noir', '#1c1510', rough=.7); LA = mat('v_langue', '#d9405e', rough=.5)
        s.root = empty('BIELLE', loc, rot=(0, 0, rot)); s.root.scale = (k,) * 3; s.pieds = []
        for x in (-.09, .09):
            p = empty('b_pied', (x, 0, .2), s.root); tube('b_j', [(.022 * math.cos(i * .9), .022 * math.sin(i * .9), -.17 * i / 40) for i in range(41)], .0085, Z, p); s.pieds.append(p)
            for a in (-.6, 0, .6): tube('b_d', [(0, 0, -.172), (.055 * math.sin(a), -.055 * math.cos(a), -.17), (.1 * math.sin(a), -.1 * math.cos(a), -.19)], .015, L, p)
            tube('b_d', [(0, 0, -.172), (0, .055, -.19)], .015, L, p)
        K = s.corps = empty('b_corps', (0, 0, .2), s.root); ball('b_c', .26, (0, 0, .23), L, K, (1, .94, 1), seg=48)
        lathe('b_ceint', [(.258, .2), (.272, .205), (.272, .255), (.258, .26)], C, (0, 0, 0), K).scale = (1, .94, 1); rivets(K, [(.274 * math.sin(a), -.258 * math.cos(a), .23) for a in [2 * PI * i / 18 for i in range(18)]], .011, LC)
        # petit manomètre sur le ventre
        g = empty('b_mano', (0, -.232, .118), K, (.42, 0, 0)); cyl('bm1', .068, .035, (0, 0, 0), C, g, 'Y', b=.008); cyl('bm2', .055, .01, (0, -.018, 0), BL, g, 'Y', b=.002); a = s.aig = empty('b_aig', (0, -.026, -.005), g); box('bm3', (.009, .006, .045), (0, 0, .02), mat('b_rouge', '#d8343a', rough=.4), a, r=.001); ball('bm4', .009, (0, 0, 0), N, a, seg=12); [box('bm5', (.005, .004, .012), (.044 * math.sin(t), -.0245, .044 * math.cos(t)), N, g, r=0, rot=(0, t, 0)) for t in (-1.9, -1.2, -.4, .4, 1.2, 1.9)]
        for i, a in enumerate((-.4, 0, .4)): ball('b_q', 1, (.2 * math.sin(a), .29, .12), C if i % 2 else Z, K, (.06, .18, .016)).rotation_euler = (-.5, 0, -a)
        lathe('b_col', [(.12, .425), (.16, .43), (.16, .452), (.135, .462), (.155, .474), (.15, .49), (.12, .492)], Z, (0, 0, 0), K)
        # clé de remontoir, derrière le cou
        q = s.cle = empty('b_cle', (0, .3, .43), K); cyl('bk0', .024, .2, (0, -.06, 0), Z, q, 'Y', b=.004); [tube('bk1', [(sg * (.135 + .085 * math.cos(2 * PI * i / 20)), 0, .075 * math.sin(2 * PI * i / 20)) for i in range(20)], .021, L, q, closed=True) for sg in (-1, 1)]; cyl('bk2', .04, .05, (0, 0, 0), C, q, 'Y', b=.008)
        T = s.tete = empty('b_tete', (0, 0, .46), K); ball('b_t', .205, (0, 0, .17), L, T, (1.02, .97, .98), seg=48); lathe('b_san', [(.2, .148), (.2095, .15), (.2095, .196), (.2, .198)], CU, (0, 0, 0), T).scale = (1.02, .97, 1)
        rivets(T, [(.0, -.105, .345), (.0, -.03, .372), (0, .05, .37)], .013, C)
        for x in (-.05, 0, .05): tube('b_h', [(x * .4, .02, .36), (x * 1.2, .035, .42), (x * 2.2, .03, .465 - abs(x) * .4), (x * 2.9, .0, .47 - abs(x) * .5)], .0115, C, T); ball('b_h2', .018, (x * 2.9, .0, .47 - abs(x) * .5), LC, T, seg=16)
        s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.086, .086):
            g = empty('b_lun', (x, -.168, .172), T, (0, 0, x * 2.2)); lathe('bl1', [(.066, .0), (.088, .0), (.092, .012), (.09, .034), (.076, .042), (.066, .036)], C, (0, .012, 0), g, rot=(PI / 2, 0, 0)); cyl('bl2', .068, .012, (0, -.004, 0), N, g, 'Y', b=.002); rivets(g, [(.08 * math.cos(t), -.029, .08 * math.sin(t)) for t in [PI / 4 + PI / 2 * i for i in range(4)]], .0075, LC)
            e = empty('b_o', (0, -.012, 0), g); ball('bo1', .062, (0, 0, 0), BL, e, (1, .34, 1)); q = empty('b_pu', (0, 0, 0), e); ball('bo2', .046, (0, -.014, 0), VE, q, (1, .3, 1.05)); ball('bo3', .0305, (0, -.0205, 0), IN, q, (1, .3, 1.08)); ball('bo4', .0115, (.013, -.0295, .015), glow('g_refl', '#ffffff', 1.6), q, seg=14); s.yeux.append(e); s.pupilles.append(q)
            b = empty('b_so', (x, -.204, s.zs), T); tube('bs', [(-.045, .014, -.007), (0, 0, .007), (.045, .014, -.007)], .0115, Z, b); s.sourc.append(b)
        [ball('b_jo', .03, (sg * .15, -.142, .082), mat('b_joue', '#ff8a63', rough=.6, emit='#ff6a42', power=.15), T, (1, .4, .7)) for sg in (-1, 1)]; box('b_pont', (.05, .022, .02), (0, -.198, .175), C, T, r=.006)
        bec = [(0, -.02), (.044, 0), (.037, .035), (.019, .068), (0, .08)]; BE = mat('b_bec', '#ff8427', rough=.35, coat=.6, tint=.05); lathe('bec', bec, BE, (0, -.186, .1), T, rot=(PI / 2 + .22, 0, 0)).scale = (1.05, .74, 1.05); y, z = -.18, .042
        bas = lambda a, dz=0: (lambda o: (setattr(o, 'scale', (.84, .5, .8)), o)[1])(lathe('bec_b', bec, mat('b_bec2', '#d45f12', rough=.45), (0, -.178, .078 + dz), T, rot=(PI / 2 + a, 0, 0)))
        s.bouches = {'sourire': [bas(.3), tube('bb1', [(-.062, y + .018, z + .03), (-.03, y + .002, z + .006), (0, y - .002, z - .002), (.03, y + .002, z + .006), (.062, y + .018, z + .03)], .008, CU, T)], 'oh': [bas(.95, -.012), ball('b_g', .03, (0, -.188, .074), LA, T, (1, .7, .8))],
                     'triste': [bas(.25), tube('bb3', [(-.048, y + .016, z - .012), (0, y + .002, z + .012), (.048, y + .016, z - .012)], .008, CU, T)], 'plat': [bas(.25), tube('bb4', [(-.036, y + .01, z), (0, y, z), (.036, y + .01, z)], .008, CU, T)]}
        s.bras, s.roul = [], []
        for sg in (-1, 1):
            ep = empty('b_ep', (sg * .235, .01, .35), K); rl = empty('b_rl', (0, 0, 0), ep); s.roul.append(rl); ball('ba1', 1, (0, 0, -.07), C, rl, (.042, .115, .125)); cyl('ba0', .034, .1, (0, -.02, 0), LC, rl, 'X', b=.008); co = empty('b_co', (0, 0, -.15), rl); ball('ba2', 1, (0, .01, -.05), C, co, (.034, .11, .11)); rivets(co, [(sg * .034, -.04, -.03), (sg * .034, .05, -.03)], .01, LC); ma = empty('b_ma', (0, .01, -.12), co)
            for i, (dy, a, l) in enumerate(((-.05, -.18, .1), (-.012, -.04, .125), (.028, .1, .12), (.064, .26, .1))): ball('ba3', 1, (0, dy + a * .06, -.055), L if i % 2 else Z, ma, (.014, .032, l)).rotation_euler = (a, 0, 0)
            s.bras.append((ep, co, ma))

    bouche = Graphito.bouche

    def remonte(s, fin, pas=34):
        """La clé tourne par à-coups, l'aiguille du ventre palpite."""
        for i, f in enumerate(range(1, fin + pas, pas)): keys(s.cle, 'rotation_euler', [(f, (0, i * PI / 2, 0), 'BACK', 'EASE_OUT'), (f + 14, (0, (i + 1) * PI / 2, 0))])
        for i, f in enumerate(range(1, fin + 20, 11)): key(s.aig, 'rotation_euler', f, (0, .5 if i % 2 else -.3, 0), 'SINE', 'EASE_IN_OUT')
