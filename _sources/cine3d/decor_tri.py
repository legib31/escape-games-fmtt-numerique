"""Le centre de tri : hall, tapis roulant, bacs et objets à trier."""
import kit
from kit import *


# ---------------------------------------------------------------- objets
def bandeau(name, r, z0, z1, m, parent, amp=.02, n=2, ep=.0015, seg=72, ph=0.):
    vs, fs = [], []
    for i in range(seg):
        a = 2 * PI * i / seg
        w = amp * math.sin(n * a + ph)
        for z in (z0 + w, z1 + w):
            vs.append(((r + ep) * math.cos(a), (r + ep) * math.sin(a), z))
    for i in range(seg):
        k = (i + 1) % seg
        fs.append((2 * i, 2 * k, 2 * k + 1, 2 * i + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    return kit._obj(name, me, m, (0, 0, 0), (0, 0, 0), parent)


def canette(coul='#e3262b', nom='canette'):
    o = empty(nom)
    A = mat('alu', '#d5dbe0', rough=.22, metal=1, grain=.05)
    r = .095
    lathe('cn', [(0, -.145), (.06, -.145), (.07, -.15), (.08, -.14), (r, -.12), (r, .11), (.082, .145), (.078, .15), (.072, .145), (.07, .138), (0, .138)], A, (0, 0, 0), o)
    lathe('cn2', [(r + .0008, -.115), (r + .0008, .108)], mat('can' + coul, coul, rough=.25, coat=1, metal=.3), (0, 0, 0), o)
    bandeau('cn3', r + .001, -.035, .012, mat('blanc', '#f4fbf8'), o, .022, 2)
    ball('cn4', .02, (0, -.03, .141), A, o, (1, 1.5, .2))
    return o


def conserve(nom='conserve'):
    o = empty(nom)
    A = mat('ferblanc', '#c9d0d6', rough=.3, metal=1, grain=.08)
    r = .125
    p = [(0, -.13), (r - .008, -.13), (r + .004, -.137), (r + .004, -.125), (r, -.12)]
    p += [(r - (.004 if i % 2 else 0), -.11 + i * .0147) for i in range(16)]
    p += [(r, .12), (r + .004, .125), (r + .004, .137), (r - .008, .13), (0, .13)]
    lathe('cs', p, A, (0, 0, 0), o)
    lathe('cs2', [(r + .002, -.088), (r + .002, .088)], mat('etq', '#ffc21a', rough=.5), (0, 0, 0), o)
    bandeau('cs3', r + .002, .05, .088, mat('etq2', '#d62828', rough=.5), o, 0, 1)
    for a in range(0, 360, 60):
        x, y = math.cos(math.radians(a)), math.sin(math.radians(a))
        t = ball('tomate', .032, (x * (r - .016), y * (r - .016), -.022), mat('tomate', '#e63323', rough=.3, coat=.8), o, (1, 1, .9), seg=20)
        ball('queue', .011, (x * (r + .002), y * (r + .002), .01), mat('feuille', '#2f9e44'), o, (1.4, 1.4, .5), seg=12)
    return o


def pet(coul='#35c25a', bouchon='#1fa24a', nom='pet'):
    o = empty(nom)
    r = .092
    p = [(0, -.2), (.05, -.2), (.075, -.21), (r, -.19)]
    p += [(r - (.007 if i % 2 else 0), -.17 + i * .02) for i in range(5)]
    p += [(r, -.06), (r, .05), (r - .006, .06), (r, .075), (.08, .12), (.05, .17), (.032, .19), (.03, .225)]
    m = mat('pet' + coul, coul, rough=.08, trans=.82, ior=1.25, coat=.6)
    b = lathe('pt', p, m, (0, 0, 0), o)
    s = b.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .004
    cyl('bch', .038, .04, (0, 0, .235), mat('bch' + bouchon, bouchon, rough=.4), o, b=.006)
    lathe('etp', [(r + .002, -.052), (r + .002, .044)], mat('blanc', '#f4fbf8'), (0, 0, 0), o)
    bandeau('etp2', r + .002, -.02, .012, mat('etp' + bouchon, bouchon, rough=.5), o, .012, 3, .002)
    return o


def bocal(nom='bocal'):
    o = empty(nom)
    m = mat('verre', '#e3f6ff', rough=.02, trans=1, ior=1.42)
    r = .115
    b = lathe('bc', [(0, -.15), (.09, -.15), (r, -.13), (r, .06), (.1, .1), (.085, .115), (.085, .14)], m, (0, 0, 0), o)
    s = b.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .009
    cyl('cv', .093, .04, (0, 0, .15), mat('couv', '#e8edf0', rough=.25, metal=.9), o, b=.008)
    return o


def carton(nom='carton', t=(.36, .3, .26)):
    o = empty(nom)
    K = mat('kraft', '#c98f55', rough=.85, bump=.15, tint=.12)
    box('ct', t, (0, 0, 0), K, o, r=.008)
    box('ct2', (t[0] + .003, .055, t[2] + .003), (0, 0, 0), mat('scotch', '#ecd3a0', rough=.25, coat=.6), o, r=.006)
    box('ct3', (.004, t[1] * .5, t[2] * .4), (t[0] / 2, 0, 0), mat('etc', '#f4f1ea', rough=.7), o, r=.001)
    box('ct4', (.1, .004, .07), (-t[0] * .22, -t[1] / 2, .03), mat('etc', '#f4f1ea'), o, r=.001)
    return o


def cereales(nom='cereales'):
    o = empty(nom)
    box('cr', (.22, .08, .32), (0, 0, 0), mat('crj', '#ffb21a', rough=.45, coat=.4), o, r=.006)
    shape('cr2', oval(.075, .05), .004, mat('blanc', '#f4fbf8'), o, (0, -.042, -.05), b=.001)
    text('cr3', 'MIAM', .07, mat('etq2', '#d62828'), (0, -.043, .09), o, depth=.002)
    return o


# ---------------------------------------------------------------- mobilier
def bac(lab, coul, loc, rz=0., w=.98, d=.8, h=.92, nom=None):
    """Grand bac de tri ouvert, sur roulettes."""
    R = empty('BAC_' + (nom or lab), loc, rot=(0, 0, rz))
    m = mat('bac' + coul, coul, rough=.42, coat=.35, tint=.1)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = 1 if v.co.z > 0 else .84
        v.co = Vector((v.co.x * w * k, v.co.y * d * k, (v.co.z + .5) * h + .1))
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > .9], context='FACES')
    me = bpy.data.meshes.new('cuve')
    bm.to_mesh(me); bm.free()
    o = kit._obj('cuve', me, m, (0, 0, 0), (0, 0, 0), R)
    s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .035
    bevel(o, .02)
    z = h + .1
    pts = [(-w / 2, -d / 2, z), (w / 2, -d / 2, z), (w / 2, d / 2, z), (-w / 2, d / 2, z)]
    tube('rebord', pts, .035, m, R, closed=True, smooth=False)
    a = math.atan2(d * .08, h)
    yf = lambda zz: -(d / 2) * (.84 + .16 * (zz - .1) / h)
    for x in (-w * .36, w * .36):
        box('nerv', (.05, .03, h * .78), (x, yf(.52) - .01, .52), m, R, r=.012, rot=(a, 0, 0))
    box('etiquette', (w * .74, .016, .27), (0, yf(.62) - .012, .62), mat('blanc', '#f4fbf8'), R, r=.02, rot=(a, 0, 0))
    text('mot', lab, .2 if len(lab) < 8 else .115, mat('encre', '#141a1e', rough=.6), (0, yf(.62) - .024, .62), R, rot=(PI / 2 + a, 0, 0), depth=.003)
    for x in (-1, 1):
        for y in (-1, 1):
            cyl('roul', .06, .045, (x * w * .34, y * d * .32, .06), mat('caout', '#121416'), R, 'X', b=.012, seg=24)
    return R


def tapis(x0, x1, y, h=.8, lg=.74, v=.55, f1=600):
    """Tapis roulant qui avance vers -X."""
    R = empty('TAPIS', (0, y, 0))
    L, c = x1 - x0, (x0 + x1) / 2
    N, A = mat('noir', '#22272d'), mat('acier', '#aeb8c1')
    C = mat('courroie', '#1c2024', rough=.62, bump=.25, scale=16)
    J = mat('rail', '#ff8a00', rough=.35, coat=.6, tint=.08)
    box('bande', (L, lg, .07), (c, 0, h - .04), C, R, r=.034)
    for yy in (-1, 1):
        box('rail', (L + .1, .06, .16), (c, yy * (lg / 2 + .035), h - .055), J, R, r=.02)
        n = int(L / .5)
        for i in range(n + 1):
            cyl('axe', .028, .03, (x0 + .1 + i * (L - .2) / n, yy * (lg / 2 + .07), h - .055), A, R, 'Y', seg=6, b=.004)
    # tasseaux : font voir l'avancée
    pas = .42
    n = int(L / pas) - 1
    T = empty('tasseaux', (0, 0, 0), R)
    t = box('tasseau', (.03, lg - .06, .014), (x0 + pas * 1.1, 0, h), mat('tasseau', '#3b434b', rough=.6), T, r=.005)
    ar = t.modifiers.new('rep', 'ARRAY')
    ar.count = n
    ar.use_relative_offset = False
    ar.use_constant_offset = True
    ar.constant_offset_displace = (pas, 0, 0)
    key(T, 'location', 1, pas, 'LINEAR', idx=0)
    key(T, 'location', 1 + pas / v * FPS, 0, 'LINEAR', idx=0)
    fcurves(T.animation_data.action)[0].modifiers.new('CYCLES')
    for x in (x0 + .5, c, x1 - .5):
        for yy in (-1, 1):
            box('pied', (.09, .07, h - .12), (x, yy * lg * .4, (h - .12) / 2), N, R, r=.012)
            box('semelle', (.2, .14, .03), (x, yy * lg * .4, .015), A, R, r=.008)
        box('trav', (.06, lg * .8, .06), (x, 0, .22), N, R, r=.01)
    cyl('tambour', .06, lg + .02, (x0, 0, h - .045), A, R, 'Y', b=.008)
    box('moteur', (.34, .26, .28), (x0 + .55, -lg / 2 - .16, .42), J, R, r=.04)
    cyl('moteur2', .1, .16, (x0 + .55, -lg / 2 - .34, .42), N, R, 'Y', b=.02)
    return R


def balle(loc, s=1., genre='carton', rz=0., seed=1):
    """Balle de déchets compressés, cerclée."""
    R = empty('balle', loc, rot=(0, 0, rz))
    rd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=22, use_grid_fill=True)
    for v in bm.verts:
        v.co = Vector((v.co.x * 1.15 * s, v.co.y * .85 * s, v.co.z * .8 * s))
    me = bpy.data.meshes.new('balle')
    bm.to_mesh(me); bm.free()
    nm = 'balle_' + genre
    if nm not in kit._M:
        m = mat(nm, {'carton': '#b98350', 'pet': '#6fb7d8', 'alu': '#c4ccd2'}[genre], rough=.7 if genre == 'carton' else .3, metal=.8 if genre == 'alu' else 0, grain=0)
        nt = m.node_tree; b = nt.nodes['Principled BSDF']
        co = nt.nodes.new('ShaderNodeTexCoord'); vo = nt.nodes.new('ShaderNodeTexVoronoi')
        vo.inputs['Scale'].default_value = 9
        sc = nt.nodes.new('ShaderNodeMapping'); sc.inputs['Scale'].default_value = (1, 1, 3 if genre == 'carton' else 1.4)
        nt.links.new(co.outputs['Object'], sc.inputs[0]); nt.links.new(sc.outputs[0], vo.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB')
        pal = {'carton': ['#8f5f36', '#c08a55', '#dcb27a', '#a5703f'], 'pet': ['#3f8fc0', '#a9dcef', '#4fbf8a', '#e9f6fb'], 'alu': ['#9aa4ab', '#d9e0e4', '#c0392b', '#e8edf0']}[genre]
        el = r.color_ramp.elements
        r.color_ramp.interpolation = 'CONSTANT'
        el[0].color = (*lin(pal[0]), 1); el[1].position = .3; el[1].color = (*lin(pal[1]), 1)
        for p, c in ((.55, pal[2]), (.78, pal[3])):
            e = el.new(p); e.color = (*lin(c), 1)
        sp = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(vo.outputs['Color'], sp.inputs[0]); nt.links.new(sp.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .05; bp.inputs['Strength'].default_value = .7
        nt.links.new(vo.outputs['Distance'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    o = kit._obj('balle', me, mat(nm), (0, 0, .4 * s), (0, 0, 0), R, sharp=180)
    tx = bpy.data.textures.new('fr%d' % seed, 'CLOUDS'); tx.noise_scale = .16
    d = o.modifiers.new('froisse', 'DISPLACE'); d.texture = tx; d.strength = .1 * s; d.texture_coords = 'GLOBAL'
    for x in (-.32, 0, .32):
        box('sangle', (.035 * s, .9 * s, .85 * s), (x * s, 0, .4 * s), mat('sangle', '#15181b', rough=.5), R, r=.01)
    return R


# ---------------------------------------------------------------- hall
def hall():
    mur = mat('mur', '#2f7f73', rough=.7, tint=.25, scale=3, bump=.08)
    kit._M['mur'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .3
    bas = mat('bardage', '#1c5a51', rough=.55, tint=.2, scale=4)
    poutre = mat('poutre', '#2a3338', rough=.5, metal=.6, tint=.2)
    N = mat('noir', '#22272d')
    # sol en béton ciré
    sol = mat('beton', '#7d858b', rough=.34, grain=.2, tint=.28, scale=1.1, bump=.05)
    box('sol', (34, 26, .1), (0, 0, -.05), sol, r=0)
    JL = mat('ligne', '#f5b400', rough=.6, tint=.25, scale=6)
    box('ligne1', (20, .1, .004), (2, -2.35, .002), JL, r=0)
    box('ligne2', (.1, 7, .004), (-4.6, 1.1, .002), JL, r=0)
    lathe('rond', [(1.5, 0), (1.5, .004), (1.62, .004), (1.62, 0)], JL, (0, .9, 0), seg=96)
    # mur du fond, percé de grandes fenêtres
    Y = 7.2
    box('soubassement', (34, .3, 1.9), (0, Y, .95), bas, r=.02)
    for i in range(68):
        box('tole', (.16, .06, 1.7), (-16.8 + i * .5, Y - .17, .95), bas, r=.02, seg=2)
    box('linteau', (34, .3, 2.2), (0, Y, 7.1), mur, r=.02)
    for i in range(8):
        x = -15.75 + i * 4.5
        box('trumeau', (.75, .34, 4.4), (x, Y, 3.9), mur, r=.02)
        if i < 7:
            xc = x + 2.25
            for k in range(1, 4):
                box('menV', (.06, .09, 4.2), (xc - 1.875 + k * .9375, Y, 3.95), poutre, r=.01, seg=2)
            for z in (2.7, 3.55, 4.4, 5.25):
                box('menH', (3.75, .09, .06), (xc, Y, z), poutre, r=.01, seg=2)
            box('appui', (3.9, .5, .1), (xc, Y - .08, 1.93), poutre, r=.02)
    # dehors : ciel du matin
    ciel = bpy.data.materials.new('ciel'); ciel.use_nodes = True
    nt = ciel.node_tree; nt.nodes.clear()
    co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(co.outputs['Generated'], sp.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position = .18; el[0].color = (*lin('#ffb56b'), 1)
    el[1].position = .8; el[1].color = (*lin('#7fb8e6'), 1)
    e = el.new(.42); e.color = (*lin('#ffe3b8'), 1)
    nt.links.new(sp.outputs['Z'], r.inputs[0])
    em = nt.nodes.new('ShaderNodeEmission'); em.name = 'E'; em.inputs['Strength'].default_value = 1.9
    nt.links.new(r.outputs[0], em.inputs[0])
    ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0])
    box('ciel', (60, .1, 16), (0, 16, 5), ciel, r=0)
    # murs de côté, toit
    for x in (-15.5, 15.5):
        box('mur_c', (.3, 26, 9), (x, 0, 4.2), mur, r=0)
    box('toit', (34, 26, .2), (0, 0, 8.3), mat('toit', '#16282a', rough=.8), r=0)
    box('mur_avant', (34, .3, 9), (0, -13, 4.2), mur, r=0)
    # charpente
    for y in (-5, -.5, 4.4):
        box('ferme1', (32, .16, .2), (0, y, 7.5), poutre, r=.01)
        box('ferme2', (32, .16, .16), (0, y, 6.5), poutre, r=.01)
        for i in range(26):
            tube('diag', [(-15.6 + i * 1.2, y, 6.5), (-15 + i * 1.2, y, 7.5), (-14.4 + i * 1.2, y, 6.5)], .035, poutre, smooth=False)
    for x in (-6.3, 7.2):
        for y in (4.4,):
            box('pot_a', (.4, .07, 7.6), (x, y - .17, 3.8), poutre, r=.01)
            box('pot_b', (.4, .07, 7.6), (x, y + .17, 3.8), poutre, r=.01)
            box('pot_c', (.07, .3, 7.6), (x, y, 3.8), poutre, r=.01)
            box('pot_d', (.62, .62, .9), (x, y, .45), stripes('danger', '#ffc400', '#15181b', freq=3.4), r=.03)
    # tuyaux et gaine d'air
    cuiv = mat('tuyau', '#c4622d', rough=.3, metal=.9, tint=.15)
    for z, rr, m in ((6.05, .09, cuiv), (5.8, .06, mat('tuyau2', '#d7dee2', rough=.4, metal=.6))):
        cyl('tuy', rr, 32, (0, Y - .4, z), m, None, 'X', b=0)
        for i in range(12):
            cyl('bride', rr + .03, .06, (-14 + i * 2.6, Y - .4, z), poutre, None, 'X', b=.008)
    lathe('gaine_air', [(.42, -15), (.42, 15)], mat('gaine', '#8f9aa2', rough=.35, metal=.9, tint=.12), (0, 2.2, 6.9), rot=(0, PI / 2, 0))
    for i in range(16):
        lathe('gaine_j', [(.45, -.03), (.45, .03)], poutre, (-14 + i * 1.9, 2.2, 6.9), rot=(0, PI / 2, 0))
    # passerelle au fond
    box('passerelle', (9, 1.1, .1), (9.5, 5.9, 3.1), poutre, r=.01)
    for i in range(10):
        box('gc', (.04, .04, 1), (5.1 + i, 5.38, 3.6), JL, r=.008, seg=2)
    for z in (3.65, 4.1):
        cyl('gcl', .03, 9, (9.5, 5.38, z), JL, None, 'X', b=0)
    # armoire électrique
    box('armoire', (1.3, .5, 2.1), (4.4, 6.5, 1.05), mat('armoire', '#5b6b73', rough=.4, coat=.3, tint=.1), r=.03)
    box('arm_e', (.6, .03, .4), (4.4, 6.24, 1.5), mat('ecran', '#030607'), r=.01)
    rd = random.Random(4)
    for i in range(12):
        box('led', (.05, .02, .05), (4.0 + (i % 6) * .16, 6.24, 1.02 + (i // 6) * .14), glow('led%d' % (i % 3), ['#4dff9a', '#ffcf1a', '#ff4530'][i % 3], 5), r=.01, seg=2)
    for i in range(5):
        box('barre', (.06, .012, .06 + rd.random() * .2), (4.2 + i * .1, 6.22, 1.42 + rd.random() * .04), glow('led0', '#4dff9a', 5), r=0)
    # décor de fond : balles empilées, bacs, cônes
    for x, y, z, g, rz, k in ((-8.6, 4.9, 0, 'carton', .05, 1), (-7.2, 5.1, 0, 'pet', -.06, 2), (-7.9, 5.0, .88, 'carton', .12, 3), (-10.1, 4.6, 0, 'alu', .1, 4),
                              (-9.4, 4.8, .88, 'pet', -.1, 5), (-8.6, 4.95, 1.76, 'alu', .06, 6), (10.4, 3.4, 0, 'carton', .3, 7), (11.7, 3.9, 0, 'pet', .1, 8), (11.0, 3.7, .88, 'carton', -.1, 9)):
        balle((x, y, z), 1.1, g, rz, k)
    bac('ACIER', '#7d8790', (-4.0, 5.6, 0), .1)
    bac('PLASTIQUE', '#f08c00', (-2.6, 5.75, 0), -.04)
    for x, y in ((-5.0, -1.9), (3.4, -2.75)):
        cone(x, y)


def cone(x, y, s=1.):
    o = empty('cone', (x, y, 0))
    P = mat('plot', '#ff5a1f', rough=.5)
    box('c0', (.36, .36, .03), (0, 0, .015), P, o, r=.01)
    lathe('c1', [(.14, .03), (.022, .55), (.0, .56)], P, (0, 0, 0), o)
    lathe('c2', [(.1, .23), (.072, .345)], mat('blanc', '#f4fbf8'), (0, 0, 0), o)
    o.scale = (s, s, s)
    return o


def suspension(x, y, z=5.2, power=700, color='#ffe2b0'):
    """Lampe d'usine suspendue. Renvoie (lampe, matière de l'ampoule)."""
    R = empty('lampe', (x, y, z))
    N = mat('noir', '#22272d')
    cyl('fil', .015, 3, (0, 0, 1.6), N, R, b=0)
    lathe('abat', [(.0, .2), (.07, .2), (.09, .14), (.2, .1), (.42, -.12), (.44, -.14), (.41, -.12), (.18, .08), (0, .1)], mat('abat', '#0f6d5c', rough=.35, coat=.7), (0, 0, 0), R)
    m = glow('ampoule_%.1f_%.1f' % (x, y), color, 9)
    ball('ampoule', .11, (0, 0, -.04), m, R)
    l = spot('sp_%.1f' % x, (0, 0, -.12), (0, 0, -3), power, 95, .75, color, .12, R)
    return l, m


def poussiere(n=170, zone=((-6, 6), (-7, 4), (.3, 5)), f1=480, seed=3):
    """Poussières en suspension qui dérivent dans la lumière."""
    rd = random.Random(seed)
    m = glow('poussiere', '#ffe6b5', .55)
    me = bpy.data.meshes.new('p')
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.0042); bm.to_mesh(me); bm.free()
    me.materials.append(m)
    for i in range(n):
        o = bpy.data.objects.new('poussiere', me)
        p = [rd.uniform(*z) for z in zone]
        o.location = p
        k = rd.uniform(.5, 1.7)
        o.scale = (k, k, k)
        link(o)
        d = (rd.uniform(-.8, .3), rd.uniform(-.4, .4), rd.uniform(-.5, .4))
        key(o, 'location', 1, p, 'LINEAR')
        key(o, 'location', f1, [a + b for a, b in zip(p, d)], 'LINEAR')
