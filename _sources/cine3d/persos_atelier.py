"""Boulon, le robot de l'atelier (mêmes commandes que Tritou : bouche, yeux_, clin, sourcils, bras_pose, pose_tete)."""
from kit import *
import kit
from persos_tri import Tritou


class Boulon(Tritou):
    def __init__(s, loc=(0, 0, 0), rot=0.):
        C = mat('b_clair', '#b4c6ff', rough=.3, coat=.8, tint=.05)
        B = mat('b_bleu', '#2346d6', rough=.3, coat=.8, tint=.06)
        N = mat('b_nuit', '#141a33', rough=.4, coat=.3)
        A = mat('acier', '#aeb8c1', rough=.26, metal=1, tint=.1)
        J = mat('b_jaune', '#ffcf0a', rough=.28, coat=.9)
        E = mat('b_ecran', '#030607', rough=.5, coat=0, grain=0); kit._M['b_ecran'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .12
        CA = mat('caout', '#121416', rough=.75)
        s.face = glow('b_face', '#5fe6ff', 2.0)
        blanc = s.reflet = glow('b_reflet', '#ffffff', 2.4)
        s.root = empty('BOULON', loc, rot=(0, 0, rot))
        s.corps = empty('b_corps', (0, 0, .2), s.root)
        K = s.corps
        # jambes et bottes
        s.pieds = []
        for x in (-.12, .12):
            p = empty('b_pied', (x, 0, 0), s.root)
            box('botte', (.17, .27, .13), (0, -.03, .065), B, p, r=.045)
            box('semelle_b', (.18, .28, .03), (0, -.03, .015), CA, p, r=.012)
            lathe('jambe', [(.05 + (.01 if i % 2 else 0), i * .016) for i in range(9)], N, (0, 0, .11), p, seg=28)
            s.pieds.append(p)
        # torse
        box('torse', (.52, .36, .44), (0, 0, .24), C, K, r=.085, seg=5)
        box('ceinture', (.535, .375, .05), (0, 0, .07), B, K, r=.02)
        for x in (-1, 1):
            for z in (.12, .4):
                cyl('vis', .017, .02, (x * .205, -.178, z), A, K, 'Y', seg=6, b=.003)
        # ventilateur du ventre
        lathe('anneau_v', [(.135, 0), (.135, .045), (.168, .05), (.18, .03), (.18, 0)], B, (0, -.17, .25), K, rot=(PI / 2, 0, 0))
        cyl('puits', .136, .02, (0, -.168, .25), N, K, 'Y', b=0)
        s.helice = empty('helice', (0, -.198, .25), K)
        for a in (0, 120, 240):
            q = empty('pale_a', (0, 0, 0), s.helice, rot=(0, math.radians(a), 0))
            shape('pale', oval(.034, .056), .008, J, q, (0, 0, .066), rot=(PI / 2 + .35, 0, .0), b=.003)
        cyl('moyeu', .028, .035, (0, 0, 0), A, s.helice, 'Y', b=.008)
        for z in (-.07, 0, .07):
            cyl('grille', .0045, 2 * math.sqrt(.14 ** 2 - z * z), (0, -.228, .25 + z), A, K, 'X', b=0, seg=8)
        # cou, tête
        lathe('b_cou', [(.075 + (.014 if i % 2 else 0), i * .016) for i in range(6)], B, (0, 0, .455), K)
        T = s.tete = empty('b_tete', (0, 0, .53), K)
        box('b_crane', (.6, .42, .46), (0, .02, .22), C, T, r=.13, seg=6)
        box('b_dalle', (.45, .02, .33), (0, -.188, .22), E, T, r=0)
        shape('b_cadre', [rrect(.57, .43, .13, 10), rrect(.435, .3, .085, 10)], .05, C, T, (0, -.19, .22), b=.012)
        shape('b_lis', [rrect(.46, .325, .095, 10), rrect(.432, .297, .083, 10)], .012, B, T, (0, -.222, .22), b=.004)
        for x in (-1, 1):
            cyl('b_or', .078, .05, (x * .312, .02, .22), B, T, 'X', b=.016)
            cyl('b_or2', .035, .07, (x * .32, .02, .22), J, T, 'X', b=.008)
        s.ant = empty('b_ant', (0, .02, .44), T)
        cyl('b_ant1', .013, .13, (0, 0, .065), B, s.ant, b=.003)
        cyl('b_ant0', .036, .03, (0, 0, .005), B, s.ant, b=.008)
        s.boule_m = glow('b_boule', '#ffd400', 1.1)
        ball('b_boule', .043, (0, 0, .155), s.boule_m, s.ant)
        # visage
        s.yeux, s.sourc = [], []
        for x in (-.098, .098):
            e = empty('b_oeil', (x, -.204, .245), T)
            shape('b_o', oval(.045, .045), .008, s.face, e, b=.002)
            shape('b_r', oval(.014, .014, 20), .004, blanc, e, (.014, -.008, .016), b=.001)
            s.yeux.append(e)
            b = empty('b_sourcil', (x, -.206, .328), T)
            tube('b_s', [(-.032, 0, 0), (0, 0, .006), (.032, 0, 0)], .0075, s.face, b)
            s.sourc.append(b)
        y, z = -.205, .135
        s.bouches = {
            'sourire': tube('bb1', [(-.06, y, z + .012), (0, y, z - .02), (.06, y, z + .012)], .009, s.face, T),
            'oh': shape('bb2', [oval(.03, .032, 28), oval(.018, .02, 28)], .006, s.face, T, (0, y, z - .004), b=.002),
            'triste': tube('bb3', [(-.05, y, z - .02), (0, y, z + .008), (.05, y, z - .02)], .009, s.face, T),
            'plat': tube('bb4', [(-.045, y, z), (0, y, z), (.045, y, z)], .009, s.face, T),
        }
        # bras
        s.bras = []
        for sg in (-1, 1):
            ep = empty('b_epaule', (sg * .295, 0, .37), K)
            ball('b_ep', .068, (0, 0, 0), B, ep)
            cyl('b_hum', .04, .17, (0, 0, -.095), C, ep, b=.02)
            co = empty('b_coude', (0, 0, -.19), ep)
            ball('b_co', .048, (0, 0, 0), B, co)
            cyl('b_avb', .044, .15, (0, 0, -.09), B, co, r2=.05, b=.018)
            ma = empty('b_main', (0, 0, -.19), co)
            cyl('b_poing', .04, .04, (0, 0, .012), N, ma, b=.01)
            shape('b_pince', [(.055 * math.cos(math.radians(a)), .055 * math.sin(math.radians(a))) for a in range(-50, 231, 20)] + [(.03 * math.cos(math.radians(a)), .03 * math.sin(math.radians(a))) for a in range(230, -51, -20)], .045, A, ma, (0, 0, -.05), b=.006)
            s.bras.append((ep, co, ma))

    def tourne(s, seq):
        """Vitesse du ventilateur : [(image, tours par seconde), …], vitesse constante entre deux images."""
        a = 0
        for (f, v), suiv in zip(seq, seq[1:] + [None]):
            key(s.helice, 'rotation_euler', f, a, 'LINEAR', idx=1)
            if suiv:
                a += (v + suiv[1]) / 2 * 2 * PI * (suiv[0] - f) / FPS

    def marche(s, f0, f1, dest, rz=None, pas=7):
        """Petits pas sautillés jusqu'à dest."""
        p0, r0 = Vector(eval_at(s.root, 'location', f0)), eval_at(s.root, 'rotation_euler', f0)
        d = Vector((dest[0], dest[1], 0)) - p0
        cap = math.atan2(d.x, -d.y) if d.length > .05 else r0[2]
        key(s.root, 'location', f0, p0, 'SINE', 'EASE_IN_OUT'); key(s.root, 'location', f1, (dest[0], dest[1], 0), 'SINE')
        key(s.root, 'rotation_euler', f0, r0, 'SINE'); key(s.root, 'rotation_euler', min(f0 + 6, f1), (0, 0, cap), 'SINE')
        if rz is not None:
            key(s.root, 'rotation_euler', f1 - 3, (0, 0, cap), 'SINE', 'EASE_IN_OUT'); key(s.root, 'rotation_euler', f1 + 6, (0, 0, rz), 'SINE')
        if d.length > .05:                      # il garde le visage tourné vers nous
            sg = -1 if d.x > 0 else 1
            for q in (f0 + 5, f1 - 5): s.pose_tete(q, 0, 0, .55 * sg)
        k = 0; f = f0
        z0 = .2
        while f < f1 - 1:
            g = min(f + pas, f1)
            p, q = s.pieds[k % 2], s.pieds[1 - k % 2]
            key(p, 'location', f, (p.location.x, 0, 0), 'SINE', 'EASE_OUT'); key(p, 'location', (f + g) / 2, (p.location.x, -.05, .085), 'SINE', 'EASE_IN'); key(p, 'location', g, (p.location.x, 0, 0), 'SINE')
            key(s.corps, 'location', f, (0, 0, z0), 'SINE', 'EASE_OUT'); key(s.corps, 'location', (f + g) / 2, (0, 0, z0 + .035), 'SINE', 'EASE_IN'); key(s.corps, 'location', g, (0, 0, z0), 'SINE')
            key(s.corps, 'rotation_euler', f, (.03, 0, 0), 'SINE', 'EASE_IN_OUT'); key(s.corps, 'rotation_euler', (f + g) / 2, (.05, .06 if k % 2 else -.06, 0), 'SINE', 'EASE_IN_OUT'); key(s.corps, 'rotation_euler', g, (0, 0, 0), 'SINE')
            k += 1; f = g
