"""Plume et la fancy-fair (15 min) : ses huit cinématiques en 3D. Même usage que atelier10_scenes.py.
Scènes : intro, outil, loupe, cc, repondre, groupe, final, victoire"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_plume import Plume, enveloppe
from persos_plan import Petit
from decor_cour import *
from decor_tri import poussiere
from tri10_suite import pop
from atelier10_scenes import rendre, confettis, etinc, vapeur
from plan_scenes import cam, vie, titre_bulle
import foire_scenes


def jeton(txt, loc, f, coul=VI, enc='#ffffff', r=.17, fin=None): return foire_scenes.jeton(txt, loc, f, coul, enc, r, fin)


def monde(fin, cle=1150, contre=520, amb=.36, ecole_=True, pig=True, fan=True, px=4.4, marelle=True, pigx=3.5):
    """Renvoie (scène, lampe principale). Lumière dorée venant de la droite."""
    s = reset(); LUM.clear(); LAMPES.clear(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#c9b6ff'), 1); b[1].default_value = amb
    ciel_matin(); cour(marelle); K = area('cle', (4.6, -6.0, 5.2), (0, -.6, .9), 2.6, cle, '#ffe0b0'); area('debouche', (-5.5, -6.5, 3.4), (0, -1, 1), 5, cle * .17, '#cdbbff'); area('contre', (-3.5, 5.0, 5.4), (0, -.6, 1), 4, contre, '#ffb7d6')
    if ecole_: ecole(); area('fac', (-1.0, 1.0, 5.6), (-3.4, 7.2, 1.6), 5, 230, '#ffd9b8')
    if pig: pigeonnier((pigx, 3.0, 0))
    for x, y, k, c in ((5.6, 7.2, 1.5, '#5fbf7f'), (8.2, 8.8, 1.8, '#74c98a'), (-9.4, 7.6, 1.6, '#5fbf7f'), (2.1, 9.6, 1.3, '#8bd19a')): arbre((x, y, 0), k, c)
    if fan:
        poteau(-px, 1.4); poteau(px, 1.4); fanions((-px, 1.4, 3.4), (px, 1.4, 3.4), 19, .22, 0, 1.0); fanions((-px, 1.4, 3.4), (-3.4, -4.4, 3.7), 9, .3, 2); fanions((px, 1.4, 3.4), (3.6, -4.4, 3.7), 9, .3, 4)
    poussiere(30, ((-5, 5), (-4, 3), (.3, 4)), fin); return s, K


def plume(loc, rz=0., hum='sourire', k=.95, fin=None):
    P = Plume(loc, rz, k); P.bouche(1, hum); P.yeux_(1); P.sourcils(1); P.regard(1); P.ailes(1, .12); P.pose_tete(1); vie(P, fin or bpy.context.scene.frame_end); return P


def arc(o, f0, f1, a, b, h=.6, r0=(0, 0, 0), r1=(0, 0, 0), pas=2):
    """Vol en cloche de a à b."""
    a, b = Vector(a), Vector(b); f = f0
    while True:
        u = (f - f0) / (f1 - f0); key(o, 'location', f, a.lerp(b, u) + Vector((0, 0, 4 * h * u * (1 - u))), 'LINEAR')
        if f == f1: break
        f = min(f + pas, f1)
    key(o, 'rotation_euler', f0, r0, 'LINEAR'); key(o, 'rotation_euler', f1, r1, 'LINEAR')


def flotte(o, f0, fin, amp=.035, ph=0):
    """Léger balancement vertical d'un objet posé à sa place."""
    p = Vector(o.location)
    for n, f in enumerate(range(f0, fin + 30, 24)): key(o, 'location', f, p + Vector((0, 0, amp if (n + ph) % 2 else (0 if n == 0 else -amp))), 'SINE', 'EASE_IN_OUT')


# ---------------------------------------------------------------- les outils numériques, en jouets
def ic(loc, rz=0., k=1.): e = empty('IC', loc); g = empty('ic', (0, 0, 0), e, (0, 0, rz)); g.scale = (k,) * 3; return e, g


def ordi(loc, rz=0., k=1.):
    e, g = ic(loc, rz, k); C = mat('or_c', '#56607e', rough=.35, metal=.5, coat=.3); box('o1', (.8, .5, .045), (0, -.12, -.24), C, g, r=.02); box('o2', (.6, .2, .01), (0, -.1, -.215), mat('or_t', '#262b40', rough=.6), g, r=.004); q = empty('oe', (0, .12, -.22), g, (-.16, 0, 0)); box('o3', (.8, .04, .54), (0, 0, .27), C, q, r=.025); shape('o4', rrect(.72, .45, .02), .01, mat('ecr_b', '#efeaff', rough=.5, emit='#e6deff', power=.35), q, (0, -.024, .275), b=.002); enveloppe(q, (0, -.04, .26), VI, .85); return e


def bulles(loc, rz=0., k=1.):
    e, g = ic(loc, rz, k); W = mat('blanc', '#f4fbf8', rough=.5)
    for x, z, c, sg, w in ((-.1, .13, '#339af0', -1, .56), (.12, -.17, '#ff6bb0', 1, .52)):
        m = mat('bu' + c, c, rough=.42, coat=.3, tint=.03); q = empty('b', (x, -.04 * sg, z), g); shape('b1', rrect(w, .3, .11), .09, m, q, b=.03); shape('b2', [(sg * .06, -.1), (sg * .2, -.1), (sg * .21, -.27)], .08, m, q, b=.02); [ball('b3', .033, (i * .12, -.08, 0), W, q, (1, .5, 1), seg=16) for i in (-1, 0, 1)]
    return e


def doc(loc, rz=0., k=1.):
    e, g = ic(loc, rz, k); shape('d0', [(-.26, -.35), (.26, -.35), (.26, .2), (.11, .35), (-.26, .35)], .05, mat('pap_e', '#fffdf6', rough=.6, tint=.03), g, b=.015); shape('d1', [(.11, .35), (.11, .2), (.26, .2)], .02, mat('d_coin', '#a5d8ff', rough=.5), g, (0, -.045, 0), b=.004)
    for i, (w, c) in enumerate(((.3, '#4dabf7'), (.36, '#c3cbe0'), (.4, '#c3cbe0'), (.28, '#c3cbe0'))): barre(g, -.2, .2 - i * .12, w, c, .05, -.046)
    for x, z, c in ((.12, -.06, '#e64980'), (-.02, -.24, '#12b886')): shape('d2', [(0, 0), (0, -.17), (.04, -.13), (.07, -.19), (.1, -.175), (.07, -.115), (.125, -.115)], .02, mat('cur' + c, c, rough=.4, coat=.4), g, (x, -.08, z + .04), b=.006)
    return e


def tel(loc, rz=0., k=1.):
    e, g = ic(loc, rz, k); shape('t0', rrect(.38, .72, .07), .05, mat('fen_c', '#33195f', rough=.35, coat=.5), g, b=.016); shape('t1', rrect(.33, .6, .03), .01, mat('tel_e', '#74c0fc', rough=.4, emit='#74c0fc', power=.35), g, (0, -.043, .0), b=.002)
    for i in range(6): shape('t2', rrect(.075, .075, .02), .01, mat('app%d' % i, ('#ff6b6b', '#ffd43b', '#51cf66', '#f783ac', '#ffffff', '#845ef7')[i], rough=.5), g, (-.1 + (i % 3) * .1, -.053, .14 - (i // 3) * .12), b=.004)
    cyl('t3', .08, .03, (.19, -.05, .35), mat('dr_r', '#f03e3e', rough=.4, coat=.6), g, 'Y', b=.008); text('t4', '1', .11, mat('blanc', '#f4fbf8', rough=.5), (.19, -.068, .35), g, depth=.002); return e


def nuage_ic(loc, rz=0., k=1.):
    e, g = ic(loc, rz, k); m = mat('nua_i', '#ffffff', rough=.55, coat=.2)
    for x, z, r in ((-.27, -.08, .16), (-.1, .06, .22), (.13, .04, .2), (.3, -.08, .15), (.02, -.09, .17)): ball('n', r, (x, 0, z), m, g, (1, .62, .95), seg=32)
    shape('nf', [(0, .15), (.14, 0), (.055, 0), (.055, -.16), (-.055, -.16), (-.055, 0), (-.14, 0)], .04, mat('nf_b', '#1c7ed6', rough=.4, coat=.4), g, (.02, -.17, -.0), b=.012); return e


def mail_ic(loc, rz=0., k=1.): e, g = ic(loc, rz, k); enveloppe(g, (0, 0, 0), VI, 1.6); return e


def tombe(o, f, z=2.6, d=16):
    """Descend du ciel et rebondit à sa place."""
    p = Vector(o.location); keys(o, 'location', [(0, p + Vector((0, 0, z)), 'CONSTANT'), (f, p + Vector((0, 0, z)), 'SINE', 'EASE_IN'), (f + d * .55, p, 'SINE', 'EASE_OUT'), (f + d * .75, p + Vector((0, 0, .14)), 'SINE', 'EASE_IN'), (f + d, p)]); show(o, f, None)


# ================================================================ 0. LE COURRIER A CHANGÉ
def intro():
    fin = 300; s, K = monde(fin); boite_magique((-3.7, 2.1, 0), .9); P = plume((5, 1.5, 3.3), 0, 'sourire'); P.vole([(1, (5.4, 1.0, 3.3)), (34, (1.6, .9, 2.55)), (62, (-1.3, .2, 2.3)), (92, (0, -1.3, 0))], rz=.05)
    C = (VI, '#e8590c', '#1c7ed6', '#2f9e44', '#e64980', '#6f42c1', '#e8590c'); q = [(-1.35, -1.25), (-.75, -2.15), (.85, -2.2), (1.4, -1.35), (-1.85, -2.0), (1.95, -2.05), (.1, -2.45)]
    for i, (x, y) in enumerate(q):
        e = enveloppe(None, (0, 0, 0), C[i], .95); f0 = 88 + i * 3; a = (-.2, -1.5, .45); b = (x, y, .035); arc(e, f0, f0 + 20, a, b, .75, (0, 0, 0), (PI / 2 * 3, 0, (-.5, .35, -.3, .6, .2, -.45, .1)[i])); show(e, f0, None); r = tuple(e.rotation_euler); keys(e, 'location', [(f0 + 23, (x * 1.03, y, .12), 'SINE'), (f0 + 26, (x * 1.05, y, .035))])
    # les outils numériques apparaissent
    I = [ordi((-1.7, -.7, 1.62), .22, 1.1), bulles((-.85, -.5, 2.38), .1, 1.05), doc((.95, -.5, 2.38), -.1, 1.0), tel((1.75, -.7, 1.62), -.25, 1.15)]
    for i, e in enumerate(I): f = 136 + i * 13; pop(e, f, 1.0, 10); flotte(e, f + 10, fin, .04, i)
    pig = [x for x in bpy.data.objects if x.name.startswith('PIGEONNIER')][0]; ondes(pig, (0, 0, 3.95), 128, fin, VI)
    P.bouche(1, 'sourire'); P.bouche(96, 'oh'); P.sourcils(96, .02, -.2); P.pose_tete(92, 0, 0, 0); P.pose_tete(102, .42, 0, -.3); P.regard(102, -.4, -1); P.pose_tete(116, .42, 0, .35); P.regard(116, .4, -1); P.pose_tete(130, .1, 0, 0)
    for i, (x, z) in enumerate(((-1, .5), (-.6, 1), (.6, 1), (1, .5))): f = 138 + i * 13; P.pose_tete(f + 5, -.12 - .1 * (z > .8), 0, .55 * x); P.regard(f + 3, x, z)
    P.ailes(140, .12); P.ailes(146, .9, 0); P.ailes(184, .8, 0); P.ailes(196, .12); P.pose_tete(200, .02, .12, 0); P.regard(200, 0, 0); P.bouche(204, 'triste'); P.sourcils(204, .01, -.38); P.pose_tete(228, .02, -.12, 0); P.ailes(212, .12); P.ailes(222, .95, 0, .2); P.ailes(246, .95, 0, .2); P.ailes(258, .12); P.pose_tete(262, .0, .06, 0)
    jeton('?', (-.68, -1.5, 1.42), 206, r=.15); jeton('?', (.7, -1.5, 1.5), 214, '#ffffff', VF, r=.13)
    cam(1, 30, [(1, (.4, -8.0, 1.7)), (108, (0, -6.9, 1.6))], [(1, (.5, 0, 2.0)), (60, (-.1, 0, 1.75)), (108, (0, -.8, 1.25))]); cam(109, 32, [(109, (0, -6.4, 1.75)), (196, (0, -6.0, 1.5))], [(109, (0, -1.0, 1.1)), (196, (0, -.9, 1.35))]); cam(197, 35, [(197, (.05, -6.5, 1.4)), (fin, (0, -6.0, 1.35))], [(197, (0, -1, 1.32)), (fin, (0, -1, 1.27))]); return s


# ================================================================ 1. LE BON OUTIL
def panonceau(x, y, l1, l2, w=1.7, h=.84):
    """Pancarte à deux lignes plantée au sol ; renvoie son repère (au sol)."""
    e = empty('PANO', (x, y, 0)); g = empty('pg', (0, 0, 1.02), e); carte(g, w, h, '#ffffff', VF, .1, .06); text('p1', l1, .27, mat('enc_n', NUIT, rough=.6), (0, -.05, .16), g, depth=.002, squeeze=.92); text('p2', l2, .27, mat('enc_v', '#5f3dc4', rough=.6), (0, -.05, -.17), g, depth=.002, squeeze=.92); box('pp', (.09, .07, .66), (0, .02, .32), mat('pot_v', '#7a55d6', rough=.4, coat=.6, tint=.05), e, r=.015); cyl('pq', .2, .05, (0, .02, .025), mat('pot_p', '#4a2f94', rough=.5), e, b=.015); return e


def outil():
    fin = 228; s, K = monde(fin, marelle=False, pig=False); F = (tel, mail_ic, bulles, doc, nuage_ic); X = (-2.3, -1.22, -.1, 1.0, 2.1)
    for i, g in enumerate(F): e = g((X[i], -.35, 2.36), 0, .98); f = 12 + i * 8; tombe(e, f, 2.2, 18); flotte(e, f + 18, fin, .045, i)
    for i, (a, b) in enumerate((('Tu rates le bus :', 'préviens vite !'), ('Envoie ton travail', 'à la prof'), ('Écrivez un texte', 'à plusieurs'))):
        x = -1.95 + i * 1.85; e = panonceau(x, -.75, a, b); f = 62 + i * 11; keys(e, 'location', [(0, (x, -.75, -1.7), 'CONSTANT'), (f, (x, -.75, -1.7), 'BACK', 'EASE_OUT'), (f + 13, (x, -.75, 0))]); show(e, f, None); vapeur((x, -1.0, .05), f + 4, 3, .1, i, .1); jeton('?', (x, -.85, 1.68), 112 + i * 7, r=.155)
    P = plume((5.2, -1.0, 2.6), 0, 'sourire'); P.vole([(40, (5.4, -.9, 2.7)), (64, (3.9, -1.2, 1.5)), (84, (3.02, -1.45, 0))], rz=-.35); key(P.root, 'location', 1, (5.4, -.9, 2.7), 'CONSTANT')
    P.regard(90, -1, .6); P.pose_tete(92, -.1, 0, -.4); P.pose_tete(112, -.1, 0, -.4); P.bouche(108, 'plat'); P.sourcils(108, .012, .12); P.regard(126, -1, -.2); P.pose_tete(126, .08, 0, -.45); P.ailes(118, .12); P.bras_pose(132, None, (.5, 1.1, 2.0)); P.bras_pose(176, None, (.5, 1.1, 2.0)); P.pose_tete(146, -.04, .18, -.3); P.pose_tete(166, -.04, -.1, -.3); P.bouche(170, 'oh'); P.pose_tete(182, 0, .1, .12); P.regard(182, 0, 0); P.sourcils(182, .015, -.1)
    cam(1, 30, [(1, (0, -7.6, 1.8)), (fin, (.34, -7.2, 1.6))], [(1, (-.1, 0, 1.75)), (60, (-.05, 0, 1.62)), (fin, (.36, 0, 1.55))]); return s


# ================================================================ 2. LE COURRIEL À LA LOUPE
def loupe_():
    fin = 228; s, K = monde(fin, marelle=False, pigx=4.6); W, H = 3.7, 2.5; e = fenetre((-.75, .25, 1.72), W, H, 'Boîte de réception'); x0, z0 = -W / 2 + .62, H / 2 - .58
    # une enveloppe arrive et s'ouvre dans l'écran
    v = enveloppe(None, (0, 0, 0), VI, 1.5); arc(v, 4, 34, (-5.2, -1.4, 2.6), (-.75, -.35, 1.75), .4, (.3, -.6, 1.2), (0, 0, 0)); keys(v, 'scale', [(0, (1.5,) * 3, 'CONSTANT'), (34, (1.5,) * 3, 'BACK', 'EASE_IN'), (44, (.001,) * 3, 'CONSTANT')]); etinc((-.75, -.4, 1.75), 42, 16, 4, 1.4)
    def appar(o, f): keys(o, 'scale', [(0, (.0001, 1, 1), 'CONSTANT'), (f, (.0001, 1, 1), 'SINE', 'EASE_OUT'), (f + 9, (1, 1, 1))])
    def ligne(z, x, w, f, coul='#d0c8ea', h=.085): g = empty('lg', (x, 0, z), e); barre(g, 0, 0, w, coul, h); appar(g, f)
    av = avatar(e, 'L', VI, (x0 + .22, -.085, z0), .13); pop(av, 48); ligne(z0, x0 + .45, 1.15, 50, '#a996e6'); ligne(z0 - .33, x0 + .08, 1.5, 57); ligne(z0 - .66, x0 + .08, 1.9, 64, '#a996e6')
    for i, z in enumerate((-.165, -.495, -.825)): g = empty('sep', (-W / 2 + .08, 0, z0 + z), e); shape('se', rrect(W - .16, .014, .006, 3), .008, mat('sep_l', '#e2dcf5', rough=.6), g, ((W - .16) / 2, -.052, 0), b=.001); appar(g, 48 + i * 7)
    for i, w in enumerate((2.95, 3.05, 2.2)): ligne(z0 - 1.02 - i * .19, x0 - .2, w, 74 + i * 5, '#dcd6ec', .07)
    g = empty('pj', (x0 + .5, -.06, z0 - 1.66), e); shape('pj0', rrect(1.35, .25, .06), .02, mat('pj_f', '#e6dcff', rough=.5), g, b=.004); shape('pj1', [rrect(1.35, .25, .06), rrect(1.31, .21, .045)], .012, mat('pj_b', VI, rough=.5), g, (0, -.014, 0), b=.002); tube('trb', [(-.47, -.03, .05), (-.47, -.03, -.05), (-.5, -.03, -.08), (-.55, -.03, -.08), (-.58, -.03, -.05), (-.58, -.03, .06), (-.555, -.03, .085), (-.525, -.03, .085), (-.505, -.03, .06), (-.505, -.03, -.03)], .011, mat('pj_b', VI, rough=.5), g); barre(g, -.36, 0, .8, '#a996e6', .07, -.022); pop(g, 90, 1, 9)
    for i, z in enumerate((z0, z0 - .33, z0 - .66, z0 - 1.12, z0 - 1.66)): jeton('?', (-.75 - W / 2 + .27 if i < 4 else -.75 + x0 + 1.42, .08, 1.72 + z), 104 + i * 8, r=.125)
    # Plume tient la grande loupe
    P = plume((4.8, -1.2, 2.2), 0); P.vole([(28, (5.0, -1.0, 2.4)), (50, (3.2, -.8, 1.1)), (66, (1.75, -.72, 0))], rz=-.25); YL = -1.06; key(P.root, 'location', 1, (5.0, -1.0, 2.4), 'CONSTANT')
    L = empty('LOUPE', (0, 0, 0)); OR = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); tube('lc', [(.4 * math.cos(2 * PI * i / 48), 0, .4 * math.sin(2 * PI * i / 48)) for i in range(48)], .038, OR, L, closed=True); cyl('lv', .39, .012, (0, 0, 0), mat('lv_', '#dff1ff', rough=.05, coat=1, alpha=.2, grain=0), L, 'Y', b=0).visible_shadow = False
    BO = mat('lm_b', '#c2410c', rough=.4, coat=.6, tint=.08); cyl('lm1', .05, .14, (.46, 0, 0), OR, L, 'X'); LM = empty('lm_t', (.5, 0, 0), L); cyl('lm2', .034, 1.0, (.5, 0, 0), BO, LM, 'X', b=0); LB = empty('lm_b', (1.5, 0, 0), L); cyl('lm3', .042, .1, (0, 0, 0), OR, LB, 'X')      # manche télescopique : il s'arrête dans l'aile de Plume
    pos = [(74, (.1, YL, 1.35)), (92, (.0, YL, 1.5)), (114, (-.62, YL, 2.17)), (136, (-.72, YL, 1.98)), (156, (-.35, YL, 1.5)), (180, (.06, YL, 1.46)), (fin, (.0, YL, 1.48))]; keys(L, 'location', [(0, (.1, YL, 1.35), 'CONSTANT')] + [(f, p, 'SINE', 'EASE_IN_OUT') for f, p in pos]); show(L, 68, None); pop(L, 68, 1, 8)
    for f in range(66, fin + 1, 2): p = eval_at(L, 'location', f); lg = math.hypot(.52 - p[2], 1.6 - p[0]) + .12; key(L, 'rotation_euler', f, (0, -math.atan2(.52 - p[2], 1.6 - p[0]), 0), 'LINEAR'); key(LM, 'scale', f, (lg - .5, 1, 1), 'LINEAR'); key(LB, 'location', f, (lg, 0, 0), 'LINEAR')
    P.regard(74, -1, .3); P.pose_tete(76, -.05, 0, -.5); P.bouche(74, 'plat'); P.sourcils(80, .0, .15); P.ailes(66, .12); P.bras_pose(76, (.12, .95, .5), (.12, .8, .6)); [P.bras_pose(f, (.12, a, .5), (.12, a - .2, .6)) for f, a in ((92, .95), (114, 1.05), (136, 1.02), (156, .92), (180, .88), (fin, .88))]; P.bouche(118, 'oh'); P.sourcils(118, .02, -.1); P.pose_tete(110, -.22, 0, -.5); P.pose_tete(140, -.18, 0, -.5); P.pose_tete(158, .0, .1, -.5); P.pose_tete(188, 0, .08, .05); P.regard(188, 0, 0); P.bouche(188, 'plat')
    cam(1, 31, [(1, (.1, -7.0, 1.8)), (60, (.1, -6.7, 1.7)), (fin, (.2, -6.2, 1.62))], [(1, (0, 0, 1.75)), (60, (.05, 0, 1.6)), (fin, (.12, 0, 1.55))]); return s


# ================================================================ 3. À, CC OU CCI
def bac(titre, x, y):
    """Bac à courrier ouvert avec son étiquette."""
    e = empty('BAC', (x, y, 0)); V = mat('bac_v', '#6741d9', rough=.42, coat=.5, tint=.06); F = mat('bac_f', '#4a2f94', rough=.5); w, d, h = 1.2, .62, .62
    for b, l in (((w, .05, h), (0, -d / 2, h / 2)), ((w, .05, h), (0, d / 2, h / 2)), ((.05, d, h), (-w / 2, 0, h / 2)), ((.05, d, h), (w / 2, 0, h / 2))): box('ba', b, l, V, e, r=.018)
    box('bf', (w - .04, d - .04, .04), (0, 0, .05), F, e, r=0); [box('bb', (w + .08, .08, .06), (0, y_, h), F, e, r=.02) for y_ in (-d / 2, d / 2)]; g = empty('et', (0, -d / 2 - .035, h / 2 - .01), e); shape('e0', rrect(.68, .4, .07), .02, mat('blanc', '#f4fbf8', rough=.5), g, b=.006); text('e1', titre, .33, mat('enc_v2', VF, rough=.6), (0, -.02, 0), g, depth=.003); return e


def cc():
    fin = 228; s, K = monde(fin, marelle=False, pig=False)
    # l'affiche
    A = empty('AFFICHE', (2.8, .1, 1.45)); keys(A, 'location', [(0, (5.6, .1, 1.45), 'CONSTANT'), (8, (5.6, .1, 1.45), 'BACK', 'EASE_OUT'), (28, (2.8, .1, 1.45))]); keys(A, 'rotation_euler', [(8, (0, .3, -.2), 'SINE'), (28, (0, .05, -.22))]); carte(A, 1.25, 1.75, '#ffffff', NUIT, .05, .05); shape('af1', rrect(1.09, .72, .04), .02, mat('af_r', '#e64980', rough=.5), A, (0, -.04, .42), b=.004); W = mat('blanc', '#f4fbf8', rough=.5); text('af2', 'FANCY', .38, W, (0, -.058, .56), A, depth=.003); text('af3', 'FAIR', .38, W, (0, -.058, .29), A, depth=.003); text('af4', '13 juin', .34, mat('enc_n', NUIT, rough=.6), (0, -.04, -.12), A, depth=.002)
    for i, (w, c) in enumerate(((.8, '#ffd43b'), (.62, '#d0c8ea'), (.72, '#d0c8ea'))): barre(A, -w / 2, -.36 - i * .16, w, c, .08, -.04)
    [box('ap', (.08, .06, .62), (x, .03, -1.16), mat('pot_v', '#7a55d6', rough=.4, coat=.6, tint=.05), A, r=.015) for x in (-.4, .4)]
    # les cinq contacts
    Q = (('L', 'Mme\nLambert', VI), ('D', 'M.\nDiallo', '#1c7ed6'), ('P', 'Papa\nde Léa', '#2f9e44'), ('S', 'Maman\nde Sami', '#e8590c'), ('K', 'Kevin', '#7a8496'))
    for i, (l, n, c) in enumerate(Q):
        x = -2.25 + i * .9; e = empty('CT', (x, -.3, 2.36)); avatar(e, l, c, (0, 0, .1), .24); g = empty('nm', (0, -.02, -.41), e); shape('n0', rrect(.8, .5, .1), .03, W, g, b=.01); text('n1', n, .225, mat('enc_n', NUIT, rough=.6), (0, -.028, .0 if '\n' in n else 0), g, depth=.002, squeeze=.95); f = 30 + i * 8; pop(e, f, 1, 9); flotte(e, f + 9, fin, .035, i)
    for i, t in enumerate(('À', 'Cc', 'Cci')):
        x = -1.36 + i * 1.46; b = bac(t, x, -.9); f = 78 + i * 9; keys(b, 'location', [(0, (x, -.9, 3.6), 'CONSTANT'), (f, (x, -.9, 3.6), 'SINE', 'EASE_IN'), (f + 9, (x, -.9, 0), 'SINE', 'EASE_OUT'), (f + 12, (x, -.9, .1), 'SINE', 'EASE_IN'), (f + 15, (x, -.9, 0))]); show(b, f, None); vapeur((x, -1.3, .05), f + 9, 4, .1, i, .1); jeton('?', (x, -.95, 1.05), 122 + i * 8, r=.15)
    P = plume((-5.0, -1.4, 2.4), 0); P.vole([(1, (-5.4, -1.2, 2.5)), (22, (-3.9, -1.4, 1.2)), (40, (-2.72, -1.5, 0))], rz=.35); v = enveloppe(P.bras[1][2], (.03, -.1, -.12), '#e64980', .8, (PI / 2 + .3, 0, 0)); show(v, 36, None)
    P.regard(46, 1, .8); P.pose_tete(48, -.18, 0, .5); P.ailes(48, .12); P.bras_pose(60, (.2, .1, .2), (.35, 1.0, .7)); P.bouche(84, 'oh'); P.sourcils(84, .02, -.15); P.pose_tete(80, -.1, 0, .45); P.pose_tete(92, .1, 0, .5); P.regard(92, 1, -.3); P.saute(86, 95, (-2.72, -1.5, 0), .35, 1, .16, .35); P.bouche(112, 'plat'); P.pose_tete(140, .05, .2, .45); P.pose_tete(162, .05, -.1, .45); P.sourcils(130, .01, .12); P.pose_tete(180, 0, .08, -.02); P.regard(180, 0, 0); P.bouche(182, 'oh'); P.bras_pose(150, (.2, .1, .2), (.35, 1.0, .7)); P.bras_pose(182, (.2, .1, .2), (.55, 1.05, .6))
    cam(1, 30, [(1, (0, -7.5, 1.7)), (fin, (-.12, -6.9, 1.6))], [(1, (-.1, 0, 1.6)), (fin, (-.12, 0, 1.3))]); return s


# ================================================================ 4. RÉPONDRE OU TRANSFÉRER
def repondre():
    fin = 228; s, K = monde(fin, marelle=False, pig=False, ecole_=True); e = fenetre((0, .75, 2.18), 4.3, 1.62, 'Boîte de réception'); g = empty('msg', (0, -.06, -.17), e); keys(g, 'location', [(0, (0, -.06, -.17), 'CONSTANT')]); shape('m0', rrect(3.95, 1.02, .09), .03, mat('msg_f', '#ece4ff', rough=.55), g, b=.006); shape('m1', [rrect(3.95, 1.02, .09), rrect(3.89, .96, .075)], .02, mat('pj_b', VI, rough=.5), g, (0, -.018, 0), b=.002)
    avatar(g, 'L', VI, (-1.62, -.04, .2), .19); N = mat('enc_n', NUIT, rough=.6)
    def gauche(t, z, taille, m): o = text('mt', t, taille, m, (-1.33, -.034, z), g, depth=.002); o.data.align_x = 'LEFT'; return o
    gauche('Mme Lambert', .32, .29, N); gauche('Fancy-fair : qui tient quel stand ?', .05, .29, mat('enc_v', '#5f3dc4', rough=.6)); barre(g, -1.33, -.18, 2.9, '#c5b5f2', .07, -.03); barre(g, -1.33, -.33, 2.1, '#c5b5f2', .07, -.03); pop(g, 26, 1, 12); etinc((1.9, .4, 2.9), 26, 10, 3, 1.2)
    X = (-1.92, 0, 1.92); BT = []
    for i, (t, a) in enumerate((('Répondre', '↩'), ('Répondre à tous', '↩↩'), ('Transférer', '↪'))):
        b = empty('BT', (X[i], -1.05, 0)); q = empty('bq', (0, 0, .36), b); m = mat('bt%d' % i, '#7048e8', rough=.4, coat=.55, emit='#8f6bff', power=.0, tint=.03); shape('b0', rrect(1.78, .52, .24), .62, m, q, b=.04); box('bs', (1.66, .6, .14), (0, 0, .05), mat('pot_p', '#4a2f94', rough=.5), b, r=.05); W = mat('blanc', '#f4fbf8', rough=.5)
        o = text('ar', a, .4, W, (-.68 + (.02 if i == 1 else 0), -.355, .01), q, font='C:/Windows/Fonts/seguisym.ttf', depth=.004, squeeze=.8 if i == 1 else 1); text('bt', t, .29, W, (.14, -.355, .0), q, depth=.003, squeeze=1 if i != 1 else .92); f = 44 + i * 7; pop(b, f, 1, 10); BT.append((q, m))
    P = plume((-5.4, -1.0, 2.4), 0); P.vole([(56, (-5.6, -.9, 2.6)), (72, (-3.6, -1.0, 1.9)), (92, (X[0], -1.1, .66))], rz=.1); key(P.root, 'location', 1, (-5.6, -.9, 2.6), 'CONSTANT')
    P.saute(108, 124, (X[1], -1.1, .66), .05, 1, .5, .5); P.saute(140, 156, (X[2], -1.1, .66), -.05, 1, .5, .5); P.saute(174, 190, (X[1], -1.1, .66), 0, 1, .5, -.5)
    T = {0: [(90, 108)], 1: [(123, 141), (189, fin)], 2: [(155, 175)]}
    for i, L in T.items():
        q, m = BT[i]; e_ = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; k = [(0, 0)]
        for a, b in L: keys(q, 'location', [(a, (0, 0, .36), 'SINE', 'EASE_OUT'), (a + 3, (0, 0, .29), 'SINE'), (b, (0, 0, .29), 'SINE', 'EASE_OUT'), (b + 6, (0, 0, .36))]); c = min(b, 200); k += [(a, 0), (a + 3, .55), (c, .55), (c + 5, 0)]      # à la fin, aucun bouton ne reste allumé : Plume hésite
        for f, v in k: e_.default_value = v; e_.keyframe_insert('default_value', frame=f)
    for a, b, i in ((92, 108, 0), (124, 140, 1), (156, 174, 2), (190, fin, 1)): keys(P.root, 'location', [(a + 1, (X[i], -1.1, .59), 'SINE'), (b, (X[i], -1.1, .59), 'LINEAR')])
    for f, h in ((98, 'plat'), (110, 'oh'), (126, 'plat'), (142, 'oh'), (158, 'plat'), (176, 'oh'), (194, 'plat')): P.bouche(f, h)
    P.regard(98, .6, .6); P.pose_tete(100, -.1, .12, .2); P.pose_tete(130, .3, 0, .0); P.regard(130, 0, -1); P.pose_tete(140, 0, 0, .3); P.pose_tete(162, .1, -.12, -.3); P.regard(162, -.8, 0); P.pose_tete(196, 0, .14, 0); P.regard(196, 0, 0); P.sourcils(98, .01, .1); P.sourcils(196, .015, -.2); P.ailes(196, .12); P.ailes(206, .85, 0, .2); P.ailes(fin, .8, 0, .2)
    jeton('?', (.72, -1.25, 1.45), 200, r=.16)
    cam(1, 30, [(1, (0, -7.4, 1.9)), (fin, (0, -6.7, 1.7))], [(1, (0, 0, 1.7)), (fin, (0, 0, 1.34))]); return s


# ================================================================ 5. LE GROUPE DE CLASSE
def humeur(P, loc, coul='#ffd43b', mode='fache', r=.13):
    """Petite frimousse ronde."""
    e = empty('HU', loc, P); ball('h0', r, (0, 0, 0), mat('hu' + coul, coul, rough=.4, coat=.4), e, (1, .45, 1), seg=32); N = mat('p_oeil', '#1d1712', rough=.15, coat=1); k = r / .13; y = -.058 * k
    for x in (-1, 1): ball('h1', .016 * k, (x * .045 * k, y, .012 * k), N, e, (1, .5, 1.3), seg=12); tube('h2', [(x * .075 * k, y + .008, .062 * k), (x * .025 * k, y - .004, .036 * k)], .009 * k, N, e) if mode == 'fache' else None
    tube('h3', [(-.045 * k, y + .006, -.06 * k), (0, y - .004, (-.04 if mode == 'fache' else -.075) * k), (.045 * k, y + .006, -.06 * k)], .009 * k, N, e); return e


def groupe():
    fin = 228; s, K = monde(fin, marelle=False, pigx=4.7); Z = 1.55; T = empty('TEL', (0, 0, 0)); g = empty('tg', (0, -.2, Z), T); W, H = 1.95, 3.0; shape('t0', rrect(W, H, .24), .16, mat('fen_c', '#33195f', rough=.35, coat=.5), g, b=.03); shape('t1', rrect(W - .16, H - .42, .06), .02, mat('tel_f', '#f6f2ff', rough=.55, emit='#f6f4ff', power=.12), g, (0, -.108, .02), b=.004); shape('t2', rrect(W - .16, .34, .05), .02, mat('fen_t', VI, rough=.45, coat=.3), g, (0, -.122, H / 2 - .36), b=.004); text('t3', 'Groupe de la 1C', .28, mat('blanc', '#f4fbf8', rough=.5), (0, -.138, H / 2 - .36), g, depth=.002); shape('t4', rrect(.4, .05, .024), .02, mat('or_c', '#56607e', rough=.35, metal=.5, coat=.3), g, (0, -.108, H / 2 - .1), b=.003)
    keys(T, 'location', [(1, (0, 0, 4.2), 'SINE', 'EASE_IN'), (14, (0, 0, 0), 'SINE', 'EASE_OUT'), (18, (0, 0, .16), 'SINE', 'EASE_IN'), (22, (0, 0, 0))]); [vapeur((x, -.5, .05), 14, 4, x * .3, 3 + i, .13) for i, x in enumerate((-.7, 0, .7))]
    C = ('#e64980', '#1c7ed6', '#2f9e44', '#e8590c', '#ae3ec9'); M = ('NUL !', '???', 'STOP !', '#@!', '!!!')
    for i, (c, m) in enumerate(zip(C, M)):
        L = i % 2 == 0; z = .78 - i * .43; e = empty('BU', (-.16 if L else .2, -.16, z), g); shape('bu', rrect(1.12, .33, .12), .05, mat('blanc' if L else 'bu_l', '#f4fbf8' if L else '#e3d7ff', rough=.5), e, b=.012); shape('bu2', [rrect(1.13, .34, .125), rrect(1.07, .28, .1)], .02, mat('cb' + c, c, rough=.45), e, (0, -.034, 0), b=.003); text('bu3', m, .27, mat('cb' + c, c, rough=.45), (.12 if L else -.12, -.04, 0), e, depth=.003); humeur(e, (-.42 if L else .42, -.05, 0), ('#ffa94d', '#ffd43b', '#ff6b6b', '#ff8787', '#ff6b6b')[i], 'fache', .115); f = 36 + i * 15; pop(e, f, 1, 8); keys(g, 'rotation_euler', [(f, (0, 0, 0), 'SINE'), (f + 2, (0, .03 if L else -.03, 0), 'SINE'), (f + 5, (0, -.02 if L else .02, 0), 'SINE'), (f + 8, (0, 0, 0), 'SINE')])
    P = plume((-2.05, -1.35, 0), .35, 'sourire'); P.regard(20, .9, .6); P.pose_tete(16, 0, 0, .1); P.pose_tete(24, -.15, 0, .4); P.bouche(16, 'oh')
    P.bouche(44, 'plat'); P.bouche(60, 'triste'); P.sourcils(44, .01, -.2); P.sourcils(66, .012, -.4)
    for i in range(5): f = 38 + i * 15; keys(P.corps, 'rotation_euler', [(f - 2, (-.03 * i, 0, 0), 'SINE'), (f + 3, (-.03 * i - .16, 0, 0), 'SINE', 'EASE_OUT'), (f + 11, (-.03 * (i + 1), 0, 0), 'SINE')])
    keys(P.corps, 'rotation_euler', [(128, (-.12, 0, 0), 'SINE'), (138, (0, 0, 0))]); P.ailes(70, .12); P.bras_pose(82, (.55, .9, 2.2), (.55, .9, 2.2)); P.bras_pose(122, (.55, .9, 2.2), (.55, .9, 2.2)); P.ailes(136, .12); P.pose_tete(90, .15, 0, .3); P.pose_tete(120, .15, 0, .3)
    # le badge de modérateur descend du ciel
    S = empty('BADGE', (2.0, -.8, 1.85)); BV = mat('bad_v', VI, rough=.35, coat=.6, tint=.05); BO = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); ec = lambda k: [(0, .52 * k), (.42 * k, .37 * k), (.42 * k, .02 * k), (.36 * k, -.2 * k), (.22 * k, -.38 * k), (0, -.52 * k), (-.22 * k, -.38 * k), (-.36 * k, -.2 * k), (-.42 * k, .02 * k), (-.42 * k, .37 * k)]; sp = empty('bs', (0, 0, 0), S); shape('b0', ec(1.1), .1, BO, sp, b=.03); shape('b1', ec(.96), .1, BV, sp, (0, -.03, 0), b=.02); et = [((.3 if i % 2 == 0 else .13) * math.sin(PI * i / 5), (.3 if i % 2 == 0 else .13) * math.cos(PI * i / 5)) for i in range(10)]; shape('b2', et, .06, mat('v_badge', '#ffd43b', rough=.25, coat=.9), sp, (0, -.1, .03), b=.02)
    keys(S, 'location', [(0, (2.0, -.8, 4.8), 'CONSTANT'), (116, (2.0, -.8, 4.8), 'SINE', 'EASE_OUT'), (142, (2.0, -.8, 1.85), 'SINE')]); keys(sp, 'rotation_euler', [(116, (0, 0, -PI * 2), 'SINE', 'EASE_OUT'), (146, (0, 0, 0), 'SINE')]); show(S, 116, None); flotte(S, 144, fin, .04); etinc((2.0, -1.0, 1.9), 143, 24, 6, 1.6); sl = spot('sb', (2.6, -3.4, 4.4), (2.0, -.8, 1.8), 0, 30, .7, '#ffe6a0', .3); key_light(sl, [(116, 0), (142, 420)])
    titre_bulle('Modérateur', 1.5, .4, (2.0, -.95, 1.02), 152, .33, '#ffffff', VF)
    P.regard(128, 1, .9); P.pose_tete(132, -.2, 0, .55); P.bouche(130, 'oh'); P.sourcils(130, .02, -.1); P.bouche(158, 'sourire'); P.saute(158, 170, (-2.05, -1.35, 0), .35, 1, .2, .35); P.ailes(172, 1.5, 0); P.ailes(176, 1.0, 0); P.ailes(180, 1.5, 0); P.ailes(188, .12); P.pose_tete(186, -.1, 0, .4); P.pose_tete(198, 0, .06, -.05); P.regard(198, 0, 0)
    cam(1, 30, [(1, (0, -7.4, 1.7)), (fin, (0, -6.8, 1.62))], [(1, (0, 0, 1.75)), (fin, (0, 0, 1.58))]); return s


# ================================================================ 6. LA BOÎTE MAGIQUE
def tuile_v(txt, k=1.):
    e = empty('tuile'); shape('t0', rrect(.42, .48, .08), .12, mat('tu_f', '#5f3dc4', rough=.42, coat=.4, tint=.03), e, (0, .02, -.015), b=.025); shape('t1', rrect(.42, .48, .08), .06, mat('tu_b', '#fbf8ff', rough=.5), e, (0, -.05, 0), b=.02); text('t2', txt, .38, mat('enc_v2', VF, rough=.6), (0, -.105, 0), e, depth=.004); e.scale = (k,) * 3; return e


def final():
    fin = 204; s, K = monde(fin); o, A, D = boite_magique((.1, .35, 0), 1.12); F = ((-4.6, -.6, 1.6), (-2.6, -2.8, 4.2), (.2, -2.6, 4.4), (3.2, -2.6, 4.0), (4.9, -.6, 1.5))
    for i, c in enumerate('RCIEM'):
        e = tuile_v(c, 1.08); d = Vector((-1.22 + i * .62, -1.35, .62 + (.07 if i % 2 else 0))); q = Vector(F[i]); f0 = 14 + i * 13; f1 = f0 + 26; key(e, 'location', 0, q, 'CONSTANT')
        for f in range(f0, f1 + 1): w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6; key(e, 'location', f, q.lerp(d, w) + Vector((0, 0, .3 * math.sin(PI * w))), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (7 if i % 2 else -7) + (.1, -.08, .07, -.09, .08)[i] * w, 0), 'LINEAR')
        show(e, f0, None)
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .045 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    for a, b in ((44, .05), (47, -.04), (50, 0), (96, .05), (99, -.05), (102, .03), (105, 0)): key(D.parent, 'rotation_euler', a, (0, b, 0), 'SINE')
    P = plume((-5.4, -1.2, 2.6), 0); P.vole([(18, (-5.6, -1.0, 2.8)), (42, (-3.4, -1.4, 1.7)), (62, (-2.3, -1.55, 0))], rz=.4); key(P.root, 'location', 1, (-5.6, -1.0, 2.8), 'CONSTANT')
    P.regard(68, 1, .1); P.pose_tete(70, .02, 0, .5); P.bouche(72, 'oh'); P.sourcils(72, .02, 0); P.pose_tete(100, .02, 0, .55); P.bouche(116, 'sourire'); P.ailes(112, .12); P.bras_pose(126, (.15, .1, .2), (.8, 1.3, .2)); P.bras_pose(158, (.15, .1, .2), (.8, 1.3, .2)); P.saute(132, 143, (-2.3, -1.55, 0), .4, 1, .16, .4); P.ailes(172, .12); P.pose_tete(158, 0, 0, .5); P.pose_tete(170, 0, .08, 0); P.regard(170, 0, 0)
    cam(1, 30, [(1, (-.2, -7.4, 1.7)), (fin, (-.25, -6.5, 1.5))], [(1, (-.1, 0, 1.6)), (fin, (-.3, -.3, 1.18))]); return s


# ================================================================ 7. TOUS LES MESSAGES SONT PARTIS
def victoire():
    fin = 300; s, K = monde(fin, pig=False, marelle=False); o, A, D = boite_magique((0, -.2, 0), 1.0); V = mat('ok_v', '#51cf66', rough=.35, emit='#40ff70', power=1.4)
    ST = [stand((-2.95, .9, 0), '#e64980', '#fff4ec', .28, lots=3), stand((2.95, .9, 0), '#1c7ed6', '#fff4ec', -.28, lots=5)]
    for q, t, c in zip(ST, ('CRÊPES', 'JEUX'), ('#e64980', '#1c7ed6')): g = empty('ens', (0, -.45, 2.66), q); shape('e0', rrect(1.5, .46, .1), .07, mat('ens' + c, '#fffaf0', rough=.5), g, b=.015); shape('e1', [rrect(1.52, .48, .1), rrect(1.42, .38, .08)], .03, mat('cb' + c, c, rough=.45), g, (0, -.05, 0), b=.004); text('e2', t, .4, mat('cb' + c, c, rough=.45), (0, -.056, 0), g, depth=.004)
    # plan 1 : les tuiles MERCI s'allument une à une, le drapeau se lève
    TT = empty('RAIL', (0, -1.0, .52)); box('ra', (3.0, .3, .08), (0, 0, -.32), mat('pot_v', '#7a55d6', rough=.4, coat=.6, tint=.05), TT, r=.02); [box('rp', (.09, .09, .3), (x, 0, -.38), mat('pot_p', '#4a2f94', rough=.5), TT, r=.01) for x in (-1.3, 1.3)]
    for i, c in enumerate('MERCI'): e = tuile_v(c, 1.1); e.parent = TT; e.location = (-1.16 + i * .58, 0, 0); f = 6 + i * 6; keys(e, 'location', [(1, (-1.16 + i * .58, 0, 0), 'SINE'), (f, (-1.16 + i * .58, 0, 0), 'SINE', 'EASE_OUT'), (f + 4, (-1.16 + i * .58, 0, .12), 'SINE', 'EASE_IN'), (f + 8, (-1.16 + i * .58, 0, 0))]); b = ball('led', .05, (0, -.03, .33), V, e, seg=20); pop(b, f + 3, 1, 5)
    keys(A, 'rotation_euler', [(1, (0, PI / 2, 0), 'SINE'), (42, (0, PI / 2, 0), 'BACK', 'EASE_OUT'), (54, (0, 0, 0))]); show(TT, 0, 150)
    # la porte s'ouvre, les messages s'envolent
    keys(D, 'rotation_euler', [(60, (0, 0, 0), 'SINE'), (72, (0, 0, 0), 'SINE', 'EASE_IN'), (82, (PI * .53, 0, 0), 'SINE', 'EASE_OUT'), (87, (PI * .46, 0, 0), 'SINE'), (92, (PI * .5, 0, 0))]); G = kit._M['bo_int']; [key_glow(G, f, power=p, interp='LINEAR') for f, p in ((1, .02), (71, .02), (82, 3.2), (fin, 2.4))]; pl = point('in_b', (0, -1.0, 1.6), 0, '#ffd98a', .3); key_light(pl, [(71, 0), (84, 130), (fin, 70)])
    for a, b in ((58, .03), (61, -.035), (64, .04), (67, -.04), (70, .03), (73, 0)): key(D.parent, 'rotation_euler', a, (0, b, 0), 'SINE')
    C = (VI, '#e8590c', '#1c7ed6', '#2f9e44', '#e64980', '#f08c00'); rd = random.Random(7)
    for i in range(34):
        e = enveloppe(None, (0, 0, 0), C[i % 6], rd.uniform(.72, 1.0)); f0 = 80 + round(i * 3.6); a = Vector((rd.uniform(-.35, .35), -.5, 1.45)); an = rd.uniform(-1.05, 1.05); b = Vector((5.2 * math.sin(an) + rd.uniform(-.4, .4), rd.uniform(-1.6, 1.8), rd.uniform(4.2, 5.6))); T = rd.randint(46, 64); m = a + Vector((b.x * .22, -.9, .95)); r = [rd.uniform(-.5, .5) for _ in range(3)]; tr = rd.choice((-1, 1)) * rd.uniform(1.5, 5)
        for f in range(f0, f0 + T + 1, 3): u = (f - f0) / T; u = u ** .85; p = a * (1 - u) ** 2 + m * 2 * u * (1 - u) + b * u * u; key(e, 'location', f, p, 'LINEAR'); key(e, 'rotation_euler', f, (r[0] * math.sin(u * 9), tr * u * .5 + .3 * math.sin(u * 11 + i), r[2] * 2 * math.sin(u * 7)), 'LINEAR')
        show(e, f0, f0 + T)
    # Plume s'envole avec eux, fait une boucle et revient ; les enfants sautent de joie
    P = plume((-1.95, -1.2, 0), .35); P.regard(4, 1, .2); P.pose_tete(4, 0, 0, .4); P.bouche(1, 'sourire'); P.bouche(44, 'oh'); P.sourcils(44, .02, 0); P.regard(56, 1, .8); P.ailes(50, .12); P.ailes(56, .9, 0); P.ailes(64, .12); P.saute(74, 84, (-2.1, -1.3, 0), .35, 1, .16, .35); P.bouche(92, 'sourire'); P.pose_tete(96, -.3, 0, .3)
    P.vole([(108, (-2.1, -1.3, 0)), (124, (-2.3, -1.4, 1.5)), (150, (-1.5, -1.2, 2.75)), (178, (.9, -1.0, 2.95)), (204, (2.1, -1.2, 2.2)), (226, (1.0, -1.7, 1.1)), (244, (.0, -2.0, 0))], rz=0); P.pose_tete(120, -.25, 0, 0); P.pose_tete(236, -.1, 0, 0); P.pose_tete(250, 0, 0, 0)
    for f in range(252, 296, 14): P.saute(f, f + 11, (0, -2.0, 0), 0, 1, .18, 0)
    P.ailes(252, .5, 0); P.ailes(258, 2.3, 0); P.ailes(268, 1.8, 0); P.ailes(278, 2.4, 0); P.ailes(288, 1.9, 0); P.ailes(298, 2.3, 0); P.regard(246, 0, 0)
    E = [Petit((-1.75, -1.15, 0), .3, '#ff8a1e', '#3a55c8', '#f3c08c', '#6e3f1a', 'court', nom='E1'), Petit((1.7, -1.2, 0), -.3, '#20c997', '#5f3dc4', '#8d5a3a', '#2a1a12', 'boucles', nom='E2'), Petit((2.65, -1.0, 0), -.4, '#f06595', '#364fc7', '#f7d0a4', '#e0a040', 'long', lunettes=True, nom='E3'), Petit((-2.75, -.95, 0), .4, '#4dabf7', '#495057', '#d9a06c', '#3b2314', 'chignon', nom='E4')]
    for i, e in enumerate(E):
        e.bouche(1, 'sourire'); e.yeux_(1); e.sourcils(1, .01); e.regard(1, 0, .6); e.pose_tete(1, -.12, 0, 0); vie(e, fin, i * 2); show(e.root, 151, None); e.bouche(1, 'sourire'); x, y, _ = e.root.location; rz = e.root.rotation_euler[2]
        for f in range(158 + i * 4, 292, 19): e.saute(f, f + 13, (x, y, 0), rz, 1, .2, rz)
        e.bras_pose(151, (2.3, .2, .4), (2.3, .2, .4)); [e.bras_pose(f, (2.6 if n % 2 else 2.0, .2, .3), (2.0 if n % 2 else 2.6, .2, .3)) for n, f in enumerate(range(162 + i * 4, 300, 12))]
    confettis(170, fin, ((-3.4, 3.4), (-3.4, .4), (3.2, 3.9)), 170)
    cam(1, 33, [(1, (-.3, -5.6, 1.35)), (66, (-.25, -5.1, 1.35))], [(1, (-.3, -.6, 1.05)), (66, (-.2, -.5, 1.18))]); cam(67, 30, [(67, (-.2, -6.0, 1.5)), (150, (0, -7.4, 1.8))], [(67, (-.15, -.4, 1.35)), (150, (0, 0, 2.2))]); cam(151, 30, [(151, (0, -8.0, 1.7)), (fin, (0, -8.6, 1.75))], [(151, (0, 0, 1.95)), (230, (0, 0, 1.75)), (fin, (0, 0, 1.7))]); return s


SCENES = {{'loupe_': 'loupe'}.get(f.__name__, f.__name__): f for f in (intro, outil, loupe_, cc, repondre, groupe, final, victoire)}
if __name__ == '__main__': rendre(SCENES, sys.argv[sys.argv.index('--') + 1:], .16)
