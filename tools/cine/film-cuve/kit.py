"""Le jeu de pièces : une station faite de tôles, de brides, de câbles. Tout est
construit au calcul, chanfreins compris : une arête vive ne prend pas la lumière."""

import numpy as np, math, bpy

MATS = [
    "acier",
    "clair",
    "arete",
    "noir",
    "metal",
    "cuivre",
    "ambre",
    "cyan",
    "blanc",
    "rouge",
    "grille",
    "tuyau",
    "ecran",
    "bande",
]
MI = {m: i for i, m in enumerate(MATS)}


def rotz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])


def rotx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c.real]])


def roty(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


I = np.eye(3)
G = 0.045
_sg = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)


def _boite():
    # chanfrein : 24 sommets (3 par coin), 6 faces, 12 arêtes, 8 coins
    V = []
    ix = {}
    for c in range(8):
        for a in range(3):
            ix[(c, a)] = len(V)
            V.append((c, a))
    F = []
    E = []

    def cid(sx, sy, sz):
        return (sx > 0) * 4 + (sy > 0) * 2 + (sz > 0)

    for a in range(3):
        for sg in (-1, 1):
            u, v = [(1, 2), (2, 0), (0, 1)][a]
            q = []
            for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                s = [0, 0, 0]
                s[a] = sg
                s[u] = su
                s[v] = sv
                q.append(ix[(cid(*s), a)])
            F.append(q if sg > 0 else q[::-1])
    for a in range(3):
        u, v = [(1, 2), (2, 0), (0, 1)][a]
        for su in (-1, 1):
            for sv in (-1, 1):
                s0 = [0, 0, 0]
                s0[a] = -1
                s0[u] = su
                s0[v] = sv
                s1 = list(s0)
                s1[a] = 1
                q = [ix[(cid(*s0), u)], ix[(cid(*s1), u)], ix[(cid(*s1), v)], ix[(cid(*s0), v)]]
                E.append(q if su * sv < 0 else q[::-1])
    C = []
    for c in range(8):
        t = [ix[(c, 0)], ix[(c, 1)], ix[(c, 2)]]
        C.append(t if _sg[c].prod() > 0 else t[::-1])
    return V, F, E, C


_BV, _BF, _BE, _BC = _boite()
_BA = np.array([a for c, a in _BV])
_BS = np.array([_sg[c] for c, a in _BV])


def fin_profil(prof, m):
    """coupe les longs segments d'un profil, en gardant la matière de chacun"""
    out = [prof[0]]
    mm = []
    for i in range(len(prof) - 1):
        a, b = np.asarray(prof[i], float), np.asarray(prof[i + 1], float)
        n = min(80, max(1, math.ceil(np.linalg.norm(b - a) / (G * 2))))
        for k in range(1, n + 1):
            out.append(tuple(a + (b - a) * k / n))
            mm.append(m if isinstance(m, str) else m[i % len(m)])
    return out, (m if isinstance(m, str) else mm)


class Piece:
    def __init__(s):
        s.v = []
        s.n = 0
        s.f = []
        s.m = []
        s.L = []

    def add(s, V, F, m):
        V = np.asarray(V, float)
        s.v.append(V)
        for q in F:
            s.f.append([i + s.n for i in q])
        s.m += m if isinstance(m, list) else [MI[m]] * len(F)
        s.n += len(V)

    def boite(s, c, t, m="acier", R=I, ch=0.008, ar="arete"):
        """boîte chanfreinée ; les faces sont quadrillées (G) pour porter la lumière précalculée"""
        t = np.asarray(t, float)
        h = t / 2
        ch = min(ch, h.min() * 0.45)
        P = _BS * h
        c = np.asarray(c, float)
        for a in range(3):
            k = _BA != a
            P[k, a] -= _BS[k, a] * ch
        s.add(P @ R.T + c, _BE + _BC, [MI[ar or m]] * 20)
        for q in _BF:
            p = P[q]
            u = p[1] - p[0]
            v = p[3] - p[0]
            lu, lv = np.linalg.norm(u), np.linalg.norm(v)
            nu = min(60, max(1, math.ceil(lu / G)))
            nv = min(60, max(1, math.ceil(lv / G)))
            i, j = np.meshgrid(np.arange(nu + 1), np.arange(nv + 1), indexing="ij")
            V = p[0] + (i.ravel() / nu)[:, None] * u + (j.ravel() / nv)[:, None] * v
            w = nv + 1
            ii, jj = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij")
            k0 = (ii * w + jj).ravel()
            s.add(V @ R.T + c, np.stack([k0, k0 + w, k0 + w + 1, k0 + 1], 1).tolist(), m)

    def tour(s, prof, m="metal", seg=48, c=(0, 0, 0), R=I, ferme=False, a0=0, a1=2 * math.pi):
        """révolution d'un profil (r,z) autour de z"""
        if isinstance(m, list) or not ferme:
            prof, m = fin_profil(prof, m)
        prof = np.asarray(prof, float)
        plein = abs(a1 - a0 - 2 * math.pi) < 1e-6
        n = seg if plein else seg + 1
        a = np.linspace(a0, a1, n, endpoint=not plein)
        k = len(prof)
        V = np.stack(
            [np.outer(np.cos(a), prof[:, 0]), np.outer(np.sin(a), prof[:, 0]), np.tile(prof[:, 1], (n, 1))],
            -1,
        ).reshape(-1, 3) @ R.T + np.asarray(c, float)
        F = []
        for i in range(seg):
            j = (i + 1) % n
            for q in range(k - (0 if ferme else 1)):
                r = (q + 1) % k
                F.append([i * k + q, j * k + q, j * k + r, i * k + r])
        s.add(
            V,
            F,
            m
            if isinstance(m, str)
            else [MI[m[q % len(m)]] for i in range(seg) for q in range(k - (0 if ferme else 1))],
        )

    def cyl(s, p0, p1, r, m="metal", seg=20, ch=None):
        p0 = np.asarray(p0, float)
        p1 = np.asarray(p1, float)
        d = p1 - p0
        L = np.linalg.norm(d)
        R = base(d / L)
        ch = min(r * 0.12, 0.012, L * 0.3) if ch is None else ch
        s.tour([(0.0001, 0), (r - ch, 0), (r, ch), (r, L - ch), (r - ch, L), (0.0001, L)], m, seg, p0, R)

    def tube(s, P, r, m="tuyau", seg=12):
        P = np.asarray(P, float)
        n = len(P)
        T = np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        N = np.cross(T[0], [0.31, 0.2, 0.93])
        N /= np.linalg.norm(N)
        Vs = []
        a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
        for i in range(n):
            N = N - T[i] * N.dot(T[i])
            N /= np.linalg.norm(N)
            B = np.cross(T[i], N)
            Vs.append(P[i] + r * (np.cos(a)[:, None] * N + np.sin(a)[:, None] * B))
        F = [
            [i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j]
            for i in range(n - 1)
            for j in range(seg)
        ]
        s.add(np.concatenate(Vs), F, m)

    def coude(s, pts, r, m="tuyau", ray=None, seg=14, brides=False):
        """tuyau à coudes arrondis passant par pts"""
        pts = [np.asarray(p, float) for p in pts]
        ray = ray or r * 3
        out = [pts[0]]
        for a, b, c in zip(pts, pts[1:], pts[2:]):
            u = a - b
            v = c - b
            lu, lv = np.linalg.norm(u), np.linalg.norm(v)
            q = min(ray, lu * 0.49, lv * 0.49)
            A = b + u / lu * q
            C = b + v / lv * q
            for t in np.linspace(0, 1, 7):
                out.append((1 - t) ** 2 * A + 2 * t * (1 - t) * b + t * t * C)
        out.append(pts[-1])
        s.tube(out, r, m, seg)
        if brides:
            for a, b in zip(pts, pts[1:]):
                L = np.linalg.norm(b - a)
                d = (b - a) / L
                for t in np.arange(0.35, L - 0.2, 1.1) if L > 0.8 else []:
                    s.bride(a + d * t, d, r)

    def bride(s, p, d, r, n=8):
        d = np.asarray(d, float)
        p = np.asarray(p, float)
        s.cyl(p - d * r * 0.28, p - d * 0.004, r * 1.55, "metal", 24)
        s.cyl(p + d * 0.004, p + d * r * 0.28, r * 1.55, "metal", 24)
        R = base(d)
        for i in range(n):
            a = 2 * np.pi * i / n
            q = p + R @ np.array([r * 1.3 * np.cos(a), r * 1.3 * np.sin(a), 0])
            s.cyl(q - d * r * 0.42, q + d * r * 0.42, r * 0.11, "arete", 6, 0)

    def boulon(s, p, d, r=0.016, m="arete"):
        d = np.asarray(d, float)
        p = np.asarray(p, float)
        s.cyl(p, p + d * r * 0.35, r * 1.5, m, 12)
        s.cyl(p + d * r * 0.3, p + d * r * 1.1, r, m, 6)

    def fusion(s, o, M=I, t=(0, 0, 0)):
        for V in o.v:
            s.v.append(V @ np.asarray(M).T + np.asarray(t))
        s.f += [[i + s.n for i in q] for q in o.f]
        s.m += o.m
        s.n += o.n
        s.L += [(k, M @ np.asarray(p) + np.asarray(t), M @ np.asarray(d), e) for k, p, d, e in o.L]

    def maille(s, nom, angle=32):
        me = bpy.data.meshes.new(nom)
        V = np.concatenate(s.v)
        n = np.array([len(q) for q in s.f])
        idx = np.concatenate([np.asarray(q) for q in s.f])
        me.vertices.add(len(V))
        me.vertices.foreach_set("co", V.astype(np.float32).ravel())
        me.loops.add(len(idx))
        me.loops.foreach_set("vertex_index", idx.astype(np.int32))
        me.polygons.add(len(n))
        me.polygons.foreach_set("loop_start", (np.cumsum(n) - n).astype(np.int32))
        me.polygons.foreach_set("material_index", np.asarray(s.m, np.int32))
        for m in MATS:
            me.materials.append(bpy.data.materials[m])
        me.update(calc_edges=True)
        me.validate()
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(angle))
        return me

    def objet(s, nom, angle=32, coll=None):
        o = bpy.data.objects.new(nom, s.maille(nom, angle))
        (coll or bpy.context.scene.collection).objects.link(o)
        return o


def base(d):
    d = np.asarray(d, float)
    a = np.array([0, 0, 1.0]) if abs(d[2]) < 0.9 else np.array([1.0, 0, 0])
    x = np.cross(a, d)
    x /= np.linalg.norm(x)
    y = np.cross(d, x)
    return np.stack([x, y, d], 1)


# ---------------------------------------------------------------- panneaux
def boulons(p, x0, x1, z0, z1, y, m=0.045, r=0.012, pas=0.45):
    nx = max(2, int((x1 - x0) / pas) + 1)
    nz = max(2, int((z1 - z0) / pas) + 1)
    for i in range(nx):
        for j in range(nz):
            if i in (0, nx - 1) or j in (0, nz - 1):
                p.boulon(
                    (x0 + m + (x1 - x0 - 2 * m) * i / (nx - 1), y, z0 + m + (z1 - z0 - 2 * m) * j / (nz - 1)),
                    (0, 1, 0),
                    r,
                )


def tole(p, g, x0, x1, z0, z1, y):
    """un panneau : ce qu'on y met est tiré au sort selon sa taille"""
    w, h = x1 - x0, z1 - z0
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    j = 0.012
    e = g.uniform(0.015, 0.05)
    k = g.random()
    M = "clair" if g.random() < 0.22 else "acier"
    plein = lambda ep=e, m=M: p.boite((cx, y + ep / 2, cz), (w - 2 * j, ep, h - 2 * j), m)
    if min(w, h) < 0.16:
        plein()
        return
    if k < 0.24:
        plein()
        boulons(p, x0 + j, x1 - j, z0 + j, z1 - j, y + e)
        if min(w, h) > 0.4 and g.random() < 0.7:
            p.boite((cx, y + e + 0.008, cz), (w * 0.62, 0.016, h * 0.62), M)
        if g.random() < 0.4:
            p.boite((cx - w * 0.2, y + e + 0.03, z0 + h * 0.8), (min(0.18, w * 0.3), 0.045, 0.05), "metal")
    elif k < 0.42:  # persienne
        p.boite((cx, y + 0.01, cz), (w - 2 * j, 0.02, h - 2 * j), "noir")
        b = 0.05
        for c, t in (
            ((cx, y + 0.05, z0 + b / 2 + j), (w - 2 * j, 0.1, b)),
            ((cx, y + 0.05, z1 - b / 2 - j), (w - 2 * j, 0.1, b)),
            ((x0 + b / 2 + j, y + 0.05, cz), (b, 0.1, h - 2 * j)),
            ((x1 - b / 2 - j, y + 0.05, cz), (b, 0.1, h - 2 * j)),
        ):
            p.boite(c, t, M)
        for z in np.arange(z0 + b + 0.05, z1 - b - 0.03, 0.055):
            p.boite((cx, y + 0.045, z), (w - 2 * b - 2 * j, 0.075, 0.01), "acier", rotx(0.65), 0.002)
    elif k < 0.60:  # caisson et sa quincaillerie
        plein(0.03)
        for _ in range(int(3 + w * h * 9)):
            a, b2 = g.uniform(0.05, 0.28) * min(1, w), g.uniform(0.04, 0.22) * min(1, h)
            d = g.uniform(0.03, 0.13)
            X = g.uniform(x0 + j + a / 2, max(x1 - j - a / 2, x0 + j + a / 2 + 0.001))
            Z = g.uniform(z0 + j + b2 / 2, max(z1 - j - b2 / 2, z0 + j + b2 / 2 + 0.001))
            p.boite(
                (X, y + 0.03 + d / 2, Z),
                (a, d, b2),
                g.choice(["acier", "clair", "noir", "metal"], p=[0.5, 0.2, 0.15, 0.15]),
                ch=0.006,
            )
            if g.random() < 0.3:
                p.cyl((X, y + 0.03 + d, Z), (X, y + 0.05 + d, Z), min(a, b2) * 0.3, "metal", 16)
        if g.random() < 0.45:
            m = g.choice(["ambre", "cyan", "cyan", "rouge"], p=[0.35, 0.3, 0.3, 0.05])
            for q in range(g.integers(1, 5)):
                p.boite((x0 + 0.08 + q * 0.045, y + 0.05, z1 - 0.07), (0.02, 0.05, 0.012), m, ar=m, ch=0.002)
    elif k < 0.80 and max(w, h) > 0.35:  # tuyaux dans une saignée
        p.boite((cx, y + 0.005, cz), (w - 2 * j, 0.01, h - 2 * j), "noir")
        v = h > w
        L = w if v else h
        n = max(1, int(L / 0.11))
        for i in range(n):
            q = (x0 if v else z0) + L * (i + 0.5) / n
            r = g.uniform(0.018, 0.045)
            m = g.choice(["tuyau", "metal", "cuivre", "noir"], p=[0.5, 0.25, 0.12, 0.13])
            Y = y + 0.06 + g.uniform(0, 0.05)
            a, b2 = ((q, Y, z0 + j), (q, Y, z1 - j)) if v else ((x0 + j, Y, q), (x1 - j, Y, q))
            p.cyl(a, b2, r, m, 14)
            for t in np.arange(0.18, (h if v else w) - 0.1, g.uniform(0.4, 0.9)):
                c = (q, Y, z0 + t) if v else (x0 + t, Y, q)
                p.boite(c, ((r * 3, 0.1, 0.03) if v else (0.03, 0.1, r * 3)), "acier")
                if g.random() < 0.35:
                    p.bride(c, (0, 0, 1) if v else (1, 0, 0), r, 6)
    elif k < 0.9 and min(w, h) > 0.35:  # cadran ou hublot aveugle
        plein()
        r = min(w, h) * 0.33
        Ry = base((0, 1, 0))
        p.tour(
            [
                (r * 0.8, 0),
                (r * 1.05, 0),
                (r * 1.1, 0.02),
                (r * 1.1, 0.05),
                (r * 1.02, 0.07),
                (r * 0.86, 0.07),
                (r * 0.8, 0.05),
                (r * 0.8, 0.02),
                (0.001, 0.025),
            ],
            ["metal", "metal", "arete", "metal", "arete", "metal", "arete", "noir"],
            40,
            (cx, y + e, cz),
            Ry,
        )
        for i in range(10):
            a = i * 2 * np.pi / 10
            p.boulon(
                (cx + r * 0.95 * np.cos(a), y + e + 0.068, cz + r * 0.95 * np.sin(a)), (0, 1, 0), r * 0.045
            )
    else:
        plein()
        for q in range(int(w / 0.14)):
            p.boite((x0 + 0.09 + q * 0.14, y + e + 0.012, cz), (0.05, 0.024, h * 0.72), M)


def decoupe(p, g, x0, x1, z0, z1, y, prof=0):
    w, h = x1 - x0, z1 - z0
    if prof > 4 or (max(w, h) < 0.75 and g.random() < 0.6) or max(w, h) < 0.35:
        tole(p, g, x0, x1, z0, z1, y + g.uniform(0, 0.05) * (prof > 0))
        return
    t = g.uniform(0.3, 0.7)
    if w > h * 1.1 or (w > h * 0.7 and g.random() < 0.5):
        decoupe(p, g, x0, x0 + w * t, z0, z1, y, prof + 1)
        decoupe(p, g, x0 + w * t, x1, z0, z1, y, prof + 1)
    else:
        decoupe(p, g, x0, x1, z0, z0 + h * t, y, prof + 1)
        decoupe(p, g, x0, x1, z0 + h * t, z1, y, prof + 1)


def cables(p, g, a, b, n=6, creux=0.25, r=(0.008, 0.02), ecart=0.06):
    a = np.asarray(a, float)
    b = np.asarray(b, float)
    for i in range(n):
        o1, o2 = g.normal(0, ecart, 3), g.normal(0, ecart, 3)
        t = np.linspace(0, 1, 22)[:, None]
        P = (a + o1) * (1 - t) + (b + o2) * t
        P[:, 2] -= creux * g.uniform(0.6, 1.4) * 4 * (t * (1 - t))[:, 0]
        p.tube(P, g.uniform(*r), g.choice(["noir", "noir", "tuyau", "cuivre"]), 8)


def mur(seed, w=2.9, h=5.0):
    g = np.random.default_rng(seed)
    p = Piece()
    p.boite((0, -0.06, h / 2), (w, 0.1, h), "noir")
    decoupe(p, g, -w / 2, w / 2, 0, 1.15, 0)
    p.boite((0, 0.09, 1.2), (w, 0.2, 0.09), "clair")
    decoupe(p, g, -w / 2, w / 2, 1.25, 3.5, 0)
    p.boite((0, 0.12, 3.56), (w, 0.26, 0.1), "acier")
    decoupe(p, g, -w / 2, w / 2, 3.62, h, 0)
    for q in range(g.integers(2, 4)):  # grandes conduites horizontales
        z = 3.75 + q * 0.3
        r = g.uniform(0.06, 0.11)
        p.cyl(
            (-w / 2, 0.24, z),
            (w / 2, 0.24, z),
            r,
            g.choice(["tuyau", "metal", "cuivre"], p=[0.6, 0.3, 0.1]),
            20,
        )
        p.bride((g.uniform(-w * 0.4, w * 0.4), 0.24, z), (1, 0, 0), r, 10)
    for q in range(2):
        x = g.uniform(-w * 0.42, w * 0.42)
        r = g.uniform(0.035, 0.07)
        p.coude(
            [
                (x, 0.2, 0),
                (x, 0.2, g.uniform(1.4, 3)),
                (x + g.uniform(-0.6, 0.6), 0.2, 3.2),
                (x + g.uniform(-0.6, 0.6), 0.24, 3.8),
            ],
            r,
            "tuyau",
            brides=True,
        )
    cables(p, g, (-w / 2, 0.25, 3.45), (w / 2, 0.25, 3.45), 7, 0.28)
    return p


def montant(h=5.0, seed=0):
    g = np.random.default_rng(seed)
    p = Piece()
    p.boite((0, 0.16, h / 2), (0.10, 0.36, h), "acier")
    p.boite((0, 0.36, h / 2), (0.30, 0.05, h), "clair")
    p.boite((0, 0, h / 2), (0.42, 0.06, h), "acier")
    for z in np.arange(0.3, h, 0.42):
        p.boulon((-0.11, 0.385, z), (0, 1, 0), 0.014)
        p.boulon((0.11, 0.385, z), (0, 1, 0), 0.014)
        for s in (-1, 1):
            p.boite((s * 0.11, 0.18, z + 0.2), (0.012, 0.3, 0.16), "acier", ch=0.003)
    for s in (-1, 1):
        p.cyl((s * 0.16, 0.12, 0), (s * 0.16, 0.12, h), 0.028, "tuyau", 12)
    p.boite((0, 0.42, 2.35), (0.12, 0.09, 0.36), "noir")
    p.boite((0, 0.468, 2.35), (0.022, 0.012, 0.22), "blanc", ar="blanc", ch=0.004)
    return p
