"""Un technicien en combinaison : le corps vient de MakeHuman, la combinaison est gonflée par-dessus."""

from chemins import FILM
import numpy as np, json, math

J = json.load(open(FILM + "/npm/makehuman-data/package/public/data/models/human_full_size.json"))
V = np.array(J["vertices"], float).reshape(-1, 3)
ni = J["influencesPerVertex"]
W = np.array(J["skinWeights"]).reshape(-1, ni)
SI = np.array(J["skinIndices"]).reshape(-1, ni)
BN = [b["name"] for b in J["bones"]]
PA = [b["parent"] for b in J["bones"]]
BP = np.array([b["pos"] for b in J["bones"]], float)
F = []
f = J["faces"]
i = 0
MN = [m["DbgName"] for m in J["materials"]]
while i < len(f):
    t = f[i]
    i += 1
    n = 4 if t & 1 else 3
    v = f[i : i + n]
    i += n
    m = None
    if t & 2:
        m = f[i]
        i += 1
    if t & 4:
        i += 1
    if t & 8:
        i += n
    if t & 16:
        i += 1
    if t & 32:
        i += n
    if t & 64:
        i += 1
    if t & 128:
        i += n
    if MN[m] == "body":
        F.append(v)
A0 = np.zeros((len(BN), 3))
for k in range(len(BN)):
    A0[k] = BP[k] + (A0[PA[k]] if PA[k] >= 0 else 0)
# le squelette du paquet est livré décalé d'une dizaine de centimètres par rapport à la peau (mesuré aux jointures des poids) :
# sans ce recalage le poignet plie au milieu de la paume et l'avant-bras paraît cassé
A0 += np.array([0, 0.57, -0.77])
IX = {n.replace("____head", ""): k for k, n in enumerate(BN) if n.endswith("____head")}


def axe(a, t):
    a = np.asarray(a, float)
    a /= np.linalg.norm(a)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


def entre(u, v):
    u = u / np.linalg.norm(u)
    v = v / np.linalg.norm(v)
    c = np.cross(u, v)
    n = np.linalg.norm(c)
    return np.eye(3) if n < 1e-6 else axe(c, math.atan2(n, u @ v))


def pose(rot):
    """rot : {os: rotation monde 3x3 appliquée à l'os et à sa descendance, autour de son articulation}"""
    R = [None] * len(BN)
    P = np.zeros_like(A0)
    for k in range(len(BN)):
        p = PA[k]
        Rp = R[p] if p >= 0 else np.eye(3)
        P[k] = (P[p] + Rp @ (A0[k] - A0[p])) if p >= 0 else A0[k]
        n = BN[k].replace("____head", "")
        R[k] = (rot[n] @ Rp) if n in rot and BN[k].endswith("____head") else Rp
    R = np.array(R)
    v = np.zeros_like(V)
    for j in range(ni):
        b = SI[:, j]
        v += W[:, j, None] * (np.einsum("nij,nj->ni", R[b], V - A0[b]) + P[b])
    return v, P


def bras(main, coude, cote="R", paume=None, doigts=None):
    """place le poignet en `main` (repère du modèle), le coude poussé vers `coude`"""
    e, c, w = (A0[IX[f"{n}.{cote}"]] for n in ("upperarm01", "lowerarm01", "wrist"))
    l1, l2 = np.linalg.norm(c - e), np.linalg.norm(w - c)
    d = np.asarray(main, float) - e
    L = min(np.linalg.norm(d), (l1 + l2) * 0.995)
    d /= np.linalg.norm(d)
    a = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    h = math.sqrt(max(l1 * l1 - a * a, 0))
    k = np.asarray(coude, float)
    k = k - d * (k @ d)
    k /= np.linalg.norm(k)
    C = e + d * a + k * h
    Wn = e + d * L
    R1 = entre(c - e, C - e)
    R2 = entre(R1 @ (w - c), Wn - C)
    r = {f"upperarm01.{cote}": R1, f"lowerarm01.{cote}": R2}
    if paume is not None:  # paume : (direction des doigts, normale sortant de la paume) voulues
        T = R2 @ R1
        s_ = 1 if cote == "R" else -1
        m = A0[IX[f"finger3-1.{cote}"]] - w
        t = A0[IX[f"finger2-1.{cote}"]] - A0[IX[f"finger5-1.{cote}"]]
        f0 = m / np.linalg.norm(m)
        n0 = np.cross(t, f0) * s_
        n0 /= np.linalg.norm(n0)
        B0 = np.stack([f0, n0, np.cross(f0, n0)], 1)
        f1, n1 = [np.asarray(q, float) for q in paume]
        f1 = f1 / np.linalg.norm(f1)
        n1 = n1 - f1 * (n1 @ f1)
        n1 /= np.linalg.norm(n1)
        B1 = np.stack([f1, n1, np.cross(f1, n1)], 1)
        Rw = B1 @ np.linalg.inv(T @ B0)
        # l'avant-bras prend une part de la torsion : sinon la manche se tord comme un papier de bonbon
        ax = (Wn - C) / np.linalg.norm(Wn - C)
        qw = math.sqrt(max(0, 1 + np.trace(Rw))) / 2
        qv = np.array([Rw[2, 1] - Rw[1, 2], Rw[0, 2] - Rw[2, 0], Rw[1, 0] - Rw[0, 1]]) / (4 * max(qw, 1e-3))
        tw = 2 * math.atan2(qv @ ax, qw)
        tw = (tw + math.pi) % (2 * math.pi) - math.pi
        Tw = axe(ax, tw * 0.55)
        r[f"lowerarm02.{cote}"] = Tw
        r[f"wrist.{cote}"] = Rw @ Tw.T
        if doigts is not None:  # doigts : (écart, pli) ; chaque phalange est orientée pour elle-même
            ec, pli = doigts
            Rh = Rw @ T
            lat = np.cross(f1, n1) * s_
            for i in range(1, 6):
                R = Rh
                for j in (1, 2, 3):
                    v = A0[IX[f"finger{i}-{min(j, 2) + 1}.{cote}"]] - A0[IX[f"finger{i}-{min(j, 2)}.{cote}"]]
                    v = R @ (v / np.linalg.norm(v))
                    if i == 1:
                        e = [0.62, 0.50, 0.34][j - 1] + ec * 1.3
                        c = [0.42, 0.30, 0.22][j - 1] * (0.35 + pli)
                    else:
                        e = ec * [0, 1.05, 0.15, -0.75, -1.75][i - 1] + [0, 0.05, 0.0, -0.05, -0.12][i - 1]
                        c = pli * [0.55, 1.25, 1.75][j - 1] * (1 + 0.12 * (i - 2))
                    g = (f1 * math.cos(e) + lat * math.sin(e)) * math.cos(c) + n1 * math.sin(c)
                    q = entre(v, g)
                    r[f"finger{i}-{j}.{cote}"] = q
                    R = q @ R
    return r


M = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float)


def corps(rot, ech=0.1085):
    """sommets de la combinaison dans le repère de la scène (pieds en 0, regard vers +y), et casque"""
    v, P = pose(rot)
    n = np.zeros_like(v)
    FQ = np.array([f if len(f) == 4 else list(f) + [f[2]] for f in F])
    fn = np.cross(v[FQ[:, 2]] - v[FQ[:, 0]], v[FQ[:, 3]] - v[FQ[:, 1]])
    for j in range(4):
        np.add.at(n, FQ[:, j], fn)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    dm = np.minimum(
        np.linalg.norm(v - P[IX["finger3-1.R"]], axis=1), np.linalg.norm(v - P[IX["finger3-1.L"]], axis=1)
    )
    g = np.clip((dm - 1.1) / 0.9, 0, 1)
    pli = (
        np.sin(V[:, 1] * 9 + 2 * np.sin(V[:, 0] * 3.1) + V[:, 2] * 4) * 0.5
        + np.sin(V[:, 1] * 17 + V[:, 0] * 11) * 0.3
    )
    tr = (
        np.clip((V[:, 1] + 1.5) / 1.5, 0, 1)
        * np.clip((6.4 - V[:, 1]) / 0.8, 0, 1)
        * np.clip((2.3 - abs(V[:, 0])) / 0.8, 0, 1)
    )  # le torse : une combinaison pressurisée n'est pas un collant
    v = v + n * (0.035 + g * (0.22 + 0.05 * pli + 0.20 * tr))[:, None]
    y0 = v[:, 1].min()
    q = (v - [0, y0, 0]) @ M.T * ech
    tete = (P[IX["head"]] - [0, y0, 0] + [0, 0.18, 1.02]) @ M.T * ech
    return (
        q,
        tete,
        {
            k: ((P[IX[k]] - [0, y0, 0]) @ M.T * ech)
            for k in ("wrist.R", "wrist.L", "lowerarm02.R", "lowerarm02.L")
        },
    )


def tissu():
    """toile technique sombre : des plis larges en bosselage, une trame fine"""
    from base import noeuds, lk

    m, t, o = noeuds("tissu")
    N = t.nodes.new
    b = N("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (0.045, 0.058, 0.072, 1)
    b.inputs["Roughness"].default_value = 0.62
    b.inputs["Sheen Weight"].default_value = 0.35
    b.inputs["Sheen Roughness"].default_value = 0.4
    a = N("ShaderNodeAttribute")
    a.attribute_name = "repos"
    p = N("ShaderNodeMapping")
    p.inputs["Scale"].default_value = (5.0, 1.6, 1.6)
    lk(t, a.outputs["Vector"], p.inputs[0])
    n = N("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.1
    n.inputs["Detail"].default_value = 2
    n.inputs["Distortion"].default_value = 1.2
    lk(t, p.outputs[0], n.inputs[0])
    r = N("ShaderNodeBump")
    r.inputs["Strength"].default_value = 0.9
    r.inputs["Distance"].default_value = 0.035
    lk(t, n.outputs[0], r.inputs["Height"])
    f = N("ShaderNodeTexNoise")
    f.inputs["Scale"].default_value = 60
    lk(t, a.outputs["Vector"], f.inputs[0])
    q = N("ShaderNodeBump")
    q.inputs["Strength"].default_value = 0.25
    q.inputs["Distance"].default_value = 0.003
    lk(t, f.outputs[0], q.inputs["Height"])
    lk(t, r.outputs[0], q.inputs["Normal"])
    lk(t, q.outputs[0], b.inputs["Normal"])
    lk(t, b.outputs[0], o.inputs[0])
    return m


def objet(nom="homme"):
    import bpy
    from base import peint, noeuds, lk

    me = bpy.data.meshes.new(nom)
    cs = (V[:, 1] > A0[IX["head"]][1] - 0.15) & (abs(V[:, 0]) < 1.6)
    FF = [f for f in F if not all(cs[f])]
    me.from_pydata([(0, 0, 0)] * len(V), [], FF)
    me.shade_smooth()
    me.attributes.new("repos", "FLOAT_VECTOR", "POINT").data.foreach_set(
        "vector", V.astype(np.float32).ravel()
    )
    m = bpy.data.materials.get("tissu") or tissu()
    me.materials.append(m)
    o = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new("s", "SUBSURF")
    s.levels = s.render_levels = 1
    from kit import Piece, I

    p = Piece()
    a = np.linspace(-1.45, 1.45, 24)
    p.tour([(0.165 * math.cos(t), 0.175 * math.sin(t)) for t in np.linspace(-1.1, 1.5, 16)], "acier", 48)
    p.tour([(0.115, -0.17), (0.155, -0.17), (0.165, -0.13), (0.155, -0.10), (0.115, -0.10)], "metal", 40)
    # visière
    p.boite((0, -0.21, -0.30), (0.36, 0.18, 0.52), "clair", ch=0.04)
    p.boite((0, -0.31, -0.28), (0.26, 0.05, 0.36), "acier", ch=0.02)
    p.boite((0, 0.135, -0.37), (0.24, 0.09, 0.17), "acier", ch=0.02)
    [
        p.boite((-0.07 + i * 0.047, 0.185, -0.34), (0.022, 0.015, 0.022), c, ar=None, ch=0.002)
        for i, c in enumerate(("cyan", "ambre", "cyan", "noir"))
    ]
    c = p.objet(nom + "_casque")
    vis = Piece()
    vis.tour(
        [(0.172 * math.cos(t), 0.178 * math.sin(t)) for t in np.linspace(-0.62, 0.72, 14)],
        "noir",
        24,
        (0, 0.006, 0),
        I,
        a0=math.radians(10),
        a1=math.radians(170),
    )
    vo = vis.objet(nom + "_visiere")
    mv, t, ou = noeuds("visiere")
    b = t.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (0.42, 0.40, 0.36, 1)
    b.inputs["Metallic"].default_value = 1
    b.inputs["Roughness"].default_value = 0.045
    b.inputs["Coat Weight"].default_value = 1
    lk(t, b.outputs[0], ou.inputs[0])
    vo.data.materials.clear()
    vo.data.materials.append(mv)
    vo.data.polygons.foreach_set("material_index", [0] * len(vo.data.polygons))
    vo.parent = c
    for s_ in "RL":
        p = Piece()
        p.tour(
            [
                (0.028, -0.088),
                (0.047, -0.088),
                (0.049, -0.080),
                (0.049, -0.050),
                (0.045, -0.046),
                (0.045, -0.040),
                (0.049, -0.036),
                (0.049, -0.018),
                (0.043, -0.010),
                (0.026, -0.010),
            ],
            "metal",
            32,
        )
        k = p.objet(f"{nom}_poignet{s_}")
    return o, c


def place(o, c, rot, pos, cap=0.0, penche=0.0, bascule=0.0):
    import bpy
    from mathutils import Vector

    q, t, ex = corps(rot)
    Rz = np.array([[math.cos(cap), -math.sin(cap), 0], [math.sin(cap), math.cos(cap), 0], [0, 0, 1]]) @ axe(
        (1, 0, 0), bascule
    )
    q = q @ Rz.T + pos
    o.data.vertices.foreach_set("co", q.astype(np.float32).ravel())
    o.data.update()
    c.location = Rz @ t + pos
    c.rotation_euler = (penche + bascule, 0, cap)
    for s_ in "RL":
        k = bpy.data.objects[f"{o.name}_poignet{s_}"]
        w, e = ex["wrist." + s_], ex["lowerarm02." + s_]
        d = Rz @ (w - e)
        k.location = Rz @ w + pos
        k.rotation_mode = "QUATERNION"
        k.rotation_quaternion = Vector(d).to_track_quat("Z", "X")
    return q
