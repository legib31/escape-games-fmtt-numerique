"""Atelier de Mamie Ada : murs, plans punaisés, étagères, table à dessin, coffre, fusée, tableau de dessin."""
from kit import *
import kit
from decor_atelier import BOIS, pot, etabli
ENCRE = '#0b3954'


def punaise(k, loc, rz=0., e=1., P=None):
    """Plan bleu punaisé au mur. k : 0 pièce, 1 engrenage, 2 maison, 3 fusée."""
    o = empty('plan', loc, P, (0, rz, 0)); o.scale = (e,) * 3
    box('pp', (.78, .008, .58), (0, 0, 0), mat('papier_b', '#1f78b4', rough=.75, tint=.06), o, r=.002); W = mat('craie', '#e7f5ff', rough=.6, emit='#cfe8ff', power=.25); F = mat('craie2', '#5fa6d6', rough=.6)
    for i in range(1, 8): box('q', (.0025, .003, .57), (-.39 + i * .0975, -.005, 0), F, o, r=0)
    for i in range(1, 6): box('q', (.77, .003, .0025), (0, -.005, -.29 + i * .0967), F, o, r=0)
    T = lambda pts, r=.006, c=False: tube('tr', [(x, -.008, z) for x, z in pts], r, W, o, closed=c, smooth=False)
    C = lambda x, z, r, n=28: T([(x + r * math.cos(2 * PI * i / n), z + r * math.sin(2 * PI * i / n)) for i in range(n)], .005, True)
    if k == 0: T([(-.23, -.14), (.23, -.14), (.23, .14), (-.23, .14)], c=True); C(0, 0, .07); T([(-.29, 0), (.29, 0)], .0025); T([(0, -.2), (0, .2)], .0025)
    elif k == 1:
        pts = []
        for i in range(12):
            for d, r in ((-.09, .14), (-.05, .185), (.05, .185), (.09, .14)): a = 2 * PI * i / 12 + d * 1.4; pts.append((r * math.cos(a), r * math.sin(a)))
        T(pts, c=True); C(0, 0, .1); C(0, 0, .035)
    elif k == 2: T([(-.24, -.18), (.24, -.18), (.24, .18), (-.24, .18)], c=True); T([(-.24, 0), (0, 0), (0, .18)]); T([(.06, -.18), (.06, -.04)])
    else: T([(0, .22), (.075, .1), (.07, -.12), (-.07, -.12), (-.075, .1)], c=True); C(0, .05, .035); T([(.07, -.03), (.15, -.15), (.07, -.12)]); T([(-.07, -.03), (-.15, -.15), (-.07, -.12)])
    ball('pn', .02, (0, -.02, .255), mat('rouge', '#e3262b', rough=.28, coat=.8), o)
    return o


def lampe_studio(x, y, z=2.8, power=300, color='#ffdca8'):
    R = empty('lampe_s', (x, y, z)); L = mat('laiton', '#d9a53a', rough=.25, metal=1, tint=.08)
    cyl('fl', .01, 2, (0, 0, 1.12), mat('b_nuit', '#141a33'), R, b=0); lathe('ab', [(0, .2), (.05, .2), (.06, .15), (.16, .12), (.25, .02), (.28, -.09), (.265, -.09), (.235, .01), (.15, .1), (0, .12)], L, (0, 0, 0), R)
    m = glow('amps_%.1f' % x, color, 9); ball('amp', .075, (0, 0, -.02), m, R)
    return spot('ls_%.1f' % x, (0, 0, -.1), (0, 0, -3), power, 112, .8, color, .09, R), m, R


def studio(plans=True, table=True):
    """Le mur du fond est à y = 1,5 ; caméra côté -Y."""
    Y = 1.5; MU = mat('mur_s', '#2c93a8', rough=.8, tint=.18, scale=3, bump=.06); kit._M['mur_s'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25
    W = mat('chene', '#c98f55', **BOIS); W2 = mat('chene2', '#9a6636', **BOIS); LA = mat('laiton', '#d9a53a', rough=.25, metal=1, tint=.08)
    rd = random.Random(5); ms = [mat('par%d' % i, c, rough=.35, coat=.35, tint=.28, scale=5, bump=.06) for i, c in enumerate(('#a5683a', '#b5774a', '#945a30', '#ad7040'))]
    for i in range(-14, 15):          # parquet à chevrons
        for j in range(-20, 6):
            for sg in (0, 1): box('latte', (.62, .135, .03), (i * .46 + sg * .23, j * .27 * 1.0 + .0, -.015), ms[rd.randint(0, 3)], r=.004, seg=2, rot=(0, 0, .6 if sg else -.6)) if False else None
    for i in range(32):
        y = -7.6 + i * .29; off = rd.uniform(-1.3, 1.3)
        for j in range(-3, 4): box('latte', (2.58, .283, .04), (off + j * 2.6, y, -.02), ms[rd.randint(0, 3)], r=.005, seg=2)
    box('sous_sol', (11, 12, .02), (0, -3.5, -.05), mat('ombre_b', '#5e3c1e', rough=.8), r=0)
    box('mur', (11, .2, 3.9), (0, Y + .1, 1.95), MU, r=0)
    G = mat('quadr', '#56b3c6', rough=.8)
    for i in range(27): box('qv', (.006, .004, 3), (-5.2 + i * .4, Y - .001, 2.35), G, r=0)
    for i in range(7): box('qh', (11, .004, .006), (0, Y - .001, 1.05 + i * .4), G, r=0)
    box('lambris', (11, .06, .85), (0, Y - .03, .425), W2, r=.01); box('ciment', (11, .1, .06), (0, Y - .05, .87), W, r=.014)
    for i in range(24): box('rain', (.012, .01, .76), (-5.2 + i * .45, Y - .062, .42), mat('ombre_b', '#5e3c1e', rough=.8), r=0)
    for x in (-5.3, 5.3): box('mur_c', (.2, 12, 3.9), (x, -4, 1.95), MU, r=0)
    box('plafond', (11, 12, .1), (0, -4, 3.85), mat('plaf_s', '#e8d3b0', rough=.85), r=0); box('mur_av', (11, .2, 3.9), (0, -9.6, 1.95), mat('mur_ar', '#d9c3a0', rough=.9), r=0)
    for y in (-3.2, -.9, 1.2): box('poutre', (10.8, .2, .24), (0, y, 3.68), W2, r=.02)
    # fenêtre ronde
    F = empty('FENETRE', (3.15, Y - .02, 2.25)); c = bpy.data.materials.new('ciel_s'); c.use_nodes = True; nt = c.node_tree; nt.nodes.clear()
    co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Generated'], sp.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements; el[0].position = .1; el[0].color = (*lin('#ffe9c4'), 1); el[1].position = .9; el[1].color = (*lin('#7cc7f2'), 1)
    nt.links.new(sp.outputs['Z'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); em.name = 'E'; em.inputs['Strength'].default_value = 2.2; nt.links.new(r.outputs[0], em.inputs[0]); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0]); kit._M['ciel_s'] = c
    box('vitre_r', (1.2, .012, 1.2), (0, .012, 0), c, F, r=0); bpy.data.objects.remove(F.children[0]); lathe('vitre_r', [(0, 0), (.6, 0), (.6, .01), (0, .01)], c, (0, 0, 0), F, rot=(PI / 2, 0, 0))
    lathe('hublot', [(.57, 0), (.57, .07), (.6, .09), (.68, .09), (.71, .06), (.71, 0)], LA, (0, 0, 0), F, rot=(PI / 2, 0, 0), seg=64)
    for a in (0, PI / 2): box('croisee', (1.16, .04, .035), (0, -.03, 0), LA, F, r=.006, rot=(0, a, 0))
    # étagère : livres et rouleaux de plans
    for z in (1.5, 2.2): box('etag', (1.7, .32, .05), (-3.35, Y - .18, z), W, r=.01)
    for x in (-4.05, -2.65): box('eqs', (.05, .28, .72), (x, Y - .16, 1.87), W2, r=.008)
    x = -4.1; i = 0; cols = ('#c8402f', '#e8a92d', '#2f7d5b', '#e9dcc3', '#2a5fa8', '#8a4b9c')
    while x < -3.15: w = rd.uniform(.06, .11); h = rd.uniform(.34, .5); box('livre', (w * .92, .22, h), (x + w / 2, Y - .18, 1.526 + h / 2), mat('lv%d' % (i % 6), cols[i % 6], rough=.6, tint=.1), r=.008); box('dos', (w * .5, .004, .03), (x + w / 2, Y - .292, 1.526 + h * .75), LA, r=0); x += w; i += 1
    globe = empty('globe', (-2.85, Y - .2, 1.72)); ball('gl', .16, (0, 0, .04), mat('mer', '#3aa0d8', rough=.3, coat=.8, tint=.5, scale=3), globe); tube('gl2', [(.19 * math.cos(math.radians(a)), 0, .04 + .19 * math.sin(math.radians(a))) for a in range(-100, 81, 12)], .012, LA, globe); cyl('gl3', .09, .03, (0, 0, -.18), LA, globe, b=.008); cyl('gl4', .014, .06, (0, 0, -.15), LA, globe, b=0)
    for i in range(6): cyl('rouleau', .055, 1.0, (-3.95 + i * .13 + (.065 if i > 3 else 0) - (.52 if i > 3 else 0), Y - .2, 2.28 + (.095 if i > 3 else 0)), mat('papier_r%d' % (i % 2), ('#f2ead6', '#8cc4e6')[i % 2], rough=.8), None, 'Y', b=.004).scale = (1, 1, .3)
    # horloge à engrenages
    H = empty('horloge', (-1.85, Y - .05, 2.55)); lathe('ho', [(0, 0), (.27, 0), (.27, .05), (.3, .07), (.34, .05), (.34, 0)], LA, (0, 0, 0), H, rot=(PI / 2, 0, 0)); lathe('ho2', [(0, .02), (.268, .02), (.268, .03), (0, .03)], mat('cadran', '#fbf3df', rough=.6), (0, 0, 0), H, rot=(PI / 2, 0, 0))
    for k in range(12): a = 2 * PI * k / 12; box('hh', (.014, .006, .045 if k % 3 == 0 else .025), (.225 * math.sin(a), -.034, .225 * math.cos(a)), mat('encre_s', ENCRE), H, r=0, rot=(0, a, 0))
    for a, l, w in ((-PI / 2, .13, .02), (0, .19, .014)): e = empty('aig', (0, -.04, 0), H, (0, a, 0)); box('ai', (w, .008, l), (0, 0, l / 2 - .02), mat('encre_s', ENCRE), e, r=.003)
    if plans:
        for k, x, z, a, e in ((0, -.95, 2.4, -.06, .95), (3, .05, 2.45, .04, 1.05), (1, 1.05, 2.38, -.03, .95), (2, 1.95, 2.5, .06, .85), (1, 4.35, 1.75, .05, .9)): punaise(k, (x, Y - .012, z), a, e)
    if table:      # table à dessin au fond à droite
        D = empty('table_d', (3.3, .55, 0)); box('td', (1.5, .05, .95), (0, 0, 1.0), W, D, r=.012, rot=(-1.05, 0, 0)); box('td2', (1.1, .012, .7), (0, -.028, 1.015), mat('papier_t', '#eef6fb', rough=.8), D, r=.002, rot=(-1.05, 0, 0))
        for x in (-.55, .55):
            for s_ in (-1, 1): box('pi', (.06, .06, 1.06), (x, s_ * .17, .47), W2, D, r=.01, rot=(s_ * .33, 0, 0))
        box('tr', (1.1, .05, .06), (0, 0, .35), W2, D, r=.01); box('regle_t', (1.35, .02, .07), (0, -.06, .93), mat('regle_j', '#ffd84a', rough=.35, coat=.5), D, r=.004, rot=(-1.05, 0, 0))
    pot('#2a8cff', (-4.4, 1.05, 0), k=1.3)


# ---------------------------------------------------------------- coffre et fusée
def coffre(loc=(0, 0, 0), k=1., lettres='?????', rot=0.):
    """Coffre de Mamie Ada. Renvoie (objet, couvercle, [rouleaux], serrure)."""
    o = empty('COFFRE', loc, rot=(0, 0, rot)); o.scale = (k,) * 3
    W = mat('coffre_b', '#9a5f2c', rough=.5, tint=.3, scale=6, bump=.12, coat=.3); W2 = mat('coffre_b2', '#b8763a', rough=.5, tint=.3, scale=6, bump=.12, coat=.3); L = mat('laiton', '#d9a53a', rough=.25, metal=1, tint=.08); N = mat('b_nuit', '#141a33')
    for i in range(4): box('pl_a', (1.3, .05, .148), (0, -.36, .085 + i * .152), W if i % 2 else W2, o, r=.012); box('pl_r', (1.3, .05, .148), (0, .36, .085 + i * .152), W, o, r=.012)
    for x in (-.63, .63): box('pl_c', (.05, .72, .61), (x, 0, .315), W, o, r=.012)
    box('fond', (1.24, .7, .04), (0, 0, .03), W, o, r=.004)
    for x in (-.47, .47): box('band', (.1, .025, .62), (x, -.392, .312), L, o, r=.006)
    for x in (-.625, .625):
        for z in (.06, .57): box('coin', (.1, .06, .1), (x, -.37, z), L, o, r=.015)
    cv = empty('cv_coffre', (0, .37, .625), o); R = .375
    arc = [(R * math.cos(math.radians(a)), .02 + R * .78 * math.sin(math.radians(a))) for a in range(0, 181, 12)]; inn = [((R - .045) * math.cos(math.radians(a)), .02 + (R * .78 - .045) * math.sin(math.radians(a))) for a in range(180, -1, -12)]
    shape('cvb', arc + inn, 1.22, W2, cv, (0, -.37, 0), (PI / 2, 0, PI / 2), b=.008)
    for x in (-.61, .61): shape('cvc', arc, .05, W, cv, (x, -.37, 0), (PI / 2, 0, PI / 2), b=.008)
    ao = [((R + .02) * math.cos(math.radians(a)), .02 + (R * .78 + .02) * math.sin(math.radians(a))) for a in range(0, 181, 12)]
    for x in (-.47, .47): shape('cvl', ao + inn, .1, L, cv, (x, -.37, 0), (PI / 2, 0, PI / 2), b=.004)
    box('cvr', (1.32, .8, .045), (0, -.37, .012), W, cv, r=.01) if False else None
    S = empty('serrure', (0, -.41, .37), o); box('se', (.74, .06, .24), (0, 0, 0), mat('fonte', '#3a4250', rough=.35, metal=.7), S, r=.03); shape('se2', [rrect(.76, .26, .04), rrect(.7, .2, .03)], .075, L, S, b=.004)
    RL = []
    for i, c in enumerate(lettres):
        q = empty('roul', (-.27 + i * .135, -.012, 0), S); lathe('ro', [(0, -.055), (.075, -.055), (.082, -.045), (.082, .045), (.075, .055), (0, .055)], mat('ivoire', '#fff3cf', rough=.4, coat=.5), (0, 0, 0), q, rot=(0, PI / 2, 0))
        for j in range(5):
            a = j * 2 * PI / 5; z = empty('rl', (0, 0, 0), q, (a, 0, 0)); text('rt', c if j == 0 else '?KEOTU'[(i * 2 + j) % 6], .105, mat('encre_s', ENCRE, rough=.6), (0, -.0835, 0), z, depth=.0015)
        RL.append(q)
    return o, cv, RL, S


def roule(RL, f, tours=2, pas=5, d=26):
    """Les rouleaux du cadenas tournent puis s'arrêtent sur leur lettre."""
    for i, q in enumerate(RL): key(q, 'rotation_euler', f, (0, 0, 0), 'SINE', 'EASE_OUT') if f == 1 else None; keys(q, 'rotation_euler', [(f, (-2 * PI * tours, 0, 0), 'EXPO' if False else 'CUBIC', 'EASE_OUT'), (f + d + i * pas, (0, 0, 0))])


def fusee(P=None, k=1.):
    """Fusée jouet. Renvoie (objet, flamme)."""
    o = empty('FUSEE', (0, 0, 0), P); o.scale = (k,) * 3; W = mat('f_blanc', '#f7f9fb', rough=.25, coat=.9); R = mat('f_rouge', '#e8322f', rough=.25, coat=.9); L = mat('laiton', '#d9a53a')
    lathe('fu1', [(0, .0), (.13, .0), (.17, .1), (.195, .26), (.19, .42), (.155, .58)], W, (0, 0, 0), o); lathe('fu2', [(.156, .578), (.11, .69), (.05, .79), (.012, .84), (0, .845)], R, (0, 0, 0), o); lathe('fu3', [(.1, -.07), (.125, 0), (.0, 0)], mat('acier', '#aeb8c1'), (0, 0, 0), o); lathe('fu4', [(.186, .1), (.193, .12), (.186, .14)], R, (0, 0, 0), o); ball('fu5', .022, (0, 0, .86), L, o)
    for a in (0, 120, 240): q = empty('ail', (0, 0, 0), o, (0, 0, math.radians(a + 30))); shape('aileron', [(.14, .22), (.2, .2), (.34, .0), (.34, -.12), (.24, -.05), (.12, .0)], .03, R, q, b=.01)
    lathe('hu', [(.075, 0), (.075, .02), (.1, .025), (.105, 0)], L, (0, -.182, .38), o, rot=(PI / 2 - .02, 0, 0)); ball('hu2', .077, (0, -.18, .38), mat('verre_h', '#58c3ff', rough=.08, coat=1, emit='#2fa8ff', power=.4), o, (1, .25, 1))
    fl = empty('flamme', (0, 0, -.06), o); lathe('fl1', [(0, 0), (.085, -.02), (.1, -.1), (.06, -.26), (0, -.42)], glow('fl_o', '#ff5a08', 2.6), (0, 0, 0), fl); lathe('fl2', [(0, .01), (.055, -.01), (.06, -.07), (.03, -.18), (0, -.27)], glow('fl_j', '#ffc02a', 4), (0, -.03, 0), fl)
    return o, fl


# ---------------------------------------------------------------- dessin au tableau
def chevalet(x, y, z, w, h, titre=None, grille=.2):
    """Tableau de dessin : renvoie l'objet dont le repère (x, z) est le centre de la feuille."""
    T = empty('CHEVALET', (x, y, z)); W = mat('chene', '#c98f55', **BOIS); W2 = mat('chene2', '#9a6636', **BOIS); L = mat('laiton', '#d9a53a')
    box('ch0', (w + .16, .06, h + .16), (0, .05, 0), W, T, r=.02); box('ch1', (w, .02, h), (0, .008, 0), mat('feuille', '#fdfefe', rough=.75), T, r=.002); Q = mat('quadri', '#cfe6f5', rough=.8)
    n = int(w / grille); m = int(h / grille)
    for i in range(1, n + 1): box('cq', (.0035, .002, h - .02), (-w / 2 + i * w / (n + 1), -.0025, 0), Q, T, r=0)
    for i in range(1, m + 1): box('cq', (w - .02, .002, .0035), (0, -.0025, -h / 2 + i * h / (m + 1)), Q, T, r=0)
    for sx in (-1, 1):
        box('chp', (.09, .07, z + .02), (sx * (w / 2 - .25), .12, -z / 2), W2, T, r=.012); box('chb', (.12, .7, .06), (sx * (w / 2 - .25), .1, -z + .03), W2, T, r=.012)
        for sz in (-1, 1): box('pince_f', (.06, .03, .1), (sx * (w / 2 - .02), -.012, sz * (h / 2 - .02)), L, T, r=.01)
    box('chr', (w + .2, .14, .04), (0, -.02, -h / 2 - .1), W2, T, r=.01)
    return T


def ligne(P, a, b, ep, m, f=None, d=8, motif=None, y=-.006):
    """Trait de a à b sur la feuille P. motif : suite plein, vide, plein, vide… en mètres ; tracé de l'image f à f + d."""
    a, b = Vector((a[0], 0, a[1])), Vector((b[0], 0, b[1])); v = b - a; L = v.length; an = math.atan2(v.z, v.x)
    q = empty('trait', a + Vector((0, y, 0)), P, (0, -an, 0))
    if not motif:
        g = empty('tg', (0, 0, 0), q); box('tl', (L + ep * .9, .004, ep), (L / 2, 0, 0), m, g, r=0)
        if f is not None: keys(g, 'scale', [(f, (.001, 1, 1), 'LINEAR'), (f + d, (1, 1, 1))]); show(g.children[0], f, None)
        return
    x = 0; i = 0
    while x < L - 1e-4:
        l = min(motif[i % len(motif)], L - x)
        if i % 2 == 0:
            o = box('td', (l, .004, ep), (x + l / 2, 0, 0), m, q, r=0)
            if f is not None: show(o, round(f + d * x / L), None)
        x += l; i += 1


def fleche(P, p, ang, m, f=None, k=1., y=-.007):
    """Pointe de flèche de cote, pointe en p, tournée vers ang (radians)."""
    q = empty('fl', (p[0], y, p[1]), P, (0, -ang, 0)); o = shape('fp', [(0, 0), (-.075 * k, .026 * k), (-.075 * k, -.026 * k)], .003, m, q, b=0)
    if f is not None: show(o, f, None)


def cote(P, a, b, dec, m, f=None, val=None, taille=.12, ep=.008, rot=0.):
    """Ligne de cote parallèle à ab, décalée de dec ; attaches, flèches, valeur."""
    a, b = Vector(a), Vector(b); u = (b - a).normalized(); n = Vector((-u.y, u.x)); A, B = a + n * dec, b + n * dec; s = 1 if dec > 0 else -1
    for p, q in ((a + n * .03 * s, A + n * .05 * s), (b + n * .03 * s, B + n * .05 * s)): ligne(P, p, q, ep, m, f, 6)
    ligne(P, A + u * .03, B - u * .03, ep, m, None if f is None else f + 4, 8); an = math.atan2(u.y, u.x)
    fleche(P, B, an, m, None if f is None else f + 10); fleche(P, A, an + PI, m, None if f is None else f + 5)
    if val:
        c = (A + B) / 2 + n * .085 * (1 if rot == 0 else 1); o = text('val', val, taille, m, (c.x, -.008, c.y), P, rot=(PI / 2, -rot if rot else 0, 0), depth=.001)
        if f is not None: show(o, f + 10, None)
