"""La vitre fendue, puis percée ; ses fissures ; ses éclats."""

from breche import *
import bpy
from base import noeuds, lk
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector

B0, H0 = 0.95 - 2.5, 4.05 - 2.5


def maille(nom, V, F, mat, lisse=True):
    me = bpy.data.meshes.new(nom)
    me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F])
    if lisse:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(30))
    me.materials.append(mat)
    o = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def vitre_percee(mat):
    L = math.pi * RC - 1e-3
    P = [(-L, B0), (L, B0), (L, H0), (-L, H0)] + [tuple(b) for b in BORD]
    n = len(P)
    E = [(0, 1), (1, 2), (2, 3), (3, 0)] + [(4 + i, 4 + (i + 1) % K) for i in range(K)]
    for s in np.linspace(-L, L, 121):
        P += [(s, B0), (s, H0)]
    for s in np.linspace(-L, L, 121)[1:-1]:
        for z in np.linspace(B0, H0, 13)[1:-1]:
            if math.hypot(s, z) > 0.5:
                P.append((s, z))
    r = delaunay_2d_cdt([Vector(p) for p in P], E, [list(range(4, 4 + K))], 0, 1e-6)
    v = np.array([p[:] for p in r[0]])
    T = []
    for f in r[2]:
        c = v[list(f)].mean(0)
        a = math.atan2(c[1], c[0])
        if math.hypot(*c) < rayon_trou(a) * 0.995:
            continue
        T.append(list(f))
    m = len(v)
    Q = np.concatenate([sur_cuve(v, RC + EP), sur_cuve(v, RC)])
    F = [t for t in T] + [[i + m for i in t[::-1]] for t in T]
    co = {}  # chants : les arêtes vues une seule fois
    for t in T:
        for a, b in zip(t, t[1:] + t[:1]):
            co[(a, b)] = co.get((a, b), 0) + 1
    for a, b in co:
        if (b, a) not in co:
            F.append([b, a, a + m, b + m])
    return maille("verre_perce", Q, F, mat)


def fentes(mat, seed=5):
    """chaque fissure = un trait fin sur chaque face de la vitre + une cassure oblique dans l'épaisseur, presque invisible"""
    B = fissures(seed)
    g = np.random.default_rng(3)
    V = []
    F = []
    D = []
    Al = []

    def bande(A, C, d, al):
        b = sum(map(len, V))
        n = len(d)
        V.append(np.stack([A, C], 1).reshape(-1, 3))
        D.append(np.repeat(d, 2))
        F.extend((b + 2 * i, b + 2 * i + 2, b + 2 * i + 3, b + 2 * i + 1) for i in range(n - 1))
        Al.extend(al)

    for P, d in B:
        n = len(P)
        m = max(2, int(4 * (n - 1)) + 1)
        t = np.linspace(0, n - 1, m)
        i = np.minimum(t.astype(int), n - 2)
        w = (t - i)[:, None]
        P = P[i] * (1 - w) + P[i + 1] * w
        d = d[i] * (1 - w[:, 0]) + d[i + 1] * w[:, 0]
        P = P + g.normal(0, 0.0016, P.shape) * (np.minimum(np.arange(m), np.arange(m)[::-1]) > 0)[:, None]
        T = np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        N = np.c_[-T[:, 1], T[:, 0]]
        k = g.choice([-1, 1]) * g.uniform(0.008, 0.026)
        j = (k * (1 + 0.5 * np.sin(np.arange(m) * 0.6 + g.uniform(0, 6))))[:, None]
        e = (0.0011 * np.exp(-d * 0.9) + 0.00025)[:, None] * g.uniform(0.6, 1.3)
        u = lambda a, b: a + (b - a) * g.random(m - 1) ** 2
        bande(sur_cuve(P - N * e, RC + EP + 0.0006), sur_cuve(P + N * e, RC + EP + 0.0006), d, u(0.35, 1.0))
        bande(
            sur_cuve(P + N * (j - e * 0.6), RC + 0.002),
            sur_cuve(P + N * (j + e * 0.6), RC + 0.002),
            d,
            u(0.10, 0.45),
        )
        bande(
            sur_cuve(P, RC + EP - 0.001),
            sur_cuve(P + N * j, RC + 0.001),
            d,
            np.full(m - 1, g.choice([0.01, 0.02, 0.04, 0.08], p=[0.4, 0.3, 0.2, 0.1]))
            * g.uniform(0.5, 1.4, m - 1)
            * np.exp(-d[1:] * 2.2),
        )
    return np.concatenate(V), np.array(F), np.concatenate(D), np.array(Al)


def objet_fentes(mat):
    V, F, D, Al = fentes(mat)
    o = maille("fentes", V, F, mat)
    o["x"] = 1
    return o, V, F, D, Al


def matiere_fente():
    m, t, o = noeuds("fente")
    N = t.nodes.new
    a = N("ShaderNodeAttribute")
    a.attribute_name = "al"
    e = N("ShaderNodeEmission")
    e.name = "f_fente"
    e.inputs[0].default_value = (0.55, 0.88, 1, 1)
    e.inputs[1].default_value = 0.9
    b = N("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (0.8, 0.93, 1, 1)
    b.inputs["Roughness"].default_value = 0.15
    s = N("ShaderNodeAddShader")
    lk(t, b.outputs[0], s.inputs[0])
    lk(t, e.outputs[0], s.inputs[1])
    tr = N("ShaderNodeBsdfTransparent")
    x = N("ShaderNodeMixShader")
    lk(t, a.outputs["Fac"], x.inputs[0])
    lk(t, tr.outputs[0], x.inputs[1])
    lk(t, s.outputs[0], x.inputs[2])
    lk(t, x.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


def avance(o, V, F, D, Al, front):
    """la fissure court : on ne garde que ce qu'elle a déjà atteint, et son dernier segment pousse"""
    ok = D[F[:, 0]] < front
    f = F[ok]
    al = Al[ok]
    v = V.copy()
    a, b = f[:, 0], f[:, 1]
    t = np.clip((front - D[a]) / np.maximum(D[b] - D[a], 1e-6), 0, 1)
    for q, w in ((0, 1), (3, 2)):
        i, j = f[:, q], f[:, w]
        k = t < 1
        v[j[k]] = V[i[k]] + (V[j[k]] - V[i[k]]) * t[k][:, None]
    me = bpy.data.meshes.new("fentes")
    me.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f])
    me.attributes.new("al", "FLOAT", "FACE").data.foreach_set("value", al.astype(np.float32))
    me.materials.append(o.data.materials[0])
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)


def eclats(mat):
    g = np.random.default_rng(31)
    out = []
    for i in range(4):
        for k in range(K):
            q = (
                [pt(i - 1, k), pt(i, k), pt(i, k + 1), pt(i - 1, k + 1)]
                if i
                else [np.zeros(2), pt(0, k), pt(0, k + 1)]
            )
            C = [q] if len(q) == 3 or g.random() < 0.45 else [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]
            for c in C:
                c = np.array(c)
                m = c.mean(0)
                c = m + (c - m) * 0.97
                n = len(c)
                V = np.concatenate([sur_cuve(c, RC + EP), sur_cuve(c, RC)])
                w = V.mean(0)
                F = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [
                    [(j + 1) % n, j, j + n, (j + 1) % n + n] for j in range(n)
                ]
                o = maille("eclat", V - w, F, mat, False)
                dr = np.array([m[0] * 3.2, -1.0, m[1] * 3.2]) + g.normal(0, 0.28, 3)
                o.location = w
                out.append(
                    (
                        o,
                        w,
                        dr
                        / np.linalg.norm(dr)
                        * g.uniform(1.4, 4.6)
                        * (1.2 - 0.5 * min(1, np.hypot(*m) / 0.35)),
                        g.normal(0, 1, 3),
                        g.uniform(1.5, 9),
                    )
                )
    return out


def vole(E, t):
    from mathutils import Quaternion

    for o, w, v, ax, om in E:
        d = (1 - math.exp(-0.5 * t)) / 0.5
        o.location = w + v * d
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = Quaternion(ax, om * d)
