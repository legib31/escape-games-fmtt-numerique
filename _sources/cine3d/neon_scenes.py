"""Opération Néon (aventure numérique, 15 min) : ses sept cinématiques en 3D. Même usage que mentine_scenes.py.
Scènes : hall, motdepasse, courriel, pont, binaire, toit, coeur"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_neon import *
from decor_neon import *
from decor_tri import poussiere
from tri10_suite import pop
from atelier10_scenes import rendre, etinc, vapeur
from plan_scenes import cam
from plume_scenes import arc, flotte


def monde(fin, cle=560, contre=520, amb=.75, lieu=None, coul='#ffe3f4'):
    s = reset(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#4a2a9c'), 1); b[1].default_value = amb
    lieu and lieu(); K = area('cle', (3.4, -6.9, 4.4), (0, -.6, 1.2), 2.4, cle, coul); area('debouche', (-5.0, -6.8, 2.6), (0, -.6, 1.2), 4, cle * .42, '#9c86ff'); area('contre', (-4.3, 2.1, 4.2), (0, -1, 1), 2.4, contre, MG); area('contre2', (4.3, 2.1, 4.2), (0, -1, 1), 2.4, contre * .85, CY)
    poussiere(36, ((-4.5, 4.5), (-4, 2.5), (.3, 4)), fin); return s, K


def voile(coul, a=.16):
    n = 'voile' + coul
    if n in kit._M: return kit._M[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(coul), 1); e.inputs[1].default_value = 1.2; t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = a; nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(x.outputs[0], o.inputs[0]); kit._M[n] = doux(m); return m


def eclat(loc, f, w=2600, coul='#ffd9f2', d=9):
    """Éclair bref."""
    l = point('eclat', loc, 0, coul, .4); key_light(l, [(0, 0), (f - 1, 0), (f, w), (f + 2, w * .55), (f + d, 0)], 'LINEAR'); return l


def debris(loc, f, n=26, cols=(MG, CY, VI, YL), seed=4, v=2.6, c=.09, sol_=.05):
    """Gerbe de petits pixels qui retombent et rebondissent."""
    rd = random.Random(seed); G = 7.5
    for i in range(n):
        k = cols[i % len(cols)]; o = box('px', (c,) * 3, loc, mat('n_px' + k, k, rough=.5, emit=k, power=.6, grain=0), r=0); o.scale = (rd.uniform(.6, 1.3),) * 3; o.visible_shadow = False; a = rd.uniform(0, 2 * PI); h = rd.uniform(.4, 1) * v; p = Vector(loc); q = Vector((h * math.cos(a), min(.6, h * .6 * math.sin(a)) - .2, rd.uniform(.5, 1.25) * v)); show(o, f, None); t = 0; dt = 2 / FPS
        while t < 2.6:
            key(o, 'location', f + t * FPS, p, 'LINEAR'); q.z -= G * dt; p = p + q * dt
            if p.z < sol_ and q.z < 0: p.z = sol_; q.z *= -.38; q.x *= .6; q.y *= .6
            t += dt
            if p.z <= sol_ + .001 and abs(q.z) < .35: key(o, 'location', f + t * FPS, p); break
        key(o, 'rotation_euler', f, (0, 0, 0), 'LINEAR'); key(o, 'rotation_euler', f + t * FPS, [round(rd.uniform(-9, 9) / (PI / 2)) * PI / 2 for _ in range(2)] + [rd.uniform(-3, 3)])


def pixel_vole(f0, f1, a, b, h=.5, coul=YL, c=.17, traine=4):
    """Petit cube de lumière qui vole de a à b, avec sa traînée."""
    for i in range(traine + 1): o = box('vole', (c * (1 - i * .16),) * 3, a, neon(coul, 1.9 - i * .25), r=0); o.visible_shadow = False; arc(o, f0 + i * 1.5, f1 + i * 1.5, a, b, h, (0, 0, 0), (0, 3.0, 2.0), 2); show(o, f0 + i * 1.5, round(f1 + i * 1.2))


def trait(pts, f0, f1, coul=CY, r=.022, p=1.6):
    """Ligne de lumière qui se dessine."""
    o = tube('trait', pts, r, neon(coul, p), res=20); o.visible_shadow = False; key(o.data, 'bevel_factor_end', 0, 0, 'CONSTANT'); key(o.data, 'bevel_factor_end', f0, 0, 'SINE', 'EASE_IN_OUT'); key(o.data, 'bevel_factor_end', f1, 1); show(o, f0, None); return o


def secoue(c, f0, f1, k=.12): [wiggle(c, 'location', i, k, 2.2, f0, f1, 3 + i, 3) for i in (0, 2)]


REP = (.74, .2, -.72, 0)


# ================================================================ 0. LE HALL : MATÉRIEL OU LOGICIEL ?
def hall():
    fin = 228; X = 62
    def lieu(): ciel((0, 3.4), 3.2); ville(fin); sol(); salle(MG, CY, (6.4, 1.0, 4.2))
    s, K = monde(fin, lieu=lieu)
    box('socle', (1.5, 1.4, .26), (0, .75, .13), mur2(), r=.05); tube_neon([(-.72, .02, .2), (.72, .02, .2)], CY, .02); T, F, V = tour_pc((0, .7, .26)); plaque('ACCUEIL', (0, 1.6, 3.55), CY, .36)
    k = Kibi((-2.3, -1.3, 0)); k.va([(1, (-2.5, -1.3, 0)), (22, (-2.0, -1.2, 0)), (42, (-2.0, -1.2, 0)), (56, (-2.35, -1.3, 0)), (X, (-2.35, -1.3, 0)), (X + 9, (-2.75, -1.4, 0)), (96, (-.7, -1.7, 0)), (118, (-.7, -1.7, 0)), (134, (-.95, -1.6, 0)), (166, (-.95, -1.6, 0)), (184, (.3, -1.7, 0)), (206, (.3, -1.7, 0)), (222, (0, -1.8, 0))])
    k.pattes_(1, REP, REP); k.pattes_(8, REP, (.9, .3, .05, .4)); [k.pattes_(12 + i * 5, None, (.9 + .14 * (i % 2), .3, .1, .5 if i % 2 else .1)) for i in range(4)]; k.pattes_(34, REP, REP); k.regard(1); k.regard(36, 1, 1); k.mine(1, 'ouverts', 'sourire'); k.mine(40, 'ouverts', 'oh'); k.mine(X, 'peur', 'oh'); k.pattes_(X - 2, REP, REP); k.pattes_(X + 4, (.95, .3, .25, .5), (.95, .3, .25, .5)); k.pattes_(92, REP, REP); k.mine(100, 'ouverts', 'plat')
    # GL1TCH sort de l'ordinateur et le fait exploser
    g = Glitch((0, .7, 1.2), 0, .95); g.saute(26, 38, (0, .75, .6), (0, .6, 2.02), .7); show(g.root, 30, 78); g.rit(40, 60); g.regard(1, 0, -.6); g.regard(48, -.8, -.4); g.vit(80)
    keys(g.root, 'location', [(X, (0, .6, 2.02), 'SINE', 'EASE_OUT'), (77, (2.6, .4, 6.2))]); key_glow(V, 1, GN, 2.2); key_glow(V, 38, RD, 2.4); [key_glow(V, 40 + i * 4, power=.3 if i % 2 else 2.6) for i in range(6)]; key_glow(V, X, power=0)
    wiggle(T, 'rotation_euler', 1, .09, 2.4, 42, X, 2, 6); keys(F, 'location', [(X, (0, -.42, .9), 'SINE', 'EASE_OUT'), (X + 12, (.5, -1.9, 1.9), 'SINE', 'EASE_IN'), (X + 24, (.75, -2.2, -.16))]); keys(F, 'rotation_euler', [(X, (0, 0, 0), 'LINEAR'), (X + 24, (-PI / 2 - 2 * PI, 0, .5))]); show(F, 0, 84)
    show(box('vide', (.72, .1, 1.5), (0, -.36, .9), noir(), T, r=.03), X, None); [show(tube('cab', [(-.25 + i * .16, -.42, .3), (-.2 + i * .14, -.62 - .05 * i, .75), (-.28 + i * .2, -.42, 1.35)], .022, mat('cab%d' % i, c, rough=.5, grain=0), T), X, None) for i, c in enumerate((RD, YL, CY, GN))]
    eclat((0, -.6, 1.6), X, 3000); debris((0, -.2, 1.3), X, 40, v=3.0); etinc((0, -.3, 1.5), X, 40, 3, 3.0); [vapeur((x, .5, 1.9), X + 4 + i * 7, 5, .12, i, .15) for i, x in enumerate((-.2, .2, 0, .1, -.1, .15))]
    # les pièces retombent à gauche, les programmes flottent à droite
    M2 = mur2(); box('marche', (2.7, .9, .5), (-3.05, .1, .25), M2, r=.05); box('marche', (2.7, .7, 1.12), (-3.05, .85, .56), M2, r=.05); tube_neon([(-4.38, -.37, .44), (-1.72, -.37, .44)], CY, .02); tube_neon([(-4.38, .48, 1.06), (-1.72, .48, 1.06)], CY, .02)
    C = processeur(.86); H, br = disque(1.0); R = barrette(1.0); o0 = (0, .1, 1.4)
    for o, p, d, h, r in ((C, (-3.65, .68, 1.66), 0, 1.6, 6.28), (H, (-2.42, .68, 1.54), 3, 1.9, -6.28), (R, (-3.0, -.08, .8), 6, 1.2, 6.28)):
        arc(o, X + d, X + 26 + d, o0, p, h, (0, 0, 0), (0, r, 0)); show(o, X + d, None); f = X + 26 + d; q = Vector(p); keys(o, 'location', [(f, q, 'SINE', 'EASE_OUT'), (f + 4, q + Vector((0, 0, .13)), 'SINE', 'EASE_IN'), (f + 8, q)]); keys(o, 'scale', [(X + d, (.3,) * 3, 'SINE'), (X + d + 12, (1, 1, 1))])
    for i, (n, p) in enumerate((('globe', (2.05, .35, 2.42)), ('texte', (3.55, .35, 2.0)), ('jeu', (2.3, .25, 1.2)))):
        w = fen_logiciel(n, 1.02); arc(w, X + 2 + i * 3, X + 30 + i * 3, o0, p, 1.3, (0, 0, 0), (0, 6.28, 0)); show(w, X + 2 + i * 3, None); keys(w, 'scale', [(X + 2 + i * 3, (.2,) * 3, 'SINE'), (X + 16 + i * 3, (1, 1, 1))]); flotte(w, X + 31 + i * 3, fin, .04, i)
    plaque('MATÉRIEL', (-3.0, -.1, 3.3), CY, .4, 104); plaque('LOGICIEL', (2.75, -.1, 3.45), MG, .4, 112)
    k.regard(120, -2, 0); k.mine(136, 'joie', 'sourire'); k.pattes_(130, REP); [k.pattes_(138 + i * 7, (1.22 + .12 * (i % 2), .1, -.5 + .06 * (i % 2), .5)) for i in range(4)]; k.pattes_(170, REP, REP); keys(R, 'rotation_euler', [(137, (0, 6.28, 0), 'SINE'), (141, (0, 6.36, 0), 'SINE'), (146, (0, 6.24, 0), 'SINE'), (151, (0, 6.28, 0))]); plaque('on le touche', (-3.0, -.6, 2.62), CY, .27, 142)
    k.mine(166, 'ouverts', 'sourire'); k.regard(166, 2, 0); k.mine(188, 'joie', 'rire'); k.pattes_(184, None, REP); [k.pattes_(190 + i * 6, None, (1.3 + .12 * (i % 2), .1, -.3, .5)) for i in range(3)]; k.pattes_(214, REP, REP); k.mine(214, 'ouverts', 'sourire'); k.regard(214); plaque(["on l'installe", 'et on le lance'], (3.0, -.7, .4), MG, .27, 190)
    k.vit(fin, 0, (30, X, 160), (18, 120, 206))
    a, v = cam(1, 30, [(1, (-.5, -7.4, 1.9)), (75, (-.2, -6.9, 1.95))], [(1, (-.4, -.6, 1.7)), (75, (-.3, -.6, 1.85))]); secoue(a, X, X + 12, .16); cam(76, 30, [(76, (.15, -7.7, 2.1)), (fin, (0, -8.1, 2.1))], [(76, (0, -.5, 1.8)), (fin, (0, -.5, 1.85))]); return s


# ================================================================ 1. LA PORTE DES MOTS DE PASSE
def motdepasse():
    fin = 228; D = 88; YE = -.15
    def lieu(): sol(coul=VI); salle(RD, CY); shape('porte', [oval(2.62, 2.62, 72), oval(2.3, 2.3, 72)], .24, coque(), None, (.1, 2.9, 2.35), b=.03); shape('porte', oval(2.3, 2.3, 72), .1, mur2(), None, (.1, 2.95, 2.35), b=0); [cyl('boul', .1, .1, (.1 + 2.46 * math.cos(PI * i / 8), 2.74, 2.35 + 2.46 * math.sin(PI * i / 8)), mat('n_alu', '#c3cbe0', rough=.35, metal=.7, grain=.02), None, 'Y') for i in range(16)]; tube('anneau', [(.1 + 2.27 * math.cos(2 * PI * i / 72), 2.74, 2.35 + 2.27 * math.sin(2 * PI * i / 72)) for i in range(72)], .035, doux(glow('n_ann', RD, 1.9)), closed=True, smooth=False)
    s, K = monde(fin, lieu=lieu); plaque('ÉTAGE 12', (-3.75, 2.3, 3.7), VI, .32)
    P = empty('PANNEAU', (.1, .55, 2.35)); an = kit._M['n_ann']; key_glow(an, 1, VI); key_glow(an, 46, RD); key_glow(an, D, VI); key_glow(an, 172, GN); A = empty('A', (0, 0, 0), P); B = empty('B', (0, 0, 0), P, (0, 0, PI)); box('axe', (.12, .12, 5.2), (0, .0, .2), coque(), P, r=.02); box('pied', (1.4, .7, .1), (.1, .55, .05), coque(), r=.03)
    for e, co in ((A, RD), (B, CY)): ecran(4.5, 2.1, co, (0, -.14, 0), e, .06); mono('mot de passe :', .27, '#b7a6d9', (-2.0, YE - .04, .72), e, 1.0)
    for x, t, n in ((A, 26, '123456'),): tape(n, .72, INK, (-1.95, YE - .04, .1), A, t, 2.4, D + 6)
    st = empty('ST', (.95, -.3, -.6), A); q = plaque('PIRATÉ !', (0, 0, .12), RD, .42, 46, P=st, fin=D + 6); q.rotation_euler = (0, -.1, 0); plaque('en 0,001 s', (.05, -.02, -.36), RD, .26, 56, P=st, fin=D + 6)
    keys(P, 'rotation_euler', [(D, (0, 0, 0), 'BACK', 'EASE_OUT'), (D + 20, (0, 0, PI))])
    tape('Pizza-Volante-7-Lune!', .345, GN, (-1.99, YE - .04, .18), B, 112, 1.7)
    # la jauge de l'attaque avance à peine
    mono('attaque :', .23, '#b7a6d9', (-2.0, YE - .04, -.34), B, 1.0); shape('j0', rrect(4.0, .24, .11), .02, mat('n_jau', '#2a1450', rough=.6, grain=0), B, (0, YE - .02, -.68), b=.003); j = empty('jauge', (-1.98, YE - .045, -.68), B); shape('j1', rrect(1, .2, .06), .01, neon(RD, 1.5), j, (.5, 0, 0), b=0); keys(j, 'scale', [(150, (.001, 1, 1), 'EXPO', 'EASE_OUT'), (222, (.24, 1, 1))])
    # le robot pirate
    r = Robot((-2.75, -1.0, 0), .55, 1.0); r.roule(1, 20, (-4.5, -1.2, 0), (-2.75, -1.0, 0)); r.bras_pose(1, (.2, .3, .6), (.2, .3, .6))
    for i, f in enumerate(range(24, 44, 3)): r.bras_pose(f, (.1, 1.0 + .35 * (i % 2), .5), (.1, 1.35 - .35 * (i % 2), .5))
    cl = empty('clavier', (0, -.82, .72), r.root, (.35, 0, 0)); box('cl', (.95, .42, .07), (0, 0, 0), coque(), cl, r=.025); quads('cl1', [(-.36 + i * .12, -.12 + j * .12, .04, .085, .085) for i in range(7) for j in range(3)], neon(RD, 1.1), True, cl); tube('cl2', [(0, .1, -.04), (0, .42, -.16)], .04, coque(), cl)
    r.bras_pose(50, (1.6, .2, .5), (1.6, .2, .5)); [key(r.corps, 'rotation_euler', 50 + i * 4, (0, .07 * (-1) ** i, 0), 'SINE') for i in range(8)]; key(r.corps, 'rotation_euler', 84, (0, 0, 0)); r.bras_pose(88, (.3, .3, .5), (.3, .3, .5)); r.g.bouche(1, 'rire'); r.g.bouche(100, 'oh'); r.g.bouche(148, 'grr'); r.g.sourcils(1); r.g.sourcils(100, -.25, .02); r.g.sourcils(148, .5); r.g.regard(1, .8, .3)
    for i, f in enumerate(range(150, 188, 3)): r.bras_pose(f, (.1, 1.0 + .4 * (i % 2), .5), (.1, 1.4 - .4 * (i % 2), .5))
    r.bras_pose(194, (.25, .0, .1), (.25, .0, .1)); key(r.tete, 'rotation_euler', 188, (0, 0, 0), 'BACK', 'EASE_OUT'); key(r.tete, 'rotation_euler', 198, (.28, .16, 0)); r.g.bouche(192, 'plat'); r.g.sourcils(192, -.35, .02); [vapeur((-2.75 + x, -1.1, 1.8), 176 + i * 6, 5, .1, i, .13) for i, x in enumerate((-.3, .3, 0, .2, -.2, .1))]; etinc((-2.6, -1.4, 1.5), 188, 26, 6, 1.8); r.vit(fin)
    ro = area('rouge', (0, -2, 4.4), (0, 0, 1.5), 3, 0, RD); key_light(ro, [(1, 0), (45, 0), (48, 520), (62, 60), (74, 420), (90, 0)])
    # Kibi retourne le panneau, puis pose le bouclier
    k = Kibi((5.6, -1.4, 0)); k.va([(1, (5.8, -1.3, 0)), (66, (5.8, -1.3, 0)), (D + 2, (2.75, -1.35, 0)), (150, (2.75, -1.35, 0)), (170, (2.7, -1.2, 0))]); k.mine(1, 'ouverts', 'plat'); k.regard(1, -1, 0); k.pattes_(1, REP, REP); k.pattes_(80, REP, REP); k.pattes_(D, (1.0, .1, -.1, .4), REP, 'BACK', 'EASE_OUT'); k.pattes_(110, REP); k.mine(D + 12, 'joie', 'sourire'); k.mine(126, 'ouverts', 'sourire'); k.regard(126, -1, 1); k.mine(172, 'joie', 'rire'); k.pattes_(166, REP, REP); k.pattes_(176, (.95, .2, .1, .5), (.82, .2, .1, .4), 'BACK', 'EASE_OUT'); k.vit(fin, 6, (72, 160), (140, 160))
    w = bouclier(1.0); w.location = (3.05, -.5, 3.5); pop(w, 168); show(w, 168, None); flotte(w, 178, fin, .03); plaque('des siècles !', (2.98, -1.0, 2.62), GN, .29, 178)
    cam(1, 30, [(1, (-1.0, -7.3, 1.95)), (D - 2, (-.6, -7.0, 2.0))], [(1, (-.75, -.4, 1.85)), (D - 2, (-.45, -.4, 1.95))]); cam(D - 1, 30, [(D - 1, (.1, -7.7, 2.05)), (fin, (0, -7.5, 2.05))], [(D - 1, (.05, -.5, 1.9)), (fin, (0, -.5, 1.9))]); return s


# ================================================================ 2. LE COURRIEL PIÉGÉ
def courriel():
    fin = 228
    def lieu(): ciel((-8.3, 4.3), 2.4); ville(fin, creux=0, hmax=3.6); sol(); salle(MG, CY, (9.6, 1.2, 5.0), h=5.7)
    s, K = monde(fin, lieu=lieu); K.data.energy = 620
    E, _ = ecran(4.7, 2.7, VI, (.35, 1.3, 2.2), pied=True); text('t', 'BOÎTE DE RÉCEPTION', .32, doux(glow('n_t' + CY, CY, 1.2)), (-.95, -.05, 1.08), E, depth=.003); quads('f', [(0, -.045, .86, 4.4, .02)], neon(VI, 1.2), P=E)
    for i in range(4):
        z = .52 - i * .5; cyl('av', .15, .02, (-1.95, -.05, z), neon((CY, MG, GN, YL)[i], .75), E, 'Y', b=0); quads('l', [(-1.05 - .1 * (i % 2), -.05, z + .07, 1.2 - .2 * (i % 2), .07), (-.55 + .2 * (i % 2), -.05, z - .08, 2.2 + .4 * (i % 2), .05)], neon('#7a66b8', .7), P=E)
    # l'enveloppe arrive, puis l'hameçon descend
    V = enveloppe(1.0); a, b = (5.4, -.4, 3.5), (.35, -.7, 1.65); keys(V, 'location', [(1, a, 'SINE', 'EASE_IN'), (14, (3.4, -.6, 3.1), 'SINE', 'EASE_IN_OUT'), (30, (1.0, -.7, 1.4), 'SINE', 'EASE_IN_OUT'), (44, b, 'SINE', 'EASE_IN_OUT'), (64, (.35, -.7, 1.58), 'SINE', 'EASE_IN_OUT'), (82, b)]); keys(V, 'rotation_euler', [(1, (0, .9, .4), 'SINE'), (14, (.2, -.5, .3), 'SINE'), (30, (0, .3, 0), 'SINE'), (44, (0, 0, 0))]); keys(V, 'scale', [(1, (.6,) * 3, 'SINE'), (40, (1, 1, 1))])
    H, fil = hamecon(1); bout = Vector((.55, -.72, 4.5)); fil.hide_render = True; zc = 1.92
    keys(H, 'location', [(1, (.55, -.86, 4.2), 'SINE', 'EASE_IN_OUT'), (54, (.55, -.86, 4.1), 'SINE', 'EASE_IN_OUT'), (82, (.55, -.86, zc)), (88, (.55, -.86, zc + .12), 'SINE', 'EASE_IN_OUT')])
    for i, f in enumerate(range(96, fin + 12, 11)): z = (.42 if i % 2 else 0) * (1 if f > 140 else .35); key(H, 'location', f, (.55, -.86, zc + .12 + z), 'SINE', 'EASE_IN_OUT'); key(V, 'location', f, (.35, -.7, 1.77 + z), 'SINE', 'EASE_IN_OUT'); key(V, 'rotation_euler', f, (0, .1 if i % 2 else -.07, 0), 'SINE', 'EASE_IN_OUT')
    key(V, 'location', 88, (.35, -.7, 1.77), 'SINE', 'EASE_IN_OUT'); key(V, 'rotation_euler', 82, (0, 0, 0), 'SINE')
    # GL1TCH pêche, perché sur l'écran
    g = Glitch((2.15, 1.15, 3.62), -.25, .92); pop(g.root, 50, .92, 8); show(g.root, 50, None); eclat((2.0, .3, 4.0), 50, 500, RD); g.vit(fin); g.regard(1, -1, -1); g.rit(90, 132); g.rit(168, 204); c = tube('canne', [(1.75, .75, 3.95), (1.2, 0, 4.35), (.55, -.72, 4.5)], .032, mat('n_canne', '#8b5cff', rough=.4, coat=.3, emit=VI, power=.3, grain=0)); cyl('moul', .11, .1, (1.72, .7, 3.86), mat('n_or', '#ffcf4a', rough=.3, metal=.8, grain=.02), None, 'Y'); [show(o, 52, None) for o in (c, bpy.data.objects['moul'], H)]; fl = cyl('fl', .011, 1, (0, 0, .5), neon(INK, 1.0), empty('F', bout), b=0); fl.visible_shadow = False; Fp = fl.parent; show(Fp, 52, None)
    for f in range(1, fin + 1, 2): z = eval_at(H, 'location', f)[2] + .82; key(Fp, 'location', f, (.55, -.8, z), 'LINEAR'); key(Fp, 'scale', f, (1, 1, max(.01, 4.5 - z)), 'LINEAR')
    st = empty('TAMPON', (0, -.16, -.34), V, (0, -.12, 0)); plaque('URGENT !!!', (0, 0, 0), RD, .32, 98, P=st)
    t = triangle(.95); t.location = (3.25, -.9, 2.15); pop(t, 122); show(t, 122, None); flotte(t, 132, fin, .04); plaque('HAMEÇONNAGE', (3.05, -1.2, .95), YL, .32, 136)
    k = Kibi((-2.7, -1.3, 0)); k.va([(1, (-2.75, -1.3, 0)), (40, (-2.65, -1.3, 0)), (66, (-1.75, -1.35, 0)), (86, (-1.7, -1.35, 0)), (97, (-1.7, -1.35, 0)), (106, (-2.6, -1.45, 0)), (150, (-2.5, -1.4, 0)), (fin, (-2.45, -1.4, 0))]); k.regard(1, 2, 1); k.mine(1, 'ouverts', 'sourire'); k.pattes_(1, REP, REP); k.pattes_(50, REP, REP); k.pattes_(66, None, (.95, .35, -.35, .5)); k.pattes_(96, REP, (.95, .35, -.35, .5)); k.mine(97, 'peur', 'oh'); k.pattes_(103, (.95, .3, .3, .5), (.95, .3, .3, .5), 'BACK', 'EASE_OUT'); k.regard(118, 1, 2); k.mine(134, 'fache', 'plat'); k.pattes_(132, REP, REP)
    # « non, on ne clique pas ! » : la patte fait signe que non
    [k.pattes_(148 + i * 8, None, (1.0 + .38 * (i % 2), .4, -.05, .5 if i % 2 else -.3)) for i in range(7)]; k.pattes_(214, None, (1.05, .4, -.1, .2)); [k.pose_tete(150 + i * 10, 0, 0, .22 if i % 2 else -.22) for i in range(6)]; k.pose_tete(212); k.vit(fin, 4, (97, 180), (28, 78, 144, 200))
    r = area('rouge', (0, -2.4, 5.0), (0, 0, 1.5), 3, 0, RD); key_light(r, [(1, 0), (96, 0), (100, 460), (114, 60), (124, 340), (140, 40), (fin, 40)])
    cam(1, 30, [(1, (-.6, -7.3, 1.75)), (34, (-.4, -7.3, 1.75)), (62, (.1, -8.6, 2.35)), (fin, (.2, -8.7, 2.4))], [(1, (-.5, -.6, 1.65)), (34, (-.35, -.6, 1.7)), (62, (.15, -.5, 2.25)), (fin, (.2, -.5, 2.3))]); return s


# ================================================================ 3. LE PONT HTTPS
def pont():
    fin = 228; ZT = 1.98; S0 = 128
    def lieu():
        ciel((0, 3.0), 3.4); ville(fin, creux=3.2, z0=-7, hmax=3.4); sol(-6, 1.5, 7, MG); L = [(-7, 1.45, .75), (7, 1.45, .75)]; tube_neon(L, CY, .035); tube_neon([(-7, 1.45, .42), (7, 1.45, .42)], MG, .025); [box('pot', (.07, .07, .78), (x, 1.45, .39), coque(), r=.01) for x in range(-7, 8)]
        for sg in (-1, 1): box('tour', (2.4, 3, 9), (sg * 5.9, 2.6, 2), mur(), r=.05); tube_neon([(sg * 4.72, 1.05, 0), (sg * 4.72, 1.05, 6)], CY if sg < 0 else MG, .035)
    s, K = monde(fin, lieu=lieu); box('ped', (1.5, 1.0, 1.35), (-3.25, .1, .675), mur2(), r=.05); tube_neon([(-3.98, -.42, 1.25), (-2.52, -.42, 1.25)], CY, .02); p, ec = portable(CY, .95); p.location = (-3.25, .25, 1.35); quads('ec', [(-.3, -.055, .24, .62, .05), (0, -.055, .06, 1.0, .16), (-.12, -.055, -.18, .76, .05)], neon('#7a66b8', .8), P=ec); mono('••••••', .17, CY, (-.45, -.06, .06), ec); rack((3.35, .1, 0), 2.75, 1.15, MG, fin, 4)
    # la voie de données : rouge puis verte
    m = doux(glow('n_voie', RD, 1.7)); key_glow(m, 1, RD); key_glow(m, S0 + 8, GN); [setattr(tube('voie', [(-2.45, .1, ZT + q), (2.75, .1, ZT + q)], .024, m, smooth=False), 'visible_shadow', False) for q in (-.34, .34)]
    # l'adresse : http:// devient https://
    G = empty('ADR', (0, .5, 3.8)); T = .78; c = T * .55; shape('a0', rrect(4.1, .98, .16), .1, scr(), G, b=.015); m2 = doux(glow('n_adr', RD, 2)); key_glow(m2, 1, RD); key_glow(m2, S0 + 2, GN); tube('a1', [(x, -.07, z) for x, z in rrect(4.1, .98, .16, 5)], .026, m2, G, closed=True, smooth=False)
    for t, x, sg in (('http', -1.5 * c, -1), ('://', 2 * c, 1)): o = text('a2', t, T * 1.25, m2, (x, -.075, .0), G, font=MONO, depth=.01); keys(o, 'location', [(S0 - 12, (x, -.075, 0), 'SINE', 'EASE_IN_OUT'), (S0 - 2, (x + sg * c / 2, -.075, 0))])
    le = empty('ES'); sl = lettre_pix(['.XXXX', 'X....', 'X....', '.XXX.', '....X', '....X', 'XXXX.'], .076, GN, 1.6, .75); sl.parent = le; dest = (.5 * c, .36, 3.79)
    keys(le, 'location', [(88, (.55, -2.15, .6), 'SINE', 'EASE_IN_OUT'), (102, (.55, -2.15, .7), 'SINE', 'EASE_IN_OUT'), (120, (.5 * c, -.6, 3.4), 'BACK', 'EASE_OUT'), (S0, dest)]); keys(le, 'scale', [(88, (.001,) * 3, 'BACK', 'EASE_OUT'), (97, (1.2,) * 3, 'SINE'), (120, (1.35,) * 3, 'SINE'), (S0, (1, 1, 1), 'SINE'), (S0 + 4, (1.25,) * 3, 'SINE'), (S0 + 10, (1, 1, 1))]); show(le, 88, None); eclat((.2, -.4, 3.6), S0, 900, GN); etinc((.2, 0, 3.7), S0, 26, 5, 1.8)
    ca, an = cadenas(GN, .8); ca.location = (-2.62, .35, 3.84); pop(ca, S0 + 6); show(ca, S0 + 6, None); keys(an, 'location', [(S0 + 14, (0, 0, .13), 'SINE', 'EASE_IN'), (S0 + 18, (0, 0, 0))]); keys(ca, 'rotation_euler', [(S0 + 18, (0, 0, 0), 'SINE'), (S0 + 21, (0, .12, 0), 'SINE'), (S0 + 25, (0, 0, 0))])
    # les paquets
    for f0, t, co, z in ((8, 'mdp : soleil', YL, .235), (50, 'mdp : soleil', YL, .235), (146, '#%&@!*?§', GN, .3), (176, '§?*!@&%#', GN, .3)):
        q = paquet(t, co, z, 1.8); keys(q, 'location', [(f0, (-3.0, .1, ZT - .1), 'SINE', 'EASE_IN'), (f0 + 8, (-2.2, -.02, ZT), 'SINE', 'EASE_OUT'), (f0 + 21, (-.3, -.02, ZT), 'LINEAR'), (f0 + 38, (.25, -.02, ZT), 'SINE', 'EASE_IN'), (f0 + 49, (2.3, -.02, ZT), 'LINEAR'), (f0 + 54, (2.9, .1, ZT))]); keys(q, 'scale', [(f0, (.05,) * 3, 'SINE'), (f0 + 9, (1, 1, 1), 'CONSTANT'), (f0 + 47, (1, 1, 1), 'SINE'), (f0 + 54, (.03,) * 3)]); show(q, f0, f0 + 54)
    # l'espion
    o, ir, pa = oeil_espion(.85); keys(o, 'location', [(1, (3.0, -.5, 5.2), 'SINE', 'EASE_IN'), (13, (2.35, -.4, 3.3), 'SINE', 'EASE_OUT'), (28, (-.35, -.35, 2.76), 'SINE', 'EASE_IN_OUT'), (46, (.25, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (54, (.7, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (69, (-.35, -.35, 2.76), 'SINE', 'EASE_IN_OUT'), (88, (.25, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (96, (.7, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (106, (.75, -.35, 2.74), 'BACK', 'EASE_OUT'), (118, (1.95, -.35, 2.62), 'SINE', 'EASE_IN_OUT'), (150, (1.9, -.35, 2.66), 'SINE', 'EASE_IN_OUT'), (165, (-.4, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (184, (.3, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (195, (-.35, -.35, 2.74), 'SINE', 'EASE_IN_OUT'), (214, (.3, -.35, 2.74)), (fin, (.6, -.35, 2.74))])
    for f, a, b in ((1, .4, -.4), (28, .55, -.5), (44, .55, .2), (56, .5, .7), (64, .55, -.5), (86, .55, .3), (98, .5, .7), (110, -.2, -.6), (150, .3, -.7), (166, .6, -.4), (190, .6, .4), (200, .6, -.4), (212, .6, .4), (222, .1, 0)): key(ir, 'rotation_euler', f, (a, 0, b), 'SINE', 'EASE_IN_OUT')
    for f, a in ((1, .75), (30, .55), (40, .3), (54, .3), (66, .5), (84, .3), (106, .95), (150, .6), (166, .35), (186, .8), (200, .3), (212, .9)): key(pa[0], 'rotation_euler', f, (-a, 0, 0), 'SINE', 'EASE_IN_OUT'); key(pa[1], 'rotation_euler', f, (a * .8, 0, 0), 'SINE', 'EASE_IN_OUT')
    ray = lathe('rayon', [(.05, 0), (.5, -.4)], voile(RD, .24), (0, -.3, -.12), o); ray.visible_shadow = False; show(ray, 28, 50); [key(ray, x, f, v, 'CONSTANT') for x in ('hide_render', 'hide_viewport') for f, v in ((70, False), (92, True))]
    for f in (34, 76): plaque('LU !', (1.95, -.5, 2.78), RD, .4, f, fin=f + 24)
    plaque('???', (1.85, -.5, 2.8), GN, .46, 178)
    g = Glitch((3.35, .45, 2.76), -.3, .78); g.vit(fin); g.regard(1, -1, -.6); g.rit(38, 100); g.bouche(S0, 'oh'); g.sourcils(S0, -.2, .02); g.bouche(158, 'grr'); g.sourcils(158, .5); [key(g.corps, 'location', 160 + i * 5, (0, 0, .62 + (.1 if i % 2 else 0)), 'SINE') for i in range(12)]
    # Kibi apporte la lettre S
    k = Kibi((-1.7, -1.7, 0), 0, .92); k.va([(1, (-1.5, -1.8, 0)), (40, (-1.5, -1.8, 0)), (60, (-1.2, -1.8, 0)), (92, (.55, -1.7, -.02)), (100, (.55, -1.7, 0)), (120, (.2, -.85, 1.05)), (S0, (.2, -.75, 1.15)), (S0 + 6, (.2, -.8, 1.1)), (152, (-1.5, -1.75, 0)), (fin, (-1.4, -1.75, 0))]); k.regard(1, 1, 2); k.mine(1, 'ouverts', 'sourire'); k.pattes_(1, REP, REP); k.mine(40, 'peur', 'oh'); k.mine(66, 'fache', 'plat'); k.pattes_(88, REP, REP); k.pattes_(97, (.42, .45, -.9, 0), (.42, .45, -.9, 0)); k.pattes_(118, (.34, .1, .78, 0), (.34, .1, .78, 0)); k.pattes_(S0 + 4, (.34, .1, .9, 0), (.34, .1, .9, 0)); k.pattes_(150, REP, REP); k.mine(S0, 'joie', 'rire'); k.mine(166, 'ouverts', 'sourire'); k.regard(166, 1, 2); k.mine(196, 'joie', 'rire'); k.pattes_(192, REP, REP); k.pattes_(200, (.95, .2, .1, .5), (.95, .2, .1, .5), 'BACK', 'EASE_OUT'); k.vit(fin, 0, (S0 - 24,), (30, 84, 182))
    cam(1, 30, [(1, (-.4, -8.3, 2.3)), (90, (.1, -8.0, 2.35))], [(1, (-.1, -.4, 2.1)), (90, (.1, -.4, 2.15))]); cam(91, 30, [(91, (.35, -7.3, 2.1)), (104, (.35, -7.3, 2.15)), (138, (.2, -6.8, 2.85))], [(91, (.35, -.6, 1.85)), (104, (.35, -.6, 1.9)), (138, (.2, -.4, 2.75))]); cam(142, 30, [(142, (.3, -8.0, 2.35)), (fin, (0, -8.3, 2.3))], [(142, (.1, -.4, 2.15)), (fin, (0, -.4, 2.12))]); return s


# ================================================================ 4. LE TERMINAL BINAIRE
def binaire():
    fin = 228; XS = (-1.15, .15, 1.45, 2.75); V = (8, 4, 2, 1); F = (58, None, 90, 120)
    def lieu(): sol(coul=VI); salle(YL, VI); [rack((x, 2.15, 0), 3.9, 1.15, (CY, MG)[i % 2], fin, i + 2) for i, x in enumerate((-3.9, -2.65, -1.4, .0, 1.4, 2.65, 3.9))]
    s, K = monde(fin, lieu=lieu); fond_ = box('fond', (5.8, .12, 2.7), (.8, 1.45, 2.05), scr(), r=.05); box('console', (5.5, .95, 1.2), (.8, .5, .6), coque(), r=.07); tube_neon([(-1.85, -.0, 1.12), (3.45, -.0, 1.12)], VI, .022); tube_neon([(-1.85, .0, .1), (3.45, .0, .1)], VI, .022)
    for i, x in enumerate(XS):
        A, off, on = ampoule((x, .42, 1.5)); f = F[i]; ecran(.82, .66, VI, (x, -.03, .62), ep=.05); pq = plaque(str(V[i]), (x, .5, 2.83), CY, .52, 8 + i * 5, w=.76, h=.7)
        z = text('zero', '0', .72, doux(glow('n_t0', '#a996d8', .9)), (x, -.1, .62), depth=.003)
        if f: show(z, 1, f - 1); show(off, 1, f - 1); show(on, f, None); u = text('un', '1', .72, doux(glow('n_t1', YL, 1.5)), (x, -.1, .62), depth=.003); show(u, f, None); show(cadre_neon(.84, .68, YL, (x, -.072, .62), None, .08, .022), f, None); keys(A, 'scale', [(f - 1, (1, 1, 1), 'SINE'), (f + 2, (1.16,) * 3, 'BACK', 'EASE_OUT'), (f + 10, (1, 1, 1))]); l = point('la', (x, -.15, 1.95), 0, YL, .25); key_light(l, [(0, 0), (f - 1, 0), (f, 190), (f + 5, 75)], 'LINEAR'); etinc((x, .1, 2.0), f, 12, i, 1.1)
        else: show(on, 900, None)
    # Kibi lance un pixel de lumière dans les ampoules 8, 2 et 1
    k = Kibi((-3.0, -1.2, 0)); k.va([(1, (-2.85, -1.2, 0)), (26, (-2.75, -1.2, 0)), (70, (-2.75, -1.2, 0)), (fin, (-2.75, -1.2, 0))]); k.mine(1, 'ouverts', 'sourire'); k.regard(1, 2, 1); k.pattes_(1, REP, REP)
    for f, x in zip((58, 90, 120), (XS[0], XS[2], XS[3])):
        k.pattes_(f - 28, REP, REP); k.pattes_(f - 23, None, (1.02, .35, -.1, -.2)); k.pattes_(f - 16, None, (1.15, .4, .15, .6), 'BACK', 'EASE_OUT'); k.pattes_(f - 6, None, REP); pixel_vole(f - 17, f, (-1.6, -1.6, 1.62), (x, .3, 1.95), .55 + .12 * (x + 1)); o = box('charge', (.17,) * 3, (-1.72, -1.58, 1.6), neon(YL, 1.9), r=0); show(o, f - 27, f - 18); keys(o, 'scale', [(f - 27, (.1,) * 3, 'BACK', 'EASE_OUT'), (f - 20, (1, 1, 1))]); k.pose_tete(f - 20, 0, -.1); k.pose_tete(f - 14, 0, .12); k.pose_tete(f - 4)
    k.mine(58, 'joie', 'sourire'); k.mine(70, 'ouverts', 'sourire'); k.mine(124, 'joie', 'rire'); k.mine(158, 'ouverts', 'sourire'); k.regard(150, 1, 2); k.mine(200, 'joie', 'sourire'); k.pattes_(126, REP, REP); k.pattes_(134, (.95, .2, .1, .5), (.95, .2, .1, .5), 'BACK', 'EASE_OUT'); k.pattes_(156, REP, REP); k.vit(fin, 3, (150,), (24, 80, 168, 192))
    plaque('1011  →  8 + 2 + 1 = 11', (.8, .2, 3.68), YL, .4, 136); plaque(['1 chiffre = 1 bit', '8 bits = 1 octet'], (-2.85, -.6, 3.05), MG, .29, 172)
    cam(1, 30, [(1, (-.5, -7.2, 1.9)), (126, (-.2, -7.2, 2.0)), (150, (-.1, -8.0, 2.2)), (fin, (-.05, -8.2, 2.2))], [(1, (-.45, -.4, 1.65)), (126, (-.15, -.4, 1.75)), (150, (-.05, -.4, 2.0)), (fin, (-.05, -.4, 2.0))]); return s


# ================================================================ 5. LE TOIT ET LA CARTE DU RÉSEAU
def toit():
    fin = 228
    def lieu():
        ciel((-.6, 3.2), 3.3); ville(fin, creux=3.0, z0=-7, hmax=3.2); sol(-6, 1.7, 7, VI); box('par', (14, .25, .5), (0, 1.8, .25), mur2(), r=.04); tube_neon([(-7, 1.66, .47), (7, 1.66, .47)], CY, .03)
        cyl('mat', .05, 3.6, (4.75, 1.5, 2.2), coque()); [tube_neon([(4.75 - q, 1.45, z), (4.75 + q, 1.45, z)], MG, .018) for q, z in ((.5, 3.7), (.36, 3.35), (.24, 3.0))]; ball('bal', .08, (4.75, 1.5, 4.05), neon(RD, 2.4))
    s, K = monde(fin, lieu=lieu); M2 = mur2()
    box('c1', (1.7, 1.0, .75), (-3.2, .2, .375), M2, r=.05); p, ec = portable(MG, .95); p.location = (-3.2, .4, .75); quads('ec', [(0, -.055, .28, 1.0, .05), (-.12, -.055, .17, .76, .05), (0, -.055, -.27, .7, .1)], neon('#7a66b8', .8), P=ec); show(quads('ec2', [(0, -.056, -.04, .22, .22)], neon(YL, 1.6), P=ec), 1, 18); box('c2', (1.6, .95, .75), (-1.0, .2, .375), M2, r=.05); bx = routeur(CY); bx.location = (-1.0, .15, .75); rack((3.25, .1, 0), 2.6, 1.15, MG, fin, 6); N = nuage((1.05, 1.15, 3.25), .85); text('int', 'INTERNET', .42, doux(glow('n_t' + INK, INK, 1.25)), (1.13, .8, 3.23), depth=.004)
    flotte(N, 1, fin, .03)
    # le petit paquet lumineux saute d'étape en étape
    E = [(-3.2, -.45, 1.75), (-1.0, -.45, 1.55), (1.05, .35, 2.72), (3.25, -.25, 1.6)]; q = empty('PK'); cubes('pk', [(0, 0, 0)], .3, mat('n_pk', YL, rough=.4, emit=YL, power=1.1, grain=0), q); pt = point('lpk', (0, -.3, .1), 34, YL, .15, q)
    keys(q, 'location', [(20, (-3.2, -.1, 1.3), 'SINE', 'EASE_OUT'), (32, E[0], 'SINE', 'EASE_IN_OUT')]); keys(q, 'scale', [(18, (.01,) * 3, 'BACK', 'EASE_OUT'), (32, (1, 1, 1))]); show(q, 18, None); f = 1
    for i, (a, b, h) in enumerate(((52, 74, .55), (98, 122, .5), (150, 174, .45))): key(q, 'location', a - 6, E[i], 'SINE'); arc(q, a, b, E[i], E[i + 1], h, (0, i * PI, 0), (0, (i + 1) * PI, 0)); [key(q, 'scale', f, v, 'SINE') for f, v in ((a - 4, (1, 1, 1)), (a, (1.2, 1.2, .75)), (a + 6, (.9, .9, 1.15)), (b, (1.2, 1.2, .75)), (b + 6, (1, 1, 1)))]
    for f, x in ((74, E[1]), (122, E[2]), (174, E[3])): etinc(x, f, 16, f, 1.2)
    for i in range(3):   # ondes du Wi-Fi
        m = doux(glow('onde%d' % i, MG, 0)); R = .3 + i * .27; o = tube('onde', [(-2.45 + R * math.cos(a), -.1, 1.72 + R * math.sin(a)) for a in [(-.8 + .1 * j) for j in range(17)]], .03, m, smooth=False); o.visible_shadow = False; [key_glow(m, f, power=2.0 if ((f - 40) // 6 - i) % 3 == 0 else .35) for f in range(40, fin, 6)]; show(o, 40, None)
    trait([(-1.0, .15, 1.75), (-.4, .5, 2.4), (.35, .9, 2.85)], 78, 96); trait([(1.9, .9, 2.85), (2.6, .6, 2.9), (3.25, .3, 2.62)], 128, 146)
    plaque('Wi-Fi', (-2.15, -.4, 2.72), MG, .32, 60); plaque('box (routeur)', (-1.0, -.55, .32), CY, .28, 80); plaque('serveur', (3.25, -.45, .42), MG, .32, 178); u = plaque('IP 192.168.1.12', (-2.9, -.7, 3.42), YL, .235, 200, font=MONO)
    k = Kibi((-2.0, -1.9, 0), 0, .9); k.va([(1, (.75, -1.8, 0)), (24, (.45, -1.8, 0)), (52, (.45, -1.8, 0)), (76, (.75, -1.7, 0)), (98, (.75, -1.7, 0)), (124, (1.15, -1.6, .35)), (148, (1.2, -1.6, .3)), (176, (1.45, -1.8, 0)), (194, (1.15, -1.8, 0)), (fin, (.9, -1.9, 0))]); k.mine(1, 'ouverts', 'sourire'); k.pattes_(1, REP, REP); k.regard(1, -2, 0)
    for f, x, z in ((32, -2, 1), (58, -2, 1), (74, -2, 0), (100, 0, 2), (122, 0, 2), (152, 1, 1), (174, 2, 0), (196, -2, 1)): k.regard(f, x, z)
    k.pattes_(28, REP, REP); k.pattes_(36, (.95, .3, .05, .4)); k.pattes_(50, REP); k.mine(74, 'joie', 'sourire'); k.mine(88, 'ouverts', 'sourire'); k.mine(122, 'joie', 'sourire'); k.mine(136, 'ouverts', 'sourire'); k.pattes_(98, REP, REP); k.pattes_(106, (.9, .2, .2, .4), (.9, .2, .2, .4)); k.pattes_(128, REP, REP); k.mine(174, 'joie', 'rire'); k.pattes_(170, REP, REP); k.pattes_(178, (.95, .2, .15, .5), (.95, .2, .15, .5), 'BACK', 'EASE_OUT'); k.pattes_(196, REP, REP); k.mine(200, 'ouverts', 'sourire'); k.pattes_(204, (1.0, .3, .15, .5), None, 'BACK', 'EASE_OUT'); k.mine(216, 'joie', 'sourire'); k.vit(fin, 2, (110,), (22, 146, 208))
    cam(1, 30, [(1, (-1.35, -7.1, 1.9)), (76, (-1.0, -7.1, 1.95)), (124, (.4, -7.4, 2.25)), (174, (.35, -8.0, 2.2)), (fin, (0, -8.4, 2.2))], [(1, (-1.3, -.4, 1.65)), (76, (-.95, -.4, 1.75)), (124, (.5, -.3, 2.2)), (174, (.4, -.4, 2.05)), (fin, (0, -.4, 2.05))]); return s


# ================================================================ 6. LE SERVEUR CENTRAL
def coeur():
    fin = 228; YB = 1.1
    def lieu(): sol(coul=RD); salle(RD, MG, h=5.4); [rack((x, 2.1, 0), 3.4, 1.1, CY, fin, i + 9) for i, x in enumerate((-4.3, -3.1, 3.1, 4.3))]
    s, K = monde(fin, 480, 560, lieu=lieu)
    C = coque(); W, H, Z = 2.7, 1.95, 2.72; box('b', (3.5, 1.3, 1.62), (0, YB + .65, .81), C, r=.06); box('b', (3.5, 1.3, .5), (0, YB + .65, Z + H / 2 + .27), C, r=.06); [box('b', (.4, 1.3, H + .1), (sg * 1.55, YB + .65, Z), C, r=.03) for sg in (-1, 1)]; box('fondn', (2.9, .1, 2.1), (0, YB + 1.2, Z), noir(), r=0)
    cadre_neon(W, H, CY, (0, YB - .02, Z), r=.12, e=.035); cadre_neon(3.44, 4.15, MG, (0, YB - .02, 2.12), r=.1, e=.035)
    L = {0: [], 1: [], 2: []}; rd = random.Random(8)
    for i in range(5):
        shape('fente', rrect(3.1, .2, .04), .03, mur2(), None, (0, YB - .01, .3 + i * .27), b=.004)
        for j in range(5): L[rd.randint(0, 2)].append((1.35 - j * .12, YB - .035, .3 + i * .27, .065, .065))
    for a, q in L.items(): m = doux(glow('n_lc%d' % a, (RD, GN, RD)[a], 2)); quads('leds', q, m); [key_glow(m, f, power=rd.choice((2.1, 2.1, .3))) for f in range(1, fin, 5 + a * 2)]
    vi = box('vitre', (W, .02, H), (0, YB + .02, Z), mat('n_vitre', '#cfe9ff', rough=.05, coat=.5, alpha=.045, grain=0), r=0); vi.visible_shadow = False
    g = Glitch((0, YB + .62, 1.84), 0, 1.2); g.vit(fin, 5); g.regard(1, -1, -.8); g.rit(14, 52); point('lg', (0, YB + .1, 3.5), 45, '#ffb0c0', .3)
    # il cogne contre la vitre
    for f in (62, 74): keys(g.root, 'location', [(f - 8, (0, YB + .72, 1.84), 'SINE', 'EASE_IN'), (f, (0, YB + .5, 1.92), 'SINE', 'EASE_OUT'), (f + 6, (0, YB + .62, 1.84))]); eclat((0, YB - .5, Z), f, 700, RD, 6)
    g.bouche(56, 'grr'); g.sourcils(56, .55); g.bouche(84, 'rire'); g.rit(92, 130); g.regard(110, 1, -.8); g.rit(178, 214); plaque('GL1TCH.exe', (0, YB - .12, 1.42), RD, .32, 30, font=MONO)
    for sg in (-1, 1):   # câbles vers le cœur
        for j in range(3): tube('cable', [(sg * (1.2 + j * .3), YB - .05, .2), (sg * (1.6 + j * .5), YB - .8, .05), (sg * (3.0 + j * .9), -1.0 + j * .5, .05), (sg * 6, -1.6 + j * .9, .05)], .045, noir()); trait([(sg * 6, -1.62 + j * .9, .1), (sg * (3.0 + j * .9), -1.02 + j * .5, .1), (sg * (1.6 + j * .5), YB - .82, .1), (sg * (1.2 + j * .3), YB - .09, .22)], 2 + j * 8, 40 + j * 8, RD, .012, 1.8)
    ro = area('rouge', (0, -2.2, 5.0), (0, 0, 1.4), 4, 60, RD); key_light(ro, [(1 + i * 16, 420 if i % 2 else 50) for i in range(15)])
    # le pupitre et le code d'arrêt
    P = empty('PUPITRE', (2.75, -.75, 0)); box('pp', (.3, .3, 1.0), (0, .2, .5), C, P, r=.04); box('pp', (1.3, .8, .08), (0, .2, .04), C, P, r=.03); e, _ = ecran(2.75, 1.25, CY, (0, 0, 1.62), P, .1); text('ca', "CODE D'ARRÊT", .36, doux(glow('n_t' + CY, CY, 1.25)), (0, -.05, .36), e, depth=.003)
    for i in range(6): c = empty('case', (-1.05 + i * .42, -.05, -.17), e); shape('c0', rrect(.34, .56, .06), .03, mat('n_case', '#07021a', rough=.6, grain=0), c, b=.004); cadre_neon(.34, .56, CY, (0, -.025, 0), c, .06, .012); mono('?', .42, YL, (0, -.035, 0), c, 1.4, 'CENTER'); pop(c, 138 + i * 7); [key(c, 'scale', f + i * 4, (v,) * 3, 'SINE') for f, v in ((192, 1), (197, 1.16), (203, 1))]
    keys(P, 'location', [(104, (2.75, -.75, -2.6), 'BACK', 'EASE_OUT'), (126, (2.75, -.75, 0))]); show(P, 103, None)
    k = Kibi((-2.7, -1.4, 0)); k.va([(1, (-3.1, -1.4, 0)), (30, (-2.6, -1.4, 0)), (61, (-2.55, -1.4, 0)), (70, (-2.95, -1.45, 0)), (100, (-2.45, -1.4, 0)), (124, (-2.35, -1.4, 0)), (150, (-1.55, -1.5, 0)), (fin, (-1.6, -1.5, 0))]); k.regard(1, 1, 2); k.mine(1, 'ouverts', 'plat'); k.pattes_(1, REP, REP); k.mine(60, 'peur', 'oh'); k.pattes_(58, REP, REP); k.pattes_(66, (.95, .3, .2, .5), (.95, .3, .2, .5), 'BACK', 'EASE_OUT'); k.pattes_(92, REP, REP); k.mine(94, 'fache', 'plat'); k.regard(120, 2, 0); k.mine(130, 'ouverts', 'sourire'); k.pattes_(146, REP, REP); k.pattes_(154, REP, (1.05, .3, -.3, .6), 'BACK', 'EASE_OUT'); [k.pattes_(164 + i * 7, None, (1.05 + .1 * (i % 2), .3, -.3, .6)) for i in range(6)]; k.regard(184); k.mine(210, 'joie', 'rire'); k.vit(fin, 5, (62, 118), (40, 112, 176, 200))
    a, v = cam(1, 30, [(1, (-.9, -8.0, 1.9)), (100, (-.6, -6.9, 2.0))], [(1, (-.5, .1, 2.0)), (100, (-.55, .1, 2.05))]); secoue(a, 60, 84, .1); cam(101, 30, [(101, (.1, -7.6, 1.95)), (170, (.25, -7.6, 1.95)), (fin, (.4, -7.3, 1.9))], [(101, (.1, -.3, 1.9)), (170, (.25, -.3, 1.9)), (fin, (.4, -.5, 1.85))]); return s


SCENES = {f.__name__.rstrip('_'): f for f in (hall, motdepasse, courriel, pont, binaire, toit, coeur)}
if __name__ == '__main__': rendre(SCENES, sys.argv[sys.argv.index('--') + 1:], .3)
