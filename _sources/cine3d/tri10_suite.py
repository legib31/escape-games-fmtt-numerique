"""Le robot trieur (10 min), cinématiques 2 à 7 : aimant, biais, fiches, arbre, code, victoire.

blender -b --python-exit-code 3 -P tri10_suite.py -- <scène> <dossier> [image | a,b,c | debut-fin | debut-fin/pas] [largeur] [échantillons]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import intro_tri10 as I
from intro_tri10 import *

BLANC, ENCRE = '#f4fbf8', '#141a1e'


# ---------------------------------------------------------------- outils
def monde(fin, soleil=15, ciel=1.35, cle=1250, froid=700, lampes=420):
    """Le hall, au calme : lumière du matin, alarme coupée."""
    s = reset()
    s.frame_start, s.frame_end = 1, fin
    s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    bg = s.world.node_tree.nodes['Background'].inputs
    bg[0].default_value = (*lin('#1c3a44'), 1); bg[1].default_value = .4
    hall()
    bpy.data.objects['ciel'].visible_shadow = False
    bpy.data.materials['ciel'].node_tree.nodes['E'].inputs['Strength'].default_value = ciel
    sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = soleil; sun.color = lin('#ffc27c'); sun.angle = math.radians(1.2)
    so = link(bpy.data.objects.new('soleil', sun)); so.rotation_euler = Vector((-.5, -.8, -.52)).to_track_quat('-Z', 'Y').to_euler()
    area('cle', (-4.5, -8.5, 6), (0, -1, 1.5), 4, cle, '#ffe9cb')
    area('froid', (7.5, -7, 4.5), (0, -1, 1.4), 4, froid, '#a9d8ff')
    for x, y in ((-2.6, .2), (2.8, .2), (7.6, .6), (-7.6, .6)):
        suspension(x, y, 5.3, lampes)
    poussiere(80, f1=fin)
    return s


def pop(o, f, k=1., d=9, fin=None):
    """Apparaît en grossissant à l'image f (et disparaît à fin)."""
    keys(o, 'scale', [(0, (.0001,) * 3, 'CONSTANT'), (f, (.0001,) * 3, 'BACK', 'EASE_OUT'), (f + d, (k,) * 3)])
    if fin:
        key(o, 'scale', fin, (k,) * 3, 'SINE', 'EASE_IN'); key(o, 'scale', fin + 6, (.0001,) * 3, 'CONSTANT')


def panneau(txt, w, h, fond, encre, loc, taille, parent=None, lum=0., nom='panneau', ep=.05):
    """Plaque arrondie avec un mot, face à la caméra."""
    e = empty(nom, loc, parent)
    m = mat('pn' + fond, fond, rough=.4, coat=.5, grain=.05, **({'emit': fond, 'power': lum} if lum else {}))
    shape('plaque', rrect(w, h, min(w, h) * .3), ep, m, e, (0, 0, 0), b=.012)
    text('mot', txt, taille, mat('en' + encre, encre, rough=.5, **({'emit': encre, 'power': .5} if encre != ENCRE else {})), (0, -ep / 2 - .014, 0), e, depth=.004)
    return e


def robot_eteint(loc=(3.1, 1.6, 0), f=1):
    """ROBO-TRI en pause, tête basse, écran noir."""
    R = RoboTri(loc)
    R.pose(f, (loc[0] - .9, loc[1] - 1.3, 1.5), look=-.15, pitch=.3, roll=.05); R.pince(f, .4)
    R.humeur(f, False); R.eteint(f + .01); key_glow(R.oeil, f, '#000000', 0)
    return R


def vie(T, fin):
    """Petits mouvements permanents de Tritou : antenne, respiration."""
    for f in range(1, fin + 30, 40):
        keys(T.ant, 'rotation_euler', [(f, (0, .13, 0)), (f + 20, (0, -.13, 0))])
    wiggle(T.corps, 'rotation_euler', 1, .03, 30, phase=4)


# ---------------------------------------------------------------- objets en plus
def clou(nom='clou'):
    o = empty(nom); A = mat('fer', '#8e979e', rough=.32, metal=1, grain=.1)
    cyl('cl', .024, .4, (0, 0, 0), A, o, b=.004)
    cyl('cl2', .062, .022, (0, 0, .2), A, o, b=.006)
    lathe('cl3', [(0, -.265), (.024, -.2)], A, (0, 0, 0), o)
    return o


def trombone(nom='trombone'):
    o = empty(nom)
    a = lambda cx, cz, r, d, f: [(cx + r * math.cos(math.radians(t)), 0, cz + r * math.sin(math.radians(t))) for t in range(d, f, 20 if f > d else -20)]
    P = [(.045, 0, -.1), (.045, 0, .1)] + a(0, .1, .045, 20, 181) + [(-.045, 0, -.14)] + a(.015, -.14, .06, 200, 361) + [(.075, 0, .14)] + a(-.0, .14, .075, 20, 181) + [(-.075, 0, -.08)]
    tube('tb', P, .013, mat('fer2', '#b9c3ca', rough=.22, metal=1), o, smooth=False)
    return o


def cuivre_(nom='cuivre'):
    """Rouleau de fil de cuivre."""
    o = empty(nom); C = mat('cuivre', '#d9743a', rough=.24, metal=1, grain=.06)
    N = 9
    P = [((.13 + .012 * math.sin(k * 1.7)) * math.cos(2 * PI * k / 28), (.13 + .012 * math.sin(k * 1.7)) * math.sin(2 * PI * k / 28), -.07 + .14 * k / (28 * N)) for k in range(28 * N)]
    tube('cv', P + [(.2, .03, .08), (.25, .0, .02)], .0125, C, o, smooth=False)
    return o


def bouteille_verre(coul='#1f8a3a', nom='bverre'):
    o = empty(nom); m = mat('bv' + coul, coul, rough=.03, trans=.92, ior=1.45, coat=.4)
    b = lathe('bv', [(0, -.24), (.08, -.24), (.092, -.225), (.092, .04), (.08, .09), (.036, .15), (.032, .25), (.04, .252), (.04, .275), (.03, .275)], m, (0, 0, 0), o)
    b.modifiers.new('ep', 'SOLIDIFY').thickness = .007
    lathe('bv2', [(.0935, -.14), (.0935, .0)], mat('etv', '#fff4d6', rough=.6), (0, 0, 0), o)
    bandeau('bv3', .094, -.09, -.05, mat('etv2', '#8a1538'), o, 0, 1)
    return o


def bocal_clair(nom='bocal_c'):
    """Bocal vide posé devant un papier blanc : verre simple, sinon il paraît noir."""
    o = empty(nom); r = .115
    lathe('bc', [(0, -.15), (.09, -.15), (r, -.13), (r, .06), (.1, .1), (.085, .115), (.085, .14)], mat('verre_c', '#bfe9f5', rough=.04, alpha=.38, coat=1), (0, 0, 0), o)
    cyl('cv', .093, .04, (0, 0, .15), mat('couv', '#e8edf0', rough=.25, metal=.9), o, b=.008)
    return o


def planche(nom='planche'):
    o = empty(nom); B = mat('bois', '#c98a4b', rough=.6, tint=.3, scale=5, bump=.1)
    box('pl', (.2, .05, .42), (0, 0, 0), B, o, r=.008)
    for z in (-.12, .03, .15):
        tube('veine', [(-.09, -.027, z), (-.02, -.027, z + .03), (.09, -.027, z - .01)], .003, mat('veine', '#8a5426', rough=.8), o)
    return o


def table(x, y, w, d=.95, h=.8):
    T = empty('TABLE', (x, y, 0))
    box('plateau', (w, d, .08), (0, 0, h - .04), mat('noir', '#22272d'), T, r=.02)
    box('chant', (w + .06, d + .06, .05), (0, 0, h - .07), mat('rail', '#ff8a00', rough=.35, coat=.6, tint=.08), T, r=.02)
    for a in (-1, 1):
        for b in (-1, 1):
            box('pied', (.09, .09, h - .1), (a * (w / 2 - .12), b * (d / 2 - .1), (h - .1) / 2), mat('acier', '#aeb8c1'), T, r=.015)
    box('etage', (w - .2, d - .1, .05), (0, 0, .25), mat('acier', '#aeb8c1'), T, r=.015)
    return T


# ================================================================ 1. LE TEST DE L'AIMANT
def aimant():
    fin = 216; s = monde(fin)
    robot_eteint((3.3, 1.9, 0))
    TY, H = -2.5, .8
    table(.15, TY, 3.3)
    # gros aimant suspendu à une chaîne
    G = empty('GROS_AIMANT', (0.15, TY, 3.9)); rg = .36
    U = [(-rg, 0, -.42), (-rg, 0, 0)] + [(rg * math.cos(math.radians(a)), 0, rg * math.sin(math.radians(a))) for a in range(170, 0, -10)] + [(rg, 0, 0), (rg, 0, -.42)]
    tube('U', U, .15, mat('rouge', '#e3262b', rough=.28, coat=.8), G, smooth=False)
    bleu = glow('champ', '#59b8ff', .15)
    for x in (-rg, rg):
        cyl('pole', .152, .2, (x, 0, -.5), mat('acier', '#aeb8c1'), G, b=.015)
        cyl('anneau', .162, .035, (x, 0, -.38), bleu, G, b=.008)
    cyl('crochet', .05, .2, (0, 0, .58), mat('noir', '#22272d'), G, b=.01)
    cyl('cable', .022, 6, (0, 0, 3.6), mat('noir', '#22272d'), G, b=0)
    box('chape', (.34, .2, .1), (0, 0, .5), mat('noir', '#22272d'), G, r=.02)
    lum = point('champ_l', (0, -.3, -.75), 0, '#59b8ff', .3, G)
    on = 58
    keys(G, 'location', [(1, (.15, TY, 3.9), 'SINE', 'EASE_IN_OUT'), (44, (.15, TY, 2.12), 'SINE', 'EASE_IN_OUT'), (fin, (.15, TY, 2.16))])
    keys(G, 'rotation_euler', [(1, (0, .1, 0)), (30, (0, -.06, 0)), (46, (0, .035, 0)), (56, (0, 0, 0)), (74, (0, 0, 0)), (77, (.05, .07, 0)), (84, (0, -.04, 0)), (92, (0, .02, 0)), (100, (0, 0, 0))])
    for f, p in ((on, 6), (on + 3, 1), (on + 5, 5)):
        key_glow(bleu, f, power=p)
    key_light(lum, [(1, 0), (on, 0), (on + 2, 40), (on + 4, 10), (on + 6, 34)], 'CONSTANT')
    # les objets
    E = 1.3
    L = {'clou': (clou(), -1.1, .062 * E, (0, PI / 2, .5)), 'canette': (canette(), -.5, .15 * E, (0, 0, .4)), 'conserve': (conserve(), .12, .137 * E, (0, 0, .3)),
         'cuivre': (cuivre_(), .78, .085 * E, (0, 0, .6)), 'trombone': (trombone(), 1.32, .015 * E, (-PI / 2, 0, .5))}
    for n, (o, x, z, r) in L.items():
        o.scale = (E,) * 3; o.location = (x, TY - .12, H + z); o.rotation_euler = r
    sous = lambda x, z: Matrix.Translation((x, 0, z))
    colle = {'clou': (72, sous(-rg - .03, -.6 - .05) @ Matrix.Rotation(PI / 2 + .2, 4, 'Y')),
             'conserve': (70, sous(rg - .1, -.6 - .137 * E) @ Matrix.Rotation(.4, 4, 'Z')),
             'trombone': (77, sous(rg + .172, -.52) @ Matrix.Rotation(.06, 4, 'Y') @ Matrix.Rotation(PI / 2, 4, 'Z'))}
    for n, (f1, M) in colle.items():
        o = L[n][0]; f0 = on + 3 + {'conserve': 0, 'clou': 2, 'trombone': 6}[n]
        p0, r0 = Vector(o.location), Vector(o.rotation_euler)
        key(o, 'location', 1, p0, 'LINEAR'); key(o, 'rotation_euler', 1, r0, 'LINEAR')
        for f in range(f0, fin + 1):
            s.frame_set(f); W = G.matrix_world @ M
            t = min(1, (f - f0) / (f1 - f0)) ** 2.2
            e = Vector(W.to_euler('XYZ', o.rotation_euler if t == 1 else Vector(r0).to_tuple() and Matrix().to_euler()))
            key(o, 'location', f, p0.lerp(W.translation, t), 'LINEAR')
            key(o, 'rotation_euler', f, r0.lerp(e, t), 'LINEAR')
    for n in ('canette', 'cuivre'):                        # eux tremblent un peu, et restent là
        o = L[n][0]; r = L[n][3]
        key(o, 'rotation_euler', 1, r)
        wiggle(o, 'rotation_euler', 0, .05, 3, on, on + 26, 3); wiggle(o, 'rotation_euler', 1, .05, 3, on, on + 26, 8)
    etincelles((.15 + rg, TY - .15, 1.5), 70, 12, 4, 1.3); etincelles((.15 - rg, TY - .15, 1.5), 72, 10, 6, 1.3)
    # Tritou
    T = Tritou((-2.1, TY - .1, 0), 1.0); T.root.scale = (1.32,) * 3
    vie(T, fin)
    T.rouler(1, (-3.3, TY - .2), 1.2); T.rouler(30, (-2.0, TY - .25), .75, ease='EASE_OUT')
    T.bouche(1, 'plat'); T.yeux_(1); T.sourcils(1); T.pose_tete(1, 0, 0, 0); T.pose_tete(34, -.28, .05, .2); T.pose_tete(56, -.2, 0, .25)
    T.bras_pose(1, (.35, .3, .6), (.35, .3, .7)); T.bras_pose(40, (.3, .3, .8), (.4, .2, 1.0))
    T.bouche(68, 'oh'); T.yeux_(66); T.yeux_(71, (1.3, 1.35)); T.sourcils(66); T.sourcils(71, .03, -.15)
    key(T.corps, 'rotation_euler', 68, (0, 0, 0)); key(T.corps, 'rotation_euler', 73, (-.14, 0, 0), 'BACK', 'EASE_OUT'); key(T.corps, 'rotation_euler', 92, (.05, 0, 0))
    T.bras_pose(68, (.3, .3, .8), (.4, .2, 1.0)); T.bras_pose(74, (.9, .1, .5), (.9, .2, .7), 'BACK', 'EASE_OUT')
    T.pose_tete(92, -.2, 0, .25); T.pose_tete(108, .16, .06, .15); T.clin(112, (1.15, 1.15)); T.yeux_(106, (1.15, 1.15)); T.pose_tete(128, .16, -.08, .3)
    T.pose_tete(146, .0, .08, -.55); T.bouche(142, 'sourire'); T.yeux_(142, (1.05, 1.05)); T.sourcils(142, .015, 0); T.clin(158)
    T.rouler(136, (-2.0, TY - .25), .75); T.rouler(150, (-2.0, TY - .25), .45)
    T.bras_pose(130, (.4, .3, .7), (.5, .3, .8)); T.bras_pose(150, (1.5, .5, .9, .2), (.4, .4, 1.0), 'BACK', 'EASE_OUT')
    c, v = camera('c1', 1, 32, 3.2)
    keys(c, 'location', [(1, (.3, -7.9, 2.0), 'SINE', 'EASE_IN_OUT'), (70, (-.2, -7.5, 1.7), 'SINE', 'EASE_IN_OUT'), (fin, (-.45, -7.0, 1.6))])
    keys(v, 'location', [(1, (-.4, TY, 1.62), 'SINE', 'EASE_IN_OUT'), (60, (-.5, TY, 1.56), 'SINE', 'EASE_IN_OUT'), (fin, (-.62, TY, 1.5))])
    wiggle(c, 'location', 2, .035, 2.5, 69, 84, 3)
    return s


# ================================================================ 2. L'IA QUI VOYAIT VERT
def biais():
    fin = 240; s = monde(fin, 11, 1.15, 1000, 700)
    R = RoboTri((0, .9, 0)); tapis(.3, 13.5, P.y, v=V)
    b = pet(nom='petV'); b.scale = (1.5,) * 3; z = HT + .21 * 1.5
    key(b, 'location', 1, (P.x + .62, P.y, z), 'LINEAR'); key(b, 'location', 28, (P.x, P.y, z), 'LINEAR')
    for i, (o, g) in enumerate(((conserve('c9'), 'conserve'), (carton('k9', (.26, .24, .22)), 'carton'), (bocal('b9'), 'bocal'))):
        o.scale = (ECH,) * 3
        x = P.x + 1.0 + i * .92; zz = HT + DEMI[g] * ECH
        key(o, 'location', 1, (x + .62, P.y, zz), 'LINEAR'); key(o, 'location', 28, (x, P.y, zz), 'LINEAR')
    ta = bpy.data.objects['tasseaux']                       # le tapis s'arrête avec la bouteille
    for fc in fcurves(ta.animation_data.action):
        for m in list(fc.modifiers): fc.modifiers.remove(m)
    ta.animation_data_clear(); key(ta, 'location', 1, .62, 'LINEAR', idx=0); key(ta, 'location', 28, 0, 'LINEAR', idx=0)
    # le robot regarde, scanne
    R.humeur(1, False); key_glow(R.oeil, 1, '#1fe8c4', 1.7)
    R.pose(1, (2.1, -.2, 2.35), look=.1, pitch=.1); R.pince(1, .6)
    R.pose(26, (2.1, -.1, 2.4), look=.32, pitch=.34); R.clin(18); R.pose(80, (2.1, -.1, 2.42), look=.3, pitch=.38)
    laser = glow('laser', '#38ffb0', 7)
    A = empty('scan', (P.x, P.y, HT + .7)); an = tube('anneau', [(.25 * math.cos(2 * PI * i / 32), .25 * math.sin(2 * PI * i / 32), 0) for i in range(32)], .011, laser, A, closed=True)
    ll = point('scan_l', (0, -.1, .0), 14, '#38ffb0', .12, A)
    show(A, 34, 76)
    keys(A, 'location', [(34, (P.x, P.y, HT + .74), 'SINE'), (48, (P.x, P.y, HT + .06), 'SINE'), (62, (P.x, P.y, HT + .74), 'SINE'), (76, (P.x, P.y, HT + .06))])
    # sa réponse
    rep = panneau('VERRE  92 %', 1.4, .36, '#14a05a', BLANC, (P.x, P.y - .1, HT + 1.02), .21, lum=.5, nom='reponse')
    pop(rep, 78)
    x_ = empty('croix', (.64, -.1, .2), rep)
    cyl('cx0', .19, .06, (0, 0, 0), mat('faux', '#e3262b', rough=.3, coat=.8, emit='#e3262b', power=.5), x_, 'Y', b=.012)
    for a in (-1, 1): box('cx1', (.24, .03, .05), (0, -.045, 0), mat('blanc', '#f4fbf8', rough=.4), x_, r=.01, rot=(0, a * PI / 4, 0))
    pop(x_, 194)
    # ses exemples : un grand tableau
    X, Y = -2.55, -.2
    B = empty('TABLEAU', (X, Y, 0), rot=(0, 0, -.1))
    box('fond', (2.9, .1, 2.35), (0, 0, 2.0), mat('noir', '#22272d'), B, r=.06)
    box('dalle', (2.7, .04, 2.15), (0, -.05, 2.0), mat('tableau', '#0b3a34', rough=.35, emit='#0f5a4e', power=.35), B, r=.03)
    for x in (-1.1, 1.1):
        box('pied', (.1, .1, 1.0), (x, .02, .5), mat('acier', '#aeb8c1'), B, r=.015); box('pat', (.14, .7, .06), (x, 0, .03), mat('noir', '#22272d'), B, r=.015)
    text('titre', 'SES EXEMPLES', .22, glow('txt_m', '#8ff5d8', 1.6), (0, -.085, 2.93), B, depth=.002)
    for j, (lab, zc, coul, fab) in enumerate((('VERRE', 2.42, '#22a34a', lambda n: bouteille_verre(nom=n)), ('PLASTIQUE', 1.42, '#1b6fd6', lambda n: pet('#4fb4e8', '#1b6fd6', n)))):
        e = panneau(lab, 1.08 if j else .74, .25, coul, BLANC, (-.78 if j else -.95, -.13, zc + .34), .17, B, .35, 'lab%d' % j)
        pop(e, 112 + j * 34)
        for i in range(3):
            k = empty('carte', (-.86 + i * .86, -.09, zc - .1), B)
            shape('carte', rrect(.7, .66, .07), .02, mat('blanc', '#f4fbf8', rough=.4), k, b=.006)
            o = fab('ex%d%d' % (j, i)); o.parent = k; o.location = (0, -.14, -.01); o.scale = (1.08,) * 3; o.rotation_euler = (0, 0, i * .7)
            pop(k, 116 + j * 34 + i * 7)
    # Tritou comprend
    T = Tritou((-.75, -2.6, 0), .2); T.root.scale = (1.3,) * 3; vie(T, fin)
    T.rouler(1, (-6, -2.6), 1.3); T.rouler(96, (-5, -2.7), 1.35); T.rouler(124, (-.55, -2.75), 2.75, ease='EASE_OUT')
    T.bouche(1, 'plat'); T.yeux_(1); T.sourcils(1); T.bras_pose(1, (.35, .3, .6), (.35, .3, .7)); T.pose_tete(1); T.pose_tete(124, -.3, 0, .1)
    T.rouler(178, (-.55, -2.75), 2.75); T.rouler(196, (-.5, -2.8), .1, interp='BACK', ease='EASE_OUT')
    T.bouche(190, 'triste'); T.sourcils(190); T.sourcils(198, .015, -.4); T.pose_tete(180, -.3, 0, .1); T.pose_tete(198, -.05, .1, -.05); T.clin(206)
    T.bras_pose(180, (.35, .3, .6), (.35, .3, .7)); T.bras_pose(200, (1.0, .7, 1.3), (1.0, .7, 1.3), 'BACK', 'EASE_OUT')
    R.pose(97, (2.1, -.1, 2.4), look=-.1, pitch=.1, net=True); R.pose(fin, (2.1, -.1, 2.45), look=-.25, pitch=.16); R.clin(130); R.clin(186)
    c, v = camera('c1', 1, 30, 3)
    keys(c, 'location', [(1, (2.5, -3.9, 1.35), 'SINE', 'EASE_IN_OUT'), (96, (2.0, -3.45, 1.25))]); keys(v, 'location', [(1, (.8, -.6, 2.05), 'SINE', 'EASE_IN_OUT'), (96, (.78, -.7, 2.02))])
    c, v = camera('c2', 97, 30, 5)
    keys(c, 'location', [(97, (-.7, -7.0, 1.75), 'SINE', 'EASE_IN_OUT'), (fin, (-1.0, -6.3, 1.7))]); keys(v, 'location', [(97, (-1.0, -.6, 1.9), 'SINE', 'EASE_IN_OUT'), (fin, (-1.05, -.9, 1.66))])
    return s


# ================================================================ 3. LES FICHES MATÉRIAUX
def fiches():
    fin = 216; s = monde(fin)
    robot_eteint((5.0, 3.0, 0))
    CX, CY = -1.55, -1.7
    A = empty('ARMOIRE', (CX, CY, 0), rot=(0, 0, .22)); G = mat('tole_g', '#7f8d96', rough=.38, coat=.4, tint=.1); G2 = mat('tole_c', '#a3b0b8', rough=.35, coat=.4, tint=.1)
    box('caisse', (.95, .8, 1.75), (0, 0, .9), G, A, r=.035)
    N = mat('noir', '#22272d'); tir = []
    for i, z in enumerate((.4, .92, 1.44)):
        t = empty('tiroir', (0, 0, z), A)
        box('face', (.86, .06, .46), (0, -.42, 0), G2, t, r=.025)
        cyl('poignee', .022, .3, (0, -.5, .02), N, t, 'X', b=.006)
        box('etq', (.34, .02, .11), (0, -.455, .14), mat('blanc', '#f4fbf8'), t, r=.008)
        tir.append(t)
    t = tir[2]
    text('etqt', 'FICHES', .075, mat('encre', ENCRE, rough=.6), (0, -.467, .14), t, depth=.002)
    for sx in (-1, 1): box('flanc', (.03, .7, .3), (sx * .4, -.05, -.04), G, t, r=.006)
    box('fondt', (.8, .7, .03), (0, -.05, -.18), G, t, r=.006)
    for k in range(6): box('dossier', (.7, .012, .32), (0, -.32 + k * .11, .0), mat('dos%d' % (k % 3), ('#ffcf1a', '#7df0cc', '#ff9f6b')[k % 3], rough=.7), t, r=.004)
    keys(t, 'location', [(1, (0, 0, 1.44), 'CONSTANT'), (22, (0, 0, 1.44), 'BACK', 'EASE_OUT'), (31, (0, -.55, 1.44))])
    for f, k in ((8, .02), (11, -.02), (14, .02), (17, -.015), (20, 0)): key(A, 'rotation_euler', f, (0, k, .22))
    lum = point('tir_l', (0, -.6, 1.9), 0, '#ffe9a8', .3, A); key_light(lum, [(20, 0), (30, 55), (90, 0)])
    # les fiches s'envolent
    def fiche(i, titre, fab, ech, dest, rz, dz=0.):
        e = empty('fiche%d' % i, (0, 0, 0))
        shape('papier', rrect(.8, 1.02, .07), .022, mat('blanc', '#f4fbf8', rough=.4), e, b=.006)
        shape('filet', [rrect(.74, .96, .055), rrect(.715, .935, .045)], .004, mat('filet', '#0b8f68', rough=.5), e, (0, -.018, 0), b=.001)
        text('ft', titre, .13, mat('encre', ENCRE, rough=.6), (0, -.022, -.38), e, depth=.002, squeeze=min(1, 10.4 / len(titre)))
        o = fab(); o.parent = e; o.location = (0, -.14, .07 + dz); o.scale = (ech,) * 3; o.rotation_euler = (.12, 0, .4)
        q = empty('q%d' % i, (.34, -.1, .47), e)
        cyl('qr', .165, .04, (0, 0, 0), mat('jaune_q', '#ffcf1a', rough=.3, coat=.8, emit='#ffb000', power=.4), q, 'Y', b=.01)
        text('qt', '?', .29, mat('encre', ENCRE, rough=.6), (0, -.026, 0), q, depth=.004)
        pop(q, 128 + i * 7)
        f0 = 32 + i * 9; f1 = f0 + 26
        dep = Vector((CX - .1, CY - .75, 1.55)); des = Vector(dest); rd = random.Random(i)
        for f in range(f0, f1 + 1):
            u = (f - f0) / (f1 - f0); w = 1 - (1 - u) ** 2.4
            key(e, 'location', f, dep.lerp(des, w) + Vector((0, 0, .75 * math.sin(PI * u) * (1 - .3 * u))), 'LINEAR')
            key(e, 'rotation_euler', f, (-1.2 * (1 - w), (1 - w) * 2 * PI * (1 if i % 2 else -1) + rz * w, (1 - w) * 2.2), 'LINEAR')
        keys(e, 'scale', [(0, (.0001,) * 3, 'CONSTANT'), (f0, (.25,) * 3, 'SINE', 'EASE_OUT'), (f0 + 16, (1.1,) * 3)])
        key(e, 'location', f1, dest, 'SINE')
        for n, f in enumerate(range(f1 + 14, fin + 30, 24)): key(e, 'location', f, (dest[0], dest[1], dest[2] + (.035 if (n + i) % 2 else -.02)), 'SINE', 'EASE_IN_OUT')
    fiche(0, 'transparent', bocal_clair, 1.35, (-.42, -3.0, 1.72), .1)
    fiche(1, 'attiré par l’aimant', conserve, 1.3, (.52, -3.15, 1.5), -.08)
    fiche(2, 'léger, brillant', canette, 1.3, (1.44, -3.1, 1.76), .07)
    fiche(3, 'flotte sur l’eau', planche, 1.05, (2.36, -2.95, 1.52), -.1)
    # Tritou tire le tiroir, tombe des nues
    T = Tritou((-2.55, -2.75, 0), .9); T.root.scale = (1.3,) * 3; vie(T, fin)
    T.bouche(1, 'plat'); T.yeux_(1); T.sourcils(1, 0, .15); T.pose_tete(1, -.1, 0, .2)
    T.bras_pose(1, (.2, 1.5, .3), (.3, 1.4, .4)); T.bras_pose(20, (.2, 1.6, .2), (.3, 1.5, .3))
    for f, k in ((1, 0), (8, -.06), (11, .02), (14, -.07), (17, .02), (21, -.1), (28, -.28), (40, .04), (52, 0)): key(T.corps, 'rotation_euler', f, (k, 0, 0))
    T.rouler(1, (-2.35, -2.75), .95); T.rouler(21, (-2.35, -2.75), .95); T.rouler(32, (-2.62, -2.95), .8, ease='EASE_OUT')
    T.bras_pose(27, (.3, 1.4, .3), (.4, 1.2, .4)); T.bras_pose(40, (1.1, .2, .5), (1.0, .2, .6), 'BACK', 'EASE_OUT')
    T.bouche(26, 'oh'); T.yeux_(24); T.yeux_(30, (1.25, 1.3)); T.sourcils(28, .03, -.1); T.pose_tete(30, -.35, 0, .1); T.pose_tete(60, -.4, .05, .3); T.pose_tete(92, -.3, -.05, .42); T.clin(76, (1.25, 1.3))
    T.pose_tete(118, -.3, 0, .4); T.pose_tete(134, -.05, .1, -.5); T.bouche(128, 'sourire'); T.yeux_(128, (1.05, 1.05)); T.sourcils(128, .015, 0); T.clin(150); T.rouler(118, (-2.62, -2.95), .8); T.rouler(136, (-2.62, -2.95), .42)
    T.bras_pose(120, (.6, .3, .7), (.6, .3, .7)); T.bras_pose(138, (.4, .3, .8), (1.35, .6, .8), 'BACK', 'EASE_OUT')
    c, v = camera('c1', 1, 33, 3.5)
    keys(c, 'location', [(1, (-1.5, -6.6, 1.7), 'SINE', 'EASE_IN_OUT'), (36, (-1.2, -6.8, 1.65), 'SINE', 'EASE_IN_OUT'), (96, (-.1, -8.9, 1.6), 'SINE', 'EASE_IN_OUT'), (fin, (-.1, -8.6, 1.6))])
    keys(v, 'location', [(1, (-1.8, -2.4, 1.15), 'SINE', 'EASE_IN_OUT'), (36, (-1.6, -2.6, 1.25), 'SINE', 'EASE_IN_OUT'), (96, (-.12, -3.0, 1.34), 'SINE', 'EASE_IN_OUT'), (fin, (-.12, -3.0, 1.3))])
    return s


# ================================================================ 4. L'ARBRE DE DÉCISION
def arbre():
    fin = 240; s = monde(fin, 9, 1.0, 900, 620, 300)
    robot_eteint((4.6, 2.6, 0))
    Y = -1.7
    N1, N2 = Vector((-.35, Y, 3.35)), Vector((1.0, Y, 2.45))
    F = {'ACIER': Vector((-1.65, Y, 1.5)), 'VERRE': Vector((.2, Y, 1.5)), 'PAPIER': Vector((1.95, Y, 1.5))}
    for lab, coul, x in (('ACIER', '#7d8790', -1.65), ('VERRE', '#22a34a', .2), ('PAPIER-CARTON', '#1b6fd6', 1.95)):
        bac(lab, coul, (x, Y, 0), nom='A' + lab)
    # branches lumineuses
    def branche(a, b, f, lab, k):
        m = glow('br%d' % k, '#7df0cc', .0); key_glow(m, 1, power=.12); key_glow(m, f, power=2.2)
        d = b - a
        e = tube('branche', [tuple(a), tuple(a.lerp(b, .5) + Vector((0, 0, .1))), tuple(b)], .035, m)
        g = panneau(lab, .5, .27, '#14a05a' if lab == 'oui' else '#5b6770', BLANC, tuple(a.lerp(b, .5) + Vector((0, -.12, .14))), .19, lum=.4, nom='lab_' + lab + str(k)); pop(g, f + 6)
        return m
    A = branche(N1, F['ACIER'], 22, 'oui', 0); B = branche(N1, N2, 30, 'non', 1); C = branche(N2, F['VERRE'], 42, 'oui', 2); D_ = branche(N2, F['PAPIER'], 50, 'non', 3)
    for n, (p, f) in enumerate(((N1, 6), (N2, 34))):
        e = empty('noeud', tuple(p + Vector((0, -.06, 0))))
        shape('n0', rrect(.86, .62, .18), .12, mat('menthe', '#7df0cc', rough=.4, coat=.4), e, b=.02)
        shape('n1', rrect(.74, .5, .14), .13, mat('noeud', '#0b5a4c', rough=.35, coat=.6, emit='#0f7a66', power=.3), e, (0, -.05, 0), b=.012)
        text('n2', '?', .54, glow('n_txt', '#ffd84a', 2.4), (0, -.14, 0), e, depth=.01); pop(e, f)
    # les objets suivent les branches
    def descend(o, f, chemin, ech, brs, tour):
        o.scale = (ech,) * 3; dy = Vector((0, -.36, 0))
        q0 = N1 + Vector((0, -.36, 1.3))
        et = [(f, q0, 'SINE', 'EASE_IN'), (f + 9, N1 + dy + Vector((0, 0, .2)), 'SINE', 'EASE_IN_OUT'), (f + 17, N1 + dy + Vector((0, 0, .24)), 'SINE', 'EASE_IN')]
        t = f + 17
        for p in chemin:
            et += [(t + 11, p + dy + Vector((0, 0, .1)), 'SINE', 'EASE_IN_OUT')]; t += 11
            if p is N2: et += [(t + 7, p + dy + Vector((0, 0, .14)), 'SINE', 'EASE_IN')]; t += 7
        p = chemin[-1]; et += [(t + 8, Vector((p.x, Y, .5)), 'CONSTANT')]
        key(o, 'location', 0, q0 + Vector((0, 0, 3)), 'CONSTANT')
        for a in et: key(o, 'location', a[0], a[1], a[2], a[3] if len(a) > 3 else 'AUTO')
        keys(o, 'rotation_euler', [(f, (0, 0, .3)), (f + 17, (0, 0, .3), 'SINE'), (t + 8, (0, tour, .3))])
        for m, d in brs:
            key_glow(m, f + d, power=6); key_glow(m, f + d + 12, power=2.2)
        ok = empty('ok', (p.x, Y - .5, 1.32))
        cyl('okr', .17, .05, (0, 0, 0), mat('okv', '#14b866', rough=.3, coat=.8, emit='#14b866', power=.5), ok, 'Y', b=.012)
        tube('okc', [(-.08, -.04, 0), (-.02, -.04, -.06), (.09, -.04, .07)], .02, mat('blanc', '#f4fbf8', rough=.4), ok, smooth=False); pop(ok, t + 8)
        return t + 8
    fs = [descend(conserve(), 64, [F['ACIER']], 1.35, [(A, 17)], -.6), descend(bocal(), 92, [N2, F['VERRE']], 1.3, [(B, 17), (C, 35)], -.5),
          descend(carton('carton', (.3, .24, .24)), 124, [N2, F['PAPIER']], 1.25, [(B, 17), (D_, 35)], .5)]
    print('ARRIVEES', fs)
    T = Tritou((-2.95, -2.9, 0), .5); T.root.scale = (1.35,) * 3; vie(T, fin)
    T.rouler(1, (-4.6, -2.9), 1.3); T.rouler(28, (-2.95, -2.9), .7, ease='EASE_OUT'); T.bouche(1, 'plat'); T.yeux_(1, (1.05, 1.1)); T.sourcils(1, .01, 0)
    T.bras_pose(1, (.35, .3, .6), (.35, .3, .7)); T.bras_pose(56, (.35, .3, .8), (.45, .9, 1.7)); T.bras_pose(70, (.35, .3, .8), (.5, .9, 1.7))
    T.pose_tete(1); T.pose_tete(30, -.42, 0, .35); T.pose_tete(72, -.44, 0, .3); T.pose_tete(fs[0], -.05, 0, .25); T.pose_tete(fs[0] + 10, -.42, 0, .4)
    T.bouche(fs[0], 'sourire'); T.clin(fs[0] + 4); T.pose_tete(fs[1], -.05, 0, .5); T.pose_tete(fs[1] + 10, -.4, 0, .5); T.pose_tete(fs[2], -.05, 0, .55); T.clin(fs[1] + 6)
    T.pose_tete(fs[2] + 14, -.05, .1, -.35); T.bras_pose(fs[2] - 4, (.35, .3, .8), (.5, .9, 1.7)); T.bras_pose(fs[2] + 12, (1.2, .3, 1.0), (1.2, .3, 1.0), 'BACK', 'EASE_OUT')
    c, v = camera('c1', 1, 29, 4.5)
    keys(c, 'location', [(1, (-1.4, -8.2, 2.2), 'SINE', 'EASE_IN_OUT'), (60, (-.5, -8.1, 1.9), 'SINE', 'EASE_IN_OUT'), (fin, (-.3, -7.7, 1.85))])
    keys(v, 'location', [(1, (-.7, Y, 2.2), 'SINE', 'EASE_IN_OUT'), (60, (-.56, Y, 2.0), 'SINE', 'EASE_IN_OUT'), (fin, (-.56, Y, 1.92))])
    return s


# ================================================================ 5. LE CODE DE REDÉMARRAGE
def code():
    fin = 204; s = monde(fin, 8, .9, 850, 620, 300)
    R = robot_eteint((3.4, 1.7, 0))
    CX, CY = .55, -2.3
    N = mat('noir', '#22272d'); K = empty('PUPITRE', (CX, CY, 0))
    box('socle', (2.5, .75, .9), (0, .1, .45), mat('armoire', '#5b6b73', rough=.4, coat=.3, tint=.1), K, r=.04, top=1.06)
    box('bande', (2.56, .82, .12), (0, .1, .08), stripes('danger', '#ffc400', '#15181b', freq=3.4), K, r=.02)
    E = empty('ecran_p', (0, -.02, 1.3), K, rot=(-.22, 0, 0))
    box('cadre', (2.6, .12, .98), (0, .03, 0), N, K and E, r=.05)
    box('dalle', (2.42, .03, .82), (0, -.045, 0), mat('ecran_v', '#04201c', rough=.18, emit='#0a4a40', power=.35), E, r=.02)
    text('tt', 'CODE DE REDÉMARRAGE', .115, glow('txt_m', '#8ff5d8', 1.6), (0, -.07, .3), E, depth=.002)
    cases = []
    for i in range(4):
        x = -.75 + i * .5
        g = glow('case%d' % i, '#4de8c2', 1.0)
        shape('case', [rrect(.4, .46, .07), rrect(.36, .42, .055)], .01, g, E, (x, -.066, -.1), b=.002)
        text('cq', '?', .3, g, (x, -.07, -.1), E, depth=.004)
        for f in range(1 + i * 7, fin, 28): key_glow(g, f, power=3.2); key_glow(g, f + 9, power=.8)
    bt = glow('bouton', '#35ff8a', .4); cyl('bt0', .17, .07, (.95, -.36, .9), N, K, b=.015); cyl('bt1', .125, .09, (.95, -.36, .94), bt, K, b=.02)
    for f in range(118, fin, 24): key_glow(bt, f, power=4); key_glow(bt, f + 12, power=.6)
    # les quatre lettres gagnées, dans le désordre
    J = mat('tuile', '#ffcf1a', rough=.3, coat=.9, emit='#ffb000', power=.25)
    for i, l in enumerate('IETR'):
        e = empty('lettre' + l, (0, 0, 0))
        shape('t0', rrect(.42, .5, .08), .1, J, e, b=.02); text('t1', l, .5, mat('encre', ENCRE, rough=.6), (0, -.068, 0), e, depth=.006)
        d = Vector((CX - .84 + i * .56, CY - .45, 2.22 + (.07 if i % 2 else -.03))); o = Vector(((-5.5, .5, 4.2), (-1.5, -1.5, 5.8), (2.6, -1.2, 5.8), (5.8, .3, 4))[i]); f0 = 34 + i * 10; f1 = f0 + 24
        key(e, 'location', 0, o, 'CONSTANT')
        for f in range(f0, f1 + 1):
            w = 1 - (1 - (f - f0) / (f1 - f0)) ** 2.6
            key(e, 'location', f, o.lerp(d, w), 'LINEAR'); key(e, 'rotation_euler', f, ((1 - w) * 3, (1 - w) * (6 if i % 2 else -6) + (.12, -.1, .08, -.13)[i] * w, 0), 'LINEAR')
        key(e, 'location', f1, d, 'SINE')
        for n, f in enumerate(range(f1 + 12, fin + 30, 22)): key(e, 'location', f, d + Vector((0, 0, .05 if (n + i) % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
    T = Tritou((-1.65, -2.9, 0), .8); T.root.scale = (1.4,) * 3; vie(T, fin)
    T.rouler(1, (-3.4, -2.9), 1.3); T.rouler(28, (-1.6, -2.95), .8, ease='EASE_OUT'); T.bouche(1, 'plat'); T.yeux_(1); T.sourcils(1); T.bras_pose(1, (.35, .3, .6), (.35, .3, .7))
    T.pose_tete(1); T.pose_tete(34, -.3, 0, .2); T.pose_tete(66, -.4, .05, .3); T.bouche(44, 'oh'); T.yeux_(44, (1.2, 1.25)); T.sourcils(44, .03, -.1)
    T.pose_tete(98, -.3, 0, .35); T.pose_tete(114, -.05, .1, -.5); T.bouche(106, 'sourire'); T.yeux_(106, (1.05, 1.05)); T.sourcils(106, .015, 0); T.clin(122); T.clin(170)
    T.bras_pose(100, (.35, .3, .8), (.4, .3, .8)); T.bras_pose(116, (.35, .3, .9), (1.45, .5, .7), 'BACK', 'EASE_OUT')
    c, v = camera('c1', 1, 34, 3.4)
    keys(c, 'location', [(1, (.9, -7.2, 1.9), 'SINE', 'EASE_IN_OUT'), (90, (.05, -7.0, 1.7), 'SINE', 'EASE_IN_OUT'), (fin, (-.05, -6.6, 1.65))])
    keys(v, 'location', [(1, (.3, CY, 1.7), 'SINE', 'EASE_IN_OUT'), (90, (-.05, CY, 1.6), 'SINE', 'EASE_IN_OUT'), (fin, (-.05, CY, 1.6))])
    return s


# ================================================================ 6. VICTOIRE
BACS_V = {}


def victoire():
    fin = 264; s = monde(fin, 24, 1.9, 1500, 640, 520)
    I.PAUSE = (0, 0); I.FIN = fin
    file = (('conserve', 'conserve', 84, .3), ('bocal', 'bocal', 126, 0), ('carton', 'carton', 168, .15), ('petC', 'pet', 262 + 24, 0), ('canC', 'canette', 262 + 62, .4), ('conC', 'conserve', 262 + 100, 0))
    ARRIVEE.clear(); GENRE.clear(); ARRIVEE.update({n: f for n, g, f, r in file}); GENRE.update({n: g for n, g, f, r in file})
    tapis(.3, 13.5, P.y, v=V)
    pos = {'ACIER': Vector((-.75, -1.35, 0)), 'VERRE': Vector((-1.85, -1.15, 0)), 'PAPIER-CARTON': Vector((-2.95, -.85, 0))}
    BACS_V.update(pos)
    for (lab, q), c, rz in zip(pos.items(), ('#7d8790', '#22a34a', '#1b6fd6'), (.02, .08, .16)):
        bac(lab, c, q, rz, nom='V' + lab)
    fab = {'conserve': conserve, 'bocal': bocal, 'carton': lambda n: carton(n, (.26, .24, .22)), 'pet': lambda n: pet(nom=n), 'canette': lambda n: canette(nom=n)}
    ob = {}
    for n, g, f, r in file:
        ob[n] = fab[g](n); sur_tapis(ob[n], g, f, r)
    R = RoboTri((0, .9, 0)); h2 = 2.55
    # il se rallume : écran noir, regard neutre, sourire
    R.pose(1, (.9, -.7, 1.55), look=0, pitch=.38, roll=.05); R.pince(1, .4); R.humeur(1, False); R.eteint(1.01); key_glow(R.oeil, 1, '#1fe8c4', 0)
    R.humeur(20, False, net=True)
    for f, p in ((20, 3.5), (22, .3), (25, 3), (27, .6), (30, 4), (34, 1.7)): key_glow(R.oeil, f, '#1fe8c4', p)
    R.pose(28, (.9, -.7, 1.6), look=0, pitch=.36, roll=.05); R.pose(42, (1.2, -.8, 2.5), look=-.05, pitch=-.12, roll=0, interp='BACK', ease='EASE_OUT'); R.clin(46); R.clin(54)
    R.pose(60, (1.2, -.8, 2.45), look=.1, pitch=-.04)
    def trie(n, lab, f1, f2, haut=.45):
        q = pos[lab]; prendre(R, n, .15, .18)
        R.pose(f1, (q.x + .12, q.y + .1, h2 - .15), look=-.25, pitch=.14, interp='SINE'); lacher(R, n, f1 + 1)
        porter(ob[n], R, ARRIVEE[n] + 2, f1 + 1, .06); lancer(ob[n], f1 + 1, f2, (q.x, q.y, haut), (0, 0, .15), 14)
        ok = empty('ok', (q.x, q.y - .52, 1.42)); cyl('okr', .18, .05, (0, 0, 0), mat('okv', '#14b866', rough=.3, coat=.8, emit='#14b866', power=.5), ok, 'Y', b=.012)
        tube('okc', [(-.08, -.04, 0), (-.02, -.04, -.06), (.09, -.04, .07)], .02, mat('blanc', '#f4fbf8', rough=.4), ok, smooth=False); pop(ok, f2)
    trie('conserve', 'ACIER', 102, 112); trie('bocal', 'VERRE', 145, 155); trie('carton', 'PAPIER-CARTON', 189, 199)
    R.pose(212, (1.0, -.7, 2.9), look=-.1, pitch=-.08, roll=.12, interp='BACK', ease='EASE_OUT'); R.pince(212, 1)
    for i, f in enumerate(range(224, fin + 12, 12)): R.pose(f, (1.0 + (.5 if i % 2 else -.1), -.7, 2.95), look=-.1 + (.1 if i % 2 else -.1), pitch=-.05, roll=(-.12 if i % 2 else .12)); R.pince(f, i % 2)
    # gyrophare vert, comme un phare de fête
    key_glow(R.gyro_m, 196, '#35ff8a', .1); key_glow(R.gyro_m, 200, '#35ff8a', 9)
    # confettis
    rd = random.Random(12); cols = ('#ffcf1a', '#14b88a', '#ff5fa2', '#4dabf7', '#ff8a2b')
    ms = [mat('conf%d' % i, c, rough=.4, coat=.4) for i, c in enumerate(cols)]
    for i in range(170):
        x, y, z0 = rd.uniform(-4.2, 3.4), rd.uniform(-4.6, .6), rd.uniform(4.6, 6.4); f0 = 198 + rd.randint(0, 34); v = rd.uniform(1.5, 2.3); T_ = 90
        o = box('conf', (.055, .004, .085), (x, y, z0), ms[i % 5], r=0); o.visible_shadow = False
        show(o, f0, None)
        key(o, 'location', f0, (x, y, z0), 'LINEAR'); key(o, 'location', f0 + T_, (x + rd.uniform(-.7, .7), y, z0 - v * T_ / FPS), 'LINEAR')
        a = [rd.uniform(0, 6) for _ in range(3)]; key(o, 'rotation_euler', f0, a, 'LINEAR'); key(o, 'rotation_euler', f0 + T_, [q + rd.uniform(-26, 26) for q in a], 'LINEAR')
    # Tritou saute de joie
    T = Tritou((-3.6, -3.2, 0), .5); T.root.scale = (1.35,) * 3; vie(T, fin); B = (-.2, -3.25)
    T.rouler(1, (2.5, -3.0), 1.9); T.pose_tete(1, -.35, 0, 0); T.bouche(1, 'plat'); T.yeux_(1); T.sourcils(1, .01, -.2); T.bras_pose(1, (.4, .4, 1.2), (.4, .4, 1.2))
    T.rouler(60, (2.5, -3.0), 1.9); T.rouler(82, (2.5, -3.0), -.75); T.bouche(44, 'oh'); T.bouche(82, 'sourire'); T.pose_tete(60, -.35, 0, 0); T.pose_tete(84, -.22, 0, -.35); T.pose_tete(190, -.2, 0, -.55)
    T.sourcils(84, .02, 0); T.clin(118); T.clin(160); T.bras_pose(84, (.4, .3, .9), (.4, .3, .9))
    T.rouler(192, (2.5, -3.0), -.75); T.rouler(206, (2.4, -3.1), -.1, interp='BACK', ease='EASE_OUT'); T.pose_tete(206, -.12, 0, -.05); T.yeux_(206, (1.1, 1.1)); T.bras_pose(194, (.4, .3, .9), (.4, .3, .9)); T.bras_pose(208, (2.5, .2, .3), (2.5, .2, .3), 'BACK', 'EASE_OUT')
    for i, f in enumerate(range(210, fin + 14, 14)):
        key(T.corps, 'location', f, (0, 0, .11), 'SINE', 'EASE_OUT'); key(T.corps, 'location', f + 7, (0, 0, .3), 'SINE', 'EASE_IN')
        for w in T.roues: key(w, 'location', f, (w.location.x, 0, .11), 'SINE', 'EASE_OUT'); key(w, 'location', f + 7, (w.location.x, 0, .28), 'SINE', 'EASE_IN')
        T.pose_tete(f, -.12, .1 if i % 2 else -.1, -.05)
    c, v = camera('c1', 1, 40, 3)
    s.frame_set(44); h = R.pench.matrix_world.translation
    keys(c, 'location', [(1, (h.x + 1.0, h.y - 4.2, h.z - 1.2), 'SINE', 'EASE_IN_OUT'), (64, (h.x + .5, h.y - 3.6, h.z - .5))]); keys(v, 'location', [(1, (h.x + .1, h.y - .2, h.z - .55), 'SINE', 'EASE_IN_OUT'), (64, (h.x, h.y - .2, h.z - .05))])
    c, v = camera('c2', 65, 28, 5)
    keys(c, 'location', [(65, (.9, -7.4, 2.0), 'SINE', 'EASE_IN_OUT'), (196, (.1, -7.7, 1.85), 'SINE', 'EASE_IN_OUT'), (fin, (.1, -7.9, 1.7))])
    keys(v, 'location', [(65, (.1, -.7, 1.8), 'SINE', 'EASE_IN_OUT'), (196, (-.1, -.8, 1.85), 'SINE', 'EASE_IN_OUT'), (fin, (0, -.9, 1.85))])
    return s


SCENES = {'aimant': aimant, 'biais': biais, 'fiches': fiches, 'arbre': arbre, 'code': code, 'victoire': victoire}

if __name__ == '__main__':
    import time
    a = sys.argv[sys.argv.index('--') + 1:]
    nom, out, quoi, larg, ech = a[0], a[1], a[2] if len(a) > 2 else '1', int(a[3]) if len(a) > 3 else 1280, int(a[4]) if len(a) > 4 else 40
    t0 = time.time(); s = SCENES[nom](); print('CONSTRUIT', nom, s.frame_end, 'images', round(time.time() - t0, 1), 's')
    setup(larg, round(larg * 9 / 16 / 2) * 2, 'CYCLES', ech, look='None', exposure=.1, view='Khronos PBR Neutral'); compo(.35, .3)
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
