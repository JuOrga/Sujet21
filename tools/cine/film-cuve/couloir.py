"""Le couloir et son iris. y vers la porte ; la porte est en y=0, le couloir vient de y=-26."""

from chemins import FILM
from labo import *

LC = 26.0
RO = 1.45


def troncon(seed, L=2.6):
    """un anneau de couloir octogonal, dense"""
    g = np.random.default_rng(seed)
    P = Piece()
    n = 8
    for i in range(n):
        a = 2 * np.pi * (i + 0.5) / n
        w = 2 * RO * math.tan(math.pi / n)
        q = Piece()
        sol = abs(((a + np.pi / 2) % (2 * np.pi) + np.pi) % (2 * np.pi) - np.pi) < 0.5
        if sol:
            q.boite((0, -0.05, L / 2), (w, 0.06, L), "noir")
            for z in np.arange(0.06, L, 0.085):
                q.boite((0, 0.0, z), (w * 0.8, 0.05, 0.014), "grille", ch=0.003)
            for x in (-0.4, -0.13, 0.13, 0.4):
                q.boite((x * w, 0.0, L / 2), (0.014, 0.05, L - 0.04), "grille", ch=0.003)
            for x in (-1, 1):
                q.boite((x * w * 0.45, 0.02, L / 2), (0.07, 0.10, L - 0.03), "clair")
        else:
            q.boite((0, -0.05, L / 2), (w, 0.06, L), "noir")
            decoupe(q, g, -w / 2 + 0.03, w / 2 - 0.03, 0.16, L - 0.02, -0.01, 1)
            if i in (1, 2, 6, 5) or g.random() < 0.5:
                x = g.uniform(-0.3, 0.3) * w
                r = g.uniform(0.03, 0.055)
                q.cyl(
                    (x, 0.12, 0),
                    (x, 0.12, L),
                    r,
                    g.choice(["tuyau", "metal", "cuivre"], p=[0.6, 0.25, 0.15]),
                    16,
                )
                q.bride((x, 0.12, L * 0.5), (0, 0, 1), r, 8)
            if g.random() < 0.6:
                cables(
                    q,
                    g,
                    (g.uniform(-0.3, 0.3) * w, 0.1, 0),
                    (g.uniform(-0.3, 0.3) * w, 0.1, L),
                    5,
                    0.0,
                    (0.008, 0.015),
                    0.03,
                )
        # repère local (x travers, y vers l'axe, z le long) -> monde
        d = np.array([np.cos(a), 0, np.sin(a)])
        M = np.stack([np.cross(-d, [0, 1, 0]), -d, [0, 1.0, 0]], 1)
        P.fusion(q, M, d * RO)
    # cintre
    Ry = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.0]]).T
    P.tour(
        [
            (1.02 * RO, 0),
            (0.90 * RO, 0.02),
            (0.86 * RO, 0.05),
            (0.86 * RO, 0.12),
            (0.90 * RO, 0.15),
            (1.02 * RO, 0.17),
        ],
        ["acier", "arete", "clair", "arete", "acier"],
        64,
        (0, 0, 0),
        base((0, 1, 0)),
    )
    for i in range(24):
        a = 2 * np.pi * i / 24
        d = np.array([np.cos(a), 0, np.sin(a)])
        P.boulon(d * RO * 0.862 + [0, 0.085, 0], -d, 0.013)
    for a in (np.pi * 0.25, np.pi * 0.75):
        d = np.array([np.cos(a), 0, np.sin(a)])
        M = np.stack([np.cross(-d, [0, 1, 0]), -d, [0, 1.0, 0]], 1)
        P.boite(d * RO * 0.84 + [0, 0.085, 0], (0.16, 0.05, 0.10), "noir", M)
        P.boite(d * RO * 0.823 + [0, 0.085, 0], (0.11, 0.02, 0.035), "blanc", M, ar="blanc", ch=0.004)
    return P


def iris():
    p = Piece()
    B = base((0, 1, 0))
    p.tour(
        [(1.6, -0.20), (1.22, -0.22), (1.12, -0.16), (1.10, -0.02), (1.10, 0.10), (1.6, 0.10)],
        ["clair", "arete", "metal", "metal", "noir"],
        96,
        (0, 0, 0),
        B,
    )
    for i in range(16):
        a = 2 * np.pi * i / 16
        d = np.array([np.cos(a), 0, np.sin(a)])
        p.boulon(d * 1.32 + [0, -0.21, 0], (0, -1, 0), 0.024)
        if i % 2:
            p.boite(
                d * 1.42 + [0, -0.24, 0],
                (0.10, 0.06, 0.05),
                "metal",
                np.stack([d, [0, 1, 0], np.cross(d, [0, 1, 0])], 1),
            )
    return p


def lames(n=10):
    """lames d'iris : quartiers qui pivotent ; chacune est un objet"""
    out = []
    for i in range(n):
        p = Piece()
        g = np.random.default_rng(i)
        # lame dessinée dans le plan xz, fermée : son bord passe par le centre
        A = np.linspace(0, 2 * np.pi / n * 2.1, 14)
        R = 1.2
        bord = [(0, 0)] + [(R * np.cos(a), R * np.sin(a)) for a in A]
        c = np.linspace(0, 1, 10)[1:-1]
        ar = [
            (
                (1 - t) * bord[-1][0] + 0.16 * math.sin(math.pi * t) * math.cos(A[-1] + 1.57),
                (1 - t) * bord[-1][1] + 0.16 * math.sin(math.pi * t) * math.sin(A[-1] + 1.57),
            )
            for t in c
        ]
        C = np.array(bord + ar)
        e = 0.018
        y = -0.02 - i * 0.0035
        V = np.concatenate(
            [np.c_[C[:, 0], np.full(len(C), y - e), C[:, 1]], np.c_[C[:, 0], np.full(len(C), y), C[:, 1]]]
        )
        m = len(C)
        F = [list(range(m)), list(range(2 * m - 1, m - 1, -1))] + [
            [k, k + m, (k + 1) % m + m, (k + 1) % m] for k in range(m)
        ]
        p.add(V, F, [MI["metal"], MI["acier"]] + [MI["arete"]] * m)
        for q in np.linspace(0.35, 1.0, 4):
            a = A[5]
            p.boulon((q * np.cos(a), y - e, q * np.sin(a)), (0, -1, 0), 0.012)
        out.append(p)
    return out


def fabrique(spp=16, fichier=FILM + "/couloir.blend"):
    import cuisson

    sc = neuf()
    verre("verre")
    T = [troncon(40 + i).maille(f"t{i}") for i in range(4)]
    N = int(LC / 2.6)
    for k in range(N):
        o = bpy.data.objects.new("t", T[(k * 3) % 4])
        sc.collection.objects.link(o)
        o.location = (0, -LC + k * 2.6 - 0.2, 0)
        if k % 2:
            o.scale = (-1, 1, 1)
    iris().objet("iris")
    # la bouche d'aspiration, au pied de la porte
    b = Piece()
    B = base((0, 0, 1))
    b.tour(
        [(0.14, 0.0), (0.17, 0.03), (0.24, 0.03), (0.26, 0.0)],
        ["arete", "metal", "arete"],
        40,
        (0, -1.15, -1.17),
        B,
    )
    for x in np.arange(-0.12, 0.13, 0.04):
        b.boite((x, -1.15, -1.15), (0.008, 0.28, 0.02), "metal")
    b.objet("bouche")
    # lampes : une rampe par cintre, en trois phases (R0..R2) pour le gyrophare ; E : le jour froid derrière l'iris ; A : les blocs de secours
    for k in range(N):
        y = -LC + k * 2.6 - 0.1
        for s in (-1, 1):
            lampe("AREA", (s * 0.80, y, 0.80), 7, (0.50, 0.82, 1), 0.22, (0, y + 0.2, -0.4), nom="A_rampe")
        a = k * 2.1
        lampe(
            "POINT",
            (1.0 * math.cos(a), y + 1.2, 1.0 * math.sin(a)),
            26,
            (1, 0.06, 0.02),
            0.05,
            nom=f"R{k % 3}_feu",
        )
    lampe("AREA", (0, 0.5, 0), 420, (0.62, 0.86, 1), 1.9, (0, -9, 0), nom="E_jour")
    ob = [o for o in sc.objects if o.type == "MESH"]
    d = cuisson.soude(sauf=("verre",))
    c = sc.cycles
    c.max_bounces = 5
    c.diffuse_bounces = 3
    L = [o for o in sc.objects if o.type == "LIGHT"]
    EM = [
        (m.name, n.inputs["Strength"])
        for m in bpy.data.materials
        if m.use_nodes
        for n in m.node_tree.nodes
        if n.type == "EMISSION"
    ]
    VAL = [i.default_value for _, i in EM]
    for g, pre in {"A": ("A_",), "E": ("E_",), "R0": ("R0_",), "R1": ("R1_",), "R2": ("R2_",)}.items():
        for o in L:
            o.hide_render = not o.name.startswith(pre)
        for (n, i), v in zip(EM, VAL):
            i.default_value = v if g == "A" else 0
        cuisson.cuit(d, g, spp if g != "E" else spp * 2)
    for o in L:
        o.hide_render = False
    for (n, i), v in zip(EM, VAL):
        i.default_value = v
    # lames : matière à part, éclairée en direct (elles bougent)
    c.max_bounces = 9
    c.diffuse_bounces = 2
    met = peint("lame", (0.10, 0.115, 0.13), 0.7, (0.22, 0.5), 0.85, relief=0.2)
    for i, p in enumerate(lames()):
        o = p.objet(f"lame{i}")
        o.data.materials.clear()
        o.data.materials.append(met)
        o.data.polygons.foreach_set("material_index", [0] * len(o.data.polygons))
    cuisson.relit({"A": 1, "E": 1, "R0": 0, "R1": 0, "R2": 0})
    bpy.ops.wm.save_as_mainfile(filepath=fichier, compress=False)


def ferme(t, fr=None):
    """t : 0 ouvert, 1 fermé"""
    n = 10
    for i in range(n):
        o = bpy.data.objects[f"lame{i}"]
        a = 2 * np.pi * i / n
        u = 1 - t
        # chaque lame recule le long de son rayon en pivotant
        d = np.array([math.cos(a + 0.62), 0, math.sin(a + 0.62)])
        o.rotation_euler = (0, -(a + u * 0.55), 0)
        o.location = tuple(d * u * 1.18)
        if fr is not None:
            o.keyframe_insert("rotation_euler", frame=fr)
            o.keyframe_insert("location", frame=fr)


if __name__ == "__main__":
    fabrique(int(sys.argv[1]))
