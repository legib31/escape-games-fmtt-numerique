"""La cour de l'école de Plume, au petit matin."""
from kit import *
import kit
from decor_foire import stand, LUM, LAMPES, lum
VI, VF, NUIT = '#6f42c1', '#3d1f75', '#141a33'


def degrade(stops, force=1., y=21):
    """Fond de ciel en dégradé (bas vers haut)."""
    c = bpy.data.materials.new('ciel_f'); c.use_nodes = True; nt = c.node_tree; nt.nodes.clear(); co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Generated'], sp.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*lin(stops[0][1]), 1); el[1].position, el[1].color = stops[-1][0], (*lin(stops[-1][1]), 1)
    for p, k in stops[1:-1]: e = el.new(p); e.color = (*lin(k), 1)
    nt.links.new(sp.outputs['Z'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); em.name = 'E'; em.inputs['Strength'].default_value = force; nt.links.new(r.outputs[0], em.inputs[0]); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0]); kit._M['ciel_f'] = c; c.cycles.emission_sampling = 'NONE'
    o = box('ciel', (64, .1, 20), (0, y, 9.2), c, r=0); o.visible_shadow = False; return o


def ciel_matin():
    degrade(((.02, '#ffd9a0'), (.13, '#ffb9ae'), (.27, '#f3a2d2'), (.46, '#b48df0'), (.95, '#5d4bd0')), .86)
    m = glow('soleil', '#ffe9a6', 1.5); m.cycles.emission_sampling = 'NONE'; ball('soleil', 1.25, (6.4, 20, 5.0), m)
    for x, z, k, y in ((-9.5, 9.4, 1.5, 19.6), (-2.0, 11.0, 1.1, 19.7), (4.2, 9.2, 1.35, 19.5), (11.5, 10.4, 1.6, 19.7), (-14, 6.6, 1.2, 19.4)): nuage((x, y, z), k)
    for k, (y, col, z0, amp, ph) in enumerate(((18, '#c78fd6', 2.7, .9, 0), (15.5, '#8f6cc9', 1.75, .7, 2))):
        m = mat('colline%d' % k, col, rough=1, emit=col, power=.55, grain=0); shape('colline', [(-24 + i * .8, z0 + amp * (math.sin(i * .37 + ph) * .6 + math.sin(i * .13 + ph * 2) * .5 + math.sin(i * .9) * .12)) for i in range(61)] + [(24, -.5), (-24, -.5)], .1, m, None, (0, y, 0), b=0)


def nuage(loc, k=1., n=6, nom='nuage'):
    m = mat('nuage', '#fff2f6', rough=1, emit='#ffd3e2', power=.55, grain=0); e = empty(nom, loc); e.scale = (k,) * 3
    for x, z, r in ((-.95, -.02, .3), (-.55, .12, .42), (0, .22, .55), (.55, .1, .44), (.98, -.02, .3), (.1, -.06, .45))[:n]: o = ball('nu', r, (x, 0, z), m, e, (1.1, .5, .8), seg=28); o.visible_shadow = False
    return e


def arbre(loc, k=1., coul='#5fbf7f'):
    e = empty('ARBRE', loc); e.scale = (k,) * 3; cyl('tronc', .1, 1.0, (0, 0, .5), mat('tronc', '#7a4b34', rough=.8, tint=.2), e, r2=.07); m = mat('feuil' + coul, coul, rough=.85, tint=.25, bump=.4, scale=7)
    for x, y, z, r in ((0, 0, 1.45, .55), (-.38, -.05, 1.2, .38), (.38, .05, 1.22, .4), (.08, -.15, 1.82, .36)): ball('feu', r, (x, y, z), m, e, seg=28)
    return e


def ecole(loc=(-3.4, 7.2, 0), w=7.2, h=3.0):
    """Façade crème à deux étages, toit violet, horloge au centre."""
    e = empty('ECOLE', loc); MU = mat('ec_mur', '#f7d9bd', rough=.8, tint=.06, bump=.08); BA = mat('ec_bas', '#b79be6', rough=.7, tint=.08); TO = mat('ec_toit', '#6a45c9', rough=.55, tint=.16, scale=5); FE = mat('ec_fen', '#ffe9a8', rough=.2, coat=.8, emit='#ffb84a', power=1.0); CA = mat('ec_cad', '#fffaf4', rough=.5); PO = mat('ec_porte', '#5130a4', rough=.45, coat=.4)
    box('mur', (w, 1.6, h), (0, .8, h / 2), MU, e, r=.02); box('soub', (w + .06, .1, .5), (0, -.02, .25), BA, e, r=.01); box('corn', (w + .2, .24, .12), (0, -.02, h), CA, e, r=.02)
    shape('toit', [(-w / 2 - .2, 0), (w / 2 + .2, 0), (w / 2 - .5, 1.0), (-w / 2 + .5, 1.0)], 1.6, TO, e, (0, .8, h + .05), b=.03); shape('fron', [(-1.0, 0), (1.0, 0), (1.0, .55), (0, 1.35), (-1.0, .55)], .5, MU, e, (0, .05, h), b=.01)
    for sg in (-1, 1): q = empty('pt', (sg * .52, .04, h + .98), e, (0, sg * .67, 0)); box('pte', (1.42, .66, .09), (0, 0, 0), TO, q, r=.02)
    cyl('horl', .34, .08, (0, -.23, h + .55), CA, e, 'Y', b=.02); cyl('horl2', .29, .09, (0, -.235, h + .55), mat('ec_cad2', '#ffffff', rough=.4), e, 'Y', b=.01)
    for a, l, q in ((4.32, .2, .016), (.0, .26, .012)): p = empty('aig', (0, -.29, h + .55), e, (0, a if l < .25 else PI / 2, 0)); box('ai', (q * 2, .012, l), (0, 0, l / 2 - .02), mat('p_oeil', '#1d1712', rough=.15, coat=1), p, r=.003)
    for x in [i * .92 for i in range(-3, 4)]:
        for z in (.95, 2.12):
            if x == 0 and z < 1: continue
            box('cad', (.62, .1, .82), (x, -.02, z + .1), CA, e, r=.012); box('vit', (.5, .1, .7), (x, -.035, z + .1), FE, e, r=.004); box('mn', (.035, .12, .7), (x, -.035, z + .1), CA, e, r=0); box('mn', (.5, .12, .035), (x, -.035, z + .1), CA, e, r=0)
    box('po', (1.0, .12, 1.5), (0, -.03, .75), CA, e, r=.015); [box('pv', (.41, .12, 1.36), (x, -.06, .7), PO, e, r=.02) for x in (-.215, .215)]; [ball('poig', .025, (x, -.14, .7), mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08), e) for x in (-.05, .05)]; box('marche', (1.3, .5, .1), (0, -.25, .05), BA, e, r=.02)
    return e


def pigeonnier(loc=(3.5, 3.0, 0), k=1.):
    """Petite maison ronde sur un mât, avec une antenne."""
    e = empty('PIGEONNIER', loc); e.scale = (k,) * 3; B = mat('pi_b', '#fff4e8', rough=.65, tint=.05); V = mat('ec_toit', '#6a45c9', rough=.55, tint=.16, scale=5); N = mat('p_trou', '#2a1846', rough=.9); W = mat('pi_mat', '#8a5a3c', rough=.75, tint=.15)
    cyl('mat_p', .1, 1.75, (0, 0, .87), W, e); cyl('pla', .72, .08, (0, 0, 1.76), W, e, b=.02); o = lathe('corps_p', [(0, 1.8), (.56, 1.8), (.56, 2.6), (0, 2.6)], B, (0, 0, 0), e, seg=8, sharp=20); o.rotation_euler = (0, 0, PI / 8); lathe('toit_p', [(.74, 2.56), (.7, 2.62), (0, 3.3)], V, (0, 0, 0), e, seg=8, rot=(0, 0, PI / 8), sharp=20)
    for i, a in enumerate((-PI / 4, 0, PI / 4)): q = empty('tr', (.52 * math.sin(a), -.52 * math.cos(a), 0), e, (0, 0, a)); [(cyl('tro', .1, .03, (0, 0, z), N, q, 'Y', b=.003), tube('tor', [(.105 * math.cos(2 * PI * j / 20), -.014, z + .105 * math.sin(2 * PI * j / 20)) for j in range(20)], .016, V, q, closed=True), box('per', (.2, .14, .025), (0, -.07, z - .13), W, q, r=.006)) for z in (2.06, 2.36)]
    A = mat('pi_ant', '#4a3a78', rough=.4, metal=.5); cyl('ant', .018, .62, (0, 0, 3.56), A, e); ball('antb', .055, (0, 0, 3.9), lum('gu_a', '#ffe9b0', '#ffc93b', 7), e); return e


def ondes(P, loc, f0, fin, coul='#6f42c1'):
    """Trois arcs qui pulsent au-dessus de l'antenne."""
    for i, r in enumerate((.2, .34, .48)):
        o = tube('onde', [(r * math.cos(math.radians(a)), 0, r * math.sin(math.radians(a))) for a in range(40, 141, 10)], .02, mat('onde' + coul, coul, rough=.5, emit=coul, power=.6), P, loc)
        for f in range(f0, fin, 30): keys(o, 'scale', [(f + i * 5 - .5, (.001,) * 3, 'CONSTANT'), (f + i * 5, (.6,) * 3, 'BACK', 'EASE_OUT'), (f + i * 5 + 6, (1,) * 3, 'CONSTANT'), (f + 26, (.001,) * 3, 'CONSTANT')])
        key(o, 'scale', 0, (.001,) * 3, 'CONSTANT')


FAN = ('#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#da77f2', '#ff922b')


def fanions(a, b, n=11, fl=.4, d=0, k=1.):
    a, b = Vector(a), Vector(b); W = mat('corde', '#fff4e0', rough=.8); q = lambda t: a.lerp(b, t) - Vector((0, 0, 4 * fl * t * (1 - t))); tube('fil', [q(i / 24) for i in range(25)], .011, W, smooth=False); rz = math.atan2(b.y - a.y, b.x - a.x)
    for i in range(n):
        p = q((i + .5) / n); c = FAN[(i + d) % 6]; e = empty('fan', p, None, (0, 0, rz)); shape('fa', [(-.13 * k, 0), (.13 * k, 0), (0, -.27 * k)], .012, mat('fani' + c, c, rough=.65, tint=.05), e, b=.003); wiggle(e, 'rotation_euler', 0, .5, 34, phase=i * 3.7 + d)


def poteau(x, y, h=3.4):
    cyl('pot', .05, h, (x, y, h / 2), mat('pot_v', '#7a55d6', rough=.4, coat=.6, tint=.05), b=.01); ball('potb', .085, (x, y, h + .04), mat('or_f', '#f2b632', rough=.25, metal=.9, tint=.08)); cyl('potp', .14, .1, (x, y, .05), mat('pot_p', '#4a2f94', rough=.5), b=.02)


def cour(marelle=True):
    """Sol de la cour, dessins à la craie, pelouse et haie."""
    box('sol', (60, 14, .1), (0, -1.6, -.05), mat('cour_s', '#cfae9d', rough=.8, tint=.14, bump=.3, scale=5), r=0); box('pel', (60, 18, .08), (0, 14.4, -.045), mat('pelouse', '#6fc47a', rough=.95, tint=.25, bump=.5, scale=6), r=0); box('bord', (60, .16, .12), (0, 5.45, .03), mat('bordure', '#e9e0f7', rough=.7), r=.02)
    W = mat('craie', '#fdfbff', rough=.95, tint=.15, scale=30); J = mat('craie_j', '#ffe066', rough=.95, tint=.12, scale=30)
    q = empty('pein', (0, 0, .0), None, (-PI / 2, 0, 0)); an = lambda x, y, r, ep, m: shape('cr', [oval(r, r, 60), oval(r - ep, r - ep, 60)], .004, m, None, (x, y, .002), (0, 0, 0), b=0)
    an(0, -1.1, 2.6, .07, J); an(0, -1.1, 1.0, .055, W)
    if marelle:
        for i, (x, y) in enumerate(((3.6, -2.7), (3.6, -2.1), (3.3, -1.5), (3.9, -1.5), (3.6, -.9), (3.3, -.3), (3.9, -.3))): shape('ma', [rrect(.58, .58, .02), rrect(.51, .51, .015)], .004, W, None, (x, y, .002), (0, 0, 0), b=0); text('man', str(i + 1), .34, (J, W)[i % 2], (x, y, .003), None, (0, 0, 0), depth=.001)
    rd = random.Random(5); H = mat('haie', '#4fa870', rough=.9, tint=.3, bump=.5, scale=9)
    for i in range(52): x = -13 + i * .52; (abs(x + 3.4) > 1.0) and ball('hai', rd.uniform(.3, .42), (x, 5.95 + rd.uniform(-.05, .05), .24), H, None, (1, .8, .95), seg=20)


def carte(P, w, h, coul='#ffffff', bord=NUIT, r=.08, ep=.05):
    """Carte ou panneau blanc avec un liseré."""
    shape('c0', rrect(w, h, r), ep, mat('carte' + coul, coul, rough=.55, tint=.02), P, b=.012); shape('c1', [rrect(w, h, r), rrect(w - .05, h - .05, r * .8)], .012, mat('carteb' + bord, bord, rough=.5), P, (0, -ep / 2 - .004, 0), b=.003)


def fenetre(loc, w, h, titre, pieds=True, P=None):
    """Écran de messagerie géant sur deux pieds ; renvoie son repère (centre)."""
    e = empty('FEN', loc, P); C = mat('fen_c', '#33195f', rough=.35, coat=.5); shape('f0', rrect(w + .14, h + .14, .13), .14, C, e, (0, .075, 0), b=.025); shape('f1', rrect(w, h, .07), .03, mat('fen_b', '#f6f4ff', rough=.55, emit='#f6f4ff', power=.12), e, (0, -.035, 0), b=.004)
    shape('f2', rrect(w, .3, .06), .02, mat('fen_t', VI, rough=.45, coat=.3), e, (0, -.05, h / 2 - .15), b=.004); text('f3', titre, .26, mat('blanc', '#f4fbf8', rough=.5), (0, -.064, h / 2 - .15), e, depth=.002)
    for i, c in enumerate(('#ff6b6b', '#ffd43b', '#51cf66')): cyl('f4', .038, .02, (-w / 2 + .15 + i * .115, -.06, h / 2 - .15), mat('pt' + c, c, rough=.4), e, 'Y', b=.004)
    if pieds: [box('fp', (.12, .1, loc[2] - h / 2), (x, .06, -h / 2 - (loc[2] - h / 2) / 2), mat('pot_v', '#7a55d6', rough=.4, coat=.6, tint=.05), e, r=.02) for x in (-w * .32, w * .32)]
    return e


def barre(P, x, z, w, coul='#d0c8ea', h=.075, y=-.055):
    """Ligne de texte simulée, qui commence en x."""
    return shape('ba', rrect(w, h, h * .48, 5), .012, mat('barre' + coul, coul, rough=.6), P, (x + w / 2, y, z), b=.003)


def avatar(P, l, coul, loc, r=.17):
    e = empty('AV', loc, P); cyl('a0', r, .05, (0, 0, 0), mat('av' + coul, coul, rough=.45, coat=.2, tint=.03), e, 'Y', b=.012); shape('a1', [oval(r * 1.06, r * 1.06, 40), oval(r * .93, r * .93, 40)], .06, mat('jt_b', '#fff6e6', rough=.5), e, b=.005); text('a2', l, r * 1.35, mat('blanc', '#f4fbf8', rough=.5), (0, -.029, -.003), e, depth=.003); return e


def boite_magique(loc=(0, 0, 0), k=1.):
    """La boîte aux lettres : renvoie (repère, drapeau, porte)."""
    o = empty('BOITE', loc); o.scale = (k,) * 3; V = mat('bo_v', '#7048e8', rough=.32, coat=.7, tint=.05); F = mat('bo_f', '#5433bd', rough=.38, coat=.5, tint=.05); G = mat('bo_g', '#5a5f78', rough=.4, metal=.6); N = mat('p_trou', '#2a1846', rough=.9); OR = mat('v_badge', '#ffd43b', rough=.25, coat=.9)
    cyl('bp', .1, .95, (0, .05, .47), G, o); cyl('bp2', .34, .08, (0, .05, .04), G, o, b=.025); w, h = 1.6, .72; arc = [(-w / 2, 0), (-w / 2, h)] + [(-w / 2 * math.cos(math.radians(a)) if 0 else (-(w / 2 - .34) + .34 * math.cos(math.radians(a))), h + .34 * math.sin(math.radians(a))) for a in range(170, 89, -10)] + [((w / 2 - .34) + .34 * math.cos(math.radians(a)), h + .34 * math.sin(math.radians(a))) for a in range(90, -1, -10)] + [(w / 2, 0)]
    B = empty('bo_c', (0, 0, .95), o); shape('b0', arc, .9, V, B, (0, .1, 0), b=.04); cx = lambda L, q, dz: [(x * q, (z - .5) * q + .5 + dz) for x, z in L]; shape('bn', cx(arc, .84, .01), .02, glow('bo_int', '#ffd98a', .02), B, (0, -.392, 0), b=.002)
    D = empty('porte', (0, -.37, .07), B); a2 = [(x, z - .08) for x, z in cx(arc, .87, .02)]; shape('b1', a2, .06, F, D, (0, -.02, .0), b=.02); box('fente', (.72, .03, .06), (0, -.086, .7), N, D, r=.012); box('fent2', (.84, .04, .15), (0, -.07, .7), mat('bo_l', '#9a7bf5', rough=.3, coat=.7), D, r=.03)
    cyl('bbd', .135, .04, (0, -.06, .44), OR, D, 'Y', b=.012); text('b_at', '@', .2, mat('v_atm', '#33195f', rough=.5), (0, -.083, .445), D, depth=.004)
    A = empty('drap', (w / 2 + .04, -.12, .42), B, (0, PI / 2, 0)); cyl('dr0', .022, .62, (0, 0, .29), G, A); shape('dr1', rrect(.3, .22, .02), .03, mat('dr_r', '#f03e3e', rough=.4, coat=.6), A, (.15, 0, .5), b=.008); cyl('dr2', .05, .06, (0, 0, 0), G, A, 'X', b=.01); return o, A, D
