"""Lulu la mécanicienne et Pistache le petit singe."""
from kit import *
import kit
from persos_plan import Petit, Pantin, Graphito
from decor_atelier import cle_plate


class Lulu(Petit):
    def __init__(s, loc=(0, 0, 0), rot=0., cle=True):
        super().__init__(loc, rot, haut='#ff8f26', bas='#1a66bd', peau='#f5c99b', cheveux='#b5541c', coupe=None, tablier='#1c7ed6', nom='LULU')
        K, T = s.corps, s.tete; SA = mat('l_sal', '#1c7ed6', rough=.7, tint=.08, bump=.05, scale=30); JA = mat('l_bouton', '#ffd43b', rough=.3, coat=.8); CA = mat('l_casq', '#e8590c', rough=.55, coat=.25, tint=.05); CF = mat('l_visiere', '#c2410c', rough=.5, coat=.3)
        CU = mat('l_cuir', '#343a40', rough=.6); VE = mat('l_verre', '#8fd3ff', rough=.05, coat=1, emit='#4db8ff', power=.25); C = kit._M['p_c#b5541c']
        # salopette : bavette, bretelles, poche, boutons
        shape('bav', rrect(.2, .17, .03), .02, SA, K, (0, -.139, .225), (PI / 2 - .16, 0, 0), b=.008); shape('poche', rrect(.1, .07, .015), .012, mat('l_poche', '#1864ab', rough=.7), K, (0, -.157, .2), (PI / 2 - .16, 0, 0), b=.004)
        for x in (-1, 1): tube('bret', [(x * .08, -.142, .29), (x * .088, -.115, .35), (x * .09, -.03, .392), (x * .08, .09, .33), (x * .06, .135, .22)], .017, SA, K); ball('bout', .017, (x * .077, -.153, .285), JA, K, (1, .6, 1))
        # couettes
        for x in (-1, 1):
            q = empty('couette', (x * .235, .03, .23), T, (0, x * .5, 0)); ball('c1', .078, (x * .05, 0, -.03), C, q, (.95, .9, 1.15)); ball('c2', .055, (x * .07, 0, -.115), C, q, (.85, .85, 1.2)); tube('elas', [(x * .012 + .034 * math.cos(2 * PI * i / 16) * .4, .034 * math.sin(2 * PI * i / 16), .034 * math.cos(2 * PI * i / 16)) for i in range(16)], .013, JA, q, closed=True)
        # casquette tournée un peu sur le côté, lunettes de soudeur
        q = empty('casq', (0, .012, .245), T, (-.2, 0, .32)); r = .272
        o = lathe('ca1', [(r * math.sin(math.radians(a)), r * .95 * math.cos(math.radians(a))) for a in range(0, 79, 6)] + [(r * .93, r * .19)], CA, (0, 0, 0), q); o.scale = (1, .97, 1); ball('ca2', .022, (0, 0, r * .955), CF, q)
        V = [(.2 * math.cos(math.radians(a)), .17 * math.sin(math.radians(a)) - .0) for a in range(180, 361, 10)]; shape('vis', V + [(.17, .03), (0, .055), (-.17, .03)], .014, CF, q, (0, -.21, .065), (.22, 0, 0), b=.007)
        g = empty('lun', (0, .012, .245), T, (-.36, 0, 0)); tube('sang', [(.279 * math.cos(2 * PI * i / 40), .273 * math.sin(2 * PI * i / 40), .105 + .0 * i) for i in range(40)], .014, CU, g, closed=True).scale = (.945, .945, 1)
        for x in (-.078, .078):
            e = empty('lu', (x, -.262, .112), g, (0, 0, x * 1.1)); lathe('lu1', [(.044, -.02), (.062, -.01), (.066, .02), (.056, .03), (.046, .022)], CU, (0, 0, 0), e, rot=(PI / 2, 0, 0)); ball('lu2', .05, (0, -.008, 0), VE, e, (1, .35, 1)); ball('lu3', .011, (-.018, -.03, .02), glow('g_refl', '#ffffff', 1.6), e, (1.5, .4, .8))
        ball('cambouis', .02, (.118, -.196, .165), mat('l_camb', '#4a4a50', rough=.9), T, (1.3, .3, .6))
        mat('chrome', '#d9e2ea', rough=.38, metal=.55, coat=.3, grain=.05)
        s.cle = cle_plate(s.bras[1][2], (0, -.02, -.02), (PI / 2 + .2, 0, 0), .95) if cle else None


class Pistache(Pantin):
    """Petit singe brun, environ 65 cm. Sa pancarte de poids est facultative."""
    zs, rp = .275, .016

    def __init__(s, loc=(0, 0, 0), rot=0., poids=None, k=1.):
        P = mat('s_poil', '#8a5229', rough=.85, tint=.22, bump=.25, scale=16); F = mat('s_face', '#f0c993', rough=.65, tint=.05); IN = mat('p_oeil', '#1d1712', rough=.15, coat=1); BR = mat('p_bouche', '#7a2a1c', rough=.6); RO = mat('s_gilet', '#d9342b', rough=.6, tint=.06); JA = mat('l_bouton', '#ffd43b', rough=.3, coat=.8)
        s.root = empty('PISTACHE', loc, rot=(0, 0, rot)); s.root.scale = (k,) * 3; s.pieds = []
        for x in (-.075, .075): p = empty('s_pied', (x, 0, 0), s.root); ball('s_p', .055, (0, -.03, .035), F, p, (.85, 1.35, .6)); cyl('s_j', .038, .14, (0, .0, .1), P, p, b=.01); s.pieds.append(p)
        K = s.corps = empty('s_corps', (0, 0, .15), s.root); ball('s_c', .15, (0, 0, .12), P, K, (.92, .85, 1.1)); ball('s_v', .115, (0, -.05, .1), F, K, (.85, .75, 1.05))
        o = lathe('gil', [(.142, .03), (.15, .1), (.137, .19), (.1, .25), (.085, .245)], RO, (0, .012, .0), K, sharp=30); o.scale = (.97, .86, 1)
        for z in (.09, .15): ball('gb', .013, (0, -.128, z), JA, K, (1, .5, 1))
        tube('queue', [(0, .1, .02), (.06, .22, .0), (.2, .27, .08), (.27, .22, .24), (.2, .16, .3), (.15, .17, .23)], .022, P, K)
        T = s.tete = empty('s_tete', (0, 0, .28), K); ball('s_t', .168, (0, 0, .15), P, T, (1, .92, .98)); ball('s_f1', .1, (-.045, -.082, .185), F, T, (.75, .72, .85)); ball('s_f2', .1, (.045, -.082, .185), F, T, (.75, .72, .85)); ball('s_f3', .098, (0, -.095, .085), F, T, (1.15, .85, .75))
        for x in (-1, 1): ball('s_o', .066, (x * .178, .01, .16), P, T, (.5, 1, 1)); ball('s_o2', .042, (x * .19, -.012, .16), F, T, (.5, 1, 1))
        for x in (-.016, .016): ball('s_n', .0075, (x, -.182, .118), BR, T)
        for x, z, a in ((-.03, .325, -.5), (.0, .34, 0), (.03, .325, .5)): lathe('s_ep', [(0, 0), (.022, 0), (.012, .045), (0, .075)], P, (x, 0, z - .035), T, rot=(.2, a, 0), seg=12)
        s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.05, .05):
            e = empty('s_oe', (x, -.152, .2), T); ball('so', .024, (0, 0, 0), IN, e, (.9, .45, 1.2)); q = empty('s_pu', (0, 0, 0), e); ball('sr', .008, (.007, -.0105, .012), glow('g_refl', '#ffffff', 1.6), q); s.yeux.append(e); s.pupilles.append(q)
            b = empty('s_so', (x, -.158, s.zs), T); tube('ss', [(-.026, .005, -.003), (0, -.002, .005), (.026, .005, -.003)], .0065, mat('s_sourc', '#4a2a12', rough=.8), b); s.sourc.append(b)
        y, z = -.176, .075
        ri = [(.045 * math.cos(math.radians(a)), .01 + .045 * math.sin(math.radians(a))) for a in range(180, 361, 12)]
        s.bouches = {'sourire': [shape('sb1', ri, .02, BR, T, (0, y + .006, z), b=.003)], 'oh': [shape('sb2', oval(.02, .024, 24), .02, BR, T, (0, y + .006, z - .003), b=.003)],
                     'triste': [tube('sb3', [(-.034, y + .012, z - .014), (0, y - .001, z + .006), (.034, y + .012, z - .014)], .007, BR, T)], 'plat': [tube('sb4', [(-.03, y + .008, z), (0, y, z), (.03, y + .008, z)], .007, BR, T)]}
        s.bras = []
        for sg in (-1, 1):
            ep = empty('s_ep', (sg * .125, 0, .21), K); ball('se', .042, (0, 0, 0), P, ep); cyl('sh', .033, .13, (0, 0, -.065), P, ep, b=.01); co = empty('s_co', (0, 0, -.13), ep); ball('sc', .033, (0, 0, 0), P, co); cyl('sa', .031, .11, (0, 0, -.055), P, co, b=.01)
            ma = empty('s_ma', (0, 0, -.125), co); ball('sm', .037, (0, 0, -.01), F, ma, (.95, .8, 1.1)); s.bras.append((ep, co, ma))
        if poids: e = empty('pds', (0, -.145, .1), K, (-.12, 0, 0)); shape('pd1', rrect(.26, .15, .025), .012, mat('blanc', '#f4fbf8', rough=.5), e, b=.004); text('pd2', poids, .098, mat('enc_l', '#0b3954', rough=.6), (0, -.0115, 0), e, depth=.001)

    bouche = Graphito.bouche
