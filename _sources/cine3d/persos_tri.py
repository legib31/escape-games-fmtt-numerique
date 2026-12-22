"""Personnages du centre de tri : ROBO-TRI (le grand bras) et Tritou (le petit robot-poubelle).
Le visage regarde vers -Y (vers la caméra)."""
import kit
from kit import *


def fleche_recyclage(r=.1, ep=.034):
    """Trois flèches qui se suivent en rond."""
    out = []
    for k in range(3):
        a0, a1 = 100 - 120 * k, 100 - 120 * k - 78
        ext = [(math.cos(math.radians(a0 + (a1 - a0) * i / 14)) * (r + ep / 2), math.sin(math.radians(a0 + (a1 - a0) * i / 14)) * (r + ep / 2)) for i in range(15)]
        inn = [(math.cos(math.radians(a0 + (a1 - a0) * i / 14)) * (r - ep / 2), math.sin(math.radians(a0 + (a1 - a0) * i / 14)) * (r - ep / 2)) for i in range(15)]
        c, s = math.cos(math.radians(a1)), math.sin(math.radians(a1))
        c2, s2 = math.cos(math.radians(a1 - 30)), math.sin(math.radians(a1 - 30))
        out.append(ext + [(c * (r + ep * 1.25), s * (r + ep * 1.25)), (c2 * r, s2 * r), (c * (r - ep * 1.25), s * (r - ep * 1.25))] + inn[::-1])
    return out


def matiere_regard(nom, color, power, repere):
    """Lumière des yeux, coupée par une paupière en biais (repère de la tête) : visible si z < H + K·|x|."""
    m = glow(nom, color, power)
    nt = m.node_tree
    if 'H' in nt.nodes:
        return m
    N = nt.nodes.new
    co = N('ShaderNodeTexCoord'); co.object = repere
    sp = N('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Object'], sp.inputs[0])
    ab = N('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; nt.links.new(sp.outputs['X'], ab.inputs[0])
    H = N('ShaderNodeValue'); H.name = 'H'; H.outputs[0].default_value = 2
    K = N('ShaderNodeValue'); K.name = 'K'; K.outputs[0].default_value = 0
    ma = N('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'
    nt.links.new(ab.outputs[0], ma.inputs[0]); nt.links.new(K.outputs[0], ma.inputs[1]); nt.links.new(H.outputs[0], ma.inputs[2])
    gt = N('ShaderNodeMath'); gt.operation = 'GREATER_THAN'
    nt.links.new(ma.outputs[0], gt.inputs[0]); nt.links.new(sp.outputs['Z'], gt.inputs[1])
    mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent')
    nt.links.new(gt.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(nt.nodes['E'].outputs[0], mx.inputs[2])
    out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    nt.links.new(mx.outputs[0], out.inputs[0])
    return m


class RoboTri:
    L1, L2, SH = 1.75, 1.55, 1.06

    def __init__(s, loc=(0, 0, 0)):
        J = mat('jaune', '#ffa800', rough=.3, coat=.8, tint=.1)
        JO = mat('orange', '#f27400', rough=.34, coat=.6, tint=.08)
        N = mat('noir', '#22272d', rough=.42, metal=.35, tint=.2)
        A = mat('acier', '#aeb8c1', rough=.26, metal=1, tint=.1)
        C = mat('caout', '#121416', rough=.75)
        E = mat('ecran', '#030607', rough=.12, coat=1, grain=0)
        HZ = stripes('danger', '#ffc400', '#15181b', freq=3.4)
        s.loc = Vector(loc)
        R = s.root = empty('ROBOTRI', loc)
        # socle
        box('socle', (1.62, 1.36, .5), (0, 0, .33), N, R, r=.05, top=.8)
        box('jupe', (1.7, 1.44, .17), (0, 0, .085), HZ, R, r=.02)
        for x in (-.74, .74):
            for y in (-.61, .61):
                cyl('boulon', .045, .05, (x, y, .19), A, R, seg=6, b=.006)
        box('plaque', (.86, .03, .2), (0, -.645, .36), N, R, r=.02, rot=(-.27, 0, 0))
        text('nom', 'ROBO-TRI', .165, glow('nom', '#ffc400', 1.6), (0, -.668, .362), R, rot=(PI / 2 - .27, 0, 0))
        tube('gaine', [(.6, .5, .25), (1.0, .75, .05), (1.7, .9, .04), (2.6, 1.6, .04)], .045, C, R)
        tube('gaine2', [(.45, .6, .3), (.8, 1.0, .05), (1.5, 1.5, .04), (2.2, 2.6, .04)], .035, C, R)
        # tourelle
        T = s.tour = empty('tourelle', (0, 0, .6), R)
        cyl('couronne', .56, .1, (0, 0, .02), A, T, b=.015)
        cyl('plateau', .5, .16, (0, 0, .13), J, T, b=.03)
        for y in (-.27, .27):
            box('flasque', (.52, .09, .52), (0, y, .4), J, T, r=.035, top=.62, topy=1)
        # bras bas
        B = s.bas = empty('bras_bas', (0, 0, s.SH - .6), T)
        cyl('ep', .27, .5, (0, 0, 0), JO, B, 'Y', b=.03)
        cyl('ep2', .17, .74, (0, 0, 0), N, B, 'Y', b=.02)
        cyl('ep3', .07, .78, (0, 0, 0), A, B, 'Y', seg=6, b=.01)
        box('fut', (.36, .32, s.L1), (0, 0, s.L1 / 2), J, B, r=.06, top=.78)
        for y in (-.165, .165):
            box('creux', (.13, .02, s.L1 * .58), (0, y * .95, s.L1 * .5), JO, B, r=.01, seg=2)
        tube('cable', [(-.17, .1, .15), (-.27, .12, .6), (-.24, .12, 1.2), (-.12, .1, 1.62)], .028, C, B)
        # vérin
        va = empty('verin_a', (-.34, 0, .24), T)
        vb = empty('verin_b', (-.2, 0, .98), B)
        for p, q in ((va, vb), (vb, va)):
            k = p.constraints.new('TRACK_TO')
            k.target, k.track_axis, k.up_axis = q, 'TRACK_Z', 'UP_X'
        cyl('verin1', .062, .56, (0, 0, .28), N, va, b=.01)
        cyl('verin2', .034, .6, (0, 0, .3), A, vb, b=.004)
        # coude + bras haut
        H = s.haut = empty('bras_haut', (0, 0, s.L1), B)
        cyl('co', .235, .46, (0, 0, 0), JO, H, 'Y', b=.03)
        cyl('co2', .14, .6, (0, 0, 0), N, H, 'Y', b=.02)
        cyl('co3', .06, .64, (0, 0, 0), A, H, 'Y', seg=6, b=.01)
        box('avant', (.27, .25, s.L2), (0, 0, s.L2 / 2), J, H, r=.05, top=.72)
        tube('cable2', [(.12, .09, .1), (.2, .1, .5), (.17, .1, 1.0), (.09, .08, 1.45)], .022, C, H)
        for z in (.42, .56, .7):
            box('ouie', (.29, .1, .045), (0, 0, z), N, H, r=.01, seg=2)
        # poignet : reste toujours vertical
        W = s.poignet = empty('poignet', (0, 0, s.L2), H)
        cyl('po', .16, .32, (0, 0, 0), JO, W, 'Y', b=.02)
        cyl('po2', .085, .38, (0, 0, 0), N, W, 'Y', b=.015)
        s.rotor = empty('rotor', (0, 0, -.14), W)
        cyl('tige', .07, .2, (0, 0, -.04), A, s.rotor, b=.01)
        cyl('paume', .17, .11, (0, 0, -.18), N, s.rotor, b=.02)
        cyl('bague', .178, .035, (0, 0, -.18), J, s.rotor, b=.008)
        s.doigts = []
        for i in range(3):
            piv = empty('pivot%d' % i, (0, 0, -.22), s.rotor, rot=(0, 0, 2 * PI * i / 3 + PI / 6))
            d = empty('doigt%d' % i, (.12, 0, 0), piv)
            cyl('art', .035, .09, (0, 0, 0), A, d, 'Y', b=.006)
            box('ph1', (.05, .07, .2), (.05, 0, -.075), N, d, r=.015, rot=(0, -.6, 0))
            box('ph2', (.045, .065, .2), (.066, 0, -.215), N, d, r=.015, rot=(0, .42, 0))
            box('bout', (.05, .08, .07), (.022, 0, -.3), C, d, r=.015, rot=(0, .6, 0))
            s.doigts.append(d)
        s.prise = empty('prise', (0, 0, -.45), s.rotor)
        # tête, posée sur le coude, toujours droite
        s.cou = empty('cou', (0, 0, s.L1), B)
        s.tete = empty('tete', (0, 0, .56), s.cou)
        s.pench = empty('tete_penchee', (0, 0, 0), s.tete)
        P = s.pench
        s.oeil = matiere_regard('rt_oeil', '#38f2d0', 2.4, P)
        cyl('nuque', .075, .5, (0, .04, -.3), A, s.tete, b=.01)
        lathe('soufflet', [(.11 + (.022 if i % 2 else 0), -.44 + i * .022) for i in range(11)], C, (0, .04, 0), s.tete)
        box('crane', (1.06, .46, .7), (0, .05, .12), N, P, r=.12, seg=5)
        box('casque', (.9, .5, .1), (0, .05, .47), J, P, r=.045, top=.88)
        box('dalle', (.9, .03, .54), (0, -.19, .12), E, P, r=.0)
        shape('cadre', [rrect(1.04, .68, .13), rrect(.86, .5, .08)], .07, N, P, (0, -.215, .12), b=.012)
        shape('lisere', [rrect(1.1, .74, .15), rrect(1.02, .66, .12)], .03, J, P, (0, -.185, .12), b=.008)
        for x in (-1, 1):
            cyl('oreille', .15, .12, (x * .56, .05, .12), J, P, 'X', b=.025)
            cyl('oreille2', .08, .16, (x * .575, .05, .12), N, P, 'X', b=.015)
        s.yeux = []
        for x in (-.2, .2):
            e = empty('oeil_c', (x, -.212, .15), P)
            shape('oeil', rrect(.19, .23, .075), .004, s.oeil, e, b=.001).visible_shadow = False
            s.yeux.append(e)
        s.sourire = tube('sourire', [(-.1, -.212, -.035), (0, -.212, -.075), (.1, -.212, -.035)], .013, s.oeil, P)
        s.rage = tube('rage', [(-.17 + i * .0425, -.212, -.055 + (.028 if i % 2 else -.028)) for i in range(9)], .012, s.oeil, P, smooth=False)
        # gyrophare
        s.gyro_m = glow('gyro', '#ff2a1a', 0.05)
        cyl('gy0', .11, .05, (0, .05, .54), N, P, b=.01)
        g = lathe('gy1', [(.0, .2), (.045, .19), (.075, .155), (.085, .09), (.085, 0)], mat('gyverre', '#ff3322', rough=.08, trans=.85, coat=1), (0, .05, .56), P)
        ball('gy2', .045, (0, .05, .62), s.gyro_m, P)
        s.gyro = empty('gyro_tourne', (0, .05, .64), P)
        s.gspots = [spot('gyspot%d' % i, (0, 0, 0), (d, 0, -.12), 0, 70, .8, '#ff1a0a', .05, s.gyro) for i, d in enumerate((1, -1))]
        s.yaw = 0.

    # ---- cinématique inverse : le poignet va au point voulu (coordonnées du monde)
    def ik(s, target):
        dx, dy = target[0] - s.loc.x, target[1] - s.loc.y
        yaw = math.atan2(dy, dx)
        while yaw - s.yaw > PI: yaw -= 2 * PI
        while yaw - s.yaw < -PI: yaw += 2 * PI
        x, z = math.hypot(dx, dy), target[2] - s.loc.z - s.SH
        d = min(math.hypot(x, z), s.L1 + s.L2 - .01)
        a = math.atan2(x, z) - math.acos(max(-1, min(1, (s.L1 ** 2 + d * d - s.L2 ** 2) / (2 * s.L1 * d))))
        b = math.atan2(x - s.L1 * math.sin(a), z - s.L1 * math.cos(a))
        return yaw, a, b

    def pose(s, f, target, look=0., pitch=0., roll=0., interp='SINE', ease='EASE_IN_OUT', net=False):
        yaw, a, b = s.ik(target)
        s.yaw = yaw
        for o, v in ((s.tour, (0, 0, yaw)), (s.bas, (0, a, 0)), (s.haut, (0, b - a, 0)), (s.poignet, (0, -b, 0)),
                     (s.cou, (0, -a, 0)), (s.tete, (0, 0, look - yaw)), (s.pench, (pitch, roll, 0))):
            if net:
                cut(o, 'rotation_euler', f, v, interp=interp, ease=ease)
            else:
                key(o, 'rotation_euler', f, v, interp, ease)

    def pince(s, f, ouvert, interp='SINE'):
        for d in s.doigts:
            key(d, 'rotation_euler', f, (0, -.62 * ouvert, 0), interp, 'EASE_IN_OUT')

    def eteint(s, f):
        """Écran noir : plus aucun trait du visage. Le prochain humeur(…, net=True) le rallume."""
        s._regard(f, -5, 0)

    def _regard(s, f, h, k):
        nt = s.oeil.node_tree
        for n, v in (('H', h), ('K', k)):
            q = nt.nodes[n].outputs[0]
            q.default_value = v
            q.keyframe_insert('default_value', frame=f)
        for fc in fcurves(nt.animation_data.action):
            if '"H"' in fc.data_path or '"K"' in fc.data_path:
                for p in fc.keyframe_points:
                    p.interpolation = 'CONSTANT'

    def humeur(s, f, fache, net=False):
        nt = s.oeil.node_tree
        if net:
            s._regard(f, .115 if fache else .36, .5 if fache else 0)
        for n, v in () if net else (('H', .115 if fache else .36), ('K', .5 if fache else 0)):
            q = nt.nodes[n].outputs[0]
            if f > 1:
                q.keyframe_insert('default_value', frame=f)      # tient l'ancien regard jusqu'ici
            q.default_value = v
            q.keyframe_insert('default_value', frame=f + (5 if f > 1 else 0))
        for o, v in ((s.sourire, fache), (s.rage, not fache)):
            for p in ('hide_render', 'hide_viewport'):
                key(o, p, f, bool(v), 'CONSTANT')

    def clin(s, f, d=4):
        for e in s.yeux:
            keys(e, 'scale', [(f, (1, 1, 1)), (f + d / 2, (1.1, 1, .08)), (f + d, (1, 1, 1))])

    def alarme(s, f0, f1, tours=1.1):
        key_glow(s.gyro_m, f0 - 1, power=.05)
        key_glow(s.gyro_m, f0, power=9)
        for l in s.gspots:
            key_light(l, [(f0 - 1, 0), (f0, 420)], 'CONSTANT')
        key(s.gyro, 'rotation_euler', f0, (0, 0, 0), 'LINEAR')
        key(s.gyro, 'rotation_euler', f1, (0, 0, 2 * PI * tours * (f1 - f0) / FPS), 'LINEAR')


class Tritou:
    def __init__(s, loc=(0, 0, 0), rot=0.):
        V = mat('vert', '#16c48b', rough=.32, coat=.7, tint=.08)
        VF = mat('vert_f', '#0b8f68', rough=.36, coat=.5, tint=.08)
        M = mat('menthe', '#7df0cc', rough=.4, coat=.4)
        N = mat('noir', '#22272d')
        A = mat('acier', '#aeb8c1')
        J = mat('jaune_t', '#ffcf1a', rough=.3, coat=.8)
        E = mat('ecran', '#030607')
        BL = mat('blanc', '#f4fbf8', rough=.4)
        RG = mat('rouge', '#e3262b', rough=.28, coat=.8)
        s.face = glow('tr_face', '#5ff5d6', 2.0)
        blanc = glow('tr_reflet', '#ffffff', 2.6)
        s.root = empty('TRITOU', loc, rot=(0, 0, rot))
        s.corps = empty('t_corps', (0, 0, .11), s.root)
        K = s.corps
        # châssis et roues
        box('chassis', (.34, .24, .1), (0, 0, .04), N, K, r=.03)
        s.roues = []
        for x in (-1, 1):
            w = empty('roue', (x * .235, 0, 0), s.root); w.location.z = .11
            cyl('pneu', .11, .075, (0, 0, 0), mat('caout', '#121416'), w, 'X', b=.025)
            cyl('jante', .06, .085, (0, 0, 0), A, w, 'X', b=.01)
            for i in range(5):
                a = 2 * PI * i / 5
                cyl('rayon', .012, .092, (0, math.cos(a) * .038, math.sin(a) * .038), N, w, 'X', seg=12, b=.003)
            s.roues.append(w)
        # bac
        box('bac', (.4, .34, .36), (0, 0, .25), V, K, r=.045, top=1.2)
        for x in (-.14, .14):
            box('nervure', (.026, .02, .27), (x, -.186, .25), VF, K, r=.008, rot=(-.095, 0, 0), seg=2)
        shape('logo', fleche_recyclage(.078, .03), .012, BL, K, (0, -.196, .245), rot=(PI / 2 - .095, 0, 0), b=.003)
        box('bord', (.56, .47, .075), (0, 0, .455), VF, K, r=.032)
        cyl('charniere', .018, .3, (0, .24, .47), N, K, 'X')
        # cou et tête
        lathe('cou_t', [(.07 + (.014 if i % 2 else 0), i * .016) for i in range(8)], N, (0, 0, .49), K)
        T = s.tete = empty('t_tete', (0, 0, .6), K)
        box('crane_t', (.56, .4, .46), (0, .02, .22), V, T, r=.13, seg=6)
        box('dalle_t', (.42, .02, .33), (0, -.178, .22), E, T, r=0)
        shape('cadre_t', [rrect(.53, .43, .13, 10), rrect(.41, .315, .085, 10)], .05, V, T, (0, -.182, .22), b=.012)
        for x in (-1, 1):
            cyl('or', .058, .05, (x * .292, .02, .22), J, T, 'X', b=.014)
            cyl('or2', .03, .07, (x * .3, .02, .22), N, T, 'X', b=.008)
        s.ant = empty('t_ant', (0, .02, .44), T)
        cyl('ant', .012, .12, (0, 0, .06), N, s.ant, b=.003)
        cyl('ant0', .035, .03, (0, 0, .005), N, s.ant, b=.008)
        s.boule_m = mat('tr_boule', '#ffc81a', rough=.25, coat=1, emit='#ffb000', power=.35)
        ball('boule', .042, (0, 0, .145), s.boule_m, s.ant)
        # visage
        s.yeux, s.sourc = [], []
        for x in (-.092, .092):
            e = empty('t_oeil', (x, -.196, .245), T)
            shape('t_o', oval(.038, .052), .008, s.face, e, b=.002)
            shape('t_r', oval(.013, .016, 20), .004, blanc, e, (.012, -.008, .02), b=.001)
            s.yeux.append(e)
            b = empty('t_sourcil', (x, -.198, .338), T)
            tube('t_s', [(-.03, 0, 0), (0, 0, .006), (.03, 0, 0)], .0075, s.face, b)
            s.sourc.append(b)
            shape('joue', oval(.026, .015, 20), .003, glow('joue', '#ff6f9f', .9), T, (x * 1.62, -.194, .165), b=.001)
        y, z = -.197, .135
        s.bouches = {
            'sourire': tube('b1', [(-.06, y, z + .012), (0, y, z - .02), (.06, y, z + .012)], .009, s.face, T),
            'oh': shape('b2', [oval(.03, .034, 28), oval(.018, .021, 28)], .006, s.face, T, (0, y, z - .006), b=.002),
            'triste': tube('b3', [(-.05, y, z - .02), (0, y, z + .008), (.05, y, z - .02)], .009, s.face, T),
            'plat': tube('b4', [(-.045, y, z), (0, y, z), (.045, y, z)], .009, s.face, T),
        }
        # bras : tuyaux souples
        s.bras = []
        for sg in (-1, 1):
            ep = empty('t_epaule', (sg * .255, 0, .4), K)
            ball('t_ep', .045, (0, 0, 0), N, ep)
            onde = lambda n, r: [(0, 0)] + [(r + (.007 if i % 2 else 0), i * .0125) for i in range(n)] + [(0, (n - 1) * .0125)]
            lathe('hum', onde(15, .028), M, (0, 0, -.01), ep, rot=(PI, 0, 0), seg=28)
            co = empty('t_coude', (0, 0, -.19), ep)
            ball('t_co', .037, (0, 0, 0), N, co)
            lathe('avb', onde(14, .025), M, (0, 0, -.01), co, rot=(PI, 0, 0), seg=28)
            ma = empty('t_main', (0, 0, -.19), co)
            cyl('poing', .036, .05, (0, 0, 0), N, ma, b=.01)
            s.bras.append((ep, co, ma))
        # main à l'aimant (à gauche de l'image)
        m = s.bras[0][2]
        s.aimant = empty('t_aimant', (0, 0, -.03), m)
        U = [(-.062, 0, -.17), (-.062, 0, -.1)] + [(.062 * math.cos(math.radians(a)), 0, -.09 + .062 * math.sin(math.radians(a))) for a in range(180, -1, -20)] + [(.062, 0, -.1), (.062, 0, -.17)]
        tube('u', U, .027, RG, s.aimant, smooth=False)
        for x in (-.062, .062):
            cyl('pole', .0275, .045, (x, 0, -.188), A, s.aimant, b=.004)
        # main à la loupe
        m = s.bras[1][2]
        cyl('manche', .014, .11, (0, 0, -.07), N, m, b=.004)
        an = tube('cercle', [(.072 * math.cos(2 * PI * i / 24), 0, -.19 + .072 * math.sin(2 * PI * i / 24)) for i in range(24)], .011, J, m, closed=True)
        cyl('verre', .068, .008, (0, 0, -.19), mat('verre_l', '#dff6ff', rough=.03, trans=.95, ior=1.2), m, 'Y', b=0)

    def bouche(s, f, nom):
        for n, o in s.bouches.items():
            for p in ('hide_render', 'hide_viewport'):
                key(o, p, f, n != nom, 'CONSTANT')

    def yeux_(s, f, k=(1, 1), interp='BACK'):
        for e in s.yeux:
            key(e, 'scale', f, (k[0], 1, k[1]), interp, 'EASE_OUT')

    def clin(s, f, k=(1, 1)):
        for e in s.yeux:
            keys(e, 'scale', [(f, (k[0], 1, k[1])), (f + 2, (k[0] * 1.1, 1, .08)), (f + 4, (k[0], 1, k[1]))])

    def sourcils(s, f, haut=0., colere=0.):
        """haut : lève les sourcils (m) ; colere > 0 : froncés, < 0 : inquiets."""
        for i, b in enumerate(s.sourc):
            sg = 1 if i == 0 else -1
            key(b, 'location', f, (b.location.x, b.location.y, .33 + min(haut, .022)), 'BACK', 'EASE_OUT')
            key(b, 'rotation_euler', f, (0, sg * colere, 0), 'BACK', 'EASE_OUT')

    def bras_pose(s, f, g=None, d=None, interp='SINE', ease='EASE_IN_OUT'):
        """g, d : (écart sur le côté, avant, pli du coude, rotation de la main) en radians."""
        for (ep, co, ma), v, sg in ((s.bras[0], g, 1), (s.bras[1], d, -1)):
            if v is None:
                continue
            key(ep, 'rotation_euler', f, (-v[1], sg * v[0], 0), interp, ease)
            key(co, 'rotation_euler', f, (-v[2], 0, 0), interp, ease)
            key(ma, 'rotation_euler', f, (v[3] if len(v) > 3 else 0, 0, 0), interp, ease)

    def pose_tete(s, f, rx=0., ry=0., rz=0., interp='SINE', ease='EASE_IN_OUT'):
        key(s.tete, 'rotation_euler', f, (rx, ry, rz), interp, ease)

    def rouler(s, f, loc, rz=None, interp='SINE', ease='EASE_IN_OUT', net=False):
        p0 = Vector(eval_at(s.root, 'location', f))
        d = (Vector((loc[0], loc[1], loc[2] if len(loc) > 2 else 0)) - p0).length
        L = (loc[0], loc[1], loc[2] if len(loc) > 2 else 0)
        if net:
            cut(s.root, 'location', f, L, interp=interp, ease=ease)
            if rz is not None:
                cut(s.root, 'rotation_euler', f, (0, 0, rz), interp=interp, ease=ease)
            return
        key(s.root, 'location', f, L, interp, ease)
        if rz is not None:
            key(s.root, 'rotation_euler', f, (0, 0, rz), interp, ease)
        for w in s.roues:
            key(w, 'rotation_euler', f, w.rotation_euler.x + d / .11, interp, ease, idx=0)
