"""Le grand bazar de Clé-Mentine (15 min) : ses huit cinématiques en 3D. Même usage que atelier10_scenes.py.
Scènes : intro, tapis, bits, tailles, rangement, noms, final, victoire"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_mentine import Mentine
from decor_memoire import *
import decor_memoire
from decor_tri import poussiere
from tri10_suite import pop
from atelier10_scenes import rendre, confettis, etinc, vapeur
from plan_scenes import cam, vie, titre_bulle
from plume_scenes import arc, flotte, tombe


def jeton(txt, loc, f, coul='#ffcf1a', enc=NUIT, r=.17, fin=None):
    """Pastille "?" bien lisible, qui apparaît à l'image f et flotte."""
    e = empty('JETON', loc); shape('j0', oval(r, r, 48), .05, mat('blanc', '#f4fbf8', rough=.5), e, b=.012); shape('j1', oval(r * .88, r * .88, 48), .03, mat('je' + coul, coul, rough=.5, emit=coul, power=.12), e, (0, -.03, 0), b=.006); text('j2', txt, r * 2.1, mat('je' + enc, enc, rough=.6), (0, -.055, 0), e, depth=.004); pop(e, f, 1, 9)
    flotte(e, f + 9, bpy.context.scene.frame_end, .025, f); return e


def monde(fin, cle=620, contre=820, amb=.55, bits=26, pulse=True):
    s = reset(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#1b8fa0'), 1); b[1].default_value = amb
    memoire(fin, bits, pulse); K = area('cle', (3.9, -6.6, 4.8), (0, -.8, .9), 2.6, cle, '#fff0da'); area('debouche', (-5.5, -6.5, 3.2), (0, -1, 1), 5, cle * .26, '#8fe9ff'); area('contre', (-4.2, 4.6, 5.0), (0, -.8, 1), 3.5, contre, '#4fe3ff'); area('contre2', (5.5, 4.2, 4.2), (0, -.8, 1), 3, contre * .5, '#ff9d5c'); area('ville', (0, 2.2, 7.5), (0, 8, 1), 6, 700, '#7fe6f5')
    poussiere(50, ((-5, 5), (-4, 3), (.3, 4)), fin); return s, K


def cle(loc, rz=0., hum='sourire', k=1., fin=None):
    C = Mentine(loc, rz, k); C.bouche(1, hum); C.yeux_(1); C.sourcils(1); C.regard(1); C.bras_pose(1, (.35, .1, .3), (.35, .1, .3)); C.pose_tete(1); vie(C, fin or bpy.context.scene.frame_end); return C


def tuile_m(txt, k=1.):
    e = empty('tuile'); shape('t0', rrect(.42, .48, .08), .12, mat('m_fonce', '#e8590c', rough=.45, coat=.3, tint=.05), e, (0, .02, -.015), b=.025); shape('t1', rrect(.42, .48, .08), .06, mat('tu_c', '#fff6ea', rough=.5), e, (0, -.05, 0), b=.02); text('t2', txt, .5, mat('enc_n', NUIT, rough=.6), (0, -.105, 0), e, depth=.004); e.scale = (k,) * 3; return e


def perche(YL, pos, f0, fin, px, pz):
    """Grande loupe au bout d'un manche télescopique tenu en (px, pz) ; pos : (image, (x, z)) du verre."""
    L = empty('LOUPE', (0, 0, 0)); OR = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); BO = mat('m_teal', '#0f97ad', rough=.35, coat=.7, tint=.05)
    tube('lc', [(.42 * math.cos(2 * PI * i / 48), 0, .42 * math.sin(2 * PI * i / 48)) for i in range(48)], .04, OR, L, closed=True); cyl('lv', .41, .012, (0, 0, 0), mat('lv_', '#dff1ff', rough=.05, coat=1, alpha=.06, grain=0), L, 'Y', b=0).visible_shadow = False
    cyl('lm1', .05, .14, (.48, 0, 0), OR, L, 'X'); g = empty('tele', (.5, 0, 0), L); cyl('lm2', .03, 1, (.5, 0, 0), BO, g, 'X', b=0); h = empty('bout', (0, 0, 0), L); cyl('lm4', .042, .5, (-.25, 0, 0), mat('m_noir', '#343b44', rough=.6), h, 'X', b=.01); cyl('lm3', .046, .06, (0, 0, 0), OR, h, 'X')
    keys(L, 'location', [(0, (pos[0][1][0], YL, pos[0][1][1]), 'CONSTANT')] + [(f, (x, YL, z), 'SINE', 'EASE_IN_OUT') for f, (x, z) in pos]); show(L, f0, None); pop(L, f0, 1, 8)
    for f in range(f0 - 2, fin + 1, 2): p = eval_at(L, 'location', f); d = math.hypot(px - p[0], pz - p[2]) + .22; key(L, 'rotation_euler', f, (0, -math.atan2(pz - p[2], px - p[0]), 0), 'LINEAR'); key(g, 'scale', f, (d - .5, 1, 1), 'LINEAR'); key(h, 'location', f, (d, 0, 0), 'LINEAR')
    return L


def etiquette(txt, loc, P=None, taille=.24, f=None):
    """Texte clair lumineux sur le fond sombre."""
    e = empty('lab', loc, P); text('la', txt, taille, glow('lab_t', '#e9fcff', 1.25), (0, 0, 0), e, depth=.004)
    if f: pop(e, f)
    return e


# ================================================================ 0. LA CHUTE
def intro():
    fin = 300; s, K = monde(fin); E = empty('CHUTE', (0, -1.4, .62)); C = cle((0, 0, -.62), 0, 'oh'); C.root.parent = E; I = 40
    keys(E, 'location', [(1, (.6, -1.4, 5.9), 'QUAD', 'EASE_IN'), (I, (0, -1.4, .5), 'SINE', 'EASE_OUT'), (I + 7, (0, -1.4, 1.15), 'SINE', 'EASE_IN'), (I + 14, (0, -1.4, .56), 'SINE', 'EASE_OUT'), (I + 18, (0, -1.4, .62))]); keys(E, 'rotation_euler', [(1, (0, -9.0, .3), 'LINEAR'), (I - 1, (0, -.25, 0), 'SINE'), (I + 7, (0, .16, 0), 'SINE'), (I + 14, (0, 0, 0))]); keys(E, 'scale', [(I - 2, (1, 1, 1), 'SINE'), (I + 1, (1.22, 1.22, .68), 'SINE'), (I + 6, (.92, .92, 1.12), 'SINE'), (I + 14, (1.12, 1.12, .84), 'SINE'), (I + 19, (1, 1, 1))])
    for i, f in enumerate(range(1, I, 6)): C.bras_pose(f, (2.6 if i % 2 else 1.7, .2, .3), (1.7 if i % 2 else 2.6, .2, .3))
    C.bras_pose(I + 2, (1.6, .1, .2), (1.6, .1, .2)); C.bras_pose(I + 20, (.35, .1, .3), (.35, .1, .3)); etinc((0, -1.6, .2), I, 40, 3, 2.6); etinc((.1, -1.5, .5), I + 3, 24, 8, 2.0); [vapeur((.5 * math.cos(a), -1.4 + .35 * math.sin(a), .1), I, 4, .9 * math.cos(a), i, .16) for i, a in enumerate((0, 1, 2.1, 3.1, 4.2, 5.2))]
    for n in ('led_c', 'led_o', 'piste'): m = kit._M[n]; p = m.node_tree.nodes['E'].inputs['Strength'].default_value; [key_glow(m, f, power=p * v) for f, v in ((1, 1), (I, .1), (I + 3, 1.2), (I + 5, .15), (I + 9, 1), (I + 12, .3), (I + 15, 1))]
    # les fichiers s'éparpillent ; certains se plantent dans le sol, d'autres s'étalent
    Q = (('JPG', -1.9, -1.0, .25, -.38), ('MP3', -1.0, -2.45, 1, .5), ('DOCX', 1.15, -.55, .25, .3), ('MP4', 2.35, -1.25, .25, -.25), ('PDF', -2.75, -1.95, 1, -.4), ('ZIP', 1.1, -2.5, 1, .35), ('XLSX', 2.25, -2.3, 1, -.6), ('PPTX', -1.25, -.2, .25, .28))
    for i, (x_, x, y, plat, a) in enumerate(Q):
        e = fichier(x_, (0, 0, 0), .95); f0 = I + 1 + i; f1 = f0 + 24 + (i * 5) % 9; tour = 2 * PI * (1 if x > 0 else -1)
        if plat == 1: arc(e, f0, f1, (0, -1.5, .7), (x, y, .05), 1.5 + .1 * (i % 3), (0, 0, 0), (-PI / 2 - 2 * PI, 0, a)); keys(e, 'location', [(f1 + 4, (x * 1.03, y, .16), 'SINE'), (f1 + 8, (x * 1.05, y, .05))])
        else: arc(e, f0, f1, (0, -1.3, .8), (x, y, .22), 1.7 + .1 * (i % 3), (0, 0, 0), (-.18, tour + a, 0)); keys(e, 'rotation_euler', [(f1 + 3, (-.18, tour + a * .6, 0), 'SINE'), (f1 + 6, (-.18, tour + a * 1.15, 0), 'SINE'), (f1 + 10, (-.18, tour + a, 0))]); vapeur((x, y - .1, .05), f1, 3, .1, i, .09)
        show(e, f0, None)
    # étourdie, puis catastrophée
    et = [((.09 if i % 2 == 0 else .04) * math.sin(PI * i / 5), (.09 if i % 2 == 0 else .04) * math.cos(PI * i / 5)) for i in range(10)]; R = empty('ronde', (0, -1.4, 1.62)); [shape('eto', et, .02, mat('v_badge', '#ffd43b', rough=.25, coat=.9, emit='#ffc81a', power=.6), R, (.42 * math.cos(a), .3 * math.sin(a), .04 * math.sin(3 * a)), b=.008) for a in (0, PI / 2, PI, 3 * PI / 2)]; keys(R, 'rotation_euler', [(74, (0, 0, 0), 'LINEAR'), (132, (0, 0, 9.5))]); show(R, 76, 131)
    C.bouche(76, 'plat'); C.sourcils(76, .008, -.3); [C.pose_tete(f, .03, .1 if n % 2 else -.1, 0) for n, f in enumerate(range(80, 126, 9))]; [C.yeux_(f, (1, .35)) for f in (78, 118)]; C.yeux_(134, (1.12, 1.12)); C.bouche(134, 'oh'); C.sourcils(134, .02, -.1); C.pose_tete(134, 0, 0, 0); C.pose_tete(142, .06, 0, -.6); C.regard(142, -1, -.5); C.pose_tete(158, .06, 0, -.6); C.pose_tete(168, .06, 0, .6); C.regard(168, 1, -.5); C.pose_tete(182, .06, 0, .6); C.yeux_(196, (1, 1))
    C.bras_pose(130, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(140, (1.0, .5, 1.6), (1.0, .5, 1.6), 'BACK', 'EASE_OUT'); C.bras_pose(184, (1.0, .5, 1.6), (1.0, .5, 1.6)); C.bras_pose(196, (.3, .1, .3), (.3, .1, .3)); C.pose_tete(196, .05, .06, 0); C.regard(196, 0, 0); C.bouche(198, 'triste'); C.sourcils(198, .01, -.4); C.pose_tete(226, .05, -.08, 0); C.bras_pose(214, (.3, .1, .3), (.3, .1, .3)); C.bras_pose(224, (.9, .4, 1.2), (.9, .4, 1.2), 'BACK', 'EASE_OUT'); C.bras_pose(252, (.9, .4, 1.2), (.9, .4, 1.2)); C.bras_pose(264, (.3, .1, .3), (.3, .1, .3)); C.pose_tete(262, 0, .06, 0)
    jeton('?', (-.72, -1.55, 1.45), 210, r=.16); jeton('?', (.76, -1.55, 1.55), 218, '#99e9f2', r=.13)
    c, v = cam(1, 29, [(1, (.1, -7.9, 1.35)), (75, (0, -6.7, 1.5))], [(1, (.1, 0, 2.3)), (20, (.1, 0, 2.1)), (I, (0, -.4, 1.25)), (75, (0, -.5, 1.25))]); wiggle(c, 'location', 2, .22, 2.4, I, I + 18, 3, 3); wiggle(c, 'location', 0, .12, 2.1, I, I + 18, 8, 3)
    cam(76, 32, [(76, (0, -6.5, 1.55)), (196, (0, -5.9, 1.45))], [(76, (0, -.8, 1.05)), (196, (0, -.8, 1.0))]); cam(197, 35, [(197, (.05, -5.7, 1.35)), (fin, (0, -5.0, 1.3))], [(197, (0, -1, 1.02)), (fin, (0, -1, 1.0))]); return s


# ================================================================ 1. LE TAPIS DES FICHIERS
def tapis_():
    fin = 228; s, K = monde(fin, bits=18); y = -.35; z = .7; v = tapis(-6.2, 6.2, y, z, .8, fin, .24, 8); L = ('JPG', 'MP3', 'PPTX', 'DOCX', 'ZIP', 'XLSX', 'MP4', 'PDF')
    for i in range(13): x = 3.6 - i * 1.12; e = fichier(L[i % 8], (x, y, z + .39), 1.0); keys(e, 'location', [(1, (x, y, z + .39), 'LINEAR'), (fin + 2, (x + v * (fin + 1), y, z + .39))]); key(e, 'rotation_euler', 1, (-.1, 0, 0)); wiggle(e, 'rotation_euler', 1, .07, 9, phase=i * 5)
    for i, k in enumerate(('img', 'med', 'doc', 'xls', 'ppt', 'zip')): x = -1.62 + i * .97; e = appli(k, (x, .25, 2.52), 1.02); f = 16 + i * 8; tombe(e, f, 2.2, 18); flotte(e, f + 18, fin, .04, i)
    C = cle((-4.6, -1.9, 0), .3); C.saute(26, 66, (-2.12, -1.9, 0), .4, 4, .2); C.regard(72, 1, .3); C.pose_tete(74, 0, 0, .25); C.bouche(76, 'oh'); C.sourcils(76, .015, 0)
    for f in range(84, 150, 22): C.pose_tete(f, .05, 0, .05); C.regard(f, .4, -.2); C.pose_tete(f + 16, .05, 0, .4); C.regard(f + 16, 1, -.2)
    C.regard(156, .8, 1); C.pose_tete(156, -.14, 0, .3); C.bouche(150, 'plat'); C.sourcils(150, .0, .15); C.bras_pose(140, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(154, (.35, .1, .3), (.45, 1.2, 2.1)); C.bras_pose(196, (.35, .1, .3), (.45, 1.2, 2.1)); C.pose_tete(178, -.12, .12, .25); C.pose_tete(192, 0, .08, -.1); C.regard(192, 0, 0); C.bouche(192, 'oh')
    for i in range(3): jeton('?', (-.65 + i * 1.94, -.1, 1.86), 104 + i * 9, r=.16)
    cam(1, 30, [(1, (0, -7.6, 1.85)), (fin, (.05, -6.9, 1.7))], [(1, (.1, 0, 1.65)), (fin, (.05, 0, 1.45))]); return s


# ================================================================ 2. DES 0 ET DES 1
PX = ('00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100')


def bits():
    fin = 228; s, K = monde(fin, bits=20); B = empty('GRILLE', (.0, .0, 1.68)); c = .262; W = c * 8 + .2; shape('g0', rrect(W + .1, W + .1, .12), .14, mat('m_teal', '#0f97ad', rough=.35, coat=.7, tint=.05), B, (0, .08, 0), b=.025); shape('g1', rrect(W, W, .08), .04, mat('gr_f', '#07343d', rough=.5), B, (0, -.03, 0), b=.004); [box('gp', (.1, .1, .62), (x, .1, -W / 2 - .3), mat('ta_a', '#7d93a0', rough=.35, metal=.7, tint=.06), B, r=.012) for x in (-.7, .7)]
    M = [mat('ce%d' % r, '#eafaff', rough=.5, emit='#eafaff', power=.06, grain=0) for r in range(8)]
    for r, l in enumerate(PX):
        f = 26 + r * 9; em = M[r].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
        for q, v in ((0, .04), (f, .04), (f + 5, .9), (f + 14, .08), (146 + r * 5, .08), (150 + r * 5, .8), (158 + r * 5, .08)): em.default_value = v; em.keyframe_insert('default_value', frame=q)
        for k, b in enumerate(l): e = empty('ce', ((k - 3.5) * c, -.07, (3.5 - r) * c), B); shape('c0', rrect(c * .88, c * .88, .035), .03, M[r], e, b=.006); text('c1', b, .33, mat('chf', '#05303a', rough=.6), (0, -.026, 0), e, depth=.002); pop(e, f + k, 1, 7)
    # la photo abîmée
    A = empty('PHOTO', (-2.45, -.35, 1.62), None, (0, -.09, .22)); shape('p0', rrect(1.45, 1.2, .05), .06, mat('blanc', '#f4fbf8', rough=.5), A, b=.012); shape('p1', rrect(1.25, .92, .02), .02, mat('ph_c', '#9bd7ff', rough=.5), A, (0, -.04, .06), b=.003); G = empty('pg', (0, -.055, .06), A)
    shape('p2', [(-.62, -.45), (.62, -.45), (.62, -.1), (.35, .08), (.05, -.12), (-.25, .16), (-.62, -.05)], .014, mat('ph_h', '#4cb86a', rough=.55), G, b=.002); ball('p3', .1, (.34, .0, .27), mat('v_badge', '#ffd43b', rough=.25, coat=.9), G, (1, .2, 1)); tube('fis', [(-.2, -.02, .47), (-.06, -.02, .2), (-.2, -.02, .02), (.08, -.02, -.18), (-.04, -.02, -.46)], .014, mat('enc_n', NUIT, rough=.6), G, smooth=False); tube('fis2', [(-.06, -.02, .2), (.2, -.02, .1), (.36, -.02, .16)], .009, mat('enc_n', NUIT, rough=.6), G, smooth=False)
    rd = random.Random(2)
    for i, (z, w, h, col) in enumerate(((.24, .6, .1, '#e64980'), (-.08, .75, .08, '#3bc9db'), (-.28, .5, .11, '#ffd43b'), (.08, .4, .05, '#ffffff'))):
        o = box('gl', (w, .02, h), (0, -.03, z), glow('gli' + col, col, .9), G, r=0)
        for f in range(1, fin, 7): key(o, 'location', f + i, (rd.uniform(-.3, .3), -.03, z + rd.uniform(-.04, .04)), 'CONSTANT'); key(o, 'scale', f + i, (rd.choice((0.001, .5, 1, 1)), 1, 1), 'CONSTANT')
    [box('pp', (.07, .07, .95), (x, .06, -1.05), mat('ta_a', '#7d93a0', rough=.35, metal=.7, tint=.06), A, r=.012) for x in (-.4, .4)]; keys(A, 'location', [(1, (-5.6, -.35, 1.62), 'BACK', 'EASE_OUT'), (22, (-2.45, -.35, 1.62))]); etinc((-2.4, -.7, 1.8), 24, 14, 5, 1.3); etinc((-2.5, -.7, 1.5), 92, 12, 9, 1.2); jeton('?', (-2.45, -.6, 2.6), 60, r=.18)
    C = cle((4.8, -1.35, 0), 0); C.saute(14, 54, (2.35, -1.35, 0), -.4, 4, .2); C.regard(60, -1, .5); C.pose_tete(60, -.05, 0, -.3); C.bouche(62, 'oh'); C.sourcils(62, .02, 0); C.yeux_(62, (1.1, 1.1)); C.pose_tete(100, -.05, 0, -.3); C.bras_pose(112, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(124, (1.35, .7, .3), (.35, .1, .3), 'BACK', 'EASE_OUT'); C.bras_pose(168, (1.35, .7, .3), (.35, .1, .3)); C.bras_pose(180, (.35, .1, .3), (.35, .1, .3)); C.pose_tete(150, -.08, 0, -.35); C.pose_tete(180, .04, 0, -.3); C.pose_tete(194, 0, .1, .1); C.regard(194, 0, 0); C.bouche(194, 'plat'); C.yeux_(192, (1, 1)); C.bras_pose(202, (.9, .4, 1.2), (.9, .4, 1.2), 'BACK', 'EASE_OUT')
    cam(1, 30, [(1, (0, -7.4, 1.75)), (fin, (0, -6.7, 1.65))], [(1, (0, 0, 1.6)), (fin, (0, 0, 1.45))]); return s


# ================================================================ 3. L'ESCALIER DES TAILLES
def tailles():
    fin = 228; s, K = monde(fin, bits=18); M = mat('marche', '#0f8296', rough=.42, coat=.5, tint=.08); LI = glow('mar_l', '#8ef0ff', 1.6)
    for i in range(4):
        x, h = -3.0 + i * .88, .55 + i * .43; e = empty('MARCHE', (x, .1, 0)); box('ma0', (.86, .95, h), (0, 0, h / 2), M, e, r=.03); box('ma1', (.8, .02, .035), (0, -.485, h - .05), LI, e, r=.004); f = 8 + i * 8; keys(e, 'location', [(0, (x, .1, -h - .1), 'CONSTANT'), (f, (x, .1, -h - .1), 'BACK', 'EASE_OUT'), (f + 13, (x, .1, 0))]); vapeur((x, -.5, .05), f + 2, 3, .1, i, .1); jeton('?', (x, -.45, h - .33), 52 + i * 5, '#e3fafc', r=.15)
    for i, (u, x, z) in enumerate((('Mo', -2.9, 1.75), ('To', -2.1, 2.25), ('Ko', -1.15, 2.6), ('Go', -.3, 2.95))): e = titre_bulle(u, .72, .46, (x, -.15, z), 58 + i * 8, .4, '#ffd43b', NUIT); flotte(e, 70 + i * 8, fin, .045, i)
    # la mémoire : un grand tube qui se remplit
    T = empty('TUBE', (2.75, -.1, 0)); A = mat('ta_a', '#7d93a0', rough=.35, metal=.7, tint=.06); cyl('tu0', .52, .16, (0, 0, .08), A, T, b=.03); cyl('tu1', .52, .1, (0, 0, 2.32), A, T, b=.03); ve = cyl('tu2', .44, 2.16, (0, 0, 1.2), mat('tu_v', '#c9f7ff', rough=.08, coat=1, alpha=.16, grain=0), T, b=0); ve.visible_shadow = False; [box('tu3', (.16, .02, .014), (.33, -.32, .3 + i * .22), mat('blanc', '#f4fbf8', rough=.5), T, r=0) for i in range(9)]
    q = empty('niveau', (0, 0, .17), T); cyl('tu4', .4, 2.1, (0, 0, 1.05), mat('liq', '#1fb6d1', rough=.25, coat=.7, emit='#22c9e6', power=.55), q, b=.02); keys(q, 'scale', [(1, (1, 1, .1), 'SINE'), (92, (1, 1, .1), 'BACK', 'EASE_OUT'), (104, (1, 1, .36), 'SINE'), (116, (1, 1, .36), 'BACK', 'EASE_OUT'), (128, (1, 1, .64), 'SINE'), (142, (1, 1, .64), 'BACK', 'EASE_OUT'), (154, (1, 1, .97))]); etiquette('Mémoire', (2.75, -.65, 2.68), None, .32, 40)
    for f, x_ in ((74, 'MP4'), (98, 'ZIP'), (124, 'MP4')): e = fichier(x_, (2.75, -.1, 4.4), .82); keys(e, 'location', [(f, (2.75, -.1, 4.6), 'SINE', 'EASE_IN'), (f + 18, (2.75, -.1, 1.6), 'SINE')]); keys(e, 'scale', [(f + 11, (.82,) * 3, 'SINE', 'EASE_IN'), (f + 18, (.02,) * 3)]); keys(e, 'rotation_euler', [(f, (0, -.3, 0), 'SINE'), (f + 18, (0, .25, 0))]); show(e, f, f + 18)
    al = glow('alarme', '#ff3b30', .3); cyl('al0', .12, .16, (0, 0, 2.45), al, T, b=.04); pa = point('al_p', (2.75, -.7, 2.6), 0, '#ff3b30', .2)
    for n, f in enumerate(range(154, fin + 8, 8)): v = n % 2 == 0; key_glow(al, f, power=9 if v else .3); key_light(pa, [(f, 60 if v else 0)], 'CONSTANT')
    key_glow(al, 1, power=.3); key_light(pa, [(1, 0)], 'CONSTANT')
    C = cle((1.0, -1.3, 0), 0, 'sourire'); C.pose_tete(8, 0, 0, -.35); C.regard(8, -1, .2); C.pose_tete(56, -.1, 0, -.4); C.regard(56, -1, .8); C.bouche(24, 'oh'); C.pose_tete(78, -.1, 0, -.35); C.pose_tete(88, -.12, 0, .45); C.regard(88, 1, .8); C.bouche(92, 'plat'); C.bouche(156, 'oh'); C.sourcils(156, .02, -.3); C.yeux_(156, (1.15, 1.15)); C.saute(156, 167, (1.0, -1.3, 0), 0, 1, .22, 0); C.bras_pose(150, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(160, (2.2, .2, .4), (2.2, .2, .4), 'BACK', 'EASE_OUT'); C.bras_pose(182, (2.2, .2, .4), (2.2, .2, .4)); C.bras_pose(194, (.9, .4, 1.2), (.9, .4, 1.2)); C.pose_tete(182, -.05, 0, .45); C.pose_tete(194, 0, .08, 0); C.regard(194, 0, 0); C.yeux_(190, (1, 1))
    cam(1, 30, [(1, (0, -7.8, 1.85)), (fin, (0, -7.1, 1.75))], [(1, (0, 0, 1.75)), (fin, (0, 0, 1.6))]); return s


# ================================================================ 4. LE GRAND RANGEMENT
def panneau(loc, w, h):
    """Grand panneau sombre sur pieds, pour bien lire devant la ville."""
    e = empty('PANNEAU', loc); shape('q0', rrect(w + .1, h + .1, .14), .1, mat('m_teal', '#0f97ad', rough=.35, coat=.7, tint=.05), e, (0, .06, 0), b=.025); shape('q1', rrect(w, h, .1), .04, mat('gr_f', '#07343d', rough=.5), e, (0, -.03, 0), b=.004); [box('qp', (.12, .1, .5), (x, .07, -h / 2 - .2), mat('ta_a', '#7d93a0', rough=.35, metal=.7, tint=.06), e, r=.012) for x in (-w * .36, w * .36)]; return e


def fil(pts, f, d=14):
    """Trait lumineux qui se dessine."""
    o = tube('fil', [(x, .3, z) for x, z in pts], .022, glow('fil_l', '#7ce8f5', 1.8), None, smooth=False)
    if o.type == 'CURVE':
        for q, v in ((0, 0), (f, 0), (f + d, 1)): o.data.bevel_factor_end = v; o.data.keyframe_insert('bevel_factor_end', frame=q)
    show(o, f, None); return o


def rangement():
    fin = 228; s, K = monde(fin, bits=16); Z0, Z1, Z2 = 2.92, 1.98, .92; X1 = ((-1.75, 'Ecole'), (.1, 'Photos'), (1.85, 'Loisirs')); panneau((-.13, .5, 1.86), 6.1, 3.0); X2 = ((-2.65, 'Maths', 0), (-1.75, 'Francais', 0), (-.85, 'Sciences', 0), (1.4, 'Musique', 2), (2.3, 'Videos', 2))
    d = dossier('#ffb52e', (.1, .1, Z0), .85); pop(d, 10, .85, 10); etiquette('Documents', (1.22, .05, Z0), None, .37, 16)
    for i, (x, n) in enumerate(X1): fil([(.1, Z0 - .3), (.1, Z0 - .47), (x, Z0 - .47), (x, Z1 + .2)] if abs(x - .1) > .05 else [(.1, Z0 - .3), (.1, Z1 + .2)], 26, 14); d = dossier('#ffcf6b', (x, .1, Z1), .72); pop(d, 38 + i * 7, .72, 10); etiquette(n, (x, -.05, Z1 - .39), None, .32, 42 + i * 7)
    for i, (x, n, p) in enumerate(X2): px = X1[p][0]; fil([(px, Z1 - .5), (px, Z1 - .62), (x, Z1 - .62), (x, Z2 + .2)] if abs(x - px) > .05 else [(px, Z1 - .5), (px, Z2 + .2)], 66, 14); d = dossier('#ffe2a3', (x, .1, Z2), .58); pop(d, 78 + i * 6, .58, 10); etiquette(n, (x, -.05, Z2 - .33), None, .29, 82 + i * 6)
    # la pile de fichiers à ranger
    for i, (x_, x, y, z, a) in enumerate((('DOCX', 2.38, -1.9, .33, -.12), ('JPG', 2.94, -1.75, .33, .14), ('XLSX', 2.6, -1.7, .82, .1), ('MP3', 3.08, -1.6, .85, -.12), ('MP4', 2.82, -1.55, 1.3, .06))): e = fichier(x_, (x, y, z), .95); f = 122 + i * 6; arc(e, f, f + 16, (5.4, y, 1.6), (x, y, z), .5, (0, 3, 0), (-.08, a, 0)); show(e, f, None); vapeur((x, y - .1, .05), f + 16, 2, .1, i, .07) if i < 2 else None
    jeton('?', (2.8, -1.6, 1.95), 166, r=.17)
    C = cle((-4.9, -1.7, 0), .3); C.saute(16, 48, (-2.93, -1.75, 0), .4, 3, .2); C.regard(54, .8, .9); C.pose_tete(54, -.14, 0, .2); C.bouche(56, 'oh'); C.regard(84, .8, 0); C.pose_tete(84, 0, 0, .25); C.bouche(96, 'sourire'); C.regard(128, 1, -.1); C.pose_tete(130, .02, 0, .45); C.bouche(132, 'oh'); C.sourcils(132, .02, -.1); C.pose_tete(176, .02, 0, .4); C.pose_tete(190, 0, .08, -.15); C.regard(190, 0, 0); C.bouche(190, 'plat'); C.bras_pose(140, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(152, (.35, .1, .3), (1.35, .7, .3), 'BACK', 'EASE_OUT'); C.bras_pose(178, (.35, .1, .3), (1.35, .7, .3)); C.bras_pose(192, (.9, .4, 1.2), (.9, .4, 1.2))
    cam(1, 30, [(1, (0, -7.8, 1.9)), (fin, (.05, -7.4, 1.8))], [(1, (0, 0, 1.95)), (fin, (.05, 0, 1.68))]); return s


# ================================================================ 5. LE BON NOM
def noms():
    fin = 228; s, K = monde(fin, bits=16); N = (('Document1.docx', 'DOCX'), ('2026-10-15_math_fractions_v01.docx', 'DOCX'), ('devoir de français FINAL!!!.docx', 'DOCX'), ('IMG_2938.jpg', 'JPG'), ('numerique_chap3_resume_v02.docx', 'DOCX'), ('rapport@ecole#2026.pdf', 'PDF')); W, H = 3.45, .56
    for i, (n, x_) in enumerate(N):
        g = i < 3; x = -1.82 if g else 1.82; z = 2.98 - (i % 3) * .68; e = empty('NOM', (x, .1, z)); shape('n0', rrect(W, H, .12), .07, mat('blanc', '#f4fbf8', rough=.5), e, b=.015); shape('n1', [rrect(W + .02, H + .02, .12), rrect(W - .05, H - .05, .1)], .03, mat('ex' + EXT[x_], EXT[x_], rough=.45, coat=.25, tint=.03), e, (0, -.045, 0), b=.003); fichier(x_, (-W / 2 + .1, -.09, 0), .82, e); o = text('n2', n, .305, mat('enc_n', NUIT, rough=.6), (-W / 2 + .44, -.055, 0), e, depth=.002, squeeze=.93); o.data.align_x = 'LEFT'; f = 10 + i * 9; keys(e, 'location', [(0, (x + (-5 if g else 5), .1, z), 'CONSTANT'), (f, (x + (-5 if g else 5), .1, z), 'BACK', 'EASE_OUT'), (f + 14, (x, .1, z))])
    C = cle((4.9, -1.5, 0), 0); C.saute(26, 60, (2.7, -1.35, 0), -.35, 4, .18); YL = -1.75; perche(YL, [(70, (.9, 1.2)), (84, (.6, 1.5)), (104, (-1.6, 2.35)), (126, (-1.2, 1.75)), (148, (.55, 2.2)), (170, (1.05, 1.75)), (fin, (.7, 1.45))], 64, fin, 2.26, .43)
    C.bras_pose(60, (.3, .1, .3), (.3, .1, .3)); C.bras_pose(70, (.25, 1.0, .5), (.1, .9, .7)); C.bras_pose(fin, (.25, 1.0, .5), (.1, .9, .7)); C.regard(72, -1, .6); C.pose_tete(74, -.05, 0, -.35); C.bouche(74, 'plat'); C.sourcils(74, 0, .15); C.pose_tete(104, -.12, 0, -.4); C.bouche(106, 'oh'); C.sourcils(106, .02, 0); C.pose_tete(148, -.1, 0, -.25); C.bouche(150, 'plat'); C.pose_tete(176, -.05, 0, -.25); C.pose_tete(190, 0, .08, .05); C.regard(190, 0, 0); C.bouche(190, 'oh')
    e = titre_bulle('4 noms mal choisis ?', 2.4, .5, (-1.75, -1.3, .72), 150, .36, '#ffd43b', NUIT); flotte(e, 162, fin, .025)
    cam(1, 30, [(1, (0, -7.9, 1.9)), (fin, (0, -7.4, 1.8))], [(1, (0, 0, 1.85)), (fin, (0, 0, 1.68))]); return s


# ================================================================ 6. LE COFFRE-FORT
def final():
    fin = 204; s, K = monde(fin); o, D, M, G = coffre_fort((.1, .7, 0), 1.12); F = ((-4.6, -.6, 1.6), (-2.6, -2.8, 4.2), (.2, -2.6, 4.4), (3.2, -2.6, 4.0), (4.9, -.6, 1.5)); lu = point('cl', (.1, -1.0, 2.5), 40, '#fff0da', .3)
    for i, c in enumerate('TECTO'):
        e = tuile_m(c, 1.08); d = Vector((-1.22 + i * .62, -1.45, .56 + (.07 if i % 2 else 0))); q = Vector(F[i]); f0 = 14 + i * 13; f1 = f0 + 26; key(e, 'location', 0, q, 'CONSTANT')
        for f in range(f0, f1 + 1): w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6; key(e, 'location', f, q.lerp(d, w) + Vector((0, 0, .3 * math.sin(PI * w))), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (7 if i % 2 else -7) + (.1, -.08, .07, -.09, .08)[i] * w, 0), 'LINEAR')
        show(e, f0, None)
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .045 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    keys(M, 'rotation_euler', [(100, (0, 0, 0), 'SINE', 'EASE_IN_OUT'), (118, (0, 1.1, 0), 'SINE', 'EASE_IN_OUT'), (134, (0, -.7, 0), 'SINE', 'EASE_IN_OUT'), (148, (0, 0, 0))])
    C = cle((-4.9, -1.6, 0), .3); C.saute(10, 50, (-2.35, -1.6, 0), .4, 4, .22); C.regard(56, 1, 0); C.pose_tete(58, .02, 0, .3); C.bouche(60, 'oh'); C.sourcils(60, .02, 0); C.pose_tete(100, .02, 0, .35); C.bouche(112, 'sourire'); C.bras_pose(108, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(120, (.3, .1, .3), (1.35, .7, .3), 'BACK', 'EASE_OUT'); C.bras_pose(154, (.3, .1, .3), (1.35, .7, .3)); C.saute(126, 138, (-2.35, -1.6, 0), .4, 1, .18, .4); C.bras_pose(168, (.9, .4, 1.2), (.9, .4, 1.2)); C.pose_tete(154, 0, 0, .3); C.pose_tete(166, 0, .08, -.1); C.regard(166, 0, 0)
    cam(1, 30, [(1, (-.2, -7.4, 1.75)), (fin, (-.25, -6.6, 1.55))], [(1, (-.1, 0, 1.55)), (fin, (-.3, -.3, 1.15))]); return s


# ================================================================ 7. TOUT EST RANGÉ
def victoire():
    fin = 300; s, K = monde(fin); o, D, M, G = coffre_fort((0, .5, 0), 1.05); V = mat('ok_v', '#51cf66', rough=.35, emit='#40ff70', power=1.4)
    TT = empty('RAIL', (0, -1.0, .5)); box('ra', (3.0, .3, .08), (0, 0, -.32), mat('m_fonce', '#e8590c', rough=.45, coat=.3, tint=.05), TT, r=.02); [box('rp', (.09, .09, .3), (x, 0, -.36), mat('m_noir', '#343b44', rough=.6), TT, r=.01) for x in (-1.3, 1.3)]
    for i, c in enumerate('OCTET'): e = tuile_m(c, 1.05); e.parent = TT; x = -1.16 + i * .58; f = 6 + i * 6; keys(e, 'location', [(1, (x, 0, 0), 'SINE'), (f, (x, 0, 0), 'SINE', 'EASE_OUT'), (f + 4, (x, 0, .12), 'SINE', 'EASE_IN'), (f + 8, (x, 0, 0))]); b = ball('led', .05, (0, -.03, .33), V, e, seg=20); pop(b, f + 3, 1, 5)
    show(TT, 0, 67); keys(M, 'rotation_euler', [(1, (0, 0, 0), 'SINE'), (16, (0, 0, 0), 'SINE', 'EASE_IN_OUT'), (32, (0, 4.2, 0), 'SINE', 'EASE_IN_OUT'), (44, (0, -1.0, 0), 'SINE', 'EASE_IN_OUT'), (52, (0, 0, 0))]); keys(G, 'rotation_euler', [(52, (0, 0, 0), 'BACK', 'EASE_OUT'), (62, (0, PI / 2, 0))])
    keys(D, 'rotation_euler', [(64, (0, 0, 0), 'SINE'), (70, (0, 0, 0), 'SINE', 'EASE_IN_OUT'), (94, (0, 0, -1.95), 'SINE', 'EASE_OUT'), (102, (0, 0, -1.86))]); I = kit._M['cf_int']; [key_glow(I, f, power=p, interp='LINEAR') for f, p in ((1, .02), (70, .02), (86, 3.0), (fin, 2.2))]; pl = point('in_c', (0, -.9, 1.1), 0, '#ffd98a', .3); key_light(pl, [(70, 0), (90, 150), (fin, 80)])
    # les fichiers sortent en ordre, puis plongent dans leurs dossiers
    E = list(EXT); X = ((-3.68, '#ff8787'), (-2.52, '#ffc94d'), (2.1, '#69db7c'), (3.26, '#74c0fc')); area('gauche', (-3.4, -5.2, 3.6), (-3.1, .2, .5), 2, 300, '#ffe9cf')
    for i in range(16):
        e = fichier(E[i % 8], (0, 0, 0), .8); f0 = 84 + round(i * 4.2); sg = -1 if i % 2 else 1; a, m, b = Vector((0, .1, 1.0)), Vector((sg * .9, -1.6, 1.9)), Vector((sg * (1.6 + (i % 4) * .7), -.6, 4.9)); T = 34
        for f in range(f0, f0 + T + 1, 2): u = (f - f0) / T; p = a * (1 - u) ** 2 + m * 2 * u * (1 - u) + b * u * u; key(e, 'location', f, p, 'LINEAR'); key(e, 'rotation_euler', f, (-.1, sg * u * 2 * PI, 0), 'LINEAR'); key(e, 'scale', f, (.8 * min(1, .25 + u * 3),) * 3, 'LINEAR')
        show(e, f0, min(f0 + T, 150))
    P = []
    for i, (x, c) in enumerate(X): d = dossier(c, (x, .25, .36), 1.12, None, .16); show(d, 151, None); P.append(d); d_ = [(151, (1.12,) * 3, 'SINE')]
    for i in range(8):
        x = X[i % 4][0]; sg = i // 4; f0 = 158 + i * 9; e = fichier(E[(i * 3) % 8], (0, 0, 0), .86); d = (x + (-.17 if sg == 0 else .17), .27 + .02 * sg, .72); keys(e, 'location', [(f0, (x, -.1, 4.2), 'SINE', 'EASE_IN'), (f0 + 15, (d[0], d[1], d[2] - .1), 'SINE', 'EASE_OUT'), (f0 + 20, (d[0], d[1], d[2] + .05), 'SINE', 'EASE_IN'), (f0 + 24, d)]); keys(e, 'rotation_euler', [(f0, (0, -2.4, 0), 'SINE'), (f0 + 15, (-.05, (-.1 if sg == 0 else .1), 0))]); show(e, f0, None); g = P[i % 4]; keys(g, 'scale', [(f0 + 14, (1.12,) * 3, 'SINE'), (f0 + 17, (1.2, 1.12, 1.0), 'SINE'), (f0 + 23, (1.12,) * 3, 'SINE')])
    # la ville s'illumine
    for n, k in (('led_c', 1.9), ('led_o', 1.8), ('piste', 2.2)): m = kit._M[n]; p = m.node_tree.nodes['E'].inputs['Strength'].default_value; [key_glow(m, f, power=p * v, interp='LINEAR') for f, v in ((1, .55), (150, .55), (172, k), (fin, k))]
    C = cle((-2.0, -1.4, 0), .35); C.regard(4, 1, 0); C.pose_tete(4, 0, 0, .25); C.bouche(46, 'oh'); C.sourcils(46, .02, 0); C.saute(66, 76, (-2.05, -1.4, 0), .35, 1, .16, .35); C.bouche(94, 'sourire'); C.bras_pose(80, (.35, .1, .3), (.35, .1, .3)); C.bras_pose(94, (2.2, .2, .4), (2.2, .2, .4), 'BACK', 'EASE_OUT'); C.pose_tete(100, -.15, 0, .2); C.pose_tete(148, -.15, 0, .2); C.pose_tete(152, 0, 0, 0); C.regard(152, 0, .3); cut(C.root, 'location', 151, (0, -1.9, 0)); cut(C.root, 'rotation_euler', 151, (0, 0, 0))
    for n, f in enumerate(range(160, 288, 18)): C.saute(f, f + 13, (0, -1.9, 0), 0, 1, .26, 0)
    for n, f in enumerate(range(151, 300, 10)): C.bras_pose(f, (2.6 if n % 2 else 1.9, .2, .35), (1.9 if n % 2 else 2.6, .2, .35))
    confettis(168, fin, ((-3.4, 3.4), (-3.4, .4), (3.2, 3.9)), 170)
    cam(1, 33, [(1, (-.42, -6.2, 1.4)), (66, (-.44, -5.8, 1.35))], [(1, (-.42, -.6, 1.02)), (66, (-.44, -.5, 1.05))]); cam(67, 30, [(67, (-.2, -6.0, 1.5)), (150, (0, -7.2, 1.7))], [(67, (-.2, -.4, 1.2)), (150, (0, 0, 1.9))]); cam(151, 30, [(151, (0, -7.6, 1.6)), (fin, (0, -8.3, 1.7))], [(151, (0, 0, 1.8)), (230, (0, 0, 1.55)), (fin, (0, 0, 1.5))]); return s


SCENES = {f.__name__.rstrip('_'): f for f in (intro, tapis_, bits, tailles, rangement, noms, final, victoire)}
if __name__ == '__main__': rendre(SCENES, sys.argv[sys.argv.index('--') + 1:], .3)
