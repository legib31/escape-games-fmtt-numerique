"""L'intérieur de la mémoire de Clé-Mentine : une ville de puces et de circuits lumineux."""
from kit import *
import kit
from decor_cour import degrade, carte, barre
CY, CF, NUIT = '#3bc9db', '#0b7285', '#141a33'


def pistes(L, m=None, r=.022, z=.012):
    """Pistes lumineuses au sol : liste de lignes brisées (x, y)."""
    m = m or glow('piste', CY, 1.5); P = glow('pastille', '#99f2ff', 2.2); m.cycles.emission_sampling = 'NONE'; P.cycles.emission_sampling = 'NONE'
    for pts in L:
        o = tube('piste', [(x, y, 0) for x, y in pts], r, m, None, (0, 0, z), smooth=False); o.scale = (1, 1, .35)
        for x, y in (pts[0], pts[-1]): shape('past', [oval(.085, .085, 28), oval(.045, .045, 28)], .012, P, None, (x, y, z), (0, 0, 0), b=.002)


def impulsion(pts, f0, d, coul='#e6fdff', fin=None, r=.05):
    """Point de lumière qui parcourt une piste en d images."""
    m = glow('imp' + coul, coul, 7); o = ball('imp', r, (*pts[0], .05), m, None, seg=14); o.visible_shadow = False; L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    for p, l in zip(pts, L): key(o, 'location', f0 + d * l / L[-1], (*p, .05), 'LINEAR')
    show(o, f0, f0 + d)


def puce(loc, w=1.2, d=1., h=.6, txt=None, leds=0, rz=0., seed=1):
    """Circuit intégré noir, broches dorées, lumières en façade."""
    e = empty('PUCE', loc, rot=(0, 0, rz)); N = mat('pu_n', '#123039', rough=.42, coat=.4, tint=.1); G = mat('pu_g', '#d9a441', rough=.35, metal=.7, tint=.08); box('pu', (w, d, h), (0, 0, h / 2 + .05), N, e, r=.03); n = int(w / .16)
    for i in range(n): box('br', (.06, .14, .1), (-w / 2 + (i + .5) * w / n, -d / 2 - .06, .05), G, e, r=.01, seg=1)
    if txt: text('put', txt, .34, glow('pu_t', '#99f2ff', 1.6), (0, -d / 2 - .006, h * .55 + .05), e, depth=.003)
    if leds:
        rd = random.Random(seed); A = [glow('led_c', '#5fe9ff', 3.0), glow('led_o', '#ffb14a', 2.8), mat('led_e', '#0e4955', rough=.4)]; [setattr(m.cycles, 'emission_sampling', 'NONE') for m in A[:2]]; nx = int(w / .26); nz = int((h - .15) / .24)
        for i in range(nx):
            for j in range(nz): box('ld', (.12, .02, .1), (-w / 2 + (i + .5) * w / nx, -d / 2 - .004, .22 + j * .24), rd.choices(A, (5, 2, 6))[0], e, r=.01, seg=1)
    return e


def condo(loc, r=.32, h=1.1, coul='#1971c2'):
    e = empty('CONDO', loc); cyl('co1', r, h, (0, 0, h / 2 + .04), mat('co' + coul, coul, rough=.35, coat=.7, tint=.06), e, b=.04); cyl('co2', r * .93, .03, (0, 0, h + .05), mat('co_a', '#cfd8df', rough=.35, metal=.7), e, b=.008); [box('co3', (r * 1.3, .02, .012), (0, 0, h + .066), mat('co_x', '#8896a3', rough=.5, metal=.5), e, r=0, rot=(0, 0, a)) for a in (0, PI / 3, -PI / 3)]
    cyl('co4', r * 1.08, .05, (0, 0, .025), mat('co_b', '#1b2a30', rough=.5), e, b=.01); return e


def barrette(loc, w=2.6, h=1.0, rz=0.):
    """Barrette de mémoire debout."""
    e = empty('RAM', loc, rot=(0, 0, rz)); box('ra1', (w, .07, h), (0, 0, h / 2 + .1), mat('ra_v', '#0a8f6a', rough=.45, coat=.4, tint=.08), e, r=.012); N = mat('pu_n', '#123039', rough=.42, coat=.4, tint=.1); G = mat('pu_g', '#d9a441', rough=.35, metal=.7, tint=.08); n = int(w / .42); [box('ra2', (.3, .05, h * .48), (-w / 2 + (i + .5) * w / n, -.05, h * .62 + .1), N, e, r=.012) for i in range(n)]; [box('ra3', (.05, .085, .13), (-w / 2 + (i + .5) * w / (n * 5), 0, .12), G, e, r=.004, seg=1) for i in range(n * 5)]; return e


def radiateur(loc, w=1.4, h=.9, d=.9):
    e = empty('RAD', loc); A = mat('rd_a', '#5d7d8c', rough=.35, metal=.7, tint=.06); box('rd0', (w, d, .12), (0, 0, .1), A, e, r=.01); n = 9; [box('rd1', (.05, d, h), (-w / 2 + .05 + i * (w - .1) / (n - 1), 0, h / 2 + .14), A, e, r=.01) for i in range(n)]; return e


def chiffres(fin, n=26, seed=4, y=(4.5, 12), pas=.9):
    """Des 0 et des 1 lumineux qui montent lentement."""
    rd = random.Random(seed); M = [glow('ch%d' % i, c, p) for i, (c, p) in enumerate((('#3bc9db', .9), ('#7ce8f5', 1.2), ('#1c9db3', .8)))]; [setattr(m.cycles, 'emission_sampling', 'NONE') for m in M]
    for i in range(n):
        yy = rd.uniform(*y); x = rd.uniform(-.62, .62) * (yy + 8); z = rd.uniform(1.8, 7.5); o = text('bit', rd.choice('01'), rd.uniform(.35, .85), rd.choice(M), (x, yy, z), None, depth=.02); o.visible_shadow = False; key(o, 'location', 1, (x, yy, z), 'LINEAR'); key(o, 'location', fin, (x, yy, z + pas * rd.uniform(.4, 1.1)), 'LINEAR')


SOL = [[(-7, -3.2), (-4.2, -3.2), (-3.4, -2.4), (-3.4, -.6), (-2.6, .2), (-2.6, 3.4)], [(-5.6, 3.2), (-5.6, .6), (-4.4, -.6), (-4.4, -1.8)], [(7, -2.8), (4.6, -2.8), (3.6, -1.8), (3.6, .8), (2.8, 1.6), (2.8, 3.6)], [(5.6, 3.4), (5.6, .2), (4.6, -.8)], [(-1.6, -3.4), (-1.6, -2.5), (-.8, -1.7), (-.8, .9), (-1.4, 1.5), (-1.4, 3.6)], [(1.7, -3.4), (1.7, -2.1), (.9, -1.3), (.9, 1.0), (1.5, 1.6), (1.5, 3.6)]]


def memoire(fin, bits=26, pulse=True):
    """Fond, sol de circuit imprimé, ville de composants."""
    degrade(((.03, '#19a7b8'), (.12, '#0f7f90'), (.26, '#0a4a58'), (.5, '#062b36'), (.95, '#021016')), .9)
    box('sol', (60, 30, .1), (0, 4, -.05), mat('pcb', '#0a4651', rough=.38, coat=.5, tint=.18, scale=3, bump=.05), r=0); J = mat('pcb_l', '#0d5966', rough=.5)
    for i in range(-8, 9): box('li', (.018, 26, .004), (i * 1.2, 3, .002), J, r=0)
    for j in range(-4, 14): box('li', (24, .018, .004), (0, j * 1.2, .002), J, r=0)
    pistes(SOL)
    if pulse:
        for i, L in enumerate(SOL):
            for f in range(8 + i * 11, fin, 74): impulsion(L if i % 2 else L[::-1], f, 46)
    puce((-6.4, 5.4, 0), 2.0, 1.4, 2.7, None, 1, .12, 2); puce((-3.6, 7.0, 0), 1.7, 1.2, 1.9, None, 1, 0, 3); condo((-4.6, 4.6, 0), .42, 1.25); condo((-3.75, 4.9, 0), .3, .85, '#e8590c'); barrette((-.4, 6.6, 0), 3.0, 1.15); puce((2.5, 7.4, 0), 1.9, 1.3, 2.5, None, 1, 0, 5); radiateur((4.5, 5.0, 0), 1.5, 1.0); puce((6.7, 5.8, 0), 1.9, 1.4, 3.2, None, 1, -.14, 7); condo((3.1, 5.0, 0), .33, 1.05, '#1971c2'); puce((-9.4, 8, 0), 2.2, 1.4, 4.0, None, 1, .15, 9); puce((9.8, 8.4, 0), 2.2, 1.4, 4.2, None, 1, -.15, 11); puce((.6, 10.6, 0), 2.6, 1.4, 3.1, None, 1, 0, 13); puce((-6.0, 11, 0), 2.4, 1.4, 4.4, None, 1, 0, 15); puce((5.6, 11.4, 0), 2.6, 1.4, 4.7, None, 1, 0, 17)
    if bits: chiffres(fin, bits)


# ---------------------------------------------------------------- fichiers, dossiers, applis
EXT = {'JPG': '#1c7ed6', 'MP3': '#e8590c', 'DOCX': '#2b5bd7', 'MP4': '#ae3ec9', 'PDF': '#c92a2a', 'ZIP': '#8d5a44', 'XLSX': '#2f9e44', 'PPTX': '#d9480f'}


def fichier(ext, loc=(0, 0, 0), k=1., P=None, rot=(0, 0, 0)):
    """Feuille à coin plié avec son extension (50 x 64 cm)."""
    e = empty('FIC', loc, P, rot); e.scale = (k,) * 3; c = EXT[ext]; C = mat('ex' + c, c, rough=.45, coat=.25, tint=.03); a = [(-.25, -.32), (.25, -.32), (.25, .17), (.1, .32), (-.25, .32)]; shape('fi0', [(x * 1.07, z * 1.055) for x, z in a], .03, C, e, (0, .008, 0), b=.008); shape('fi1', a, .04, mat('pap_e', '#fffdf6', rough=.6, tint=.03), e, (0, -.006, 0), b=.006); shape('fi2', [(.1, .32), (.1, .17), (.25, .17)], .016, C, e, (0, -.034, 0), b=.004)
    for w, z in ((.2, .2), (.3, .11)): barre(e, -.19, z, w, '#ced4da', .035, -.032)
    shape('fi3', rrect(.6, .23, .04), .03, C, e, (0, -.035, -.09), b=.01); text('fi4', ext, .24, mat('blanc', '#f4fbf8', rough=.5), (0, -.062, -.093), e, depth=.003); return e


def dossier(coul='#ffc94d', loc=(0, 0, 0), k=1., P=None, ouvert=0.):
    """Dossier (90 x 65 cm), origine au centre. ouvert : bascule du volet avant."""
    e = empty('DOS', loc, P); e.scale = (k,) * 3; m = mat('do' + coul, coul, rough=.45, coat=.3, tint=.05); f = mat('dof' + coul, '#%02x%02x%02x' % tuple(int(int(coul[i:i + 2], 16) * .8) for i in (1, 3, 5)), rough=.5, tint=.05); shape('do0', [(-.44, -.3), (.44, -.3), (.44, .22), (.02, .22), (-.08, .32), (-.4, .32), (-.44, .28)], .05, f, e, (0, .06, 0), b=.02); box('do1', (.78, .02, .5), (0, .015, -.01), mat('pap_e', '#fffdf6', rough=.6, tint=.03), e, r=.01); v = empty('volet', (0, -.03, -.3), e, (ouvert, 0, 0)); shape('do2', rrect(.92, .5, .05), .05, m, v, (0, 0, .25), b=.02); return e


def appli(k, loc=(0, 0, 0), ech=1., P=None):
    """Icône de programme (62 cm)."""
    bg, st = {'img': ('#d0ebff', '#1c7ed6'), 'med': ('#fff1e0', '#e8590c'), 'doc': ('#e2f0ff', '#2b5bd7'), 'xls': ('#e3fbe6', '#2f9e44'), 'ppt': ('#ffe9db', '#d9480f'), 'zip': ('#fff6cc', '#8d5a44')}[k]; e = empty('APP', loc, P); e.scale = (ech,) * 3; S = mat('ex' + st, st, rough=.45, coat=.25, tint=.03); shape('a0', rrect(.68, .68, .16), .1, S, e, (0, .015, 0), b=.02); shape('a1', rrect(.6, .6, .13), .05, mat('ap' + bg, bg, rough=.5, coat=.1), e, (0, -.04, 0), b=.015); q = empty('ai', (0, -.09, 0), e); W = mat('blanc', '#f4fbf8', rough=.5)
    if k == 'img': shape('i0', [(-.2, -.17), (-.07, .04), (.03, -.08), (.09, -.01), (.21, -.17)], .03, S, q, b=.008); ball('i1', .055, (.11, 0, .13), mat('v_badge', '#ffd43b', rough=.25, coat=.9), q, (1, .4, 1))
    elif k == 'med': shape('i0', [(-.1, -.17), (.18, 0), (-.1, .17)], .05, S, q, b=.02)
    elif k == 'doc': [shape('i0', rrect(w, .045, .02, 4), .02, S, q, ((w - .36) / 2, 0, z), b=.004) for w, z in ((.36, .15), (.36, .05), (.36, -.05), (.24, -.15))]
    elif k == 'xls': shape('i0', rrect(.4, .36, .02), .02, W, q, b=.004); [box('i1', (.4, .03, .018), (0, -.01, z), S, q, r=.002) for z in (-.18, -.06, .06, .18)]; [box('i2', (.018, .03, .37), (x, -.01, 0), S, q, r=.002) for x in (-.2, -.067, .067, .2)]
    elif k == 'ppt': shape('i0', rrect(.44, .3, .025), .02, W, q, (0, 0, .05), b=.004); [box('i1', (.06, .04, h), (x, -.015, -.06 + h / 2), S, q, r=.006) for x, h in ((-.12, .1), (0, .2), (.12, .15))]; box('i2', (.025, .03, .12), (0, 0, -.15), S, q, r=.004); box('i3', (.24, .03, .025), (0, 0, -.2), S, q, r=.004)
    else: d = dossier('#ffc94d', (0, .02, -.01), .5, q); [box('i1', (.03, .02, .022), ((-.012 if i % 2 else .012), -.05, -.12 + i * .034), S, q, r=.003) for i in range(8)]
    return e


def tapis(x0, x1, y, z=.72, d=.8, fin=228, pas=.24, vit=8):
    """Tapis roulant : renvoie la vitesse en m par image. vit = images par lame."""
    N = mat('ta_n', '#22333b', rough=.55, tint=.08); A = mat('ta_a', '#7d93a0', rough=.35, metal=.7, tint=.06); O = mat('m_fonce', '#e8590c', rough=.45, coat=.3, tint=.05); L = x1 - x0; xm = (x0 + x1) / 2
    for s in (-1, 1): box('ta0', (L, .07, .2), (xm, y + s * (d / 2 + .02), z - .08), O if s < 0 else A, r=.02)
    [cyl('ta1', .045, .05, (x0 + .25 + i * (L - .5) / 7, y - d / 2 - .065, z - .08), A, None, 'Y', b=.008) for i in range(8)]; box('ta2', (L - .05, d - .06, .05), (xm, y, z - .06), N, r=.005)
    for x in (x0 + .5, xm, x1 - .5): [box('ta3', (.1, .1, z - .15), (x, y + s * .3, (z - .15) / 2), A, r=.012) for s in (-1, 1)]; box('ta4', (.26, .85, .05), (x, y, .025), N, r=.012)
    g = empty('lames', (0, 0, 0)); n = int(L / pas) - 1; [box('lame', (pas * .82, d - .1, .035), (x0 + .16 + i * pas, y, z - .015), mat('ta_l', '#3a525d', rough=.6, tint=.1), g, r=.01) for i in range(n)]
    f = 1
    while f <= fin + vit: key(g, 'location', f, (0, 0, 0), 'LINEAR'); key(g, 'location', f + vit - .03, (pas, 0, 0), 'CONSTANT'); f += vit
    return pas / vit


def coffre_fort(loc=(0, 0, 0), k=1.):
    """Coffre à porte ronde et molette ; renvoie (repère, porte, molette, poignée)."""
    o = empty('COFFRE', loc); o.scale = (k,) * 3; B = mat('cf_b', '#4c6673', rough=.35, metal=.45, coat=.4, tint=.06); D = mat('cf_d', '#8fa6b2', rough=.32, metal=.55, coat=.4, tint=.05); N = mat('m_noir', '#343b44', rough=.6); OR = mat('m_orange', '#ff8a1c', rough=.42, coat=.45, tint=.07, bump=.22, scale=9); W, H, P = 1.9, 1.6, 1.0; t = .13
    for b, l in (((W, P, t), (0, 0, t / 2 + .1)), ((W, P, t), (0, 0, H - t / 2 + .1)), ((t, P, H), (-W / 2 + t / 2, 0, H / 2 + .1)), ((t, P, H), (W / 2 - t / 2, 0, H / 2 + .1)), ((W, t, H), (0, P / 2 - t / 2, H / 2 + .1))): box('c0', b, l, B, o, r=.035)
    [cyl('c1', .09, .1, (x, y, .05), N, o, b=.015) for x in (-.75, .75) for y in (-.35, .35)]; box('c2', (W - .2, .02, H - .2), (0, P / 2 - t - .015, H / 2 + .1), glow('cf_int', '#ffd98a', .02), o, r=0); box('c3', (W - .2, P * .7, .04), (0, .05, H / 2 + .12), D, o, r=.01)
    q = empty('porte_c', (-W / 2 + .1, -P / 2 - .02, H / 2 + .1), o); w, h = W - .2, H - .2; box('d0', (w, .14, h), (w / 2, 0, 0), D, q, r=.05); shape('d1', [rrect(w - .12, h - .12, .1), rrect(w - .2, h - .2, .07)], .03, OR, q, (w / 2, -.075, 0), b=.008); [cyl('d2', .04, .26, (-.03, -.02, z), N, q, b=.01) for z in (-.42, .42)]
    m = empty('molette', (w / 2 - .12, -.08, .04), q); cyl('m0', .33, .07, (0, -.02, 0), mat('co_a', '#cfd8df', rough=.35, metal=.7), m, 'Y', b=.02); cyl('m1', .13, .16, (0, -.05, 0), N, m, 'Y', b=.03); [box('m2', (.018, .02, .06), (.27 * math.sin(2 * PI * i / 12), -.06, .27 * math.cos(2 * PI * i / 12)), N, m, r=.003, rot=(0, 2 * PI * i / 12, 0)) for i in range(12)]; box('m3', (.03, .03, .17), (0, -.13, .06), OR, m, r=.008)
    g = empty('poignee', (w - .3, -.1, 0), q); cyl('p0', .07, .08, (0, 0, 0), N, g, 'Y', b=.012); box('p1', (.07, .06, .5), (0, -.05, 0), OR, g, r=.025); return o, q, m, g
