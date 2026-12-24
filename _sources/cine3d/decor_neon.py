"""Néo-Byte, la nuit : ville rétro-futuriste au soleil rayé, salles de la tour, enseignes au néon et objets de l'Opération Néon."""
from kit import *
import kit
from decor_cour import degrade
from persos_neon import MG, CY, YL, VI, GN, RD, INK, DK, MONO, doux, neon, cubes, pixels, motif, visible

SCR = '#120632'


def mur(): return mat('n_mur', '#1f1147', rough=.62, grain=0)
def mur2(): return mat('n_mur2', '#2c1a63', rough=.5, coat=.15, grain=0)
def noir(): return mat('n_noir', '#0c0524', rough=.6, grain=0)
def scr():
    """Fond d'écran mat, sans aucun reflet : les textes restent lisibles."""
    m = mat('n_scr', SCR, rough=1, grain=0); next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = 0; return m


def coque(): return mat('n_coque', '#33216f', rough=.58, coat=.08, grain=0)


def quads(nom, L, m, plat=False, P=None):
    """Beaucoup de petits rectangles en un seul objet. L = (x, y, z, largeur, hauteur) ; plat : posés au sol."""
    V, F = [], []
    for x, y, z, w, h in L:
        n = len(V); V += [(x + i * w / 2, y + j * h / 2, z) if plat else (x + i * w / 2, y, z + j * h / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F.append((n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new(nom); me.from_pydata(V, [], F); me.update(); me.materials.append(m); o = bpy.data.objects.new(nom, me); link(o, P); o.visible_shadow = False; return o


def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]; return '#%02x%02x%02x' % tuple(round(p + (q - p) * t) for p, q in zip(A, B))


# ================================================================ ciel, soleil, ville, sol
def ciel(soleil=(0, 3.9), r=3.5, y=20):
    degrade(((.03, '#ff5fae'), (.13, '#c02f9c'), (.27, '#6a1b86'), (.5, '#2a0b57'), (.95, '#0a0326')), .62)
    quads('bas', [(0, 20.8, -4.7, 64, 8)], neon('#ff5fae', .62))
    rd = random.Random(5); quads('etoiles', [(rd.uniform(-22, 22), 20.6, rd.uniform(6, 17), s, s) for s in [rd.choice((.05, .07, .1)) for _ in range(110)]], neon('#ffffff', 1.3))
    if soleil:
        X, Z = soleil; n = 26
        for i in range(n):
            a, b = -1 + 2 * i / n, -1 + 2 * (i + 1) / n
            trou = 0 if i > n * .56 else .012 + .06 * (1 - i / (n * .56)); 
            if i <= n * .56 and i % 2 == 0: a += trou
            p = [(math.sqrt(max(0, 1 - q * q)) * r, q * r) for q in (a + (b - a) * j / 4 for j in range(5))]
            shape('sol%d' % i, [(x, z) for x, z in p] + [(-x, z) for x, z in reversed(p)], .02, neon(mix(MG, YL, min(1, max(0, i / n * 1.25 - .1))), 1.05), None, (X, y, Z), b=0).visible_shadow = False


def ville(fin, x0=-19, x1=19, y=14, hmin=1.2, hmax=4.6, seed=11, z0=-1.2, creux=2.6, pas=1., p=1., eteint=None):
    """Immeubles noirs cernés de néon, fenêtres allumées ; creux = demi-largeur dégagée devant le soleil."""
    rd = random.Random(seed); x = x0; B = mat('n_bat', '#120733', rough=.7, grain=0); W = {YL: [], CY: [], MG: []}; E = {MG: [], CY: []}
    while x < x1:
        w = rd.uniform(.9, 1.9) * pas; h = rd.uniform(hmin, hmax); c = x + w / 2
        if abs(c) < creux: h *= .45
        yy = y + rd.uniform(0, 1.5); box('bat', (w, 1.2, h - z0), (c, yy + .6, (h + z0) / 2), B, r=.02); k = rd.choice((MG, CY)); e = .05
        E[k] += [(c, yy - .03, h, w, e), (c - w / 2, yy - .03, (h + z0) / 2, e, h - z0), (c + w / 2, yy - .03, (h + z0) / 2, e, h - z0)]
        if rd.random() < .4: E[k].append((c + rd.uniform(-.2, .2) * w, yy - .03, h + .35, .04, .7))
        zz = h - .3
        while zz > z0 + .2:
            u = c - w / 2 + .2
            while u < c + w / 2 - .15:
                if rd.random() < .34: W[rd.choice((YL, YL, CY, MG))].append((u, yy - .02, zz, .1, .15))
                u += .22
            zz -= .3
        x += w + rd.uniform(.08, .3)
    ms = []
    for k, L in E.items(): m = neon(k, .75 * p, 'n_cont' + k); ms.append((m, .75 * p)); quads('contours', L, m)
    for k, L in W.items(): m = neon(k, 1.0 * p, 'n_fen' + k); ms.append((m, 1.0 * p)); quads('fenetres', L, m) if L else None
    return ms


def sol(y0=-6, y1=3.2, x=7, coul=MG, pas=.8, p=.95, z=0., rough=.24):
    """Sol sombre et brillant, quadrillé de lignes lumineuses."""
    box('sol', (2 * x, y1 - y0, .2), (0, (y0 + y1) / 2, z - .1), mat('n_sol', '#0d0528', rough=rough, coat=.2, grain=0), r=0); L = []; n = int(x / pas)
    L += [(i * pas, (y0 + y1) / 2, z + .004, .022, y1 - y0) for i in range(-n, n + 1)]; q = y0
    while q < y1: L.append((0, q, z + .004, 2 * x, .022)); q += pas
    return quads('grille', L, neon(coul, p, 'n_grille'), True)


def tube_neon(pts, c=CY, r=.022, p=2.0, P=None, closed=False, loc=(0, 0, 0)): o = tube('tn', pts, r, neon(c, p), P, loc, closed=closed, smooth=False); o.visible_shadow = False; return o


def cadre_neon(w, h, c=CY, loc=(0, 0, 0), P=None, r=.08, e=.02, p=2.0): return tube_neon([(x, 0, z) for x, z in rrect(w, h, r, 5)], c, e, p, P, True, loc)


def salle(ton=MG, ton2=CY, baie=None, y=3.0, x=5.6, h=4.7):
    """Salle de la tour. baie = (largeur, bas, haut) : grande fenêtre sur la ville."""
    M, M2 = mur(), mur2()
    if baie:
        w, a, b = baie; box('m', (2 * x, .3, a), (0, y + .15, a / 2), M, r=0); box('m', (2 * x, .3, h - b), (0, y + .15, (h + b) / 2), M, r=0)
        for sg in (-1, 1): box('m', (x - w / 2, .3, b - a), (sg * (x + w / 2) / 2, y + .15, (a + b) / 2), M, r=0)
        cadre_neon(w + .1, b - a + .1, ton2, (0, y - .04, (a + b) / 2), r=.12, e=.03); [box('mont', (.05, .1, b - a), (q * w / 4, y + .1, (a + b) / 2), noir(), r=0) for q in (-1, 0, 1)]
        box('appui', (w + .4, .3, .08), (0, y - .1, a - .06), M2, r=.02)
    else:
        box('m', (2 * x, .3, h), (0, y + .15, h / 2), M, r=0)
    for sg in (-1, 1):
        box('cote', (.3, 9, h), (sg * (x + .15), -1.2, h / 2), M, r=0)
        for i, q in enumerate((y - .35, y - 2.6)): box('pil', (.5, .5, h), (sg * (x - .3), q, h / 2), M2, r=.05); tube_neon([(sg * (x - .3), q - .27, .25), (sg * (x - .3), q - .27, h - .3)], ton if i % 2 else ton2, .03)
    tube_neon([(-x, y - .03, .07), (x, y - .03, .07)], ton2, .025); box('plinthe', (2 * x, .06, .2), (0, y - .02, .1), noir(), r=0)
    box('plaf', (2 * x, 9, .2), (0, -1.2, h + .1), noir(), r=0)
    for q in (y - 1.2, y - 3.4): tube_neon([(-x + 1.2, q, h - .12), (x - 1.2, q, h - .12)], ton, .035)


# ================================================================ panneaux et textes
def largeur(t, font=None):
    """Largeur approchée d'un mot, pour une taille de 1."""
    return len(t) * .55 if font else sum(.49 if c.isupper() else .27 if c in " .,:!'il" else .8 if c == '→' else .37 for c in t)


def plaque(txt, loc, coul=CY, taille=.3, f=None, w=None, h=None, P=None, enc=INK, font=None, k=1., fin=None):
    """Mot clair sur plaque sombre cernée de néon ; plusieurs lignes possibles avec une liste."""
    L = txt if isinstance(txt, list) else [txt]; w = w or max(largeur(t, font) for t in L) * taille + taille * 1.1; h = h or taille * (.75 + 1.08 * len(L)); e = empty('plaque', loc, P)
    shape('pl0', rrect(w, h, min(.12, h * .25)), .06, scr(), e, b=.01); cadre_neon(w, h, coul, (0, -.035, 0), e, min(.12, h * .25), .014 + taille * .012, 1.9)
    for i, t in enumerate(L): text('pl1', t, taille * 1.25, doux(glow('n_t' + enc, enc, 1.15)), (0, -.046, (len(L) - 1) * taille * .56 - i * taille * 1.12 + .01), e, depth=.004, **({'font': font} if font else {}))
    if f is not None:
        keys(e, 'scale', [(0, (.0001,) * 3, 'CONSTANT'), (f, (.0001,) * 3, 'BACK', 'EASE_OUT'), (f + 9, (k,) * 3)]); show(e, f, fin)
    return e


def ecran(w, h, coul=CY, loc=(0, 0, 0), P=None, ep=.12, pied=False):
    """Écran sombre dans une coque, cerné de néon ; le contenu se pose à y = -.085 environ."""
    e = empty('ecran', loc, P); shape('e0', rrect(w + .16, h + .16, .12), ep, coque(), e, (0, .06, 0), b=.02); shape('e1', rrect(w, h, .07), .02, scr(), e, (0, -.025, 0), b=.003); s = cadre_neon(w + .02, h + .02, coul, (0, -.035, 0), e, .08, .018); e['w'], e['h'] = w, h
    if pied: box('ep', (.16, .12, loc[2] - h / 2), (0, .08, -h / 2 - (loc[2] - h / 2) / 2), coque(), e, r=.02); box('es', (w * .5, .5, .06), (0, .08, -loc[2] + .03), coque(), e, r=.02)
    return e, s


def mono(txt, taille, coul, loc, P, p=1.2, align='LEFT'):
    o = text('mono', txt, taille * 1.25, doux(glow('n_t' + coul, coul, p)), loc, P, font=MONO, depth=.003); o.data.align_x = align; return o


def tape(txt, taille, coul, loc, P, f0, pas, fin=None, p=1.2):
    """Texte tapé lettre par lettre (police à chasse fixe)."""
    L = []
    for i, c in enumerate(txt):
        if c == ' ': continue
        o = mono(c, taille, coul, (loc[0] + (i + .5) * taille * .55, loc[1], loc[2]), P, p, 'CENTER'); show(o, round(f0 + i * pas), fin); L.append(o)
    return L


# ================================================================ matériel et logiciels (hall)
def tour_pc(loc, P=None):
    """Tour d'ordinateur : renvoie repère, façade détachable, voyant."""
    e = empty('TOUR', loc, P); C = coque(); K = noir(); box('t0', (.92, 1.0, 1.75), (0, .1, .9), C, e, r=.05); f = empty('facade', (0, -.42, .9), e); shape('t1', rrect(.86, 1.66, .07), .06, mur2(), f, b=.012)
    for i in range(2): shape('t2', rrect(.66, .15, .03), .02, K, f, (0, -.045, .62 - i * .22), b=.004)
    v = doux(glow('n_voy', GN, 2.2)); tube('t3', [(.13 * math.cos(2 * PI * i / 32), 0, .13 * math.sin(2 * PI * i / 32)) for i in range(32)], .02, v, f, (0, -.055, -.5), closed=True); tube('t4', [(0, 0, .02), (0, 0, .1)], .018, v, f, (0, -.055, -.47))
    for sg in (-1, 1): tube_neon([(sg * .4, -.05, -.7), (sg * .4, -.05, .75)], VI, .014, 1.8, f)
    return e, f, v


def processeur(k=1.):
    e = empty('CPU'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; shape('c0', rrect(.9, .9, .06), .1, mat('n_cpu', '#1f7a55', rough=.5, coat=.2, grain=0), g, b=.012); shape('c1', rrect(.56, .56, .05), .06, mat('n_alu', '#c3cbe0', rough=.35, metal=.7, grain=.02), g, (0, -.09, 0), b=.015); shape('c2', rrect(.3, .3, .03), .01, mat('n_alu2', '#8f98b4', rough=.4, metal=.6, grain=.02), g, (0, -.137, 0), b=.003); O = mat('n_or', '#ffcf4a', rough=.3, metal=.8, grain=.02)
    for i in range(6):
        q = -.35 + i * .14
        for sg in (-1, 1): box('b', (.05, .05, .16), (q, 0, sg * .52), O, g, r=.008); box('b', (.16, .05, .05), (sg * .52, 0, q), O, g, r=.008)
    return e


def barrette(k=1.):
    e = empty('RAM'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; shape('r0', rrect(1.6, .46, .03), .06, mat('n_cpu', '#1f7a55', rough=.5, coat=.2, grain=0), g, b=.008); K = mat('n_puce', '#151022', rough=.5, coat=.2, grain=0); O = mat('n_or', '#ffcf4a', rough=.3, metal=.8, grain=.02)
    for i in range(5): shape('r1', rrect(.23, .26, .02), .05, K, g, (-.62 + i * .31, -.06, .05), b=.008)
    quads('r2', [(-.75 + i * .1, -.041, -.17, .06, .11) for i in range(16)], O, P=g); return e


def disque(k=1.):
    e = empty('HDD'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; shape('h0', rrect(1.05, .78, .07), .14, mat('n_alu2', '#8f98b4', rough=.4, metal=.6, grain=.02), g, b=.015); cyl('h1', .32, .03, (-.12, -.1, 0), mat('n_plat', '#e6ecfa', rough=.12, metal=1, grain=0), g, 'Y', b=.004); cyl('h2', .08, .05, (-.12, -.12, 0), coque(), g, 'Y'); a = empty('bras', (.38, -.14, -.24), g, (0, -.75, 0)); box('h3', (.07, .03, .5), (0, 0, .22), mat('n_puce', '#151022', rough=.5, coat=.2, grain=0), a, r=.01); cyl('h4', .07, .05, (0, 0, 0), coque(), a, 'Y'); return e, a


def fen_logiciel(genre, k=1.):
    """Fenêtre de programme, en lumière : navigateur, texte ou jeu."""
    e = empty('LOGICIEL'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; W = doux(glow('n_t' + INK, INK, 1.15)); shape('w0', rrect(1.25, .92, .08), .04, mat('n_holo', '#4a1160', rough=.6, alpha=.86, grain=0), g, b=.006); shape('w1', rrect(1.25, .19, .06), .02, neon(MG, .75, 'n_barre'), g, (0, -.03, .365), b=.003); cadre_neon(1.25, .92, MG, (0, -.035, 0), g, .08, .016)
    quads('w2', [(-.53 + i * .1, -.046, .365, .055, .055) for i in range(3)], W, P=g); Y = -.05
    if genre == 'globe':
        t = lambda pts: tube('gl', pts, .016, W, g, (0, Y, -.09), smooth=False); [t([(rx * math.cos(2 * PI * i / 40), 0, .29 * math.sin(2 * PI * i / 40)) for i in range(41)]) for rx in (.29, .13)]; [t([(-q, 0, z), (q, 0, z)]) for z, q in ((0, .29), (.14, .25), (-.14, .25))]
    elif genre == 'texte': [shape('l', rrect(w, .06, .028, 4), .01, W, g, (-.45 + w / 2, Y, .16 - i * .145), b=.002) for i, w in enumerate((.9, .74, .9, .5))]
    else:
        tube('ma', [(x, 0, z) for x, z in rrect(.86, .42, .2, 8)], .02, W, g, (0, Y, -.09), closed=True, smooth=False); box('m1', (.2, .02, .05), (-.22, Y, -.09), W, g, r=0); box('m1', (.05, .02, .2), (-.22, Y, -.09), W, g, r=0); [cyl('m2', .045, .02, (x, Y, z), neon(c, 1.6), g, 'Y', b=0) for x, z, c in ((.16, -.04, YL), (.28, -.14, CY))]
    return e


# ================================================================ objets des autres salles
def enveloppe(k=1.):
    e = empty('ENV'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; shape('v0', rrect(1.6, 1.02, .07), .08, mat('n_pap', '#f3eaff', rough=.6, emit='#f3eaff', power=.12, grain=0), g, b=.015); tube('v1', [(-.78, 0, .47), (0, 0, -.08), (.78, 0, .47)], .022, neon(MG, 1.5), g, (0, -.06, 0), smooth=False); tube('v2', [(-.78, 0, -.47), (-.22, 0, .06)], .014, neon(MG, 1.5), g, (0, -.058, 0), smooth=False); tube('v2', [(.78, 0, -.47), (.22, 0, .06)], .014, neon(MG, 1.5), g, (0, -.058, 0), smooth=False); cadre_neon(1.6, 1.02, MG, (0, -.05, 0), g, .07, .02, 1.7); return e


def hamecon(L=6.):
    """Hameçon brillant, origine à la pointe ; le fil monte de L."""
    e = empty('HAMECON'); O = mat('n_acier', '#ffd75a', rough=.22, metal=.9, grain=.02, emit='#ffb400', power=.12); R = .2; tube('ha', [(0, 0, .72), (0, 0, .2)] + [(-R + R * math.cos(a), 0, R * math.sin(a)) for a in [-PI * i / 12 for i in range(0, 12)]] + [(-2 * R, 0, .16)], .034, O, e, smooth=False); lathe('hp', [(.0, .13), (.05, 0), (0, 0)], O, (-2 * R, 0, .15), e, 16); tube('hb', [(-2 * R + .02, 0, .2), (-2 * R + .13, 0, .08)], .018, O, e); tube('ho', [(.05 * math.cos(2 * PI * i / 16), 0, .76 + .05 * math.sin(2 * PI * i / 16)) for i in range(16)], .015, O, e, closed=True); f = cyl('fil', .009, L, (0, 0, .8 + L / 2), neon(INK, .9), e, b=0); f.visible_shadow = False; return e, f


def triangle(k=1.):
    e = empty('ALERTE'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; T = lambda r: [(r * math.cos(PI / 2 + 2 * PI * i / 3), r * math.sin(PI / 2 + 2 * PI * i / 3)) for i in range(3)]; shape('a0', T(.8), .1, mat('n_jaune', YL, rough=.5, emit=YL, power=.35, grain=0), g, b=.07); K = mat('n_enc', '#1a0016', rough=.6, grain=0); shape('a1', [(-.085, .36), (.085, .36), (.05, -.1), (-.05, -.1)], .03, K, g, (0, -.13, 0), b=.02); cyl('a2', .075, .05, (0, -.13, -.25), K, g, 'Y'); return e


def rack(loc, h=2.6, w=1.0, coul=MG, fin=228, seed=1, P=None, prof=.8):
    """Armoire de serveur dont les voyants clignotent."""
    e = empty('RACK', loc, P); rd = random.Random(seed); box('k0', (w, prof, h), (0, prof / 2, h / 2), coque(), e, r=.04); shape('k1', rrect(w - .12, h - .12, .04), .02, noir(), e, (0, -.005, h / 2), b=.003); cadre_neon(w - .04, h - .04, coul, (0, -.02, h / 2), e, .06, .018); n = int((h - .2) / .24); A = {0: [], 1: [], 2: []}
    for i in range(n):
        z = .2 + i * .24; shape('k2', rrect(w - .24, .17, .03), .03, mur2(), e, (0, -.02, z), b=.004); quads('k3', [(-w / 2 + .22 + j * .055, -.042, z, .022, .08) for j in range(5)], noir(), P=e)
        for j in range(3): A[rd.randint(0, 2)].append((w / 2 - .2 - j * .09, -.044, z, .05, .05))
    for a, L in A.items():
        if not L: continue
        m = doux(glow('n_led%s%d' % (e.name, a), (GN, GN, CY)[a], 1.8)); quads('k4', L, m, P=e); f = 1 + a * 3
        while f < fin: key_glow(m, f, power=rd.choice((1.9, 1.9, .3))); f += rd.randint(5, 14)
    return e


def portable(coul=CY, k=1.):
    """Ordinateur portable ; renvoie repère et écran (centre)."""
    e = empty('PORTABLE'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; box('p0', (1.5, 1.0, .08), (0, -.35, .04), coque(), g, r=.03); quads('p1', [(-.55 + i * .122, -.62 + j * .13, .083, .09, .09) for i in range(10) for j in range(4)], mat('n_touche', '#5a45a8', rough=.6, grain=0), True, g); s = empty('pe', (0, .2, .56), g, (-.14, 0, 0)); shape('p2', rrect(1.5, .96, .06), .05, coque(), s, b=.015); shape('p3', rrect(1.36, .82, .04), .01, scr(), s, (0, -.045, 0), b=.002); cadre_neon(1.4, .86, coul, (0, -.045, 0), s, .05, .014); return e, s


def paquet(txt, coul=YL, taille=.24, w=1.75):
    e = empty('PAQUET'); shape('q0', rrect(w, .46, .1), .1, scr(), e, b=.012); cadre_neon(w, .46, coul, (0, -.06, 0), e, .1, .02); mono(txt, taille, coul, (0, -.075, 0), e, 1.3, 'CENTER'); return e


def oeil_espion(k=1.):
    """Drone espion : gros œil rouge, paupières, deux petits rotors. Renvoie repère, iris, paupières."""
    e = empty('ESPION'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; ball('o0', .42, (0, .08, 0), mat('n_espion', '#241a4a', rough=.35, metal=.35, coat=.3, grain=0), g); ball('o1', .36, (0, -.08, 0), mat('n_blanc', '#f3eaff', rough=.3, coat=.4, emit='#f3eaff', power=.15, grain=0), g); i = empty('iris', (0, -.08, 0), g); lathe('o2', [(0, .012), (.17, .0), (.165, -.03)], neon(RD, 1.5), (0, -.352, 0), i, 40, (PI / 2, 0, 0)); cyl('o3', .075, .03, (0, -.36, 0), mat('n_enc', '#1a0016', rough=.6, grain=0), i, 'Y', b=.004); quads('o4', [(.05, -.385, .06, .045, .045)], neon('#ffffff', 1.5), P=i); P = []
    for sg in (1, -1): p = empty('paup', (0, .0, 0), g); o = ball('o5', .425, (0, 0, 0), mat('n_espion', '#241a4a', rough=.35, metal=.35, coat=.3, grain=0), p, (1, 1.03, 1)); m = o.modifiers.new('c', 'BOOLEAN'); m.operation = 'INTERSECT'; m.solver = 'FAST'; b = box('coupe', (2, 2, 1), (0, 0, sg * .5), None, p, r=0); b.hide_render = b.hide_viewport = True; m.object = b; P.append(p)
    for sg in (-1, 1): tube('o6', [(sg * .36, .08, .12), (sg * .62, .08, .34)], .03, coque(), g); cyl('o7', .045, .12, (sg * .62, .08, .38), coque(), g); r = box('o8', (.62, .05, .015), (sg * .62, .08, .46), neon(RD, 1.2), g, r=0); [key(r, 'rotation_euler', f, (0, 0, a), 'LINEAR') for f, a in ((1, 0), (301, 190))]
    tube('o9', [(0, .08, .4), (0, .08, .62)], .015, coque(), g); ball('o10', .045, (0, .08, .64), neon(RD, 2.2), g); return e, i, P


def cadenas(coul=GN, k=1.):
    """Renvoie repère et anse (fermée à z = 0)."""
    e = empty('CADENAS'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; a = empty('anse', (0, 0, 0), g); tube('d0', [(-.2, 0, 0), (-.2, 0, .3)] + [(-.2 * math.cos(PI * i / 12), 0, .3 + .2 * math.sin(PI * i / 12)) for i in range(1, 12)] + [(.2, 0, .3), (.2, 0, 0)], .05, mat('n_alu', '#c3cbe0', rough=.35, metal=.7, grain=.02), a, smooth=False); shape('d1', rrect(.64, .5, .08), .2, mat('n_cad' + coul, coul, rough=.45, coat=.2, emit=coul, power=.35, grain=0), g, (0, 0, -.22), b=.025); K = mat('n_enc', '#1a0016', rough=.6, grain=0); cyl('d2', .065, .03, (0, -.13, -.17), K, g, 'Y', b=.004); shape('d3', [(-.03, 0), (.03, 0), (.045, -.18), (-.045, -.18)], .02, K, g, (0, -.13, -.18), b=.004); return e, a


def lueur_ampoule():
    """Verre allumé : presque blanc au centre, orangé sur les bords."""
    if 'n_allume' in kit._M: return kit._M['n_allume']
    m = bpy.data.materials.new('n_allume'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position, el[0].color = .08, (*lin('#fff7c4'), 1); el[1].position, el[1].color = .95, (*lin('#ff8a1f'), 1); e = el.new(.45); e.color = (*lin('#ffd83a'), 1)
    nt.links.new(lw.outputs['Facing'], r.inputs[0]); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = 1.35; nt.links.new(r.outputs[0], em.inputs[0]); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], o.inputs[0]); kit._M['n_allume'] = doux(m); return m


def ampoule(loc, P=None):
    """Grosse ampoule ; renvoie repère, verre éteint, verre allumé."""
    e = empty('AMPOULE', loc, P); pr = [(.0, .86), (.16, .84), (.3, .74), (.39, .58), (.4, .44), (.34, .27), (.22, .1), (.18, -.02)]; off = lathe('b0', pr, mat('n_verre', '#4a35a0', rough=.18, coat=.6, grain=0), parent=e); on = lathe('b1', pr, lueur_ampoule(), parent=e); on.visible_shadow = False; A = mat('n_alu', '#c3cbe0', rough=.35, metal=.7, grain=.02); lathe('b2', [(.19, .0)] + [(.19 if i % 2 else .165, -.03 - i * .035) for i in range(7)] + [(.1, -.3), (0, -.31)], A, parent=e)
    tube('b3', [(-.09, -.02, .1), (-.07, -.02, .4), (-.03, -.02, .32), (0, -.02, .42), (.03, -.02, .32), (.07, -.02, .4), (.09, -.02, .1)], .012, neon('#fff6c0', 2.4), e, smooth=False); return e, off, on


def routeur(coul=CY, k=1.):
    e = empty('BOX'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; box('x0', (1.3, .7, .3), (0, 0, .2), coque(), g, r=.07); shape('x1', rrect(1.16, .18, .06), .02, noir(), g, (0, -.35, .2), b=.004); tube_neon([(-.6, -.36, .06), (.6, -.36, .06)], coul, .016, 2, g); L = []
    for i in range(4): m = doux(glow('n_bx%d' % i, GN, 2)); quads('x2', [(-.33 + i * .22, -.375, .2, .08, .08)], m, P=g); [key_glow(m, f, power=2.1 if (f // 7 + i) % 3 else .3) for f in range(1, 230, 7)]
    for x in (-.45, .45): tube('x3', [(x, .15, .3), (x * 1.12, .15, .95)], .035, coque(), g); ball('x4', .05, (x * 1.12, .15, .97), neon(coul, 2), g)
    return e


def nuage(loc, k=1., coul=CY):
    e = empty('NUAGE', loc); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; B = [(-1.05, -.12, .42), (-.45, .2, .55), (.25, .3, .66), (.9, .02, .5), (1.25, -.2, .33), (0, -.2, .5), (-.6, -.25, .4), (.6, -.25, .42)]; M = mat('n_nuage', '#2b1a6b', rough=.7, emit='#5a37d8', power=.28, grain=0)
    for x, z, r in B: ball('nu', r, (x, .1, z), M, g, (1, .55, 1), 32)
    pts = []
    for i in range(120):
        a = 2 * PI * i / 120; d = Vector((math.cos(a), math.sin(a))); best = 0
        for x, z, r in B:
            c = Vector((x, z)); b = d.dot(c); q = r * r - (c.length_squared - b * b)
            if q > 0: best = max(best, b + math.sqrt(q))
        pts.append((d.x * (best + .03), 0, d.y * (best + .03)))
    tube_neon(pts, coul, .026, 1.8, g, True, (0, .1, 0)); return e


def bouclier(k=1., coul=GN):
    e = empty('BOUCLIER'); g = empty('g', (0, 0, 0), e); g.scale = (k,) * 3; H = [(0, .55), (.2, .46), (.46, .4)]; R = H + [(.46, .02), (.38, -.24), (.2, -.45), (0, -.58)]; pts = R + [(-x, z) for x, z in reversed(R[1:-1])]; shape('u0', pts, .1, mat('n_bou', '#0e5a44', rough=.5, emit=coul, power=.14, grain=0), g, b=.02); tube_neon([(x, 0, z) for x, z in pts], coul, .028, 1.8, g, True, (0, -.07, 0)); tube('u1', [(-.2, 0, -.03), (-.05, 0, -.2), (.23, 0, .18)], .05, neon('#ffffff', 1.3), g, (0, -.1, 0), smooth=False); return e


def lettre_pix(rows, c, coul, ep=2.2, p=.5):
    """Grande lettre en cubes lumineux."""
    e = empty('LETTRE'); cubes('le', [(x, 0, z) for x, z in motif(rows, 'X')], c, mat('n_le' + coul, coul, rough=.45, emit=coul, power=p, grain=0), e, prof=ep); return e
