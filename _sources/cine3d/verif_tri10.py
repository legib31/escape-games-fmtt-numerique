"""Contrôle de la file du tapis : blender -b -P verif_tri10.py [-- victoire]
Vérifie que le bras prend l'objet qui vient d'arriver, que rien ne se superpose, ne reste en plan ni ne saute."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from intro_tri10 import *

RAYON = {'canette': .097, 'conserve': .13, 'pet': .093, 'bocal': .116, 'carton': .15, 'cereales': .09}
COUPES = (97, 157, 271, 367)
if 'victoire' in sys.argv:
    import tri10_suite
    COUPES = (65,); s = tri10_suite.victoire(); FIN = s.frame_end
    B = tri10_suite.BACS_V; DANS = (('conserve', B['ACIER']), ('bocal', B['VERRE']), ('carton', B['PAPIER-CARTON']))
else:
    s = construire(); DANS = (('carton1', PAPIER), ('canette', PAPIER), ('petV', VERRE), ('bocal', PAPIER), ('canette2', VERRE))
o = {n: bpy.data.objects[n] for n in GENRE}
prise = bpy.data.objects['prise']
pos, vis, pr = {}, {}, {}
for f in range(1, FIN + 1):
    s.frame_set(f)
    pr[f] = prise.matrix_world.translation.copy()
    for n, x in o.items():
        pos[n, f] = x.matrix_world.translation.copy(); vis[n, f] = not x.hide_render
pb = []
sur = lambda n, f: vis[n, f] and abs(pos[n, f].y - P.y) < .02 and pos[n, f].z < HT + .35 and pos[n, f].x > P.x - .02
for n, a in ARRIVEE.items():                 # 1. la bonne prise
    if a > FIN: continue
    bout = [m for m in o if sur(m, a + 1) and pos[m, a + 1].x < P.x + .3]
    e = pos[n, a + 2] - pr[a + 2] + Vector((0, 0, SOUS.get(GENRE[n], .06)))
    print('PRISE %-9s image %d  au bout : %s  écart pince %.3f m' % (n, a + 2, bout, e.length))
    if bout != [n]: pb.append(('mauvais objet au bout', n, bout))
    if e.length > .03: pb.append(('pince à côté', n, round(e.length, 3)))
for f in range(1, FIN + 1):                  # 2. superpositions   3. objets oubliés   4. sauts
    L = [n for n in o if vis[n, f]]
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            d = pos[a, f] - pos[b, f]
            if math.hypot(d.x, d.y) < (RAYON[GENRE[a]] + RAYON[GENRE[b]]) * ECH and abs(d.z) < (DEMI[GENRE[a]] + DEMI[GENRE[b]]) * ECH * .9:
                pb.append(('superposés', f, a, b))
    for n in L:
        if sur(n, f) and f > ARRIVEE[n] + 8: pb.append(('oublié au bout', f, n))
        if f > 1 and vis[n, f - 1] and f not in COUPES and (pos[n, f] - pos[n, f - 1]).length > .75:
            pb.append(('saut', f, n, round((pos[n, f] - pos[n, f - 1]).length, 2)))
for n, B in DANS:      # 5. passe bien par l'ouverture du bac
    f = next(f for f in range(ARRIVEE[n] + 10, FIN + 1) if pos[n, f].z < 1.06)
    q = pos[n, f - 1].lerp(pos[n, f], (pos[n, f - 1].z - 1.06) / (pos[n, f - 1].z - pos[n, f].z)); d = q - B
    print('BAC   %-9s image %d  au bord : dx %.2f dy %.2f' % (n, f, d.x, d.y))
    if abs(d.x) > .49 - RAYON[GENRE[n]] or abs(d.y) > .4 - RAYON[GENRE[n]]: pb.append(('touche le bord du bac', n, round(d.x, 2), round(d.y, 2)))
print('PROBLEMES', len(pb))
for x in pb[:25]: print('  ', *x)
