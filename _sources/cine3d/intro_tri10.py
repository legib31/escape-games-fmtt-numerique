"""Le robot trieur (10 min), cinématique 1 : ROBO-TRI se dérègle. 20 s, cinq plans.

  1. images   1- 96  le centre de tri au petit matin, ROBO-TRI trie bien
  2. images  97-156  gros plan : le regard bugue, devient rouge, l'alarme démarre
  3. images 157-270  il jette tout dans les mauvais bacs
  4. images 271-366  Tritou arrive ; derrière lui, ROBO-TRI lance une conserve, qui se colle à son aimant
  5. images 367-480  contre-plongée : Tritou face au géant, puis il se tourne vers nous

blender -b -P intro_tri10.py -- <dossier> [image|debut-fin|image,image…] [largeur] [échantillons]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from persos_tri import RoboTri, Tritou
from decor_tri import *

FIN = 480
V = .55                       # vitesse du tapis (m/s)
P = Vector((1.0, -.9, 0))     # point de saisie sur le tapis
HT = .814                     # hauteur du dessus du tapis
VERRE, PAPIER = Vector((-1.45, -.8, 0)), Vector((-2.6, -.6, 0))
ECH = 1.32                    # objets un peu plus grands que nature, pour bien les lire
DEMI = {'canette': .15, 'conserve': .137, 'pet': .21, 'bocal': .15, 'carton': .11, 'cereales': .16}      # demi-hauteur
SOUS = {'pet': .16}                                                                                        # centre de l'objet sous la prise (sinon .06)
SERRE = {'canette': .07, 'pet': .06, 'conserve': .29, 'bocal': .22, 'carton': .36, 'cereales': .2}        # ouverture de la pince fermée dessus
PAUSE = (99, 153)             # pendant le gros plan, le tapis n'avance pas : on retrouve les objets où on les a laissés

# LA FILE. Règle : chaque objet qui arrive au bout est pris par le bras, dans l'ordre, avant l'arrivée du suivant.
# nom, genre, image d'arrivée au bout du tapis, rotation, dernière image visible
FILE = (('carton1', 'carton', 20, .15, None),        # plan 1 : dans PAPIER-CARTON, tout va bien
        ('canette', 'canette', 168, .5, None),       # plan 3 : dans PAPIER-CARTON, faux
        ('petV', 'pet', 210, 0, None),               #          dans VERRE, faux
        ('cereales', 'cereales', 250, .3, 270),      #          par-dessus bord
        ('conserve', 'conserve', 290, .3, None),     # plan 4 : lancée vers Tritou, collée à son aimant
        ('carton2', 'carton', 336, -.2, 366),        #          jeté au loin
        ('bocal', 'bocal', 388, 0, None),            # plan 5 : dans PAPIER-CARTON, faux
        ('canette2', 'canette', 424, 0, None),       #          dans VERRE, faux
        ('petB', 'pet', 490, 0, None),               # la suite n'arrive jamais au bout
        ('carton3', 'carton', 530, .1, None), ('bocal2', 'bocal', 570, 0, None), ('conserve2', 'conserve', 610, 0, None),
        ('canette3', 'canette', 650, 0, None), ('petC', 'pet', 690, 0, None))
ARRIVEE = {n: f for n, g, f, r, d in FILE}
GENRE = {n: g for n, g, f, r, d in FILE}


def avance(f):
    """Chemin parcouru par le tapis à l'image f (m)."""
    return V / FPS * (f - min(max(f - PAUSE[0], 0), PAUSE[1] - PAUSE[0]))


def sur_tapis(o, genre, f, rz=0., fin=None, bout=13.1):
    """L'objet avance avec le tapis et arrive au point de saisie à l'image f."""
    x = lambda k: P.x + avance(f) - avance(k)
    f0 = next(k for k in range(1, FIN + 300) if x(k) <= bout)      # avant, il n'est pas encore sur le tapis
    o.scale = (ECH,) * 3
    o.rotation_euler = (0, 0, rz)
    for k in sorted({f0, f, *[q for q in PAUSE if f0 < q < f]}):
        key(o, 'location', k, (x(k), P.y, HT + DEMI[genre] * ECH), 'LINEAR')
    if f0 > 1 or fin:
        show(o, f0, fin)


def poignet(genre):
    """Hauteur du poignet pour que la prise tombe sur l'objet posé."""
    return HT + DEMI[genre] * ECH + SOUS.get(genre, .06) + .59


def prendre(R, nom, look=.2, pitch=.22):
    """La pince vient au-dessus, descend droit, se referme sur l'objet qui vient d'arriver."""
    f, g = ARRIVEE[nom], GENRE[nom]
    z = poignet(g)
    R.pose(f - 5, (P.x, P.y, z + .42), look=look, pitch=pitch, interp='BACK', ease='EASE_OUT'); R.pince(f - 5, 1)
    R.pose(f, (P.x, P.y, z), look=look, pitch=pitch); R.pince(f, 1); R.pince(f + 2, SERRE[g])
    R.pose(f + 3, (P.x, P.y, z), look=look, pitch=pitch)


def lacher(R, nom, f):
    R.pince(f - 1, SERRE[GENRE[nom]]); R.pince(f + 1, 1)


def porter(o, R, f0, f1, dz=.06):
    """L'objet suit la pince de f0 à f1 (calculé image par image)."""
    s = bpy.context.scene
    r0 = Vector(o.rotation_euler)
    yaw0 = None
    p0 = Vector(eval_at(o, 'location', f0))
    for f in range(f0, f1 + 1):
        s.frame_set(f)
        M = R.prise.matrix_world
        yaw = R.tour.rotation_euler.z
        yaw0 = yaw if yaw0 is None else yaw0
        k = min(1, (f - f0) / 3)
        key(o, 'location', f, p0.lerp(M.translation - Vector((0, 0, dz)), k), 'LINEAR')
        key(o, 'rotation_euler', f, (r0.x, r0.y, r0.z + yaw - yaw0), 'LINEAR')


def lancer(o, f0, f1, dest, tours=(0, 1, 0), g=9.8, suite=True):
    """Vol en cloche de f0 à f1, avec rotation."""
    p0 = Vector(eval_at(o, 'location', f0)); r0 = Vector(eval_at(o, 'rotation_euler', f0))
    T = (f1 - f0) / FPS
    d = Vector(dest)
    v = (d - p0) / T + Vector((0, 0, .5 * g * T))
    for f in range(f0 + 1, f1 + 1):
        t = (f - f0) / FPS
        key(o, 'location', f, p0 + v * t - Vector((0, 0, .5 * g * t * t)), 'LINEAR')
        key(o, 'rotation_euler', f, r0 + Vector(tours) * 2 * PI * (t / T), 'LINEAR')
    if suite:
        key(o, 'location', f1 + 1, eval_at(o, 'location', f1), 'CONSTANT')


def etincelles(loc, f, n=22, seed=1, v=2.2, parent=None):
    rd = random.Random(seed)
    m = glow('etincelle', '#ffd27a', 14)
    for i in range(n):
        o = ball('etinc', .008, loc, m, None, (1, 1, 2.6), seg=8)
        d = Vector((rd.uniform(-1, 1), rd.uniform(-1, .3), rd.uniform(-.1, 1.2))).normalized() * v * rd.uniform(.4, 1)
        f0 = f + rd.randint(0, 3); dur = rd.randint(8, 16)
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        for k in range(dur + 1):
            t = k / FPS
            key(o, 'location', f0 + k, Vector(loc) + d * t - Vector((0, 0, 4.9 * t * t)), 'LINEAR')
        keys(o, 'scale', [(f0, (1, 1, 2.6), 'LINEAR'), (f0 + dur, (0, 0, 0), 'LINEAR')])
        show(o, f0, f0 + dur)


def construire():
    s = reset()
    s.frame_start, s.frame_end = 1, FIN
    s.world = bpy.data.worlds.new('monde')
    s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (*lin('#1c3a44'), 1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = .35
    hall()
    bpy.data.objects['ciel'].visible_shadow = False
    tapis(.3, 13.5, P.y, v=V)
    bac('VERRE', '#22a34a', VERRE, .06)
    bac('PAPIER-CARTON', '#1b6fd6', PAPIER, .14)
    R = RoboTri((0, .9, 0))
    T = Tritou((5.2, -3.2, 0), 1.2)
    poussiere(110, f1=FIN)

    # ------------------------------------------------ lumière
    sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = 26; sun.color = lin('#ffc27c'); sun.angle = math.radians(1.2)
    so = link(bpy.data.objects.new('soleil', sun)); so.rotation_euler = Vector((-.5, -.8, -.52)).to_track_quat('-Z', 'Y').to_euler()
    cle = area('cle', (-4.5, -8.5, 6), (0, 0, 1.6), 4, 1500, '#ffe9cb')
    froid = area('froid', (7.5, -7, 4.5), (0, 0, 1.4), 4, 620, '#a9d8ff')
    show(brume((30, 19, 8), (0, -2.6, 4), .019, '#ffe2bd', .74), 1, 96)      # rayons de soleil : plan 1 seulement (double le temps de calcul)
    for l in (cle, froid):
        l.visible_volume_scatter = False
    lampes = [suspension(x, y, 5.3, 520) for x, y in ((-2.6, .2), (2.8, .2), (7.6, .6), (-7.6, .6))]
    rouge = area('rouge', (-7.5, -2.5, 5), (0, .3, 1.8), 3, 0, '#ff1206')
    rouge.visible_volume_scatter = False
    bug = 134                                   # l'instant où tout bascule
    for l, m in lampes:
        key_light(l, [(1, 520), (bug - 16, 520), (bug - 14, 90), (bug - 12, 560), (bug - 7, 60), (bug - 5, 420), (bug, 40)], 'CONSTANT')
        for f, p in ((1, 9), (bug - 14, 1), (bug - 12, 9), (bug - 7, 1), (bug - 5, 7), (bug, .8)):
            key_glow(m, f, power=p)
    key_light(cle, [(1, 1500), (bug - 2, 1500), (bug + 6, 700)])
    key_light(froid, [(1, 620), (bug - 2, 620), (bug + 6, 700)])
    ce = bpy.data.materials['ciel'].node_tree.nodes['E'].inputs['Strength']
    for f, v in ((1, 1.9), (bug - 2, 1.9), (bug + 10, .75)):
        ce.default_value = v; ce.keyframe_insert('default_value', frame=f)
    for f, v in ((1, 26), (bug - 2, 26), (bug + 10, 9)):
        sun.energy = v; sun.keyframe_insert('energy', frame=f)
    seq = [(1, 0), (bug, 0)]
    f = bug + 2
    while f < FIN + 20:
        seq += [(f + 8, 1350), (f + 20, 350)]
        f += 22
    key_light(rouge, seq)
    R.alarme(bug, FIN + 2)

    # ------------------------------------------------ objets sur le tapis
    cree = {'carton1': lambda n: carton(n, (.26, .24, .22)), 'carton2': lambda n: carton(n, (.24, .24, .22)), 'carton3': lambda n: carton(n, (.26, .24, .22)),
            'petV': lambda n: pet(nom=n), 'petB': lambda n: pet('#4fb4e8', '#1b6fd6', n), 'petC': lambda n: pet(nom=n),
            'canette2': lambda n: canette('#1b6fd6', n), 'cereales': cereales}
    obj = {}
    for nom, genre, f, rz, fin in FILE:
        obj[nom] = cree.get(nom, {'canette': lambda n: canette(nom=n), 'conserve': conserve, 'bocal': bocal}.get(genre))(nom)
        sur_tapis(obj[nom], genre, f, rz, fin)

    # ------------------------------------------------ ROBO-TRI
    haut = 2.35
    sur = lambda b, z=haut, dx=0, dy=0: (b.x + dx, b.y + dy, z)
    R.humeur(1, False)
    # plan 1 : tri calme
    R.pose(1, (P.x + .15, P.y, 2.1), look=-.1, pitch=.12); R.pince(1, 1)
    prendre(R, 'carton1', .1, .2)
    R.pose(38, (P.x - .2, P.y, haut), look=0, pitch=.05)
    R.pose(60, sur(PAPIER, 2.2), look=-.25, pitch=.16); lacher(R, 'carton1', 63)
    R.pose(68, sur(PAPIER, 2.25), look=-.25, pitch=.16)
    R.pose(96, (P.x, P.y, poignet('canette') + .45), look=.1, pitch=.12)          # il attend la canette, qui arrive
    R.clin(33); R.clin(74)
    # plan 2 : gros plan
    pr = (1.5, -1.1, 1.7)
    R.pose(97, pr, look=0, pitch=0, net=True)
    R.pose(116, pr, look=.04, pitch=.03)
    R.clin(104)
    for f, l, p, r in ((118, .16, .0, .1), (120, -.14, .06, -.12), (122, .02, -.03, .02), (126, .2, .04, .13), (128, -.1, .1, -.08), (bug - 3, 0, .16, 0)):
        R.pose(f, pr, look=l, pitch=p, roll=r, interp='CONSTANT')
    R.pose(bug + 1, pr, look=0, pitch=.17, interp='BACK', ease='EASE_OUT')
    R.pose(bug + 9, pr, look=0, pitch=-.1, roll=-.07)
    R.pose(156, pr, look=0, pitch=-.03, roll=-.09)
    for f, c, p in ((1, '#1fe8c4', 1.7), (118, '#38f2d0', .4), (119, '#ffffff', 5), (121, '#38f2d0', 2.4), (125, '#ff9a2a', 3), (127, '#38f2d0', .3), (129, '#ff3a22', 3), (130, '#000000', 0), (bug, '#ff1a0a', 4), (bug + 3, '#ff0800', 1.15)):
        key_glow(R.oeil, f, c, p)
    R.eteint(130)
    R.humeur(bug, True, net=True)
    # plan 3 : n'importe quoi
    h2 = 2.55
    R.pose(157, (P.x + .1, P.y, 2.2), look=.05, pitch=.1, net=True)
    prendre(R, 'canette')
    R.pose(186, (-1.9, -.7, h2), look=-.35, pitch=.08, roll=.1, interp='BACK', ease='EASE_OUT'); lacher(R, 'canette', 184)
    R.pose(195, (-1.7, -.8, h2 - .2), look=-.4, pitch=.18)
    prendre(R, 'petV')
    R.pose(228, (-.9, -1.0, h2), look=-.2, pitch=.1, roll=-.1, interp='BACK', ease='EASE_OUT'); lacher(R, 'petV', 226)
    R.pose(235, (-.9, -.9, h2 - .1), look=-.2, pitch=.2)
    prendre(R, 'cereales', .15, .2)
    R.pose(260, (1.5, 1.0, 2.75), look=.1, pitch=-.12, interp='EXPO', ease='EASE_IN')      # il arme son geste
    R.pose(267, (1.7, -1.3, 2.4), look=.25, pitch=.1); lacher(R, 'cereales', 265)
    # plan 4 : derrière Tritou, il prend la conserve et la lance vers lui, puis continue
    prendre(R, 'conserve')
    R.pose(298, (.55, -.1, 2.5), look=.2, pitch=0)
    R.pose(304, (1.25, -1.6, 2.05), look=.3, pitch=.2); lacher(R, 'conserve', 303)
    R.pose(314, (1.3, -1.4, 2.2), look=.3, pitch=.2)
    prendre(R, 'carton2')
    R.pose(352, (-1.6, -.8, 2.6), look=-.3, pitch=.1, roll=.1, interp='BACK', ease='EASE_OUT'); lacher(R, 'carton2', 350)
    R.pose(366, (-.6, -.9, 2.4), look=0, pitch=.1)
    # plan 5 : le géant
    R.pose(367, (1.4, -.6, 2.6), look=.18, pitch=.16, net=True)
    prendre(R, 'bocal')
    R.pose(405, (-1.6, -.5, 2.8), look=-.2, pitch=.12, roll=.1, interp='BACK', ease='EASE_OUT'); lacher(R, 'bocal', 403)
    prendre(R, 'canette2')
    R.pose(440, (-1.0, -1.2, 2.8), look=-.1, pitch=.12, roll=-.1, interp='BACK', ease='EASE_OUT'); lacher(R, 'canette2', 438)
    R.pose(462, (2.3, -.1, 2.7), look=.3, pitch=.24, interp='BACK', ease='EASE_OUT')
    R.pose(480, (2.35, -.2, 2.6), look=.3, pitch=.27)
    R.pince(462, .4); R.pince(470, 1.1)

    def trajet(nom, f1, f2, dest, tours, g=9.8, suite=True):
        """Prise, transport jusqu'à f1, puis vol jusqu'à dest à l'image f2."""
        porter(obj[nom], R, ARRIVEE[nom] + 2, f1, SOUS.get(GENRE[nom], .06))
        if dest:
            lancer(obj[nom], f1, f2, dest, tours, g, suite)
    trajet('carton1', 63, 73, (PAPIER.x - .24, PAPIER.y, .3), (0, 0, .1), 14)
    trajet('canette', 184, 200, (PAPIER.x + .18, PAPIER.y, .3), (.4, 1.4, 0))
    trajet('petV', 226, 242, (VERRE.x - .12, VERRE.y, .45), (.3, 1.3, 0))
    trajet('cereales', 265, 276, (3.2, -6.4, 2.2), (.6, 1.1, 0), suite=False)
    trajet('conserve', 303, None, None, None)
    trajet('carton2', 350, 366, (-6, -1.6, .6), (.3, .8, 0), suite=False)
    trajet('bocal', 403, 420, (PAPIER.x, PAPIER.y - .05, .68), (.3, 1.2, 0))
    trajet('canette2', 438, 456, (VERRE.x + .2, VERRE.y, .35), (.3, 1.5, .4))
    etincelles((.35, .5, 3.7), 119, 26, 2)
    etincelles((-.25, .5, 3.65), 127, 20, 5)
    etincelles((0, .5, 3.9), bug, 34, 8, 2.8)

    # ------------------------------------------------ Tritou
    T.bouche(1, 'sourire'); T.sourcils(1, 0, 0); T.yeux_(1)
    T.bras_pose(1, (.5, .3, .6), (.5, .3, .7))
    T.rouler(1, (5.4, -2.9), 1.25)
    T.rouler(96, (2.3, -2.95), 1.25, interp='LINEAR')          # il traverse tranquillement au plan 1
    T.rouler(97, (9, -3.2), 1.25, net=True)
    # plan 4 : entrée en trombe, freinage
    A = (2.55, -3.35)
    T.rouler(271, (4.6, -3.1), 1.35, net=True)
    T.rouler(272, (4.55, -3.1), 1.35, interp='CUBIC', ease='EASE_OUT')
    T.rouler(290, A, .5)
    T.rouler(298, A, .12, interp='BACK', ease='EASE_OUT')
    T.bouche(271, 'plat'); T.bouche(290, 'oh')
    key(T.corps, 'rotation_euler', 272, (.12, 0, 0)); key(T.corps, 'rotation_euler', 286, (.1, 0, 0))
    key(T.corps, 'rotation_euler', 293, (-.17, 0, 0)); key(T.corps, 'rotation_euler', 303, (0, 0, 0))
    T.sourcils(286, 0, 0); T.sourcils(293, .022, -.25); T.yeux_(286); T.yeux_(292, (1.15, 1.2))
    T.pose_tete(284, 0, 0, 0); T.pose_tete(296, -.2, .06, .35); T.pose_tete(306, -.22, .1, .32)
    T.bras_pose(272, (.7, .5, .5), (.7, .5, .5)); T.bras_pose(296, (.75, .35, .8), (.6, .2, 1.1))
    # la boîte en acier arrive : l'aimant se tend tout seul, clac !
    clac = 316
    T.bras_pose(clac - 7, (.8, .4, .8), (.6, .2, 1.1))
    T.bras_pose(clac - 1, (1.45, .35, .15, -.1), (.6, .2, 1.1), interp='BACK', ease='EASE_OUT')
    T.bras_pose(clac + 3, (1.12, .5, .35, -.1), (.95, .1, .6), interp='BACK', ease='EASE_OUT')
    T.bras_pose(clac + 14, (1.35, .4, .3, -.1), (.6, .3, 1.0))
    T.bras_pose(366, (1.28, .42, .35, -.1), (.6, .35, 1.1))
    key(T.corps, 'rotation_euler', clac - 1, (0, 0, 0)); key(T.corps, 'rotation_euler', clac + 3, (-.1, .16, 0), 'BACK', 'EASE_OUT')
    key(T.corps, 'rotation_euler', clac + 12, (0, 0, 0))
    T.pose_tete(clac - 1, -.2, .1, .3); T.pose_tete(clac + 4, .12, -.16, .75, 'BACK', 'EASE_OUT'); T.pose_tete(338, .14, -.14, .7)
    T.pose_tete(348, -.04, .05, -.12); T.pose_tete(366, -.06, .08, -.14)
    T.yeux_(clac, (1.15, 1.2)); T.yeux_(clac + 3, (1.35, 1.4)); T.yeux_(338, (1.2, 1.25)); T.yeux_(346, (1.05, 1.05))
    T.clin(330, (1.25, 1.3)); T.clin(354, (1.05, 1.05))
    T.sourcils(clac, .022, -.25); T.sourcils(clac + 3, .04, -.1); T.sourcils(340, .03, -.1); T.sourcils(348, .01, -.42)
    T.bouche(346, 'triste')
    # plan 5 : de dos, puis il se retourne
    B = (.95, -3.55)
    T.rouler(367, B, PI - .25, net=True)
    T.rouler(424, B, PI - .25); T.rouler(442, B, .3, interp='BACK', ease='EASE_OUT')
    cut(T.tete, 'rotation_euler', 367, (-.3, 0, 0)); T.pose_tete(400, -.34, .04, .05); T.pose_tete(424, -.3, 0, 0)
    T.pose_tete(440, -.12, .06, -.02); T.pose_tete(480, -.12, .1, 0)
    T.bras_pose(424, (1.1, .42, .35, -.1), (.6, .35, 1.1)); T.bras_pose(444, (1.22, .45, .4, -.1), (.95, .7, 1.4), interp='BACK', ease='EASE_OUT')
    T.bouche(430, 'oh'); T.bouche(446, 'triste'); T.clin(452); T.yeux_(430, (1.1, 1.15)); T.yeux_(448, (1, 1)); T.sourcils(430, .03, -.2); T.sourcils(446, .012, -.45)
    for i, f in enumerate(range(20, FIN, 48)):       # antenne qui balance
        keys(T.ant, 'rotation_euler', [(f, (0, .12, 0)), (f + 24, (0, -.12, 0))])

    # la boîte : vol jusqu'à l'aimant, puis collée
    c = obj['conserve']
    colle = lambda: T.aimant.matrix_world @ Matrix.Translation((0, 0, -.32)) @ Matrix.Rotation(-PI / 2, 4, 'Y') @ Matrix.Rotation(.3, 4, 'Z')
    s.frame_set(clac)
    pole = T.aimant.matrix_world @ Vector((0, 0, -.225))
    dep, r0 = Vector(eval_at(c, 'location', 303)), Vector(eval_at(c, 'rotation_euler', 303))
    arr, ra = colle().translation, Vector(colle().to_euler('XYZ')) + Vector((2 * PI, 0, 0))
    key(c, 'scale', 303, (ECH,) * 3, 'LINEAR'); key(c, 'scale', clac, (.86,) * 3, 'LINEAR')      # plus petite près de nous : elle ne cache pas Tritou
    for k in range(304, clac + 1):
        t = (k - 303) / (clac - 303)
        key(c, 'location', k, dep.lerp(arr, t) + Vector((0, 0, 1.0 * t * (1 - t))), 'LINEAR')
        key(c, 'rotation_euler', k, r0.lerp(ra, t), 'LINEAR')
    for k in range(clac + 1, FIN + 1):
        s.frame_set(k)
        M = colle()
        e = M.to_euler('XYZ', c.rotation_euler)
        if k in (clac + 1, 367):
            cut(c, 'location', k, M.translation, interp='LINEAR'); cut(c, 'rotation_euler', k, e, interp='LINEAR')
        key(c, 'location', k, M.translation, 'LINEAR'); key(c, 'rotation_euler', k, e, 'LINEAR')
    etincelles(tuple(pole), clac, 16, 11, 1.6)

    # ------------------------------------------------ caméras
    c1, v1 = camera('plan1', 1, 30, 4)
    keys(c1, 'location', [(1, (-4.9, -7.6, 3.1), 'SINE', 'EASE_IN_OUT'), (96, (-2.3, -5.7, 1.95))])
    keys(v1, 'location', [(1, (.1, .4, 1.65), 'SINE', 'EASE_IN_OUT'), (96, (-.25, .3, 2.0))])
    c2, v2 = camera('plan2', 97, 50, 2.2)
    R.pose  # la tête est au-dessus du coude : on la vise
    s.frame_set(110)
    h = R.pench.matrix_world.translation
    keys(c2, 'location', [(97, (h.x + .55, h.y - 3.3, h.z - .25), 'SINE', 'EASE_OUT'), (130, (h.x + .3, h.y - 2.8, h.z - .1), 'EXPO', 'EASE_OUT'), (145, (h.x + .06, h.y - 2.05, h.z + .02), 'LINEAR'), (156, (h.x + .02, h.y - 1.95, h.z + .02))])
    keys(v2, 'location', [(97, (h.x + .05, h.y - .2, h.z + .12)), (156, (h.x, h.y - .2, h.z + .13))])
    wiggle(c2, 'location', 0, .05, 2.2, 117, 145, 2); wiggle(c2, 'location', 2, .05, 2.4, 117, 145, 7)
    c3, v3 = camera('plan3', 157, 29, 4)
    keys(c3, 'location', [(157, (-1.3, -6.1, 1.7), 'SINE', 'EASE_IN_OUT'), (270, (.1, -5.6, 1.35))])
    keys(v3, 'location', [(157, (-.4, -.3, 1.95)), (168, (0, -.4, 1.75)), (190, (-1.0, -.4, 1.8)), (208, (-.3, -.4, 1.75)), (232, (-.7, -.4, 1.75)), (250, (.1, -.4, 1.75)), (270, (.7, -1.2, 2.0))])
    for ax, ph in ((0, 3), (2, 9)):
        wiggle(c3, 'location', ax, .06, 5, 157, 270, ph, 1)
    c4, v4 = camera('plan4', 271, 41, 2.2)
    keys(c4, 'location', [(271, (2.5, -6.7, .85), 'SINE', 'EASE_IN_OUT'), (366, (2.15, -6.0, .75))])
    keys(v4, 'location', [(271, (2.95, -3.3, .72)), (292, (2.42, -3.35, .72)), (366, (2.32, -3.4, .68))])
    c5, v5 = camera('plan5', 367, 24, 4)
    keys(c5, 'location', [(367, (2.3, -5.6, .42), 'SINE', 'EASE_IN_OUT'), (424, (2.3, -5.45, .48), 'SINE', 'EASE_IN_OUT'), (480, (2.2, -5.1, .6))])
    keys(v5, 'location', [(367, (.35, -.6, 2.0)), (424, (.4, -1.0, 1.9)), (480, (.62, -1.6, 1.72))])
    s.frame_set(1)
    return s


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    out, quoi, larg, ech = a[0], a[1] if len(a) > 1 else '1', int(a[2]) if len(a) > 2 else 1280, int(a[3]) if len(a) > 3 else 48
    import time
    t0 = time.time()
    s = construire()
    print('CONSTRUIT', round(time.time() - t0, 1), 's')
    setup(larg, round(larg * 9 / 16 / 2) * 2, 'CYCLES', ech, look=os.environ.get('LOOK', 'None'), exposure=float(os.environ.get('EXPO', '.1')), view=os.environ.get('VUE', 'Khronos PBR Neutral'))
    compo(.35, .3)
    if '-' in quoi:                         # debut-fin ou debut-fin/pas
        d, f = quoi.split('-')
        f, pas = (f.split('/') + ['1'])[:2]
        L = range(int(d), int(f) + 1, int(pas))
    else:
        L = [int(x) for x in quoi.split(',')]
    for f in L:
        p = os.path.join(out, 'i%04d.png' % f)
        if '-' in quoi and os.path.exists(p):
            continue
        s.frame_set(f)
        for mk in s.timeline_markers:       # caméra du plan en cours
            if mk.frame <= f:
                s.camera = mk.camera
        s.render.filepath = p
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print('IMAGE', f, round(time.time() - t, 1), 's', flush=True)
