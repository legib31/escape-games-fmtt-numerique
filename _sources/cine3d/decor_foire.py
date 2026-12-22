"""Fête foraine au crépuscule : ciel, pavés, guirlandes, grande roue, carrousel, stands, enseigne, engrenages, petits trains."""
from kit import *
import kit
from decor_atelier import BOIS

LUM, LAMPES = [], []        # (préfixe, matière ou lampe, force) : voir courant()


def lum(name, base, emit, power, rough=.3):
    """Matière d'ampoule : garde sa couleur éteinte, brille allumée ; elle ne sert pas de vraie source (calcul plus rapide)."""
    if name in kit._M: return kit._M[name]
    m = mat(name, base, rough=rough, coat=.5, emit=emit, power=power, grain=0); m.cycles.emission_sampling = 'NONE'; LUM.append((name, m, power)); return m


def key_lum(m, f, p, interp='LINEAR'):
    e = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; e.default_value = p; e.keyframe_insert('default_value', frame=f)
    for fc in fcurves(m.node_tree.animation_data.action):
        for k in fc.keyframe_points:
            if abs(k.co.x - f) < .01: k.interpolation = interp


def courant(seq, pre=''):
    """Force de l'éclairage au fil du temps : [(image, 0 à 1)]. pre : 'gu' guirlandes, 'ro' roue, 'ca' carrousel, 'en' enseigne."""
    for n, m, p in LUM:
        if n.startswith(pre):
            for f, k in seq: key_lum(m, f, p * k)
    for n, o, e in LAMPES:
        if n.startswith(pre): key_light(o, [(f, e * k) for f, k in seq], 'LINEAR')


def lampe(pre, loc, e, color='#ffc56a', size=.35, P=None):
    o = point(pre + '_lp', loc, e, color, size, P); LAMPES.append((pre, o, e)); return o


def rayes(name, c1, c2): return mat(name + c1, c1, rough=.6, tint=.06), mat(name + c2, c2, rough=.6, tint=.06)


def cone_raye(name, r, h, n, m1, m2, P=None, loc=(0, 0, 0), r0=.0, creux=.12):
    """Toit de toile rayé, légèrement creusé."""
    vs, fs, mi = [], [], []; K = 6; S = 3
    for j in range(K + 1):
        t = j / K; q = r0 + (r - r0) * t; z = h * (1 - t) - creux * h * math.sin(PI * t)
        for i in range(n * S): a = 2 * PI * i / (n * S); vs.append((q * math.cos(a), q * math.sin(a), z))
    for j in range(K):
        for i in range(n * S): k = (i + 1) % (n * S); fs.append((j * n * S + i, j * n * S + k, (j + 1) * n * S + k, (j + 1) * n * S + i)); mi.append((i // S) % 2)
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.materials.append(m1); me.materials.append(m2)
    for p, q in zip(me.polygons, mi): p.material_index = q
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); o.location = loc; return link(o, P)


def feston(P, r, z, n, m1, m2, t=.2):
    for i in range(n): a = 2 * PI * (i + .5) / n; q = empty('fst', (r * math.cos(a), r * math.sin(a), z), P, (0, 0, a + PI / 2)); shape('fs', oval(PI * r / n * .98, t, 20, 180, 360), .02, m1 if i % 2 else m2, q, (0, 0, 0), b=.004)


# ---------------------------------------------------------------- le lieu
def ciel():
    c = bpy.data.materials.new('ciel_f'); c.use_nodes = True; nt = c.node_tree; nt.nodes.clear(); co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Generated'], sp.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position = .02; el[0].color = (*lin('#ff9a4a'), 1); el[1].position = .95; el[1].color = (*lin('#140d38'), 1)
    for p, k in ((.14, '#f0607a'), (.3, '#9a3f94'), (.55, '#432a86')): e = el.new(p); e.color = (*lin(k), 1)
    nt.links.new(sp.outputs['Z'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); em.name = 'E'; em.inputs['Strength'].default_value = .95; nt.links.new(r.outputs[0], em.inputs[0]); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0]); kit._M['ciel_f'] = c; c.cycles.emission_sampling = 'NONE'
    o = box('ciel', (60, .1, 20), (0, 19, 9.2), c, r=0); o.visible_shadow = False
    rd = random.Random(8); m = glow('etoile', '#fff4d8', 3.2); m.cycles.emission_sampling = 'NONE'
    for i in range(90): ball('et', rd.choice((.022, .03, .045)), (rd.uniform(-15, 15), 18.6, rd.uniform(6.5, 15)), m, seg=8)
    m = glow('lune', '#fff1c4', 1.7); m.cycles.emission_sampling = 'NONE'; ball('lune', .85, (8.6, 18, 10.2), m)
    for k, (y, col, z0, amp, ph) in enumerate(((17, '#5a2a6e', 2.6, 1.0, 0), (14.5, '#371a52', 1.7, .8, 2))):
        m = mat('colline%d' % k, col, rough=1, emit=col, power=.35, grain=0); pts = [(-22 + i * .8, z0 + amp * (math.sin(i * .37 + ph) * .6 + math.sin(i * .13 + ph * 2) * .5 + math.sin(i * .9) * .12)) for i in range(56)]; shape('colline', pts + [(22, -.5), (-22, -.5)], .1, m, None, (0, y, 0), b=0)


def sol():
    rd = random.Random(3); ms = [mat('pave%d' % i, c, rough=.42, coat=.35, tint=.2, scale=4, bump=.12) for i, c in enumerate(('#6e4a5c', '#7b5464', '#644355', '#855f68'))]
    for i in range(22):
        for j in range(19): box('pave', (.775, .575, .06), (-8.4 + i * .8 + (.4 if j % 2 else 0), -7.6 + j * .6, -.03 + rd.uniform(-.004, .004)), ms[rd.randint(0, 3)], r=.018, seg=2)
    box('sol_loin', (60, 16, .02), (0, 11, -.012), mat('sol_l', '#4a2f48', rough=.8, tint=.2), r=0); box('joint', (60, 20, .02), (0, -5, -.06), mat('joint_f', '#2a1a2c', rough=.9), r=0)


def mat_rouge(x, y, h=3.7):
    """Mât rayé avec fanion."""
    m = stripes('mat_raye', '#f7efe4', '#d9342b', 3.4, .45, 1.); cyl('mat_m', .055, h, (x, y, h / 2), m, b=.01); ball('mat_b', .09, (x, y, h + .05), mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08)); cyl('mat_p', .15, .12, (x, y, .06), mat('fonte_f', '#3a2c48', rough=.5, metal=.3), b=.02)


COUL = (('j', '#ffe9b0', '#ffb52e'), ('r', '#ffb3c0', '#ff3f68'), ('b', '#bfe4ff', '#35a8ff'), ('v', '#c9f5c4', '#4fd84a'))


def guirlande(a, b, n=12, fleche_=.55, pre='gu', r=.05, multi=True):
    a, b = Vector(a), Vector(b); W = mat('fil', '#1c1428', rough=.7); P = [a.lerp(b, i / 24) - Vector((0, 0, 4 * fleche_ * (i / 24) * (1 - i / 24))) for i in range(25)]; tube('fil', P, .009, W, smooth=False)
    for i in range(1, n):
        t = i / n; p = a.lerp(b, t) - Vector((0, 0, 4 * fleche_ * t * (1 - t))); c = COUL[(i % 4) if multi else 0]; cyl('douille', .022, .045, p - Vector((0, 0, .025)), W, b=.004, seg=12); ball('amp', r, p - Vector((0, 0, .045 + r)), lum(pre + '_' + c[0], c[1], c[2], 7), scale=(1, 1, 1.2), seg=16)


def stand(loc, c1='#d9342b', c2='#fff1dc', rz=0., w=1.9, lots=1):
    """Stand à auvent rayé, avec des lots."""
    o = empty('STAND', loc, rot=(0, 0, rz)); m1, m2 = rayes('auv', c1, c2); W = mat('bois_f', '#a8683a', **BOIS); W2 = mat('bois_f2', '#6e4026', **BOIS); rd = random.Random(lots)
    n = 8; [box('compt', (w / n - .006, .5, .82), (-w / 2 + (i + .5) * w / n, 0, .41), m1 if i % 2 else m2, o, r=.012) for i in range(n)]; box('plat', (w + .12, .62, .06), (0, -.02, .85), W, o, r=.015)
    for x in (-1, 1): box('pot', (.07, .07, 2.1), (x * (w / 2 - .03), -.18, 1.05), W2, o, r=.01); box('pot', (.07, .07, 2.3), (x * (w / 2 - .03), .62, 1.15), W2, o, r=.01)
    box('fond_s', (w, .05, 1.35), (0, .66, 1.45), W2, o, r=.01); box('etg', (w - .1, .24, .04), (0, .5, 1.3), W, o, r=.008)
    for i in range(n + 2): x = -w / 2 - .1 + (i + .5) * (w + .2) / (n + 2); q = empty('auv', (x, .2, 2.28), o, (.33, 0, 0)); box('au', ((w + .2) / (n + 2) - .001, 1.15, .02), (0, 0, 0), m1 if i % 2 else m2, q, r=.004); shape('auf', oval((w + .2) / (n + 2) / 2, .12, 16, 180, 360), .016, m1 if i % 2 else m2, q, (0, -.575, 0), (PI / 2 - .33, 0, 0), b=.003)
    for z in (1.33, .89):
        x = -w / 2 + .2
        while x < w / 2 - .15: r = rd.uniform(.075, .12); c = rd.choice(('#ff5fa2', '#ffcf1a', '#35a8ff', '#4fd84a', '#ff8f26')); ball('lot', r, (x, .5 if z > 1 else .02, z + r), mat('lot' + c, c, rough=.35, coat=.6), o); x += r * 2 + rd.uniform(.03, .16)
    for i in range(9): ball('ams', .035, (-w / 2 - .02 + i * (w + .04) / 8, -.36, 2.06), lum('gu_j', '#ffe9b0', '#ffb52e', 7), o, seg=14)
    p = point('gu_st', (0, -.05, 1.85), 34, '#ffc56a', .2, o); LAMPES.append(('gu', p, 34)); return o


def chapiteau(loc, r=1.5, h=1.5, c1='#3d6fd6', c2='#fff1dc'):
    o = empty('CHAP', loc); m1, m2 = rayes('auv', c1, c2); cone_raye('toit_c', r, 1.1 * r, 12, m1, m2, o, (0, 0, h), creux=.16); feston(o, r, h, 24, m1, m2, .14)
    for i in range(24): a = 2 * PI * i / 24; q = empty('pan', (r * .93 * math.cos(a + PI / 24), r * .93 * math.sin(a + PI / 24), h / 2), o, (0, 0, a + PI / 24 + PI / 2)); box('pn', (2 * PI * r * .93 / 24, .02, h), (0, 0, 0), m1 if i % 2 else m2, q, r=0)
    cyl('dr', .015, .5, (0, 0, h + 1.1 * r + .2), mat('or_f', '#f2b632'), o); shape('fan', [(0, 0), (.34, -.09), (0, -.18)], .01, mat('fan', '#ffcf1a', rough=.6), o, (.01, 0, h + 1.1 * r + .43), b=.002); return o


# ---------------------------------------------------------------- manèges
def grande_roue(loc, R=2.3, zc=None, n=8, pied=True, lampe_=90):
    """Renvoie (objet, roue, nacelles). tourne() garde les nacelles droites."""
    zc = zc or R + .75; o = empty('ROUE', (loc[0], loc[1], 0)); W = empty('ro_w', (0, 0, zc), o); B = mat('ro_blanc', '#f3ecf7', rough=.35, coat=.5, tint=.04); O = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); A = mat('ro_pied', '#e8483f', rough=.4, coat=.5, tint=.05)
    for y in (-.26, .26):
        for q, e in ((R, .035), (R * .62, .02)): tube('jante', [(q * math.cos(2 * PI * i / 64), y, q * math.sin(2 * PI * i / 64)) for i in range(64)], e, B, W, closed=True, smooth=False)
        for i in range(n * 2): a = 2 * PI * i / (n * 2); cyl('rayon_r', .015, R, (R / 2 * math.cos(a), y, R / 2 * math.sin(a)), B, W, b=0, seg=10, rot=(0, PI / 2 - a, 0))
    cyl('moyeu', .2, .7, (0, 0, 0), O, W, 'Y', b=.03); lathe('etoile_m', [(0, 0), (.3, 0), (.26, .05), (0, .08)], A, (0, -.35, 0), W, rot=(PI / 2, 0, 0)); cabs = []
    for i in range(n * 4): a = 2 * PI * i / (n * 4); c = COUL[i % 4]; ball('ampr', .042, (R * math.cos(a), -.3, R * math.sin(a)), lum('ro_' + c[0], c[1], c[2], 7), W, seg=14)
    for i in range(n):
        a = 2 * PI * (i + .5) / n; c = empty('nac', (R * math.cos(a), 0, R * math.sin(a)), W); k = ('#ff5a4d', '#ffc21f', '#3fa3ff', '#48c95a')[i % 4]; m = mat('nac' + k, k, rough=.3, coat=.8); w = mat('nac_t', '#fff1dc', rough=.5); cabs.append(c); s = R / 2.3
        cyl('na', .03, .6, (0, 0, 0), O, c, 'Y', b=.004); g = empty('ng', (0, 0, 0), c); g.scale = (s,) * 3; cyl('nt', .012, .55, (0, 0, -.22), O, g, b=0); lathe('nb', [(0, -.62), (.16, -.61), (.235, -.52), (.26, -.38), (.245, -.37), (.21, -.5), (0, -.56)], m, (0, 0, 0), g, seg=32); m1, m2 = rayes('auv', k, '#fff1dc'); cone_raye('nr', .29, .17, 8, m1, m2, g, (0, 0, -.12), creux=.1); lathe('nl', [(.255, -.4), (.268, -.385), (.255, -.37)], w, (0, 0, 0), g, seg=32)
    if pied:
        for y in (-.5, .5):
            for x in (-1, 1): p = Vector((x * R * .62, y * 1.4, 0)); v = Vector((0, y, zc)) - p; cyl('pied_r', .06, v.length, p + v / 2, A, o, b=.01, rot=v.to_track_quat('Z', 'Y').to_euler())
        box('socle_r', (R * 1.6, 1.7, .22), (0, 0, .11), mat('soc_r', '#7a2f6b', rough=.5, coat=.4), o, r=.04)
    LAMPES.append(('ro', point('ro_lp', (0, -1.6, zc), lampe_, '#ffd0a0', .6, o), lampe_)); return o, W, cabs


def tourne(W, cabs, seq):
    """seq : (image, angle, interp, accélération) ; positif = sens des aiguilles d'une montre vu par la caméra."""
    for q in seq:
        key(W, 'rotation_euler', q[0], (0, q[1], 0), *q[2:])
        for c in cabs: key(c, 'rotation_euler', q[0], (0, -q[1], 0), *q[2:])


def cheval(P, coul='#fff6ea', selle='#e03131', crin='#f2b632', k=1.):
    """Cheval de bois au galop, tourné vers +X, origine au milieu du corps."""
    o = empty('cheval', (0, 0, 0), P); o.scale = (k,) * 3; C = mat('chv' + coul, coul, rough=.28, coat=.9, tint=.03); M = mat('crin' + crin, crin, rough=.4, coat=.5); S = mat('selle' + selle, selle, rough=.35, coat=.7); OR = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); N = mat('p_oeil', '#1d1712', rough=.15, coat=1)
    ball('cb', .2, (0, 0, 0), C, o, (1.35, .7, .82)); ball('cp', .155, (.18, 0, .035), C, o, (1, .82, 1.05)); ball('cr', .165, (-.19, 0, .02), C, o, (1, .85, 1.0))
    v = Vector((.15, 0, .3)); cyl('cou', .108, v.length, Vector((.21, 0, .1)) + v / 2, C, o, r2=.066, b=.01, rot=v.to_track_quat('Z', 'Y').to_euler())
    h = empty('ct', (.37, 0, .4), o, (0, .55, 0)); ball('t1', .088, (.02, 0, 0), C, h, (1.25, .82, 1.0)); ball('t2', .06, (.14, 0, -.012), C, h, (1.35, .85, .92))
    for y in (-1, 1): lathe('ore', [(0, 0), (.022, 0), (.014, .05), (0, .075)], C, (-.045, y * .042, .065), h, rot=(y * -.2, -.6, 0), seg=12); ball('cy', .015, (.055, y * .064, .03), N, h, (1, .5, 1.2)); ball('nar', .008, (.215, y * .025, .0), N, h)
    tube('bride', [(.12 + .0 * i, .056 * math.cos(2 * PI * i / 16), -.012 + .062 * math.sin(2 * PI * i / 16)) for i in range(16)], .008, S, h, closed=True)
    for i in range(7): t = i / 6; ball('cm', .05 - .008 * abs(t - .4), (.13 + .16 * t - .035, 0, .17 + .32 * t), M, o, (.8, .55, 1.1))
    tube('cq', [(-.33, 0, .07), (-.43, 0, .1), (-.5, 0, .0), (-.49, 0, -.14), (-.56, 0, -.24)], .042, M, o)
    for x, y, a, b in ((.24, -.075, -1.05, 1.5), (.21, .075, -.65, 1.35), (-.22, -.075, .75, .55), (-.25, .075, 1.05, .35)):
        l = empty('jb', (x, y, -.08), o, (0, a, 0)); cyl('j1', .048, .19, (0, 0, -.09), C, l, r2=.036, b=.01, rot=(PI, 0, 0)); g = empty('gn', (0, 0, -.185), l, (0, b if x > 0 else -b * -1, 0)); ball('j0', .034, (0, 0, 0), C, g); cyl('j2', .024, .17, (0, 0, -.085), C, g, r2=.03, b=.006); cyl('sab', .034, .05, (0, 0, -.185), OR, g, r2=.026, b=.006)
    ball('se1', .15, (-.01, 0, .085), S, o, (1.0, .95, .72)); ball('se2', .06, (-.13, 0, .19), OR, o, (.5, 1.2, .8)); ball('se3', .045, (.11, 0, .19), OR, o, (.5, .9, .9)); return o


def carrousel(loc, k=1., n=7, R=1.27):
    """Renvoie (objet, plateau tournant, chevaux [(objet, angle)])."""
    o = empty('CARROUSEL', loc); o.scale = (k,) * 3; OR = mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08); B = mat('ca_creme', '#fff1dc', rough=.4, coat=.5, tint=.04); RG = mat('ca_rouge', '#d9342b', rough=.35, coat=.7, tint=.05); RO = mat('ca_rose', '#f2719b', rough=.4, coat=.5)
    lathe('ca_b', [(0, 0), (1.72, 0), (1.72, .1), (1.64, .13), (1.64, .26), (1.7, .28), (1.7, .33), (0, .33)], RG, (0, 0, 0), o, seg=72)
    for i in range(28): a = 2 * PI * i / 28; ball('ampb', .034, (1.7 * math.cos(a), 1.7 * math.sin(a), .19), lum('ca_j', '#ffe9b0', '#ffb52e', 7), o, seg=14)
    T = empty('ca_t', (0, 0, .33), o); lathe('ca_p', [(0, 0), (1.6, 0), (1.6, .045), (0, .045)], mat('ca_bois', '#b5733f', **BOIS), (0, 0, 0), T, seg=72)
    lathe('ca_c', [(.5, .04), (.5, .16), (.42, .2), (.42, 1.62), (.5, 1.68), (.6, 1.9)], B, (0, 0, 0), T, seg=16, sharp=20)
    for i in range(8): a = 2 * PI * (i + .5) / 8; q = empty('mir', (.425 * math.cos(a), .425 * math.sin(a), .92), T, (0, 0, a + PI / 2)); shape('mi', oval(.1, .34, 32), .012, mat('miroir', '#dcd3f0', rough=.05, metal=1), q, b=.002); shape('mi2', [oval(.125, .37, 32), oval(.1, .34, 32)], .03, OR, q, b=.004)
    cab = empty('ca_toit', (0, 0, 1.88), T); m1, m2 = rayes('auv', '#e03131', '#fff1dc'); cone_raye('toit', 1.78, .85, 16, m1, m2, cab, (0, 0, .16)); feston(cab, 1.78, .16, 32, mat('or_t', '#ffc21f', rough=.45, coat=.4), RO, .15); lathe('cor', [(1.73, .0), (1.76, 0), (1.8, .1), (1.82, .19), (1.76, .2)], B, (0, 0, 0), cab, seg=72); lathe('plf', [(0, .02), (1.74, .02)], mat('ca_plaf', '#ffd9a0', rough=.6), (0, 0, 0), cab, seg=48)
    for i in range(32): a = 2 * PI * (i + .5) / 32; c = COUL[0 if i % 2 else 1]; ball('ampt', .036, (1.83 * math.cos(a), 1.83 * math.sin(a), .2), lum('ca_' + c[0], c[1], c[2], 7), cab, seg=14)
    lathe('fleche_t', [(0, 0), (.14, 0), (.1, .08), (.05, .14), (.03, .3), (0, .32)], OR, (0, 0, .98), cab); ball('boule_t', .1, (0, 0, 1.32), OR, cab); ch = []
    for i in range(n):
        a = 2 * PI * i / n - PI / 2 + .2; q = empty('porte_c', (R * math.cos(a), R * math.sin(a), .78), T, (0, 0, a + PI / 2)); cyl('barre', .02, 1.85, (0, 0, .2), OR, q, b=0, seg=16); c = [('#fff6ea', '#e03131', '#f2b632'), ('#ffd8a8', '#1c7ed6', '#fff6ea'), ('#cfe8ff', '#f2719b', '#ffffff'), ('#f7c6d9', '#1f9d4d', '#fff1dc')][i % 4]; ch.append((cheval(q, *c, k=.86), i))
    LAMPES.append(('ca', point('ca_lp', (0, -.75, 1.85), 60, '#ffc56a', .3, o), 60)); LAMPES.append(('ca', point('ca_lp2', (0, -2.6, 1.6), 45, '#ffc56a', .5, o), 45)); return o, T, ch


def galope(T, ch, f0, f1, tours, seq=None, amp=.13):
    """Le plateau tourne et les chevaux montent et descendent. seq : [(image, angle)] sinon vitesse constante."""
    seq = seq or [(f0, 0, 'LINEAR'), (f1, 2 * PI * tours)]
    for q in seq: key(T, 'rotation_euler', q[0], (0, 0, q[1]), *q[2:])
    for f in range(f0, f1 + 1, 2):
        a = eval_at(T, 'rotation_euler', f)[2]
        for o, i in ch: key(o, 'location', f, (0, 0, amp * math.sin(a * 4 + i * PI * .75)), 'LINEAR'); key(o, 'rotation_euler', f, (0, .07 * math.cos(a * 4 + i * PI * .75), 0), 'LINEAR')


def enseigne(loc, k=1., txt='FÊTE FORAINE', w=4.3, h=1.25):
    """Grande enseigne. Lettres et ampoules : préfixe 'en'."""
    o = empty('ENSEIGNE', loc); o.scale = (k,) * 3; F = mat('en_fond', '#4a1a48', rough=.85, tint=.06); F.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .15; OR = mat('or_f', '#f2b632'); shape('ens0', rrect(w, h, .22), .14, F, o, b=.02); shape('ens1', [rrect(w + .06, h + .06, .24), rrect(w - .3, h - .3, .12)], .18, mat('en_cadre', '#d9342b', rough=.35, coat=.8), o, b=.02); shape('ens2', [rrect(w - .28, h - .28, .13), rrect(w - .34, h - .34, .11)], .2, OR, o, b=.006)
    N = int((w + h) * 2 / .22); per = [];
    rr = rrect(w - .12, h - .12, .17, 6); L = [0]
    for a, b in zip(rr, rr[1:] + rr[:1]): L.append(L[-1] + math.dist(a, b))
    for i in range(N):
        u = i / N * L[-1]; j = max(q for q in range(len(rr)) if L[q] <= u + 1e-9); t = (u - L[j]) / max(1e-6, L[j + 1] - L[j]); a, b = rr[j], rr[(j + 1) % len(rr)]; ball('ampe', .042, (a[0] + (b[0] - a[0]) * t, -.115, a[1] + (b[1] - a[1]) * t), lum('en_a' if i % 2 else 'en_b', '#ffe9b0', '#ffb52e', 8), o, seg=14)
    text('ens3', txt, .7, mat('en_omb', '#2a0d28', rough=.7), (.018, -.085, -.022), o, depth=.02, squeeze=.95); text('ens4', txt, .7, lum('en_l', '#c79a6a', '#ffb830', 3.4, .4), (0, -.125, 0), o, depth=.025, squeeze=.95)
    LAMPES.append(('en', point('en_lp', (0, -1.0, -.1), 60, '#ffb850', .5, o), 60)); return o


# ---------------------------------------------------------------- mécanismes
def engrenage(z, m, coul, P=None, loc=(0, 0, 0), ep=.12, moyeu=True, nom='ROUE_D'):
    """Roue de z dents, module m, axe Y. Une dent est à l'angle 0 (vers +X). rotation_euler.y > 0 = sens horaire à l'écran."""
    o = empty(nom, loc, P); M = mat('eng' + coul, coul, rough=.34, coat=.6, tint=.06); F = mat('eng_moy', '#59606b', rough=.3, metal=.9); p = 2 * PI / z; rp, rr, rt = m * z / 2, m * (z / 2 - 1.2), m * (z / 2 + .9); C = []
    for i in range(z):
        for a, r in ((-.31, rr), (-.235, rp), (-.13, rt), (.13, rt), (.235, rp), (.31, rr)): C.append((r * math.cos((i + a) * p), r * math.sin((i + a) * p)))
    L = [C]; n = 0
    if rr > .24: n = 5 if rr < .42 else 6
    for i in range(n): a = 2 * PI * (i + .5) / n; q = rr * .56; e = rr * (.2 if n == 5 else .19); L.append([(q * math.cos(a) + e * math.cos(b), q * math.sin(a) + e * math.sin(b)) for b in [-2 * PI * j / 24 for j in range(24)]])
    shape('dents', L, ep, M, o, b=.006)
    if n: shape('nerv', [oval(rr * .93, rr * .93, 48), oval(rr * .84, rr * .84, 48)], ep * 1.18, M, o, b=.004)
    if moyeu: cyl('moy', max(.035, rr * .22), ep * 1.5, (0, 0, 0), F, o, 'Y', b=.008); cyl('vis', max(.016, rr * .1), ep * 1.7, (0, 0, 0), mat('or_f', '#f2b632'), o, 'Y', b=.004, seg=6)
    return o


def arc_fleche(P, r, a0, a1, coul, f=None, ep=.022, y=0.):
    """Flèche en arc de cercle (degrés, mesurés depuis +X vers le haut), de a0 à a1."""
    g = empty('arc_f', (0, y, 0), P); m = mat('fla' + coul, coul, rough=.35, coat=.6, emit=coul, power=.7, grain=0); n = 20; tube('af', [(r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), 0, r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], ep, m, g, smooth=False)
    a = math.radians(a1); s = 1 if a1 > a0 else -1; p = (r * math.cos(a), 0, r * math.sin(a)); d = Vector((-math.sin(a) * s, 0, math.cos(a) * s)); cyl('afp', ep * 3, ep * 6, Vector(p) + d * ep * 2.4, m, g, r2=0, b=0, rot=d.to_track_quat('Z', 'Y').to_euler()); return g


def poulie(r, coul, P=None, loc=(0, 0, 0), ep=.14, nom='POULIE'):
    o = empty(nom, loc, P); M = mat('pou' + coul, coul, rough=.3, coat=.7, tint=.04); lathe('po', [(0, -ep / 2), (r * 1.1, -ep / 2), (r * 1.1, -ep * .32), (r * .97, -ep * .12), (r * .97, ep * .12), (r * 1.1, ep * .32), (r * 1.1, ep / 2), (0, ep / 2)], M, (0, 0, 0), o, rot=(PI / 2, 0, 0), seg=64); F = mat('eng_moy', '#59606b', rough=.3, metal=.9)
    cyl('pm', r * .24, ep * 1.3, (0, 0, 0), F, o, 'Y', b=.008); N = mat('pou_t', '#2b2140', rough=.6)
    for i in range(5): a = 2 * PI * i / 5; cyl('pt', r * .17, ep * 1.03, (r * .62 * math.cos(a), 0, r * .62 * math.sin(a)), N, o, 'Y', b=.004)
    return o


def ressort(P=None, r=.09, h=.4, n=7):
    return tube('ressort', [(r * math.cos(2 * PI * i / 14), r * math.sin(2 * PI * i / 14), h * i / (14 * n)) for i in range(14 * n + 1)], .014, mat('ressort_m', '#cfd8e2', rough=.35, metal=.6, coat=.3), P, smooth=False)


def loco(loc=(0, 0, 0), k=1.):
    """Petite locomotive de manège, tournée vers -X. Renvoie (objet, roues)."""
    o = empty('LOCO', loc); o.scale = (k,) * 3; B = mat('lo_bleu', '#2f8fe6', rough=.28, coat=.9, tint=.04); R = mat('lo_rouge', '#e8382f', rough=.28, coat=.9); OR = mat('or_f', '#f2b632'); N = mat('lo_noir', '#2b2436', rough=.4, coat=.4); W = mat('ca_creme', '#fff1dc')
    box('lc', (1.5, .62, .12), (0, 0, .3), R, o, r=.03); cyl('lch', .25, .85, (-.28, 0, .62), B, o, 'X', b=.03); cyl('lch2', .262, .05, (-.62, 0, .62), OR, o, 'X', b=.01); cyl('lch3', .262, .05, (.0, 0, .62), OR, o, 'X', b=.01); cyl('lnez', .19, .06, (-.72, 0, .62), OR, o, 'X', b=.02)
    lathe('lchem', [(0, 0), (.075, 0), (.075, .16), (.13, .3), (.15, .32), (.13, .33), (0, .33)], N, (-.5, 0, .84), o); lathe('ldome', [(.0, .13), (.07, .11), (.1, .04), (.11, 0)], OR, (-.15, 0, .85), o)
    box('lcab', (.52, .6, .62), (.42, 0, .67), B, o, r=.04); box('lto', (.68, .74, .07), (.42, 0, 1.02), R, o, r=.03)
    for y in (-1, 1): shape('lfen', rrect(.28, .24, .05), .02, lum('gu_f', '#ffe9b0', '#ffc861', 1.6), o, (.42, y * .3, .78), b=.004); shape('lfe2', [rrect(.33, .29, .07), rrect(.27, .23, .05)], .03, OR, o, (.42, y * .3, .78), b=.004)
    ball('lph', .07, (-.78, 0, .62), lum('gu_f', '#ffe9b0', '#ffc861', 1.6), o, (.5, 1, 1)); shape('chasse', [(-.0, 0), (-.22, -.2), (0, -.2)], .5, R, o, (-.75, 0, .28), b=.01); ro = []
    for x, r in ((-.52, .15), (-.14, .15), (.42, .2)):
        for y in (-.33, .33):
            w = empty('lr', (x, y, r), o); cyl('l1', r, .06, (0, 0, 0), N, w, 'Y', b=.012); cyl('l2', r * .74, .068, (0, 0, 0), OR, w, 'Y', b=.004); cyl('l3', r * .62, .072, (0, 0, 0), R, w, 'Y', b=.004); [box('l4', (r * 1.2, .076, .022), (0, 0, 0), OR, w, r=.004, rot=(0, a, 0)) for a in (0, PI / 3, 2 * PI / 3)]; ro.append((w, r))
    return o, ro


def rails(x0, x1, y, ec=.52):
    A = mat('rail_f', '#b9aec4', rough=.25, metal=1); W = mat('trav', '#6e4026', **BOIS)
    for s in (-1, 1): box('rail', (x1 - x0, .05, .07), ((x0 + x1) / 2, y + s * ec / 2, .065), A, r=.01)
    for i in range(int((x1 - x0) / .36)): box('trv', (.14, ec + .3, .05), (x0 + (i + .5) * .36, y, .02), W, r=.012)


def malle(P, loc=(0, 0, 0), k=1., poids='60 kg'):
    o = empty('MALLE', loc, P); o.scale = (k,) * 3; W = mat('coffre_b', '#9a5f2c', rough=.5, tint=.3, scale=6, bump=.12, coat=.3); L = mat('or_f', '#f2b632'); lathe
    for i in range(3): box('ma', (.86, .56, .155), (0, 0, .085 + i * .16), W, o, r=.014)
    arc = [(.28 * math.cos(math.radians(a)), .2 * math.sin(math.radians(a))) for a in range(0, 181, 12)]; shape('mac', arc, .86, mat('coffre_b2', '#b8763a', rough=.5, tint=.3, scale=6, bump=.12, coat=.3), o, (0, 0, .5), (PI / 2, 0, PI / 2), b=.01)
    for x in (-.3, .3): box('mab', (.08, .6, .5), (x, 0, .25), L, o, r=.01); shape('mac2', [(q[0] * 1.07, q[1] * 1.08) for q in arc], .08, L, o, (x, 0, .5), (PI / 2, 0, PI / 2), b=.006)
    box('mas', (.13, .04, .15), (0, -.3, .44), L, o, r=.02)
    if poids: shape('mp', rrect(.4, .19, .04), .02, mat('blanc', '#f4fbf8', rough=.5), o, (0, -.3, .2), b=.005); text('mp2', poids, .13, mat('enc_l', '#0b3954', rough=.6), (0, -.318, .2), o, depth=.002)
    return o


def brouette(loc, rz=0., k=1.):
    o = empty('BROUETTE', loc, rot=(0, 0, rz)); o.scale = (k,) * 3; V = mat('br_vert', '#37b34a', rough=.35, coat=.7, tint=.05); W = mat('bois_f', '#a8683a', **BOIS); N = mat('caout', '#121416', rough=.75)
    box('bb', (.62, .5, .3), (0, 0, .46), V, o, r=.03, top=1.35, topy=1.2)
    for y in (-.2, .2): v = Vector((1.35, 0, .3)); cyl('bm', .026, v.length, Vector((-.62, y, .18)) + v / 2, W, o, b=.006, rot=v.to_track_quat('Z', 'Y').to_euler()); cyl('bp', .022, .34, (.24, y, .18), W, o, b=.006, rot=(0, .15, 0))
    q = empty('bro', (-.6, 0, .17), o); cyl('br', .17, .08, (0, 0, 0), N, q, 'Y', b=.03); cyl('br2', .09, .09, (0, 0, 0), mat('or_f', '#f2b632'), q, 'Y', b=.01)
    S = mat('sac', '#e2c797', rough=.9, tint=.12, bump=.2, scale=14)
    for x, y, z, r in ((-.13, -.05, .68, .19), (.14, .04, .68, .19), (.0, 0, .83, .17)): ball('sac', r, (x, y, z), S, o, (1.15, 1.0, .72)); lathe('noeud', [(0, 0), (.04, 0), (.03, .03), (.06, .08), (0, .07)], S, (x, y, z + r * .62), o, seg=14)
    return o


# ---------------------------------------------------------------- effets
def feu(loc, f, coul='#ffd43b', n=34, R=1.5, seed=1, d=30, P0=None):
    """Feu d'artifice : la fusée monte de P0, éclate en loc à l'image f."""
    rd = random.Random(seed); m = glow('feu' + coul, coul, 9); m.cycles.emission_sampling = 'NONE'; loc = Vector(loc)
    if P0:
        o = ball('fus', .03, P0, m, None, (1, 1, 5), seg=10); key(o, 'location', f - 16, P0, 'SINE', 'EASE_OUT'); key(o, 'location', f, loc); show(o, f - 16, f)
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996; q = math.sqrt(1 - z * z); u = Vector((q * math.cos(a), q * math.sin(a) * .7, z)) * rd.uniform(.9, 1.08); o = ball('fe', .05, loc, m, None, (1, 1, 3.4), seg=8); o.visible_shadow = False
        for k in range(0, d + 1, 3):
            t = k / d; e = 1 - (1 - t) ** 3; p = loc + u * R * e - Vector((0, 0, .55 * R * t * t)); v = u * 3 * (1 - t) ** 2 - Vector((0, 0, 1.1 * t)); key(o, 'location', f + k, p, 'LINEAR'); key(o, 'rotation_euler', f + k, v.to_track_quat('Z', 'Y').to_euler(), 'LINEAR'); s = 1 if t < .45 else max(.01, 1 - (t - .45) / .55); key(o, 'scale', f + k, (s, s, 3.4 * s * (1 - .5 * t)), 'LINEAR')
        show(o, f, f + d)
    l = point('feu_l', loc + Vector((0, -2, 0)), 0, coul, 1.); key_light(l, [(f - 1, 0), (f + 2, 260), (f + 12, 90), (f + d, 0)], 'LINEAR')
