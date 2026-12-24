"""Clé-Mentine, la clé USB clémentine."""
from kit import *
import kit
from persos_plan import Pantin, Graphito


class Mentine(Pantin):
    """Clé USB orange d'environ 1,20 m. Le corps entier fait office de tête."""
    zs, rp = .535, .016

    def __init__(s, loc=(0, 0, 0), rot=0., k=1.):
        O = mat('m_orange', '#ff8a1c', rough=.42, coat=.45, tint=.07, bump=.22, scale=9); OF = mat('m_fonce', '#e8590c', rough=.45, coat=.3, tint=.05); CR = mat('m_creme', '#fff1df', rough=.5, coat=.15, tint=.03); AC = mat('m_acier', '#a9b2bb', rough=.38, metal=.75, coat=.2, grain=0); N = mat('m_noir', '#343b44', rough=.6); TE = mat('m_teal', '#0f97ad', rough=.35, coat=.7, tint=.05); IN = mat('p_oeil', '#1d1712', rough=.15, coat=1); BR = mat('p_bouche', '#7a2a1c', rough=.6); JO = mat('m_joue', '#ff8d7a', rough=.7, emit='#ff6b5c', power=.18); FE = mat('m_feuille', '#37b24d', rough=.45, coat=.4, tint=.12); LA = mat('v_langue', '#d9405e', rough=.5)
        s.root = empty('MENTINE', loc, rot=(0, 0, rot)); s.root.scale = (k,) * 3; s.pieds = []
        for x in (-.12, .12): p = empty('m_pied', (x, 0, 0), s.root); ball('m_ch', .08, (0, -.035, .05), TE, p, (.9, 1.35, .68)); cyl('m_j', .03, .18, (0, 0, .13), N, p, b=.006); s.pieds.append(p)
        K = s.corps = empty('m_corps', (0, 0, .19), s.root); T = s.tete = empty('m_tete', (0, 0, 0), K)
        box('m_bloc', (.64, .36, .76), (0, 0, .38), O, T, r=.15, seg=8); box('m_col', (.36, .22, .06), (0, 0, .765), OF, T, r=.025); box('m_prise', (.31, .17, .25), (0, 0, .9), AC, T, r=.018)
        for x in (-.075, .075): box('m_trou', (.075, .02, .062), (x, -.08, .945), N, T, r=.006)
        # feuille et petite tige
        q = empty('m_f', (.16, .0, .755), T, (0, .5, -.25)); tube('m_tige', [(0, 0, -.02), (.02, 0, .05), (.05, 0, .09)], .014, mat('m_tige', '#6b4a22', rough=.7), q); f = [(0, 0), (.07, .075), (.17, .1), (.27, .075), (.33, .01), (.24, -.045), (.12, -.05), (.04, -.03)]; shape('m_fe', f, .008, FE, q, (.03, .0, .07), b=.01); tube('m_nerv', [(.04, -.016, .072), (.18, -.017, .1), (.34, -.014, .085)], .006, mat('m_nerv', '#2b8a3e', rough=.6), q)
        shape('m_face', rrect(.46, .42, .11), .05, CR, T, (0, -.158, .44), b=.02); Y = -.205
        s.yeux, s.pupilles, s.sourc = [], [], []
        for x in (-.105, .105):
            e = empty('m_o', (x, Y, .47), T); ball('mo1', .05, (0, 0, 0), IN, e, (.95, .4, 1.18)); q = empty('m_pu', (0, 0, 0), e); ball('mo2', .0165, (.015, -.017, .024), glow('g_refl', '#ffffff', 1.6), q); ball('mo3', .008, (-.014, -.019, -.02), glow('g_refl', '#ffffff', 1.6), q); s.yeux.append(e); s.pupilles.append(q)
            b = empty('m_so', (x, Y - .004, s.zs), T); tube('ms', [(-.042, .002, -.005), (0, -.002, .009), (.042, .002, -.005)], .0095, BR, b); s.sourc.append(b); shape('m_jo', oval(.04, .024, 24), .004, JO, T, (x * 1.62, Y + .005, .385), b=.001)
        y, z = Y - .001, .345
        ri = [(.07 * math.cos(math.radians(a)), .012 + .062 * math.sin(math.radians(a))) for a in range(180, 361, 12)]
        s.bouches = {'sourire': [shape('mb1', ri, .01, BR, T, (0, y, z), b=.003), shape('mb1b', oval(.03, .015, 24), .006, LA, T, (0, y - .008, z - .032), b=.001)], 'oh': [shape('mb2', oval(.032, .038, 24), .01, BR, T, (0, y, z - .008), b=.003)],
                     'triste': [tube('mb3', [(-.055, y, z - .026), (0, y, z + .006), (.055, y, z - .026)], .0095, BR, T)], 'plat': [tube('mb4', [(-.045, y, z), (0, y, z), (.045, y, z)], .0095, BR, T)]}
        s.led = glow('m_led', '#3fe0f5', 2.2); lathe('m_bt', [(.05, 0), (.052, .015), (.04, .022), (.036, .014)], TE, (0, -.176, .13), T, rot=(PI / 2, 0, 0)); ball('m_bt2', .037, (0, -.182, .13), s.led, T, (1, .35, 1))
        s.bras = []
        for sg in (-1, 1):
            ep = empty('m_ep', (sg * .315, 0, .4), T); ball('mp1', .042, (0, 0, 0), OF, ep); cyl('mp2', .031, .19, (0, 0, -.095), OF, ep, b=.006); co = empty('m_co', (0, 0, -.19), ep); ball('mp3', .032, (0, 0, 0), OF, co); cyl('mp4', .03, .15, (0, 0, -.075), OF, co, b=.006)
            ma = empty('m_ma', (0, 0, -.17), co); ball('mp5', .058, (0, 0, -.02), CR, ma, (.95, .82, 1.08)); ball('mp6', .023, (-sg * .045, -.02, .0), CR, ma); s.bras.append((ep, co, ma))

    bouche = Graphito.bouche
