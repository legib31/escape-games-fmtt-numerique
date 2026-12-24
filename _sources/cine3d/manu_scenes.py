"""La Manufacture des automates (15 min) : ses sept cinématiques en 3D. Même usage que atelier10_scenes.py.
Scènes : perceuse, metaux, outils, rouages, tableau, panne, vanne"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from persos_bielle import *
from decor_manufacture import *
import decor_atelier
from decor_foire import engrenage, arc_fleche
from decor_tri import poussiere
from tri10_suite import pop
from atelier10_scenes import rendre, etinc, vapeur, pastille
from plan_scenes import cam, vie
from plume_scenes import arc, flotte, tombe
from mentine_scenes import jeton


def monde(fin, cle=560, contre=520, amb=.5, **k):
    s = reset(); s.frame_start, s.frame_end = 1, fin; s.world = bpy.data.worlds.new('monde'); s.world.use_nodes = True
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (*lin('#8a6a48'), 1); b[1].default_value = amb
    manufacture(fin, **k); K = area('cle', (3.6, -6.4, 4.9), (0, -.6, 1), 2.4, cle, '#ffe0b0'); area('debouche', (-5.2, -6.4, 3.0), (0, -.6, 1), 5, cle * .3, '#9fe0d2'); area('contre', (-4.4, 3.2, 4.6), (0, -.8, 1), 2.6, contre, '#ff9d45'); area('contre2', (5.0, 3.0, 4.2), (0, -.8, 1), 2.4, contre * .6, '#6fe3cf'); area('mur_l', (0, .6, 6.5), (0, 4.2, 2.4), 6, 300, '#ffcf95')
    poussiere(60, ((-5, 5), (-4, 3), (.3, 4)), fin); return s, K


def bielle(loc, rz=0., hum='sourire', k=1.05, fin=None):
    fin = fin or bpy.context.scene.frame_end; B = Bielle(loc, rz, k); B.bouche(1, hum); B.yeux_(1); B.sourcils(1); B.regard(1); B.ailes(1, .12); B.pose_tete(1); vie(B, fin); B.remonte(fin); return B


def plaque(txt, w, h, loc, taille, f, enc='#ffcf7a', fond='#1b1510', fin=228): e = panneau_l(txt, w, h, loc, taille, f, enc, fond); flotte(e, f + 10, fin, .015, f); return e


# ================================================================ 1. LA PERCEUSE S'EMBALLE
def perceuse():
    fin = 228; s, K = monde(fin, hx=None, roues=False, fond_chaud=False); o, T, B, v = perceuse_colonne((-2.35, .1, 0), 1.12)
    keys(B, 'rotation_euler', [(1, (0, 0, 0), 'LINEAR'), (18, (0, 0, 0), 'QUAD', 'EASE_IN'), (34, (0, 0, 9), 'LINEAR'), (fin, (0, 0, 9 + (fin - 34) * 1.13))]); key_glow(v, 1, power=.3); key_glow(v, 14, power=3); wiggle(T, 'location', 0, .018, 1.6, 22, fin, 1); wiggle(T, 'location', 2, .012, 1.6, 22, fin, 5)
    R = point('rouge', (-1.7, -1.2, 2.9), 0, '#ff3b30', .3); key_light(R, [(1, 0), (13, 0)] + [(f, 90 if n % 2 == 0 else 8) for n, f in enumerate(range(18, fin, 10))]); X = (-2.35 + .28 * 1.12, -.05, 1.25 * 1.12); [etinc(X, f, 34, i, 2.0) for i, f in enumerate((36, 47, 58, 72, 88, 106, 126, 148, 172, 198))]
    e = panneau_l('MACHINE EN ROTATION', 3.75, .56, (1.75, .35, 3.02), .37, 60, '#1b1510', '#ffcf1a')
    L = laiton(); r = empty('RAIL', (0, 0, 0)); cyl('ra', .035, 4.6, (1.75, .3, 2.42), L, r, 'X'); [cyl('ra2', .02, .5, (x, .3, 2.65), L, r) for x in (-.3, 3.8)]
    for i, (F, l1, l2, z, ok) in enumerate(((lunettes_p, 'lunettes', '', 0, 1), (tete_cheveux, 'cheveux', 'attachés', .03, 1), (blouse, 'blouse', 'fermée', 0, 1), (gant, 'gants', '', 0, 0))):
        x = .2 + i * 1.03; f = 68 + i * 13; e = F(); e.location = (x, .1, 1.82 + z); h = tube('cro', [(0, .2, .6), (0, .12, .5), (0, .1, .36)], .012, L, e); pop(e, f, 1, 10); q = empty('lib', (x, .05, 1.12)); two = bool(l2); shape('l0', rrect(.96, .5 if two else .32, .06), .04, mat('pf#1b1510', '#1b1510', rough=.55), q, (0, 0, 0), b=.01); T_ = mat('pe#ffcf7a', '#ffcf7a', rough=.5, emit='#ffcf7a', power=.45, grain=0)
        [text('l1', t, .235, T_, (0, -.034, (.1 - .2 * j) if two else 0), q, depth=.003) for j, t in enumerate([t for t in (l1, l2) if t])]; pop(q, f + 3, 1, 9); pastille('ok' if ok else 'non', (x + .34, -.12, 2.18), f + 14 + (0 if ok else 8), 1.05)
        if not ok: [(lambda b: (pop(b, f + 22 + n * 4, 1, 6)))(box('barre', (1.0, .04, .075), (x, -.14, 1.82), mat('croix', '#ff3b30', rough=.4, emit='#ff3b30', power=.6), None, r=.02, rot=(0, a, 0))) for n, a in enumerate((.85, -.85))]
    P = bielle((-.72, -1.75, 0), -.25); P.regard(1, -1, .2); P.pose_tete(1, 0, 0, -.35); P.saute(20, 31, (-.62, -1.75, 0), -.2, 1, .3, 0); P.bouche(20, 'oh'); P.sourcils(20, .025, 0); P.yeux_(20, (1.12, 1.12)); P.ailes(16, .12); P.ailes(24, 1.6); P.ailes(32, .5); P.ailes(56, .5); P.ailes(66, .12); P.yeux_(60, (1, 1)); P.regard(64, 1, .6); P.pose_tete(66, -.08, 0, .4)
    P.bouche(84, 'sourire'); P.sourcils(84, 0, 0); [P.pose_tete(f, -.08 + (.14 if n % 2 else 0), 0, .4) for n, f in enumerate(range(80, 122, 7))]; P.bouche(130, 'oh'); P.sourcils(130, 0, .3); [P.pose_tete(f, -.02, 0, .4 + (.22 if n % 2 else -.22)) for n, f in enumerate(range(132, 168, 6))]; P.pose_tete(176, 0, .06, 0); P.regard(176, 0, 0); P.bouche(178, 'sourire'); P.sourcils(178, 0, 0); P.ailes(178, .12); P.ailes(188, 1.3); P.ailes(210, 1.2); P.ailes(222, .3)
    cam(1, 34, [(1, (-1.9, -5.6, 1.7)), (54, (-1.75, -4.9, 1.65))], [(1, (-1.75, 0, 1.45)), (54, (-1.7, 0, 1.4))]); cam(55, 30, [(55, (.35, -7.7, 1.75)), (fin, (.4, -7.2, 1.7))], [(55, (.4, 0, 1.72)), (fin, (.42, 0, 1.62))]); return s


# ================================================================ 2. LA RÉSERVE DES MÉTAUX
def metaux():
    fin = 228; s, K = monde(fin, hx=None, fond_chaud=False); W = bois_m(); Y = .55
    for z in (.72, 1.78): box('pl', (4.3, .62, .09), (-1.45, Y, z), W, r=.015)
    [box('mo', (.12, .5, 2.75), (x, Y + .06, 1.37), W, r=.015) for x in (-3.55, .65)]; panneau_l('RÉSERVE DES MÉTAUX', 3.3, .46, (-1.45, .45, 2.86), .33)
    M = (('#d9653b', 0, 0, 0), ('#dfe5ea', 1, 0, 0), ('#6d747c', 2, 0, 1), ('#dd9a34', 0, 1, 0), ('#a9bcc6', 1, 1, 0), ('#99a1a9', 2, 1, 1)); A = empty('GRUE', (2.35, -.35, 1.72)); U = aimant_fer((0, 0, 0), .95); U.parent = A
    keys(A, 'location', [(1, (2.35, -.35, 5.0), 'SINE'), (20, (2.35, -.35, 5.0), 'SINE', 'EASE_IN_OUT'), (48, (2.35, -.35, 1.72))]); keys(A, 'rotation_euler', [(48, (0, .05, 0), 'SINE'), (56, (0, -.04, 0), 'SINE'), (64, (0, 0, 0), 'SINE'), (76, (0, 0, 0), 'SINE'), (81, (0, .1, 0), 'SINE'), (89, (0, -.09, 0), 'SINE'), (98, (0, .05, 0), 'SINE'), (108, (0, 0, 0))])
    ch = glow('champ', '#5ff0d0', 0); [tube('cp', [((.45 + .05 * j) * math.cos(t), 0, -.02 - (.16 + .2 * j) * math.sin(t)) for t in [PI * i / 16 for i in range(17)]], .013, ch, U, smooth=False).__setattr__('visible_shadow', False) for j in range(3)]; key_glow(ch, 1, power=0, interp='LINEAR'); [key_glow(ch, f, power=p, interp='LINEAR') for f, p in [(52, 0)] + [(56 + 7 * i, 4 if i % 2 == 0 else 1.2) for i in range(24)]]
    for c, i, j, mg in M:
        x, z = -2.85 + i * 1.4, 1.83 - j * 1.06; e = lingot(c, .9, None, (x, Y - .08, z), 1.5)
        if mg:
            n = 1 - j; f0 = 66 + n * 13; wiggle(e, 'rotation_euler', 1, .16, 2.2, 54, f0, i); sg = -1 if j else 1; d = Vector((2.35 + sg * .43, -.35, 1.72 - .3)); arc(e, f0, f0 + 13, (x, Y - .08, z), d, .35, (0, 0, 0), (0, 2 * PI, 0)); etinc((d.x, -.5, 1.7), f0 + 13, 16, n, 1.5)
            g = empty('col_l', (0, 0, 0), A); h = lingot(c, .9, g, (sg * .43, 0, -.31), 1.5); show(e, 0, f0 + 13); show(h, f0 + 14, None)
        else: keys(e, 'rotation_euler', [(54, (0, 0, 0), 'SINE'), (59, (0, .07, 0), 'SINE'), (64, (0, -.05, 0), 'SINE'), (70, (0, 0, 0))]); jeton('?', (x, Y - .35, z + .56), 112 + (i + 2 * j) * 9, '#ffb347', SOMBRE, .15)
    P = bielle((1.3, -1.9, 0), .1); P.regard(8, 1, 1); P.pose_tete(22, -.2, 0, .3); P.bouche(26, 'oh'); P.sourcils(26, .02, 0); P.ailes(48, .12); P.saute(54, 64, (1.22, -1.9, 0), 0, 1, .24, 0); P.ailes(56, 1.5); P.ailes(68, .3); P.pose_tete(66, -.12, 0, -.35); P.regard(66, -1, .5); P.pose_tete(88, -.18, 0, .3); P.regard(82, 1, 1); P.yeux_(82, (1.12, 1.12)); P.yeux_(104, (1, 1)); P.pose_tete(114, -.08, 0, -.4); P.regard(112, -1, .3); P.bouche(114, 'plat'); P.sourcils(114, 0, .2)
    P.ailes(140, .12); P.bras_pose(150, (1.6, .5, .2), (.12, 0, 0)); P.pose_tete(160, -.06, .14, -.4); P.pose_tete(182, 0, .06, 0); P.regard(180, 0, 0); P.bouche(182, 'oh'); P.sourcils(182, .02, 0); P.ailes(186, 1.1); P.ailes(214, 1.0); P.ailes(224, .3)
    cam(1, 30, [(1, (-.2, -7.8, 1.8)), (fin, (-.2, -7.2, 1.72))], [(1, (-.25, 0, 1.75)), (fin, (-.25, 0, 1.62))]); return s


# ================================================================ 3. LE PANNEAU À OUTILS
def ombre_de(e):
    """Transforme un outil en silhouette peinte."""
    m = mat('silh', '#2a170b', rough=.8)
    for c in e.children_recursive:
        if c.type in ('MESH', 'CURVE', 'FONT'): c.data = c.data.copy(); c.data.materials.clear(); c.data.materials.append(m); c.visible_shadow = False
    e.scale = (e.scale[0], .04, e.scale[2]); return e


def outils():
    fin = 228; s, K = monde(fin, hx=None, roues=False, fond_chaud=False); G = empty('PANO', (0, .6, 0)); box('pn', (6.3, .1, 2.6), (0, 0, 2.02), bois_m(), G, r=.02); shape('pn2', [rrect(6.42, 2.72, .08), rrect(6.16, 2.46, .05)], .09, laiton(), G, (0, -.02, 2.02), b=.015); n = mat('trou', '#1c0f07', rough=.9); [cyl('tr', .02, .01, (-2.9 + i * .29, -.05, .98 + j * .29), n, G, 'Y', b=0, seg=10) for i in range(21) for j in range(8)]
    from decor_atelier import scie, tournevis, cle_plate
    def visse(): e = empty('TV'); tournevis(e, (.05, 0, .04), (0, 1.57, 0), '#c92a2a', 2.7); return e
    def cle_(): e = empty('CL'); cle_plate(e, (.02, 0, 0), (0, 1.57, 0), 2.05); return e
    def scie_(): e = empty('SC'); scie(e, (-.62, 0, .05), (0, 0, 0), 1.95); return e
    O = ((lambda: reglet(k=1.35), -2.02, 2.3, -2.3, -1.15, .3), (lambda: equerre_m(k=1.25), -2.02, 1.42, -1.25, -.55, -.5), (visse, 0, 2.3, -.35, -1.5, .5), (cle_, 0, 1.42, .55, -.75, -.3), (scie_, 2.02, 2.3, 1.55, -1.35, .25), (lambda: lime(k=1.35), 1.98, 1.42, 2.55, -.7, -.6)); wiggle(G, 'rotation_euler', 1, .035, 1.8, 26, 60, 2, 5)
    for i, (F, x, z, xf, yf, a) in enumerate(O):
        q = ombre_de(F()); q.parent = G; q.location = (x, -.056, z); e = F(); f0 = 42 + i * 6; f1 = f0 + 17; wiggle(e, 'rotation_euler', 1, .1, 1.7, 26, f0, i * 3); key(e, 'location', 1, (x, .5, z)); d = Vector((xf, yf, .07)); key(e, 'location', f0, (x, .5, z)); key(e, 'rotation_euler', f0, (0, 0, 0))
        for f in range(f0, f1 + 1): u = (f - f0) / (f1 - f0); p = Vector((x, .5, z)).lerp(d, u); p.z = z + (d.z - z) * u * u + .25 * math.sin(PI * u) * (1 - u); key(e, 'location', f, p, 'LINEAR'); key(e, 'rotation_euler', f, (-PI / 2 * u - (2 * PI * u if i % 2 else 0), 0, a * u), 'LINEAR')
        keys(e, 'location', [(f1, d, 'SINE', 'EASE_OUT'), (f1 + 4, d + Vector((.03, 0, .16)), 'SINE', 'EASE_IN'), (f1 + 8, d)]); vapeur((xf, yf - .15, .05), f1, 3, .1, i, .09)
    for i, (t, c) in enumerate((('MESURER', '#4fd0b4'), ('ASSEMBLER', '#ffb347'), ('TRANSFORMER', '#ff7b45'))):
        x = -2.02 + i * 2.02; f = 112 + i * 14; g = glow('zone' + c, c, 2.6); g.cycles.emission_sampling = 'NONE'; r = shape('zo', [rrect(1.94, 2.36, .12), rrect(1.87, 2.29, .1)], .02, g, None, (x, .5, 2.02), b=.002); r.visible_shadow = False; pop(r, f, 1, 8); plaque(t, 1.8, .4, (x, .38, 3.0), .3, f + 3, c)
    P = bielle((-2.95, -2.0, 0), .35); P.regard(10, .6, 1); P.pose_tete(10, -.1, 0, .2); P.bouche(28, 'oh'); P.sourcils(28, .02, 0); P.ailes(36, .12); P.saute(42, 60, (-2.85, -1.95, 0), .3, 2, .3, .2); [P.ailes(f, 1.9 if i % 2 == 0 else 1.0) for i, f in enumerate(range(44, 82, 6))]; P.yeux_(44, (1.14, 1.14)); P.yeux_(92, (1, 1)); P.ailes(90, .12); P.pose_tete(88, .1, 0, .35); P.regard(88, .8, -.8); P.pose_tete(110, -.12, 0, .3); P.regard(112, 1, .9); P.pose_tete(142, -.12, 0, .55); P.bouche(126, 'sourire'); P.sourcils(126, 0, 0); P.pose_tete(172, 0, .08, .1); P.regard(172, 0, 0); P.ailes(172, .12); P.ailes(182, 1.4); P.ailes(206, 1.3); P.ailes(218, .3)
    cam(1, 30, [(1, (-.1, -7.9, 1.9)), (fin, (-.1, -7.4, 1.85))], [(1, (-.1, 0, 1.75)), (fin, (-.1, 0, 1.66))]); return s


# ================================================================ 4. LA SALLE DES ROUAGES
def rouages():
    fin = 228; s, K = monde(fin, hx=None, roues=False, fond_chaud=False); zc = 1.85; xa, xb = -2.05, -.07; m = .11; A = engrenage(24, m, '#e0a030', None, (xa, .2, zc), .2); B = engrenage(12, m, '#c4572c', None, (xb, .2, zc), .2); N = noir(); [box('sup', (.2, .16, zc), (x, .5, zc / 2), N, r=.02) for x in (xa, xb)]; box('soc', (3.4, .6, .12), (-1.4, .5, .06), N, r=.02); [cyl('axe', .09, .5, (x, .4, zc), laiton(), None, 'Y', b=.01) for x in (xa, xb)]
    v = 2 * PI / 96; f0 = 26; seq = [(1, 0), (f0, 0)]
    for G, sg, q, a0 in ((A, 1, 1, 0), (B, -1, 2, PI / 12)): keys(G, 'rotation_euler', [(1, (0, a0, 0), 'LINEAR'), (f0, (0, a0, 0), 'QUAD', 'EASE_IN'), (f0 + 24, (0, a0 + sg * q * v * 12, 0), 'LINEAR'), (fin + 2, (0, a0 + sg * q * v * (12 + fin + 2 - f0 - 24), 0))])
    MK = mat('marq', '#fff8e6', rough=.4, emit='#fff3cf', power=.5); [ball('mq', r, (0, -.13, h), MK, G, (1, .4, 1), seg=20) for G, r, h in ((A, .085, 1.03), (B, .065, .42))]
    a = arc_fleche(None, 1.62, 142, 60, '#57d38c', None, .042); a.location = (xa, -.05, zc); pop(a, 62); b = arc_fleche(None, .95, 42, 128, '#ff9f5a', None, .036); b.location = (xb, -.05, zc); pop(b, 74); plaque('24 dents', 1.12, .38, (xa, -.12, zc), .3, 86); plaque('12 dents', .98, .34, (xb, -.12, zc), .26, 96, '#ff9f5a')
    plaque('grande : 1 tour', 2.45, .5, (2.5, .2, 2.95), .37, 112); plaque('petite : 2 tours', 2.45, .5, (2.5, .2, 2.32), .37, 128, '#ff9f5a'); plaque('sens contraire !', 2.45, .5, (2.5, .2, 1.69), .37, 146, '#6ff0a0'); [bouffee((x, .3, .2), 34 + 9 * i, fin, 44, .3 * (-1) ** i, .9) for i, x in enumerate((-3.2, .55))]
    P = bielle((1.75, -1.95, 0), -.3); P.regard(6, -1, .6); P.pose_tete(8, -.1, 0, -.35); P.ailes(20, .12); P.saute(26, 36, (1.75, -1.95, 0), -.25, 1, .22, -.2); P.bouche(30, 'oh'); P.sourcils(30, .02, 0); P.ailes(28, 1.4); P.ailes(42, .2); P.bouche(60, 'sourire'); P.sourcils(60)
    for n, f in enumerate(range(50, 112, 12)): P.pose_tete(f, -.1, .16 if n % 2 else -.16, -.3)
    P.pose_tete(122, -.14, 0, .25); P.regard(120, .8, 1); P.ailes(146, .2); P.ailes(152, 1.55); P.ailes(178, 1.55); P.ailes(188, .2); r = P.root.rotation_euler[2]; keys(P.root, 'rotation_euler', [(148, (0, 0, -.25), 'SINE'), (152, (0, 0, -.25), 'SINE', 'EASE_IN_OUT'), (180, (0, 0, 2 * PI + .0), 'SINE')]); P.pose_tete(150, 0, 0, 0); P.pose_tete(186, 0, .1, 0); P.regard(176, 0, 0); P.yeux_(188, (1.1, .5)); P.yeux_(214, (1, 1))
    cam(1, 30, [(1, (.25, -7.8, 1.85)), (fin, (.3, -7.2, 1.8))], [(1, (.25, 0, 1.75)), (fin, (.3, 0, 1.68))]); return s


# ================================================================ 5. LE TABLEAU ÉLECTRIQUE
def ligne(P, pts, m, f=None, d=8, r=.024):
    o = tube('fil', [(x, 0, z) for x, z in pts], r, m, P, smooth=False)
    if f:
        for q, v in ((0, 0), (f, 0), (f + d, 1)): o.data.bevel_factor_end = v; o.data.keyframe_insert('bevel_factor_end', frame=q)
        show(o, f, None)
    return o


def court(P, pts, f0, fin, n=9, T=52, m=None, y=-.03):
    """Grains de courant qui défilent sur un circuit fermé."""
    m = m or glow('grain_c', '#ffd43b', 7); m.cycles.emission_sampling = 'NONE'; L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    def pos(u):
        u = (u % 1) * L[-1]; k = max(i for i in range(len(L) - 1) if L[i] <= u + 1e-6); w = (u - L[k]) / (L[k + 1] - L[k]); return (pts[k][0] + (pts[k + 1][0] - pts[k][0]) * w, y, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * w)
    for i in range(n):
        o = ball('gc', .042, pos(i / n), m, P, seg=12); o.visible_shadow = False; show(o, f0, fin)
        for f in range(f0, fin + 2): key(o, 'location', f, pos(i / n + (f - f0) / T), 'LINEAR')


def tableau():
    fin = 228; s, K = monde(fin, cle=440, hx=None, roues=False, fond_chaud=False); G = empty('TAB', (-.35, .45, 1.95)); shape('t0', rrect(4.7, 2.95, .14), .12, laiton(), G, (0, .06, 0), b=.03); shape('t1', rrect(4.45, 2.7, .1), .04, mat('ardoise', '#0f1c19', rough=.6, tint=.05), G, (0, -.05, 0), b=.004); [box('tp', (.14, .12, .7), (x, .1, -1.75), noir(), G, r=.015) for x in (-1.7, 1.7)]
    D = empty('des', (0, -.1, 0), G); H, V = 1.42, .82; LI = glow('ligne_c', '#ffeec9', 1.5); NO = 142; [key_glow(LI, f, power=p, interp='LINEAR') for f, p in ((1, 1.5), (NO, 1.5), (NO + 3, .35), (NO + 7, 1.0), (NO + 11, .5), (NO + 20, .85))]
    for i, p in enumerate((((-H, .1), (-H, V), (-.26, V)), ((.26, V), (H, V), (H, .3)), ((H, -.3), (H, -V), (.26, -V)), ((-.26, -V), (-H, -V), (-H, -.1)))): ligne(D, p, LI, 12 + i * 8, 9)
    a = empty('pile', (-H, 0, 0), D); box('p0', (.62, .03, .04), (0, 0, .09), LI, a, r=.004); box('p1', (.32, .03, .1), (0, 0, -.08), LI, a, r=.004); pop(a, 44); anneau = lambda e, r: tube('an', [(r * math.cos(2 * PI * i / 40), 0, r * math.sin(2 * PI * i / 40)) for i in range(40)], .024, LI, e, closed=True)
    b = empty('lampe', (0, 0, V), D); anneau(b, .26); [box('l0', (.5, .02, .034), (0, 0, 0), LI, b, r=.003, rot=(0, t, 0)) for t in (PI / 4, -PI / 4)]; pop(b, 50); GL = mat('lueur', '#3a2f12', rough=.6, emit='#ffce3a', power=0); cyl('lu', .245, .012, (0, .02, 0), GL, b, 'Y', b=0); em = GL.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for f, q in ((1, 0), (88, 0), (93, 5), (NO - 2, 5), (NO + 1, 14), (NO + 4, 0)): em.default_value = q; em.keyframe_insert('default_value', frame=f)
    pl = point('lamp_l', (-.35, -.4, 2.8), 0, '#ffd257', .2); key_light(pl, [(88, 0), (93, 90), (NO - 2, 90), (NO + 1, 1400), (NO + 5, 0)], 'LINEAR')
    c = empty('inter', (H, 0, 0), D); [ball('i0', .05, (0, 0, z), LI, c, seg=18) for z in (-.3, .3)]; lv = empty('levier', (0, 0, -.3), c); box('i1', (.04, .03, .6), (0, 0, .3), LI, lv, r=.004); keys(lv, 'rotation_euler', [(1, (0, .62, 0), 'SINE'), (78, (0, .62, 0), 'QUAD', 'EASE_IN'), (85, (0, 0, 0))]); pop(c, 56)
    d = empty('mot', (0, 0, -V), D); anneau(d, .26); g = text('mM', 'M', .42, LI, (0, 0, -.0), d, depth=.006); pop(d, 62); wiggle(d, 'rotation_euler', 1, .12, 1.4, 88, NO, 2, 2)
    court(D, [(-H, .1), (-H, V), (H, V), (H, -V), (-H, -V), (-H, .1)], 86, NO, 11, 56)
    # les étiquettes se décrochent au court-circuit
    for i, (x, z) in enumerate(((-H - .52, 0), (.72, V + .29 - .0), (H + .5, 0), (.75, -V - .28))):
        e = empty('ETI', (-.35 + x, .28, 1.95 + z)); shape('e0', rrect(.62, .24, .04), .03, mat('b_laiton', '#e3a13a'), e, b=.01); [box('e1', (w, .01, .022), (0, -.03, q), noir(), e, r=0) for w, q in ((.4, .035), (.3, -.035))]; pop(e, 64 + i * 4); f0 = NO + 2 + i * 3; p = Vector(e.location); q = Vector((p.x * 1.04, -.5 - .25 * (i % 2), .05)); T = 17
        key(e, 'location', f0, p)
        for f in range(f0, f0 + T + 1): u = (f - f0) / T; w = p.lerp(q, u); w.z = p.z + (q.z - p.z) * u * u; key(e, 'location', f, w, 'LINEAR'); key(e, 'rotation_euler', f, (-PI / 2 * u - 2 * PI * u, 0, .5 * u * (-1) ** i), 'LINEAR')
        jeton('?', tuple(p + Vector((0, -.12, 0))), 176 + i * 6, '#ffb347', SOMBRE, .16)
    [etinc((-.35 + x, 0, 1.95 + z), NO, 22, i, 2.2) for i, (x, z) in enumerate(((H, 0), (0, V), (-H, 0)))]; e = panneau_l('ÉTIQUETTES ?', 1.85, .46, (-.35, .22, 1.95), .34, 158, '#ff8a80', '#2a0a0c'); [key_light(K, [(1, 440), (NO + 1, 440), (NO + 4, 240), (NO + 30, 340)], 'LINEAR')]
    P = bielle((2.85, -1.7, 0), -.35); P.regard(8, -1, .6); P.pose_tete(10, -.08, 0, -.3); P.pose_tete(60, -.08, 0, -.35); P.bouche(88, 'oh'); P.sourcils(88, .02, 0); P.bouche(98, 'sourire'); P.ailes(88, .12); P.saute(98, 108, (2.85, -1.7, 0), -.3, 1, .22, -.3); P.ailes(100, 1.6); P.ailes(114, .3); P.bouche(NO, 'oh'); P.sourcils(NO, .03, -.1); P.yeux_(NO, (1.18, 1.18)); P.saute(NO, NO + 14, (2.8, -1.5, 0), -.2, 1, .36, -.2); P.ailes(NO - 2, .2); P.ailes(NO + 6, 1.9); P.ailes(NO + 22, .8); P.bouche(178, 'triste'); P.sourcils(178, .01, -.35); P.yeux_(172, (1, 1)); P.pose_tete(172, .1, 0, -.35); P.regard(172, -1, -.8); P.pose_tete(200, 0, .08, 0); P.regard(200, 0, 0); P.ailes(196, .3); P.ailes(206, 1.1); P.ailes(222, .9)
    cam(1, 30, [(1, (.15, -7.6, 1.8)), (fin, (.15, -7.1, 1.72))], [(1, (.15, 0, 1.75)), (fin, (.15, 0, 1.66))]); return s


# ================================================================ 6. LE CIRCUIT EN PANNE
def panne():
    from mentine_scenes import perche
    fin = 228; s, K = monde(fin, cle=520, hx=None, roues=False, fond_chaud=False); G = empty('BANC', (-.35, .5, 0)); Z = 1.9; box('b0', (5.0, .1, 2.75), (0, 0, Z), bois_m(), G, r=.03); shape('b1', [rrect(5.1, 2.85, .08), rrect(4.86, 2.61, .05)], .1, laiton(), G, (0, -.02, Z), b=.015); [box('b2', (.14, .12, .6), (x, .02, .3), noir(), G, r=.015) for x in (-1.8, 1.8)]
    C = mat('fil_c', '#e07a3f', rough=.3, metal=.85, coat=.4); D = empty('f', (0, -.12, 0), G); X, T, B_ = 1.75, 2.72, 1.02
    for i, p in enumerate((((-X, 2.25), (-X, T - .12), (-.34, T - .12)), ((.34, T - .12), (X, T - .12), (X, 2.22)), ((X, 1.55), (X, B_), (-X, B_), (-X, 1.45)))): ligne(D, p, C, 14 + i * 10, 11, .036)
    # la pile
    q = empty('pi', (-X, -.2, 1.85), G); box('p0', (.86, .3, .62), (0, 0, -.02), mat('pile_n', '#26333a', rough=.4, coat=.4), q, r=.03); box('p1', (.865, .305, .17), (0, 0, .22), mat('pile_v', '#3fb27f', rough=.4, coat=.4), q, r=.03); text('p2', '4,5 V', .3, creme(), (0, -.158, -.1), q, depth=.004); [box('p3', (.12, .02, .1), (0, .02, z), laiton(), q, r=.004) for z in (.36, -.36)]; pop(q, 4)
    # l'ampoule
    a = empty('amp', (0, -.2, T - .12), G); cyl('a0', .3, .1, (0, 0, -.17), noir(), a, b=.02); cyl('a1', .13, .2, (0, 0, -.03), laiton(), a, b=.01); [lathe('a2', [(.13, z), (.145, z + .015), (.13, z + .03)], laiton(), (0, 0, 0), a) for z in (-.08, -.03, .02)]; ve = ball('a3', .27, (0, 0, .32), mat('verre_a', '#dfeef2', rough=.06, coat=1, alpha=.22, grain=0), a, (1, 1, 1.08)); ve.visible_shadow = False; FI = mat('filam', '#54402c', rough=.5, metal=.5); tube('a4', [(-.07, 0, .08), (-.09, 0, .3), (-.045, 0, .38), (0, 0, .28), (.045, 0, .38), (.09, 0, .3), (.07, 0, .08)], .011, FI, a); [box('a5', (.16, .08, .05), (s_ * .3, .02, 0), laiton(), a, r=.01) for s_ in (-1, 1)]; pop(a, 20)
    # l'interrupteur à couteau, ouvert
    i_ = empty('int', (X, -.18, 1.88), G); box('i0', (.42, .1, .95), (0, .06, 0), mat('porcel', '#f3eee2', rough=.25, coat=.8), i_, r=.03); [box('i1', (.12, .14, .1), (0, -.03, z), laiton(), i_, r=.01) for z in (-.3, .3)]; lv = empty('lv', (0, -.08, -.3), i_, (0, .75, 0)); box('i2', (.05, .035, .66), (0, 0, .33), mat('b_cuivre', '#cd6c3e'), lv, r=.006); lathe('i3', [(0, .6), (.045, .61), (.055, .7), (.045, .8), (0, .82)], noir(), (0, 0, 0), lv); pop(i_, 30)
    jeton('?', (.35, .1, 3.32), 84, '#ffb347', SOMBRE, .17)
    P = bielle((2.95, -1.7, 0), -.3); P.regard(6, -1, .8); P.pose_tete(8, -.1, 0, -.3); P.ailes(40, .12); P.saute(46, 68, (2.95, -1.7, 0), -.3, 2, .24, -.3); P.ailes(48, 1.6); P.ailes(56, 1.0); P.ailes(62, 1.6); P.ailes(74, .15); P.pose_tete(76, -.14, 0, -.35); P.bouche(82, 'plat'); P.pose_tete(90, -.14, .14, -.35); P.bouche(98, 'oh'); P.sourcils(98, .02, 0); plaque('La lampe reste éteinte…', 2.6, .44, (-.25, .12, 1.97), .3, 94, '#ff9a8a', '#1b1510')
    perche(-1.75, [(120, (1.4, 1.15)), (132, (1.2, 1.5)), (150, (-.3, 2.25)), (166, (-1.6, 1.85)), (184, (-.4, 1.25)), (204, (1.15, 1.75)), (fin, (1.05, 1.55))], 112, fin, 2.5, .62); P.bras_pose(108, (.12, 0, 0), (.12, 0, 0)); P.bras_pose(116, (.7, .9, .3), (.12, 0, 0)); P.bras_pose(fin, (.7, .9, .3), (.12, 0, 0)); P.bouche(122, 'plat'); P.sourcils(122, 0, .2); P.pose_tete(124, -.05, 0, -.35); P.regard(124, -1, .4); P.pose_tete(166, -.08, 0, -.4); P.pose_tete(196, -.03, 0, -.3); P.pose_tete(210, 0, .07, 0); P.regard(210, 0, 0); P.bouche(208, 'sourire'); P.sourcils(208)
    plaque('2 pannes à trouver', 2.45, .48, (-.25, .12, 1.42), .35, 172, '#1b1510', '#ffb347')
    cam(1, 30, [(1, (.15, -7.6, 1.85)), (fin, (.15, -7.1, 1.75))], [(1, (.15, 0, 1.8)), (fin, (.15, 0, 1.72))]); return s


# ================================================================ 7. LA VANNE MAÎTRESSE
def vanne():
    fin = 228; s, K = monde(fin, cle=430, hx=3.6, roues=False, fond_chaud=False); X = -2.05; o, q, g = chaudiere((X, .35, 0), 1.12); tuyau([(X + .9, .35, 2.0), (1.45, .35, 2.0), (1.45, .35, 0)], .15); tuyau([(X, .45, 3.5), (X, .45, 6)], .2)
    keys(q, 'rotation_euler', [(1, (0, -1.5, 0), 'SINE', 'EASE_IN_OUT'), (70, (0, 1.35, 0), 'SINE')] + [(f, (0, 1.35 + .008 * (f - 70) * .35 + (.16 if n % 2 else -.02), 0), 'SINE') for n, f in enumerate(range(76, fin + 6, 5))]); [key_glow(g, f, power=p, interp='LINEAR') for f, p in [(1, .8), (60, 1.2)] + [(66 + 9 * i, 2.1 if i % 2 == 0 else 1.3) for i in range(19)]]
    wiggle(o, 'location', 0, .035, 1.5, 58, fin, 1); wiggle(o, 'location', 2, .02, 1.5, 58, fin, 4); wiggle(o, 'rotation_euler', 1, .012, 1.7, 58, fin, 7); W = volant((1.45, -.02, 2.0), .62, None, '#c92a2a', .055); cyl('axe_v', .1, .4, (1.45, .2, 2.0), laiton(), None, 'Y', b=.01); wiggle(W, 'rotation_euler', 1, .05, 2, 60, fin, 3)
    for i, (x, y, z, dx) in enumerate(((X - .95, .2, 2.1, -.7), (X + .95, .1, 1.3, .7), (X + .5, -.2, 2.75, .6), (X - .6, -.3, .6, -.6), (.35, .2, 2.1, .3))): bouffee((x, y, z), 62 + i * 7, fin, 30, dx, 1.5)
    R = point('rouge', (.2, -1.5, 3.1), 0, '#ff2a1a', .4); al = glow('alarme', '#ff3b30', .3); cyl('al0', .13, .2, (-.1, 1.2, 3.35), al, None, b=.05); cyl('al1', .17, .06, (-.1, 1.2, 3.22), laiton(), None, b=.01); cyl('al2', .04, 1.4, (-.1, 1.2, 4.0), noir()); key_glow(al, 1, power=.3); key_light(R, [(1, 0), (70, 0)] + [(76 + 10 * i, 330 if i % 2 == 0 else 20) for i in range(16)]); [key_glow(al, 76 + 10 * i, power=4 if i % 2 == 0 else .4) for i in range(16)]
    C = empty('CODE', (2.05, -.55, .92)); shape('c0', rrect(3.0, 1.12, .1), .1, laiton(), C, (0, .03, 0), b=.025); shape('c1', rrect(2.86, .98, .07), .04, mat('pf#1b1510', '#1b1510', rough=.55), C, (0, -.045, 0), b=.004); text('c2', 'CODE DE LA VANNE', .27, mat('pe#ffcf7a', '#ffcf7a', rough=.5, emit='#ffcf7a', power=.45, grain=0), (0, -.075, .3), C, depth=.003); [box('c3', (.1, .1, .5), (x, .06, -.72), noir(), C, r=.01) for x in (-1.1, 1.1)]; pop(C, 112, 1, 11)
    for i in range(6): e = empty('t%d' % i, (-1.12 + i * .448, -.08, -.17), C); shape('t0', rrect(.37, .46, .05), .05, creme(), e, b=.012); text('t1', '?', .4, mat('c_enc', '#7a2e12', rough=.6), (0, -.04, 0), e, depth=.003); pop(e, 126 + i * 7, 1, 8)
    P = bielle((-.25, -1.9, 0), -.2, 'oh'); P.regard(84, -1, .7); P.pose_tete(84, -.12, 0, -.35); P.sourcils(84, .02, -.25); P.yeux_(84, (1.12, 1.12)); [P.ailes(f, 1.8 if n % 2 == 0 else 1.0) for n, f in enumerate(range(85, 116, 5))]; P.saute(86, 108, (-.25, -1.9, 0), -.2, 2, .26, -.2); P.ailes(122, .3); P.pose_tete(120, 0, 0, .35); P.regard(120, 1, -.1); P.pose_tete(166, 0, 0, .4); P.bras_pose(134, (.12, 0, 0), (.3, 0, 0)); P.bras_pose(144, (.12, 0, 0), (1.55, .4, 0)); P.bras_pose(178, (.12, 0, 0), (1.55, .4, 0)); P.pose_tete(184, 0, .05, 0); P.regard(184, 0, 0); P.ailes(190, .2); P.ailes(198, 1.6); P.ailes(206, 1.0); P.ailes(214, 1.6); P.ailes(224, 1.0)
    c, v_ = cam(1, 42, [(1, (X + .35, -5.4, 1.75)), (83, (X + .12, -4.0, 1.72))], [(1, (X, 0, 1.55)), (83, (X, 0, 1.7))]); wiggle(c, 'location', 2, .03, 2, 60, 83, 2); wiggle(c, 'location', 0, .03, 2, 60, 83, 6); c, v_ = cam(84, 30, [(84, (.15, -7.7, 1.75)), (fin, (.15, -7.1, 1.65))], [(84, (.1, 0, 1.68)), (fin, (.1, 0, 1.55))]); wiggle(c, 'location', 2, .035, 2, 84, fin, 2); wiggle(c, 'location', 0, .03, 2, 84, fin, 6); return s


SCENES = {f.__name__: f for f in (perceuse, metaux, outils, rouages, tableau, panne, vanne)}
if __name__ == '__main__': rendre(SCENES, sys.argv[sys.argv.index('--') + 1:], .3)
