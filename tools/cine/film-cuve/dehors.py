"""La station vue du dehors, et ses lumières qui meurent section par section."""

from chemins import FILM
from base import *
import kit
from kit import *

NS = 9


def fut(R, L, seed, fen=0, pan=20, p=None):
    """module cylindrique le long de x, bordé de tôles ; rend aussi ses hublots"""
    g = np.random.default_rng(seed)
    p = Piece()
    w = 2 * R * math.tan(math.pi / pan)
    F = Piece()
    for i in range(pan):
        a = 2 * np.pi * i / pan
        d = np.array([0, np.cos(a), np.sin(a)])
        q = Piece()
        decoupe(q, g, -w / 2, w / 2, 0, L, 0, 1)
        q.boite((0, -0.05, L / 2), (w, 0.06, L), "noir")
        M = np.stack([np.cross(d, [1, 0, 0]), d, [1.0, 0, 0]], 1)
        p.fusion(q, M, d * R)
        for z in np.arange(1.0, L - 0.6, 1.25):
            if g.random() < fen:
                c = d * (R + 0.10) + [z, 0, 0]
                p.boite(
                    c, (0.40, 0.10, 0.30), "metal", np.stack([[1.0, 0, 0], d, np.cross([1.0, 0, 0], d)], 1)
                )
                F.boite(
                    c + d * 0.055,
                    (0.26, 0.02, 0.17),
                    "ambre" if g.random() < 0.55 else "blanc",
                    np.stack([[1.0, 0, 0], d, np.cross([1.0, 0, 0], d)], 1),
                    ar=None,
                    ch=0.004,
                )
    X = np.stack([[0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]], 1)
    for x in (0, L * 0.5, L):
        p.tour(
            [
                (R * 0.98, -0.16),
                (R * 1.07, -0.14),
                (R * 1.10, -0.08),
                (R * 1.10, 0.08),
                (R * 1.07, 0.14),
                (R * 0.98, 0.16),
            ],
            ["acier", "arete", "clair", "arete", "acier"],
            64,
            (x, 0, 0),
            X,
        )
    for i in range(4):
        a = g.uniform(0, 6.28)
        d = np.array([0, np.cos(a), np.sin(a)])
        r = g.uniform(0.07, 0.16)
        p.cyl(
            d * (R + 0.24) + [0, 0, 0],
            d * (R + 0.24) + [L, 0, 0],
            r,
            g.choice(["tuyau", "metal", "clair"]),
            14,
        )
        [p.bride(d * (R + 0.24) + [x, 0, 0], (1, 0, 0), r, 8) for x in np.arange(1.5, L - 1, 3)]
    return p, F


def cone(R0, R1, L):
    p = Piece()
    X = np.stack([[0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]], 1)
    p.tour(
        [
            (R0, 0),
            (R0 * 1.03, 0.05),
            (R0 * 1.03, 0.3),
            ((R0 + R1) / 2 * 1.01, L * 0.45),
            ((R0 + R1) / 2 * 1.01, L * 0.55),
            (R1 * 1.05, L - 0.3),
            (R1 * 1.05, L),
        ],
        ["clair", "acier", "acier", "clair", "acier", "clair"],
        48,
        (0, 0, 0),
        X,
    )
    return p


def panneau_sol(L=17, W=5.4):
    p = Piece()
    n = int(L / 0.9)
    for i in range(n):
        for s in (-1, 1):
            for j in range(3):
                p.boite(
                    (0.45 + i * 0.9, s * (0.45 + W / 6 * (j + 0.5)), 0),
                    (0.84, W / 6 - 0.05, 0.03),
                    "cellule",
                    ch=0.004,
                    ar="metal",
                )
    p.boite((L / 2, 0, 0), (L, 0.16, 0.14), "clair")
    for s in (-1, 1):
        p.boite((L / 2, s * (W / 2 + 0.45), 0), (L, 0.07, 0.09), "metal")
    return p


def treillis(L, s=1.1):
    p = Piece()
    C = [(a, b) for a in (-1, 1) for b in (-1, 1)]
    for a, b in C:
        p.cyl((0, a * s, b * s), (L, a * s, b * s), 0.07, "clair", 8)
    k = int(L / 2.2)
    for i in range(k):
        x0, x1 = L * i / k, L * (i + 1) / k
        for (a, b), (c, d) in ((C[0], C[1]), (C[1], C[3]), (C[3], C[2]), (C[2], C[0])):
            p.cyl((x0, a * s, b * s), (x0, c * s, d * s), 0.045, "metal", 6)
            p.cyl((x0, a * s, b * s), (x1, c * s, d * s), 0.035, "metal", 6)
    return p


def fabrique():
    if "cellule" not in kit.MI:
        kit.MATS.append("cellule")
        kit.MI["cellule"] = len(kit.MATS) - 1
    kit.G = 9.0
    sc = neuf()
    m = peint("cellule", (0.006, 0.010, 0.030), 0.05, (0.12, 0.30), 0.3, relief=0.05, crasse=0.2)
    for n in (
        "acier",
        "clair",
        "noir",
        "arete",
        "tuyau",
    ):  # au soleil : des tôles plus claires, moins d'usure
        pass
    x = -52.0
    R = [3.6, 2.5, 3.6, 2.5, 4.4, 2.5, 3.6, 2.5, 3.2]
    L = [11, 9, 13, 9, 12, 9, 13, 9, 11]
    sec = []

    def pose(o, p=(0, 0, 0), r=(0, 0, 0)):
        o.location = p
        o.rotation_euler = r
        return o

    for i in range(NS):
        p, F = fut(R[i], L[i], i + 1, 0.20 if R[i] > 3 else 0.10, 20 if R[i] < 4 else 24)
        pose(p.objet(f"mod{i}"), (x, 0, 0))
        f = pose(F.objet(f"fen{i}"), (x, 0, 0))
        # chaque section a ses lueurs, pour pouvoir s'éteindre seule
        for k, s in enumerate(f.material_slots):
            if s.material.name in ("ambre", "blanc"):
                q = s.material.name
                mm = lueur(f"{q}_{i}", (1, 0.55, 0.20) if q == "ambre" else (0.65, 0.88, 1), 16)
                f.data.materials[k] = mm
        for a in (-1, 1):
            l = lampe(
                "SPOT",
                (x + L[i] * 0.5 + a * 2.5, -R[i] - 2.2, R[i] * 0.9 + 1.2),
                700,
                (0.75, 0.9, 1) if i % 2 else (1, 0.72, 0.42),
                0.1,
                (x + L[i] * 0.5 + a * 1.5, -R[i] * 0.6, 0),
                angle=100,
                nom=f"S{i}_proj",
            )
        sec.append((x, L[i], R[i]))
        x += L[i]
        if i < NS - 1:
            pose(cone(R[i] * 0.9, R[i + 1] * 0.9, 2.4).objet("cone"), (x, 0, 0))
            x += 2.4
    # modules en croix
    for i, (az, l) in {2: (math.pi / 2, 10), 4: (-math.pi / 2, 14), 6: (math.pi / 2, 9), 7: (0, 0)}.items():
        if not l:
            continue
        X, Li, Ri = sec[i]
        p, F = fut(2.3, l, 30 + i, 0.22, 18)
        r = (0, -az, 0)
        z = Ri * 0.9 * (1 if az > 0 else -1)
        pose(p.objet(f"croix{i}"), (X + Li / 2, 0, z), r)
        f = pose(F.objet(f"fenc{i}"), (X + Li / 2, 0, z), r)
        for k, s in enumerate(f.material_slots):
            if s.material.name in ("ambre", "blanc"):
                f.data.materials[k] = bpy.data.materials[f"{s.material.name}_{i}"]
        c = cone(2.3, 1.0, 2.0)
        pose(c.objet("bout"), (X + Li / 2, 0, z + (l if az > 0 else -l)), r)
    # poutre et panneaux
    pose(treillis(96).objet("poutre"), (-46, 0, 6.4))
    me = panneau_sol().maille("sol")
    for x0 in (-40, -33.5, 33, 39.5):
        for s in (-1, 1):
            o = bpy.data.objects.new("pan", me)
            sc.collection.objects.link(o)
            pose(o, (x0, s * 1.5, 6.4), (math.radians(28), 0, s * math.pi / 2))
    ra = Piece()
    for i in range(9):
        ra.boite((0, 0.8 + i * 0.95, 0), (3.4, 0.88, 0.05), "clair", ch=0.01)
        ra.cyl((-1.7, 0.8 + i * 0.95, 0.05), (1.7, 0.8 + i * 0.95, 0.05), 0.03, "metal", 8)
    mr = ra.maille("rad")
    for x0 in (-14, -9.5, 9.5, 14):
        for s in (-1, 1):
            o = bpy.data.objects.new("rad", mr)
            sc.collection.objects.link(o)
            pose(o, (x0, s * 1.2, 6.4), (math.radians(-18 * s), 0, 0 if s > 0 else math.pi))
    an = Piece()
    an.tour(
        [
            (0.05, 0),
            (0.6, 0.06),
            (1.2, 0.25),
            (1.7, 0.55),
            (1.75, 0.55),
            (1.2, 0.18),
            (0.6, -0.02),
            (0.05, -0.08),
        ],
        "clair",
        40,
    )
    an.cyl((0, 0, 0), (0, 0, 1.2), 0.03, "metal", 8)
    an.cyl((0, 0, -2), (0, 0, -0.05), 0.09, "metal", 10)
    for p, r in (
        ((-20, -2, 8.4), (0.6, 0.4, 0)),
        ((22, -1, 8.6), (0.5, -0.5, 0)),
        ((4, 0, 8.2), (-0.4, 0.2, 0)),
    ):
        o = an.objet("ant")
        pose(o, p, r)
    # soleil rasant, et la clarté bleue de la Terre en dessous
    s = bpy.data.lights.new("soleil", "SUN")
    s.energy = 9.0
    s.angle = 0.01
    s.color = (1, 0.95, 0.88)
    o = bpy.data.objects.new("soleil", s)
    sc.collection.objects.link(o)
    from mathutils import Vector

    o.rotation_euler = Vector((0.75, -0.42, -0.42)).to_track_quat("-Z", "Y").to_euler()
    lampe("AREA", (0, 30, -60), 26000, (0.30, 0.58, 1), 130, (0, 0, 0), nom="clarte")
    # le ciel : une toile fixée à l'infini
    im = bpy.data.images.load(FILM + "/tex/terre_large.exr")
    im.pack() if False else None
    m, t, ou = noeuds("toile")
    e = t.nodes.new("ShaderNodeEmission")
    i = t.nodes.new("ShaderNodeTexImage")
    i.image = im
    e.name = "f_toile"
    lk(t, i.outputs[0], e.inputs[0])
    lk(t, e.outputs[0], ou.inputs[0])
    m.cycles.emission_sampling = "NONE"
    m.use_fake_user = True
    bpy.ops.wm.save_as_mainfile(filepath=FILM + "/dehors.blend", compress=False)


def toile(cam_p, axe, D=900.0, fov=62.0, dec=(0, 0)):
    z = np.array(axe, float)
    z /= np.linalg.norm(z)
    x = np.cross(z, [0, 0, 1])
    x /= np.linalg.norm(x)
    y = np.cross(x, z)
    h = D * math.tan(math.radians(fov / 2))
    o = plan_uv(
        "toile", np.array(cam_p) + z * D + x * dec[0] + y * dec[1], x * h, y * h * 2560 / 3840, "toile"
    )
    o.visible_diffuse = False
    o.visible_shadow = False
    o.visible_glossy = False
    return o


if __name__ == "__main__":
    fabrique()
