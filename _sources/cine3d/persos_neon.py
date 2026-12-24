"""Personnages de l'Opération Néon, montés en petits cubes comme de vrais pixels :
Kibi le chat-hologramme, le virus GL1TCH et son robot pirate."""
from kit import *
import kit

MG, CY, YL, VI, GN, RD, INK, DK = '#ff3dcb', '#22e1ff', '#ffe14d', '#8b5cff', '#3dffa2', '#ff4d6d', '#f3eaff', '#0b0420'
MONO = 'C:/Windows/Fonts/consolab.ttf'


def doux(m):
    """Lueur sans calcul d'éclairage : rapide et sans grain."""
    m.cycles.emission_sampling = 'NONE'; return m


def neon(c, p=1.8, nom=None): return doux(glow(nom or 'neon%s%.2f' % (c, p), c, p))


def cubes(nom, L, c, m, P=None, loc=(0, 0, 0), jeu=.05, bis=.09, prof=None):
    """Un seul objet fait de petits cubes : L = positions (x, y, z) en nombre de cases ; prof = épaisseur en cases."""
    h = c * (1 - jeu) / 2; hy = h if prof is None else c * prof / 2; V, F = [], []
    for x, y, z in L:
        n = len(V); V += [(x * c + i * h, y * c + j * hy, z * c + k * h) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
        F += [tuple(n + q for q in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    me = bpy.data.meshes.new(nom); me.from_pydata(V, [], F); me.update(); me.materials.append(m); o = bpy.data.objects.new(nom, me); o.location = loc; link(o, P)
    if bis: b = o.modifiers.new('b', 'BEVEL'); b.width = c * bis; b.segments = 2
    return o


def motif(rows, lettres):
    """Cases (x, z) d'un dessin en lettres, centrées sur 0."""
    H, W = len(rows), len(rows[0]); return [(x - (W - 1) / 2, (H - 1) / 2 - y) for y, r in enumerate(rows) for x, k in enumerate(r) if k in lettres]


def pixels(nom, rows, lettres, c, m, P, loc=(0, 0, 0), ep=.4, jeu=.04):
    """Dessin plat en pixels, face à la caméra."""
    return cubes(nom, [(x, 0, z) for x, z in motif(rows, lettres)], c, m, P, loc, jeu, 0, ep)


def visible(o, f, oui):
    for x in [o, *o.children_recursive]:
        for p in ('hide_render', 'hide_viewport'): key(x, p, f, not oui, 'CONSTANT')


# ================================================================ KIBI
KIBI = ['.O........O.', 'OLO......OLO', 'OLLOOOOOOLLO', 'OXXXXXXXXXXO', 'OXXXXXXXXXXO', 'OXXXXXXXXXXO', 'OXXXXXXXXXXO', 'OXXXXXXXXXXO', '.OXXXXXXXXO.', '..OOOOOOOO..']
# yeux : dessins de 6 x 6 petits pixels (demi-cases)
YEUX = {'ouverts': None,
        'joie': ['......', '.OOOO.', 'OO..OO', 'O....O', '......', '......'],
        'clos': ['......', '......', '......', 'OOOOOO', '......', '......'],
        'fache': None, 'peur': None}
BOUCHES = {'sourire': ['X..XX..X', '.XX..XX.', '........', '........'], 'plat': ['........', '.XXXXXX.', '........', '........'], 'triste': ['........', '..XXXX..', '.X....X.', '........'],
           'oh': ['..XXXX..', '..XXXX..', '..XXXX..', '...XX...'], 'rire': ['XXXXXXXX', '.XXRRXX.', '..XRRX..', '........']}


class Kibi:
    """root (sol) > corps (tremblements) > tete ; pattes flottantes, queue, projecteur et cône de lumière."""
    ZT = 1.42

    def __init__(s, loc=(0, 0, 0), rz=0., k=1., f0=1):
        s.k = k; c = s.c = .105; s.root = empty('KIBI', loc, None, (0, 0, rz)); s.root.scale = (k,) * 3; s.corps = empty('kcorps', (0, 0, s.ZT), s.root); s.tete = empty('ktete', (0, 0, 0), s.corps)
        O = mat('k_o', MG, rough=.45, emit=MG, power=.42, grain=0); X = mat('k_x', '#7d4dff', rough=.5, emit='#7d4dff', power=.2, grain=0); L = mat('k_l', '#ffb3ec', rough=.5, emit='#ffb3ec', power=.25, grain=0); N = mat('k_n', '#06021a', rough=.6, grain=0); C = neon(CY, 1.5); W = neon('#ffffff', 1.6)
        # la tête : façade violette en retrait, contour magenta, arrière arrondi
        A = motif(KIBI, 'O'); B = motif(KIBI, 'X'); LL = motif(KIBI, 'L'); D = 7; hz = (len(KIBI) - 1) / 2; oreille = lambda z: z > hz - 2.5
        cubes('kx', [(x, -.55, z) for x, z in B], c, X, s.tete); cubes('kd', [(x, D - 1 + .55 - 1, z) for x, z in B], c, mat('k_d', '#6a3be6', rough=.5, emit='#6a3be6', power=.15, grain=0), s.tete)
        cubes('ko', [(x, y, z) for x, z in A for y in (range(0, 3) if oreille(z) else range(0, D - 1))], c, O, s.tete); cubes('kl', [(x, y, z) for x, z in LL for y in (.35, 1.35, 2.35)], c, L, s.tete)
        cubes('kt', [(x, y, hz - 2) for x in range(-2, 3) for y in range(3, D - 1)] + [(x, y, hz - 2) for x in (-3, 3) for y in range(3, D - 1)], c, O, s.tete)
        yf = -1.12 * c; s.yf = yf
        # les yeux : petits écrans noirs avec dessins qui changent
        s.yeux, s.pup = [], []; q = c / 2; s.dess = []
        for sg in (-1, 1):
            e = empty('oeil', (sg * 2.5 * c, yf, .45 * c), s.tete); s.yeux.append(e); cubes('on', [(0, 0, 0)], c * 3.1, N, e, jeu=.0, bis=.04, prof=.1); d = {}
            rond = ['.OOOO.', 'OOOOOO', 'OOOOOO', 'OOOOOO', 'OOOOOO', '.OOOO.']; g = empty('ov', (0, -.03, 0), e); pixels('o', rond, 'O', q, C, g, ep=.3)
            p = empty('pup', (0, -.012, 0), g); pixels('p', ['XX', 'XX', 'XX'], 'X', q, N, p, (0, 0, 0), ep=.3, jeu=0); pixels('pw', ['W.', '..', '..'], 'W', q, W, p, (0, -.006, 0), ep=.3); s.pup.append(p); d['ouverts'] = g
            g = empty('of', (0, -.03, 0), e); pixels('o', ['O.....', 'OOO...', 'OOOOO.', 'OOOOOO', 'OOOOOO', '.OOOO.'] if sg < 0 else ['.....O', '...OOO', '.OOOOO', 'OOOOOO', 'OOOOOO', '.OOOO.'], 'O', q, C, g, ep=.3); pixels('p', ['XX', 'XX'], 'X', q, N, g, (-sg * q * .5, -.012, -q * .5), ep=.3, jeu=0); d['fache'] = g
            g = empty('op', (0, -.03, 0), e); pixels('o', rond, 'O', q, C, g, ep=.3); pixels('p', ['XX', 'XX'], 'X', q * .8, N, g, (0, -.012, 0), ep=.3, jeu=0); d['peur'] = g
            for n in ('joie', 'clos'): g = empty('oj', (0, -.03, 0), e); pixels('o', YEUX[n], 'O', q, C, g, ep=.3); d[n] = g
            s.dess.append(d)
        pixels('nez', ['NN'], 'N', c, neon('#ff8ae0', 1.2), s.tete, (0, yf - .012, -1.45 * c), ep=.35)
        s.bouches = {}
        for n, r in BOUCHES.items():
            g = empty('kb', (0, yf - .004, -2.75 * c), s.tete); pixels('b', r, 'X', c * .52, N, g, ep=.3, jeu=0); s.bouches[n] = g
            if n == 'rire': pixels('l', r, 'R', c * .52, neon('#ff8ae0', .9), g, (0, -.002, 0), ep=.3, jeu=0)
        for sg in (-1, 1): [box('moust', (.3, .018, .026), (sg * (6 * c + .15), -.02, -.9 * c - i * .13), O, s.tete, r=0, rot=(0, sg * (i - .5) * .22, 0)) for i in (0, 1)]
        # pattes flottantes et queue articulée
        s.pattes = []
        for sg in (-1, 1):
            p = empty('patte', (sg * .74, -.2, -.72), s.corps); s.pattes.append(p); cubes('p', [(x, y, z) for x in (-1, 0, 1) for y in (0, 1) for z in (-1, 0, 1) if z > -1 or x == 0 or y == 0], c * .78, O, p, jeu=.02); cubes('pd', [(-2.1, -1.55, 1.7), (0, -1.55, 2.1), (2.1, -1.55, 1.7), (-.5, -1.55, -.4), (.5, -1.55, -.4), (-.5, -1.55, -1.4), (.5, -1.55, -1.4)], c * .4, L, p, jeu=0)
        s.queue = []; q0 = s.corps
        for i in range(8):
            e = empty('q', (.3, .5, -.5) if i == 0 else (c * .98, 0, 0), q0, (0, .25 if i == 0 else -.3, 0)); cubes('qc', [(0, 0, 0)], c * (1.25 if i > 5 else 1.05), X if i > 5 else O, e, jeu=0); s.queue.append(e); q0 = e
        # le projecteur et sa lumière
        J = s.proj = empty('proj', (0, .1, .1), s.root); T = mat('k_tole', '#2a1f55', rough=.35, metal=.6, grain=0); lathe('pj', [(0, -.06), (.2, -.06), (.3, 0), (.27, .05), (.16, .07), (0, .07)], T, parent=J); tube('pj1', [(.285 * math.cos(2 * PI * i / 32), .285 * math.sin(2 * PI * i / 32), .012) for i in range(32)], .016, C, J, closed=True); cyl('pj2', .13, .02, (0, 0, .075), neon('#b8f6ff', 2.2), J)
        s.cone = lathe('cone', [(.12, 0), (.52, .72)], faisceau(), parent=J, loc=(0, 0, .09)); s.cone.visible_shadow = False; s.lum = point('klum', (0, -.1, .45), 26, CY, .25, s.root)
        # images fantômes du signal qui grésille
        s.fant = []
        for sg, co in ((-1, CY), (1, MG)): g = pixels('fant', KIBI, 'OLX', c, neon(co, .9), s.corps, (sg * .13, .18, sg * .03), ep=.3); s.fant.append(g); visible(g, 0, False)
        s.yeux_(0, 'ouverts'); s.bouche(0, 'sourire')

    # ------------------------------------------------ expressions
    def bouche(s, f, n): [visible(g, f, m == n) for m, g in s.bouches.items()]

    def yeux_(s, f, n): s.reg = getattr(s, 'reg', []) + [(f, n)]; [visible(g, f, m == n) for d in s.dess for m, g in d.items()]

    def mine(s, f, yeux, bouche): s.yeux_(f, yeux); s.bouche(f, bouche)

    def clin(s, f):
        n = [m for g, m in sorted(s.reg, key=lambda t: t[0]) if g <= f][-1]
        if n in ('ouverts', 'fache', 'peur'): [visible(g, f, m == 'clos') for d in s.dess for m, g in d.items()]; [visible(g, f + 3, m == n) for d in s.dess for m, g in d.items()]

    def regard(s, f, x=0., z=0.):
        """x, z en petits pixels (-2 à 2) : le regard saute de pixel en pixel."""
        [key(p, 'location', f, (x * s.c / 2, -.012, z * s.c / 2), 'CONSTANT') for p in s.pup]

    def pose_tete(s, f, rx=0., ry=0., rz=0., interp='SINE', ease='EASE_IN_OUT'): key(s.tete, 'rotation_euler', f, (rx, ry, rz), interp, ease)

    def pattes_(s, f, g=None, d=None, interp='SINE', ease='EASE_IN_OUT'):
        """g, d : (écart sur le côté, avant, hauteur, rotation) ; repos = (.74, .2, -.72, 0)."""
        for p, v, sg in ((s.pattes[0], g, -1), (s.pattes[1], d, 1)):
            if v is None: continue
            key(p, 'location', f, (sg * v[0], -v[1], v[2]), interp, ease); key(p, 'rotation_euler', f, (0, sg * (v[3] if len(v) > 3 else 0), 0), interp, ease)

    def grezille(s, f, n=4):
        """Le signal saute : images fantômes et tête qui se décale."""
        for g in s.fant: visible(g, f, True); visible(g, f + n, False)
        for i in range(n): key(s.corps, 'scale', f + i, ((1.1, 1, .92), (.95, 1, 1.05), (1.06, 1, .96))[i % 3], 'CONSTANT')
        key(s.corps, 'scale', f + n, (1, 1, 1), 'CONSTANT')

    def va(s, L, penche=.12):
        """L : (image, (x, y, z)) ; le chat se penche dans le sens du vol."""
        keys(s.root, 'location', [(f, p, 'SINE', 'EASE_IN_OUT') for f, p in L])
        for (a, p), (b, q) in zip(L, L[1:]):
            d = max(-1, min(1, (q[0] - p[0]) / 1.5)) * penche; key(s.root, 'rotation_euler', a, (0, 0, s.root.rotation_euler.z), 'SINE'); key(s.root, 'rotation_euler', (a + b) / 2, (0, d, s.root.rotation_euler.z), 'SINE'); key(s.root, 'rotation_euler', b, (0, 0, s.root.rotation_euler.z), 'SINE')

    def vit(s, fin, ph=0, grez=(), clins=None):
        """Flotte, remue la queue, cligne et grésille de temps en temps."""
        for i, f in enumerate(range(1 - ph, fin + 30, 22)): key(s.corps, 'location', f, (0, 0, s.ZT + (.045 if i % 2 else -.03)), 'SINE', 'EASE_IN_OUT')
        for j, q in enumerate(s.queue):
            b = q.rotation_euler.y
            for i, f in enumerate(range(1 - j * 3 - ph, fin + 30, 20)): key(q, 'rotation_euler', f, (0, b + (.13 if i % 2 else -.13), 0), 'SINE', 'EASE_IN_OUT')
        for f in (clins if clins is not None else range(24 + ph, fin, 58)): s.clin(f)
        for f in grez: s.grezille(f)


def faisceau():
    """Lumière du projecteur : bleutée en bas, elle s'efface vers le haut."""
    if 'faisc' in kit._M: return kit._M['faisc']
    m = bpy.data.materials.new('faisc'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Generated'], sp.inputs[0])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = 0, 1, .34, .03; nt.links.new(sp.outputs['Z'], r.inputs[0])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(CY), 1); e.inputs[1].default_value = 1.1; t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(x.outputs[0], o.inputs[0]); doux(m); kit._M['faisc'] = m; return m


# ================================================================ GL1TCH
GL = ['..RRRRRR..', '.RRRRRRRR.', 'RRRRRRRRRR', 'RRRRRRRRRR', 'RRRRRRRRRR', 'RRRRRRRRRR', '.RRRRRRRR.', '..RRRRRR..']


class Glitch:
    """Le virus : cubes rouges, deux ombres décalées cyan et magenta, quatre pattes, sourcils méchants."""

    def __init__(s, loc=(0, 0, 0), rz=0., k=1., plat=False):
        c = s.c = .1; s.k = k; s.root = empty('GL1TCH', loc, None, (0, 0, rz)); s.root.scale = (k,) * 3; s.corps = empty('gc', (0, 0, .62), s.root)
        R = mat('g_r', RD, rough=.45, emit=RD, power=.38, grain=0); K = mat('g_k', '#1a0016', rough=.6, grain=0); W = neon('#ffffff', 1.25); D = 1 if plat else 5; A = motif(GL, 'R'); hz = 3.5
        cubes('gr', [(x, y, z) for x, z in A for y in range(D) if y in (0, D - 1) or abs(x) > 2.4 or abs(z) > 2.4], c, R, s.corps)
        if not plat:
            F = [(x, z) for x, z in A if abs(x) < 3.6 and abs(z) < 2.6 or abs(x) < 4.6 and abs(z) < 1.6]; cubes('gf', [(x, -.5, z) for x, z in F], c, R, s.corps)
        yf = -.52 * c if plat else -1.02 * c; s.yf = yf; s.yeux, s.pup, s.sourc = [], [], []
        for sg in (-1, 1):
            e = empty('goeil', (sg * 2 * c, yf - .01, 1.1 * c), s.corps); s.yeux.append(e); cubes('ow', [(x, 0, z) for x in (-1, 0, 1) for z in (-1, 0, 1)], c * .78, W, e, jeu=0, bis=0, prof=.3); p = empty('gp', (0, -.02, -.02), e); cubes('ok', [(x, 0, z) for x in (-.5, .5) for z in (-.5, .5)], c * .62, K, p, jeu=0, bis=0, prof=.3); s.pup.append(p)
            b = box('gs', (.34, .06, .085), (sg * 2 * c, yf - .045, 2.55 * c), K, s.corps, r=0, rot=(0, -sg * .38, 0)); s.sourc.append(b)
        s.bouches = {}
        for n, r in {'rire': ['KKKKKKKKKK', 'KWWKWWKWWK', '.KKKKKKKK.', '..KWWKWWK.', '...KKKKK..'], 'grr': ['.KKKKKKKK.', 'KWWKWWKWWK', 'KWWKWWKWWK', '.KKKKKKKK.'], 'oh': ['...KKKK...', '...KKKK...', '...KKKK...', '...KKKK...'], 'plat': ['..........', '.KKKKKKKK.', '..........', '..........']}.items():
            g = empty('gb', (0, yf - .012, -1.6 * c), s.corps); pixels('b', r, 'K', c * .56, K, g, ep=.3, jeu=0); pixels('w', r, 'W', c * .56, W, g, (0, -.004, 0), ep=.3, jeu=0); s.bouches[n] = g
        s.pattes = []
        if not plat:
            for x in (-3, -1.1, 1.1, 3): e = empty('gpat', (x * c, .2, -4 * c), s.corps); cubes('gl', [(0, 0, -.4), (0, 0, -1.3)], c, R, e); s.pattes.append(e)
        s.omb = [pixels('go', GL + ['.R.R..R.R.'], 'R', c, neon(co, 1.1), s.corps, (sg * .11, .14 if plat else .3, -.05 + sg * .015), ep=.3) for sg, co in ((-1, CY), (1, MG))]
        for o in s.omb: o.visible_shadow = False
        s.bouche(0, 'rire')

    def bouche(s, f, n): [visible(g, f, m == n) for m, g in s.bouches.items()]

    def regard(s, f, x=0., z=0.): [key(p, 'location', f, (x * .045, -.02, z * .045 - .02), 'CONSTANT') for p in s.pup]

    def sourcils(s, f, a=.38, h=0.):
        d = 0 if f <= 1 else 7
        for b, sg in zip(s.sourc, (-1, 1)):
            if d: key(b, 'rotation_euler', f, tuple(b.rotation_euler), 'BACK', 'EASE_OUT'); key(b, 'location', f, tuple(b.location), 'BACK', 'EASE_OUT')
            key(b, 'rotation_euler', f + d, (0, -sg * a, 0), 'CONSTANT'); key(b, 'location', f + d, (b.location.x, b.location.y, 2.55 * s.c + h), 'CONSTANT')

    def saute(s, f0, f1, a, b, h=.7):
        """Bond de a à b avec écrasement."""
        a, b = Vector(a), Vector(b); k = s.k; f = f0
        while True:
            u = (f - f0) / (f1 - f0); key(s.root, 'location', f, a.lerp(b, u) + Vector((0, 0, 4 * h * u * (1 - u))), 'LINEAR')
            if f == f1: break
            f = min(f + 2, f1)
        keys(s.root, 'scale', [(f0 - 4, (k,) * 3, 'SINE'), (f0 - 1, (k * 1.15, k * 1.15, k * .75), 'SINE'), (f0 + 3, (k * .9, k * .9, k * 1.18), 'SINE'), (f1 - 1, (k,) * 3, 'SINE'), (f1 + 2, (k * 1.2, k * 1.2, k * .72), 'SINE'), (f1 + 7, (k,) * 3)])

    def rit(s, f0, f1):
        s.bouche(f0, 'rire')
        for i, f in enumerate(range(f0, f1, 4)): key(s.corps, 'rotation_euler', f, (-.08, .07 if i % 2 else -.07, 0), 'SINE'); key(s.corps, 'location', f, (0, 0, .62 + (.05 if i % 2 else 0)), 'SINE')
        key(s.corps, 'rotation_euler', f1, (0, 0, 0), 'SINE'); key(s.corps, 'location', f1, (0, 0, .62), 'SINE')

    def vit(s, fin, seed=3):
        """Ombres décalées qui sautillent, pattes qui trépignent."""
        rd = random.Random(seed); f = 1
        while f < fin:
            for o, sg in zip(s.omb, (-1, 1)): a = rd.choice((.08, .11, .11, .2)); key(o, 'location', f, (sg * a + rd.uniform(-.02, .02), o.location.y, -.05 + rd.uniform(-.05, .05)), 'CONSTANT')
            f += rd.randint(3, 9)
        for j, p in enumerate(s.pattes):
            for i, f in enumerate(range(1 - j * 2, fin + 10, 7)): key(p, 'scale', f, (1, 1, 1.0 if i % 2 else .7), 'SINE')


# ================================================================ LE ROBOT PIRATE
class Robot:
    """Petit char blindé : un écran avec la tête de GL1TCH, deux bras et une clé de pirate."""

    def __init__(s, loc=(0, 0, 0), rz=0., k=1.):
        s.root = empty('ROBOT', loc, None, (0, 0, rz)); s.root.scale = (k,) * 3; T = mat('r_t', '#241a4a', rough=.4, metal=.35, coat=.3, grain=0); U = mat('r_u', '#3b2b78', rough=.4, metal=.3, coat=.3, grain=0); K = mat('r_k', '#0d0820', rough=.7, grain=0); R = neon(RD, 2.0); s.corps = empty('rc', (0, 0, 0), s.root)
        s.roues = []
        for sg in (-1, 1):
            shape('chen', rrect(1.0, .36, .18), .2, K, s.root, (0, 0, .2), (PI / 2, 0, PI / 2), b=.02).location.x = sg * .48
            for y in (-.32, 0, .32): w = cyl('ro', .12, .06, (sg * .6, y, .2), U, s.root, 'X'); box('rb', (.02, .03, .2), (sg * .035, 0, 0), R, w, r=0); s.roues.append(w)
        box('r0', (.86, .74, .5), (0, 0, .62), T, s.corps, r=.09); box('r1', (.5, .04, .09), (0, -.375, .55), R, s.corps, r=.02); cyl('r2', .12, .16, (0, 0, .92), U, s.corps)
        s.tete = empty('rt', (0, 0, 1.36), s.corps); shape('r3', rrect(1.0, .84, .12), .5, T, s.tete, (0, .02, 0), b=.03); shape('r4', rrect(.88, .72, .08), .02, K, s.tete, (0, -.272, 0), b=.004)
        s.g = Glitch((0, -.3, -.38), 0, .62, plat=True); s.g.root.parent = s.tete; [setattr(p, 'scale', (1, 1, 1)) for p in s.g.pup]
        for sg in (-1, 1): tube('ra', [(sg * .3, .05, .42), (sg * .42, .05, .68)], .018, U, s.tete); ball('rb', .055, (sg * .42, .05, .7), R, s.tete)
        s.bras = []
        for sg in (-1, 1):
            e = empty('rep', (sg * .5, -.05, .74), s.corps); ball('re', .12, (0, 0, 0), U, e); cyl('ra1', .06, .4, (0, 0, -.22), T, e); c = empty('rco', (0, 0, -.44), e); ball('re2', .085, (0, 0, 0), U, c); cyl('ra2', .055, .3, (0, 0, -.18), T, c); m = empty('rma', (0, 0, -.38), c)
            box('rp', (.2, .14, .1), (0, 0, 0), U, m, r=.03); [box('rd', (.05, .12, .16), (q * .075, 0, -.11), R if q < 0 else U, m, r=.02) for q in (-1, 1)]; s.bras.append((e, c, m))

    def bras_pose(s, f, g=None, d=None, interp='SINE', ease='EASE_IN_OUT'):
        """g, d : (écart, avant, pli)."""
        for (e, c, _), v, sg in ((s.bras[0], g, 1), (s.bras[1], d, -1)):
            if v is None: continue
            key(e, 'rotation_euler', f, (-v[1], sg * v[0], 0), interp, ease); key(c, 'rotation_euler', f, (-v[2], 0, 0), interp, ease)

    def roule(s, f0, f1, a, b):
        keys(s.root, 'location', [(f0, a, 'SINE', 'EASE_IN_OUT'), (f1, b)]); t = (Vector(b) - Vector(a)).length / .12
        for w in s.roues: key(w, 'rotation_euler', f0, (0, 0, 0), 'SINE', 'EASE_IN_OUT'); key(w, 'rotation_euler', f1, (t, 0, 0))

    def vit(s, fin): s.g.vit(fin, 8); wiggle(s.corps, 'location', 2, .018, 5, phase=2)
