"""La foire aux mécanismes (15 min) : ses huit cinématiques en 3D. Même usage que atelier10_scenes.py.
Scènes : intro, sens, vitesse, poulie, levier, cremaillere, final, victoire"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_foire import Lulu, Pistache
from decor_foire import *
from decor_tri import poussiere
from tri10_suite import pop
from atelier10_scenes import rendre, confettis, etinc, vapeur
from plan_scenes import cam, vie, titre_bulle
NUIT = '#141a33'


def monde(fin, cle=520, contre=700, amb=.5, guir=True, mats=True, stands=True):
    """Renvoie (scène, lampe principale)."""
    s = reset(); LUM.clear(); LAMPES.clear(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#5a3f86'), 1); b[1].default_value = amb
    ciel(); sol(); K = area('cle', (-3.8, -7.2, 4.2), (0, -1, 1), 3, cle, '#ffd9b0'); area('contre', (5.5, 5.5, 5.2), (0, -.5, 1), 4, contre, '#8d7bff'); area('horizon', (-7, 9, 2.4), (0, 0, 1.2), 5, contre * .7, '#ff8a55')
    if mats: mat_rouge(-4.7, 1.7); mat_rouge(4.7, 1.7); mat_rouge(0, 2.9 if mats is True else mats, 4.15)
    if guir:
        yc = 2.9 if mats is True else mats or 2.9; guirlande((-4.7, 1.7, 3.65), (0, yc, 4.1), 13, .3); guirlande((0, yc, 4.1), (4.7, 1.7, 3.65), 13, .3); guirlande((-4.7, 1.7, 3.65), (-3.6, -4.2, 3.9), 14, .35); guirlande((4.7, 1.7, 3.65), (3.8, -4.2, 3.9), 14, .35)
        for x in (-2.6, 2.6): lampe('gu', (x, .4, 3.1), 85)
    if stands: stand((-4.9, 4.4, 0), '#d9342b', '#fff1dc', .35, lots=1); stand((5.0, 4.2, 0), '#2f8fe6', '#fff1dc', -.35, lots=2); chapiteau((-7.4, 8.2, 0), 1.7, 1.6, '#3d6fd6'); chapiteau((7.6, 9, 0), 1.8, 1.7, '#e0447c')
    poussiere(40, ((-5, 5), (-4, 3), (.3, 4)), fin); return s, K


def jeton(txt, loc, f, coul='#ffcf1a', enc=NUIT, r=.17, fin=None):
    """Rond de couleur avec une lettre ou un point d'interrogation, qui flotte."""
    e = empty('jeton', loc); g = empty('jg', (0, 0, 0), e); shape('j0', oval(r, r, 40), .05, mat('jt' + coul, coul, rough=.5, coat=.12, emit=coul, power=.22, grain=0), g, b=.016); shape('j1', [oval(r * 1.1, r * 1.1, 40), oval(r * .93, r * .93, 40)], .06, mat('jt_b', '#fff6e6', rough=.5), g, b=.006); text('j2', txt, r * 1.45, mat('jt_e' + enc, enc, rough=.6), (0, -.045, -.003), g, depth=.004); pop(e, f)
    for i, q in enumerate(range(f + 12, (fin or bpy.context.scene.frame_end) + 24, 22)): key(g, 'location', q, (0, 0, .03 if i % 2 else -.02), 'SINE', 'EASE_IN_OUT')
    return e


def lulu(loc, rz=0., hum='sourire', fin=None, cle=True):
    L = Lulu(loc, rz, cle); L.bouche(1, hum); L.yeux_(1); L.sourcils(1); L.regard(1); L.bras_pose(1, (.3, .15, .4), (.3, .15, .4)); L.pose_tete(1); vie(L, fin or bpy.context.scene.frame_end); return L


def singe(loc, rz=0., hum='sourire', poids=None, k=1.):
    P = Pistache(loc, rz, poids, k); P.bouche(1, hum); P.yeux_(1); P.sourcils(1); P.regard(1); P.bras_pose(1, (.35, .15, .5), (.35, .15, .5)); P.pose_tete(1); vie(P, bpy.context.scene.frame_end, 3); return P


def bulle(txt, loc, f, taille=.15, coul='#ffffff', enc=NUIT, h=.3): return titre_bulle(txt, .22 + .62 * taille * len(txt), h, loc, f, taille, coul, enc)


PANNE = [(1, 1), (68, 1), (70, .15), (73, .95), (76, .1), (79, .7), (82, .05), (84, .4), (87, 0)]


# ================================================================ 0. LA FOIRE S'ÉTEINT
def intro():
    fin = 300; s, K = monde(fin); o, W, cabs = grande_roue((-2.6, 7.2), 2.5); c, T, ch = carrousel((1.9, 2.2, 0)); courant(PANNE); key_light(K, [(80, 520), (94, 390)], 'LINEAR')
    tourne(W, cabs, [(1, 0, 'LINEAR'), (76, .75, 'SINE', 'EASE_OUT'), (104, .927)]); galope(T, ch, 1, fin, 0, [(1, 0, 'LINEAR'), (76, 1.9, 'SINE', 'EASE_OUT'), (100, 2.287)])
    vapeur((1.9, .5, .4), 72, 9, 0, 2, .16); vapeur((2.6, .6, .5), 78, 7, .1, 3, .14); etinc((1.7, .45, .35), 70, 26, 2, 2.2); etinc((2.4, .5, .4), 79, 18, 4, 2.0); vapeur((1.5, .4, .4), 120, 6, 0, 5, .12)
    # un ressort saute, une roue dentée s'échappe et tombe à plat
    r = empty('RES', (0, 0, 0)); g = empty('rg', (0, 0, -.2), r); ressort(g, .075, .4, 6); q = [(122, (1.75, .42, .35)), (134, (1.4, -.2, 1.45)), (146, (1.05, -.75, .09)), (152, (.92, -.95, .5)), (158, (.8, -1.1, .09)), (162, (.75, -1.15, .2)), (166, (.7, -1.2, .09))]
    for i, (f, p) in enumerate(q): key(r, 'location', f, p, 'SINE', 'EASE_OUT' if i % 2 == 0 else 'EASE_IN')
    keys(r, 'rotation_euler', [(122, (0, 0, 0), 'LINEAR'), (146, (2.4, 5.2, 0), 'LINEAR'), (158, (3.9, 6.8, .3), 'LINEAR'), (166, (PI * 1.5, 7.4, .4))]); show(r, 122, None)
    t = empty('TR', (0, 0, 0)); e = engrenage(12, .032, '#ff8f26', t, ep=.07); R = .22; x0, x1 = 2.5, .95; keys(t, 'location', [(130, (x0, .35, .34), 'SINE', 'EASE_IN'), (137, (x0 - .12, .0, R), 'SINE', 'EASE_OUT'), (166, (x1, -.35, R), 'SINE', 'EASE_IN'), (176, (x1 - .02, -.42, .06), 'SINE', 'EASE_OUT'), (179, (x1 - .02, -.42, .085), 'SINE', 'EASE_IN'), (182, (x1 - .02, -.42, .06))]); keys(e, 'rotation_euler', [(130, (0, 0, 0), 'SINE', 'EASE_OUT'), (166, (0, -(x0 - x1) / R, 0), 'SINE', 'EASE_OUT'), (182, (0, -(x0 - x1) / R - .5, 0))]); keys(t, 'rotation_euler', [(130, (0, 0, .22), 'SINE'), (150, (.1, 0, .22), 'SINE'), (158, (-.14, 0, .22), 'SINE'), (165, (.2, 0, .22), 'SINE', 'EASE_IN'), (176, (PI / 2, 0, .22), 'SINE'), (179, (PI / 2 - .09, 0, .22), 'SINE'), (182, (PI / 2, 0, .22))]); show(t, 130, None)
    # Lulu arrive, puis Pistache
    L = lulu((4.4, -1.5, 0), 0, 'oh'); L.marche(191, 226, (-.35, -1.7), .5, 7); L.sourcils(200, .02, -.2); L.pose_tete(236, -.28, 0, .35); L.regard(236, .3, 1); L.pose_tete(252, -.24, 0, -.45); L.regard(252, -.3, 1); keys(L.root, 'rotation_euler', [(258, (0, 0, .5), 'SINE', 'EASE_IN_OUT'), (268, (0, 0, .08))]); L.pose_tete(254, -.24, 0, -.45); L.pose_tete(268, .04, .08, 0); L.regard(268, 0, 0); L.bouche(262, 'triste'); L.sourcils(262, .012, -.35); L.bras_pose(240, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(266, (.75, .5, 1.1), (.75, .5, 1.1), 'BACK', 'EASE_OUT'); L.bras_pose(284, (.45, .3, .6), (.45, .3, .6))
    P = singe((3.6, -1.6, 0), 0, 'plat'); P.saute(214, 252, (.72, -1.75, 0), -.2, 4, .2); P.regard(256, -.6, .6); P.bouche(262, 'triste'); P.pose_tete(258, -.1, 0, -.35); P.pose_tete(276, .05, -.1, 0); P.regard(276, 0, 0); P.bras_pose(256, (.35, .15, .5), (.35, .15, .5)); P.bras_pose(278, (.9, .5, 1.1), (.9, .5, 1.1), 'BACK', 'EASE_OUT')
    for o_ in (L.root, P.root): show(o_, 190 if o_ is L.root else 212, None)
    for O in (L, P): O.bouche(190 if O is L else 212, 'oh' if O is L else 'plat'); O.bouche(262, 'triste')
    cam(1, 30, [(1, (-.9, -8.6, 2.0)), (112, (-.1, -7.2, 1.8))], [(1, (-.1, 0, 1.9)), (112, (.1, 0, 1.72))]); cam(113, 34, [(113, (1.0, -4.4, 1.45)), (190, (.95, -4.0, 1.1))], [(113, (1.75, .8, 1.25)), (190, (1.4, .3, .7))]); cam(191, 33, [(191, (.2, -5.8, 1.35)), (fin, (.15, -4.9, 1.2))], [(191, (.3, -1.4, 1.15)), (fin, (.2, -1.5, .85))]); return s


# ================================================================ 1. LES ENGRENAGES DU CARROUSEL
def sens():
    fin = 228; s, K = monde(fin, mats=3.6); grande_roue((-4.2, 8.2), 2.3); c, T, ch = carrousel((0, 2.0, 0)); courant([(1, .12)], 'ca'); Y = -.12; VI = mat('cof_v', '#8c2f63', rough=.45, coat=.5, tint=.06); OR = mat('or_f', '#f2b632'); NO = mat('cof_n', '#33244f', rough=.7)
    box('cof', (3.3, .06, 1.14), (0, .12, .62), NO, r=0); [box('cofh', (3.44, .5, .1), (0, -.08, z), VI, r=.02) for z in (.06, 1.2)]; [box('cofc', (.12, .5, 1.12), (x, -.08, .62), VI, r=.02) for x in (-1.67, 1.67)]; [ball('amc', .03, (-1.6 + i * .2, -.34, 1.2), lum('gu_j', '#ffe9b0', '#ffb52e', 7), seg=12) for i in range(17)]; li = point('int', (0, -.9, 1.5), 34, '#ffd9a0', .3)
    m = .046; d = 12 * m; X = [-2 * d + i * d for i in range(5)]; G = []
    for i, x in enumerate(X): g = engrenage(12, m, '#ff7a1a' if i == 0 else '#ffc06a', None, (x, Y, .63), .13); g.rotation_euler[1] = PI / 12 if i % 2 else 0; G.append(g)
    for f, a in ((58, 0), (61, .045), (64, 0), (70, .045), (73, 0), (79, .045), (82, 0)): key(G[0], 'rotation_euler', f, (0, a, 0), 'SINE', 'EASE_IN_OUT')
    # le panneau de protection tombe
    D = empty('PORTE', (0, -.36, .05)); q = empty('pq', (0, 0, 0), D); box('po0', (3.22, .05, 1.06), (0, 0, .55), mat('cof_p', '#e0483f', rough=.4, coat=.5, tint=.05), q, r=.02); shape('po1', [rrect(3.0, .86, .1), rrect(2.92, .78, .08)], .02, OR, q, (0, -.026, .55), b=.003); text('po2', 'MACHINERIE', .27, mat('ca_creme', '#fff1dc', rough=.5), (0, -.03, .55), q, depth=.006); [cyl('po3', .035, .03, (x, -.03, z), OR, q, 'Y', b=.006, seg=6) for x in (-1.52, 1.52) for z in (.1, 1.0)]
    keys(D, 'rotation_euler', [(1, (0, 0, 0), 'SINE'), (20, (0, 0, 0), 'SINE'), (23, (.05, 0, 0), 'SINE'), (26, (.015, 0, 0), 'SINE', 'EASE_IN'), (42, (PI / 2, 0, 0), 'SINE', 'EASE_OUT'), (46, (PI / 2 - .1, 0, 0), 'SINE', 'EASE_IN'), (50, (PI / 2, 0, 0), 'SINE', 'EASE_OUT'), (52, (PI / 2 - .03, 0, 0), 'SINE', 'EASE_IN'), (54, (PI / 2, 0, 0))]); [vapeur((x, -1.45, .06), 42, 4, .1 * x, i, .1) for i, x in enumerate((-1.3, -.4, .5, 1.3))]
    A = empty('fa', (X[0], Y - .14, .63)); g = arc_fleche(A, .185, 155, 20, '#35d04f', ep=.024); pop(A, 62); J = [jeton('A', (X[0], -.42, 1.5), 66, '#35c24b', '#ffffff')]
    J += [jeton('?', (X[i], -.42, 1.5), 92 + i * 9) for i in range(1, 5)]
    hors = bpy.data.collections.new('hors_int'); [hors.objects.link(o) for e in J for o in e.children_recursive if o.type != 'EMPTY']      # la lampe de la machinerie est tout près des pastilles : elle ne les éclaire pas, sinon le « ? » du milieu est délavé
    for c_ in hors.collection_objects: c_.light_linking.link_state = 'EXCLUDE'
    li.light_linking.receiver_collection = hors
    P = singe((-1.5, -.12, 1.14), .1, 'sourire', k=.92); P.bras_pose(1, (.5, .9, .4), (.5, .9, .4)); P.regard(40, 0, -1); P.bouche(42, 'oh'); P.pose_tete(44, .3, 0, 0); P.pose_tete(84, .3, 0, 0); P.pose_tete(100, .08, 0, .55); P.regard(100, .8, 0); P.pose_tete(160, .08, 0, .55); P.pose_tete(174, .05, .1, .1); P.regard(174, 0, 0); [key(p, 'rotation_euler', 1, (-1.2, 0, .25 * (1 if p.location.x > 0 else -1))) for p in P.pieds]
    L = lulu((4.2, -1.5, 0), 0); L.marche(1, 22, (2.1, -1.5), -.5, 7); L.regard(24, -.8, 0); L.bouche(28, 'oh'); L.saute(38, 48, (2.25, -1.5, 0), -.45, 1, .16, -.45); L.bras_pose(28, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(40, (1.4, .2, .9), (1.4, .2, .9), 'BACK', 'EASE_OUT'); L.bras_pose(62, (.4, .2, .6), (.3, .15, .4)); L.bouche(66, 'plat'); L.sourcils(66, .012, .1); L.regard(66, -1, -.2); L.pose_tete(66, .05, 0, -.4); L.pose_tete(130, .02, 0, -.35); L.bras_pose(120, (.4, .2, .6), (.3, .15, .4)); L.bras_pose(136, (.5, 1.1, 2.0), (.3, .15, .4)); L.pose_tete(150, .0, .14, -.2); L.regard(150, -.6, .4); L.bouche(160, 'oh'); L.pose_tete(172, 0, .1, .1); L.regard(172, 0, 0)
    cam(1, 31, [(1, (.35, -6.8, 1.75)), (70, (.3, -6.3, 1.5)), (fin, (.3, -6.0, 1.45))], [(1, (.4, 0, 1.4)), (70, (.38, -.3, 1.12)), (fin, (.38, -.3, 1.08))]); return s


# ================================================================ 2. LA MANIVELLE DU TRAIN FOU
def vitesse():
    fin = 228; s, K = monde(fin, cle=680, mats=4.2); grande_roue((-.6, 9.5), 2.5); rails(-7, 7, .45); lo, ro = loco((1.95, .45, .1), .95); wiggle(lo, 'location', 2, .02, 2.2, 30, fin, 1); wiggle(lo, 'rotation_euler', 1, .014, 2.6, 30, fin, 4)
    for i, f in enumerate(range(34, 220, 22)): vapeur((1.47, .45, 1.3), f, 4, -.1, i, .11)
    # le panneau : roue menante de 30 dents, manivelle, axe vide
    B = empty('PANNEAU', (-1.6, -.25, 1.36)); OR = mat('or_f', '#f2b632'); box('pa0', (2.35, .08, 1.72), (0, .1, 0), mat('pa_f', '#3b2a63', rough=.6, tint=.06), B, r=.03); shape('pa1', [rrect(2.42, 1.8, .1), rrect(2.28, 1.66, .06)], .14, mat('cof_v', '#8c2f63', rough=.45, coat=.5, tint=.06), B, (0, .09, 0), b=.01); [box('pap', (.1, .1, .6), (x, .12, -1.05), mat('bois_f2', '#6e4026', **BOIS), B, r=.012) for x in (-1, 1)]
    m = .033; cx = -.42; r1, r2 = 15 * m, 5 * m; G = engrenage(30, m, '#ff8f26', B, (cx, -.04, .08), .11); CR = mat('ca_creme', '#fff1dc', rough=.4, coat=.5, tint=.04)
    ax = empty('axe', (cx + r1 + r2, -.02, .08), B); cyl('ax0', .03, .2, (0, -.05, 0), OR, ax, 'Y', b=.006); [box('axd', (.045, .012, .012), (.21 * math.cos(2 * PI * i / 14), .03, .21 * math.sin(2 * PI * i / 14)), mat('jt#ffcf1a', '#ffcf1a', rough=.5, coat=.12, emit='#ffcf1a', power=.22, grain=0), ax, r=.003, rot=(0, -2 * PI * i / 14 - PI / 2, 0)) for i in range(14)]
    text('pt1', '30 dents', .2, CR, (cx, .04, .72), B, depth=.003); text('pt2', '? dents', .2, mat('txt_j', '#ffd86a', rough=.5, emit='#ffcf1a', power=.3), (cx + r1 + r2 + .1, .04, .72), B, depth=.003)
    RM = .33; arm = empty('mani', (0, -.1, 0), G); box('man0', (.075, .035, RM + .06), (0, 0, RM / 2), mat('fer_m', '#8f86a3', rough=.3, metal=.7), arm, r=.015); cyl('man1', .032, .26, (0, -.13, RM), mat('lo_rouge', '#e8382f', rough=.28, coat=.9), arm, 'Y', b=.012)
    # Pistache se pend à la manivelle et la fait tourner
    P = singe((0, 0, 0), 0, 'sourire'); P.bras_pose(1, (2.95, .0, .08), (2.95, .0, .08)); C = Vector((B.location.x + cx, -.25 - .04 - .1 - .17, B.location.z + .08)); w = lambda f: .4 + (max(0, f - 16) / 58) * 2 * PI if f < 200 else None; an = lambda f: .4 + 2 * PI * (max(0, f - 16) / 62 if f > 40 else max(0, f - 16) ** 2 / (2 * 24 * 62) if f > 16 else 0) - (2 * PI * 12 / 62 if f > 40 else 0)
    for f in range(1, fin + 2): a = an(f); key(G, 'rotation_euler', f, (0, a, 0), 'LINEAR'); key(P.root, 'location', f, C + Vector((RM * math.sin(a), 0, RM * math.cos(a) - .615)), 'LINEAR'); key(P.root, 'rotation_euler', f, (0, .16 * math.cos(a) * min(1, f / 30), 0), 'LINEAR')
    for i, f in enumerate(range(20, fin, 14)): [key(p, 'rotation_euler', f, ((.35 if (i + j) % 2 else -.45), 0, 0), 'SINE', 'EASE_IN_OUT') for j, p in enumerate(P.pieds)]
    # trois roues au choix
    for i, (z, x, h, col) in enumerate(((10, .35, 2.28, '#3fa3ff'), (20, 1.15, 2.42, '#48c95a'), (30, 2.35, 2.5, '#f2719b'))):
        e = empty('choix', (x, -.7, h)); g = engrenage(z, m, col, e, (0, 0, 0), .1); pop(e, 104 + i * 9); key(g, 'rotation_euler', 100, (0, 0, 0), 'LINEAR'); key(g, 'rotation_euler', fin + 2, (0, (.9, -.6, .4)[i], 0), 'LINEAR'); [key(e, 'location', q, (x, -.7, h + (.035 if (i + j) % 2 else -.03)), 'SINE', 'EASE_IN_OUT') for j, q in enumerate(range(116 + i * 9, fin + 24, 20))]
    bulle('Trop lent ?', (.84, -.85, 1.66), 142, .185, h=.36); bulle('Trop vite ?', (2.42, -.85, 1.66), 156, .185, '#ffcf1a', h=.36)
    L = lulu((4.4, -1.35, 0), 0); L.marche(1, 34, (.55, -1.35), .5, 7); L.regard(40, .8, .1); L.pose_tete(40, 0, 0, .35); L.bouche(52, 'plat'); L.sourcils(52, .01, -.1); L.regard(74, -.9, .4); L.pose_tete(72, 0, 0, .35); L.pose_tete(84, -.05, 0, -.5); L.bouche(84, 'sourire'); L.pose_tete(100, -.05, 0, -.45); L.pose_tete(114, -.2, 0, .3); L.regard(112, .6, 1); L.bouche(112, 'oh'); L.bras_pose(100, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(148, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(166, (.8, .5, 1.2), (.8, .5, 1.2), 'BACK', 'EASE_OUT'); keys(L.root, 'rotation_euler', [(150, (0, 0, .5), 'SINE', 'EASE_IN_OUT'), (164, (0, 0, .05))]); L.pose_tete(152, -.2, 0, .3); L.pose_tete(166, 0, .08, 0); L.regard(166, 0, 0)
    cam(1, 30, [(1, (-.1, -6.6, 1.7)), (110, (.25, -6.1, 1.6)), (fin, (.3, -6.3, 1.62))], [(1, (-.1, -.2, 1.4)), (110, (.28, -.3, 1.5)), (fin, (.32, -.3, 1.52))]); return s


# ================================================================ 3. LA COURROIE DE LA GRANDE ROUE
def poulie_():
    fin = 228; s, K = monde(fin, mats=4.6, stands=False); chapiteau((-7.4, 8.2, 0), 1.7, 1.6, '#3d6fd6'); stand((-4.4, 5.2, 0), '#2f8fe6', '#fff1dc', .3, lots=3); zc = 2.25; o, W, cabs = grande_roue((1.9, 1.75), 1.75, zc, lampe_=14); YP = .72; OR = mat('or_f', '#f2b632'); FE = mat('fer_m', '#8f86a3', rough=.3, metal=.7)
    cyl('arbre', .07, .9, (1.9, 1.05, zc), FE, None, 'Y', b=.01); B = poulie(.44, '#3fa3ff', None, (1.9, YP, zc), .16)
    MX, MZ = -.75, 1.05; box('soc_m', (1.0, .7, .62), (MX - .1, 1.1, .31), mat('soc_r', '#7a2f6b', rough=.5, coat=.4), r=.04); Q = empty('MOTEUR', (MX, 1.12, MZ)); box('mo0', (.82, .55, .7), (-.12, 0, 0), mat('mot_g', '#4d5670', rough=.4, coat=.5, tint=.05), Q, r=.08); [box('mo1', (.86, .03, .035), (-.12, -.28, z), mat('mot_n', '#2b2436', rough=.6), Q, r=.008) for z in (-.22, -.14, .14, .22)]; text('mo2', 'M', .3, mat('txt_j', '#ffd86a', rough=.5, emit='#ffcf1a', power=.3), (-.36, -.29, 0), Q, depth=.008); cyl('mo3', .045, .5, (0, -.3, 0), FE, Q, 'Y', b=.008); ball('mo4', .035, (-.46, -.2, .38), mat('voy_v', '#7dff8a', rough=.3, emit='#35ff4f', power=3), Q)
    A = poulie(.23, '#ff8f26', None, (MX, YP, MZ), .16); key(A, 'rotation_euler', 1, (0, 0, 0), 'LINEAR'); key(A, 'rotation_euler', fin + 2, (0, 2 * PI * 9, 0), 'LINEAR'); wiggle(Q, 'location', 2, .008, 1.6); e = empty('fa', (MX, YP - .12, MZ)); arc_fleche(e, .4, 160, 25, '#35d04f', ep=.03); pop(e, 40)
    e = empty('fb', (1.9, YP - .3, zc)); arc_fleche(e, .7, 25, 155, '#ffcf1a', ep=.042); pop(e, 112); jeton('?', (.55, .35, 1.95), 140, r=.24)
    # la pancarte
    T = empty('PANC', (-2.75, -.15, 0)); box('pc0', (.11, .11, 1.5), (0, .05, .75), mat('bois_f2', '#6e4026', **BOIS), T, r=.012); g = empty('pcg', (0, 0, 1.78), T); shape('pc1', rrect(1.62, .8, .1), .07, mat('pan_j', '#ffcf1a', rough=.5, coat=.15), g, b=.015); shape('pc2', [rrect(1.54, .72, .08), rrect(1.49, .67, .06)], .085, mat('enc_n', NUIT, rough=.6), g, b=.002); text('pc3', 'AUTRE SENS', .265, mat('enc_n', NUIT, rough=.6), (0, -.055, .16), g, depth=.003); text('pc4', 'LENTEMENT', .265, mat('enc_rg', '#d0211c', rough=.6), (0, -.055, -.16), g, depth=.003); keys(g, 'rotation_euler', [(72, (0, 0, 0), 'SINE'), (77, (0, .05, 0), 'SINE'), (83, (0, -.045, 0), 'SINE'), (89, (0, .02, 0), 'SINE'), (95, (0, 0, 0))])
    # Lulu apporte la courroie et l'étire
    L = lulu((4.3, -1.5, 0), 0, cle=False); L.marche(1, 40, (.45, -1.0), .12, 7); BE = empty('COUR', (0, -.33, .1), L.corps); q = [(.3 + .11 * math.cos(math.radians(a)), .11 * math.sin(math.radians(a))) for a in range(-90, 91, 15)] + [(-.3 + .11 * math.cos(math.radians(a)), .11 * math.sin(math.radians(a))) for a in range(90, 271, 15)]; tube('cour', [(x, 0, z) for x, z in q], .026, mat('courroie', '#c98a4b', rough=.6, tint=.12), BE, closed=True, smooth=False)
    for f in range(8, 42, 7): L.bras_pose(f, (.28, 1.0, .35), (.28, 1.0, .35))
    for f, k in ((1, 1), (96, 1), (106, 1.45), (112, 1.05), (122, 1.5), (130, 1), (fin, 1)): key(BE, 'scale', f, (k, 1, 1 / k ** .5), 'BACK', 'EASE_OUT'); a = .28 + (k - 1) * .75; L.bras_pose(max(f, 42) if f == 1 else f, (a, 1.0, .35), (a, 1.0, .35), 'BACK', 'EASE_OUT')
    L.regard(48, -.9, .4); L.pose_tete(48, -.05, 0, -.5); L.pose_tete(76, -.08, 0, -.5); L.bouche(66, 'oh'); L.regard(88, .5, 1); L.pose_tete(90, -.18, 0, .45); L.pose_tete(128, -.18, 0, .4); L.bouche(100, 'plat'); L.sourcils(100, .01, .12); L.regard(146, 0, .5); L.pose_tete(146, -.1, .14, .1); L.bouche(150, 'oh'); L.regard(172, 0, 0); L.pose_tete(172, 0, .1, 0)
    cam(1, 30, [(1, (-.35, -7.2, 1.75)), (100, (-.1, -6.6, 1.7)), (fin, (-.05, -6.5, 1.7))], [(1, (-.35, 0, 1.55)), (100, (-.1, 0, 1.58)), (fin, (-.06, 0, 1.56))]); return s


# ================================================================ 4. LE LEVIER DE PISTACHE
def levier():
    fin = 228; s, K = monde(fin, cle=600, mats=4.2, stands=False); grande_roue((-2.8, 8.4), 2.4); stand((-5.2, 4.8, 0), '#d9342b', '#fff1dc', .35, lots=1); chapiteau((-7.4, 8.2, 0), 1.7, 1.6, '#3d6fd6'); chapiteau((4.4, 9.5, 0), 1.7, 1.5, '#e0447c'); Y = -.75; xf, hf = .62, .5; xl, xr = -2.05, 2.15; a0 = math.atan((hf - .02) / (xf - xl)); PL = empty('PLANCHE', (xf, Y, hf + .035)); W = mat('bois_f', '#a8683a', **BOIS); g = empty('plg', (0, 0, 0), PL); box('pl', (xr - xl, .5, .07), ((xl + xr) / 2 - xf, 0, 0), mat('bois_pl', '#d59a5c', **BOIS), g, r=.015); [cyl('cl', .016, .02, (x - xf, y, .036), mat('fer_m', '#8f86a3', rough=.3, metal=.7), g, b=.004) for x in (xl + .1, xr - .1) for y in (-.17, .17)]
    F = empty('APPUI', (xf, Y, 0)); shape('ap', [(-.36, 0), (.36, 0), (.05, hf - .012), (-.05, hf - .012)], .56, mat('app_r', '#d9342b', rough=.4, coat=.6, tint=.05), F, b=.014); shape('ap2', [oval(.09, .09, 24)], .6, mat('or_f', '#f2b632'), F, (0, 0, .17), b=.004)
    malle(g, (xl + .52 - xf, 0, .04), 1.02, '60 kg'); P = Pistache((xr - .32 - xf, 0, .035), .0, '20 kg'); P.root.parent = g; P.bouche(1, 'sourire'); P.yeux_(1); P.sourcils(1); P.regard(1, -.6, 0); P.bras_pose(1, (.4, .2, .5), (.4, .2, .5)); P.pose_tete(1, 0, 0, -.3); p0 = (xr - .32 - xf, 0, .035)
    S = [(24, 38), (42, 56), (60, 75)]; keys(g, 'rotation_euler', [(1, (0, -a0, 0), 'SINE')])
    for i, (a, b) in enumerate(S): P.bras_pose(a, (.4, .2, .5), (.4, .2, .5)); P.bras_pose(a + 6, (2.5, .2, .4), (2.5, .2, .4)); P.saute(a, b, p0, 0, 1, .3 + .1 * i, -.1); keys(g, 'rotation_euler', [(b - 1, (0, -a0, 0), 'SINE', 'EASE_OUT'), (b + 1.5, (0, -a0 + .018, 0), 'SINE'), (b + 5, (0, -a0, 0))]); vapeur((xr - .3, Y - .1, hf + .3), b, 2, .05, i, .05)
    P.bras_pose(80, (.5, .3, .8), (.5, .3, .8)); P.bouche(78, 'triste'); P.sourcils(78, .008, -.35); P.regard(84, 0, 0); P.pose_tete(84, .12, .1, 0); P.bras_pose(92, (.9, .5, 1.1), (.9, .5, 1.1), 'BACK', 'EASE_OUT'); P.pose_tete(130, .08, .05, 0); P.pose_tete(142, .2, 0, -.4); P.regard(142, -.8, -.6); P.bouche(142, 'oh')
    jeton('?', (xf, Y - .5, 1.32), 118, r=.2); e = empty('dbl', (xf, Y - .42, .1)); m = mat('fl_j', '#ffcf1a', rough=.35, coat=.7, emit='#ffb000', power=.35); shape('db', [(-.78, 0), (-.56, .13), (-.56, .05), (.56, .05), (.56, .13), (.78, 0), (.56, -.13), (.56, -.05), (-.56, -.05), (-.56, -.13)], .04, m, e, b=.008); pop(e, 108); [key(e, 'location', q, (xf + (.09 if i % 2 else -.09), Y - .42, .15), 'SINE', 'EASE_IN_OUT') for i, q in enumerate(range(118, fin + 20, 16))]
    brouette((3.12, -.95, 0), .25, .85); jeton('?', (3.08, -1.3, 1.3), 150, '#8fd3ff', r=.15)
    L = lulu((-.72, .35, 0), .3); L.root.scale = (1.0,) * 3; L.regard(1, .8, .1); L.pose_tete(1, 0, 0, .5); L.bouche(38, 'oh'); L.pose_tete(76, 0, 0, .5); L.bouche(84, 'plat'); L.sourcils(84, .012, .1); L.regard(98, .5, -.8); L.pose_tete(100, .15, 0, .35); L.bras_pose(100, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(116, (.5, 1.1, 2.0), (.3, .15, .4)); L.pose_tete(150, .12, .1, .3); L.pose_tete(166, 0, .1, 0); L.regard(166, 0, 0); L.bouche(160, 'oh')
    cam(1, 30, [(1, (.4, -7.0, 1.55)), (90, (.45, -6.5, 1.4)), (fin, (.55, -6.7, 1.42))], [(1, (.4, -.5, 1.1)), (90, (.45, -.6, 1.02)), (fin, (.55, -.6, 1.02))]); return s


# ================================================================ 5. LE TRAIN DE LA MONTAGNE
def cremaillere():
    fin = 240; s, K = monde(fin, mats=4.8, stands=False); chapiteau((-7.4, 8.2, 0), 1.7, 1.6, '#3d6fd6'); grande_roue((-3.6, 8.6), 2.4); stand((-5.2, 4.8, 0), '#d9342b', '#fff1dc', .35, lots=4)
    al = math.radians(19); m = .0375; p = PI * m; r = 4 * m; N = 35; U = Vector((math.cos(al), 0, math.sin(al))); V = Vector((-math.sin(al), 0, math.cos(al))); O = Vector((-2.75, -.1, .3)); Lg = N * p; at = lambda q, h=0: O + U * q + V * h
    # la montagne et la voie
    HE = mat('herbe_f', '#3f9a55', rough=.9, tint=.25, scale=3, bump=.25); RO = mat('roche', '#7a5a86', rough=.9, tint=.25, scale=2.5, bump=.3); a, b = at(-.5, -.12), at(Lg + .0, -.12); shape('mont', [(a.x - .7, 0), (a.x, a.z), (b.x, b.z), (b.x + 1.9, b.z), (b.x + 2.2, 0)], 1.3, HE, None, (0, .55, 0), b=.04); shape('mont2', [(-1.9, 0), (-.9, .95), (.0, 1.35), (.8, 2.2), (1.5, 2.0), (2.3, 2.9), (3.1, 2.5), (4.6, 1.2), (5.4, 0)], .8, RO, None, (.6, 2.0, 0), b=.06); shape('neige', [(1.75, 2.38), (2.3, 2.93), (3.12, 2.52), (2.9, 2.34), (2.6, 2.5), (2.3, 2.3), (2.02, 2.46)], .86, mat('neige', '#eef2ff', rough=.7), None, (.6, 2.0, 0), b=.05)
    rd = random.Random(6)
    for x, y, k in ((-3.6, .9, .75), (b.x + 1.72, .75, .62), (3.95, -.5, .8), (4.45, .3, 1)):
        z = b.z if b.x < x < b.x + 1.9 else 0; e = empty('sapin', (x, y, z)); e.scale = (k,) * 3; cyl('st', .06, .3, (0, 0, .13), mat('bois_f2', '#6e4026', **BOIS), e); [lathe('sf', [(0, .55), (.38 - i * .09, 0), (.3 - i * .08, .03), (0, .1)], mat('sapin', '#1f7a4a', rough=.8, tint=.15), (0, 0, .25 + i * .3), e, seg=14) for i in range(3)]
    for i in range(46):
        x = rd.uniform(-1.9, b.x + 1.8); h = min(b.z, a.z + (x - a.x) * math.tan(al)); z = rd.uniform(.06, max(.08, h - .16)); c_ = rd.choice(('#ffffff', '#ffd43b', '#ff8fb8')); e = empty('fleur', (x, -.135, z), None, (PI / 2, 0, 0)); [ball('pet', .016, (.02 * math.cos(2 * PI * j / 5), .02 * math.sin(2 * PI * j / 5), 0), mat('fl_' + c_, c_, rough=.6), e, (1, 1, .5), seg=10) for j in range(5)]; ball('coe', .012, (0, 0, .008), mat('coeur', '#f59f00', rough=.6), e, seg=10)
    for i in range(30): x = -2.6 + i * .2 + rd.uniform(-.05, .05); ball('buis', rd.uniform(.09, .17), (x, -.2 + rd.uniform(-.06, .04), .05), mat('buisson', '#2b7d45', rough=.9, tint=.3, bump=.4, scale=12), None, (1.2, .8, .9), seg=20) if x < b.x + 2.2 else None
    R = empty('VOIE', O, None, (0, -al, 0)); FE = mat('fer_m', '#8f86a3', rough=.3, metal=.7); AC = mat('crem', '#c9c2d8', rough=.28, metal=.8, tint=.05); pts = []
    for i in range(N + 1): pts += [(i * p + q * p, h) for q, h in ((-.31, -1.15 * m), (-.235, 0), (-.13, .9 * m), (.13, .9 * m), (.235, 0), (.31, -1.15 * m))]
    shape('dentsc', [(-.31 * p, -.11)] + pts + [(N * p + .31 * p, -.11)], .1, AC, R, (0, -.32, 0), b=.004); [box('rl', (Lg + .3, .05, .05), (Lg / 2, y, -.06), FE, R, r=.008) for y in (-.12, .42)]; [box('trv', (.1, .85, .05), (i * .3 + .05, .12, -.105), mat('trav', '#6e4026', **BOIS), R, r=.01) for i in range(int(Lg / .3) + 1)]
    # le train : le pignon de 8 dents roule sur la crémaillère, 4 dents plus loin
    q0, q1 = 5.5 * p, 9.5 * p; T = empty('TRAIN', (0, 0, 0)); PI_ = engrenage(8, m, '#ff8f26', None, (0, 0, 0), .11); RG = mat('lo_rouge', '#e8382f', rough=.28, coat=.9); CR = mat('ca_creme', '#fff1dc', rough=.4, coat=.5, tint=.04); OR = mat('or_f', '#f2b632'); w_ = r + .05
    C = empty('tc', (0, .38, w_), T); box('tr0', (.98, .6, .1), (0, 0, 0), OR, C, r=.02); box('tr1', (.92, .56, .3), (0, 0, .2), RG, C, r=.03); box('tr2', (.92, .56, .34), (0, 0, .5), CR, C, r=.03); [box('trf', (.24, .58, .22), (x, 0, .51), lum('gu_f', '#ffe9b0', '#ffc861', 1.6), C, r=.02) for x in (-.29, 0, .29)]; box('tr3', (1.06, .7, .06), (0, 0, .7), RG, C, r=.025); ball('trp', .05, (.49, -.0, .16), lum('gu_f', '#ffe9b0', '#ffc861', 1.6), C, (.5, 1, 1)); [cyl('trr', .1, .05, (x, y, -w_ + .07), mat('lo_noir', '#2b2436', rough=.4, coat=.4), C, 'Y', b=.01) for x in (-.34, .34) for y in (-.26, .06)]
    T.rotation_euler[1] = -al; pos = lambda f: q0 + (q1 - q0) * (0 if f < 24 else 1 if f > 88 else (lambda u: u * u * (3 - 2 * u))((f - 24) / 64))
    for f in range(1, fin + 2):
        q = pos(f); c = at(q, r); key(T, 'location', f, at(q), 'LINEAR'); key(PI_, 'location', f, (c.x, O.y - .32, c.z), 'LINEAR'); key(PI_, 'rotation_euler', f, (0, (q - q0) / r + PI / 2 - al + (0 if True else 0), 0), 'LINEAR')
    for i, f in enumerate((30, 44, 58, 72, 86, 92)): u = at(pos(f) - .4, .3); vapeur((u.x, .2, u.z), f, 4, -.15, i, .09)
    wiggle(C, 'location', 2, .02, 2.0, 24, 96, 2)
    # la gare, 24 dents plus loin
    b = at(q1 + 24 * p); GA = empty('GARE', (b.x + .95, .62, at(Lg, -.12).z)); box('ga0', (1.15, .7, .85), (0, 0, .42), CR, GA, r=.02); shape('ga1', [(-.72, 0), (0, .5), (.72, 0)], .9, RG, GA, (0, 0, .85), b=.02); box('ga2', (.3, .72, .55), (.28, 0, .28), mat('bois_f2', '#6e4026', **BOIS), GA, r=.01); box('ga3', (.36, .72, .3), (-.28, 0, .5), lum('gu_f', '#ffe9b0', '#ffc861', 1.6), GA, r=.01); shape('ga4', rrect(.78, .24, .05), .05, mat('gare_b', '#1c4fa8', rough=.5), GA, (0, -.46, 1.0), b=.006); text('ga5', 'GARE', .19, mat('blanc', '#f4fbf8', rough=.5), (0, -.495, 1.0), GA, depth=.003)
    for q, col in ((q1, '#ffcf1a'), (q1 + 24 * p, '#ffcf1a')): e = empty('rep', at(q, .0) + Vector((0, -.42, 0)), None, (0, -al, 0)); box('rp', (.018, .012, .6), (0, 0, -.38), mat('fl_j', '#ffcf1a', rough=.35, coat=.7, emit='#ffb000', power=.35), e, r=.003); pop(e, 112)
    e = empty('cotec', at(q1 + 12 * p, -.6) + Vector((0, -.42, 0)), None, (0, -al, 0)); D = 12 * p; shape('ct', [(-D + .02, 0), (-D + .13, .045), (-D + .13, .012), (D - .13, .012), (D - .13, .045), (D - .02, 0), (D - .13, -.045), (D - .13, -.012), (-D + .13, -.012), (-D + .13, -.045)], .012, mat('fl_j', '#ffcf1a', rough=.35, coat=.7, emit='#ffb000', power=.35), e, b=.002); keys(e, 'scale', [(0, (.001, 1, 1), 'CONSTANT'), (116, (.001, 1, 1), 'SINE', 'EASE_OUT'), (134, (1, 1, 1))]); c = at(q1 + 12 * p, -.6); bulle('24 dents', (c.x, -.62, c.z), 130, .27, h=.44)
    c = at(q1, r); jeton('?', (c.x + 1.02, -.75, c.z + 1.12), 152, r=.2)
    L = lulu((-4.6, -1.35, 0), 0); L.marche(1, 26, (-2.85, -1.3), .45, 7); L.regard(28, .8, .2); L.pose_tete(30, -.05, 0, .35); L.bras_pose(30, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(42, (.3, .15, .4), (2.4, .2, .4), 'BACK', 'EASE_OUT'); L.bras_pose(86, (.3, .15, .4), (2.4, .2, .4)); L.bouche(94, 'oh'); L.bras_pose(98, (.5, .3, .8), (.6, .3, .9)); L.sourcils(96, .02, -.2); L.regard(112, 1, .5); L.pose_tete(100, -.05, 0, .35); L.pose_tete(120, -.12, 0, .55); L.bouche(140, 'plat'); L.pose_tete(166, -.1, 0, .5); L.pose_tete(180, 0, .12, .05); L.regard(180, 0, 0); L.bras_pose(168, (.5, .3, .8), (.6, .3, .9)); L.bras_pose(184, (.8, .5, 1.1), (.8, .5, 1.1), 'BACK', 'EASE_OUT'); keys(L.root, 'rotation_euler', [(168, (0, 0, .45), 'SINE', 'EASE_IN_OUT'), (180, (0, 0, .15))])
    P = Pistache((-.05, .0, .73), 0, None, .85); P.root.parent = C; P.bouche(1, 'sourire'); P.yeux_(1); P.sourcils(1); P.regard(1, .5, 0); P.bras_pose(1, (1.8, .2, .5), (.5, .3, .6)); P.bouche(92, 'oh'); P.pose_tete(1, 0, 0, .3); P.pose_tete(92, 0, 0, .3); P.pose_tete(102, .1, 0, -.2); P.bras_pose(88, (1.8, .2, .5), (.5, .3, .6)); P.bras_pose(100, (.9, .5, 1.1), (.9, .5, 1.1), 'BACK', 'EASE_OUT')
    cam(1, 31, [(1, (-1.2, -5.4, 1.45)), (90, (-.7, -5.2, 1.5)), (136, (.02, -7.2, 1.75)), (fin, (.05, -7.3, 1.75))], [(1, (-1.4, -.3, 1.0)), (90, (-.9, -.3, 1.15)), (136, (.02, -.2, 1.4)), (fin, (.05, -.2, 1.4))]); return s


# ================================================================ 6. LES LETTRES DE L'ENSEIGNE
def poteaux(y=1.45, k=1.):
    E = enseigne((0, y, 2.72), k)
    for x in (-1.75, 1.75): cyl('pot_e', .075, 3.4, (x * k, y + .16, 1.7), stripes('mat_raye', '#f7efe4', '#d9342b', 3.4, .45, 1.), b=.01); ball('pot_b', .11, (x * k, y + .16, 3.46), mat('or_f', '#f2b632'))
    return E


def lettre(c, k=1.):
    e = empty('LETTRE_' + c); shape('l0', rrect(.42, .5, .08), .1, mat('ivoire_l', '#fff1dc', rough=.5, coat=.12), e, b=.02); shape('l1', [rrect(.44, .52, .09), rrect(.37, .45, .06)], .112, mat('or_l', '#e8590c', rough=.35, coat=.7), e, b=.006); text('l2', c, .36, mat('brun_l', '#7c2d12', rough=.6), (0, -.074, -.005), e, depth=.006); e.scale = (k,) * 3; return e


def final():
    fin = 204; s, K = monde(fin, cle=440, mats=4.4); grande_roue((-3.7, 7.6), 2.3); carrousel((3.9, 4.6, 0)); poteaux(); courant([(1, 0)], 'ro'); courant([(1, 0)], 'ca'); courant([(1, .0), (30, .0), (32, .25), (34, 0), (96, 0), (98, .3), (100, .05), (102, .2), (105, 0)], 'en'); courant([(1, .55)], 'gu')
    for i, c in enumerate('SNDTE'):
        e = lettre(c, .98); d = Vector((-.98 + i * .6, -1.7, 1.5 + (.08 if i % 2 else -.03))); q = Vector(((-4.4, -.5, 1.2), (-2.6, -2.6, 3.8), (.4, -2.4, 4.0), (3.4, -2.4, 3.6), (4.8, -.4, 1.4))[i]); f0 = 20 + i * 14; f1 = f0 + 26; key(e, 'location', 0, q, 'CONSTANT')
        for f in range(f0, f1 + 1): w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6; key(e, 'location', f, q.lerp(d, w) + Vector((0, 0, .3 * math.sin(PI * w))), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (7 if i % 2 else -7) + (.12, -.1, .08, -.11, .1)[i] * w, 0), 'LINEAR')
        show(e, f0, None)
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .045 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    L = lulu((-4.4, -1.8, 0), 0); L.marche(1, 30, (-1.85, -1.8), .4, 7); L.regard(36, .5, 1); L.pose_tete(38, -.18, 0, .3); L.bouche(44, 'oh'); L.sourcils(44, .02, 0); L.pose_tete(100, -.2, 0, .5); L.regard(100, .8, 1); L.bouche(112, 'sourire'); L.bras_pose(110, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(124, (.3, .15, .4), (2.0, .3, .5), 'BACK', 'EASE_OUT'); L.pose_tete(150, -.18, 0, .45); L.pose_tete(164, 0, .06, 0); L.regard(164, 0, 0); keys(L.root, 'rotation_euler', [(150, (0, 0, .4), 'SINE', 'EASE_IN_OUT'), (162, (0, 0, .1))])
    P = singe((4.2, -1.85, 0), 0); P.saute(26, 62, (2.05, -1.8, 0), -.3, 4, .2); P.regard(66, -.5, 1); P.pose_tete(66, -.2, 0, -.4); P.bouche(70, 'oh')
    for i, f in enumerate(range(112, fin - 12, 18)): P.saute(f, f + 13, (2.05, -1.8, 0), -.15, 1, .16, -.15)
    P.bouche(112, 'sourire'); P.bras_pose(112, (.35, .15, .5), (.35, .15, .5)); P.bras_pose(120, (2.3, .2, .5), (2.3, .2, .5))
    cam(1, 30, [(1, (-.3, -7.8, 1.6)), (fin, (.05, -7.1, 1.55))], [(1, (-.05, -.5, 1.58)), (fin, (.05, -.5, 1.5))]); return s


# ================================================================ 7. LA FÊTE COMMENCE
def victoire():
    fin = 300; s, K = monde(fin, cle=480, mats=4.4); o, W, cabs = grande_roue((-3.7, 7.6), 2.4); c, T, ch = carrousel((3.7, 4.4, 0)); poteaux()
    courant([(1, 0), (66, 0), (68, .9), (70, .2), (73, 1.1), (80, 1)], 'en'); courant([(1, 0), (84, 0), (87, 1.2), (92, 1)], 'gu'); courant([(1, 0), (96, 0), (99, 1.2), (104, 1)], 'ca'); courant([(1, 0), (106, 0), (109, 1.2), (114, 1)], 'ro'); key_light(K, [(1, 560), (60, 560), (61, 380), (84, 380), (104, 520)], 'LINEAR')
    tourne(W, cabs, [(1, 0, 'SINE'), (106, 0, 'SINE', 'EASE_IN'), (136, .18, 'LINEAR'), (fin + 2, .18 + 166 * .0094)]); galope(T, ch, 90, fin + 2, 0, [(1, 0, 'SINE'), (96, 0, 'SINE', 'EASE_IN'), (126, .5, 'LINEAR'), (fin + 2, .5 + 176 * .0262)])
    # le tableau électrique et son grand levier
    B = empty('TABLEAU', (.42, -1.45, 0)); box('tb0', (.95, .4, 1.05), (0, .1, .53), mat('cof_v', '#8c2f63', rough=.45, coat=.5, tint=.06), B, r=.04); shape('tb1', [rrect(.97, 1.07, .06), rrect(.87, .97, .05)], .05, mat('or_f', '#f2b632'), B, (0, -.11, .53), b=.004); OR = mat('or_f', '#f2b632')
    for i, l in enumerate('DENTS'): q = empty('pl', (-.32 + i * .16, -.12, .8), B); shape('p0', rrect(.14, .18, .025), .03, mat('ivoire_l', '#fff1dc', rough=.5, coat=.12), q, b=.006); text('p1', l, .14, mat('brun_l', '#7c2d12', rough=.6), (0, -.024, 0), q, depth=.003); a = ball('p2', .024, (0, -.01, .125), mat('voy%d' % i, '#4a5a4c', rough=.3, emit='#35ff4f', power=0, grain=0), q, seg=14); [key_lum(kit._M['voy%d' % i], f, v) for f, v in ((1, 0), (5 + i * 3, 0), (6 + i * 3, 5))]
    box('fente', (.09, .02, .46), (-.27, -.115, .36), mat('mot_n', '#2b2436', rough=.6), B, r=.006); LV = empty('levier', (-.27, -.09, .36), B); cyl('lv0', .028, .27, (0, 0, .135), mat('fer_m', '#8f86a3', rough=.3, metal=.7), LV, b=.006); ball('lv1', .07, (0, 0, .29), mat('lo_rouge', '#e8382f', rough=.28, coat=.9), LV); keys(LV, 'rotation_euler', [(1, (.55, 0, 0), 'SINE'), (34, (.55, 0, 0), 'SINE', 'EASE_IN'), (42, (2.3, 0, 0), 'BACK', 'EASE_OUT'), (50, (2.25, 0, 0))])
    etinc((.15, -1.75, .3), 42, 26, 3, 1.8); etinc((.15, -1.6, 1.05), 45, 16, 5, 1.6); etinc((.7, -1.6, 1.05), 47, 16, 6, 1.6)
    L = lulu((-.42, -1.75, 0), .5, 'plat', cle=False); L.regard(1, .8, -.2); L.pose_tete(1, .08, 0, .3); L.sourcils(1, 0, .15); L.bras_pose(1, (.3, .15, .4), (.3, .15, .4)); L.bras_pose(18, (.3, .2, .5), (1.0, 1.1, .3)); L.bras_pose(34, (.3, .2, .5), (1.05, 1.15, .25)); L.bras_pose(42, (.3, .2, .5), (.75, .6, .2)); keys(L.corps, 'rotation_euler', [(18, (0, 0, 0), 'SINE'), (34, (-.08, 0, 0), 'SINE'), (42, (.2, 0, 0), 'SINE'), (56, (0, 0, 0))]); L.bouche(44, 'oh'); L.pose_tete(40, .1, 0, .3); L.pose_tete(56, -.25, 0, .2); L.regard(56, 0, 1); L.sourcils(46, .025, 0)
    P = singe((1.25, -1.7, 0), -.3, 'oh'); P.regard(1, -.8, .2); P.pose_tete(1, 0, 0, -.35); P.pose_tete(44, 0, 0, -.35); P.pose_tete(56, -.25, 0, 0); P.regard(56, 0, 1)
    # plan large : on saute de joie
    for O, x, dx, h in ((L, -.95, 0, .24), (P, .95, 7, .3)):
        cut(O.root, 'location', 141, (x, -1.9, 0)); cut(O.root, 'rotation_euler', 141, (0, 0, 0)); O.bouche(120, 'sourire'); O.pose_tete(138, -.2, 0, .1); O.pose_tete(150, 0, 0, 0); O.regard(150, 0, 0); O.sourcils(142, .015, 0); O.bras_pose(140, (.4, .2, .5), (.4, .2, .5))
        for i, f in enumerate(range(146 + dx, fin - 14, 17)): O.saute(f, f + 15, (x, -1.9, 0), .22 if i % 2 else -.18, 1, h, .1); O.bras_pose(f, (2.0, .2, .5), (2.6, .2, .4)); O.bras_pose(f + 8, (2.7, .2, .4), (2.0, .2, .5))
        O.regard(200, .4, 1); O.regard(224, 0, 0)
    for ob in [B, *B.children_recursive]: show(ob, 1, 140) if ob is B else None
    for i, (p, f, col, r) in enumerate((((-2.2, 10, 7.2), 150, '#ff5a7a', 1.7), ((2.6, 11, 7.6), 172, '#5ac8ff', 1.9), ((.2, 12, 8.4), 192, '#ffd43b', 2.1), ((-4.6, 11, 7.8), 214, '#7dff8a', 1.7), ((4.8, 12, 8.0), 232, '#ff8adf', 1.9), ((-1.4, 11, 8.0), 252, '#ffd43b', 2.0), ((2.0, 11, 7.4), 266, '#ff5a7a', 1.8))): feu(p, f, col, 64, r * 1.25, i, 36, (p[0] * .8, p[1], 2.0))
    confettis(176, fin, ((-3.6, 3.6), (-3.6, .4), (4.0, 4.6)), 170, 7)
    cam(1, 35, [(1, (.05, -5.0, 1.25)), (60, (.05, -4.6, 1.2))], [(1, (.15, -1.6, .85)), (60, (.15, -1.6, .85))]); cam(61, 31, [(61, (-.4, -4.6, 1.75)), (100, (-.2, -6.2, 1.75)), (140, (.0, -7.9, 1.75))], [(61, (-.15, 1.2, 2.75)), (100, (-.1, 1.1, 2.1)), (140, (0, 1.0, 1.75))]); cam(141, 28, [(141, (.0, -7.6, 1.6)), (fin, (.1, -8.4, 1.7))], [(141, (0, .4, 2.0)), (fin, (0, .4, 2.25))]); return s


SCENES = {'poulie' if f is poulie_ else f.__name__: f for f in (intro, sens, vitesse, poulie_, levier, cremaillere, final, victoire)}
if __name__ == '__main__':
    rendre(SCENES, sys.argv[sys.argv.index('--') + 1:])
