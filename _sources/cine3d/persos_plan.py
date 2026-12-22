"""Graphito le crayon, et Petit (un enfant façon figurine : Léo et les autres)."""
from kit import *
import kit
from persos_tri import Tritou


class Pantin(Tritou):
    """Commandes communes : bouche, yeux_, clin, sourcils, bras_pose, pose_tete, regard."""
    zs = .3

    def sourcils(s, f, haut=0., colere=0.):
        for i, b in enumerate(s.sourc):
            sg = 1 if i == 0 else -1
            key(b, 'location', f, (b.location.x, b.location.y, s.zs + haut), 'BACK', 'EASE_OUT')
            key(b, 'rotation_euler', f, (0, sg * colere, 0), 'BACK', 'EASE_OUT')

    def regard(s, f, x=0., z=0.):
        """Direction des pupilles, de -1 à 1."""
        for p in s.pupilles: key(p, 'location', f, (x * s.rp, p.location.y, z * s.rp), 'SINE', 'EASE_IN_OUT')

    def saute(s, f0, f1, dest, rz=None, n=3, h=.22, face=None):
        """n petits bonds jusqu'à dest ; écrasement à chaque appui."""
        p0, r0 = Vector(eval_at(s.root, 'location', f0)), eval_at(s.root, 'rotation_euler', f0)[2]
        p1 = Vector((dest[0], dest[1], dest[2] if len(dest) > 2 else 0)); d = p1 - p0
        cap = face if face is not None else (max(-.9, min(.9, math.atan2(d.x, -d.y) * .55)) if d.length > .05 else r0)
        rz = cap if rz is None else rz
        key(s.root, 'rotation_euler', f0, (0, 0, r0), 'SINE'); key(s.root, 'rotation_euler', f0 + 4, (0, 0, cap), 'SINE'); key(s.root, 'rotation_euler', max(f0 + 5, f1 - 5), (0, 0, cap), 'SINE'); key(s.root, 'rotation_euler', f1 + 2, (0, 0, rz), 'SINE')
        T = (f1 - f0) / n
        for i in range(n):
            a, b = f0 + i * T, f0 + (i + 1) * T; pa, pb = p0.lerp(p1, i / n), p0.lerp(p1, (i + 1) / n)
            for f in range(math.ceil(a), int(b) + 1):
                u = max(0, min(1, ((f - a) / T - .14) / .72)); q = pa.lerp(pb, u); q.z += h * 4 * u * (1 - u); key(s.root, 'location', f, q, 'LINEAR')
            penche = .16 if d.length > .05 else 0
            keys(s.corps, 'scale', [(a, (1.09, 1.09, .86), 'SINE'), (a + T * .3, (.95, .95, 1.08), 'SINE'), (a + T * .72, (.97, .97, 1.05), 'SINE')])
            key(s.corps, 'rotation_euler', a, (0, 0, 0), 'SINE'); key(s.corps, 'rotation_euler', a + T * .45, (penche, 0, 0), 'SINE')
        key(s.root, 'location', f1, p1, 'LINEAR'); keys(s.corps, 'scale', [(f1, (1.09, 1.09, .86), 'SINE'), (f1 + 4, (.98, .98, 1.03), 'SINE'), (f1 + 7, (1, 1, 1))]); key(s.corps, 'rotation_euler', f1, (0, 0, 0), 'SINE')


class Graphito(Pantin):
    """Crayon à papier. Origine du personnage : la pointe de la mine."""
    zs, rp = .965, .03

    def __init__(s, loc=(0, 0, 0), rot=0., equerre=False):
        J = mat('g_jaune', '#ffc51c', rough=.32, coat=.8, tint=.05); BO = mat('g_bois', '#f0cc98', rough=.7, tint=.15, scale=9); MI = mat('g_mine', '#2b2f36', rough=.35, metal=.4)
        RO = mat('g_gomme', '#ff7fae', rough=.65, tint=.06); FE = mat('acier', '#aeb8c1', rough=.26, metal=1, tint=.1); IN = mat('g_encre', '#0b2f47', rough=.35, coat=.5); BL = mat('g_blanc', '#ffffff', rough=.25, coat=.8)
        BR = mat('g_brun', '#6a3200', rough=.6); LA = mat('g_langue', '#ff6b7f', rough=.5); JO = mat('g_joue', '#ff9a8a', rough=.7)
        s.root = empty('GRAPHITO', loc, rot=(0, 0, rot)); K = s.corps = s.tete = empty('g_corps', (0, 0, 0), s.root)
        lathe('mine', [(0, 0), (.012, .004), (.062, .1)], MI, (0, 0, 0), K); lathe('cone', [(.061, .098), (.19, .31), (.19, .33)], BO, (0, 0, 0), K)
        o = lathe('fut', [(0, .305), (.212, .305), (.212, 1.06), (0, 1.06)], J, (0, 0, 0), K, seg=6); bevel(o, .018)
        for k in range(6):          # festons du bois taillé
            a = math.radians(60 * k + 30); q = empty('fe', (.176 * math.cos(a), .176 * math.sin(a), .318), K, rot=(0, 0, a + PI / 2)); shape('feston', oval(.085, .045, 24), .02, BO, q, (0, 0, 0), b=.004)
        lathe('virole', [(0, 1.05), (.2, 1.05), (.2, 1.075), (.188, 1.085), (.2, 1.1), (.188, 1.112), (.2, 1.125), (.2, 1.15), (0, 1.15)], FE, (0, 0, 0), K)
        lathe('gomme', [(0, 1.14), (.18, 1.14), (.19, 1.2), (.185, 1.28), (.15, 1.33), (.08, 1.352), (0, 1.355)], RO, (0, 0, 0), K)
        Y = -.186; s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.088, .088):
            e = empty('g_oeil', (x, Y, .83), K); ball('blanc_o', .078, (0, 0, 0), BL, e, (1, .42, 1))
            p = empty('g_pup', (0, 0, 0), e); ball('pup', .036, (0, -.024, 0), IN, p, (1, .5, 1)); ball('refl', .011, (.012, -.043, .014), glow('g_refl', '#ffffff', 1.6), p); s.yeux.append(e); s.pupilles.append(p)
            tube('lunette', [(x + .088 * math.cos(2 * PI * i / 28), Y - .006, .83 + .088 * math.sin(2 * PI * i / 28)) for i in range(28)], .0105, IN, K, closed=True)
            b = empty('g_sourcil', (x, Y - .012, s.zs), K); tube('sb', [(-.05, 0, -.01), (0, 0, .008), (.05, 0, -.01)], .0115, BR, b); s.sourc.append(b)
            shape('joue', oval(.036, .024, 24), .004, JO, K, (x * 1.32, Y + .012, .7), b=.001)
        z = .655; y = Y + .003
        ri = [(.075 * math.cos(math.radians(a)), .014 + .07 * math.sin(math.radians(a))) for a in range(180, 361, 12)]
        ro = empty('b_rire', (0, y, z), K); shape('bs1', ri, .008, BR, ro, b=.004); shape('bs2', oval(.034, .019, 24), .006, LA, ro, (0, -.006, -.03), b=.001)
        s.bouches = {'sourire': [c for c in ro.children], 'oh': [shape('bo', oval(.032, .038, 28), .008, BR, K, (0, y, z - .005), b=.003)],
                     'triste': [tube('bt', [(-.05, y, z - .024), (0, y, z + .006), (.05, y, z - .024)], .0105, BR, K)], 'plat': [tube('bp', [(-.042, y, z), (0, y, z), (.042, y, z)], .0105, BR, K)]}
        s.bras = []
        for sg in (-1, 1):
            ep = empty('g_ep', (sg * .185, 0, .64), K); cyl('gb1', .017, .19, (0, 0, -.095), IN, ep, b=.004); co = empty('g_co', (0, 0, -.19), ep); ball('gb2', .02, (0, 0, 0), IN, co); cyl('gb3', .017, .17, (0, 0, -.085), IN, co, b=.004)
            ma = empty('g_ma', (0, 0, -.18), co); ball('gant', .058, (0, 0, -.03), BL, ma, (1, .82, 1.08)); ball('pouce', .023, (-sg * .045, -.02, .0), BL, ma); cyl('poignet', .034, .022, (0, 0, .018), BL, ma, b=.006); s.bras.append((ep, co, ma))
        if equerre:
            q = empty('equerre', (0, -.03, -.05), s.bras[1][2]); E = mat('equerre', '#62b6ff', rough=.12, trans=.55, ior=1.3, coat=1, emit='#3aa0ff', power=.1)
            shape('eq', [[(-.05, .05), (-.05, -.32), (.3, -.32)], [(.01, -.1), (.01, -.265), (.16, -.265)]], .014, E, q, b=.003)

    def bouche(s, f, nom):
        for n, L in s.bouches.items():
            for o in L:
                for p in ('hide_render', 'hide_viewport'): key(o, p, f, n != nom, 'CONSTANT')

    def dessine(s, pts, f0, f1, plan, y, pose=(.32, -.5), k=.8):
        """La mine suit pts (x, z dans le repère de plan) à vitesse constante, corps penché."""
        L = [0]
        for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
        P = plan.location; T = f1 - f0
        for f in range(f0, f1 + 1):
            u = (f - f0) / T * L[-1]; i = max(j for j in range(len(L)) if L[j] <= u + 1e-6); i = min(i, len(pts) - 2); w = (u - L[i]) / (L[i + 1] - L[i])
            x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * w; z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * w
            key(s.root, 'location', f, (P.x + x, y, P.z + z), 'LINEAR'); key(s.corps, 'rotation_euler', f, (pose[0], pose[1] + .05 * math.sin(f * 1.3), 0), 'LINEAR')
        return [f0 + T * q / L[-1] for q in L]


class Petit(Pantin):
    """Enfant façon figurine. haut, bas, peau, cheveux : couleurs ; coupe : court, long, chignon, boucles."""
    zs, rp = .345, .018

    def __init__(s, loc=(0, 0, 0), rot=0., haut='#ff8a1e', bas='#3a55c8', peau='#f3c08c', cheveux='#6e3f1a', coupe='court', tablier=None, lunettes=False, nom='PETIT'):
        H = mat('p_h' + haut, haut, rough=.7, tint=.08, bump=.05, scale=30); B = mat('p_b' + bas, bas, rough=.75, tint=.1); P = mat('p_p' + peau, peau, rough=.5, coat=.15, tint=.04); C = mat('p_c' + cheveux, cheveux, rough=.6, tint=.12, bump=.1, scale=12)
        CH = mat('p_chauss', '#f5f7fa', rough=.5); SE = mat('caout', '#121416', rough=.75); IN = mat('p_oeil', '#1d1712', rough=.15, coat=1); BR = mat('p_bouche', '#7a2a1c', rough=.6); JO = mat('p_joue' + peau, '#ff8f78', rough=.7, alpha=.55)
        s.root = empty(nom, loc, rot=(0, 0, rot)); s.pieds = []
        for x in (-.085, .085):
            p = empty('p_pied', (x, 0, 0), s.root); box('basket', (.13, .23, .1), (0, -.03, .062), CH, p, r=.04); box('sem', (.137, .24, .03), (0, -.03, .018), SE, p, r=.012); cyl('jambe', .06, .33, (0, .005, .25), B, p, r2=.068, b=.012); s.pieds.append(p)
        K = s.corps = empty('p_corps', (0, 0, .4), s.root)
        o = lathe('torse_p', [(0, -.05), (.12, -.05), (.17, -.03), (.185, .04), (.18, .2), (.15, .31), (.09, .37), (0, .385)], H, (0, 0, 0), K); o.scale = (1, .78, 1)
        lathe('ourlet', [(.165, -.05), (.186, -.035), (.186, .005), (.17, .012)], H, (0, 0, 0), K).scale = (1, .79, 1)
        if tablier: q = lathe('tab', [(.176, -.06), (.193, -.03), (.193, .04), (.187, .2), (.166, .27)], mat('p_t' + tablier, tablier, rough=.7), (0, -.006, 0), K); q.scale = (1, .79, 1)
        cyl('cou_p', .055, .1, (0, 0, .39), P, K, b=.01); lathe('col', [(.07, .345), (.095, .355), (.1, .385), (.08, .4), (.062, .39)], H, (0, 0, 0), K)
        T = s.tete = empty('p_tete', (0, 0, .42), K); ball('crane_p', .235, (0, 0, .22), P, T, (1, .93, 1.0), seg=48)
        for x in (-1, 1): ball('oreille', .048, (x * .232, .01, .2), P, T, (.55, .8, 1))
        ball('nez_p', .027, (0, -.222, .185), P, T, (1, .8, .9))
        s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.082, .082):
            e = empty('p_o', (x, -.203, .235), T, rot=(-.05, 0, x * 1.1)); ball('po', .031, (0, 0, 0), IN, e, (.86, .42, 1.2)); q = empty('p_pup', (0, 0, 0), e); ball('pr', .0095, (.009, -.0125, .016), glow('g_refl', '#ffffff', 1.6), q); s.yeux.append(e); s.pupilles.append(q)
            b = empty('p_so', (x, -.208, s.zs), T); tube('ps', [(-.036, .006, -.004), (0, -.002, .006), (.036, .006, -.004)], .0085, C, b); s.sourc.append(b)
            ball('joue_p', .034, (x * 1.62, -.176, .155), JO, T, (1, .35, .75))
            if lunettes: tube('plun', [(x + .06 * math.cos(2 * PI * i / 24), -.228 + .03 * abs(math.cos(2 * PI * i / 24)) * (1 if x * math.cos(2 * PI * i / 24) > 0 else 0), .235 + .055 * math.sin(2 * PI * i / 24)) for i in range(24)], .0075, mat('p_lun', '#1f3a8a', rough=.3, coat=.8), T, closed=True)
        y, z = -.216, .11
        s.bouches = {'sourire': [tube('pb1', [(-.055, y + .016, z + .016), (0, y, z - .014), (.055, y + .016, z + .016)], .0085, BR, T)], 'oh': [shape('pb2', oval(.024, .029, 24), .01, BR, T, (0, y + .004, z), b=.003)],
                     'triste': [tube('pb3', [(-.042, y + .012, z - .016), (0, y, z + .008), (.042, y + .012, z - .016)], .0085, BR, T)], 'plat': [tube('pb4', [(-.036, y + .008, z), (0, y, z), (.036, y + .008, z)], .0085, BR, T)]}
        # cheveux : calotte penchée vers l'arrière et mèches
        r = .252; o = lathe('calotte', [(r * math.sin(math.radians(a)), r * math.cos(math.radians(a))) for a in range(0, 101, 5)] + [(r * .9 * math.sin(math.radians(100)), r * math.cos(math.radians(100)))], C, (0, .012, .225), T, rot=(-.78, 0, 0)); o.scale = (1, .95, 1)
        rd = random.Random(4)
        for i in range(9):
            a = -1.0 + i * .25; ball('meche', .058, (.2 * math.sin(a), -.16 * math.cos(a) + .02, .408 + .02 * math.cos(a * 2) + rd.uniform(-.008, .008)), C, T, (1.0, .75, .62))
        if coupe == 'court':
            for x, yy, zz, a in ((-.04, .0, .475, -.4), (.03, -.02, .48, .2), (.09, .03, .465, .6)): lathe('epi', [(0, 0), (.045, .0), (.03, .05), (0, .09)], C, (x, yy, zz - .02), T, rot=(.3, a, 0), seg=16)
        elif coupe == 'long':
            for x in (-1, 1): ball('lg', .1, (x * .19, .07, .08), C, T, (.6, .9, 1.9))
            ball('lg', .2, (0, .11, .08), C, T, (1.05, .6, 1.35))
        elif coupe == 'chignon': ball('ch', .1, (0, .1, .5), C, T); tube('ruban_c', [(.062 * math.cos(2 * PI * i / 20), .085 + .062 * math.sin(2 * PI * i / 20), .44) for i in range(20)], .014, mat('ruban_ch', '#ff5fa2', rough=.5), T, closed=True)
        elif coupe == 'boucles':
            for i in range(26): a = rd.uniform(0, 2 * PI); h = rd.uniform(.02, .27); q = math.sqrt(max(0, .245 ** 2 - (h - .04) ** 2)); yy = q * math.sin(a); (yy > -.09 or h > .17) and ball('bc', .068, (q * math.cos(a), yy + .01, .225 + h), C, T)
        s.bras = []
        for sg in (-1, 1):
            ep = empty('p_ep', (sg * .165, 0, .29), K); ball('pe', .06, (0, 0, 0), H, ep); cyl('ph', .05, .17, (0, 0, -.085), H, ep, b=.015); co = empty('p_co', (0, 0, -.17), ep); ball('pc', .049, (0, 0, 0), H, co); cyl('pa', .046, .13, (0, 0, -.065), H, co, b=.012)
            ma = empty('p_ma', (0, 0, -.15), co); ball('main_p', .05, (0, 0, -.02), P, ma, (.9, .8, 1.1)); ball('pouce_p', .02, (-sg * .038, -.02, -.0), P, ma); s.bras.append((ep, co, ma))

    bouche = Graphito.bouche

    def marche(s, f0, f1, dest, rz=None, pas=8):
        """Marche tranquille jusqu'à dest, visage un peu tourné vers nous."""
        p0, r0 = Vector(eval_at(s.root, 'location', f0)), eval_at(s.root, 'rotation_euler', f0)
        d = Vector((dest[0], dest[1], 0)) - p0; cap = math.atan2(d.x, -d.y)
        key(s.root, 'location', f0, p0, 'LINEAR'); key(s.root, 'location', f1, (dest[0], dest[1], 0), 'SINE')
        key(s.root, 'rotation_euler', f0, (0, 0, cap), 'SINE'); key(s.root, 'rotation_euler', f1 - 3, (0, 0, cap), 'SINE', 'EASE_IN_OUT'); key(s.root, 'rotation_euler', f1 + 7, (0, 0, cap if rz is None else rz), 'SINE')
        sg = -1 if d.x > 0 else 1
        for q in (f0 + 3, f1 - 4): s.pose_tete(q, 0, 0, .55 * sg)
        k = 0; f = f0
        while f < f1 - 1:
            g = min(f + pas, f1); p, q = s.pieds[k % 2], s.pieds[1 - k % 2]; m = (f + g) / 2; a = .5 if k % 2 else -.5
            keys(p, 'location', [(f, (p.location.x, .07, 0), 'SINE'), (m, (p.location.x, -.02, .06), 'SINE'), (g, (p.location.x, -.08, 0), 'LINEAR')]); keys(q, 'location', [(f, (q.location.x, -.08, 0), 'LINEAR'), (g, (q.location.x, .07, 0))])
            keys(s.corps, 'location', [(f, (0, 0, .385), 'SINE'), (m, (0, 0, .415), 'SINE'), (g, (0, 0, .385))])
            s.bras_pose(m, (.12, a, .35), (.12, -a, .35)); k += 1; f = g
        for p in s.pieds: key(p, 'location', f1 + 5, (p.location.x, 0, 0), 'SINE')
        key(s.corps, 'location', f1 + 5, (0, 0, .4), 'SINE')
