"""LES CINQ MODULES QUE L'ATELIER BLENDER N'A PAS EN ENTIER : hub, serre,
chaufferie, observatoire et nœud, montés ici pièce par pièce avec les mêmes
matières, puis cuits comme les autres (module_cuit.py).
    python3 modules_faits.py <dossier de sortie>
Repère : x à droite, y en haut, z vers l'œil. Les corps vont de x=-2 à 8,8,
y de -1,3 à 1,3, comme ceux de l'atelier.
"""
import sys, collections, numpy as np
from module_cuit import cuit
rng = np.random.default_rng(21); A = np.array
class Atelier:
    def __init__(s): s.l = collections.defaultdict(list)
    def tri(s, m, t, n=None):
        t = A(t, float).reshape(-1, 3); g = np.cross(t[1::3] - t[::3], t[2::3] - t[::3]); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9); s.l[m].append((t, np.repeat(g, 3, 0) if n is None else A(n, float).reshape(-1, 3)))
    def quad(s, m, a, b, c, d, n=None): s.tri(m, [a, b, c, a, c, d], None if n is None else [n[0], n[1], n[2], n[0], n[2], n[3]])
    def prisme(s, m, poly, z0, z1, dos=False): # polygone (x, y) direct, tiré de z0 à z1
        p = A(poly, float); c = p.mean(0); k = len(p)
        for i in range(k):
            a, b = p[i], p[(i + 1) % k]; s.quad(m, [*a, z0], [*b, z0], [*b, z1], [*a, z1]); s.tri(m, [[*c, z1], [*a, z1], [*b, z1]])
            if dos: s.tri(m, [[*c, z0], [*b, z0], [*a, z0]])
    def boite(s, m, x, y, z, w, h, d, ch=0.0):
        w, h = w / 2, h / 2; c = min(ch, w * .9, h * .9); p = [(x - w + c, y - h), (x + w - c, y - h), (x + w, y - h + c), (x + w, y + h - c), (x + w - c, y + h), (x - w + c, y + h), (x - w, y + h - c), (x - w, y - h + c)] if c else [(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)]; s.prisme(m, p, z - d / 2, z + d / 2)
    def tour(s, m, p, q, prof, n=20): # solide de révolution le long de p-q ; prof = [(avancée 0..1, rayon)]
        p, q = A(p, float), A(q, float); u = q - p; L = np.linalg.norm(u); u /= L; a = np.cross(u, [0, 0, 1.]); a = A([1., 0, 0]) if np.linalg.norm(a) < .1 else a / np.linalg.norm(a); b = np.cross(u, a); t = np.linspace(0, 2 * np.pi, n + 1); e = np.outer(np.cos(t), a) + np.outer(np.sin(t), b)
        for (s0, r0), (s1, r1) in zip(prof, prof[1:]):
            pe = A([(r0 - r1), (s1 - s0) * L]); pe = pe / max(np.linalg.norm(pe), 1e-9); no = e * pe[1] + u * pe[0]; A0 = p + u * s0 * L + e * r0; B0 = p + u * s1 * L + e * r1
            for i in range(n): s.quad(m, A0[i], A0[i + 1], B0[i + 1], B0[i], [no[i], no[i + 1], no[i + 1], no[i]])
    def cyl(s, m, p, q, r, n=20): s.tour(m, p, q, [(0, 0), (0, r), (1, r), (1, 0)], n)
    def boule(s, m, c, r, n=20, e=(1, 1, 1)): c = A(c, float); s.tour(m, c - [0, r * e[1], 0], c + [0, r * e[1], 0], [((1 - np.cos(k * np.pi / 10)) / 2, r * e[0] * np.sin(k * np.pi / 10)) for k in range(11)], n)
    def tore(s, m, c, R, r, n=40, k=8, a0=0., a1=2 * np.pi, ax='z'):
        t = np.linspace(a0, a1, n + 1); P = [A(c) + R * (A([np.cos(x), np.sin(x), 0]) if ax == 'z' else A([np.cos(x), 0, np.sin(x)])) for x in t]
        for i in range(n): s.cyl(m, P[i], P[i + 1], r, k)
    def scene(s): return {**{m + '|v': np.concatenate([v for v, _ in x]) @ A([[1, 0, 0], [0, 0, 1], [0, -1, 0]]) for m, x in s.l.items()}, **{m + '|n': np.concatenate([n for _, n in x]) @ A([[1, 0, 0], [0, 0, 1], [0, -1, 0]]) for m, x in s.l.items()}}
def coque(a, x0=-1.6, x1=8.4, y0=-1.3, y1=1.3, ouvert=True):
    c = .7; p = [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]; a.prisme('fond', p, -.05, 0)
    for i in range(8): # l'épaisseur de la coque, en coupe
        u, v = A(p[i]), A(p[(i + 1) % 8]); d = v - u; L = np.linalg.norm(d); d /= L; n = A([d[1], -d[0]]); q = [u + n * .13, v + n * .13, v, u]; a.prisme('peinture', q, -.05, .62)
        for k in np.arange(.35, L - .2, .7): w = u + d * k + n * .17; a.boite('inox', w[0], w[1], .3, .07, .07, .5)
        for f in (.33, .67): w0, w1 = u + n * .02, v + n * .02; a.cyl('tuyau', [*w0, .62 * f], [*w1, .62 * f], .022, 8)
    for x, s in ((x0, -1), (x1, 1)): a.tour('peinture', [x, 0, .3], [x + s * .5, 0, .3], [(0, .46), (.3, .46), (.3, .36), (.8, .36), (.8, .44), (1, .44), (1, .0)], 28); a.tore('cyan', [x + s * .16, 0, .3], .465, .012, 28, 6) if False else None
def serre():
    a = Atelier(); coque(a)
    for i in range(4):
        x = .0 + i * 2.27; a.boite('peinture', x - 1.13, 0, .25, .10, 2.5, .5) if i else None
        for y in (-.78, -.08, .62):
            a.boite('peinture', x, y - .20, .22, 1.96, .07, .42); a.boite('inox', x, y - .155, .42, 1.96, .03, .03); a.boite('lueur-vive', x, y + .43, .30, 1.8, .025, .06); a.boite('noir', x, y - .12, .22, 1.88, .09, .34)
            for k in range(26):
                px = x - .9 + k * .072 + rng.normal(0, .02); pz = .08 + rng.random() * .32; h = rng.uniform(.12, .42) * (1.15 if y > 0 else .9); f = rng.integers(4, 8)
                for q in range(f): # des feuilles : un losange plié, penché
                    t = q * 2.4 + rng.random(); w = h * rng.uniform(.22, .4); d = A([np.cos(t), .9 + rng.random() * .8, np.sin(t)]); d /= np.linalg.norm(d); o = A([px, y - .08, pz]); c = o + d * h * .55; b = o + d * h; l = np.cross(d, [0, 1, 0]); l /= max(np.linalg.norm(l), 1e-6); no = np.cross(l, d); no *= np.sign(no[1]) or 1
                    a.tri('vert', [o, c + l * w * .5, b, o, b, c - l * w * .5], [no] * 6); a.tri('vert', [o, b, c + l * w * .5, o, c - l * w * .5, b], [no] * 6)
    for x in (1.1, 5.7): # deux cuves d'eau debout, et leurs bulles
        a.tour('eau', [x, -1.0, .42], [x, 1.0, .42], [(0, 0), (0, .20), (1, .20), (1, 0)], 24); [a.tore('inox', [x, y, .42], .215, .025, 28, 8, ax='y') for y in (-1., -.35, .35, 1.)]; a.cyl('peinture', [x, 1.0, .42], [x, 1.32, .42], .23)
    for y in (-1.5, 1.5): # les verrières, dehors
        for i in range(9): x = -.6 + i * 1.0; s = np.sign(y); a.tore('peinture', [x, y - s * .16, .3], .30, .022, 14, 6, 0 if s > 0 else np.pi, np.pi if s > 0 else 2 * np.pi) ; a.boite('lueur', x + .5 if i < 8 else x, y - s * .02, .3, .55, .03, .3)
        a.cyl('tuyau', [-1.0, y + np.sign(y) * .16, .3], [7.8, y + np.sign(y) * .16, .3], .035, 8)
    return a
def chaufferie():
    a = Atelier(); coque(a)
    for i in range(3): # trois chaudières couchées, leur gueule ouverte
        x = .15 + i * 3.05; a.tour('peinture', [x - 1.05, -.32, .30], [x + 1.05, -.32, .30], [(0, 0), (0, .40), (.06, .56), (.94, .56), (1, .40), (1, 0)], 32)
        for k in range(6): a.tore('noir' if k % 2 else 'cuivre', [x - .85 + k * .34, -.32, .30], .565, .028, 32, 6) if False else a.tour('cuivre' if k % 2 else 'noir', [x - .88 + k * .34, -.32, .30], [x - .80 + k * .34, -.32, .30], [(0, .56), (0, .60), (1, .60), (1, .56)], 32)
        a.cyl('noir', [x, -.32, .80], [x, -.32, .93], .33, 28); a.cyl('lueur-vive', [x, -.32, .93], [x, -.32, .94], .27, 28); a.tore('inox', [x, -.32, .94], .29, .035, 30, 8)
        for t in range(5): a.boite('noir', x - .20 + t * .10, -.32, .955, .025, .5, .03)
        a.cyl('peinture', [x + .55, .2, .3], [x + .55, 2.5, .3], .20, 20); a.tour('noir', [x + .55, 2.5, .3], [x + .55, 2.75, .3], [(0, .20), (0, .27), (1, .27), (1, .18), (.2, .15)], 20); a.cyl('lueur-vive', [x + .55, 2.55, .3], [x + .55, 2.62, .3], .16, 16)
        for y in (1.55, 2.0): a.tour('cuivre', [x + .55, y, .3], [x + .55, y + .07, .3], [(0, .2), (0, .235), (1, .235), (1, .2)], 20)
        a.cyl('cuivre', [x - .5, .2, .3], [x - .5, .82, .3], .09, 12); a.boite('peinture', x - .3, 1.0, .25, .7, .32, .4, .06); a.boite('ambre', x - .3, 1.0, .455, .5, .05, .02); [a.cyl('inox', [x - .55 + k * .17, .86, .44], [x - .55 + k * .17, .86, .48], .05, 12) for k in range(4)]
    for y, r in ((.60, .07), (.44, .045), (1.12, .035)): a.cyl('cuivre', [-1.3, y, .5], [8.1, y, .5], r, 12)
    a.boite('noir', 3.4, -1.08, .3, 9.0, .14, .55); [a.boite('lueur', -.8 + k * .55, -1.0, .5, .30, .03, .1) for k in range(16)]
    for x in (-1.0, 7.8): a.tour('inox', [x, -.95, .35], [x, .3, .35], [(0, 0), (0, .24), (.9, .24), (1, .1), (1, 0)], 20)
    return a
def noeud():
    a = Atelier(); a.boule('peinture', [0, 0, 0], 1.0, 40); [a.tour('noir', A(d) * .80, A(d) * 1.22, [(0, .56), (.5, .56), (.5, .48), (1, .48), (1, 0)], 32) for d in ([1., 0, 0], [-1., 0, 0], [0, 1., 0], [0, -1., 0])]
    a.tour('inox', [0, 0, .86], [0, 0, 1.08], [(0, .62), (.7, .60), (1, .54), (1, .42), (.6, .40)], 40); a.cyl('lueur', [0, 0, .98], [0, 0, .99], .42, 32); a.cyl('peinture', [0, 0, 1.0], [0, 0, 1.06], .12, 16)
    for k in range(8): t = k * np.pi / 4; a.cyl('inox', [0, 0, 1.03], [.42 * np.cos(t), .42 * np.sin(t), 1.03], .022, 6); a.cyl('inox', [.55 * np.cos(t), .55 * np.sin(t), .95], [.55 * np.cos(t), .55 * np.sin(t), 1.12], .04, 8)
    return a
def hub():
    a = Atelier(); n = 40; R = 9.0
    for e, m, z in ((0, 'peinture', .5), (.10, 'noir', .30)): # l'arc de coque
        for i in range(n):
            t0, t1 = [np.pi - .62 + 1.24 * k / n for k in (i, i + 1)]; ep = lambda t: 1.55 * (1 - ((t - np.pi) / .64) ** 2) + .10; o = A([R - 1.4, 0]); u = lambda t: A([np.cos(t), np.sin(t)])
            q = [o + u(t0) * R, o + u(t1) * R, o + u(t1) * (R - ep(t1)), o + u(t0) * (R - ep(t0))]; 
            if m == 'peinture': a.prisme(m, [q[0], q[1], q[1] + (q[2] - q[1]) * .18, q[0] + (q[3] - q[0]) * .18][::-1] if False else [q[1], q[0], q[0] + (q[3] - q[0]) * .16, q[1] + (q[2] - q[1]) * .16][::-1], -.3, z)
            a.prisme('fond', [q[1], q[0], q[3], q[2]][::-1], -.3, .02)
            if m != 'peinture' and i % 2: w = o + u((t0 + t1) / 2) * (R - ep(t0) * .5); a.boite('peinture', w[0], w[1], .1, ep(t0) * .55, .22, .2, .03); a.boite('lueur' if i % 4 == 1 else 'ambre', w[0], w[1], .205, ep(t0) * .3, .025, .01)
            if i % 4 == 0: w0, w1 = q[0], q[3]; a.cyl('inox', [*w0, .3], [*w1, .1], .035, 8)
    a.tour('eau', [1.55, -1.7, .35], [1.55, 1.7, .35], [(0, 0), (0, .62), (1, .62), (1, 0)], 40); a.tour('lueur-vive', [1.55, -1.72, .35], [1.55, -1.62, .35], [(0, .3), (0, .66), (1, .66), (1, .3)], 40)
    for y in (-1.95, 1.95): a.tour('peinture', [1.55, y - .3, .35], [1.55, y + .3, .35], [(0, .5), (0, .72), (.1, .80), (.9, .80), (1, .72), (1, 0)], 40); [a.cyl('inox', [1.55 + .8 * np.cos(t), y - .22, .35 + .8 * np.sin(t)], [1.55 + .8 * np.cos(t), y + .22, .35 + .8 * np.sin(t)], .05, 8) for t in np.linspace(0, np.pi, 9)]
    for t in np.linspace(.15, np.pi - .15, 6): a.cyl('inox', [1.55 + .74 * np.cos(t), -1.7, .35 + .74 * np.sin(t)], [1.55 + .74 * np.cos(t), 1.7, .35 + .74 * np.sin(t)], .035, 8)
    a.tour('peinture', [2.3, 0, .3], [3.2, 0, .3], [(0, .5), (.5, .5), (.5, .4), (1, .4), (1, .46), (1, 0)], 28)
    for s in (-1, 1): a.boite('peinture', .7, s * 1.95, .1, 1.3, .5, .5, .1); a.cyl('tuyau', [.5, s * 1.9, .3], [.5, s * 3.3, .2], .08, 10); a.cyl('cuivre', [.2, s * 1.9, .3], [.35, s * 3.6, .2], .05, 10)
    a.cyl('inox', [2.2, 4.7, 0], [2.7, 5.3, .2], .06, 10); a.tour('blanc', [2.7, 5.3, .2], [3.0, 5.65, .55], [(0, .05), (.35, .45), (1, .80), (.95, .80), (.3, .40), (0, .0)], 32); a.cyl('inox', [2.7, 5.3, .2], [3.25, 5.95, .85], .02, 6)
    for k in range(3): # les panneaux, derrière l'arc
        for s in (-1, 1): x, y = -2.6 - k * 1.5, s * 1.1; a.boite('noir', x, y, -.1, 1.36, 1.7, .05); [a.boite('lame', x - .52 + i * .26, y, -.07, .012, 1.66, .02) for i in range(5)]; [a.boite('lame', x, y - .68 + j * .34, -.07, 1.3, .012, .02) for j in range(5)]
    a.cyl('inox', [-6.6, 0, -.1], [-.6, 0, -.1], .09, 10)
    return a
def observatoire():
    a = Atelier(); a.cyl('fond', [0, 0, -.3], [0, 0, 0], 2.35, 48); a.tour('peinture', [0, 0, -.4], [0, 0, .75], [(0, 2.35), (0, 2.72), (.8, 2.72), (1, 2.55), (1, 2.30), (.4, 2.30)], 64)
    for k in range(24): t = k * np.pi / 12; c, s = np.cos(t), np.sin(t); a.cyl('inox', [2.62 * c, 2.62 * s, .0], [2.62 * c, 2.62 * s, .72], .05, 8); a.cyl('lueur-vive' if k % 2 else 'cyan', [2.44 * c, 2.44 * s, .752], [2.44 * c, 2.44 * s, .765], .05, 10)
    for r, m in ((1.75, 'inox'), (1.15, 'cuivre'), (.62, 'inox')): a.tore(m, [0, 0, .25], r, .035, 56, 8)
    for k in range(12): t = k * np.pi / 6; c, s = np.cos(t), np.sin(t); a.cyl('tuyau', [.62 * c, .62 * s, .25], [2.3 * c, 2.3 * s, .2], .03, 8); a.boite('lueur', 1.45 * c, 1.45 * s, .08, .3, .3, .04, .1)
    a.boule('lueur-vive', [0, 0, .3], .34, 28); a.tour('peinture', [-2.7, 0, .2], [-3.4, 0, .2], [(0, .5), (.5, .5), (.5, .42), (1, .42), (1, 0)], 28)
    a.cyl('peinture', [1.7, 1.9, .2], [2.8, 3.5, .5], .16, 16); d = A([.85, .45, .25]); d /= np.linalg.norm(d); o = A([2.9, 3.7, .55]); a.tour('blanc', o - d * 1.5, o + d * 1.7, [(0, 0), (0, .34), (.35, .34), (.37, .46), (.95, .46), (1, .50), (1, .42), (.9, .40), (.9, 0)], 36); a.cyl('lueur-vive', o + d * 1.40, o + d * 1.43, .40, 30); [a.tour('cuivre', o + d * k, o + d * (k + .07), [(0, .46), (0, .50), (1, .50), (1, .46)], 30) for k in (-.2, .5, 1.1)]
    e = A([-.45, .85, 0]); e /= np.linalg.norm(e)
    for s in (-1, 1):
        a.cyl('inox', o, o + e * s * 1.0, .05, 8); f = A([.85, .45, 0]) / np.hypot(.85, .45); c = o + e * s * 1.7; q = [c - f * .8 - e * .6, c + f * .8 - e * .6, c + f * .8 + e * .6, c - f * .8 + e * .6]; a.quad('noir', *q); [a.cyl('lame', q[0] + (q[1] - q[0]) * k / 6, q[3] + (q[2] - q[3]) * k / 6, .012, 4) for k in range(7)]
    return a
if __name__ == '__main__':
    for n, t in (('serre', 20000), ('chaufferie', 16000), ('noeud', 4000), ('hub', 14000), ('observatoire', 12000)): cuit(globals()[n]().scene(), n, f'{sys.argv[1]}/{n}.bin', t)
