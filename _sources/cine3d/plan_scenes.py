"""Le plan de l'inventeuse (15 min) : ses huit cinématiques en 3D. Même usage que atelier10_scenes.py.
Scènes : intro, traits, vues, echelle, cotes, erreurs, final, victoire"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_plan import Graphito, Petit
from decor_plan import *
from decor_tri import poussiere
from tri10_suite import pop, panneau, BLANC
from atelier10_scenes import rendre, question, confettis, etinc, vapeur

BL_, RO_, VE_, JA_ = '#1971c2', '#e03131', '#1f9d4d', '#ffcf1a'


def monde(fin, lampe=340, cle=600, froid=280, ciel=2.2, amb=.55, plans=True, table=True, xl=(-1.6, 1.8)):
    s = reset(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#4a7f90'), 1); b[1].default_value = amb
    studio(plans, table); kit._M['ciel_s'].node_tree.nodes['E'].inputs['Strength'].default_value = ciel
    L = [lampe_studio(x, -.4, power=lampe) for x in xl]
    k = area('cle', (-3.6, -6.2, 3.3), (0, -.6, .9), 2.6, cle, '#ffe9cb'); f = area('froid', (4.2, -5.6, 3.1), (0, -.6, 1), 2.6, froid, '#c4e4ff')
    poussiere(45, ((-4, 4), (-4, 1.2), (.3, 3)), fin); return s, L, k, f


def vie(G, fin, ph=0.):
    """Respiration et petits regards."""
    wiggle(G.corps, 'rotation_euler', 1, .03, 30, phase=4 + ph)
    for f in range(20, fin, 62): G.clin(f)


def titre_bulle(txt, w, h, loc, f, taille=.13, coul='#ffffff', enc=ENCRE, k=1.):
    e = empty('bulle', loc); shape('b0', rrect(w, h, h * .42), .05, mat('bul' + coul, coul, rough=.5), e, b=.014); text('b1', txt, taille, mat('enc_b' + enc, enc, rough=.6), (0, -.045, 0), e, depth=.003); pop(e, f, k); return e


def cam(f, lens, L, V, fstop=4.5, nom=None):
    c, v = camera(nom or 'p%d' % f, f, lens, fstop); keys(c, 'location', [(a, b, 'SINE', 'EASE_IN_OUT') for a, b in L]); keys(v, 'location', [(a, b, 'SINE', 'EASE_IN_OUT') for a, b in V]); return c, v


# ================================================================ 0. INTRODUCTION
def intro():
    fin = 300; s, L, k, fr = monde(fin)
    o, cv, RL, S = coffre((.95, -1.35, 0), 1.15); roule(RL, 214, 3, 6, 24)
    # la lettre de Mamie Ada entre par la fenêtre et se déplie devant nous
    P = empty('LETTRE', (0, 0, 0)); box('le0', (1.5, .012, 1.0), (0, 0, 0), mat('vieux', '#fff4d6', rough=.75, tint=.08, scale=3), P, r=.004); shape('le1', [rrect(1.42, .92, .03), rrect(1.4, .9, .03)], .002, mat('lisere', '#c9a227', rough=.5), P, (0, -.008, 0), b=0)
    HF = 'C:/Windows/Fonts/segoesc.ttf'; HB = 'C:/Windows/Fonts/segoescb.ttf'; IN = mat('enc_l', ENCRE, rough=.7); RG = mat('enc_r', '#d0312d', rough=.7)
    for t, z, sz, m, fo in (('Partie en voyage !', .3, .15, IN, HB), ('Mon invention est', .08, .12, IN, HB), ('dans le coffre…', -.09, .12, IN, HB), ('Mamie Ada', -.32, .14, RG, HB)): q = text('lt', t, sz, m, (-.64, -.009, z), P, font=fo, depth=.0008); q.data.align_x = 'LEFT'
    sc = empty('sceau', (.5, -.012, -.3), P); cyl('cire', .095, .025, (0, 0, 0), mat('cire', '#c9252b', rough=.35, coat=.6), sc, 'Y', b=.01); text('cA', 'A', .12, mat('cire2', '#8f1519', rough=.5), (0, -.016, 0), sc, depth=.004)
    keys(P, 'location', [(1, (3.0, 1.0, 2.35), 'SINE', 'EASE_IN'), (26, (1.6, -.8, 2.5), 'SINE'), (46, (.2, -1.6, 1.75), 'SINE', 'EASE_IN_OUT'), (66, (.35, -1.7, 1.62), 'SINE', 'EASE_IN_OUT'), (150, (.35, -1.7, 1.66), 'SINE', 'EASE_IN'), (186, (.35, -1.7, 1.64))])
    keys(P, 'rotation_euler', [(1, (1.0, .8, -1.5), 'SINE'), (14, (.3, -.7, -.6), 'SINE'), (28, (-.5, .7, .7), 'SINE'), (42, (.3, -.35, -.35), 'SINE'), (58, (0, .06, 0), 'SINE', 'EASE_IN_OUT'), (100, (-.03, -.03, 0), 'SINE', 'EASE_IN_OUT'), (150, (0, .03, 0))]); keys(P, 'scale', [(1, (.25,) * 3, 'SINE'), (50, (1,) * 3)]); show(P, 1, 187)
    for c in P.children_recursive: show(c, 1, 187)
    G = Graphito((-3.4, -1.7, 0), .3); vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(8, 44, (-1.25, -1.9, 0), .55, 3, .26)
    G.regard(1, .6, .2); G.regard(30, .8, .6); G.bras_pose(20, (1.0, .2, .5), (1.0, .2, .5)); G.bras_pose(44, (.3, .2, .6), (.3, .2, .6)); G.regard(62, .7, .35)
    for i, f in enumerate(range(108, 176, 11)): G.regard(f, .55 if i % 2 else .95, .4 - i * .11)
    G.bouche(60, 'plat'); G.bouche(104, 'oh'); G.sourcils(66, .02, 0); G.bouche(150, 'sourire'); G.sourcils(150, .03, 0); G.bras_pose(150, (.3, .2, .6), (.3, .2, .6)); G.bras_pose(160, (2.3, .2, .4), (2.3, .2, .4), 'BACK', 'EASE_OUT')
    # plan 3 : il essaie d'ouvrir le coffre
    cut(G.root, 'location', 187, (-1.6, -1.8, 0)); cut(G.root, 'rotation_euler', 187, (0, 0, .5)); G.bras_pose(186, (2.3, .2, .4), (2.3, .2, .4)); G.bras_pose(196, (.5, .2, .5), (.5, .2, .5)); G.saute(188, 210, (-.28, -1.72, 0), .95, 2, .24); G.regard(188, .8, 0); G.bouche(206, 'plat')
    G.bras_pose(212, (.2, 1.3, .3), (.2, 1.3, .3)); G.bras_pose(208, (.4, .3, .5), (.4, .3, .5))
    for i, f in enumerate((216, 224, 232, 240)): key(G.corps, 'rotation_euler', f, (.2 if i % 2 == 0 else -.16, 0, 0), 'SINE', 'EASE_IN_OUT'); key(cv, 'rotation_euler', f, (0, 0, 0) if i % 2 == 0 else (-.045, 0, 0), 'SINE')
    key(cv, 'rotation_euler', 246, (0, 0, 0)); key(G.corps, 'rotation_euler', 250, (0, 0, 0)); G.sourcils(214, 0, .3); G.bras_pose(242, (.2, 1.3, .3), (.2, 1.3, .3)); G.bras_pose(254, (.9, .4, 1.4), (.9, .4, 1.4), 'BACK', 'EASE_OUT')
    G.bouche(246, 'oh'); G.sourcils(248, .03, -.2); keys(G.root, 'rotation_euler', [(248, (0, 0, .95), 'SINE', 'EASE_IN_OUT'), (262, (0, 0, .12))]); G.regard(248, .8, 0); G.regard(262, .1, 0)
    for f in range(222, 246, 4): key(S, 'rotation_euler', f, (0, .05 if f % 8 else -.05, 0), 'SINE')
    key(S, 'rotation_euler', 250, (0, 0, 0))
    cam(1, 31, [(1, (-.6, -6.6, 1.75)), (104, (-.35, -5.6, 1.5))], [(1, (-.2, -.8, 1.35)), (104, (-.2, -1.4, 1.22))])
    cam(105, 36, [(105, (-.25, -5.6, 1.4)), (186, (-.3, -5.2, 1.38))], [(105, (-.3, -1.7, 1.2)), (186, (-.32, -1.7, 1.2))])
    cam(187, 35, [(187, (-.1, -5.4, 1.35)), (fin, (.35, -4.7, 1.15))], [(187, (.15, -1.5, .85)), (fin, (.35, -1.5, .8))]); return s


# ================================================================ 1. CHAQUE TRAIT A UN SENS
def traits():
    fin = 228; s, L, k, fr = monde(fin, plans=False); T = chevalet(.1, -.35, 1.55, 2.5, 1.6); M = {n: mat('tr_' + n, c, rough=.6) for n, c in (('v', ENCRE), ('c', BL_), ('a', RO_), ('t', VE_))}
    R = [(-.75, .38), (.75, .38), (.75, -.34), (-.75, -.34), (-.75, .38)]; G = Graphito((-3.3, -1.7, 0), .3); vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(1, 26, (-1.75, -1.6, 0), .7, 2, .24); G.regard(1, .7, .2)
    # il s'envole et dessine le contour avec sa mine
    yy = -.375; p0 = Vector((-1.75, -1.6, 0)); p1 = Vector((T.location.x + R[0][0], yy, T.location.z + R[0][1]))
    for f in range(32, 47): u = (f - 32) / 14; w = u * u * (3 - 2 * u); q = p0.lerp(p1, w); q.z += .35 * math.sin(PI * w); key(G.root, 'location', f, q, 'LINEAR')
    key(G.root, 'rotation_euler', 32, (0, 0, .7), 'SINE'); key(G.root, 'rotation_euler', 46, (0, 0, 0)); key(G.corps, 'scale', 31, (1.1, 1.1, .82), 'SINE'); key(G.corps, 'scale', 36, (.94, .94, 1.1), 'SINE'); key(G.corps, 'scale', 46, (1, 1, 1)); key(G.corps, 'rotation_euler', 33, (0, 0, 0), 'SINE')
    F = G.dessine(R, 47, 92, T, yy); [ligne(T, a, b, .03, M['v'], round(F[i]), max(1, round(F[i + 1]) - round(F[i]))) for i, (a, b) in enumerate(zip(R, R[1:]))]
    G.bras_pose(46, (1.5, .1, .4), (1.5, .1, .4)); G.bras_pose(92, (1.5, .1, .4), (1.5, .1, .4)); G.regard(50, -.2, -.8); G.regard(92, -.2, -.8); G.sourcils(48, 0, .2)
    p2 = Vector((-1.72, -1.7, 0)); a0 = Vector(eval_at(G.root, 'location', 92))
    for f in range(93, 109): u = (f - 92) / 16; q = a0.lerp(p2, u); q.z += .5 * math.sin(PI * u); key(G.root, 'location', f, q, 'LINEAR')
    key(G.corps, 'rotation_euler', 106, (0, 0, 0)); keys(G.corps, 'scale', [(106, (.96, .96, 1.05), 'SINE'), (109, (1.12, 1.12, .82), 'SINE'), (114, (1, 1, 1))]); keys(G.root, 'rotation_euler', [(94, (0, 0, 0), 'SINE'), (108, (0, 0, .55))]); G.regard(108, .7, .3); G.sourcils(108, .02, 0); G.bras_pose(110, (.4, .2, .6), (.6, .9, 1.2))
    # les autres traits, avec leur légende
    for i, x in enumerate((-.17, .17)): ligne(T, (x, .38), (x, -.34), .022, M['c'], 114 + i * 5, 8, (.07, .045))
    ligne(T, (0, .52), (0, -.43), .018, M['a'], 138, 12, (.16, .035, .025, .035)); cote(T, (-.75, -.34), (.75, -.34), -.24, M['t'], 162, '120', .19, .014)
    P = empty('LEGENDE', (2.13, -.55, 1.55)); box('lg0', (1.12, .05, 1.42), (0, 0, 0), mat('blanc', '#f4fbf8', rough=.5), P, r=.05); shape('lg1', [rrect(1.12, 1.42, .06), rrect(1.07, 1.37, .05)], .008, mat('enc_l', ENCRE), P, (0, -.03, 0), b=.003); text('lgt', 'LÉGENDE', .12, mat('bleu_l', '#0b6e99', rough=.6), (0, -.03, .55), P, depth=.002)
    for i, (n, mot, ep, mo, f) in enumerate((('v', 'visible', .03, None, 92), ('c', 'caché', .022, (.07, .045), 122), ('a', 'axe', .018, (.16, .035, .025, .035), 146), ('t', 'cote', .014, None, 174))):
        e = empty('rang', (0, -.03, .29 - i * .27), P); ligne(e, (-.45, 0), (-.05, 0), ep, M[n], motif=mo); q = text('lgm', mot, .15, mat('enc_l', ENCRE, rough=.6), (.03, -.004, 0), e, depth=.002); q.data.align_x = 'LEFT'; pop(e, f)
    G.bouche(172, 'sourire'); G.bras_pose(176, (.4, .2, .6), (.6, .9, 1.2)); G.bras_pose(188, (2.2, .2, .4), (1.3, .5, .6), 'BACK', 'EASE_OUT'); keys(G.root, 'rotation_euler', [(178, (0, 0, .55), 'SINE', 'EASE_IN_OUT'), (190, (0, 0, .15))]); G.regard(178, .7, .3); G.regard(190, 0, 0)
    cam(1, 29, [(1, (-.3, -6.1, 1.55)), (100, (.05, -5.6, 1.5)), (fin, (.08, -5.7, 1.5))], [(1, (-.1, -.8, 1.35)), (100, (.1, -.8, 1.36)), (fin, (.12, -.8, 1.32))]); return s


# ================================================================ 2. FACE, DESSUS, GAUCHE
HH = [[1, 1, 2], [2, 2, 2], [3, 3, 3]]          # hauteurs, première ligne = devant


def vue_face():
    g = []
    for r in range(3):
        z = 2 - r; g.append([next((y for y in range(3) if z < HH[y][x]), None) for x in range(3)])
    return g


def dessin_vue(P, g, c, m, fond, f=None):
    """Dessine une vue (grille de profondeurs) sur la feuille P."""
    at = lambda r, k: g[r][k] if 0 <= r < 3 and 0 <= k < 3 else None; X = lambda k: (k - 1.5) * c; Z = lambda r: (1.5 - r) * c
    for r in range(3):
        for k in range(3):
            if g[r][k] is not None: box('case', (c, .004, c), (X(k) + c / 2, -.004, Z(r) - c / 2), fond, P, r=0)
    for r in range(3):
        for k in range(4):
            if at(r, k - 1) != at(r, k): ligne(P, (X(k), Z(r)), (X(k), Z(r + 1)), .018, m, y=-.01)
    for r in range(4):
        for k in range(3):
            if at(r - 1, k) != at(r, k): ligne(P, (X(k), Z(r)), (X(k + 1), Z(r)), .018, m, y=-.01)


def vues():
    fin = 228; s, L, k, fr = monde(fin, plans=False, table=False); C = .3; O = empty('OBJET', (-1.45, -1.35, .62), None, (0, 0, .62)); BC = [mat('cube%d' % i, c, rough=.35, coat=.6, tint=.05) for i, c in enumerate(('#8fd0ff', '#7cc3f7'))]
    lathe('socle', [(0, -.62), (.62, -.62), (.62, -.56), (.5, -.52), (.5, -.06), (.72, -.05), (.72, 0), (0, 0)], mat('chene', '#c98f55', **BOIS), (0, 0, 0), O)
    n = 0
    for y in range(3):
        for x in range(3):
            for z in range(HH[y][x]):
                e = empty('cb', ((x - 1) * C, (y - 1) * C, z * C + C / 2), O); box('cube', (C * .985,) * 3, (0, 0, 0), BC[(x + y + z) % 2], e, r=.014); f = 4 + n; p = Vector(e.location); keys(e, 'location', [(f, p + Vector((0, 0, 1.6)), 'SINE', 'EASE_IN'), (f + 12, p, 'SINE', 'EASE_OUT'), (f + 15, p + Vector((0, 0, .03)), 'SINE', 'EASE_IN'), (f + 18, p)]); show(e.children[0], f, None); n += 1
    keys(O, 'rotation_euler', [(1, (0, 0, .86 - 2.6), 'SINE', 'EASE_OUT'), (44, (0, 0, .86), 'SINE', 'EASE_IN_OUT'), (fin, (0, 0, .92))])
    # flèches : de face, de dessus, de gauche
    def fl(c, d, loc, f):
        e = empty('FL', loc, O); e.rotation_euler = d; m = mat('fl' + c, c, rough=.35, coat=.7, emit=c, power=.35); g = empty('fg', (0, 0, 0), e); cyl('fc', .04, .42, (0, 0, .38), m, g, b=.006); cyl('ft', .1, .18, (0, 0, .09), m, g, r2=.0, b=0).rotation_euler = (PI, 0, 0); pop(g, f)
        for i, q in enumerate(range(f + 10, fin + 24, 12)): key(g, 'location', q, (0, 0, .07 if i % 2 else 0), 'SINE', 'EASE_IN_OUT')
    fl(RO_, (PI / 2, 0, 0), (0, -.55, .42), 48); fl(VE_, (0, 0, 0), (0, 0, 1.0), 92); fl(BL_, (0, -PI / 2, 0), (-.55, 0, .42), 122)
    # les trois feuilles
    def feuille(x, z, c, lab, f, lx, lz):
        e = empty('FEUILLE', (x, -.6, z)); g = empty('fu', (0, 0, 0), e); box('f0', (1.0, .03, 1.0), (0, .02, 0), mat('feuille', '#fdfefe', rough=.75), g, r=.02); shape('f1', [rrect(1.04, 1.04, .05), rrect(.97, .97, .03)], .03, mat('cad' + c, c, rough=.4, coat=.6), g, (0, .015, 0), b=.004); pop(g, f)
        if lab: titre_bulle(lab, .2 + .115 * len(lab), .23, (x + lx, -.86, z + lz), f + 4, .15, '#ffffff', c)
        return e, g
    e, g = feuille(.7, 1.98, RO_, 'FACE', 56, 0, .66); dessin_vue(g, vue_face(), .28, mat('enc_l', ENCRE, rough=.6), mat('fond_v', '#d8efff', rough=.7))
    p = Vector(e.location); keys(g, 'location', [(56, Vector((-1.2, -1.6, 1.1)) - p, 'SINE', 'EASE_OUT'), (76, (0, 0, 0))])
    for x, z, c, lab, f, lx, lz in ((.7, .82, VE_, 'DESSUS', 100, 0, -.66), (1.9, 1.98, BL_, 'GAUCHE', 130, 0, .66)): e, g = feuille(x, z, c, lab, f, lx, lz); text('fq', '?', .62, mat('q' + c, c, rough=.5, emit=c, power=.3), (0, -.02, 0), g, depth=.012)
    G = Graphito((3.4, -1.9, 0), -.3); G.root.scale = (.86,) * 3; vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(140, 168, (1.75, -1.75, 0), -.45, 2, .22); G.regard(140, -.7, .3); G.bouche(164, 'oh'); G.sourcils(166, .03, -.1); G.bras_pose(166, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(178, (.9, .5, 1.5), (.4, .3, .7), 'BACK', 'EASE_OUT'); G.regard(176, -.7, .5); keys(G.root, 'rotation_euler', [(188, (0, 0, -.45), 'SINE', 'EASE_IN_OUT'), (200, (0, 0, -.08))]); G.regard(200, 0, 0)
    cam(1, 31, [(1, (-1.2, -5.2, 1.7)), (48, (-1.0, -5.2, 1.7)), (100, (.05, -6.3, 1.7)), (fin, (.05, -6.4, 1.65))], [(1, (-1.2, -1.3, 1.0)), (48, (-1.0, -1.3, 1.05)), (100, (.05, -1, 1.4)), (fin, (.06, -1, 1.38))]); return s


# ================================================================ 3. LE PLAN À L'ÉCHELLE
def echelle():
    fin = 228; s, L, k, fr = monde(fin, plans=False, table=False); T = chevalet(-.95, -.5, 1.62, 2.35, 1.55); IN = mat('enc_l', ENCRE, rough=.6); w, h = .98, .55
    for a, b in (((-w, h), (w, h)), ((-w, h), (-w, -h)), ((-w, -h), (.45, -h)), ((.8, -h), (w, -h)), ((w, h), (w, -h))): ligne(T, a, b, .045, IN)
    ligne(T, (.45, -h), (.45, -h + .33), .012, IN); arc = [(.45 + .34 * math.sin(math.radians(t)), -.02, -h + .34 * math.cos(math.radians(t))) for t in range(0, 91, 6)]; tube('porte', arc, .006, IN, T, smooth=False)
    BC = mat('etab_p', '#ffd9a8', rough=.7); pl = empty('ep', (-.42, 0, .37), T); box('eb', (.92, .006, .26), (0, -.006, 0), BC, pl, r=0); [ligne(pl, a, b, .018, IN, y=-.012) for a, b in (((-.46, .13), (.46, .13)), ((-.46, -.13), (.46, -.13)), ((-.46, .13), (-.46, -.13)), ((.46, .13), (.46, -.13)))]; text('et', 'Établi', .12, IN, (0, -.012, 0), pl, depth=.001)
    shape('perc', [oval(.13, .13, 32), oval(.118, .118, 32)], .003, IN, T, (.45, -.008, .14), b=0); shape('perc2', [(0, .08), (.045, -.05), (0, -.02), (-.045, -.05)], .003, mat('rouge_p', RO_, rough=.6), T, (.45, -.008, .14), b=0)
    ca = empty('cart', (.55, -.012, -.69), T); box('c0', (1.02, .012, .17), (0, 0, 0), mat('blanc', '#f4fbf8', rough=.5), ca, r=.004); shape('c1', [rrect(1.02, .17, .01), rrect(.995, .145, .008)], .004, IN, ca, (0, -.007, 0), b=0); text('c2', 'ÉCHELLE 1:50', .115, mat('rouge_p', RO_, rough=.6), (0, -.009, 0), ca, depth=.001)
    # la règle vient mesurer l'établi du plan
    R = empty('REGLE', (0, 0, 0)); box('r0', (1.15, .025, .15), (.5, 0, 0), mat('regle_j', '#ffd84a', rough=.35, coat=.5), R, r=.006)
    for i in range(46): l = .07 if i % 10 == 0 else .05 if i % 5 == 0 else .03; box('rg', (.004, .002, l), (i * .023, -.014, .073 - l / 2), mat('brun_r', '#6b4300', rough=.6), R, r=0)
    e0 = Vector((T.location.x - .88, -.56, T.location.z + .37 - .22)); keys(R, 'location', [(1, (2.6, -1.6, .5), 'CONSTANT'), (32, (2.6, -1.6, .5), 'SINE', 'EASE_IN_OUT'), (58, e0 + Vector((.1, -.15, -.03)), 'SINE', 'EASE_IN_OUT'), (66, e0)]); keys(R, 'rotation_euler', [(32, (0, -1.2, .6), 'SINE', 'EASE_IN_OUT'), (58, (0, .08, 0), 'SINE', 'EASE_IN_OUT'), (66, (0, 0, 0))])
    titre_bulle('? cm', .52, .2, (T.location.x - .42, -.62, T.location.z - .02), 74, .14, ENCRE, '#ffe066')
    # l'établi sort du plan et grandit
    q0 = Vector((T.location.x - .42, -.62, T.location.z + .3)); E = etabli(0, 0, 1.9, .75, .82, 'ETABLI', False); key(E, 'location', 0, q0, 'CONSTANT'); f0, f1 = 104, 142; dest = Vector((1.72, -1.05, 0))
    for f in range(f0, f1 + 1): u = (f - f0) / (f1 - f0); w_ = u * u * (3 - 2 * u); q = q0.lerp(dest, w_); q.z += .55 * math.sin(PI * w_) * (1 - .3 * w_); key(E, 'location', f, q, 'LINEAR'); sc = .12 + .88 * w_ ** 1.5; key(E, 'scale', f, (sc,) * 3, 'LINEAR'); key(E, 'rotation_euler', f, (0, 0, (1 - w_) * 6.28), 'LINEAR')
    keys(E, 'scale', [(f1, (1,) * 3, 'SINE'), (f1 + 3, (1.05, 1.05, .9), 'SINE'), (f1 + 7, (1,) * 3)])
    for c in E.children_recursive: show(c, f0, None)
    from decor_atelier import marteau, tournevis
    for fb, x, f in ((lambda: marteau(k=1.1), 1.35, 150), (lambda: tournevis(k=1.1), 2.05, 156)): t = fb(); t.rotation_euler = (PI / 2 - .1, 0, .7); pop(t, f, 1.1); key(t, 'location', f, (x, -1.0, 1.6), 'BOUNCE', 'EASE_OUT'); key(t, 'location', f + 14, (x, -1.0, .875))
    ar = empty('FLECHE', (.6, -1.0, 2.2)); m = mat('fl_j', JA_, rough=.35, coat=.7, emit='#ffb000', power=.35); shape('fa', [(-.3, .05), (.08, .05), (.08, .14), (.32, 0), (.08, -.14), (.08, -.05), (-.3, -.05)], .06, m, ar, b=.012); pop(ar, 112); titre_bulle('× 50', .62, .26, (.6, -1.05, 2.5), 118, .2, JA_, '#141a33'); titre_bulle('en vrai', .72, .24, (1.75, -1.35, 1.52), 162, .16)
    G = Graphito((-3.6, -1.8, 0), .3); G.root.scale = (.88,) * 3; vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(1, 30, (.55, -2.0, 0), .1, 5, .2, .75); G.regard(1, .5, .2); G.regard(36, -.7, .5); keys(G.root, 'rotation_euler', [(34, (0, 0, .1), 'SINE'), (42, (0, 0, -.4))]); G.bras_pose(70, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(80, (.6, .8, 1.6), (.4, .2, .5)); G.bouche(72, 'plat')
    G.bouche(108, 'oh'); G.regard(104, -.7, .5); G.regard(124, .2, 1); G.regard(144, .9, 0); keys(G.root, 'rotation_euler', [(108, (0, 0, -.4), 'SINE', 'EASE_IN_OUT'), (136, (0, 0, .55))]); G.sourcils(110, .03, 0); G.bouche(150, 'sourire'); G.bras_pose(140, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(150, (2.4, .2, .4), (2.4, .2, .4), 'BACK', 'EASE_OUT'); G.saute(166, 178, (.55, -2.0, 0), .12, 1, .3, .3); G.saute(182, 194, (.55, -2.0, 0), .12, 1, .24, .12); G.regard(180, 0, 0)
    cam(1, 31, [(1, (-.6, -5.6, 1.6)), (90, (-.3, -5.3, 1.55)), (140, (.3, -6.2, 1.6)), (fin, (.32, -6.3, 1.55))], [(1, (-.5, -.8, 1.4)), (90, (-.35, -.8, 1.4)), (140, (.32, -.9, 1.3)), (fin, (.33, -.9, 1.28))]); return s


# ================================================================ 4. LES COTES EFFACÉES
def cotes():
    fin = 216; s, L, k, fr = monde(fin, plans=False, table=False); T = chevalet(-.45, -.45, 1.58, 2.7, 1.65); IN = mat('enc_l', ENCRE, rough=.6); PF = mat('fond_v', '#cfeaff', rough=.7)
    u = .0095; X = lambda v: -.42 + v * u * 1.0 - .0; Zz = lambda v: -.3 + v * u      # pièce en L aux vraies proportions (1 mm = 1,6) : 80 × 40, partie gauche 30, partie basse 15
    A = [(X(0), Zz(0)), (X(0), Zz(64)), (X(48), Zz(64)), (X(48), Zz(24)), (X(128), Zz(24)), (X(128), Zz(0))]
    shape('piece', A, .05, PF, T, (0, -.03, 0), b=.006); [ligne(T, a, b, .028, IN, y=-.062) for a, b in zip(A, A[1:] + A[:1])]
    cs = ((A[0], A[5], -.26, 'b'), (A[0], A[1], .3, 'g'), (A[1], A[2], .2, 'h'), (A[5], A[4], -.26, 'd'))
    for a, b, d, n in cs: cote(T, a, b, d, IN)
    Q = {'b': ((X(64)), Zz(0) - .26), 'g': (X(0) - .3, Zz(32)), 'h': (X(24), Zz(64) + .2), 'd': (X(128) + .26, Zz(12))}
    for i, (n, (x, z)) in enumerate(Q.items()): e = empty('case_q', (x, -.03, z), T); shape('cq0', rrect(.28, .2, .04), .03, mat('case_j', '#ffe98a', rough=.6, emit='#ffd84a', power=.15), e, b=.004); shape('cq1', [rrect(.29, .21, .045), rrect(.26, .18, .035)], .034, mat('case_o', '#e67700', rough=.5), e, b=.003); text('cq2', '?', .17, mat('case_o', '#e67700'), (0, -.024, 0), e, depth=.003); pop(e, 74 + i * 5, .8 if n == 'h' else 1)
    # l'encrier tombe : une grosse tache
    V = empty('ENCRIER', (0, 0, 0)); EN = mat('encre_t', '#16224a', rough=.08, coat=1); VE = mat('verre_l', '#dff6ff', rough=.03, trans=.95, ior=1.2)
    lathe('v0', [(0, 0), (.15, 0), (.17, .04), (.17, .2), (.09, .26), (.09, .31), (.075, .31)], VE, (0, 0, 0), V); lathe('v1', [(0, .015), (.15, .02), (.155, .17), (0, .17)], EN, (0, 0, 0), V); tx, tz = T.location.x + X(100), T.location.z + Zz(46)
    keys(V, 'location', [(1, (tx + .5, -.9, 3.4), 'SINE', 'EASE_IN'), (44, (tx + .5, -.9, 3.4), 'SINE', 'EASE_IN'), (58, (tx + .12, -.75, tz + .1), 'SINE', 'EASE_OUT'), (66, (tx + .35, -1.2, tz + .25), 'SINE', 'EASE_IN'), (84, (tx + .1, -1.5, .17), 'SINE', 'EASE_OUT'), (90, (tx + .16, -1.55, .26), 'SINE', 'EASE_IN'), (96, (tx + .22, -1.6, .17))]); keys(V, 'rotation_euler', [(44, (.2, 0, 0), 'LINEAR'), (58, (1.9, .6, 0), 'LINEAR'), (84, (PI / 2, 5.6, .5), 'SINE'), (100, (PI / 2, 6.6, .5))])
    rd = random.Random(9); tache = [(.24 * r * math.cos(a), .21 * r * math.sin(a)) for a, r in [(2 * PI * i / 72, 1 + .2 * math.sin(5 * 2 * PI * i / 72 + .6) + .13 * math.sin(9 * 2 * PI * i / 72)) for i in range(72)]]
    q = empty('TACHE', (X(100), -.07, Zz(46)), T); shape('ta', tache, .012, EN, q, b=.01); keys(q, 'scale', [(57, (.01, 1, .01), 'BACK', 'EASE_OUT'), (66, (1, 1, 1))]); show(q.children[0], 57, None)
    for i in range(5): x = -.14 + i * .07; l = rd.uniform(.12, .4); g = empty('coul', (x, 0, -.12), q); box('co', (.028, .014, 1), (0, 0, -.5), EN, g, r=.007); ball('cg', .02, (0, 0, -1), EN, g, (1, .5, .06)); keys(g, 'scale', [(62, (1, 1, .01), 'SINE', 'EASE_OUT'), (110 + i * 9, (1, 1, l))]); [show(c, 62, None) for c in g.children]
    for i in range(16):
        a, v = rd.uniform(0, 2 * PI), rd.uniform(.35, .85); r = rd.uniform(.012, .03); o = ball('gou', r, (0, 0, 0), EN); p = Vector((tx, -.56, tz)); e = p + Vector((v * math.cos(a), 0, v * math.sin(a) * .8))
        if any(abs(e.x - T.location.x - qx) < .24 and abs(e.z - T.location.z - qz) < .18 for qx, qz in Q.values()): show(o, 9999, None); continue      # pas de goutte sur les « ? »
        if abs(e.x - T.location.x) < 1.3 and abs(e.z - T.location.z) < .78: keys(o, 'location', [(57, p, 'SINE', 'EASE_OUT'), (64, e + Vector((0, .06, 0)))]); keys(o, 'scale', [(57, (1, 1, 1)), (63, (1, 1, 1), 'LINEAR'), (65, (1.6, .25, 1.6))]); show(o, 57, None)
        else: keys(o, 'location', [(57, p, 'SINE', 'EASE_OUT'), (66, e + Vector((0, -.4, .1)), 'SINE', 'EASE_IN'), (82, e + Vector((0, -.7, -e.z + .01)))]); keys(o, 'scale', [(80, (1, 1, 1), 'LINEAR'), (83, (1.8, 1.8, .15))]); show(o, 57, None)
    # les nombres se promènent
    for i, (c, x, z) in enumerate((('80', 1.45, 2.3), ('40', 2.15, 2.0), ('30', 1.4, 1.62), ('15', 2.1, 1.32))):
        e = empty('nb%d' % i, (x, -1.0, z)); g = empty('ng', (0, 0, 0), e); shape('n0', rrect(.52, .36, .09), .09, mat('jeton', '#e3f3ff', rough=.4, coat=.5), g, b=.016); shape('n1', [rrect(.52, .36, .09), rrect(.47, .31, .07)], .1, mat('jeton_b', '#1c6ea4', rough=.4, coat=.5), g, b=.006); text('n2', c, .24, IN, (0, -.062, 0), g, depth=.004); pop(e, 98 + i * 7)
        for j, f in enumerate(range(104 + i * 7, fin + 24, 20)): key(g, 'location', f, (0, 0, .05 if (i + j) % 2 else -.04), 'SINE', 'EASE_IN_OUT'); key(g, 'rotation_euler', f, (0, .07 if (i + j) % 2 else -.07, 0), 'SINE', 'EASE_IN_OUT')
    G = Graphito((3.6, -1.7, 0), -.3); G.root.scale = (.86,) * 3; vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(1, 30, (1.35, -2.0, 0), -.45, 3, .22); G.regard(1, -.6, .3); G.regard(46, -.2, 1); G.regard(58, -.8, .4); G.bouche(48, 'oh'); G.sourcils(50, .035, -.25); G.yeux_(56); G.yeux_(60, (1.15, 1.15)); G.bras_pose(56, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(62, (2.3, .1, 1.0), (2.3, .1, 1.0), 'BACK', 'EASE_OUT'); key(G.corps, 'rotation_euler', 57, (0, 0, 0)); key(G.corps, 'rotation_euler', 63, (-.2, 0, 0), 'BACK', 'EASE_OUT'); key(G.corps, 'rotation_euler', 84, (0, 0, 0))
    G.bouche(84, 'triste'); G.bras_pose(84, (2.0, .1, 1.0), (2.0, .1, 1.0)); G.bras_pose(100, (.5, .3, .9), (.5, .3, .9)); G.regard(100, -.8, .4); G.regard(116, .3, .8); keys(G.root, 'rotation_euler', [(100, (0, 0, -.45), 'SINE', 'EASE_IN_OUT'), (118, (0, 0, .1))]); G.yeux_(118); G.bouche(150, 'plat'); G.regard(150, .3, .8); G.regard(166, 0, 0); G.sourcils(150, .01, .15); G.bras_pose(150, (.5, .3, .9), (.5, .3, .9)); G.bras_pose(166, (1.4, .4, .5), (.5, .3, .9), 'BACK', 'EASE_OUT')
    cam(1, 31, [(1, (.3, -5.9, 1.6)), (90, (.15, -5.5, 1.55)), (fin, (.25, -5.9, 1.55))], [(1, (.3, -.8, 1.4)), (90, (.2, -.8, 1.4)), (fin, (.3, -.8, 1.35))]); return s


# ================================================================ 5. LE PLAN DE LÉO
def erreurs():
    fin = 228; s, L, k, fr = monde(fin, plans=False, table=False); T = chevalet(.1, -.45, 1.6, 2.6, 1.7, grille=9); IN = mat('enc_l', ENCRE, rough=.6); u = 2.5 / 640
    P = lambda x, y: ((x - 320) * u, (210 - y) * u); lg = lambda a, b, ep, mo=None: ligne(T, P(*a), P(*b), ep, IN, motif=mo); F, f_, MX, IT = .016, .006, (.09, .02, .014, .02), (.045, .028)
    def rect(x, y, w, h, ep):
        for a, b in (((x, y), (x + w, y)), ((x + w, y), (x + w, y + h)), ((x + w, y + h), (x, y + h)), ((x, y + h), (x, y))): lg(a, b, ep)
    rect(18, 18, 604, 384, .01); rect(80, 54, 200, 100, F); lg((152, 104), (208, 104), f_, MX); lg((180, 76), (180, 132), f_, MX); c = P(180, 104); tube('trou', [(c[0] + 20 * u * math.cos(2 * PI * i / 36), -.006, c[1] + 20 * u * math.sin(2 * PI * i / 36)) for i in range(36)], .007, IN, T, closed=True, smooth=False)
    rect(80, 190, 200, 50, F); lg((160, 190), (160, 220), F); lg((160, 220), (200, 220), F); lg((200, 220), (200, 190), F); lg((180, 180), (180, 230), f_, MX); rect(320, 190, 100, 50, F); lg((350, 190), (350, 220), .009, IT); lg((350, 220), (390, 220), .009, IT); lg((390, 220), (390, 190), .009, IT); lg((370, 180), (370, 230), F)
    for x0, x1, v in ((80, 280, '80'), (320, 420, '40')):
        lg((x0, 246), (x0, 282), f_); lg((x1, 246), (x1, 282), f_); lg((x0, 275), (x1, 275), f_); fleche(T, P(x0, 275), PI, IN, k=.7); fleche(T, P(x1, 275), 0, IN, k=.7); q = P((x0 + x1) / 2, 262); text('vl', v, .085, IN, (q[0], -.008, q[1]), T, depth=.001)
    rect(420, 300, 190, 92, .01); [lg((420, y), (610, y), f_) for y in (323, 346, 369)]
    for t, y in (('Titre : Support percé', 312), ('Échelle :', 335), ('Dessiné par : Léo', 358), ('Date : 15/09', 381)): q = P(427, y); o = text('ct', t, .062, IN, (q[0], -.008, q[1]), T, depth=.0008); o.data.align_x = 'LEFT'
    q = P(40, 36); o = text('ct', "Plan de Léo, l'apprenti", .062, mat('gris_t', '#495057', rough=.7), (q[0], -.008, q[1]), T, depth=.0008); o.data.align_x = 'LEFT'
    q = P(510, 110); pc = empty('pc', (q[0], -.09, q[1]), T, (.55, 0, .5)); box('pc0', (.34, .19, .09), (0, 0, 0), mat('fond_p', '#8fd0ff', rough=.4, coat=.5), pc, r=.006); cyl('pc1', .038, .02, (0, 0, .04), mat('b_nuit', '#141a33'), pc, b=0)
    B = Petit((-3.7, -1.1, 0)); B.bouche(1, 'sourire'); B.yeux_(1); B.sourcils(1, .0, 0); B.regard(1, .4, 0); B.marche(1, 42, (-1.72, -1.55), .35); vie(B, fin, 2); B.bras_pose(44, (.2, .1, .3), (.2, .1, .3)); B.bras_pose(56, (.5, .2, 1.2), (1.35, .5, .3), 'BACK', 'EASE_OUT'); B.pose_tete(54, -.08, 0, .1); titre_bulle('Mon plan !', .92, .3, (-1.85, -1.6, 1.62), 54, .16)
    # Graphito arrive avec une loupe et passe tout le plan en revue
    G = Graphito((3.8, -1.7, 0), -.3); G.root.scale = (.92,) * 3; vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(42, 72, (1.78, -1.75, 0), -.5, 3, .22); G.regard(42, -.7, .3)
    LO = empty('LOUPE', (0, 0, 0)); J = mat('laiton', '#d9a53a'); tube('l0', [(.27 * math.cos(2 * PI * i / 36), 0, .27 * math.sin(2 * PI * i / 36)) for i in range(36)], .028, J, LO, closed=True); cyl('l1', .26, .015, (0, 0, 0), mat('verre_lp', '#e4f7ff', rough=.15, coat=.6, alpha=.1), LO, 'Y', b=0); mm = empty('lm', (0, 0, 0), LO, (0, 2.35, 0)); cyl('l2', .04, .34, (0, 0, .47), mat('chene2', '#9a6636'), mm, b=.012); cyl('l3', .034, .06, (0, 0, .3), J, mm, b=.006)
    tx, tz = T.location.x, T.location.z; keys(LO, 'location', [(72, (2.4, -1.2, .8), 'SINE', 'EASE_IN_OUT'), (92, (tx - .75, -.75, tz + .42), 'SINE', 'EASE_IN_OUT'), (112, (tx + .1, -.75, tz + .4), 'SINE', 'EASE_IN_OUT'), (130, (tx - .6, -.75, tz - .1), 'SINE', 'EASE_IN_OUT'), (150, (tx + .35, -.75, tz - .12), 'SINE', 'EASE_IN_OUT'), (168, (tx + .8, -.75, tz - .5), 'SINE', 'EASE_IN_OUT'), (190, (tx + .95, -.8, tz - .1), 'SINE', 'EASE_IN_OUT'), (fin, (tx + .97, -.8, tz - .14))]); pop(LO, 74)
    for f, x, z in ((92, -1, .4), (112, -.8, .4), (130, -1, 0), (150, -.8, 0), (168, -.6, -.3)): G.regard(f, x, z)
    G.bras_pose(74, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(88, (1.0, .7, .6), (.4, .2, .5)); G.bras_pose(166, (1.0, .7, .6), (.4, .2, .5)); G.bouche(90, 'plat'); G.sourcils(90, 0, .2); G.bouche(168, 'oh'); G.sourcils(170, .035, -.1); G.yeux_(168); G.yeux_(173, (1.12, 1.12)); G.bras_pose(178, (2.2, .1, .8), (2.2, .1, .8), 'BACK', 'EASE_OUT'); keys(G.root, 'rotation_euler', [(170, (0, 0, -.5), 'SINE', 'EASE_IN_OUT'), (184, (0, 0, -.1))]); G.regard(184, 0, 0)
    titre_bulle('4 erreurs', .98, .34, (1.75, -1.55, 1.88), 172, .19, '#e3262b', '#ffffff')
    B.bouche(174, 'oh'); B.sourcils(174, .018, -.3); B.pose_tete(120, -.05, 0, .55); B.pose_tete(170, -.05, 0, .55); B.pose_tete(184, .1, .1, .1); B.bouche(192, 'triste'); B.bras_pose(168, (.5, .2, 1.2), (1.35, .5, .3)); B.bras_pose(186, (.3, .2, .5), (1.5, .9, 2.1), 'SINE', 'EASE_OUT'); g = empty('goutte', (.2, -.12, .42), B.tete); lathe('go', [(0, -.035), (.022, -.028), (.028, -.008), (.018, .015), (0, .045)], mat('eau_g', '#6fd0ff', rough=.05, coat=1, emit='#6fd0ff', power=.4), (0, 0, 0), g); pop(g, 186); keys(g, 'location', [(190, (.2, -.12, .42), 'SINE', 'EASE_IN'), (214, (.21, -.13, .3))])
    cam(1, 31, [(1, (-.3, -6.2, 1.55)), (100, (.05, -5.7, 1.52)), (fin, (.05, -5.8, 1.5))], [(1, (-.2, -.9, 1.35)), (100, (.05, -.9, 1.36)), (fin, (.05, -.9, 1.33))]); return s


# ================================================================ 6. LES LETTRES DU COFFRE
def lettre(c, k=1.):
    e = empty('LETTRE_' + c); shape('l0', rrect(.42, .5, .08), .1, mat('ivoire_l', '#fff1c4', rough=.45, coat=.3), e, b=.02); shape('l1', [rrect(.44, .52, .09), rrect(.37, .45, .06)], .112, mat('or_l', '#e8890c', rough=.35, coat=.7), e, b=.006); text('l2', c, .36, mat('brun_l', '#7a4300', rough=.6), (0, -.074, -.005), e, depth=.006); e.scale = (k,) * 3; return e


def final():
    fin = 204; s, L, k, fr = monde(fin); o, cv, RL, S = coffre((.45, -1.3, 0), 1.2); roule(RL, 128, 2, 5, 24)
    lu = point('hal', (.45, -2.0, 1.0), 0, '#ffd77a', .4); key_light(lu, [(1, 8), (40, 14), (80, 8), (120, 18), (160, 9), (fin, 16)])
    for i, c in enumerate('NSLAP'):
        e = lettre(c, .95); d = Vector((-.75 + i * .6, -1.7, 1.62 + (.08 if i % 2 else -.03))); q = Vector(((-4, -.5, 1.2), (-2.6, -2.5, 3.6), (.4, -2.4, 3.9), (3.6, -2.2, 3.4), (4.4, -.4, 1.4))[i]); f0 = 20 + i * 14; f1 = f0 + 26; key(e, 'location', 0, q, 'CONSTANT')
        for f in range(f0, f1 + 1): w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6; key(e, 'location', f, q.lerp(d, w) + Vector((0, 0, .3 * math.sin(PI * w))), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (7 if i % 2 else -7) + (.12, -.1, .08, -.11, .1)[i] * w, 0), 'LINEAR')
        for ch in e.children: show(ch, f0, None)
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .045 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    G = Graphito((-3.5, -1.8, 0), .3, True); vie(G, fin); G.bouche(1, 'sourire'); G.yeux_(1); G.sourcils(1); G.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); G.saute(1, 32, (-1.36, -1.95, 0), .5, 3, .24); G.regard(1, .6, .2); G.regard(44, .4, 1); G.bouche(46, 'oh'); G.sourcils(48, .035, 0)
    for f, x in ((62, .5), (80, .8), (104, .9)): G.regard(f, x, .9)
    G.regard(126, .8, -.2); G.bouche(112, 'sourire'); G.bras_pose(120, (.4, .2, .5), (.4, .2, .5)); G.bras_pose(134, (.4, .2, .5), (1.3, .7, .3), 'BACK', 'EASE_OUT'); keys(G.root, 'rotation_euler', [(150, (0, 0, .5), 'SINE', 'EASE_IN_OUT'), (164, (0, 0, .1))]); G.regard(150, .8, -.2); G.regard(164, 0, 0); G.bras_pose(152, (.4, .2, .5), (1.3, .7, .3)); G.bras_pose(166, (2.2, .2, .9), (1.0, .4, .5), 'BACK', 'EASE_OUT')
    cam(1, 30, [(1, (-.3, -5.9, 1.4)), (fin, (-.08, -5.5, 1.3))], [(1, (-.1, -1.5, 1.15)), (fin, (.05, -1.5, 1.08))]); return s


# ================================================================ 7. LE COFFRE EST OUVERT
def victoire():
    fin = 300; s, L, k, fr = monde(fin); X, Y = .75, -1.35; o, cv, RL, S = coffre((X, Y, 0), 1.2, 'PLANS'); roule(RL, 6, 2, 7, 22); keys(cv, 'rotation_euler', [(66, (0, 0, 0), 'SINE'), (70, (-.12, 0, 0), 'SINE'), (74, (-.03, 0, 0), 'BACK', 'EASE_OUT'), (92, (-1.75, 0, 0))])
    for i in range(5): etinc((X + (-.27 + i * .135) * 1.2, Y - .6, .45), 28 + i * 7, 5, i, .7)
    g = glow('or_f', '#ffd980', 0); key_glow(g, 1, power=0); key_glow(g, 70, power=3); box('or', (1.16, .64, .02), (0, 0, .5), g, o, r=0); lu = point('or_p', (X, Y, .9), 0, '#ffd36a', .3); key_light(lu, [(1, 0), (68, 0), (88, 210), (130, 130), (220, 60)])
    # la fusée monte du coffre, plane, puis décolle
    R, fl = fusee(k=1.05); keys(R, 'location', [(1, (X, Y, .15), 'CONSTANT'), (84, (X, Y, .15), 'SINE', 'EASE_IN_OUT'), (124, (X, Y - .05, 1.38), 'SINE', 'EASE_IN_OUT'), (146, (X, Y - .05, 1.32), 'SINE', 'EASE_IN_OUT'), (168, (X, Y - .05, 1.4), 'SINE', 'EASE_IN_OUT'), (190, (X, Y - .05, 1.3), 'SINE', 'EASE_IN')])
    keys(R, 'rotation_euler', [(84, (0, 0, -2.5), 'SINE', 'EASE_OUT'), (130, (0, 0, .15), 'SINE'), (190, (0, 0, .15))]); keys(R, 'scale', [(84, (.4,) * 3, 'SINE'), (112, (1.05,) * 3)])
    for c in R.children_recursive: show(c, 84, None)
    for f in range(84, fin + 4, 3): key(fl, 'scale', f, ((1 if f % 2 else .85), (1 if f % 2 else .85), (.35 if f < 186 else 1.3) * (1.15 if (f // 3) % 2 else .85)), 'LINEAR')
    H = [(X, -1.4, 1.3), (X + .25, -1.5, 2.1), (.2, -1.7, 2.75), (-.9, -1.6, 2.5), (-1.6, -1.3, 2.2), (-.8, -1.0, 1.98), (.3, -1.0, 2.0), (1.6, -1.2, 2.15), (2.6, -1.3, 2.4), (2.2, -1.5, 2.75), (.9, -1.6, 2.65), (-.3, -1.5, 2.3)]       # la boucle dans l'atelier
    cr = lambda a, b, c, d, t: .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); pr = None; n = len(H) - 3
    H = [Vector(h) for h in H]
    for f in range(192, fin + 2):
        u = (f - 192) / (fin + 1 - 192); u = u ** 1.15 * n; i = min(int(u), n - 1); p = cr(H[i], H[i + 1], H[i + 2], H[i + 3], u - i); w = min(1, (f - 192) / 8); p = Vector((X, Y - .05, 1.3 + .1 * (f - 190) * .5)).lerp(p, w)
        if pr is not None: d = (p - pr); a = math.atan2(d.x, d.z) if d.length > 1e-4 else 0; an = a if f == 193 else an + ((a - an + PI) % (2 * PI) - PI) * .35; key(R, 'rotation_euler', f, (0, an, .15), 'LINEAR')
        key(R, 'location', f, p, 'LINEAR'); pr = p
        if f % 4 == 0 and f > 196: vapeur((p.x - .5 * math.sin(an), p.y + .05, p.z - .5 * math.cos(an)), f, 1, 0, f, .075)
    G = Graphito((-1.05, -1.75, 0), .5); vie(G, fin); G.bouche(1, 'plat'); G.yeux_(1); G.sourcils(1, .0, .1); G.bras_pose(1, (.4, .3, .8), (.3, 1.0, .9)); G.regard(1, .8, -.1); G.bouche(66, 'oh'); G.sourcils(68, .04, 0); G.yeux_(66); G.yeux_(72, (1.15, 1.15)); G.bras_pose(64, (.4, .3, .8), (.3, 1.0, .9)); G.bras_pose(76, (1.2, .2, .7), (1.2, .2, .7), 'BACK', 'EASE_OUT'); G.regard(90, .8, 0); G.regard(122, .7, .9); G.bouche(126, 'sourire'); G.yeux_(130, (1, 1))
    for i, f in enumerate(range(134, fin - 14, 16)): G.saute(f, f + 14, (-1.05, -1.75, 0), .35 if i % 2 else .1, 1, .3, .22); G.bras_pose(f, (2.0, .2, .4), (2.6, .2, .4)); G.bras_pose(f + 8, (2.7, .2, .4), (2.0, .2, .4))
    G.regard(190, .6, .9); G.regard(212, .1, 1); G.regard(232, -.6, .6); G.regard(262, .8, .9); confettis(190, fin, ((-3, 3), (-3.4, .4), (3.0, 3.5)), 150, 5)
    bpy.data.objects['aig'].rotation_euler = (0, 2 * PI * 4 / 12, 0)      # 16 h 00 à l'horloge, comme dans le titre
    cam(1, 37, [(1, (.95, -4.4, .95)), (64, (.9, -4.1, .9))], [(1, (.9, -1.5, .62)), (64, (.88, -1.5, .62))]); cam(65, 33, [(65, (.1, -5.3, 1.2)), (134, (.05, -5.4, 1.3))], [(65, (.15, -1.5, .85)), (134, (.15, -1.5, 1.18))]); cam(135, 29, [(135, (.0, -5.5, 1.3)), (fin, (.1, -6.0, 1.45))], [(135, (.1, -1.4, 1.22)), (fin, (.1, -1.3, 1.42))]); return s


SCENES = {f.__name__: f for f in (intro, traits, vues, echelle, cotes, erreurs, final, victoire)}
if __name__ == '__main__':
    rendre(SCENES, sys.argv[sys.argv.index('--') + 1:])
