"""LES MODULES DE LA STATION, ALLÉGÉS ET CUITS : de la scène de Blender
(module_scene.py, 100 000 à 370 000 triangles) à un maillage d'écran.
    python3 module_cuit.py <scene.npz> <sortie.bin> [triangles]
Trois idées : simplifier matière par matière ; reprendre les normales de
l'original (une tôle reste une tôle) ; cuire la lumière des lampes et le
creux dans la couleur, parce que soixante lampes par module coûteraient tout.
"""
import sys, numpy as np, fast_simplification as fs
from scipy.spatial import cKDTree
SANS = {'masque', 'halo', 'brume', 'givre-vitre', 'lueur-fond', 'verre'}
#        teinte (linéaire), rugosité 0..1, lumière propre
MAT = {'mur': ((.040,.050,.062), .5, 0), 'coque': ((.17,.195,.22), .4, 0), 'peinture': ((.115,.135,.155), .45, 0), 'tuyau': ((.10,.12,.14), .35, 0), 'inox': ((.42,.46,.50), .25, 0), 'noir': ((.018,.022,.028), .6, 0), 'blanc': ((.55,.60,.64), .5, 0), 'lame': ((.30,.35,.40), .3, 0),
 'cuivre': ((.45,.20,.09), .3, 0), 'givre': ((.50,.68,.80), .8, 0), 'fond': ((.020,.026,.034), .7, 0), 'isolant': ((.35,.30,.16), .6, 0), 'eau': ((.02,.16,.26), .1, .45), 'ambre': ((1.,.50,.14), .5, 1.6), 'cyan': ((.25,.80,1.), .5, 1.6), 'braise': ((1.,.32,.08), .5, 2.),
 'lueur': (None, .4, .50), 'lueur-vive': (None, .4, 1.9), 'vert': ((.06,.22,.05), .8, .02), 'plasma': ((1.,.25,.62), .5, 2.4)}
TEINTES = {'tokamak': (1.,.30,.66), 'turbines': (1.,.66,.26), 'chaufferie': (1.,.44,.14), 'puits': (.10,.34,1.), 'serre': (.55,1.,.42), 'infirmerie': (.75,.92,1.), 'dortoir': (.70,.90,1.), 'antichambre': (.62,.50,1.)}
def coupe_fin(u, f, pas):
    q = u[f]
    for _ in range(12):
        e = np.linalg.norm(q - np.roll(q, -1, 1), axis=2); g = e.max(1) > pas * 1.5
        if not g.any(): break
        k = e[g].argmax(1); t = q[g]; i = np.arange(len(t)); a, b, c = t[i, k], t[i, (k + 1) % 3], t[i, (k + 2) % 3]; m = (a + b) / 2; q = np.concatenate([q[~g], np.stack([a, m, c], 1), np.stack([m, b, c], 1)])
    return q.reshape(-1, 3), np.arange(len(q) * 3).reshape(-1, 3)
def decoupe(lots, masque):
    """Le mur du module est un pavage de carreaux entiers que l'atelier cache
    avec un pochoir : ici on coupe pour de vrai, et le bord du trou devient
    une coque épaisse. Sans quoi chaque module est une boîte à chaussures."""
    import shapely as sh, mapbox_earcut as ec
    t = masque[:, [0, 2]].reshape(-1, 3, 2); pochoir = sh.union_all(sh.make_valid(sh.polygons(np.concatenate([t, t[:, :1]], 1)))).buffer(.002); b = pochoir.bounds
    trou = sh.box(*b).difference(pochoir); trou = max(trou.geoms, key=lambda g: g.area) if trou.geom_type == 'MultiPolygon' else trou; trou = sh.simplify(trou, .01); sh.prepare(pochoir)
    for m in list(lots):
        v, n = lots[m]; q = v.reshape(-1, 3, 3); grand = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1) / 2 > 2; c = q.mean(1); cache = (c[:, 2] < .2) & sh.contains_xy(pochoir, c[:, 0], c[:, 1]); k = np.repeat(~(grand | cache), 3)
        if k.any(): lots[m] = (v[k], n[k])
        else: del lots[m]
    p = np.array(trou.exterior.coords)[:-1]; p = p if sh.is_ccw(trou.exterior) else p[::-1]; i = ec.triangulate_float64(p, np.array([len(p)])); f = np.c_[p[i], np.full(len(i), -.02)]; V = [f]; N = [np.tile([0, 0, 1.], (len(f), 1))]
    large = np.array(sh.orient_polygons(trou.buffer(.12, join_style='mitre')).exterior.coords)[:-1]; dos = []
    def quad(a, b, c, d): n = np.cross(b - a, c - a); n = n / max(np.linalg.norm(n), 1e-9); V.append(np.array([a, b, c, a, c, d])); N.append(np.tile(n, (6, 1)))
    P = lambda q, z: np.array([q[0], q[1], z])
    for k in range(len(p)): a, c = p[k], p[(k + 1) % len(p)]; quad(P(c, -.02), P(a, -.02), P(a, .42), P(c, .42))
    for k in range(len(large)): a, c = large[k], large[(k + 1) % len(large)]; quad(P(a, -.25), P(c, -.25), P(c, .42), P(a, .42))
    r = sh.Polygon(large, [p]); co = np.concatenate([np.array(r.exterior.coords)[:-1], np.array(r.interiors[0].coords)[:-1]]); i = ec.triangulate_float64(co, np.array([len(r.exterior.coords) - 1, len(co)])); f = np.c_[co[i], np.full(len(i), .42)]; V.append(f); N.append(np.tile([0, 0, 1.], (len(f), 1)))
    v, n = lots.get('peinture', (np.zeros((0, 3)), np.zeros((0, 3)))); lots['mur'] = (V[0], N[0]); lots['coque'] = (np.concatenate(V[1:]), np.concatenate(N[1:]))
def cuit(scene, nom, sortie, vise=16000):
    lueur = np.array(TEINTES.get(nom, (.22,.72,1.))); lots = {}
    for k, v in scene.items():
        if not k.endswith('|v'): continue
        m = k[:-2]
        if m in SANS or m not in MAT: continue
        n = scene[m + '|n']; lots[m] = (v[:, [0, 2, 1]] * [1, 1, -1], n[:, [0, 2, 1]] * [1, 1, -1])
    if 'masque|v' in scene: decoupe(lots, scene['masque|v'])
    total = sum(len(v) // 3 for v, _ in lots.values()); P, N, C, R, I = [], [], [], [], []; lampes = []; base = 0
    aire = lambda v: np.linalg.norm(np.cross(v[1::3] - v[::3], v[2::3] - v[::3]), axis=1) * .5
    poids = {m: aire(v).sum() ** .5 * (len(v) / 3) ** .5 for m, (v, _) in lots.items()}; s = sum(poids.values())
    for m, (v, n) in lots.items():
        but = max(60, int(vise * poids[m] / s)); u, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True); f = inv.ravel().reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        if len(f) > but and m not in ('mur', 'coque'): u, f = fs.simplify(u.astype('f4'), f.astype('i4'), target_count=but, agg=6)
        if m in ('mur', 'coque'): u, f = coupe_fin(u, f, .35)
        q = u[f]; fn = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); l = np.linalg.norm(fn, axis=1); ok = l > 1e-9; q = q[ok]; fn = fn[ok] / l[ok, None]
        # la normale la plus proche qui regarde du même côté
        a = cKDTree(np.hstack([v, n * .05])); c = q.reshape(-1, 3); g = np.repeat(fn, 3, 0); _, j = a.query(np.hstack([c, g * .05])); nn = n[j]; bad = (nn * g).sum(1) < .3; nn = np.where(bad[:, None], g, nn); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-6)
        t, rug, emi = MAT[m]; t = np.array(t if t else lueur)
        P.append(c); N.append(nn); C.append(np.tile(np.r_[t, emi], (len(c), 1))); R.append(np.full(len(c), rug))
        if emi > .3:
            w = aire(v); mid = v.reshape(-1, 3, 3).mean(1); cle = np.floor(mid / .55).astype(int); _, j = np.unique(cle, axis=0, return_inverse=True); j = j.ravel(); W = np.bincount(j, w)
            for i in range(3): pass
            ctr = np.stack([np.bincount(j, w * mid[:, i]) for i in range(3)], 1) / W[:, None]; lampes += [(ctr[i], t, min(W[i], .25) * emi) for i in range(len(W)) if W[i] > .0008]
    P, N, C, R = map(np.concatenate, (P, N, C, R)); L = np.zeros((len(P), 3))
    for p, t, w in lampes: d = p + [0, 0, .12] - P; r2 = (d * d).sum(1); k = np.maximum((d * N).sum(1) / np.sqrt(r2 + 1e-6) * .8 + .2, 0); L += np.outer(w * k / (r2 * 9 + .06) * np.exp(-r2 * 1.1), t)
    # le creux : ce qui est loin derrière ce qui dépasse reçoit moins de jour
    h, xe, ye = np.histogram2d(P[:, 0], P[:, 1], bins=[60, 40]); ix = np.clip(np.digitize(P[:, 0], xe) - 1, 0, 59); iy = np.clip(np.digitize(P[:, 1], ye) - 1, 0, 39); haut = np.full((60, 40), -9.); np.maximum.at(haut, (ix, iy), P[:, 2])
    from scipy.ndimage import uniform_filter; haut = uniform_filter(np.where(haut < -8, P[:, 2].min(), haut), 3); creux = np.clip(1 - (haut[ix, iy] - P[:, 2]) * 1.5, .25, 1)
    alb = C[:, :3] * creux[:, None]; emi = np.clip(C[:, :3] * (C[:, 3:4] + L * .45 * (C[:, 3:4] < .3)) + C[:, :3] * 0, 0, 4); emi += np.clip(L * .012, 0, .10)
    V = np.hstack([P, N, alb, R[:, None], emi]).astype('f4'); u, i = np.unique(np.round(V, 3), axis=0, return_inverse=True); i = i.ravel().astype('i4')
    with open(sortie, 'wb') as f: np.array([len(u), len(i)], 'i4').tofile(f); u[:, :3].astype('f4').tofile(f); u[:, 3:6].astype('f4').tofile(f); np.hstack([u[:, 6:10]]).astype('f4').tofile(f); np.hstack([np.clip(u[:, 10:13] / 4, 0, 1) ** .5, np.ones((len(u), 1))]).astype('f4').tofile(f); i.tofile(f)
    print(nom, total, '->', len(i) // 3, len(u), 'sommets', len(lampes), 'lampes', P.min(0).round(1), P.max(0).round(1))
if __name__ == '__main__':
    import os; cuit(np.load(sys.argv[1]), os.path.basename(sys.argv[1])[:-4], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 16000)
