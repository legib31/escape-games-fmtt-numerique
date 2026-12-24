"""La Manufacture des automates : murs de tôle rivetée, grande horloge éclairée, tuyaux de cuivre, engrenages, chaudière."""
from kit import *
import kit
from persos_bielle import laiton, cuivre_m, bronze, rivets
from decor_foire import engrenage
AMB, SOMBRE = '#ffb347', '#14100b'


def fer(): return mat('ma_fer', '#59626b', rough=.42, metal=.75, coat=.15, tint=.1, grain=.06)
def noir(): return mat('ma_noir', '#23211f', rough=.55, metal=.4, tint=.08)
def bois_m(): return mat('ma_bois', '#6d4322', rough=.6, tint=.3, scale=6, bump=.12)
def creme(): return mat('ma_creme', '#fbeed3', rough=.55, tint=.03)


def manometre(loc, r=.2, P=None, a=-.4, txt=None):
    """Cadran de pression ; renvoie (repère, aiguille)."""
    e = empty('MANO', loc, P); lathe('mn1', [(r * .9, 0), (r * 1.16, 0), (r * 1.2, .03), (r * 1.14, .075), (r * .98, .085), (r * .95, .06)], laiton(), (0, .02, 0), e, rot=(PI / 2, 0, 0)); cyl('mn2', r * .98, .03, (0, -.01, 0), creme(), e, 'Y', b=0); P_ = lambda t, q: (q * math.sin(t), q * math.cos(t))
    for t0, t1, c in ((-2.1, .35, '#3fae6a'), (.35, 1.25, '#ffab1f'), (1.25, 2.1, '#dd3238')): n = max(6, int((t1 - t0) * 9)); T_ = [t0 + (t1 - t0) * i / n for i in range(n + 1)]; shape('mn3', [P_(t, r * .88) for t in T_] + [P_(t, r * .7) for t in T_[::-1]], .006, mat('mz' + c, c, rough=.5), e, (0, -.03, 0), b=0)
    for i in range(13): t = -2.1 + 4.2 * i / 12; x, z = P_(t, r * .6); box('mn4', (r * .035, .004, r * (.16 if i % 3 == 0 else .09)), (x, -.029, z), noir(), e, r=0, rot=(0, t, 0))
    if txt: text('mn5', txt, r * .3, noir(), (0, -.028, -r * .48), e, depth=.002)
    q = empty('aig', (0, -.045, 0), e, (0, a, 0)); shape('mn6', [(-r * .05, -r * .16), (r * .05, -r * .16), (r * .015, r * .72), (-r * .015, r * .72)], .008, mat('b_rouge', '#d8343a', rough=.4), q, b=.002); cyl('mn7', r * .09, .03, (0, 0, 0), laiton(), q, 'Y', b=.004); return e, q


def volant(loc, r=.5, P=None, coul='#c92a2a', ep=.05):
    """Roue de vanne à six poignées, axe Y."""
    o = empty('VOLANT', loc, P); M = mat('vo' + coul, coul, rough=.35, coat=.6, tint=.05); L = laiton(); tube('vo1', [(r * math.cos(2 * PI * i / 40), 0, r * math.sin(2 * PI * i / 40)) for i in range(40)], ep, M, o, closed=True); [box('vo2', (r * 1.96, .05, ep * 1.2), (0, 0, 0), M, o, r=.015, rot=(0, a, 0)) for a in (0, PI / 3, -PI / 3)]; cyl('vo3', r * .22, .13, (0, 0, 0), L, o, 'Y', b=.02); [ball('vo4', ep * 1.5, (r * math.cos(PI / 3 * i), 0, r * math.sin(PI / 3 * i)), L, o, seg=18) for i in range(6)]; return o


def tuyau(pts, r=.09, m=None, brides=True):
    """Tuyau à angles droits, avec brides aux coudes."""
    m = m or cuivre_m(); P = [Vector(p) for p in pts]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, v = (a - b).normalized(), (c - b).normalized(); d = r * 1.9
        for i in range(7): t = i / 6; Q.append((b + u * d) * (1 - t) ** 2 + b * 2 * t * (1 - t) + (b + v * d) * t * t)
    Q.append(P[-1]); tube('tuy', Q, r, m, smooth=False)
    if brides:
        for a, b in zip(P, P[1:]):
            d = b - a; n = max(1, int(d.length / 1.5)); ax = 'X' if abs(d.x) > .5 * d.length else 'Y' if abs(d.y) > .5 * d.length else 'Z'
            for i in range(n): cyl('bri', r * 1.42, r * .7, a + d * (i + .5) / n, laiton(), None, ax, b=.008, seg=24)


def ampoule(loc, power=60, f=None):
    """Applique à cage de laiton."""
    e = empty('AMP', loc); L = bronze(); m = glow('amp_m', '#ffb65c', 7); cyl('am1', .07, .08, (0, 0, .13), L, e, b=.012, seg=24); ball('am2', .068, (0, 0, .02), m, e, (1, 1, 1.25), seg=20).visible_shadow = False; [tube('am3', [(.03 * math.cos(a), .03 * math.sin(a), .11), (.1 * math.cos(a), .1 * math.sin(a), .04), (.08 * math.cos(a), .08 * math.sin(a), -.08), (0, 0, -.12)], .006, L, e) for a in (.4, .4 + PI / 2, .4 + PI, .4 + 3 * PI / 2)]
    if power: point('am_l', (loc[0], loc[1] - .12, loc[2] - .02), power, '#ffab52', .12)
    return e


def horloge(loc, R=1.2, fin=300, h=11.62):
    """Grande horloge de verre éclairée par derrière."""
    e = empty('HORL', loc); lathe('ho1', [(R * .97, 0), (R * 1.13, 0), (R * 1.15, .06), (R * 1.08, .15), (R, .16), (R * .97, .1)], bronze(), (0, .05, 0), e, rot=(PI / 2, 0, 0)); m = glow('horl', '#ffc36b', 1.25); m.cycles.emission_sampling = 'NONE'; cyl('ho2', R, .03, (0, 0, 0), m, e, 'Y', b=0).visible_shadow = False; N = noir()
    tube('ho3', [(R * .72 * math.cos(2 * PI * i / 60), -.03, R * .72 * math.sin(2 * PI * i / 60)) for i in range(60)], .012, N, e, closed=True)
    for i, t in enumerate('XII I II III IIII V VI VII VIII IX X XI'.split()): a = 2 * PI * i / 12; o = text('ho4', t, R * .21, N, (R * .85 * math.sin(a), -.03, R * .85 * math.cos(a) ), e, depth=.004, rot=(PI / 2, a, 0) if False else (PI / 2, 0, 0), squeeze=.8)
    for l, w, a0, v in ((R * .5, .055, 2 * PI * h / 12, 1 / 12), (R * .72, .035, 2 * PI * (h % 1), 1)): q = empty('ho5', (0, -.06, 0), e, (0, a0, 0)); shape('ho6', [(-w, -l * .18), (w, -l * .18), (w * .6, l * .8), (0, l), (-w * .6, l * .8)], .02, N, q, b=.004); keys(q, 'rotation_euler', [(1, (0, a0, 0), 'LINEAR'), (fin, (0, a0 + v * .28 * fin / 300, 0))])
    g = engrenage(18, R * .05, '#8a5a24', e, (0, -.035, 0), .05); keys(g, 'rotation_euler', [(1, (0, 0, 0), 'LINEAR'), (fin, (0, fin * .012, 0))]); cyl('ho7', .08, .1, (0, -.08, 0), laiton(), e, 'Y', b=.01); return e


def tourne_r(o, fin, v, a0=0.):
    """Rotation régulière autour de Y (v en radians par image)."""
    keys(o, 'rotation_euler', [(1, (0, a0, 0), 'LINEAR'), (fin + 2, (0, a0 + v * (fin + 1), 0))]); return o


def vapeur_douce(nom='vap_d', coul='#ffeeda', force=.36):
    """Vapeur aux bords fondus : opaque au centre de la boule, invisible sur le contour."""
    if nom in kit._M: return kit._M[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5; iv = N('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = force
    di = N('ShaderNodeBsdfDiffuse'); di.inputs['Color'].default_value = (*lin(coul), 1); em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (*lin(coul), 1); em.inputs['Strength'].default_value = .12; ad = N('ShaderNodeAddShader'); tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); ou = N('ShaderNodeOutputMaterial'); k = nt.links.new
    k(lw.outputs['Facing'], iv.inputs[1]); k(iv.outputs[0], pw.inputs[0]); k(pw.outputs[0], mu.inputs[0]); k(mu.outputs[0], mx.inputs[0]); k(tr.outputs[0], mx.inputs[1]); k(di.outputs[0], ad.inputs[0]); k(em.outputs[0], ad.inputs[1]); k(ad.outputs[0], mx.inputs[2]); k(mx.outputs[0], ou.inputs['Surface']); kit._M[nom] = m; return m


def bouffee(loc, f0, fin, pas=38, dx=.25, k=1., m=None):
    """Petits jets de vapeur réguliers."""
    rd = random.Random(int(loc[0] * 100) + 7); m = m or vapeur_douce()
    for f in range(f0, fin, pas):
        for i in range(6):
            o = ball('vap', .14 * k * rd.uniform(.8, 1.3), loc, m, None, seg=20); o.visible_shadow = False; g = f + i * 3; p = Vector(loc); d = 34; show(o, g, g + d); keys(o, 'location', [(g, p, 'SINE', 'EASE_OUT'), (g + d, p + Vector((dx * rd.uniform(.6, 1.4), rd.uniform(-.1, .1), .75 * rd.uniform(.8, 1.3) * k)))]); keys(o, 'scale', [(g, (.3,) * 3, 'SINE', 'EASE_OUT'), (g + 18, (1.6 + .2 * i,) * 3, 'SINE'), (g + d, (.05,) * 3)])


def manufacture(fin, hx=-2.6, roues=True, fond_chaud=True, vapeur_=True):
    """Décor commun. hx : position de l'horloge (None : sans)."""
    rd = random.Random(5); ms = [mat('tole%d' % i, c, rough=.55, metal=.35, coat=.1, tint=.16, bump=.05, scale=5, grain=.05) for i, c in enumerate(('#27504a', '#2c5a52', '#224741'))]; Y = 4.3
    box('mur_f', (30, .1, 9), (0, Y + .12, 4), mat('mur_n', '#142a27', rough=.8), r=0); [box('tole', (1.84, .08, 1.32), (-11.2 + i * 1.9, Y, .72 + j * 1.38), rd.choice(ms), r=.02) for i in range(13) for j in range(5)]
    bz = bronze(); rivets(None, [(-11.2 + i * 1.9 + sx * .82, Y - .045, .72 + j * 1.38 + sz * .56) for i in range(2, 11) for j in range(5) for sx in (-1, 1) for sz in (-1, 1)], .026, bz)
    so = [mat('dalle%d' % i, c, rough=.38, metal=.5, coat=.25, tint=.16, scale=4, bump=.05, grain=.08) for i, c in enumerate(('#3b3631', '#443d36', '#35312d'))]; [box('dalle', (1.56, 1.56, .1), (-9.6 + i * 1.6, -5 + j * 1.6, -.05), rd.choice(so), r=.012, seg=2) for i in range(13) for j in range(6)]; rivets(None, [(-9.6 + i * 1.6 + sx * .7, -5 + j * 1.6 + sy * .7, .002) for i in range(3, 10) for j in range(1, 6) for sx in (-1, 1) for sy in (-1, 1)], .02, bz)
    for x in (-5.35, 5.35): box('poutre', (.3, .3, 9), (x, Y - .3, 4), noir(), r=.02); rivets(None, [(x + s * .1, Y - .46, .3 + i * .4) for i in range(16) for s in (-1, 1)], .022, bz)
    tuyau([(-12, 3.9, 5.05), (12, 3.9, 5.05)], .16); tuyau([(-12, 3.95, .28), (12, 3.95, .28)], .1); tuyau([(-12, 3.95, 4.5), (-4.5, 3.95, 4.5), (-4.5, 3.95, .3)], .085, laiton()); tuyau([(12, 3.95, 4.62), (4.62, 3.95, 4.62), (4.62, 3.95, .3)], .1); volant((4.62, 3.75, 1.5), .22, None, '#c92a2a', .028); manometre((-4.5, 3.78, 1.6), .2)
    if hx is not None: horloge((hx, 4.1, 3.05), 1.12, fin); area('horl_l', (hx, 3.4, 3.05), (hx * .6, -3, .6), 1.8, 170, '#ffb65c')
    if roues:
        A = engrenage(20, .125, '#8a5a24', None, (3.0, 4.05, 3.35), .14); tourne_r(A, fin, .012); B = engrenage(12, .125, '#9c4a28', None, (3.0 - 2.0 * math.cos(.35), 4.05, 3.35 - 2.0 * math.sin(.35)), .14); tourne_r(B, fin, -.02, .1)
    ampoule((-1.0, 3.7, 1.95), 0); ampoule((5.05, 3.6, 2.6), 0); ampoule((-5.2, 3.6, 2.6), 0)
    if fond_chaud: chaudiere((-6.6, 2.9, 0), .8, seule=True)
    if vapeur_: bouffee((1.55, 3.6, 4.7), 8, fin, 46, .3, 1.2); bouffee((-4.3, 3.6, 4.2), 26, fin, 52, .25, 1.1)


def chaudiere(loc, k=1., seule=False):
    """Grosse chaudière de cuivre. Renvoie (repère, aiguille du cadran, matière du foyer)."""
    o = empty('CHAUD', loc); o.scale = (k,) * 3; C, L, F = cuivre_m(), laiton(), fer(); n = noir(); cyl('ch0', .92, .24, (0, 0, .12), n, o, b=.03); lathe('ch1', [(0, .22), (.8, .22), (.86, .3), (.86, 1.95), (.8, 2.2), (.6, 2.42), (.3, 2.52), (0, 2.54)], C, (0, 0, 0), o)
    for z in (.5, 1.15, 1.9): lathe('ch2', [(.858, z - .05), (.89, z - .045), (.89, z + .045), (.858, z + .05)], L, (0, 0, 0), o); rivets(o, [(.893 * math.sin(a), -.893 * math.cos(a), z) for a in [-1.5 + 3 * i / 14 for i in range(15)]], .02, bronze())
    cyl('ch3', .2, .9, (0, .1, 2.85), F, o, b=.01); lathe('ch4', [(.2, 3.25), (.27, 3.27), (.27, 3.36), (.2, 3.38)], n, (0, .1, 0), o)
    g = glow('foyer', '#ff5200', 1.1); g.cycles.emission_sampling = 'NONE'; d = empty('porte_f', (0, -.86, .78), o); shape('ch5', rrect(.72, .5, .1), .08, n, d, b=.02); shape('ch6', rrect(.56, .34, .06), .02, g, d, (0, -.055, 0), b=0); [box('ch7', (.035, .03, .36), (-.2 + i * .1, -.08, 0), n, d, r=.006) for i in range(5)]; point('foy_l', (loc[0], loc[1] - 1.15 * k, .78 * k), 60 * k * k, '#ff7a1f', .2)
    if seule: manometre((0, -.93, 1.52), .22, o); return o, None, g
    e, q = manometre((0, -.95, 1.54), .33, o, -1.6, 'PRESSION'); return o, q, g


def panneau_l(txt, w, h, loc, taille, f=None, enc='#ffcf7a', fond='#1b1510', P=None):
    """Plaque émaillée sombre bordée de laiton."""
    e = empty('PLAQUE', loc, P); shape('pl0', rrect(w, h, .07), .06, laiton(), e, (0, .02, 0), b=.02); shape('pl1', rrect(w - .05, h - .05, .055), .03, mat('pf' + fond, fond, rough=.55), e, (0, -.035, 0), b=.004); text('pl2', txt, taille, mat('pe' + enc, enc, rough=.5, emit=enc, power=.45, grain=0), (0, -.058, 0), e, depth=.003)
    if f:
        from tri10_suite import pop
        pop(e, f, 1, 10)
    return e


def lingot(coul, metal=.9, P=None, loc=(0, 0, 0), k=1.):
    """Lingot trapézoïdal de 52 x 22 cm, posé sur sa base."""
    o = empty('LINGOT', loc, P); o.scale = (k,) * 3; m = mat('li' + coul, coul, rough=.3, metal=metal, coat=.25, tint=.05, grain=.03); box('li', (.52, .26, .2), (0, 0, .1), m, o, r=.022, top=.76, topy=.7); shape('li2', rrect(.2, .045, .012), .004, mat('li_c', '#fffaf0', rough=.4, alpha=.35, grain=0), o, (0, -.118, .11), rot=(PI / 2 - .19, 0, 0), b=0); return o


# ---------------------------------------------------------------- objets des scènes
def perceuse_colonne(loc, k=1.):
    """Perceuse à colonne d'environ 2,5 m. Renvoie (repère, tête, broche, voyant)."""
    o = empty('PERC', loc); o.scale = (k,) * 3; F = fer(); V = mat('pc_v', '#2f7d6b', rough=.35, coat=.6, tint=.08); L = laiton(); A = mat('li#d5dbe0', '#d5dbe0', rough=.3, metal=.9, coat=.25, tint=.05, grain=.03); R = mat('vo#c92a2a', '#c92a2a', rough=.35, coat=.6, tint=.05)
    box('b0', (1.5, 1.0, .16), (.1, 0, .08), F, o, r=.03); cyl('b1', .11, 2.2, (-.45, .1, 1.2), A, o, b=.01); cyl('b2', .19, .12, (-.45, .1, .2), F, o, b=.02); box('b3', (1.0, .8, .09), (.12, 0, .98), F, o, r=.02); cyl('b4', .17, .22, (-.45, .1, .98), F, o, b=.02)
    box('e0', (.5, .34, .16), (.28, -.02, 1.1), V, o, r=.02); [box('e1', (.07, .36, .2), (.28 + s * .17, -.02, 1.14), A, o, r=.01) for s in (-1, 1)]; box('e2', (.3, .26, .05), (.28, -.02, 1.22), mat('b_cuivre', '#cd6c3e'), o, r=.006); cyl('e3', .025, .3, (.62, -.02, 1.12), A, o, 'X', b=.005)
    T = empty('tete_p', (0, 0, 0), o); box('t0', (1.35, .62, .56), (.0, .02, 2.1), V, T, r=.1, seg=6); box('t1', (1.38, .5, .07), (0, 0, 2.02), L, T, r=.01); cyl('t2', .26, .3, (-.4, .1, 2.5), F, T, b=.04); cyl('t3', .2, .26, (.28, .05, 2.45), V, T, b=.04); box('t4', (.9, .5, .16), (-.06, .06, 2.46), V, T, r=.06)
    n = empty('volant_p', (.72, -.12, 1.95), T); cyl('n0', .07, .12, (0, 0, 0), L, n, 'X', b=.01); [(tube('n1', [(.04, 0, 0), (.08, .3 * math.cos(a), .3 * math.sin(a))], .016, A, n), ball('n2', .045, (.08, .32 * math.cos(a), .32 * math.sin(a)), R, n, seg=18)) for a in (.3, 2.4, 4.5)]
    v = glow('voy_p', '#ff3b30', .4); cyl('v0', .055, .04, (-.38, -.31, 2.2), v, T, 'Y', b=.008); cyl('v1', .075, .03, (-.38, -.295, 2.2), L, T, 'Y', b=.006)
    b = empty('broche', (.28, -.02, 1.8), T); cyl('m0', .07, .16, (0, 0, .0), A, b, b=.01); cyl('m1', .1, .16, (0, 0, -.13), F, b, r2=.07, b=.01); [box('m2', (.03, .03, .14), (.1 * math.cos(a), .1 * math.sin(a), -.12), L, b, r=.006) for a in (0, 2 * PI / 3, 4 * PI / 3)]; tube('m3', [(.012 * math.cos(i * .8), .012 * math.sin(i * .8), -.2 - .009 * i) for i in range(40)], .013, A, b)
    return o, T, b, v


def tete_cheveux(P=None, loc=(0, 0, 0), k=1.):
    """Petit mannequin aux cheveux attachés."""
    e = empty('TETE', loc, P); e.scale = (k,) * 3; S = mat('ma_peau', '#f0c19a', rough=.6, tint=.05); H = mat('ma_chev', '#6b3b1c', rough=.5, coat=.3, tint=.15, bump=.2, scale=20); R = mat('vo#c92a2a', '#c92a2a', rough=.35, coat=.6, tint=.05); N = noir(); ball('h0', .25, (0, 0, 0), S, e, (.96, .92, 1.04)); ball('h1', .268, (.012, .035, .045), H, e, (1, .95, 1.02)); shape('h2', oval(.2, .15, 40), .12, S, e, (-.02, -.19, -.05), b=.03)
    lathe('h3', [(.0, .02), (.045, .0), (.06, .02), (.045, .045), (0, .03)], R, (.24, .06, .14), e, rot=(0, 1.0, 0)); o = ball('h4', 1, (.37, .07, -.02), H, e, (.09, .09, .24)); o.rotation_euler = (0, -.35, 0); [ball('h5', .027, (x, -.285, -.03), N, e, (1, .6, 1.2), seg=16) for x in (-.1, .06)]; tube('h6', [(-.085, -.287, -.115), (-.02, -.289, -.14), (.045, -.287, -.115)], .011, N, e); cyl('h7', .09, .14, (0, .02, -.29), S, e, b=.02); return e


def lunettes_p(P=None, loc=(0, 0, 0), k=1.):
    """Lunettes de protection : monture de laiton, verres turquoise, sangle."""
    e = empty('LUNP', loc, P); e.scale = (k,) * 3; L = laiton(); V = mat('lun_v', '#5fe3cf', rough=.08, coat=1, alpha=.45, emit='#46d8c0', power=.25, grain=0); S = mat('b_cuir', '#4a2716', rough=.7, tint=.12, bump=.1, scale=20)
    for s in (-1, 1): shape('lp0', [rrect(.36, .3, .11), rrect(.29, .23, .08)], .09, L, e, (s * .2, 0, 0), b=.015); shape('lp1', rrect(.3, .24, .08), .02, V, e, (s * .2, .0, 0), b=0); box('lp3', (.09, .012, .02), (s * .2 - .06, -.02, .06), mat('blanc', '#f4fbf8', rough=.5), e, r=.004, rot=(0, -.6, 0)); tube('lp4', [(s * .39, .02, .02), (s * .44, .1, .12), (s * .3, .14, .24), (0, .15, .28)], .022, S, e)
    box('lp2', (.07, .06, .05), (0, 0, .03), L, e, r=.015); return e


def blouse(P=None, loc=(0, 0, 0), k=1.):
    e = empty('BLOUSE', loc, P); e.scale = (k,) * 3; W = mat('ma_blouse', '#e8eef2', rough=.75, tint=.05, bump=.06, scale=14); G = mat('ma_bout', '#5d7a8c', rough=.4); q = 90; pts = [(-14, 34), (-34, 26), (-44, -8), (-32, -12), (-26, 6), (-26, -36), (26, -36), (26, 6), (32, -12), (44, -8), (34, 26), (14, 34), (7, 29), (0, 27), (-7, 29)]; shape('w0', [(x / q, z / q) for x, z in pts], .1, W, e, b=.035); box('w1', (.012, .02, .62), (0, -.088, -.06), G, e, r=0)
    [cyl('w2', .024, .02, (.045, -.095, .16 - .13 * i), G, e, 'Y', b=.005, seg=18) for i in range(4)]; shape('w3', rrect(.15, .13, .02), .012, W, e, (.16, -.092, -.12), b=.006); box('w4', (.14, .01, .014), (.16, -.108, -.065), G, e, r=0); [shape('w5', [(sg * .15, .39), (sg * .02, .22), (sg * .15, .22)][::sg], .014, W, e, (0, -.095, 0), b=.006) for sg in (-1, 1)]; return e


def gant(P=None, loc=(0, 0, 0), k=1.):
    e = empty('GANT', loc, P); e.scale = (k,) * 3; C = mat('ma_gant', '#dda64a', rough=.75, tint=.1, bump=.1, scale=14); D_ = mat('ma_gant2', '#9a5f1c', rough=.7); shape('g0', rrect(.36, .38, .1), .1, C, e, (0, 0, -.07), b=.035)
    for x, h, a in ((-.135, .25, .1), (-.045, .31, .03), (.05, .29, -.04), (.14, .22, -.12)): shape('g1', rrect(.062, h, .03), .075, C, e, (x, 0, .1 + h / 2), rot=(PI / 2, a, 0), b=.028)
    shape('g2', rrect(.065, .24, .032), .075, C, e, (-.25, 0, .02), rot=(PI / 2, -.75, 0), b=.028); shape('g3', rrect(.38, .11, .03), .12, D_, e, (0, 0, -.32), b=.035); return e


def reglet(P=None, loc=(0, 0, 0), k=1.):
    e = empty('REGLET', loc, P); e.scale = (k,) * 3; A = mat('li#d5dbe0', '#d5dbe0', rough=.3, metal=.9, coat=.25, tint=.05, grain=.03); N = noir(); box('r0', (1.0, .03, .15), (0, 0, 0), A, e, r=.008); [box('r1', (.007, .008, .075 if i % 5 == 0 else .042), (-.46 + i * .046, -.016, .073 - (.0375 if i % 5 == 0 else .021)), N, e, r=0) for i in range(21)]; return e


def equerre_m(P=None, loc=(0, 0, 0), k=1.):
    e = empty('EQUERRE', loc, P); e.scale = (k,) * 3; box('q0', (.62, .03, .12), (.06, 0, -.24), mat('li#d5dbe0', '#d5dbe0'), e, r=.006); box('q1', (.14, .09, .64), (-.26, 0, .02), bois_m(), e, r=.02); [ball('q2', .018, (-.26, -.046, z), laiton(), e, seg=12) for z in (-.24, .0, .24)]; return e


def lime(P=None, loc=(0, 0, 0), k=1.):
    e = empty('LIME', loc, P); e.scale = (k,) * 3; F = fer(); shape('f0', [(-.2, -.05), (.4, -.045), (.5, 0), (.4, .045), (-.2, .05)], .03, F, e, b=.004); [box('f1', (.006, .012, .1), (-.15 + i * .05, -.018, 0), noir(), e, r=0, rot=(0, .5, 0)) for i in range(11)]; o = lathe('f2', [(0, 0), (.035, .005), (.05, .06), (.042, .16), (.055, .25), (.045, .31), (0, .32)], bois_m(), (-.18, 0, 0), e, rot=(0, -PI / 2, 0)); return e


def aimant_fer(loc, k=1.):
    """Gros aimant en U, pointes vers le bas ; origine entre les pointes."""
    e = empty('AIMANT', loc); e.scale = (k,) * 3; R = mat('vo#c92a2a', '#c92a2a', rough=.35, coat=.6, tint=.05); A = mat('li#d5dbe0', '#d5dbe0', rough=.3, metal=.9, coat=.25, tint=.05, grain=.03); a = [(.62 * math.cos(math.radians(t)), .5 + .62 * math.sin(math.radians(t))) for t in range(0, 181, 9)]; b = [(.28 * math.cos(math.radians(t)), .5 + .28 * math.sin(math.radians(t))) for t in range(180, -1, -9)]; shape('u0', [(.62, .22)] + a + [(-.62, .22), (-.28, .22)] + b + [(.28, .22)], .26, R, e, b=.03)
    [box('u1', (.36, .3, .22), (s * .45, 0, .11), A, e, r=.02) for s in (-1, 1)]; cyl('u2', .09, .2, (0, 0, 1.22), laiton(), e, b=.02); [tube('u3', [(.045 * math.cos(t), 0, 1.36 + i * .13 + .07 * math.sin(t)) if i % 2 else (0, .045 * math.cos(t), 1.36 + i * .13 + .07 * math.sin(t)) for t in [2 * PI * j / 12 for j in range(12)]], .014, fer(), e, closed=True) for i in range(24)]; return e
