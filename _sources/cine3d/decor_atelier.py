"""Atelier de Boulon : murs, panneau à outils, établi, lampes, objets."""
from kit import *
import kit

BOIS = dict(rough=.55, tint=.28, scale=5, bump=.1)


# ---------------------------------------------------------------- outils
def marteau(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('marteau', loc, P, rot); o.scale = (k,) * 3
    cyl('mch', .022, .42, (0, 0, -.12), mat('manche', '#c98a4b', **BOIS), o, r2=.017, b=.008)
    F = mat('fer_o', '#8c96a0', rough=.3, metal=1, grain=.1)
    cyl('tete', .042, .12, (.05, 0, .11), F, o, 'X', b=.008); box('panne', (.13, .05, .055), (-.06, 0, .11), F, o, r=.012, rot=(0, .12, 0)); box('oeil_m', (.06, .06, .075), (0, 0, .11), F, o, r=.01)
    return o


def scie(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('scie', loc, P, rot); o.scale = (k,) * 3
    A = mat('lame', '#cfd6dc', rough=.22, metal=1, grain=.06)
    d = [(.58 - i * .0255 - (.0127 if j else 0), -.075 - (0 if j else .014) - i * .0022) for i in range(20) for j in (0, 1)]
    shape('lm', [(.08, .06), (.58, .02)] + d + [(.08, -.12)], .004, A, o, b=.001)
    shape('pg', [rrect(.17, .24, .07), rrect(.075, .13, .035)], .035, mat('orange_o', '#ff6a1a', rough=.35, coat=.7), o, (0, 0, -.02), b=.008)
    return o


def tournevis(P=None, loc=(0, 0, 0), rot=(0, 0, 0), coul='#e3262b', k=1.):
    o = empty('tournevis', loc, P, rot); o.scale = (k,) * 3
    lathe('tv', [(0, .17), (.03, .165), (.036, .13), (.03, .06), (.035, .03), (.025, 0), (0, 0)], mat('mv' + coul, coul, rough=.28, coat=.9), (0, 0, 0), o)
    cyl('tig', .011, .22, (0, 0, -.11), mat('acier', '#aeb8c1', rough=.26, metal=1, tint=.1), o, b=.002)
    box('plat', (.03, .006, .03), (0, 0, -.225), mat('acier', '#aeb8c1'), o, r=.002)
    return o


def cle_plate(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('cle', loc, P, rot); o.scale = (k,) * 3
    A = mat('chrome', '#d2dae0', rough=.14, metal=1)
    tete = [(.075 * math.cos(math.radians(a)), .19 + .075 * math.sin(math.radians(a))) for a in range(125, 416, 15)]
    shape('ct', tete + [(.032, .24), (.032, .185), (-.032, .185), (-.032, .24)], .022, A, o, b=.004)
    box('cm', (.045, .018, .36), (0, 0, -.05), A, o, r=.007)
    shape('ca', [oval(.062, .062, 28), oval(.035, .035, 6)], .022, A, o, (0, 0, -.25), b=.004)
    return o


def pince_o(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('pinces', loc, P, rot); o.scale = (k,) * 3
    F = mat('fer_o', '#8c96a0', rough=.3, metal=1, grain=.1); B = mat('b_bleu', '#2346d6', rough=.3, coat=.8, tint=.06)
    for sg in (-1, 1):
        tube('pm', [(sg * .01, 0, .0), (sg * .05, 0, -.09), (sg * .055, 0, -.27)], .019, B, o)
        tube('pb', [(-sg * .012, 0, 0), (sg * .03, 0, .06), (sg * .008, 0, .14)], .017, F, o)
    cyl('pax', .03, .045, (0, 0, 0), F, o, 'Y', b=.006)
    return o


def metre(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('metre', loc, P, rot); o.scale = (k,) * 3
    box('mt', (.19, .08, .19), (0, 0, 0), mat('b_jaune', '#ffcf0a', rough=.28, coat=.9), o, r=.045)
    cyl('mt2', .05, .09, (0, 0, 0), mat('b_nuit', '#141a33'), o, 'Y', b=.008)
    box('mt3', (.2, .035, .004), (.17, 0, -.075), mat('ruban', '#fff0a0', rough=.4), o, r=.001)
    return o


def lunettes(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('lunettes', loc, P, rot); o.scale = (k,) * 3
    M = mat('b_bleu', '#2346d6', rough=.3, coat=.8, tint=.06)
    for x in (-.075, .075):
        shape('lm1', [rrect(.14, .1, .04), rrect(.115, .076, .03)], .035, M, o, (x, 0, 0), b=.005)
        shape('lv1', rrect(.12, .08, .03), .006, mat('verre_l', '#dff6ff', rough=.03, trans=.95, ior=1.2), o, (x, 0, 0), b=0)
        tube('br', [(x * 1.9, .01, .01), (x * 2.0, .12, .01), (x * 1.9, .2, -.03)], .008, M, o)
    return o


def perceuse(P=None, loc=(0, 0, 0), rot=(0, 0, 0), k=1.):
    o = empty('perceuse', loc, P, rot); o.scale = (k,) * 3
    O = mat('orange_o', '#ff6a1a', rough=.35, coat=.7); N = mat('b_nuit', '#141a33'); A = mat('acier', '#aeb8c1')
    cyl('pc0', .065, .24, (0, 0, .2), O, o, 'X', b=.025); box('pc1', (.07, .055, .2), (-.05, 0, .08), N, o, r=.02, rot=(0, .15, 0)); box('pc2', (.13, .09, .06), (-.05, 0, -.03), O, o, r=.018)
    cyl('pc3', .035, .07, (.155, 0, .2), N, o, 'X', b=.008); s = cyl('meche', .011, .16, (.27, 0, .2), A, o, 'X', b=.002)
    return o


def pot(coul, loc, P=None, k=1.):
    o = empty('pot', loc, P); o.scale = (k,) * 3
    lathe('pt0', [(0, 0), (.09, 0), (.09, .2), (.095, .2), (.095, .215), (0, .215)], mat('ferblanc', '#c9d0d6', rough=.3, metal=1, grain=.08), (0, 0, 0), o)
    lathe('pt1', [(.0915, .04), (.0915, .16)], mat('pot' + coul, coul, rough=.4, coat=.5), (0, 0, 0), o)
    return o


def caisse_outils(P=None, loc=(0, 0, 0), k=1., nom='caisse'):
    """Boîte à outils rouge. Renvoie (objet, couvercle qui pivote, cadenas)."""
    o = empty(nom, loc, P); o.scale = (k,) * 3
    R = mat('rouge_c', '#e0262c', rough=.28, coat=.9, tint=.05); RF = mat('rouge_f', '#9c1a20', rough=.35, coat=.6); A = mat('acier', '#aeb8c1'); N = mat('b_nuit', '#141a33')
    for a, b, c, d in ((1.2, .03, 0, -.27), (1.2, .03, 0, .27)): box('cp', (a, b, .42), (c, d, .23), R, o, r=.012)
    for x in (-.585, .585): box('cc', (.03, .54, .42), (x, 0, .23), R, o, r=.012)
    box('cf', (1.2, .54, .03), (0, 0, .03), RF, o, r=.01); box('bande_c', (1.215, .585, .035), (0, 0, .14), RF, o, r=.01)
    cv = empty('couvercle', (0, .28, .44), o)
    box('cv0', (1.23, .59, .1), (0, -.28, .05), R, cv, r=.04); tube('cv1', [(-.2, -.28, .09), (-.2, -.28, .2), (.2, -.28, .2), (.2, -.28, .09)], .022, N, cv, smooth=False)
    for x in (-.42, .42): box('ferm', (.09, .03, .15), (x, -.3, .4), A, o, r=.01)
    cd = empty('cadenas', (0, -.33, .36), o)
    box('cd0', (.17, .07, .14), (0, 0, -.02), mat('b_jaune', '#ffcf0a', rough=.28, coat=.9), cd, r=.025); tube('cd1', [(-.05, 0, .04), (-.05, 0, .1), (0, 0, .14), (.05, 0, .1), (.05, 0, .04)], .014, A, cd)
    cyl('cd2', .02, .03, (0, -.03, -.005), N, cd, 'Y', b=.002); box('cd3', (.014, .03, .045), (0, -.031, -.035), N, cd, r=.002)
    return o, cv, cd


# ---------------------------------------------------------------- mobilier
def etabli(x, y, w=2.6, d=.85, h=.86, nom='ETABLI', etau=True):
    T = empty(nom, (x, y, 0)); W = mat('chene', '#c98f55', **BOIS); W2 = mat('chene2', '#9a6636', **BOIS)
    box('pl', (w, d, .09), (0, 0, h - .045), W, T, r=.015)
    for a in (-1, 1):
        for b in (-1, 1): box('pd', (.11, .11, h - .09), (a * (w / 2 - .13), b * (d / 2 - .11), (h - .09) / 2), W2, T, r=.012)
        box('tr', (.07, d - .3, .09), (a * (w / 2 - .13), 0, .25), W2, T, r=.01)
    box('et', (w - .35, d - .18, .04), (0, 0, .31), W, T, r=.008); box('dv', (w - .3, .04, .15), (0, -d / 2 + .06, h - .17), W2, T, r=.008)
    for x_ in (-w * .2, w * .2): cyl('bt', .025, .03, (x_, -d / 2 + .03, h - .17), mat('acier', '#aeb8c1'), T, 'Y', b=.006)
    if etau:
        V = empty('etau', (w / 2 - .28, -d / 2 + .1, h), T); B = mat('b_bleu', '#2346d6'); A = mat('acier', '#aeb8c1')
        box('e0', (.24, .2, .08), (0, .04, .04), B, V, r=.015); box('e1', (.24, .06, .16), (0, .06, .14), B, V, r=.012); box('e2', (.24, .06, .16), (0, -.08, .14), B, V, r=.012)
        cyl('e3', .02, .3, (0, -.18, .1), A, V, 'Y', b=.004); cyl('e4', .011, .24, (0, -.31, .1), A, V, 'X', b=.004)
    return T


def lampe_atelier(x, y, z=2.75, power=260, color='#ffdca0'):
    """Lampe suspendue. Renvoie (lampe, matière de l'ampoule, objet)."""
    R = empty('lampe', (x, y, z)); N = mat('b_nuit', '#141a33')
    cyl('fl', .011, 2, (0, 0, 1.1), N, R, b=0)
    lathe('ab', [(0, .17), (.055, .17), (.07, .12), (.13, .09), (.3, -.08), (.315, -.095), (.29, -.08), (.12, .07), (0, .08)], mat('b_jaune', '#ffcf0a', rough=.28, coat=.9), (0, 0, 0), R)
    m = glow('amp_%.1f' % x, color, 9); ball('amp', .075, (0, 0, -.03), m, R)
    return spot('la_%.1f' % x, (0, 0, -.1), (0, 0, -3), power, 110, .8, color, .09, R), m, R


def atelier(droite=True):
    """droite=False : pas d'outils sur la moitié droite du panneau (un tableau les cache)."""
    MU = mat('mur_b', '#5b7ad6', rough=.75, tint=.22, scale=3, bump=.08); BA = mat('plinthe', '#2b3d7d', rough=.5, coat=.2, tint=.15)
    kit._M['mur_b'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .3
    W = mat('chene', '#c98f55', **BOIS); W2 = mat('chene2', '#9a6636', **BOIS); N = mat('b_nuit', '#141a33'); A = mat('acier', '#aeb8c1')
    # sol : planches
    rd = random.Random(8); ms = [mat('sol%d' % i, c, rough=.42, coat=.25, tint=.3, scale=4, bump=.08) for i, c in enumerate(('#a9764a', '#b8845a', '#9b6a40', '#b07c50'))]
    for i in range(34):
        y = -8 + i * .32; off = rd.uniform(-1.5, 1.5)
        for j in range(-3, 4): box('planche', (3.18, .312, .05), (off + j * 3.2, y, -.025), ms[rd.randint(0, 3)], r=.006, seg=2)
    for k in range(26): box('ruban', (.4, .12, .004), (-5.2 + k * .4, -1.05, .003), mat('rub%d' % (k % 2), ('#ffcf0a', '#1a1d26')[k % 2], rough=.5), r=0)
    box('sous_sol', (11, 12, .02), (0, -3.5, -.06), mat('ombre_a', '#3d2614', rough=.8), r=0)
    # murs
    Y = 1.6
    box('mur', (11, .2, 3.8), (0, Y + .1, 1.9), MU, r=0); box('soub', (11, .06, .75), (0, Y - .03, .37), BA, r=.01); box('soub2', (11, .1, .06), (0, Y - .05, .77), W2, r=.012)
    for x in (-5.4, 5.4): box('mur_c', (.2, 12, 3.8), (x, -4, 1.9), MU, r=0)
    box('plafond', (11, 12, .1), (0, -4, 3.75), mat('plaf', '#33448a', rough=.8), r=0); box('mur_av', (11, .2, 3.8), (0, -9.6, 1.9), MU, r=0)
    for y in (-3.4, -1.0, 1.2): box('poutre_b', (10.8, .18, .2), (0, y, 3.6), W2, r=.02)
    # panneau perforé et outils
    P = empty('PANNEAU', (.35, Y - .06, 1.75))
    box('pp', (3.9, .05, 1.35), (0, 0, 0), mat('perfore', '#d9a466', rough=.65, tint=.2, scale=4), P, r=.012)
    for i in range(30):
        for j in range(10):
            cyl('tr', .014, .01, (-1.82 + i * .1255, -.024, -.565 + j * .1255), N, P, 'Y', b=0, seg=8)
    for a, b, x, z in ((3.98, .06, 0, .69), (3.98, .06, 0, -.69), (.06, 1.42, -1.97, 0), (.06, 1.42, 1.97, 0)): box('cad', (a, .08, b), (x, -.01, z), W2, P, r=.012)
    marteau(P, (-1.6, -.08, .22), (0, .12, 0), 1.25); scie(P, (-1.18, -.07, .18), (0, 0, 0), 1.2)
    if droite:
        cle_plate(P, (-.2, -.06, .1), (0, -.1, 0), 1.35); cle_plate(P, (.08, -.06, .15), (0, -.06, 0), 1.0)
        for i, c in enumerate(('#e3262b', '#ffcf0a', '#14a05a')): tournevis(P, (.42 + i * .18, -.07, .16), (0, 0, 0), c, 1.15)
        pince_o(P, (1.15, -.07, .18), (0, 0, 0), 1.25); metre(P, (1.6, -.08, .32), (0, 0, 0), 1.2); lunettes(P, (1.6, -.12, -.1), (0, 0, 0), 1.35)
    cable = [( -.9 + .17 * math.cos(t * PI / 10) * (1 + .03 * (t // 20)), -.07 - .003 * (t // 20), -.38 + .17 * math.sin(t * PI / 10) * (1 + .03 * (t // 20))) for t in range(81)]
    tube('cable', cable, .014, mat('orange_o', '#ff6a1a', rough=.35, coat=.7), P, smooth=False)
    # étagère à gauche
    for z in (1.25, 1.95): box('etag', (1.55, .36, .05), (-3.15, Y - .2, z), W, r=.01)
    for x in (-3.75, -2.55): box('eq', (.05, .32, .75), (x, Y - .18, 1.6), W2, r=.008)
    for i, (c, x) in enumerate((('#e3262b', -3.7), ('#ffcf0a', -3.47), ('#2a8cff', -3.24), ('#14a05a', -2.7))): pot(c, (x, Y - .2, 1.275), k=1.05)
    for i, (x, w, h, c) in enumerate(((-3.62, .4, .24, '#c98f55'), (-3.15, .34, .3, '#4a63c7'), (-2.72, .36, .2, '#c98f55'))): box('boite', (w, .28, h), (x, Y - .2, 1.975 + h / 2), mat('bte' + c, c, rough=.7, tint=.15), r=.012)
    # fenêtre à droite : ciel de fin d'après-midi
    F = empty('FENETRE', (3.55, Y - .02, 1.95))
    c = bpy.data.materials.new('ciel'); c.use_nodes = True; nt = c.node_tree; nt.nodes.clear()
    co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Generated'], sp.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements; el[0].position = .1; el[0].color = (*lin('#ffcf8f'), 1); el[1].position = .95; el[1].color = (*lin('#6fb4ee'), 1)
    nt.links.new(sp.outputs['Z'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); em.name = 'E'; em.inputs['Strength'].default_value = 2.2; nt.links.new(r.outputs[0], em.inputs[0]); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0])
    kit._M['ciel_f'] = c
    box('vitre', (1.35, .02, 1.25), (0, .0, 0), c, F, r=0)
    for a, b, x, z in ((1.5, .09, 0, .66), (1.5, .09, 0, -.66), (.09, 1.4, -.71, 0), (.09, 1.4, .71, 0), (.05, 1.3, 0, 0), (1.4, .05, 0, 0)): box('chass', (a, .1, b), (x, -.03, z), mat('blanc', '#f4fbf8', rough=.4), F, r=.012)
    box('rebord_f', (1.65, .24, .06), (0, -.1, -.73), W, F, r=.012)
    # petites choses : seau, tabouret, cartons
    s = empty('tabouret', (-2.35, .75, 0)); cyl('t0', .2, .06, (0, 0, .58), W, s, b=.015)
    for k in range(3):
        a = 2 * PI * k / 3; tube('t1', [(.1 * math.cos(a), .1 * math.sin(a), .56), (.2 * math.cos(a), .2 * math.sin(a), 0)], .02, W2, s)
    for x, y, z, w, h, rz in ((4.35, .75, 0, .75, .55, .1), (4.4, .8, .55, .55, .4, -.15), (-4.5, .8, 0, .8, .6, -.08)): box('cart', (w, .6, h), (x, y, z + h / 2), mat('kraft', '#c98f55', rough=.85, bump=.15, tint=.12), r=.012, rot=(0, 0, rz))


def gyro_mur(x, y, z, f0=None, fin=400):
    """Gyrophare rouge au mur ; s'allume à l'image f0."""
    e = empty('gyro_mur', (x, y, z)); cyl('gm0', .12, .06, (0, 0, 0), mat('b_nuit', '#141a33'), e, 'Y', b=.012)
    m = glow('gyro_m', '#ff2a1a', .05); ball('gm1', .085, (0, -.07, 0), m, e, (1, .9, 1))
    l = point('gm_l', (0, -.35, -.05), 0, '#ff2412', .15, e)
    if f0:
        key_glow(m, 1, power=.05); seq = [(f0, 0)]
        for f in range(f0, fin + 24, 24): seq += [(f + 5, 95), (f + 17, 12)]; key_glow(m, f + 1, power=9, interp='LINEAR'); key_glow(m, f + 14, power=.8, interp='LINEAR')
        key_light(l, seq)
    return e
