"""Plume, le pigeon facteur."""
from kit import *
import kit
from persos_plan import Pantin, Graphito


class Plume(Pantin):
    """Pigeon voyageur d'environ 1,10 m avec sa casquette. Les ailes servent de bras."""
    zs, rp = .247, .02

    def __init__(s, loc=(0, 0, 0), rot=0., k=1., sac=True):
        P = mat('v_plume', '#9fabd6', rough=.7, tint=.1, bump=.12, scale=14); PT = mat('v_tete', '#b4bfe4', rough=.65, tint=.07, bump=.08, scale=14); AI = mat('v_aile', '#7d8ac0', rough=.65, tint=.1, bump=.1, scale=14); AF = mat('v_bout', '#5a669c', rough=.6, tint=.08); VE = mat('v_ventre', '#f2f3fc', rough=.75, tint=.04, bump=.08, scale=14)
        OR = mat('v_patte', '#f58a1f', rough=.45, coat=.3, tint=.05); CA = mat('v_casq', '#6f42c1', rough=.6, tint=.06, bump=.04, scale=30); CF = mat('v_visiere', '#33195f', rough=.3, coat=.7); GO = mat('v_badge', '#ffd43b', rough=.25, coat=.9); BL = mat('v_blanc', '#ffffff', rough=.3, coat=.7); IN = mat('p_oeil', '#1d1712', rough=.15, coat=1); BR = mat('v_trait', '#3d4a73', rough=.6); JO = mat('v_joue', '#ff8fab', rough=.7, alpha=.6); LA = mat('v_langue', '#d9405e', rough=.5)
        s.root = empty('PLUME', loc, rot=(0, 0, rot)); s.root.scale = (k,) * 3; s.pieds = []
        for x in (-.08, .08):
            p = empty('v_pied', (x, 0, .2), s.root); cyl('v_j', .0135, .19, (0, 0, -.09), OR, p, b=.003, seg=16); s.pieds.append(p)
            for a in (-.55, 0, .55): tube('v_d', [(0, 0, -.185), (.05 * math.sin(a), -.05 * math.cos(a), -.18), (.09 * math.sin(a), -.09 * math.cos(a), -.19)], .0125, OR, p)
            tube('v_d', [(0, 0, -.185), (0, .05, -.19)], .0125, OR, p)
        K = s.corps = empty('v_corps', (0, 0, .2), s.root); ball('v_c', .25, (0, 0, .23), P, K, (.98, .94, 1.02), seg=48); ball('v_v', .205, (0, -.075, .19), VE, K, (.88, .86, .98), seg=48)
        for i, a in enumerate((-.36, -.12, .12, .36)): ball('v_q', 1, (.2 * math.sin(a), .29 + .03 * math.cos(a * 4), .1 - .03 * abs(a)), AF if i % 2 else AI, K, (.05, .17, .018)).rotation_euler = (-.42, 0, -a)
        o = lathe('v_col1', [(.15, .4), (.178, .425), (.17, .455), (.14, .475)], mat('v_echarpe', '#20c997', rough=.55, tint=.1, bump=.1, scale=20), (0, 0, 0), K); o = lathe('v_col2', [(.168, .4), (.186, .41), (.183, .424), (.165, .43)], mat('v_ech2', '#9775fa', rough=.5), (0, 0, 0), K)
        T = s.tete = empty('v_tete_', (0, 0, .44), K); ball('v_t', .205, (0, 0, .17), PT, T, (1.02, .97, 1), seg=48)
        s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.078, .078):
            e = empty('v_o', (x, -.168, .168), T, rot=(0, 0, x * 2.4)); ball('vo1', .06, (0, 0, 0), BL, e, (1, .48, 1.1)); q = empty('v_pu', (0, 0, 0), e); ball('vo2', .031, (0, -.021, 0), IN, q, (1, .5, 1.1)); ball('vo3', .0095, (.011, -.037, .013), glow('g_refl', '#ffffff', 1.6), q); s.yeux.append(e); s.pupilles.append(q)
            b = empty('v_so', (x, -.2, s.zs), T); tube('vs', [(-.032, .008, -.004), (0, -.002, .006), (.032, .008, -.004)], .0078, BR, b); s.sourc.append(b); ball('v_jo', .03, (x * 1.72, -.148, .095), JO, T, (1, .4, .7))
        bec = [(0, -.02), (.044, 0), (.037, .035), (.019, .068), (0, .08)]; o = lathe('bec', bec, OR, (0, -.182, .108), T, rot=(PI / 2 + .22, 0, 0)); o.scale = (1, .72, 1)
        for x in (-.017, .017): ball('cire', .019, (x, -.2, .137), VE, T, (1, .9, .75))
        y, z = -.176, .05; bas = lambda a, dz=0: (lambda o: (setattr(o, 'scale', (.8, .5, .78)), o)[1])(lathe('bec_b', bec, mat('v_bec2', '#d96f10', rough=.5), (0, -.176, .086 + dz), T, rot=(PI / 2 + a, 0, 0)))
        s.bouches = {'sourire': [bas(.3), tube('vb1', [(-.062, y + .018, z + .03), (-.03, y + .002, z + .006), (0, y - .002, z - .002), (.03, y + .002, z + .006), (.062, y + .018, z + .03)], .0075, BR, T)], 'oh': [bas(.95, -.012), ball('v_g', .03, (0, -.186, .082), LA, T, (1, .7, .8))],
                     'triste': [bas(.25), tube('vb3', [(-.048, y + .016, z - .012), (0, y + .002, z + .012), (.048, y + .016, z - .012)], .0075, BR, T)], 'plat': [bas(.25), tube('vb4', [(-.036, y + .01, z), (0, y, z), (.036, y + .01, z)], .0075, BR, T)]}
        q = s.casq = empty('v_ca', (0, .008, .283), T, (-.1, 0, .06)); lathe('vc1', [(.176, -.012), (.183, .0), (.183, .045), (.178, .052)], CF, (0, 0, 0), q); lathe('vc2', [(.176, .048), (.196, .062), (.226, .1), (.222, .125), (.17, .15), (.08, .162), (0, .164)], CA, (0, 0, 0), q)
        V = [(.178 * math.cos(math.radians(a)), .125 * math.sin(math.radians(a))) for a in range(180, 361, 10)]; shape('v_vis', V + [(.15, .05), (0, .09), (-.15, .05)], .012, CF, q, (0, -.13, .004), (.2, 0, 0), b=.006)
        bd = empty('v_bd', (0, -.232, .062), q, (-.05, 0, 0)); box('v_bdt', (.05, .05, .04), (0, .03, 0), CF, bd, r=.01); cyl('vb', .052, .02, (0, 0, 0), GO, bd, 'Y', b=.006); text('v_at', '@', .078, mat('v_atm', '#33195f', rough=.5), (0, -.012, .002), bd, depth=.003)
        s.bras, s.roul = [], []
        for sg in (-1, 1):
            ep = empty('v_ep', (sg * .222, .01, .35), K); rl = empty('v_rl', (0, 0, 0), ep); s.roul.append(rl); ball('va1', 1, (0, 0, -.07), AI, rl, (.045, .115, .125)); co = empty('v_co', (0, 0, -.15), rl); ball('va2', 1, (0, .01, -.05), AI, co, (.036, .11, .11)); ma = empty('v_ma', (0, .01, -.12), co)
            for i, (dy, a, l) in enumerate(((-.05, -.18, .1), (-.012, -.04, .125), (.028, .1, .12), (.064, .26, .1))): ball('va3', 1, (0, dy + a * .06, -.055), AF if i % 2 else AI, ma, (.015, .03, l)).rotation_euler = (a, 0, 0)
            s.bras.append((ep, co, ma))
        if sac:
            a = [(.17, -.02, .43), (.1, -.19, .37), (-.02, -.262, .27), (-.14, -.235, .15), (-.225, -.09, .08), (-.225, .09, .09), (-.1, .24, .2), (.06, .23, .35), (.16, .1, .43)]; tube('v_sangle', a, .015, CA, K, closed=True)
            b = empty('v_sac', (-.2, -.2, .085), K, (0, 0, -.72)); box('vs1', (.23, .08, .17), (0, 0, 0), CA, b, r=.02); box('vs2', (.236, .03, .1), (0, -.034, .045), CF, b, r=.012); shape('vs3', rrect(.1, .066, .008), .01, BL, b, (0, -.053, .035), b=.002); tube('vs4', [(-.045, -.06, .062), (0, -.06, .03), (.045, -.06, .062)], .004, CF, b, smooth=False)

    bouche = Graphito.bouche

    def ailes(s, f, a=0., pli=0., avant=0.):
        """Ailes ouvertes sur les côtés, a en radians (1.5 = horizontales)."""
        s.bras_pose(f, (a, avant, 0), (a, avant, 0)); [key(c, 'rotation_euler', f, (0, sg * pli, 0), 'SINE') for (e, c, m), sg in zip(s.bras, (1, -1))]
        u = max(0, min(1, (a - .3) / .6)); [(key(r, 'rotation_euler', f, (0, 0, sg * 1.15 * u), 'SINE'), key(r, 'scale', f, (1 + .25 * u, 1 + .55 * u, 1 + .4 * u), 'SINE')) for r, sg in zip(s.roul, (-1, 1))]

    def bat(s, f0, f1, n=6, amp=.7, c=1.5):
        """Battements d'ailes réguliers de f0 à f1."""
        k = 0; f = f0
        while f <= f1: s.ailes(f, c + (amp if k % 2 == 0 else -amp), -.3 if k % 2 == 0 else .35); k += 1; f += n / 2

    def vole(s, pts, penche=.55, n=6, amp=.7, rz=None):
        """pts : (image, (x, y, z)). Vole d'un point à l'autre, pattes repliées, et se pose à la fin si z = 0."""
        f0, f1 = pts[0][0], pts[-1][0]
        for i, (f, p) in enumerate(pts): key(s.root, 'location', f, p, 'BEZIER' if i < len(pts) - 1 else 'SINE')
        for (fa, a), (fb, b) in zip(pts, pts[1:]):
            d = Vector(b) - Vector(a); key(s.root, 'rotation_euler', (fa + fb) / 2, (0, 0, max(-1.1, min(1.1, math.atan2(d.x, max(.4, -d.y))))) if abs(d.x) > .1 else (0, 0, 0), 'SINE')
        s.bat(f0, f1 - 4, n, amp); keys(s.corps, 'rotation_euler', [(f0, (penche, 0, 0), 'SINE'), (f1 - 9, (penche * .8, 0, 0), 'SINE'), (f1 - 3, (-.18, 0, 0), 'SINE'), (f1 + 5, (0, 0, 0), 'SINE')])
        for p in s.pieds: keys(p, 'rotation_euler', [(f0, (1.0, 0, 0), 'SINE'), (f1 - 9, (.9, 0, 0), 'SINE'), (f1 - 1, (0, 0, 0))])
        key(s.root, 'rotation_euler', f1 + 5, (0, 0, rz if rz is not None else 0), 'SINE'); keys(s.corps, 'scale', [(f1 - 1, (1, 1, 1), 'SINE'), (f1 + 2, (1.09, 1.09, .87), 'SINE'), (f1 + 6, (.98, .98, 1.03), 'SINE'), (f1 + 9, (1, 1, 1))])
        s.ailes(f1, 1.0, 0); s.ailes(f1 + 8, .12, 0)


def enveloppe(P=None, loc=(0, 0, 0), coul='#6f42c1', k=1., rot=(0, 0, 0), sceau='@'):
    """Enveloppe de 42 x 28 cm, face vers nous."""
    e = empty('ENV', loc, P, rot); e.scale = (k,) * 3; B = mat('pap_e', '#fffdf6', rough=.6, tint=.03); C = mat('env' + coul, coul, rough=.5, coat=.2, tint=.05); shape('en0', rrect(.42, .28, .025), .022, B, e, b=.005); shape('en1', [rrect(.42, .28, .025), rrect(.385, .245, .015)], .006, C, e, (0, -.012, 0), b=.002)
    tube('en2', [(-.195, -.017, .125), (0, -.017, -.012), (.195, -.017, .125)], .0085, C, e, smooth=False)
    if sceau: cyl('en3', .046, .014, (0, -.02, -.015), C, e, 'Y', b=.005); text('en4', sceau, .066, mat('blanc', '#f4fbf8', rough=.5), (0, -.029, -.013), e, depth=.002)
    return e
