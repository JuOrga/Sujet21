from chemins import FILM
from base import *
import kit
from kit import *

RL = 6.6
HL = 5.0
N = 14
RC = 1.05
ZB = 0.95
ZH = 4.05  # la cuve : rayon, bas et haut du verre


def cuve(plaque=True):
    p = Piece()
    g = np.random.default_rng(5)
    # socle
    p.tour(
        [
            (0, 0.0),
            (2.15, 0),
            (2.15, 0.10),
            (2.05, 0.13),
            (1.95, 0.13),
            (1.95, 0.30),
            (1.75, 0.36),
            (1.62, 0.36),
            (1.55, 0.42),
            (1.55, 0.62),
            (1.42, 0.72),
            (1.36, 0.72),
            (1.36, 0.86),
            (1.28, 0.92),
            (1.18, 0.92),
            (1.18, 0.97),
            (1.10, 0.97),
            (1.10, 0.90),
            (0, 0.90),
        ],
        [
            "acier",
            "acier",
            "arete",
            "metal",
            "noir",
            "arete",
            "acier",
            "metal",
            "acier",
            "arete",
            "metal",
            "noir",
            "metal",
            "arete",
            "metal",
            "metal",
            "noir",
            "noir",
        ],
        96,
    )
    for i in range(28):
        a = 2 * np.pi * i / 28
        d = np.array([np.cos(a), np.sin(a), 0])
        p.boulon(d * 2.03 + [0, 0, 0.13], (0, 0, 1), 0.022)
        if i % 2 == 0:
            p.boite(d * 1.6 + [0, 0, 0.5], (0.16, 0.10, 0.26), "acier", rotz(a))
            p.boite(d * 1.69 + [0, 0, 0.52], (0.02, 0.05, 0.12), "metal", rotz(a))
        else:
            p.cyl(d * 1.42 + [0, 0, 0.36], d * 1.42 + [0, 0, 0.86], 0.026, "metal", 12)
        p.boulon(d * 1.23 + [0, 0, 0.925], (0, 0, 1), 0.018)
    for i in range(12):
        a = 2 * np.pi * (i + 0.5) / 12
        d = np.array([np.cos(a), np.sin(a), 0])
        p.boite(d * 1.985 + [0, 0, 0.21], (0.03, 0.22, 0.035), "cyan", rotz(a), ar="cyan", ch=0.003)
    for i in range(6):
        a = 2 * np.pi * i / 6 + 0.3
        d = np.array([np.cos(a), np.sin(a), 0])
        t = np.array([-d[1], d[0], 0])
        p.coude(
            [
                d * 1.5 + [0, 0, 0.55],
                d * 2.4 + [0, 0, 0.5],
                d * 2.7 + t * 0.2 + [0, 0, 0.09],
                d * 5.9 + t * g.uniform(-1, 1) + [0, 0, 0.09],
            ],
            0.05 + 0.03 * (i % 2),
            "tuyau",
            0.3,
            brides=True,
        )
        cables(
            p,
            g,
            d * 1.6 + [0, 0, 0.4],
            d * 4.5 + t * g.uniform(-1.5, 1.5) + [0, 0, 0.05],
            4,
            0.0,
            (0.01, 0.018),
            0.05,
        )
    # col supérieur
    p.tour(
        [
            (0, ZH + 0.03),
            (1.10, ZH + 0.03),
            (1.10, ZH - 0.03),
            (1.18, ZH - 0.03),
            (1.18, ZH + 0.02),
            (1.32, ZH + 0.05),
            (1.42, ZH + 0.12),
            (1.42, ZH + 0.34),
            (1.30, ZH + 0.40),
            (1.30, ZH + 0.55),
            (1.5, ZH + 0.62),
            (1.5, ZH + 0.9),
            (1.2, HL + 0.25),
            (0, HL + 0.25),
        ],
        [
            "noir",
            "noir",
            "metal",
            "metal",
            "arete",
            "metal",
            "acier",
            "arete",
            "noir",
            "arete",
            "acier",
            "acier",
            "acier",
        ],
        96,
    )
    for i in range(24):
        a = 2 * np.pi * i / 24
        d = np.array([np.cos(a), np.sin(a), 0])
        p.boite(d * 1.43 + [0, 0, ZH + 0.23], (0.07, 0.09, 0.17), "metal" if i % 3 else "clair", rotz(a))
        p.boulon(d * 1.24 + [0, 0, ZH + 0.0], (0, 0, -1), 0.018)
        if i % 4 == 0:
            p.boite(
                d * 1.475 + [0, 0, ZH + 0.23],
                (0.02, 0.03, 0.05),
                "ambre" if i % 8 else "cyan",
                rotz(a),
                ar=None,
                ch=0.002,
            )
    for i in range(10):
        a = 2 * np.pi * i / 10 + 0.15
        d = np.array([np.cos(a), np.sin(a), 0])
        r = g.uniform(0.05, 0.1)
        p.coude(
            [
                d * 1.42 + [0, 0, ZH + 0.76],
                d * 2.1 + [0, 0, ZH + 0.76],
                d * 2.5 + [0, 0, HL + 0.1],
                d * 2.5 + [0, 0, HL + 0.5],
            ],
            r,
            "tuyau",
            0.3,
            brides=False,
        )
        p.bride(d * 1.75 + [0, 0, ZH + 0.76], d, r, 8)
        cables(p, g, d * 1.4 + [0, 0, ZH + 0.5], d * 4 + [0, 0, HL - 0.1], 5, 0.35, (0.012, 0.024), 0.08)
    # montants fins autour du verre
    for i in range(4):
        a = np.pi / 4 + i * np.pi / 2
        d = np.array([np.cos(a), np.sin(a), 0])
        p.cyl(d * 1.23 + [0, 0, 0.9], d * 1.23 + [0, 0, ZH], 0.022, "metal", 14)
    o = p.objet("cuve")
    v = Piece()
    e = 0.045
    v.tour([(RC, ZB), (RC + e, ZB), (RC + e, ZH), (RC, ZH)], "metal", 160, ferme=True)
    vo = v.objet("verre")
    vo.data.materials.clear()
    vo.data.materials.append(verre("verre", ior=1.45))
    vo.data.polygons.foreach_set("material_index", [0] * len(vo.data.polygons))
    # diffuseur du haut et du bas
    for z, r, n in ((ZH + 0.02, 0.86, "haut"), (ZB - 0.03, 0.9, "bas")):
        q = Piece()
        dz = -0.004 if n == "haut" else 0.004
        pr = [(r * 0.80, z + dz), (r * 0.97, z + dz)]
        q.tour(pr if n == "bas" else pr[::-1], "blanc", 96)
        pr = [(0.001, z), (r, z)]
        q.tour(pr if n == "bas" else pr[::-1], "noir", 64)
        [
            q.tour([(rr, z + dz), (rr + 0.012, z + dz)][:: 1 if n == "bas" else -1], "blanc", 64)
            for rr in (0.12, 0.24, 0.36, 0.48, 0.60)
        ]
        q.tour(
            [(r + 0.02, z - 0.01), (r + 0.07, z - 0.01), (r + 0.07, z + 0.01), (r + 0.02, z + 0.01)],
            "metal",
            64,
            ferme=True,
        )
        k = q.objet("diff_" + n)
        m = lueur("m_" + n, (0.40, 0.84, 1), 6.0 if n == "haut" else 2.2)
        m.cycles.emission_sampling = "NONE"
        k.data.materials[MI["blanc"]] = m
    lampe("AREA", (0, 0, ZH - 0.05), 150, (0.50, 0.87, 1), 1.6, (0, 0, 0), nom="L_haut")
    lampe("AREA", (0, 0, ZB + 0.02), 28, (0.35, 0.8, 1), 1.6, (0, 0, 9), nom="L_bas")
    if plaque:
        plan_uv(
            "plaque",
            (0, -1.58, 0.52),
            (0.36, 0, 0),
            (0, 0, 0.1125),
            imgmat("plaque21", "plaque21.png", 0.0, True),
        )


def pupitre(seed):
    g = np.random.default_rng(seed)
    p = Piece()
    w = 1.7
    p.boite((0, 0, 0.42), (w, 0.62, 0.84), "acier")
    p.boite((0, 0.30, 0.45), (w * 0.94, 0.05, 0.7), "clair")
    for i in range(5):
        p.boite((-w * 0.4 + i * w * 0.2, 0.335, 0.45), (w * 0.17, 0.03, 0.6), "acier")
        p.boite((-w * 0.4 + i * w * 0.2, 0.36, 0.68), (0.08, 0.03, 0.02), "metal")
    R = rotx(-0.30)
    p.boite((0, 0.10, 0.92), (w * 1.02, 0.66, 0.07), "clair", R)
    for i in range(16):
        for j in range(5):
            if g.random() < 0.75:
                c = (
                    np.array([-w * 0.46 + i * w * 0.061, 0.10 + (-0.22 + j * 0.1), 0.92])
                    + R @ np.array([0, 0, 0.05]) * 1
                )
                c[2] = 0.92 + 0.05 - (-0.22 + j * 0.1) * math.tan(0.30) * 1.0
                m = g.choice(["noir", "metal", "clair", "cyan", "ambre"], p=[0.45, 0.2, 0.2, 0.1, 0.05])
                p.boite(
                    c, (w * 0.045, 0.06, 0.03), m, R, ch=0.004, ar=m if m in ("cyan", "ambre") else "arete"
                )
    p.boite((0, -0.32, 1.35), (w, 0.12, 0.95), "noir")
    p.boite((0, -0.36, 1.35), (w * 1.05, 0.1, 1.05), "acier")
    for s in (-1, 1):
        p.boite((s * w * 0.52, -0.2, 1.2), (0.06, 0.5, 1.3), "acier")
    ec = []
    for s in (-1, 0, 1):
        ec.append(((s * w * 0.325, -0.245, 1.42), (w * 0.15, 0, 0), (0, 0, 0.17)))
        p.boite((s * w * 0.325, -0.25, 1.42), (w * 0.31, 0.03, 0.38), "noir")
    p.boite((0, -0.24, 1.76), (w * 0.9, 0.04, 0.05), "metal")
    for i in range(18):
        p.boite(
            (-w * 0.45 + i * w * 0.053, -0.24, 1.14),
            (0.03, 0.03, 0.03),
            g.choice(["noir", "cyan", "ambre", "metal"], p=[0.5, 0.25, 0.1, 0.15]),
            ch=0.003,
        )
    cables(p, g, (-w * 0.4, -0.42, 1.7), (w * 0.3, -0.5, 0.1), 6, 0.1)
    return p, ec


def rangee_cuves():
    p = Piece()
    p.tour(
        [(0, 0), (0.52, 0), (0.52, 0.5), (0.44, 0.56), (0.40, 0.56), (0.40, 0.60), (0, 0.60)],
        ["acier", "acier", "arete", "metal", "noir", "noir"],
        40,
    )
    p.tour(
        [(0, 2.5), (0.40, 2.5), (0.40, 2.54), (0.5, 2.56), (0.5, 3.0), (0.3, 3.2), (0.3, 3.6), (0, 3.6)],
        ["noir", "noir", "metal", "acier", "arete", "acier", "acier"],
        40,
    )
    for i in range(8):
        a = i * np.pi / 4
        d = np.array([np.cos(a), np.sin(a), 0])
        p.boite(d * 0.52 + [0, 0, 0.28], (0.05, 0.1, 0.3), "metal", rotz(a))
        p.boulon(d * 0.46 + [0, 0, 0.555], (0, 0, 1), 0.012)
    return p


def salle(couloir=True, seed=0, avec_cuve=True):
    sc = bpy.context.scene
    w = 2 * RL * math.tan(math.pi / N)
    murs = [mur(100 + i, w, HL).maille(f"mur{i}") for i in range(5)]
    mon = [montant(HL, i).maille(f"mon{i}") for i in range(2)]

    def pose(me, p, rz):
        o = bpy.data.objects.new(me.name, me)
        sc.collection.objects.link(o)
        o.location = p
        o.rotation_euler = (0, 0, rz)
        return o

    ouv = N // 4 + 0  # le couloir est vers +y
    for i in range(N):
        a = 2 * np.pi * i / N + np.pi / 2
        d = np.array([np.cos(a), np.sin(a), 0])
        if i == 0 and couloir:
            cadre_porte(sc, a, w)
        else:
            pose(murs[(i * 3) % 5], d * RL, a + np.pi / 2)
        b = a + np.pi / N
        e = np.array([np.cos(b), np.sin(b), 0])
        pose(mon[i % 2], e * (RL / np.cos(np.pi / N) - 0.05), b + np.pi / 2)
    # sol : caillebotis et tôles rayonnantes
    s = Piece()
    s.tour([(0, -0.04), (RL + 0.4, -0.04)], "noir", N * 4)
    for k, (r0, r1) in enumerate(((2.2, 3.35), (3.4, 4.6), (4.65, RL + 0.1))):
        n = (18, 28, 36)[k]
        for i in range(n):
            a = 2 * np.pi * (i + 0.5) / n
            rm = (r0 + r1) / 2
            d = np.array([np.cos(a), np.sin(a), 0])
            g = np.random.default_rng(i * 7 + k)
            L = 2 * rm * math.tan(math.pi / n) - 0.025
            if (i + k) % 5 == 2:
                for q in np.arange(-L / 2 + 0.03, L / 2, 0.075):
                    s.boite(
                        d * rm + np.array([-d[1], d[0], 0]) * q + [0, 0, 0.0],
                        (r1 - r0 - 0.03, 0.012, 0.05),
                        "grille",
                        rotz(a),
                        ch=0.002,
                    )
                for q in np.arange(r0 + 0.05, r1, 0.16):
                    s.boite(d * q + [0, 0, 0.0], (0.012, L, 0.04), "grille", rotz(a), ch=0.002)
            else:
                s.boite(
                    d * rm + [0, 0, 0],
                    (r1 - r0 - 0.025, L, 0.05),
                    g.choice(["acier", "acier", "clair"], p=[0.5, 0.3, 0.2]),
                    rotz(a),
                    ch=0.007,
                )
                for x in (-1, 1):
                    for y in (-1, 1):
                        s.boulon(
                            d * (rm + x * ((r1 - r0) / 2 - 0.07))
                            + np.array([-d[1], d[0], 0]) * y * (L / 2 - 0.07)
                            + [0, 0, 0.024],
                            (0, 0, 1),
                            0.012,
                            "metal",
                        )
    s.tour([(3.35, 0.03), (3.4, 0.03)], "cyan" if False else "metal", 96)
    s.objet("sol")
    # plafond
    c = Piece()
    c.tour([(RL + 0.4, HL + 0.35), (0, HL + 0.35)], "noir", N)
    for i in range(N):
        a = 2 * np.pi * (i + 0.5) / N + np.pi / 2
        d = np.array([np.cos(a), np.sin(a), 0])
        c.boite(d * 4.2 + [0, 0, HL + 0.1], (5, 0.22, 0.34), "acier", rotz(a))
        c.boite(d * 6.45 + [0, 0, HL + 0.12], (0.5, 3.2, 0.75), "acier", rotz(a))
        c.boite(d * 6.25 + [0, 0, HL - 0.2], (0.2, 3.1, 0.1), "clair", rotz(a))
        c.boite(d * 4.2 + [0, 0, HL - 0.09], (5, 0.34, 0.04), "clair", rotz(a))
        if i % 2 == 0:
            c.boite(d * 4.4 + [0, 0, HL - 0.13], (1.1, 0.12, 0.05), "noir", rotz(a))
            c.boite(d * 4.4 + [0, 0, HL - 0.16], (1.0, 0.07, 0.015), "blanc", rotz(a), ar=None, ch=0.002)
    for r in (2.9, 4.0, 5.3):
        for q in range(2):
            c.tour(
                [
                    (r + q * 0.22 + 0.07 * np.cos(t), HL - 0.05 + 0.07 * np.sin(t))
                    for t in np.linspace(0, 2 * np.pi, 12, endpoint=False)
                ],
                "tuyau" if q else "metal",
                84,
                ferme=True,
            )
    g = np.random.default_rng(9)
    for i in range(16):
        a, b = g.uniform(0, 6.28, 2)
        c0 = 3 + 2.5 * g.random()
        c1 = 3 + 2.5 * g.random()
        cables(
            c,
            g,
            (c0 * np.cos(a), c0 * np.sin(a), HL + 0.05),
            (c1 * np.cos(a + 0.8), c1 * np.sin(a + 0.8), HL + 0.05),
            5,
            0.35,
        )
    c.objet("plafond")
    # pupitres
    pus = [pupitre(i) for i in range(3)]
    mp = [q[0].maille(f"pup{i}") for i, q in enumerate(pus)]
    for j, a in enumerate(np.radians([-52, -128, -90 + 118, -90 - 118, 6, 174])):
        d = np.array([np.cos(a), np.sin(a), 0])
        o = pose(mp[j % 3], d * 4.95, a + np.pi / 2)
        R = rotz(a + np.pi / 2)
        for k, (cc, u, v) in enumerate(pus[j % 3][1]):
            q = (j * 3 + k) % 8
            plan_uv(
                "ecr",
                R @ np.array(cc) + d * 4.95 + (-d) * 0.012,
                R @ np.array(u),
                R @ np.array(v),
                "ecran",
                ((q % 4) / 4, 1 - (q // 4 + 1) / 2, (q % 4 + 1) / 4, 1 - (q // 4) / 2),
            )
        lampe("AREA", d * 4.75 + np.array([0, 0, 1.42]), 5, (0.4, 0.85, 1), 1.2, (0, 0, 1.2), 0.4, nom="L_ec")
    # petites cuves éteintes le long du mur
    m = rangee_cuves().maille("petite")
    v = Piece()
    v.tour([(0.37, 0.58), (0.39, 0.58), (0.39, 2.52), (0.37, 2.52)], "metal", 48, ferme=True)
    mv = v.maille("pv")
    mv.materials.clear()
    mv.materials.append(bpy.data.materials.get("verre") or verre("verre"))
    mv.polygons.foreach_set("material_index", [0] * len(mv.polygons))
    for a in np.radians([90 - 34, 90 + 34, 90 - 60, 90 + 60]):
        d = np.array([np.cos(a), np.sin(a), 0])
        pose(m, d * 5.6, a)
        pose(mv, d * 5.6, a)
        lampe("POINT", d * 5.6 + np.array([0, 0, 2.4]), 5, (0.25, 0.75, 1), 0.12, nom="L_pet")


def cadre_porte(sc, a, w):
    p = Piece()
    h = HL
    d = np.array([np.cos(a), np.sin(a), 0])
    R = rotz(a + np.pi / 2)
    o = 1.0
    H = 2.75
    q = Piece()
    g = np.random.default_rng(77)
    for s in (-1, 1):
        q.boite((s * (o + (w / 2 - o) / 2), 0, h / 2), (w / 2 - o, 0.24, h), "acier")
        q.boite((s * (o + 0.06), 0.1, H / 2), (0.16, 0.34, H), "clair")
        decoupe(q, g, *sorted((s * (o + 0.16), s * w / 2)), 0, H, 0.13)
    q.boite((0, 0, (h + H) / 2), (2 * o, 0.24, h - H), "acier")
    q.boite((0, 0.1, H + 0.06), (2 * o + 0.4, 0.34, 0.18), "clair")
    decoupe(q, g, -w / 2, w / 2, H + 0.2, h, 0.13)
    q.boite((0, 0.3, H + 0.06), (0.5, 0.06, 0.07), "ambre", ar=None, ch=0.004)
    q.boite((0, -0.3, 0.0), (2 * o, 1, 0.05), "grille")
    p.fusion(q, R, d * RL)
    p.objet("porte")


def eclairage():
    """les lampes, par groupes : chaque groupe est cuit à part et se règle au montage"""
    for a, e in ((90 + 36, 150), (90 - 36, 150), (205, 45), (-25, 45)):
        a = math.radians(a)
        lampe(
            "AREA",
            (5.3 * math.cos(a), 5.3 * math.sin(a), HL - 0.35),
            e,
            (0.36, 0.74, 1),
            0.7,
            (1.5 * math.cos(a), 1.5 * math.sin(a), 0),
            nom="A_contre",
        )
    lampe("SPOT", (0, RL + 3.4, 2.4), 1500, (0.55, 0.82, 1), 0.30, (0, 0, 1.0), angle=75, nom="E_couloir")
    for x, y in ((-5.7, -1.7), (5.7, -1.7), (-4.4, 4.0), (4.4, 4.0)):
        lampe("POINT", (x, y, 1.9), 16, (1, 0.42, 0.10), 0.1, nom="A_ambre")
    for k, a in enumerate((60, 180, 300)):
        a = math.radians(a)
        p = (5.6 * math.cos(a), 5.6 * math.sin(a), HL - 0.6)
        lampe(
            "SPOT",
            p,
            1300,
            (1, 0.055, 0.02),
            0.12,
            (-3 * math.cos(a), -3 * math.sin(a), 0.8),
            angle=95,
            nom=f"R{k}_feu",
            flou=1,
        )


E0 = {}


def etat(fr=None, emi=None, **k):
    """règle un groupe : lumière cuite, lampes (reflets) et lueurs, ensemble"""
    from cuisson import regle

    for g, v in k.items():
        regle("v_" + g, v, fr)
        for o in bpy.data.objects:
            if o.type == "LIGHT" and o.name.startswith(GROUPES[g]):
                e0 = o.data.get("e0")
                if e0 is None:
                    e0 = o.data["e0"] = o.data.energy
                o.data.energy = e0 * v
                if fr is not None:
                    o.data.keyframe_insert("energy", frame=fr)
    if emi:
        for m, v in emi.items():
            n = next(
                x for x in bpy.data.materials[m].node_tree.nodes if x.type in ("EMISSION", "BSDF_PRINCIPLED")
            )
            i = n.inputs["Strength" if n.type == "EMISSION" else "Emission Strength"]
            i.default_value = v
            if fr is not None:
                i.keyframe_insert("default_value", frame=fr)


GROUPES = {
    "A": ("A_", "L_ec", "L_pet"),
    "C": ("L_haut", "L_bas"),
    "E": ("E_",),
    "R0": ("R0_",),
    "R1": ("R1_",),
    "R2": ("R2_",),
}


def fabrique(spp=24, fichier=FILM + "/labo.blend"):
    import cuisson

    sc = neuf()
    cuve()
    salle()
    eclairage()
    # colonne de lumière dans la cuve : un volume homogène qui luit à peine
    q = Piece()
    q.tour([(0, ZB + 0.02), (RC - 0.03, ZB + 0.02), (RC - 0.03, ZH - 0.02), (0, ZH - 0.02)], "metal", 64)
    k = q.objet("colonne")
    m, t, o = noeuds("colonne")
    e = t.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = (0.16, 0.62, 1, 1)
    e.inputs[1].default_value = 0.012
    e.name = "f_colonne"
    lk(t, e.outputs[0], o.inputs[1])
    tr = t.nodes.new("ShaderNodeBsdfTransparent")
    lk(t, tr.outputs[0], o.inputs[0])
    k.data.materials.clear()
    k.data.materials.append(m)
    k.data.polygons.foreach_set("material_index", [0] * len(k.data.polygons))
    k.visible_shadow = False
    d = cuisson.soude(sauf=("verre", "pv", "ecr", "diff_", "plaque", "colonne"))
    c = sc.cycles
    c.max_bounces = 5
    c.diffuse_bounces = 3
    L = [o for o in sc.objects if o.type == "LIGHT"]
    EM = [
        (m.name, n.inputs["Strength" if n.type == "EMISSION" else "Emission Strength"])
        for m in bpy.data.materials
        if m.use_nodes
        for n in m.node_tree.nodes
        if n.type == "EMISSION" or m.name == "ecran" and n.type == "BSDF_PRINCIPLED"
    ]
    VAL = [i.default_value for _, i in EM]
    for g, pre in GROUPES.items():
        for o in L:
            o.hide_render = not o.name.startswith(pre)
        for (n, i), v in zip(EM, VAL):
            i.default_value = v if (n in ("m_haut", "m_bas", "colonne")) == (g == "C") and g in "AC" else 0
        cuisson.cuit(d, g, spp if g in "AC" else max(1, spp * 2 // 3))
    for o in L:
        o.hide_render = False
    for (n, i), v in zip(EM, VAL):
        i.default_value = v
    c.max_bounces = 9
    c.diffuse_bounces = 2
    cuisson.relit({"A": 1, "C": 1, "E": 1, "R0": 0, "R1": 0, "R2": 0})
    bpy.ops.wm.save_as_mainfile(filepath=fichier, compress=False)


if __name__ == "__main__":
    fabrique(int(sys.argv[1]), sys.argv[2])
