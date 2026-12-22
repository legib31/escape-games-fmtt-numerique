"""L'atelier en panne (10 min) : ses sept cinématiques en 3D.

blender -b --python-exit-code 3 -P atelier10_scenes.py -- <scène> <dossier> [image | a,b,c | debut-fin | debut-fin/pas] [largeur] [échantillons]
Scènes : intro, secu, mdp, msg, circuit, boite, victoire
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_atelier import Boulon
from decor_atelier import *
from decor_tri import poussiere
from tri10_suite import pop, panneau, BLANC, ENCRE


# ---------------------------------------------------------------- outils
def monde(fin, lampe=420, cle=620, froid=300, ciel=2.4, amb=.55, xl=(-1.7, 1.9), droite=True):
    s = reset(); s.frame_start, s.frame_end = 1, fin
    s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#3a4c94'), 1); b[1].default_value = amb
    atelier(droite); kit._M['ciel_f'].node_tree.nodes['E'].inputs['Strength'].default_value = ciel
    L = [lampe_atelier(x, -.4, power=lampe) for x in xl]
    k = area('cle', (-3.6, -6.2, 3.3), (0, -.6, .9), 2.6, cle, '#ffe9cb'); f = area('froid', (4.2, -5.6, 3.1), (0, -.6, 1), 2.6, froid, '#b4ceff')
    poussiere(45, ((-4, 4), (-4, 1.2), (.3, 3)), fin)
    return s, L, k, f


def vie(B, fin):
    for f in range(1, fin + 30, 36): keys(B.ant, 'rotation_euler', [(f, (0, .12, 0)), (f + 18, (0, -.12, 0))])
    wiggle(B.corps, 'rotation_euler', 1, .025, 28, phase=4)


def pastille(genre, loc, f, k=1., parent=None):
    """Rond vert (bon) ou rouge (faux) qui apparaît."""
    e = empty('past', loc, parent); W = mat('blanc', '#f4fbf8', rough=.4)
    c = '#14b866' if genre == 'ok' else '#e3262b'
    cyl('p0', .15, .045, (0, 0, 0), mat('pa' + genre, c, rough=.55, coat=.1, emit=c, power=.5), e, 'Y', b=.011)
    if genre == 'ok': tube('p1', [(-.07, -.035, 0), (-.018, -.035, -.052), (.08, -.035, .06)], .018, W, e, smooth=False)
    else:
        for a in (-1, 1): box('p1', (.19, .025, .04), (0, -.035 - .0015 * a, 0), W, e, r=.008, rot=(0, a * PI / 4, 0))
    pop(e, f, k); return e


def question(loc, f, k=1., parent=None):
    e = empty('quest', loc, parent)
    cyl('q0', .15, .04, (0, 0, 0), mat('jaune_q', '#ffcf1a', rough=.55, coat=.1, emit='#ffb000', power=.35), e, 'Y', b=.01)
    text('q1', '?', .25, mat('encre', ENCRE, rough=.6), (0, -.026, 0), e, depth=.004); pop(e, f, k); return e


def danger(loc, f, k=1.):
    """Panneau triangulaire jaune."""
    e = empty('danger', loc); T = [(0, .2), (.215, -.16), (-.215, -.16)]
    r = lambda q: [(q * x, q * (y + .04) - .04) for x, y in T]
    shape('d0', r(1.12), .03, mat('encre', ENCRE, rough=.6), e, b=.014); shape('d1', r(.94), .034, mat('jaune_q', '#ffcf1a', rough=.55, coat=.1, emit='#ffb000', power=.35), e, (0, -.004, 0), b=.01)
    text('d2', '!', .27, mat('encre', ENCRE, rough=.6), (0, -.03, -.025), e, depth=.004); pop(e, f, k)
    for i in range(4): key(e, 'rotation_euler', f + 9 + i * 4, (0, (.12, -.1, .06, 0)[i], 0))
    return e


def vapeur(loc, f, n=5, dx=0., seed=1, taille=.07):
    rd = random.Random(seed); m = mat('vapeur', '#ffffff', rough=1, alpha=.3, emit='#cfe0ff', power=.12)
    for i in range(n):
        o = ball('vap', 1, loc, m, None, seg=20); f0 = f + i * 4; d = rd.randint(20, 30); x = dx + rd.uniform(-.14, .14)
        keys(o, 'location', [(f0, loc, 'SINE', 'EASE_OUT'), (f0 + d, (loc[0] + x, loc[1] + rd.uniform(-.05, .05), loc[2] + rd.uniform(.4, .65)))])
        t = taille * rd.uniform(.8, 1.3); keys(o, 'scale', [(0, (.0001,) * 3, 'CONSTANT'), (f0, (t * .3,) * 3, 'SINE', 'EASE_OUT'), (f0 + d * .5, (t,) * 3, 'SINE', 'EASE_IN'), (f0 + d, (.0001,) * 3)])
        o.visible_shadow = False


def etinc(loc, f, n=20, seed=1, v=1.8):
    from intro_tri10 import etincelles
    etincelles(loc, f, n, seed, v)


def confettis(f0, fin, zone=((-3, 3), (-3.6, .6), (3.0, 3.5)), n=150, seed=12):
    rd = random.Random(seed); ms = [mat('conf%d' % i, c, rough=.4, coat=.4) for i, c in enumerate(('#ffcf1a', '#2a6cff', '#ff5fa2', '#4dd0f7', '#14b866'))]
    for i in range(n):
        p = [rd.uniform(*z) for z in zone]; f = f0 + rd.randint(0, 40); v = rd.uniform(1.0, 1.6); T = max(2, int(p[2] / v * FPS))
        o = box('conf', (.045, .003, .07), p, ms[i % 5], r=0); o.visible_shadow = False; show(o, f, None)
        key(o, 'location', f, p, 'LINEAR'); key(o, 'location', f + T, (p[0] + rd.uniform(-.4, .4), p[1], .012), 'LINEAR')
        a = [rd.uniform(0, 6) for _ in range(3)]; key(o, 'rotation_euler', f, a, 'LINEAR'); key(o, 'rotation_euler', f + T, (0, 0, a[2]) if False else [round((q + rd.uniform(-14, 14)) / PI) * PI if j == 1 else q + rd.uniform(-14, 14) if j == 2 else PI / 2 for j, q in enumerate(a)], 'LINEAR')


def tuile(txt, k=1., nom='tuile'):
    e = empty(nom)
    shape('t0', rrect(.36, .43, .07), .085, mat('tuile', '#ffcf1a', rough=.5, coat=.15, emit='#ffb000', power=.25), e, b=.018)
    text('t1', txt, .36, mat('encre', ENCRE, rough=.6), (0, -.058, 0), e, depth=.005); e.scale = (k,) * 3
    return e


# ================================================================ 0. INTRODUCTION
def intro():
    fin = 324; s, L, k, fr = monde(fin, droite=False); noir = 186
    etabli(.75, .85)
    m_, o_ = perceuse(None, (1.2, .75, .9), (0, 0, .4)), tournevis(None, (.35, .6, .885), (PI / 2, 0, 1.1), '#e3262b')
    for l, m, R in L:
        key_light(l, [(1, 420), (150, 420), (152, 120), (155, 460), (166, 90), (169, 430), (noir, 0)], 'CONSTANT')
        for f, p in ((1, 9), (152, 2), (155, 10), (166, 2), (169, 9), (noir, .05)): key_glow(m, f, power=p)
    key_light(k, [(1, 620), (noir - 1, 620), (noir + 4, 95)]); key_light(fr, [(1, 300), (noir - 1, 300), (noir + 4, 330)])
    e = kit._M['ciel_f'].node_tree.nodes['E'].inputs['Strength']
    for f, v in ((1, 2.4), (noir - 1, 2.4), (noir + 6, .8)): e.default_value = v; e.keyframe_insert('default_value', frame=f)
    w = s.world.node_tree.nodes['Background'].inputs[1]
    for f, v in ((1, .55), (noir - 1, .55), (noir + 4, .28)): w.default_value = v; w.keyframe_insert('default_value', frame=f)
    gyro_mur(2.62, 1.5, 2.72, noir + 6, fin)
    # thermomètre géant
    Th = empty('THERMO', (-1.98, 1.5, 1.72)); W = mat('blanc', '#f4fbf8', rough=.4); RG = mat('merc', '#ff2a22', rough=.2, coat=1, emit='#ff2010', power=.5)
    shape('th0', rrect(.24, 1.15, .115), .04, W, Th, (0, 0, .1), b=.01); cyl('th1', .16, .06, (0, -.01, -.5), W, Th, 'Y', b=.015); cyl('th2', .115, .08, (0, -.02, -.5), RG, Th, 'Y', b=.02)
    c = empty('colonne', (0, -.035, -.42), Th); box('th3', (.07, .02, 1.0), (0, 0, .5), RG, c, r=.008)
    for i in range(7): box('grad', (.05, .01, .012), (.085, -.03, -.25 + i * .13), mat('b_nuit', '#141a33'), Th, r=0)
    keys(c, 'scale', [(1, (1, 1, .28), 'LINEAR'), (40, (1, 1, .32), 'SINE', 'EASE_IN'), (150, (1, 1, .98))])
    # tableau des batteries
    P = empty('JAUGE', (1.12, 1.38, 1.75)); N = mat('b_nuit', '#141a33')
    show_ = []
    fo = box('j0', (2.15, .06, 1.12), (0, 0, 0), N, P, r=.05); shape('j1', [rrect(2.12, 1.09, .1), rrect(2.06, 1.03, .08)], .02, mat('b_bleu', '#2346d6'), P, (0, -.035, 0), b=.006)
    text('jt', 'BATTERIES DE BOULON', .115, glow('j_txt', '#a9c4ff', 1.5), (0, -.045, .4), P, depth=.002)
    for i in range(4):
        x = -.72 + i * .48
        shape('jc', [rrect(.36, .56, .06), rrect(.31, .51, .045)], .03, mat('acier', '#aeb8c1'), P, (x, -.05, -.02), b=.004); box('jb', (.14, .03, .05), (x, -.05, .29), mat('acier', '#aeb8c1'), P, r=.008)
        g = glow('cell%d' % i, '#ffd400', 1.6); q = empty('jg', (x, -.06, -.02), P); shape('jf', rrect(.27, .47, .035), .02, g, q, b=.002)
        f = 214 + i * 13
        key_glow(g, 1, '#ffd400', 1.6); key_glow(g, f - 6, '#ff5a1f', 2.6); key_glow(g, f - 4, '#ffd400', .5); key_glow(g, f - 2, '#ff2a1a', 3)
        show(q, 1, f)
    z = empty('zero', (0, -.05, -.42), P); text('zt', '0 %', .2, glow('z_txt', '#ff4434', 3), (0, 0, 0), z, depth=.004); pop(z, 262)
    # Boulon
    B = Boulon((-3.6, -1.0, 0)); vie(B, fin); B.bouche(1, 'sourire'); B.sourcils(1, .01, 0); B.yeux_(1); B.pose_tete(1)
    cl = cle_plate(B.bras[1][2], (0, 0, -.12), (PI / 2 + .3, 0, 0), .62)
    B.bras_pose(1, (.15, .35, .5), (.25, .9, .9))
    for i, f in enumerate(range(4, 46, 7)): B.bras_pose(f, (.15, .45 if i % 2 else -.35, .4), (.25, .8 if i % 2 else 1.05, .9))
    B.marche(1, 50, (-.55, -1.75), .15); B.clin(30); B.clin(62)
    B.tourne([(1, 1.6), (60, 1.9), (104, 5), (150, 9), (170, 13), (176, 3), (184, 0)])
    B.bras_pose(60, (.3, .3, .6), (.3, .5, .8)); B.pose_tete(56); B.pose_tete(70, -.12, .05, .6); B.pose_tete(84, -.12, .05, .6); B.bouche(78, 'plat'); B.sourcils(78, .02, -.1); B.pose_tete(94, .28, 0, 0)
    B.bras_pose(88, (.3, .3, .6), (.3, .5, .8)); B.bras_pose(98, (.35, .8, 1.5), (.35, .8, 1.5))
    H = lambda dx, dz: (-.55 + dx, -1.75, 1.32 + dz)
    vapeur(H(.24, .0), 74, 4, .15, 1); vapeur(H(-.2, .0), 86, 4, -.15, 2); vapeur(H(.24, 0), 104, 9, .2, 3, .09); vapeur(H(-.22, 0), 110, 9, -.2, 4, .09); vapeur(H(.05, .1), 176, 8, .05, 6, .1)
    B.pose_tete(105, .1, 0, 0); B.bouche(105, 'oh'); B.yeux_(105); B.yeux_(110, (1.15, 1.2)); B.sourcils(110, .022, -.35); B.pose_tete(128, -.05, .12, .15); B.pose_tete(142, -.05, -.12, -.15); B.pose_tete(156, 0, .1, 0)
    B.bras_pose(112, (.9, .5, 1.6), (.9, .5, 1.6)); B.bras_pose(150, (1.1, .4, 1.8), (1.1, .4, 1.8))
    wiggle(B.root, 'location', 0, .035, 1.6, 118, 184, 2); wiggle(B.tete, 'rotation_euler', 1, .12, 1.8, 132, 184, 5)
    etinc(H(.1, .25), 151, 22, 2, 1.8); etinc(H(-.28, .02), 166, 20, 5, 1.8); etinc(H(.3, .05), 178, 28, 8, 2.2)
    for f, p in ((1, 2), (152, .3), (155, 2.8), (166, .2), (169, 2.4), (178, .4), (181, 2), (noir, .0), (268, .3), (270, .0), (274, .55), (276, .15), (280, .7)): key_glow(B.face, f, power=p); key_glow(B.reflet, f, power=p * 1.15)
    key_glow(B.boule_m, 1, power=1.1); key_glow(B.boule_m, noir, power=.03)
    # il s'affaisse, puis nous regarde
    key(B.corps, 'rotation_euler', 183, (0, 0, 0)); key(B.corps, 'rotation_euler', 202, (.2, 0, 0), 'BOUNCE', 'EASE_OUT'); B.pose_tete(180, 0, 0, 0); B.pose_tete(204, .5, .08, 0, 'BOUNCE', 'EASE_OUT')
    B.bras_pose(182, (1.1, .4, 1.8), (1.1, .4, 1.8)); B.bras_pose(200, (.08, .1, .1), (.08, .1, .1), 'BOUNCE', 'EASE_OUT')
    B.bouche(noir, 'triste'); B.yeux_(noir, (1, .7)); B.sourcils(noir, 0, -.45); B.pose_tete(268, .5, .08, 0); B.pose_tete(290, .02, .12, .1); B.clin(300, (1, .7)); key(B.corps, 'rotation_euler', 268, (.2, 0, 0)); key(B.corps, 'rotation_euler', 290, (.1, 0, 0))
    c, v = camera('p1', 1, 32, 4); keys(c, 'location', [(1, (-1.4, -6.6, 1.7), 'SINE', 'EASE_IN_OUT'), (104, (-.7, -5.1, 1.35))]); keys(v, 'location', [(1, (-1.0, -.9, 1.25), 'SINE', 'EASE_IN_OUT'), (104, (-.75, -1.4, 1.02))])
    c, v = camera('p2', 105, 42, 2.6); keys(c, 'location', [(105, (-.15, -4.6, 1.15), 'SINE', 'EASE_IN_OUT'), (190, (-.4, -3.75, 1.1))]); keys(v, 'location', [(105, (-.55, -1.75, 1.06)), (190, (-.55, -1.75, 1.0))])
    for a in (0, 2): wiggle(c, 'location', a, .03, 2, 148, 186, a)
    c, v = camera('p3', 191, 32, 4); keys(c, 'location', [(191, (.6, -6.6, 1.45), 'SINE', 'EASE_IN_OUT'), (fin, (.15, -5.7, 1.35))]); keys(v, 'location', [(191, (.2, -.9, 1.3), 'SINE', 'EASE_IN_OUT'), (fin, (.15, -1.0, 1.18))])
    return s


# ================================================================ 1. INSPECTION DE SÉCURITÉ
def secu():
    fin = 216; s, L, k, fr = monde(fin, 380, 560, 280)
    etabli(1.15, .5); D = perceuse(None, (1.0, .15, .92), (0, 0, -.5), 1.35)          # la perceuse tourne toute seule
    me = [o for o in D.children if o.name.startswith('meche')][0]
    key(me, 'rotation_euler', 1, 0, 'LINEAR', idx=0); key(me, 'rotation_euler', fin, 60, 'LINEAR', idx=0); wiggle(D, 'rotation_euler', 2, .06, 1.5, phase=2); wiggle(D, 'location', 0, .012, 1.2, phase=6)
    S = scie(None, (.12, .22, .885), (PI / 2, 0, PI), 1.25); key(S, 'rotation_euler', 1, (PI / 2, 0, PI)); wiggle(S, 'rotation_euler', 1, .05, 16, phase=3)      # la scie dépasse de l'établi
    # un câble en travers et une flaque
    tube('rall', [(2.6, .2, .02), (1.6, -.9, .02), (.8, -.75, .02), (.2, -1.35, .02), (-.5, -1.0, .02), (-1.0, -.1, .02), (-2.0, .9, .02), (-2.6, 1.4, .3)], .022, mat('orange_o', '#ff6a1a', rough=.35, coat=.7))
    shape('flaque', [(.48 * math.cos(a) * (1 + .16 * math.sin(3 * a)), .3 * math.sin(a) * (1 + .2 * math.cos(2 * a))) for a in [2 * PI * i / 40 for i in range(40)]], .004, mat('eau', '#6fc4ff', rough=.06, coat=1, emit='#6fc4ff', power=.12), None, (.42, -1.2, .006), (0, 0, 0), b=.003)
    H = marteau(None, (-2.2, .72, .93), (0, PI / 2 - .25, .5), 1.2); key(H, 'rotation_euler', 1, (0, PI / 2 - .25, .5)); wiggle(H, 'rotation_euler', 1, .07, 14, phase=9)
    H.location.z = .68
    for loc, f, kk in (((-2.35, .3, 1.06), 66, .95), ((.42, -1.3, .5), 100, .95), ((1.0, -.05, 1.62), 134, 1.15)): danger(loc, f, kk)
    # Boulon et sa grande loupe
    B = Boulon((-3.8, -1.2, 0)); B.root.scale = (1.08,) * 3; vie(B, fin); B.tourne([(1, 1.4), (fin, 1.4)]); B.bouche(1, 'plat'); B.yeux_(1); B.sourcils(1, 0, .12)
    lo = empty('LOUPE', (0, 0, -.06), B.bras[1][2]); J = mat('b_jaune', '#ffcf0a')
    cyl('lm', .022, .2, (0, 0, -.1), mat('manche', '#c98a4b', **BOIS), lo, b=.006); tube('lc', [(.15 * math.cos(2 * PI * i / 30), 0, -.35 + .15 * math.sin(2 * PI * i / 30)) for i in range(30)], .02, J, lo, closed=True); cyl('lv', .145, .012, (0, 0, -.35), mat('verre_l', '#dff6ff', rough=.03, trans=.95, ior=1.2), lo, 'Y', b=0)
    tenue = (.55, 1.0, 1.5, .5)
    B.bras_pose(1, (.2, .3, .5), tenue)
    B.marche(1, 48, (-.95, -2.0), .4); B.pose_tete(1, .05, 0, .3); B.pose_tete(54, 0, 0, .2)
    # il inspecte : le tabouret, le sol, l'établi
    B.pose_tete(64, -.05, 0, -1.15); B.yeux_(62); B.yeux_(68, (1.2, 1.25)); B.sourcils(68, .02, -.1); B.bouche(68, 'oh'); B.pose_tete(88, -.05, 0, -1.1)
    B.pose_tete(98, .3, 0, .55); B.pose_tete(120, .3, 0, .6); B.pose_tete(131, -.1, 0, .85); B.pose_tete(152, -.1, 0, .85); B.clin(92, (1.2, 1.25)); B.clin(126, (1.2, 1.25))
    B.bras_pose(56, (.3, .3, .5), tenue); B.bras_pose(70, (1.0, .3, .9), tenue); B.bras_pose(96, (.4, .3, .7), (.5, .9, .7, .4)); B.bras_pose(130, (.4, .3, .7), (.8, 1.3, .5, .2)); B.bras_pose(150, (.4, .3, .7), (.8, 1.3, .5, .2))
    B.pose_tete(170, -.05, .1, -.3); B.bouche(164, 'sourire'); B.sourcils(164, .015, 0); B.yeux_(168, (1.05, 1.05)); B.clin(180); B.bras_pose(170, (1.5, .5, .9), (.6, 1.1, 1.6, .5), 'BACK', 'EASE_OUT')
    c, v = camera('p1', 1, 30, 4); keys(c, 'location', [(1, (-1.0, -6.4, 1.75), 'SINE', 'EASE_IN_OUT'), (64, (-.7, -6.1, 1.65), 'SINE', 'EASE_IN_OUT'), (140, (-.05, -5.9, 1.6), 'SINE', 'EASE_IN_OUT'), (fin, (-.2, -5.7, 1.5))])
    keys(v, 'location', [(1, (-1.0, -.8, 1.05), 'SINE', 'EASE_IN_OUT'), (64, (-.75, -.8, 1.02), 'SINE', 'EASE_IN_OUT'), (140, (-.15, -.8, 1.0), 'SINE', 'EASE_IN_OUT'), (fin, (-.2, -.9, 1.0))])
    return s


# ================================================================ 2. L'ORDINATEUR VERROUILLÉ
def mdp():
    fin = 216; s, L, k, fr = monde(fin, 260, 430, 260, 1.7, .45)
    X, Y, H = .55, -1.35, .78; etabli(X, Y, 3.1, .85, H, 'BUREAU', False)
    N = mat('b_nuit', '#141a33'); A = mat('acier', '#aeb8c1')
    O = empty('ORDI', (X, Y + .05, H)); box('o0', (.55, .32, .03), (0, 0, .015), N, O, r=.012); box('o1', (.1, .06, .3), (0, .08, .16), A, O, r=.012)
    E = empty('ecran_o', (0, .02, .72), O); box('o2', (1.55, .07, .98), (0, .02, 0), N, E, r=.035); box('o3', (1.44, .02, .87), (0, -.022, 0), mat('ecr_b', '#1a3fd0', rough=.25, emit='#1f4de0', power=.9), E, r=.012)
    cj = glow('jaune_l', '#ffd400', 1.6); box('cad0', (.17, .02, .13), (0, -.04, .24), cj, E, r=.02); tube('cad1', [(-.05, -.04, .3), (-.05, -.04, .35), (0, -.04, .39), (.05, -.04, .35), (.05, -.04, .3)], .014, cj, E)
    text('mt', 'MOT DE PASSE', .095, glow('txt_b', '#dfe8ff', 1.5), (0, -.038, .08), E, depth=.002)
    shape('champ', rrect(.92, .17, .04), .01, mat('champ', '#ffffff', rough=.4, emit='#ffffff', power=.7), E, (0, -.036, -.07), b=.002)
    for i in range(6):
        p = empty('pt', (-.33 + i * .132, -.05, -.07), E); cyl('p', .03, .012, (0, 0, 0), N, p, 'Y', b=.002); pop(p, 24 + i * 5, d=4)
    er = panneau('Mot de passe incorrect', 1.12, .17, '#e3262b', BLANC, (0, -.06, -.29), .085, E, .5, 'err', .03); pop(er, 62)
    keys(O, 'rotation_euler', [(61, (0, 0, 0))] + [(63 + i * 2, (0, (-.035 if i % 2 else .035) * (1 - i / 8), 0)) for i in range(8)] + [(80, (0, 0, 0))])
    C = empty('clavier', (0, -.27, .02), O); box('k0', (.8, .24, .03), (0, 0, 0), N, C, r=.012)
    for a in range(12):
        for b in range(4): box('kt', (.05, .043, .02), (-.36 + a * .0655, -.08 + b * .054, .022), mat('touche', '#c5d3ff', rough=.5), C, r=.006, seg=2)
    # les indices
    def indice(e, f, q): pop(e, f); question(q, f + 22)
    p = empty('postit', (X + .86, Y - .06, H + 1.0), None, (0, .12, 0)); box('pi', (.36, .012, .36), (0, 0, 0), mat('postit', '#fff176', rough=.7, emit='#fff176', power=.15), p, r=.003)
    for i, w in enumerate((.24, .2, .26)): box('li', (w, .006, .014), (-.02 - (.26 - w) / 2, -.009, .08 - i * .07), mat('encre_b', '#5c4d00', rough=.7), p, r=0)
    indice(p, 88, (X + 1.06, Y - .12, H + 1.2))
    ph = empty('photo', (X - 1.18, Y - .12, H + .27), None, (-.12, 0, .22)); box('ph0', (.52, .04, .5), (0, 0, 0), mat('chene2', '#9a6636', **BOIS), ph, r=.015); box('ph1', (.43, .02, .41), (0, -.02, 0), mat('ciel_p', '#a5d8ff', rough=.6), ph, r=.004)
    OR = mat('chat', '#ff9a2b', rough=.7); shape('ch0', oval(.115, .1), .02, OR, ph, (0, -.04, -.04), b=.004)
    for sg in (-1, 1):
        shape('ch1', [(sg * .03, .07), (sg * .105, .03), (sg * .1, .15)], .018, OR, ph, (0, -.04, -.04), b=.003); shape('ch2', oval(.016, .022, 16), .006, mat('encre', ENCRE), ph, (sg * .042, -.057, -.03), b=.001)
        for z in (-.012, .012): tube('ms', [(sg * .06, -.058, -.075), (sg * .15, -.058, -.075 + z * 2)], .003, mat('encre', ENCRE), ph)
    shape('ch3', [(-.014, .01), (.014, .01), (0, -.01)], .006, mat('nez', '#ff5f8f'), ph, (0, -.058, -.065), b=.001)
    indice(ph, 100, (X - 1.0, Y - .3, H + .68))
    ca = empty('carte', (X + 1.13, Y - .12, H + .2)); RO = mat('rose', '#ffd3e4', rough=.6); 
    for sg, m in ((-1, mat('blanc', '#f4fbf8', rough=.4)), (1, RO)):
        q = empty('volet', (0, 0, 0), ca, (0, 0, sg * -.42)); box('vo', (.26, .008, .38), (sg * .13, 0, 0), m, q, r=.002)
        if sg > 0: text('v40', '40', .16, mat('rose_f', '#d6336c', rough=.5), (.13, -.008, .02), q, depth=.002)
        else:
            box('ga', (.14, .01, .08), (-.13, -.01, -.06), mat('nez', '#ff5f8f'), q, r=.006); box('ga2', (.145, .012, .025), (-.13, -.011, -.02), mat('blanc', '#f4fbf8'), q, r=.004)
            for i in (-1, 0, 1): cyl('bo', .006, .05, (-.13 + i * .04, -.012, .015), mat('b_jaune', '#ffcf0a'), q, b=0)
    indice(ca, 112, (X + 1.3, Y - .3, H + .55))
    B = Boulon((-3.4, -1.3, 0)); B.root.scale = (1.05,) * 3; vie(B, fin); B.tourne([(1, 1.3), (fin, 1.3)]); B.bouche(1, 'sourire'); B.yeux_(1); B.sourcils(1); B.bras_pose(1, (.2, .3, .6), (.2, .3, .6))
    B.marche(1, 26, (-1.62, -1.9), 1.0); B.pose_tete(1); B.pose_tete(34, -.1, 0, .15); B.bras_pose(28, (.2, .3, .6), (.4, .8, 1.4)); B.pose_tete(62, -.1, 0, .15); B.bouche(64, 'oh'); B.yeux_(62); B.yeux_(67, (1.2, 1.25)); B.sourcils(66, .02, -.2)
    key(B.corps, 'rotation_euler', 62, (0, 0, 0)); key(B.corps, 'rotation_euler', 68, (-.13, 0, 0), 'BACK', 'EASE_OUT'); key(B.corps, 'rotation_euler', 84, (0, 0, 0)); B.bras_pose(62, (.2, .3, .6), (.4, .8, 1.4)); B.bras_pose(69, (.9, .2, .7), (.9, .2, .7), 'BACK', 'EASE_OUT')
    B.pose_tete(92, -.2, 0, .1); B.pose_tete(104, .15, 0, -.1); B.pose_tete(118, 0, .05, .1); B.clin(98, (1.2, 1.25)); B.clin(126, (1.1, 1.15))
    B.pose_tete(140, -.05, .08, -1.0); B.bouche(136, 'sourire'); B.yeux_(136, (1.05, 1.05)); B.sourcils(136, .015, 0); B.clin(156); B.bras_pose(130, (.3, .3, .7), (.3, .3, .7)); B.bras_pose(146, (.35, .4, .9), (1.25, .6, .7), 'BACK', 'EASE_OUT')
    c, v = camera('p1', 1, 30, 4); keys(c, 'location', [(1, (.3, -5.5, 1.6), 'SINE', 'EASE_IN_OUT'), (80, (.0, -5.3, 1.5), 'SINE', 'EASE_IN_OUT'), (fin, (.1, -5.5, 1.5))]); keys(v, 'location', [(1, (.0, -1.35, 1.22), 'SINE', 'EASE_IN_OUT'), (80, (-.08, -1.35, 1.2), 'SINE', 'EASE_IN_OUT'), (fin, (.02, -1.35, 1.12))])
    return s


# ================================================================ 3. MESSAGES PIÉGÉS
def msg():
    fin = 228; s, L, k, fr = monde(fin, 260, 460, 280, 1.6, .45)
    X, Y = .55, -1.1; N = mat('b_nuit', '#141a33'); P = empty('TEL', (X, Y, 1.36), None, (-.06, 0, 0))
    box('t0', (1.6, .12, 2.55), (0, .06, 0), N, P, r=.055, seg=5); shape('t1', rrect(1.46, 2.32, .1), .01, mat('ecr_c', '#dfe7fb', rough=.3, emit='#dfe7fb', power=.42), P, (0, -.008, 0), b=.002)
    shape('t2', rrect(1.46, .3, .09), .014, mat('b_bleu', '#2346d6'), P, (0, -.014, 1.01), b=.002); text('t3', 'Messagerie de Boulon', .115, mat('blanc_e', '#ffffff', emit='#ffffff', power=.5), (0, -.03, 1.0), P, depth=.002)
    keys(P, 'location', [(1, (X, Y, -1.4), 'CONSTANT'), (4, (X, Y, -1.4), 'BACK', 'EASE_OUT'), (22, (X, Y, 1.36))])
    M = []
    for i, (de, c, a, b) in enumerate((('Super Cadeau', '#e3262b', 'Tu as gagné un cadeau !', 'Clique vite ici >>>'), ('Ta prof', '#2346d6', 'Lunettes de protection', 'pour l’atelier lundi.'), ('Service Jeux', '#e3262b', 'Ton compte va fermer !', 'Envoie ton mot de passe.'), ('Maman', '#e64980', 'Je viens te chercher', 'à 16 h devant l’école.'))):
        e = empty('msg%d' % i, (X, Y - .16, 1.36 + .58 - i * .5)); shape('m0', rrect(1.62, .43, .1), .05, mat('blanc', '#f4fbf8', rough=.4), e, b=.012)
        cyl('m1', .105, .03, (-.64, -.045, .05), mat('av' + c, c, rough=.35, coat=.6), e, 'Y', b=.006); text('m2', '?P?M'[i], .13, mat('blanc_e', '#ffffff'), (-.64, -.064, .05), e, depth=.002)
        for t, tz, sz, m in ((de, .12, .092, mat('b_bleu', '#2346d6')), (a, -.01, .092, mat('encre', ENCRE, rough=.6)), (b, -.125, .092, mat('encre', ENCRE, rough=.6))):
            q = text('mt', t, sz, m, (-.48, -.042, tz), e, depth=.001); q.data.align_x = 'LEFT'
        pop(e, 26 + i * 13); M.append(e)
    # l'hameçon pêche le premier message
    H = empty('HAMECON', (0, 0, 0)); A = mat('chrome', '#d2dae0', rough=.14, metal=1)
    cyl('fil', .007, 5, (0, 0, 2.6), mat('fil', '#dfe6ee', rough=.4), H, b=0); tube('ha', [(0, 0, .12), (0, 0, -.06), (-.02, 0, -.17), (-.1, 0, -.22), (-.18, 0, -.17), (-.2, 0, -.06)], .02, A, H); tube('hb', [(-.2, 0, -.06), (-.15, 0, -.11)], .013, A, H); tube('hc', [(.035 * math.cos(a), 0, .15 + .035 * math.sin(a)) for a in [2 * PI * i / 16 for i in range(16)]], .01, A, H, closed=True)
    x0 = X + .62; zc = 1.36 + .58 + .2
    keys(H, 'location', [(1, (x0, Y - .27, 4.4), 'CONSTANT'), (84, (x0, Y - .27, 4.4), 'SINE', 'EASE_OUT'), (106, (x0, Y - .27, zc - .02), 'SINE', 'EASE_IN_OUT'), (114, (x0, Y - .27, zc - .02), 'BACK', 'EASE_OUT'), (124, (x0, Y - .27, zc + .26), 'SINE', 'EASE_IN_OUT'), (170, (x0, Y - .27, zc + .3), 'SINE', 'EASE_IN_OUT'), (fin, (x0, Y - .27, zc + .26))])
    e = M[0]; p = Vector(e.location)
    keys(e, 'location', [(1, p, 'CONSTANT'), (114, p, 'BACK', 'EASE_OUT'), (124, p + Vector((0, -.06, .24)), 'SINE', 'EASE_IN_OUT'), (170, p + Vector((0, -.06, .28)), 'SINE', 'EASE_IN_OUT'), (fin, p + Vector((0, -.06, .24)))])
    keys(e, 'rotation_euler', [(114, (0, 0, 0), 'BACK', 'EASE_OUT'), (124, (0, -.16, 0)), (136, (0, -.07, 0)), (148, (0, -.13, 0)), (162, (0, -.09, 0)), (190, (0, -.11, 0)), (fin, (0, -.1, 0))])
    for i, (g, f) in enumerate((('non', 140), ('ok', 156), ('non', 148), ('ok', 164))): pastille(g, (.9, -.06, 0), f, 1.15, M[i])
    B = Boulon((-3.4, -1.2, 0)); B.root.scale = (1.12,) * 3; vie(B, fin); B.tourne([(1, 1.4), (fin, 1.4)]); B.bouche(1, 'sourire'); B.yeux_(1); B.sourcils(1); B.bras_pose(1, (.2, .3, .6), (.2, .3, .6))
    B.marche(1, 28, (-1.25, -2.0), .85); B.pose_tete(1); B.pose_tete(36, -.25, 0, .1); B.clin(52); B.pose_tete(98, -.3, 0, .1); B.bras_pose(30, (.2, .3, .6), (.3, .6, 1.3)); B.bras_pose(112, (.2, .3, .6), (.3, .6, 1.3))
    B.bouche(114, 'oh'); B.yeux_(112); B.yeux_(118, (1.25, 1.3)); B.sourcils(116, .022, -.3); key(B.corps, 'rotation_euler', 112, (0, 0, 0)); key(B.corps, 'rotation_euler', 120, (-.15, 0, 0), 'BACK', 'EASE_OUT'); key(B.corps, 'rotation_euler', 138, (0, 0, 0)); B.bras_pose(121, (1.1, .2, .7), (1.1, .2, .7), 'BACK', 'EASE_OUT')
    B.pose_tete(146, -.2, 0, .05); B.pose_tete(180, -.05, .1, -.85); B.bouche(174, 'plat'); B.yeux_(174, (1.05, 1.05)); B.sourcils(174, .01, .2); B.clin(192); B.bras_pose(168, (.4, .3, .7), (.4, .3, .7)); B.bras_pose(184, (.3, .3, .6), (.9, 1.2, 1.5), 'BACK', 'EASE_OUT')
    c, v = camera('p1', 1, 28.5, 4.5); keys(c, 'location', [(1, (.2, -5.9, 1.5), 'SINE', 'EASE_IN_OUT'), (100, (0, -5.4, 1.5), 'SINE', 'EASE_IN_OUT'), (fin, (0, -5.2, 1.5))]); keys(v, 'location', [(1, (-.1, -1.2, 1.32), 'SINE', 'EASE_IN_OUT'), (100, (-.05, -1.2, 1.38), 'SINE', 'EASE_IN_OUT'), (fin, (-.02, -1.2, 1.36))])
    return s


# ================================================================ 4. LE CIRCUIT DU VENTILATEUR
def circuit():
    fin = 228; s, L, k, fr = monde(fin, 240, 460, 260, 1.6, .45)
    X, Y, Z = .15, -.7, 1.62; T = empty('TABLEAU', (X, Y, Z)); W2 = mat('chene2', '#9a6636', **BOIS); N = mat('b_nuit', '#141a33')
    box('b0', (2.75, .08, 1.9), (0, .05, 0), W2, T, r=.03); box('b1', (2.6, .03, 1.75), (0, 0, 0), mat('plan', '#17339c', rough=.5, emit='#17339c', power=.3), T, r=.01)
    for i in range(1, 13): box('g', (.004, .004, 1.75), (-1.3 + i * .2, -.017, 0), mat('grille_b', '#3f62d8', rough=.6), T, r=0)
    for i in range(1, 9): box('g', (2.6, .004, .004), (0, -.017, -.875 + i * .2), mat('grille_b', '#3f62d8'), T, r=0)
    for x in (-1.1, 1.1): box('pi', (.09, .09, 1.0), (x, .1, -1.2), W2, T, r=.012); box('pi2', (.12, .7, .06), (x, .1, -1.59), W2, T, r=.012)
    text('tt', 'SCHÉMA DU VENTILATEUR', .105, glow('txt_b', '#dfe8ff', 1.5), (0, -.02, .77), T, depth=.002)
    fil = glow('fil_c', '#8fb2ff', .9); hx, hz = .95, .5
    for a, b in (((-hx, -hz), (hx, -hz)), ((-hx, hz), (-.27, hz)), ((.27, hz), (hx, hz)), ((-hx, hz), (-hx, .24)), ((-hx, -.24), (-hx, -hz)), ((hx, hz), (hx, .24)), ((hx, -.24), (hx, -hz))): tube('fil', [(a[0], -.04, a[1]), (b[0], -.04, b[1])], .017, fil, T, smooth=False)
    cases = {'haut': (0, hz), 'g': (-hx, 0), 'd': (hx, 0)}
    for i, (n, (x, z)) in enumerate(cases.items()):
        g = glow('case_%s' % n, '#ffd400', 1); shape('case', [rrect(.46, .4, .06), rrect(.42, .36, .05)], .012, g, T, (x, -.04, z), b=.002); text('cq', '?', .25, g, (x, -.045, z), T, depth=.003)
        for f in range(1 + i * 8, fin, 24): key_glow(g, f, power=2.6); key_glow(g, f + 9, power=.7)
    he = empty('he', (0, -.06, -.06), T)
    for a in (0, 120, 240): q = empty('pa', (0, 0, 0), he, rot=(0, math.radians(a), 0)); shape('pale', oval(.08, .125), .012, mat('b_jaune', '#ffcf0a'), q, (0, 0, .15), b=.004)
    cyl('mo', .06, .06, (0, 0, 0), mat('acier', '#aeb8c1'), he, 'Y', b=.01); shape('ce', [oval(.32, .32, 48), oval(.3, .3, 48)], .012, mat('blanc_e', '#ffffff'), T, (0, -.035, -.06), b=.002)
    keys(he, 'rotation_euler', [(1, (0, 0, 0)), (118, (0, 0, 0), 'SINE'), (126, (0, .35, 0), 'SINE'), (138, (0, -.1, 0)), (148, (0, 0, 0)), (178, (0, 0, 0), 'SINE'), (186, (0, .35, 0)), (198, (0, -.1, 0)), (208, (0, 0, 0))])
    # le courant part, et s'arrête au premier trou
    cu = glow('courant', '#ffe04a', 9)
    for f0 in (92, 152):
        for j in range(4):
            o = ball('cou', .034 - j * .005, (0, 0, 0), cu, T); f = f0 + j * 2
            keys(o, 'location', [(f, (-hx, -.05, -.24), 'LINEAR'), (f + 7, (-hx, -.05, -hz), 'LINEAR'), (f + 24, (hx, -.05, -hz), 'LINEAR'), (f + 30, (hx, -.05, -.24), 'CONSTANT')]); show(o, f, f + 31 + (3 - j))
        etinc((X + hx, Y - .12, Z - .22), f0 + 30, 16, f0, 1.1)
    # les pièces
    def carte(i, lab, x, z, f):
        e = empty('piece%d' % i, (x, Y - .5, z)); shape('c0', rrect(.62, .58, .09), .035, mat('blanc', '#f4fbf8', rough=.4), e, b=.01); text('c1', lab, .1 if len(lab) < 9 else .082, mat('encre', ENCRE, rough=.6), (0, -.034, -.2), e, depth=.002)
        o = empty('obj', (0, -.12, .06), e); pop(e, f)
        for n, q in enumerate(range(f + 12, fin + 30, 26)): key(e, 'location', q, (x, Y - .5, z + (.03 if (n + i) % 2 else -.02)), 'SINE', 'EASE_IN_OUT')
        return o
    A = mat('acier', '#aeb8c1'); K = mat('caout', '#121416')
    o = carte(0, 'Pile', -1.72, 2.12, 30); cyl('a', .085, .27, (.03, 0, 0), N, o, 'X', b=.012); cyl('a', .087, .1, (-.1, 0, 0), mat('orange_o', '#ff6a1a'), o, 'X', b=.012); cyl('a', .03, .03, (.18, 0, 0), A, o, 'X', b=.004); text('a', '+', .13, mat('blanc_e', '#ffffff'), (.07, -.09, 0), o, depth=.002)
    o = carte(1, 'Gomme', -1.92, 1.42, 38); g = empty('g', (0, 0, 0), o, (0, -.2, .2)); box('a', (.17, .1, .13), (-.08, 0, 0), mat('gomme_r', '#ff7fa8', rough=.7), g, r=.025); box('a', (.17, .1, .13), (.08, 0, 0), mat('gomme_b', '#4dabf7', rough=.7), g, r=.025)
    o = carte(2, 'Bouchon', -1.72, .74, 46); cyl('a', .09, .2, (0, 0, 0), mat('liege', '#c98f55', rough=.9, tint=.4, scale=20, bump=.3), o, r2=.115, b=.012)
    o = carte(3, 'Interrupteur', 1.95, 2.16, 54); box('a', (.32, .12, .05), (0, 0, -.08), N, o, r=.012); cyl('a', .025, .09, (-.11, 0, -.03), A, o); cyl('a', .025, .09, (.11, 0, -.03), A, o); lv = empty('lv', (-.11, 0, .01), o, (0, -.55, 0)); box('a', (.24, .05, .022), (.12, 0, 0), mat('rouge', '#e3262b', rough=.28, coat=.8), lv, r=.006)
    o = carte(4, 'Moteur', 1.95, 1.49, 62); cyl('a', .11, .2, (0, 0, 0), A, o, 'X', b=.015); cyl('a', .115, .05, (-.06, 0, 0), mat('b_bleu', '#2346d6'), o, 'X', b=.008); cyl('a', .016, .1, (.14, 0, 0), A, o, 'X', b=.003); text('a', 'M', .12, mat('encre', ENCRE), (.03, -.115, 0), o, depth=.003)
    B = Boulon((3.5, -1.6, 0)); B.root.scale = (.88,) * 3; vie(B, fin); B.bouche(1, 'plat'); B.yeux_(1); B.sourcils(1); B.bras_pose(1, (.2, .3, .6), (.2, .3, .6)); B.tourne([(1, 0), (fin, 0)])
    B.marche(1, 30, (1.52, -2.3), -.75); B.pose_tete(1); B.pose_tete(40, -.3, 0, -.15); B.pose_tete(92, -.3, 0, -.1); B.pose_tete(118, -.3, 0, .15); B.bouche(122, 'triste'); B.yeux_(120); B.yeux_(126, (1.15, 1.15)); B.sourcils(124, .015, -.35); B.clin(74)
    B.bras_pose(90, (.2, .3, .6), (.3, .5, 1.2)); B.bras_pose(130, (.8, .5, 1.4), (.8, .5, 1.4), 'BACK', 'EASE_OUT'); B.pose_tete(150, .3, 0, .6); B.pose_tete(166, .3, 0, .6); B.pose_tete(186, -.05, -.1, .7); B.bouche(180, 'plat'); B.clin(200); B.bras_pose(172, (.6, .5, 1.4), (.6, .5, 1.4)); B.bras_pose(190, (1.3, .7, .7), (.4, .4, 1.0), 'BACK', 'EASE_OUT')
    c, v = camera('p1', 1, 30, 5); keys(c, 'location', [(1, (.5, -6.0, 1.6), 'SINE', 'EASE_IN_OUT'), (90, (.1, -5.7, 1.5), 'SINE', 'EASE_IN_OUT'), (fin, (.05, -5.4, 1.45))]); keys(v, 'location', [(1, (.1, -1, 1.4), 'SINE', 'EASE_IN_OUT'), (fin, (.05, -1, 1.38))])
    return s


# ================================================================ 5. LA BOÎTE À OUTILS
def boite():
    fin = 204; s, L, k, fr = monde(fin, 260, 430, 260, 1.5, .42)
    X, Y = .75, -1.7; o, cv, cd = caisse_outils(None, (X, Y, 0), 1.35)
    lu = point('or_l', (X, Y - .2, 1.0), 0, '#ffd77a', .4); key_light(lu, [(1, 9), (40, 16), (80, 9), (120, 18), (160, 9), (fin, 16)])
    keys(o, 'location', [(1, (X, Y, 0), 'CONSTANT'), (58, (X, Y, 0), 'SINE', 'EASE_OUT'), (62, (X, Y, .07), 'SINE', 'EASE_IN'), (66, (X, Y, 0), 'CONSTANT'), (70, (X, Y, 0), 'SINE', 'EASE_OUT'), (73, (X, Y, .05), 'SINE', 'EASE_IN'), (76, (X, Y, 0))])
    keys(cd, 'rotation_euler', [(56, (0, 0, 0))] + [(58 + i * 4, (0, (.45 if i % 2 else -.45) * (1 - i / 9), 0)) for i in range(9)] + [(96, (0, 0, 0))])
    for i in range(4):
        e = tuile('?', 1.25); d = Vector((X - .84 + i * .56, Y - .25, 1.68 + (.07 if i % 2 else -.03))); q = Vector(((-3.6, -.5, 3.3), (-.8, -2.2, 3.6), (2.0, -2.0, 3.6), (4.0, -.4, 3.2))[i]); f0 = 84 + i * 7; f1 = f0 + 22
        key(e, 'location', 0, q, 'CONSTANT')
        for f in range(f0, f1 + 1):
            w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6; key(e, 'location', f, q.lerp(d, w), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (6 if i % 2 else -6) + (.12, -.1, .08, -.13)[i] * w, 0), 'LINEAR')
        key(e, 'location', f1, d, 'SINE'); show(e, f0, None)
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .045 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    B = Boulon((-3.3, -1.1, 0)); B.root.scale = (1.15,) * 3; vie(B, fin); B.tourne([(1, 1.2), (fin, 1.2)]); B.bouche(1, 'plat'); B.yeux_(1); B.sourcils(1); B.bras_pose(1, (.2, .3, .6), (.2, .3, .6))
    B.marche(1, 40, (-.62, -1.95), 1.15); B.pose_tete(1); B.pose_tete(50, .15, 0, .1)
    B.bras_pose(44, (.2, .3, .6), (.2, .3, .6)); B.bras_pose(54, (-.1, 1.25, .3), (-.1, 1.25, .3)); key(B.corps, 'rotation_euler', 50, (0, 0, 0)); key(B.corps, 'rotation_euler', 56, (.16, 0, 0)); key(B.corps, 'rotation_euler', 62, (-.08, 0, 0)); key(B.corps, 'rotation_euler', 67, (.16, 0, 0)); key(B.corps, 'rotation_euler', 73, (-.1, 0, 0)); key(B.corps, 'rotation_euler', 80, (0, 0, 0))
    B.sourcils(52, 0, .35); B.bras_pose(74, (-.1, 1.25, .3), (-.1, 1.25, .3)); B.bras_pose(84, (.5, .3, .9), (.5, .3, .9)); B.bouche(80, 'triste'); B.sourcils(82, .01, -.35); B.pose_tete(80, .15, 0, .1); B.pose_tete(98, -.4, 0, .1); B.bouche(94, 'oh'); B.yeux_(92); B.yeux_(98, (1.2, 1.25)); B.sourcils(98, .025, -.1)
    B.pose_tete(128, -.35, 0, .15); B.pose_tete(144, -.05, .1, -1.0); B.bouche(138, 'sourire'); B.yeux_(138, (1.05, 1.05)); B.sourcils(138, .015, 0); B.clin(156); B.clin(188); B.bras_pose(134, (.4, .3, .8), (.4, .3, .8)); B.bras_pose(150, (.4, .3, .9), (1.4, .5, .7), 'BACK', 'EASE_OUT')
    c, v = camera('p1', 1, 34, 4); keys(c, 'location', [(1, (.6, -5.9, 1.35), 'SINE', 'EASE_IN_OUT'), (84, (.2, -5.5, 1.25), 'SINE', 'EASE_IN_OUT'), (fin, (.15, -5.7, 1.35))]); keys(v, 'location', [(1, (.2, -1.7, .85), 'SINE', 'EASE_IN_OUT'), (84, (.15, -1.7, .9), 'SINE', 'EASE_IN_OUT'), (120, (.12, -1.7, 1.12), 'SINE', 'EASE_IN_OUT'), (fin, (.12, -1.7, 1.08))])
    return s


# ================================================================ 6. BOULON EST RÉPARÉ
def victoire():
    fin = 288; s, L, k, fr = monde(fin, 420, 640, 300, 1.8, .5, droite=False); on = 146
    for l, m, R in L:
        key_light(l, [(1, 30), (on, 30), (on + 2, 480), (on + 5, 90), (on + 8, 520)], 'CONSTANT')
        for f, p in ((1, .5), (on + 2, 10), (on + 5, 2), (on + 8, 10)): key_glow(m, f, power=p)
    key_light(k, [(1, 150), (on, 150), (on + 12, 700)]); key_light(fr, [(1, 260), (on, 260), (on + 12, 330)])
    w = s.world.node_tree.nodes['Background'].inputs[1]
    for f, v in ((1, .3), (on, .3), (on + 12, .58)): w.default_value = v; w.keyframe_insert('default_value', frame=f)
    X, Y = 1.25, -1.45; o, cv, cd = caisse_outils(None, (X, Y, 0), 1.3)
    # le cadenas saute, le couvercle s'ouvre
    keys(cd, 'rotation_euler', [(6, (0, 0, 0)), (9, (0, .4, 0)), (12, (0, -.4, 0)), (15, (0, .3, 0)), (18, (0, 0, 0)), (34, (2.6, .8, 1.2))]); keys(cd, 'location', [(18, (0, -.33, .36), 'SINE', 'EASE_OUT'), (24, (.12, -.6, .6), 'SINE', 'EASE_IN'), (34, (.3, -.8, .06))])
    keys(cv, 'rotation_euler', [(22, (0, 0, 0), 'BACK', 'EASE_OUT'), (38, (-1.85, 0, 0))])
    lu = point('or_l', (X, Y, .5), 0, '#ffd36a', .3); key_light(lu, [(1, 0), (22, 0), (36, 110), (90, 80), (200, 40)])
    g = glow('or_f', '#ffd980', 0); key_glow(g, 1, power=0); key_glow(g, 23, power=1.6); f_ = box('or', (1.12, .46, .02), (0, 0, .33), g, o, r=0)
    # les outils s'envolent et dansent
    fab = (lambda: marteau(k=1.1), lambda: cle_plate(k=1.2), lambda: tournevis(coul='#e3262b', k=1.25), lambda: tournevis(coul='#14a05a', k=1.1), lambda: pince_o(k=1.1), lambda: metre(k=1.1))
    for i, fb in enumerate(fab):
        t = fb(); d = Vector((X - .95 + i * .38, Y + (.1 if i % 2 else -.15), 1.55 + .42 * math.sin(PI * (i + .5) / 6))); q = Vector((X - .35 + i * .14, Y, .3)); f0 = 30 + i * 4; f1 = f0 + 22; rd = random.Random(i)
        key(t, 'location', 0, q, 'CONSTANT'); show(t, 26, None)
        for f in range(f0, f1 + 1): u = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.4; key(t, 'location', f, q.lerp(d, u) + Vector((0, 0, .25 * math.sin(PI * u))), 'LINEAR'); key(t, 'rotation_euler', f, ((1 - u) * 5, (1 - u) * 7 + (.3 if i % 2 else -.3) * u, (1 - u) * 2), 'LINEAR')
        for n, f in enumerate(range(f1 + 12, fin + 30, 14)): key(t, 'location', f, d + Vector((0, 0, .06 if (n + i) % 2 else -.05)), 'SINE', 'EASE_IN_OUT'); key(t, 'rotation_euler', f, (0, (.3 if (n + i) % 2 else -.3), 0), 'SINE', 'EASE_IN_OUT')
    # la batterie neuve rejoint Boulon
    BX, BY = -.95, -1.95
    b = empty('batterie', (0, 0, 0)); J = mat('bat_j', '#ffcf0a', rough=.28, coat=.9, emit='#ffb800', power=.8); box('b0', (.2, .12, .3), (0, 0, 0), J, b, r=.03); box('b1', (.08, .06, .04), (0, 0, .165), mat('acier', '#aeb8c1'), b, r=.008); shape('b2', [(.02, .1), (-.06, -.015), (-.005, -.015), (-.025, -.1), (.06, .025), (.005, .025)], .01, mat('encre', ENCRE), b, (0, -.066, 0), b=.002)
    q0, q1, q2 = Vector((X, Y - .1, .4)), Vector((X - .5, Y - .5, 1.45)), Vector((BX, BY - .32, .47))
    show(b, 48, 116); keys(b, 'location', [(48, q0, 'SINE', 'EASE_OUT'), (70, q1, 'SINE', 'EASE_IN_OUT'), (96, q1 + Vector((-.5, -.3, .1)), 'SINE', 'EASE_IN'), (114, q2)]); keys(b, 'rotation_euler', [(48, (0, 0, 0), 'SINE'), (70, (0, .3, 6.283), 'SINE'), (114, (0, 0, 6.283))]); keys(b, 'scale', [(48, (.5,) * 3), (66, (1.1,) * 3, 'SINE'), (104, (1.1,) * 3, 'SINE', 'EASE_IN'), (114, (.4,) * 3)])
    B = Boulon((BX, BY, 0), .15); B.root.scale = (1.15,) * 3; vie(B, fin); B.bouche(1, 'triste'); B.yeux_(1, (1, .7)); B.sourcils(1, 0, -.4); B.pose_tete(1, .35, .08, .2); key(B.corps, 'rotation_euler', 1, (.14, 0, 0)); B.bras_pose(1, (.08, .1, .1), (.08, .1, .1))
    for f, p in ((1, .35), (116, 6), (118, .5), (121, 5), (124, 1), (128, 3.4), (136, 2)): key_glow(B.face, f, power=p); key_glow(B.reflet, f, power=p * 1.15)
    key_glow(B.boule_m, 1, power=.05); key_glow(B.boule_m, 116, power=8); key_glow(B.boule_m, 136, power=1.3)
    B.tourne([(1, 0), (116, 0), (150, 8), (180, 4), (fin, 4)])
    B.pose_tete(30, .35, .08, .2); B.pose_tete(44, -.02, .05, .7); B.pose_tete(100, 0, .05, .5); B.bouche(44, 'oh'); B.yeux_(44, (1, .9)); B.pose_tete(114, .3, 0, 0); B.pose_tete(122, -.35, 0, 0, 'BACK', 'EASE_OUT'); B.yeux_(114, (1, .9)); B.yeux_(121, (1.3, 1.35)); B.sourcils(121, .025, 0); B.bouche(132, 'sourire')
    key(B.corps, 'rotation_euler', 112, (.14, 0, 0)); key(B.corps, 'rotation_euler', 121, (-.12, 0, 0), 'BACK', 'EASE_OUT'); key(B.corps, 'rotation_euler', 138, (0, 0, 0)); B.bras_pose(112, (.08, .1, .1), (.08, .1, .1)); B.bras_pose(122, (1.2, .1, .4), (1.2, .1, .4), 'BACK', 'EASE_OUT'); etinc((BX, BY - .3, .75), 115, 26, 3, 1.8)
    # il danse
    B.yeux_(150, (1.08, 1.08)); B.pose_tete(144, -.1, 0, 0)
    for i, f in enumerate(range(150, fin + 14, 11)):
        sg = 1 if i % 2 else -1
        B.bras_pose(f, (2.5 if i % 2 else 1.7, .2, .4), (1.7 if i % 2 else 2.5, .2, .4)); B.pose_tete(f, -.08, .13 * sg, -.12 * sg)
        key(B.root, 'location', f, (BX + .05 * sg, BY, 0), 'SINE', 'EASE_OUT'); key(B.root, 'location', f + 5, (BX, BY, .13), 'SINE', 'EASE_IN'); key(B.corps, 'rotation_euler', f, (0, .09 * sg, 0), 'SINE', 'EASE_IN_OUT')
    B.clin(176, (1.08, 1.08)); B.clin(222, (1.08, 1.08)); confettis(168, fin)
    c, v = camera('p1', 1, 35, 3.5); keys(c, 'location', [(1, (1.75, -4.5, 1.05), 'SINE', 'EASE_IN_OUT'), (22, (1.7, -4.5, 1.05), 'SINE', 'EASE_IN_OUT'), (64, (.35, -6.0, 1.35))]); keys(v, 'location', [(1, (1.4, -1.5, .5), 'SINE', 'EASE_IN_OUT'), (22, (1.35, -1.5, .55), 'SINE', 'EASE_IN_OUT'), (64, (.3, -1.5, 1.08))])
    c, v = camera('p2', 73, 38, 3); keys(c, 'location', [(73, (.1, -5.2, 1.2), 'SINE', 'EASE_IN_OUT'), (146, (-.6, -4.6, 1.15))]); keys(v, 'location', [(73, (-.4, -1.9, 1.0), 'SINE', 'EASE_IN_OUT'), (146, (-.85, -1.95, .98))])
    c, v = camera('p3', 147, 31, 5); keys(c, 'location', [(147, (.3, -5.9, 1.25), 'SINE', 'EASE_IN_OUT'), (fin, (.1, -6.5, 1.5))]); keys(v, 'location', [(147, (.2, -1.4, 1.15), 'SINE', 'EASE_IN_OUT'), (fin, (.15, -1.3, 1.25))])
    return s


SCENES = {'intro': intro, 'secu': secu, 'mdp': mdp, 'msg': msg, 'circuit': circuit, 'boite': boite, 'victoire': victoire}


def rendre(SCENES, a, halo=.35):
    """a = scène, dossier, images, largeur, échantillons"""
    import time
    nom, out, quoi, larg, ech = a[0], a[1], a[2] if len(a) > 2 else '1', int(a[3]) if len(a) > 3 else 1280, int(a[4]) if len(a) > 4 else 40
    t0 = time.time(); s = SCENES[nom](); print('CONSTRUIT', nom, s.frame_end, 'images', round(time.time() - t0, 1), 's')
    setup(larg, round(larg * 9 / 16 / 2) * 2, 'CYCLES', ech, look='None', exposure=.1, view='Khronos PBR Neutral'); compo(halo, .3)
    if '-' in quoi:
        d, f = quoi.split('-'); f, pas = (f.split('/') + ['1'])[:2]; L = range(int(d), int(f) + 1, int(pas))
    else:
        L = [int(x) for x in quoi.split(',')]
    for f in L:
        p = os.path.join(out, 'i%04d.png' % f)
        if '-' in quoi and os.path.exists(p): continue
        s.frame_set(f)
        for mk in s.timeline_markers:
            if mk.frame <= f: s.camera = mk.camera
        s.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); print('IMAGE', f, round(time.time() - t, 1), 's', flush=True)


if __name__ == '__main__':
    rendre(SCENES, sys.argv[sys.argv.index('--') + 1:])
