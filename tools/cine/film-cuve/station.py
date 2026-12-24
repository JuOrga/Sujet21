"""La station du jeu, en volume : la coque en croissant et sa cuve, les neuf modules sur trois rangées,
les nœuds, l'antichambre, puis la coupole de l'observatoire au bout du vaisseau. Le télescope arrive par là.
Repère : x le long du vaisseau (le croissant à gauche, la coupole à droite), z vers le haut, la face des modules regarde -y.
Chaque morceau porte un numéro de section, compté depuis la coupole : c'est l'ordre dans lequel le choc les éteint."""

from chemins import FILM, DEPOT
from base import *
import kit, cv2
from kit import *
from mathutils import Vector

A = DEPOT + "/public/assets/coque2d-"
E_ = 0.12  # un pas de carte = 12 cm : la station fait deux cents mètres


def lieu(mx, my):
    return np.array([(mx - 900) * E_, 0, (402 - my) * E_ * 0.95])


SEC = dict(
    OBS=0, COL=1, ANTI=1, N3=2, P1=3, P2=3, P3=3, N2=4, C1=5, C2=5, C3=5, N1=6, T1=7, T2=7, T3=7, HUB=8
)
LIEU = {
    k: lieu(*v)
    for k, v in dict(
        HUB=(300, 402),
        T1=(500, 205),
        T2=(500, 402),
        T3=(500, 599),
        N1=(650, 402),
        C1=(800, 205),
        C2=(800, 402),
        C3=(800, 599),
        N2=(950, 402),
        P1=(1100, 205),
        P2=(1100, 402),
        P3=(1100, 599),
        N3=(1250, 402),
        ANTI=(1420, 402),
        OBS=(1665, 402),
    ).items()
}
BAIE = dict(
    T1="echangeurs",
    T2="serre",
    T3="chaufferie",
    C1="cryostat",
    C2="pompage",
    C3="turbines",
    P1="puits",
    P2="laboratoire",
    P3="tokamak",
    ANTI="antichambre",
)
GLACE, EAU, GAZ = (0.55, 0.85, 1), (0.16, 0.55, 1), (1, 0.42, 0.12)
TEINTE = {"1": GLACE, "2": EAU, "3": GAZ}
AX = math.radians(48)
DIR = np.array([math.cos(AX), 0, math.sin(AX)])
LAT = np.array([-math.sin(AX), 0, math.cos(AX)])
RO = 10.5
PORT = LIEU["OBS"] + DIR * (RO + 8.5)  # l'axe d'amarrage : en haut à droite de la coupole
XR = np.stack([[0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]], 1)
YR = np.stack([[1.0, 0, 0], [0, 0, 1.0], [0, -1.0, 0]], 1)  # révolution autour de x ; autour de -y


def baies():
    """ce qu'on voit par la baie de chaque module : les intérieurs du jeu, recadrés"""

    def m(n, x0=0, y0=0, x1=1, y1=1):
        i = cv2.imread(A + n + ".webp", -1).astype(np.float32)
        if i.shape[2] == 4:
            i = i[..., :3] * i[..., 3:] / 255
        h, w = i.shape[:2]
        return cv2.resize(
            i[int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)], (1200, 720), interpolation=cv2.INTER_AREA
        )

    B = dict(
        echangeurs=m("module-echangeurs", 0.18, 0.33, 0.50, 0.76),
        cryostat=m("module-cryostat", 0.22, 0.30, 0.62, 0.80),
        puits=m("module-puits", 0.30, 0.42, 0.70, 0.96),
        pompage=m("module-pompage", 0.10, 0.40, 0.60, 0.92),
        laboratoire=m("module-laboratoire", 0.36, 0.42, 0.86, 0.96),
        turbines=m("module-turbines", 0.18, 0.28, 0.62, 0.80),
        tokamak=m("module-tokamak", 0.27, 0.14, 0.73, 0.88),
        chaufferie=m("chaud-baie", 0.03, 0.05, 0.97, 0.95),
        antichambre=m("module-dortoir", 0.30, 0.20, 0.72, 0.70),
    )
    S = [
        cv2.resize(
            (lambda i: i[..., :3].astype(np.float32) * (i[..., 3:] / 255.0 if i.shape[2] == 4 else 1))(
                cv2.imread(A + f"serre-bande-{n}.webp", -1)
            ),
            (1500, 180),
            interpolation=cv2.INTER_AREA,
        )[:, 150:1350]
        for n in ("mixte", "fougeres", "feuillus", "aromates")
    ]
    B["serre"] = np.vstack(S) * 1.6
    for k, i in B.items():
        cv2.imwrite(T + f"baie_{k}.png", np.clip(i * 1.15, 0, 255).astype(np.uint8))


def matieres():
    for n in ("blanche", "or", "cellule", "givre", "violette"):
        if n not in kit.MI:
            kit.MATS.append(n)
            kit.MI[n] = len(kit.MATS) - 1
    peint("blanche", (0.50, 0.52, 0.54), 0.25, (0.3, 0.6), relief=0.12, crasse=0.35, ech=0.3)
    peint("or", (0.72, 0.40, 0.10), 0.0, (0.16, 0.42), 1.0, relief=1.0, crasse=0.12, ech=0.5)
    peint("cellule", (0.008, 0.016, 0.055), 0.05, (0.10, 0.28), 0.35, relief=0.05, crasse=0.2)
    peint("givre", (0.55, 0.66, 0.74), 0.05, (0.35, 0.7), relief=0.5, crasse=0.45, ech=0.25)
    lueur("violette", (0.52, 0.26, 1), 9)
    for n, c in dict(
        acier=(0.075, 0.090, 0.105),
        clair=(0.20, 0.22, 0.235),
        arete=(0.22, 0.235, 0.25),
        tuyau=(0.05, 0.062, 0.072),
    ).items():  # au soleil : des tôles plus claires qu'à l'intérieur
        bpy.data.materials.remove(bpy.data.materials[n])
        peint(n, c, 0.7 if n != "clair" else 0.5, (0.3, 0.65), relief=0.3 if n != "arete" else 0, crasse=0.6)
    for n, e in dict(acier=0.16, clair=0.16, noir=0.2, arete=0.2, metal=0.2, tuyau=0.3).items():
        bpy.data.materials[n].node_tree.nodes["Mapping"].inputs["Scale"].default_value = (e,) * 3


def vitre(nom, c=(0.8, 0.9, 1), fond=0.0):
    """vitre mince : on voit au travers, elle ne garde que son reflet"""
    m, t, o = noeuds(nom)
    N = t.nodes.new
    a = N("ShaderNodeBsdfTransparent")
    a.inputs[0].default_value = tuple(c) + (1,)
    g = N("ShaderNodeBsdfAnisotropic")
    g.inputs["Roughness"].default_value = 0.04
    f = N("ShaderNodeFresnel")
    f.inputs[0].default_value = 1.45
    x = N("ShaderNodeMixShader")
    lk(t, f.outputs[0], x.inputs[0])
    lk(t, a.outputs[0], x.inputs[1])
    lk(t, g.outputs[0], x.inputs[2])
    lk(t, x.outputs[0], o.inputs[0])
    return m


def champ(p, g, c, n, v, lu, lv, k=4.0):
    """un champ de tôles de lu x lv, centré en c, tourné vers n, v étant le haut"""
    n, v = np.asarray(n, float), np.asarray(v, float)
    u = np.cross(n, v)
    q = Piece()
    decoupe(q, g, -lu / 2 / k, lu / 2 / k, -lv / 2 / k, lv / 2 / k, 0, 1)
    p.fusion(q, np.stack([u, n, v], 1) * k, np.asarray(c, float))


def petit_hublot(p, c, n, v, m="ambre", s=1.0):
    n, v = np.asarray(n, float), np.asarray(v, float)
    R = np.stack([np.cross(n, v), n, v], 1)
    c = np.asarray(c, float)
    p.boite(c + n * 0.10, (0.95 * s, 0.34, 0.62 * s), "metal", R, ch=0.05)
    p.boite(c + n * 0.29, (0.62 * s, 0.05, 0.34 * s), m, R, ar=None, ch=0.004)


class Bloc:
    """un morceau de station : ses pièces, ses lueurs et ses lampes, qui bougent et s'éteignent ensemble"""

    def __init__(s, nom, sec, c):
        s.nom, s.sec, s.c = nom, sec, np.asarray(c, float)
        s.p = Piece()

    def pose(s):
        o = s.p.objet("B_" + s.nom)
        o.location = s.c
        o["sec"] = s.sec
        s.o = o
        for sl in o.material_slots:
            q = sl.material.name
            if q in ("ambre", "blanc", "cyan", "rouge", "violette"):
                n = f"{q}_s{s.sec}"
                mm = bpy.data.materials.get(n)
                if not mm:
                    mm = bpy.data.materials[q].copy()
                    mm.name = n
                    mm["sec"] = s.sec
                    mm["f0"] = dict(ambre=5.5, blanc=6.5, cyan=3.6, rouge=14, violette=3.2)[q]
                    next(k for k in mm.node_tree.nodes if k.type == "EMISSION").inputs[1].default_value = mm[
                        "f0"
                    ]
                sl.material = mm
        o.data.materials.update() if hasattr(o.data.materials, "update") else None
        return s

    def attache(s, o):
        from mathutils import Matrix

        o.parent = s.o
        o.matrix_parent_inverse = Matrix.Translation(-Vector(s.c))
        o["sec"] = s.sec
        return o

    def lampe(s, kind, p, e, c, t=0.5, vers=None, angle=70, ty=None):
        l = lampe(kind, p, e, c, t, vers, ty=ty, angle=angle, nom=f"L_{s.nom}")
        l.data["f0"] = float(e)
        l.data["sec"] = s.sec
        return s.attache(l)


def octo(W, Hh, c):
    return [
        (-W / 2 + c, -Hh / 2),
        (W / 2 - c, -Hh / 2),
        (W / 2, -Hh / 2 + c),
        (W / 2, Hh / 2 - c),
        (W / 2 - c, Hh / 2),
        (-W / 2 + c, Hh / 2),
        (-W / 2, Hh / 2 - c),
        (-W / 2, -Hh / 2 + c),
    ]


def caisson(nom, W=20.0, Hh=13.6, D=12.0, bw=11.8, bh=7.1, ch=2.8, seed=0):
    r = nom[-1] if nom[-1] in TEINTE else "2"
    te = TEINTE[r]
    b = Bloc(nom, SEC[nom], LIEU[nom])
    p = b.p
    g = np.random.default_rng(100 + seed)
    O = octo(W, Hh, ch)
    n = 8
    y0, y1 = -D / 2, D / 2
    m = "givre" if r == "1" else "clair"
    for i in range(n):
        a, c = np.array(O[i]), np.array(O[(i + 1) % n])
        d = c - a
        L = np.linalg.norm(d)
        d /= L
        nx = np.array([d[1], 0, -d[0]])
        mid = (a + c) / 2
        M = np.array([mid[0], 0, mid[1]])
        champ(
            p,
            g,
            M,
            nx,
            (0, 1, 0) if abs(nx[2]) > 0.5 else (0, 0, 1),
            *((D - 0.6, L)[::-1] if abs(nx[2]) > 0.5 else (D - 0.6, L)),
        )
        p.boite(
            M - nx * 0.25, (L * 0.98, D - 0.8, 0.4), "noir", np.stack([[d[0], 0, d[1]], [0, 1.0, 0], nx], 1)
        )
        for y in (y0, y1):
            p.cyl((a[0], y, a[1]), (c[0], y, c[1]), 0.34, m if nx[2] > 0.3 and r == "1" else "clair", 10)
        for y in (y0, y1):
            p.boite((a[0], y, a[1]), (0.95, 0.95, 0.95), "metal", ch=0.12)
        for _ in range(int(L / 2.2)):
            if g.random() < 0.5:
                s = g.uniform(-0.42, 0.42) * L
                petit_hublot(
                    p,
                    M
                    + np.array([d[0], 0, d[1]]) * s
                    + nx * 0.35
                    + np.array([0, g.uniform(-0.32, 0.32) * D, 0]),
                    nx,
                    (0, 1, 0),
                    "ambre" if r == "3" or g.random() < 0.5 else "blanc",
                )
    # face avant : quatre bandes de tôles autour de la baie, et quatre coins
    F = (0, -1, 0)
    sw = (W - bw) / 2
    sh = (Hh - bh) / 2
    for s in (-1, 1):
        champ(p, g, (s * (bw / 2 + sw / 2), y0 + 0.25, 0), F, (0, 0, 1), sw, Hh - 2 * ch)
        champ(p, g, (0, y0 + 0.25, s * (bh / 2 + sh / 2)), F, (0, 0, 1), W - 2 * ch, sh)
    p.add([(x, y0 + 0.3, z) for x, z in O], [list(range(8))], "noir") if False else None
    for sx in (-1, 1):
        for sz in (-1, 1):
            q = [
                (sx * (W / 2 - ch), sz * Hh / 2),
                (sx * W / 2, sz * (Hh / 2 - ch)),
                (sx * (W / 2 - ch), sz * (Hh / 2 - ch)),
            ]
            p.add([(x, y0 + 0.12, z) for x, z in q], [[0, 1, 2] if sx * sz < 0 else [0, 2, 1]], "acier")
    for s in (-1, 1):
        p.boite((0, y0 - 0.05, s * (bh / 2 + 0.25)), (bw + 1.4, 0.9, 0.6), "metal", ch=0.1)
        p.boite((s * (bw / 2 + 0.25), y0 - 0.05, 0), (0.6, 0.9, bh + 1.4), "metal", ch=0.1)
        p.boite(
            (0, y0 - 0.42, s * (bh / 2 + 0.62)),
            (bw * 0.9, 0.10, 0.10),
            {"1": "blanc", "2": "cyan", "3": "ambre"}[r],
            ar=None,
            ch=0.004,
        )
    for s in (-1, 1):
        for t_ in (-1, 1):
            p.boulon((s * (bw / 2 + 0.25), y0 - 0.5, t_ * (bh / 2 + 0.25)), F, 0.22)
    # l'intérieur de la baie
    pr = 3.2
    p.boite((0, y0 + pr / 2, bh / 2 + 0.1), (bw + 0.4, pr, 0.2), "noir")
    p.boite((0, y0 + pr / 2, -bh / 2 - 0.1), (bw + 0.4, pr, 0.2), "acier")
    for s in (-1, 1):
        p.boite((s * (bw / 2 + 0.1), y0 + pr / 2, 0), (0.2, pr, bh), "acier")
    for q in range(3):
        p.boite(
            (bw * (q - 1) * 0.3, y0 + 1.0, bh / 2 - 0.12),
            (2.2, 0.22, 0.12),
            "blanc" if r != "3" else "ambre",
            ar=None,
            ch=0.004,
        )
    for q in range(1, 3):
        p.boite((-bw / 2 + bw * q / 3, y0 + 0.12, 0), (0.16, 0.2, bh), "metal")
    p.boite((0, y1 - 0.3, 0), (W - 2 * ch, 0.4, Hh - 0.6), "acier")
    p.boite((0, y1 - 0.3, 0), (W - 0.6, 0.4, Hh - 2 * ch), "acier")
    # la quincaillerie de rive
    for s in (-1, 1):
        p.cyl(
            (-W / 2 + ch, y0 + 1.5 + s * 0.5, Hh / 2 + 0.75),
            (W / 2 - ch, y0 + 1.5 + s * 0.5, Hh / 2 + 0.75),
            0.2,
            "tuyau",
            10,
        )
    if r == "1":
        for _ in range(46):
            x = g.uniform(-W / 2 + ch, W / 2 - ch)
            l = g.uniform(0.4, 2.2) * g.uniform(0.4, 1)
            y = g.choice([y0 + 0.1, g.uniform(y0, y1)])
            p.tour([(0.001, -l), (0.05, -l * 0.7), (0.10 + 0.05 * l, 0)], "givre", 7, (x, y, -Hh / 2 - 0.2))
        for _ in range(16):
            x = g.uniform(-W / 2 + ch, W / 2 - ch)
            p.boite(
                (x, g.uniform(y0, y1), Hh / 2 + 0.35),
                (g.uniform(1, 3.5), g.uniform(1, 3), g.uniform(0.15, 0.45)),
                "givre",
                rotz(g.uniform(0, 3)),
                ch=0.1,
                ar="givre",
            )
    toit(p, g, BAIE.get(nom), W, Hh, D, y0)
    b.pose()
    k = BAIE[nom]
    mm = imgmat(f"baie_{nom}", f"baie_{k}.png", 3.4, rug=0.6)
    mm["sec"] = b.sec
    mm["f0"] = 3.4
    pl = plan_uv(f"P_{nom}", (0, y0 + pr - 0.1, 0), (bw / 2, 0, 0), (0, 0, bh / 2), mm)
    pl.location = b.c
    pl["sec"] = b.sec
    b.suite = [pl]
    v = plan_uv(
        f"V_{nom}",
        (0, y0 - 0.15, 0),
        (bw / 2, 0, 0),
        (0, 0, bh / 2),
        bpy.data.materials.get("vitre") or vitre("vitre"),
    )
    v.location = b.c
    b.suite.append(v)
    [b.attache(o) for o in b.suite]
    c = (te[0], te[1], te[2])
    b.lampe(
        "AREA",
        (b.c[0], y0 - 2.6, b.c[2]),
        80,
        tuple(0.5 + 0.5 * x for x in c),
        bw * 0.8,
        (b.c[0], 0, b.c[2]),
        ty=bh * 0.7,
    )
    b.lampe("AREA", (b.c[0], y0 + pr - 0.5, b.c[2]), 420, c, bw * 0.9, (b.c[0], y0 - 20, b.c[2]), ty=bh * 0.9)
    for s in (-1, 1):
        b.lampe(
            "SPOT",
            (b.c[0] + s * (W / 2 + 1.0), y0 - 3.2, b.c[2] + Hh / 2 + 1.6),
            900,
            (1, 0.80, 0.56) if r == "3" else (0.72, 0.88, 1),
            0.12,
            (b.c[0] + s * W * 0.25, y0 + 1, b.c[2]),
            angle=95,
        )
    return b


def toit(p, g, k, W, Hh, D, y0):
    """ce qui distingue chaque module de loin, pris sur leurs dessins"""
    z = Hh / 2
    if k == "cryostat":
        for x, r, h in ((-5.2, 1.7, 6.5), (0, 2.5, 9.5), (5.2, 1.7, 6.5)):
            p.tour(
                [
                    (0, 0),
                    (r * 1.12, 0),
                    (r * 1.12, 0.5),
                    (r, 0.6),
                    (r, h * 0.5),
                    (r * 1.06, h * 0.5),
                    (r * 1.06, h * 0.5 + 0.35),
                    (r, h * 0.5 + 0.35),
                    (r, h - r * 0.8),
                    (r * 0.8, h - r * 0.25),
                    (r * 0.35, h),
                    (0, h),
                ],
                [
                    "acier",
                    "clair",
                    "metal",
                    "clair",
                    "metal",
                    "clair",
                    "metal",
                    "givre",
                    "givre",
                    "givre",
                    "givre",
                ],
                36,
                (x, 0, z),
            )
            p.boite((x, -r - 0.03, z + h * 0.42), (0.26, 0.12, h * 0.42), "cyan", ar=None, ch=0.004)
            p.cyl((x, 0, z + h), (x, 0, z + h + 2.6), 0.09, "metal", 8)
    elif k == "turbines":
        for x in (3.2, 6.6):
            p.tour(
                [
                    (1.75, 0),
                    (1.45, 2.2),
                    (1.2, 4.4),
                    (1.35, 6.6),
                    (1.6, 7.4),
                    (1.45, 7.4),
                    (1.1, 4.4),
                    (1.4, 0.2),
                ],
                ["acier", "clair", "acier", "arete", "metal", "noir", "noir"],
                30,
                (x, 0, z),
            )
            p.tour([(0, 0), (1.1, 0)], "ambre", 24, (x, 0, z + 5.2))
            [
                p.tour(
                    [
                        (1.62 - 0.05 * i, i * 1.1 + 0.4),
                        (1.75 - 0.05 * i, i * 1.1 + 0.4),
                        (1.75 - 0.05 * i, i * 1.1 + 0.62),
                        (1.62 - 0.05 * i, i * 1.1 + 0.62),
                    ],
                    "metal",
                    30,
                    (x, 0, z),
                )
                for i in range(4)
            ]
        p.tour(
            [(5.2, -5.0), (5.2, 5.0), (4.7, 5.3), (0, 5.3)],
            ["acier", "metal", "clair"],
            40,
            (-3.6, 0, z - 1.0),
            XR @ np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1.0]]) if False else YR,
            a0=0,
            a1=math.pi,
        )
    elif k == "pompage":
        for x in (-5.0, 1.2):
            S = [(2.9 * math.sin(t), -2.9 * math.cos(t)) for t in np.linspace(0, math.pi, 22)]
            p.tour(S, "clair", 40, (x, 0, z + 2.5))
            p.tour([(2.86, -0.22), (3.12, -0.22), (3.12, 0.22), (2.86, 0.22)], "metal", 44, (x, 0, z + 2.5))
            p.tour(
                [(2.86, -0.18), (3.05, -0.18), (3.05, 0.18), (2.86, 0.18)], "metal", 44, (x, 0, z + 2.5), YR
            )
            p.boite((x, -2.95, z + 2.5), (1.6, 0.12, 0.14), "cyan", ar=None, ch=0.004)
        p.cyl((6.8, 0, z), (6.8, 0, z + 5.5), 0.8, "metal", 20)
        p.boite((6.8, 0, z + 6.2), (3.2, 3, 2.0), "acier", ch=0.3)
    elif k == "puits":
        for s in (-1, 1):
            for y in (-3, 3):
                p.cyl((s * 6.5, y, z), (s * 0.9, y * 0.25, z + 8.0), 0.22, "metal", 10)
        for q in (2.6, 5.3):
            w = 6.5 - (5.6 * q / 8)
            p.cyl((-w, -2.2 + q * 0.2, z + q), (w, -2.2 + q * 0.2, z + q), 0.14, "metal", 8)
            p.cyl((-w, 2.2 - q * 0.2, z + q), (w, 2.2 - q * 0.2, z + q), 0.14, "metal", 8)
        p.boite((0, 0, z + 8.3), (3.4, 2.4, 0.9), "acier", ch=0.15)
        p.tour([(0.9, -0.3), (1.3, -0.3), (1.3, 0.3), (0.9, 0.3)], "metal", 30, (0, -1.0, z + 9.6), YR)
        p.tour(
            [(0, -4.6), (1.6, -4.4), (2.6, -3.0), (3.2, 0)], ["givre", "cyan", "givre"], 32, (0, 0, -Hh / 2)
        )
    elif k == "laboratoire":
        p.boite((-5.4, 0, z + 1.7), (5.6, 7, 3.4), "acier", ch=0.25)
        [
            p.boite((-7.4 + q * 1.35, -3.55, z + 1.8), (0.8, 0.1, 1.9), "cyan", ar=None, ch=0.004)
            for q in range(4)
        ]
        S = [(3.6 * math.sin(t), 1.2 - 1.2 * math.cos(t)) for t in np.linspace(0.02, 1.35, 14)]
        R = base(np.array([0.45, -0.5, 0.74]))
        p.tour(S + [(a * 0.97, b_ + 0.12) for a, b_ in S[::-1]], "clair", 44, (5.2, 0, z + 3.2), R)
        p.cyl((5.2, 0, z), (5.2, 0, z + 3.2), 0.28, "metal", 12)
        p.cyl(np.array([5.2, 0, z + 3.2]), np.array([5.2, 0, z + 3.2]) + R[:, 2] * 2.6, 0.07, "metal", 8)
    elif k == "tokamak":
        for r_, w in ((6.4, 0.55), (5.55, 0.28)):
            a = np.linspace(0, 2 * math.pi, 20)
            p.tour(
                [(r_ + w * math.cos(t), w * math.sin(t)) for t in a],
                "cuivre" if w > 0.3 else "metal",
                64,
                (0, y0 - 0.55, 0),
                YR,
            )
        for i in range(16):
            t = 2 * math.pi * i / 16
            d = np.array([math.cos(t), 0, math.sin(t)])
            p.boite(
                d * 6.45 + np.array([0, y0 - 0.6, 0]),
                (1.0, 1.6, 0.8),
                "acier",
                np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1),
                ch=0.1,
            )
    elif k == "chaufferie":
        for x in (-6, -3.4):
            p.tour(
                [(1.05, 0), (1.05, 4.4), (1.25, 4.4), (1.25, 5.0), (1.0, 5.0), (0.9, 0.2)],
                ["tuyau", "metal", "metal", "noir", "noir"],
                28,
                (x, 0, z),
            )
            p.tour([(0, 0), (0.9, 0)], "ambre", 20, (x, 0, z + 3.6))
        for q in range(9):
            p.boite((1.2 + q * 0.8, 0, z + 1.3), (0.22, 7, 2.4), "clair", ch=0.04)
        p.boite((4.4, 0, z + 0.4), (7.6, 7.6, 0.5), "metal")
    elif k == "serre":
        a = np.linspace(0.0, math.pi, 7)
        for i in range(8):
            x = -7 + i * 2
            P = [(x, 4.2 * math.cos(t), z + 3.4 * math.sin(t)) for t in np.linspace(0, math.pi, 18)]
            p.tube(P, 0.16, "clair", 8)
        for t in a[1:-1]:
            p.cyl(
                (-7, 4.2 * math.cos(t), z + 3.4 * math.sin(t)),
                (7, 4.2 * math.cos(t), z + 3.4 * math.sin(t)),
                0.11,
                "metal",
                8,
            )
        for q in range(4):
            p.boite((-5.2 + q * 3.5, 0, z + 2.7), (2.4, 0.3, 0.14), "blanc", ar=None, ch=0.004)
        p.boite((0, 0, z + 0.2), (14.6, 8.6, 0.5), "acier")
    elif k == "echangeurs":
        P = [(x, 0, z + 3.6 * (1 - (x / 8.4) ** 2)) for x in np.linspace(-8.4, 8.4, 30)]
        for y in (-3.6, 3.6):
            p.tube([(a, y, c) for a, _, c in P], 0.2, "metal", 8)
            p.tube([(a, y, -c - 0.0) for a, _, c in P], 0.2, "metal", 8)
        for x in np.arange(-7.6, 7.7, 0.85):
            h = 3.6 * (1 - (x / 8.4) ** 2)
            p.boite((x, 0, z + h / 2), (0.10, 7.6, h), "givre", ch=0.02, ar=None)
            p.boite((x, 0, -z - h / 2), (0.10, 7.6, h), "acier", ch=0.02, ar=None)
    else:
        champ(p, g, (0, 0, z + 3.2), (0, 0, 1), (0, 1, 0), 11, 8)
        p.boite((0, 0, z + 1.6), (11, 8, 3.0), "acier", ch=0.3)
        [
            p.boite(
                (-4.2 + q * 1.2, -4.06, z + 1.7),
                (0.75, 0.12, 1.5),
                "ambre" if q % 3 == 0 else "blanc",
                ar=None,
                ch=0.004,
            )
            for q in range(8)
        ]
        [p.cyl((x, 1, z + 3), (x, 1, z + 6.5), 0.35, "metal", 14) for x in (-3.5, 3.7)]
        p.cyl((5.0, 2, z + 3), (5.0, 2, z + 9.5), 0.08, "metal", 8)


def sas(nom, sec, c, R=3.0, L=6.4, seed=0):
    """le tambour d'accouplement, avec sa roue dentée et son cadran"""
    b = Bloc(nom, sec, c)
    p = b.p
    g = np.random.default_rng(500 + seed)
    p.tour(
        [
            (0, -L / 2),
            (R * 0.96, -L / 2),
            (R, -L / 2 + 0.3),
            (R, -L * 0.2),
            (R * 1.08, -L * 0.18),
            (R * 1.08, L * 0.18),
            (R, L * 0.2),
            (R, L / 2 - 0.3),
            (R * 0.96, L / 2),
            (R * 0.80, L / 2),
            (R * 0.78, L / 2 - 0.5),
            (R * 0.56, L / 2 - 0.5),
            (R * 0.54, L / 2 + 0.12),
            (R * 0.42, L / 2 + 0.12),
            (R * 0.40, L / 2 - 0.3),
            (R * 0.16, L / 2 - 0.3),
            (R * 0.14, L / 2 + 0.2),
            (0, L / 2 + 0.2),
        ],
        [
            "acier",
            "arete",
            "acier",
            "metal",
            "clair",
            "metal",
            "acier",
            "arete",
            "clair",
            "noir",
            "noir",
            "metal",
            "metal",
            "noir",
            "noir",
            "metal",
            "clair",
        ],
        56,
        (0, 0, 0),
        YR,
    )
    for i in range(18):
        t = 2 * math.pi * i / 18
        d = np.array([math.cos(t), 0, math.sin(t)])
        B_ = np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1)
        p.boite(d * R * 1.10 + [0, 0, 0], (0.45, L * 0.34, 0.5), "metal", B_, ch=0.06)
        p.boite(d * R * 0.68 + [0, -L / 2 + 0.35, 0], (R * 0.2, 0.4, 0.16), "arete", B_, ch=0.03)
    for i in range(6):
        t = 2 * math.pi * (i + 0.5) / 6
        d = np.array([math.cos(t), 0, math.sin(t)])
        p.boite(
            d * R * 0.88 + [0, -L / 2 - 0.05, 0],
            (0.5, 0.12, 0.22),
            "cyan" if i % 3 else "ambre",
            np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1),
            ar=None,
            ch=0.004,
        )
    b.pose()
    return b


def gaine(nom, sec, a, c, r=1.45, seed=0, fen=True):
    """un tube entre deux points, ses colliers et ses conduites"""
    a, c = np.asarray(a, float), np.asarray(c, float)
    m = (a + c) / 2
    b = Bloc(nom, sec, m)
    p = b.p
    d = c - a
    L = np.linalg.norm(d)
    d /= L
    up = np.cross(d, [0, 1.0, 0])
    R = np.stack(
        [np.cross([0, 1.0, 0], d) if False else np.array([0, 1.0, 0]), np.cross(d, [0, 1.0, 0]), d], 1
    )
    g = np.random.default_rng(900 + seed)
    p.tour([(r, -L / 2), (r, L / 2)], "acier", 28, (0, 0, 0), R)
    nb = max(2, int(L / 2.6))
    for i in range(nb + 1):
        z = -L / 2 + L * i / nb
        p.tour(
            [
                (r * 0.98, z - 0.3),
                (r * 1.16, z - 0.26),
                (r * 1.2, z - 0.18),
                (r * 1.2, z + 0.18),
                (r * 1.16, z + 0.26),
                (r * 0.98, z + 0.3),
            ],
            ["metal", "arete", "clair", "arete", "metal"],
            28,
            (0, 0, 0),
            R,
        )
    for q in range(5):
        t = g.uniform(0, 6.28)
        e = R @ np.array([math.cos(t), math.sin(t), 0]) * (r + 0.14)
        p.cyl(e - d * L / 2, e + d * L / 2, g.uniform(0.07, 0.17), g.choice(["tuyau", "metal", "cuivre"]), 10)
    if fen:
        for i in range(nb):
            z = -L / 2 + L * (i + 0.5) / nb
            p.boite(
                np.array([0, -r - 0.05, 0]) + d * z,
                (0.13, 0.2, 0.62),
                "cyan",
                np.stack([up, [0, 1.0, 0], d], 1),
                ar=None,
                ch=0.004,
            )
    b.pose()
    return b


# ---------------------------------------------------------------- la coque en croissant
def arcs(s, v):
    """point du croissant : s le long (0 en bas, 1 en haut), v du dos (0) au creux (1)"""
    H_ = 36.0
    cx = -72.5
    z = -H_ * math.cos(math.pi * s) if False else H_ * (2 * s - 1)
    R1 = (H_**2 + 21**2) / 42.0
    R2 = (H_**2 + 11.5**2) / 23.0
    xo = cx - (np.sqrt(R1**2 - z**2) - (R1 - 21))
    xi = cx - (np.sqrt(R2**2 - z**2) - (R2 - 11.5))
    return xo * (1 - v) + xi * v, z


def croissant():
    b = Bloc("HUB", 8, (0, 0, 0))
    p = b.p
    g = np.random.default_rng(77)
    k = 4.0
    Lc = 84.0
    lw = 9.6
    ep = lambda s: 5.6 * np.clip(1 - (2 * s - 1) ** 2, 0, 1) ** 0.62 + 0.25

    def warp(q, sens):
        for V in q.v:
            s = np.clip(V[:, 0] * k / Lc + 0.5, 0.002, 0.998)
            v = np.clip(V[:, 2] * k / lw + 0.5, 0, 1)
            h = V[:, 1] * k
            x, z = arcs(s, v)
            pr = np.sqrt(np.clip(1 - (2 * v - 1) ** 2 * 0.80, 0, 1))
            V[:, 0], V[:, 2] = x, z
            V[:, 1] = sens * (ep(s) * pr + h * np.clip(ep(s) / 2, 0.1, 1) * 0.8)
        return q

    kit.G = 0.16
    for sens in (-1, 1):
        q = Piece()
        for i in range(8):
            decoupe(
                q,
                g,
                -Lc / 2 / k + Lc / k * i / 8,
                -Lc / 2 / k + Lc / k * (i + 1) / 8,
                -lw / 2 / k,
                lw / 2 / k,
                0,
                1,
            )
        q = warp(q, sens)
        if sens > 0:
            q.f = [f[::-1] for f in q.f]
        p.fusion(q)
    kit.G = 9.0
    S = np.linspace(0.004, 0.996, 90)
    for v in (0, 1):
        X = np.array([arcs(s, v) for s in S])
        e = ep(S) * math.sqrt(0.20)
        for y in (-1, 1):
            p.tube(np.stack([X[:, 0], y * e, X[:, 1]], 1), 0.30, "clair", 8)
        for i in range(89):
            p.add(
                [(X[j, 0], y * e[j], X[j, 1]) for j, y in ((i, -1), (i + 1, -1), (i + 1, 1), (i, 1))],
                [[0, 1, 2, 3] if v else [3, 2, 1, 0]],
                "acier",
            )
        p.tube(np.stack([X[:, 0] + (0.35 if v else -0.35), -e * 0.6, X[:, 1]], 1)[3:-3], 0.09, "cyan", 6)
        for i in range(3, 87, 3):
            d = np.array([X[i + 1, 0] - X[i - 1, 0], 0, X[i + 1, 1] - X[i - 1, 1]])
            d /= np.linalg.norm(d)
            nn = np.cross([0, 1.0, 0], d) * (1 if v else -1)
            p.boite(
                np.array([X[i, 0], 0, X[i, 1]]) + nn * 0.2,
                (0.7, e[i] * 1.9, 0.9),
                "metal",
                np.stack([nn, [0, 1.0, 0], d], 1),
                ch=0.08,
            )
    for i in range(130):
        s = g.uniform(0.06, 0.94)
        v = g.choice([0.12, 0.2, 0.8, 0.9, 0.5])
        x, z = arcs(s, v)
        y = -(ep(s) * math.sqrt(1 - (2 * v - 1) ** 2 * 0.8)) - 0.35
        a = (arcs(s + 0.01, v)[0] - x, arcs(s + 0.01, v)[1] - z)
        p.boite(
            (x, y, z),
            (0.24, 0.18, 0.46),
            "ambre" if g.random() < 0.6 else "blanc",
            roty(math.atan2(a[0], a[1])),
            ar=None,
            ch=0.004,
        )
    # les pointes : antenne en haut, réservoir en bas, feux de position
    S_ = [(4.2 * math.sin(t), 1.7 - 1.7 * math.cos(t)) for t in np.linspace(0.02, 1.35, 14)]
    R = base(np.array([-0.55, -0.6, 0.58]))
    T0 = np.array([-75.5, 0, 36.5])
    p.tour(S_ + [(a * 0.97, c + 0.14) for a, c in S_[::-1]], "clair", 44, T0 + R[:, 2] * 2, R)
    p.cyl(T0, T0 + R[:, 2] * 5, 0.10, "metal", 8)
    p.cyl((-73, 0, 35), T0 + R[:, 2] * 2, 0.3, "metal", 10)
    d = np.array([0.86, 0, -0.5])
    c = np.array([-77.5, 0, -39.0])
    p.tour(
        [(0, -5.4), (1.6, -5.2), (2.4, -4.4), (2.4, 4.4), (1.6, 5.2), (0, 5.4)],
        ["clair", "clair", "tuyau", "clair", "clair"],
        36,
        c,
        base(d),
    )
    [
        p.tour([(2.4, z - 0.3), (2.65, z - 0.3), (2.65, z + 0.3), (2.4, z + 0.3)], "metal", 36, c, base(d))
        for z in (-3, 0, 3)
    ]
    p.tour([(2.43, -0.95), (2.5, -0.95), (2.5, 0.95), (2.43, 0.95)], "cyan", 36, c + d * 1.5, base(d))
    p.boite((-72.6, -0.6, 36.6), (0.5, 0.5, 0.5), "rouge", ar=None)
    p.boite((-72.6, -0.6, -36.6), (0.5, 0.5, 0.5), "cyan", ar=None)
    # le dos : panneaux solaires et radiateurs
    for z in (13.0, -13.0):
        p.boite((-97, 0, z), (9, 0.5, 0.6), "clair")
        for i in range(8):
            for j in range(3):
                p.boite(
                    (-101.5 - i * 2.9, 0, z - 4.4 + j * 4.4),
                    (2.7, 0.12, 4.1),
                    "cellule",
                    rotx(0),
                    ch=0.02,
                    ar="metal",
                )
        p.boite((-112, 0.25, z), (24, 0.3, 0.3), "metal")
    for i in range(7):
        p.boite((-95.5 - i * 1.3, 0, 0), (0.12, 5.5, 8.5), "clair", ch=0.02)
    p.boite((-98, 0, 0), (11, 0.8, 0.8), "metal")
    # la cuve du hub, dans le creux
    X = -66.2
    p.tour(
        [
            (0, -10.4),
            (4.6, -10.4),
            (4.9, -10.0),
            (4.9, -8.8),
            (4.4, -8.4),
            (4.4, -7.7),
            (3.75, -7.4),
            (3.75, -6.9),
            (3.3, -6.9),
        ],
        ["acier", "arete", "clair", "metal", "noir", "metal", "arete", "metal"],
        56,
        (X, 0, 0),
    )
    p.tour(
        [
            (3.3, 6.9),
            (3.75, 6.9),
            (3.75, 7.4),
            (4.4, 7.7),
            (4.4, 8.4),
            (4.9, 8.8),
            (4.9, 10.0),
            (4.6, 10.4),
            (0, 10.4),
        ],
        ["metal", "arete", "metal", "noir", "metal", "clair", "arete", "acier"],
        56,
        (X, 0, 0),
    )
    for i in range(6):
        t = 2 * math.pi * (i + 0.5) / 6
        p.boite((X + 3.75 * math.cos(t), 3.75 * math.sin(t), 0), (0.34, 0.5, 14.6), "clair", rotz(t), ch=0.06)
    for z in (-3.4, 0, 3.4):
        p.tour([(3.35, z - 0.16), (3.7, z - 0.16), (3.7, z + 0.16), (3.35, z + 0.16)], "metal", 56, (X, 0, 0))
    for s in (-1, 1):
        p.boite((X - 6, 0, s * 9.0), (9, 5, 2.6), "acier", ch=0.3)
        p.boite((X + 4.5, 0, s * 9.1), (4, 6, 2.2), "acier", ch=0.3)
        p.coude(
            [
                (X + 2, -4.0, s * 9.0),
                (X + 2, -6.0, s * 9.0),
                (X - 5, -6.0, s * 9.0),
                (X - 5, -5.0, s * 4),
                (X - 9, -4.5, s * 4),
            ],
            0.5,
            "tuyau",
            1.2,
            brides=True,
        )
        [
            p.boite(
                (X - 3.2 + q * 1.6, -4.7 if abs(q - 2) > 1 else -4.95, s * 9.4),
                (0.9, 0.16, 0.22),
                "cyan",
                ar=None,
                ch=0.004,
            )
            for q in range(5)
        ]
    p.boite((X + 6.4, 0, 0), (1.6, 6, 19), "acier", ch=0.25)
    champ(p, g, (X + 6.4, -3.05, 0), (0, -1, 0), (0, 0, 1), 1.6, 18.0)
    b.pose()
    v = Piece()
    v.tour([(3.3, -6.95), (3.3, 6.95)], "metal", 64)
    v = v.objet("cuve_verre")
    v.data.materials.clear()
    v.data.materials.append(vitre("vitre_cuve", (0.72, 0.95, 0.98)))
    v.data.polygons.foreach_set("material_index", [0] * len(v.data.polygons))
    v.location = (X, 0, 0)
    q = Piece()
    q.tour([(0, -6.9), (2.95, -6.9), (2.95, 6.9), (0, 6.9)], "metal", 64)
    q = q.objet("cuve_eau")
    m, t, o = noeuds("eau_hub")
    N = t.nodes.new
    e = N("ShaderNodeEmission")
    tx = N("ShaderNodeTexNoise")
    tx.inputs["Scale"].default_value = 0.55
    tx.inputs["Detail"].default_value = 5
    tx.inputs["Distortion"].default_value = 1.4
    co = N("ShaderNodeTexCoord")
    cr = N("ShaderNodeValToRGB")
    r = cr.color_ramp.elements
    r[0].color = (0.0, 0.10, 0.13, 1)
    r[1].color = (0.10, 0.95, 0.88, 1)
    r[0].position = 0.30
    r[1].position = 0.72
    lk(t, co.outputs["Object"], tx.inputs[0])
    lk(t, tx.outputs[0], cr.inputs[0])
    lk(t, cr.outputs[0], e.inputs[0])
    e.inputs[1].default_value = 2.6
    lk(t, e.outputs[0], o.inputs[0])
    m["sec"] = 8
    m["f0"] = 2.6
    m.cycles.emission_sampling = "NONE"
    q.data.materials.clear()
    q.data.materials.append(m)
    q.data.polygons.foreach_set("material_index", [0] * len(q.data.polygons))
    q.location = (X, 0, 0)
    b.suite = [v, q]
    for z in (-4, 0, 4):
        b.lampe("POINT", (X - 0.5, -5.0, z), 520, (0.20, 0.95, 0.90), 1.5)
    b.lampe("SPOT", (-96, -22, 24), 5200, (0.75, 0.9, 1), 0.3, (-88, 0, 8), angle=75)
    b.lampe("SPOT", (-96, -22, -24), 4200, (0.70, 0.88, 1), 0.3, (-88, 0, -8), angle=75)
    return b


# ---------------------------------------------------------------- la coupole et son port
def fleche(r):
    return 6.4 * math.sqrt(max(0, 1 - (r / 9.1) ** 2))  # hauteur du verre au-dessus de l'anneau


def coupole():
    b = Bloc("OBS", 0, LIEU["OBS"])
    p = b.p
    g = np.random.default_rng(31)
    p.tour(
        [
            (0, -7.0),
            (6.5, -7.0),
            (8.8, -5.0),
            (9.6, -3.0),
            (10.2, -2.6),
            (10.5, -1.8),
            (10.5, 1.6),
            (10.2, 2.3),
            (9.7, 2.5),
            (9.25, 2.5),
            (9.15, 1.9),
            (9.0, 1.9),
            (9.0, -0.8),
            (0, -0.8),
        ],
        [
            "acier",
            "clair",
            "acier",
            "metal",
            "arete",
            "clair",
            "arete",
            "metal",
            "clair",
            "metal",
            "noir",
            "noir",
            "noir",
        ],
        96,
        (0, 0, 0),
        YR,
    )
    for i in range(36):
        t = 2 * math.pi * i / 36
        d = np.array([math.cos(t), 0, math.sin(t)])
        B_ = np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1)
        p.boite(d * 10.55, (0.5, 3.0, 0.95), "metal" if i % 3 else "clair", B_, ch=0.08)
        p.boulon(d * 9.75 + [0, -2.5, 0], (0, -1, 0), 0.13)
    for i in range(12):
        t = 2 * math.pi * (i + 0.5) / 12
        d = np.array([math.cos(t), 0, math.sin(t)])
        p.boite(
            d * 10.62 + [0, -1.75, 0],
            (0.3, 0.2, 1.5),
            "violette",
            np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1),
            ar=None,
            ch=0.004,
        )
    # le plancher rayonnant, sous le verre
    for i in range(24):
        t = 2 * math.pi * i / 24
        d = np.array([math.cos(t), 0, math.sin(t)])
        p.boite(
            d * 5.2 + [0, 0.62, 0],
            (6.6, 0.10, 0.05 if i % 2 else 0.10),
            "violette",
            np.stack([d, [0, 1.0, 0], np.cross(d, [0, 1.0, 0])], 1),
            ar=None,
            ch=0.004,
        )
    for r in (2.2, 5.0, 7.8):
        p.tour(
            [(r - 0.08, 0.72), (r + 0.08, 0.72), (r + 0.08, 0.88), (r - 0.08, 0.88)],
            "violette" if r == 5.0 else "metal",
            72,
            (0, 0, 0),
            YR,
        )
    p.tour(
        [(0, 0.8), (1.7, 0.8), (1.7, 1.4), (1.3, 1.6), (1.3, 2.2), (0.9, 2.4), (0, 2.4)],
        ["metal", "clair", "metal", "acier", "arete", "metal"],
        40,
        (0, 0, 0),
        YR,
    )
    b.pose()
    # les nervures : à part, le choc les plie
    n = Bloc("NERV", 0, LIEU["OBS"])
    q = n.p
    for i in range(12):
        t = 2 * math.pi * i / 12
        d = np.array([math.cos(t), 0, math.sin(t)])
        q.tube(
            [
                d * r + np.array([0, -2.2 - fleche(r) - 0.05, 0])
                for r in 9.1 * np.sin(np.linspace(0.09, 1.0, 18) * math.pi / 2)
            ],
            0.17,
            "clair",
            8,
        )
    for r in (1.3, 4.6, 7.3):
        q.tour(
            [
                (r - 0.13, 2.2 + fleche(r) - 0.12),
                (r + 0.13, 2.2 + fleche(r) - 0.12),
                (r + 0.13, 2.2 + fleche(r) + 0.2),
                (r - 0.13, 2.2 + fleche(r) + 0.2),
            ],
            "metal",
            64,
            (0, 0, 0),
            YR,
        )
    n.pose()
    v = Piece()
    v.tour(
        [(r, 2.2 + fleche(r)) for r in 9.1 * np.sin(np.linspace(0.001, 1, 24) * math.pi / 2)],
        "metal",
        72,
        (0, 0, 0),
        YR,
    )
    v = v.objet("verre_obs")
    v.data.materials.clear()
    v.data.materials.append(vitre("vitre_obs", (0.86, 0.82, 1)))
    v.data.polygons.foreach_set("material_index", [0] * len(v.data.polygons))
    v.location = b.c
    m = lueur("coeur_obs", (0.62, 0.40, 1), 8)
    m["sec"] = 0
    m["f0"] = 8
    bpy.ops.mesh.primitive_uv_sphere_add(
        radius=0.95, segments=40, ring_count=20, location=tuple(b.c + [0, -3.6, 0])
    )
    c = bpy.context.object
    c.name = "coeur_obs"
    c.data.shade_smooth()
    c.data.materials.append(m)
    b.attache(c)
    b.lampe("POINT", tuple(b.c + [0, -4.2, 0]), 2600, (0.55, 0.32, 1), 1.2)
    b.lampe("SPOT", tuple(b.c + [-6, -24, 18]), 5200, (0.80, 0.88, 1), 0.3, tuple(b.c + [2, 0, 2]), angle=60)
    # le mât et le port
    k = Bloc("PORT", 0, LIEU["OBS"] + DIR * RO)
    q = k.p
    R = np.stack([[0, 1.0, 0], np.cross(DIR, [0, 1.0, 0]), DIR], 1)
    q.tour(
        [
            (2.4, -0.6),
            (2.4, 0.3),
            (1.9, 0.8),
            (1.5, 1.2),
            (1.5, 5.2),
            (1.9, 5.6),
            (2.3, 6.0),
            (2.3, 6.6),
            (2.0, 6.8),
        ],
        ["metal", "clair", "acier", "acier", "metal", "clair", "metal", "arete"],
        40,
        (0, 0, 0),
        R,
    )
    for z in (1.9, 2.9, 3.9, 4.9):
        q.tour(
            [(1.48, z - 0.2), (1.75, z - 0.16), (1.75, z + 0.16), (1.48, z + 0.2)],
            ["metal", "clair", "metal"],
            40,
            (0, 0, 0),
            R,
        )
    for i in range(3):
        t = 2 * math.pi * i / 3 + 0.5
        e = R @ np.array([math.cos(t), math.sin(t), 0])
        q.cyl(e * 2.6 - DIR * 0.2, e * 1.75 + DIR * 5.2, 0.13, "metal", 10)
    q.tour(
        [
            (1.35, 6.8),
            (2.0, 6.8),
            (2.05, 7.0),
            (2.05, 7.7),
            (1.95, 7.85),
            (1.5, 7.85),
            (1.35, 7.6),
            (1.35, 6.5),
            (0, 6.5),
        ],
        ["metal", "arete", "clair", "arete", "metal", "metal", "noir", "noir"],
        48,
        (0, 0, 0),
        R,
    )
    for i in range(12):
        t = 2 * math.pi * (i + 0.5) / 12
        e = R @ np.array([math.cos(t), math.sin(t), 0])
        q.boite(
            e * 1.74 + DIR * 7.88,
            (0.16, 0.08, 0.34),
            "cyan",
            np.stack([e, DIR, np.cross(e, DIR)], 1),
            ar=None,
            ch=0.004,
        )
    k.pose()
    k.lampe("POINT", tuple(k.c + DIR * 8.9 + np.array([0, -2.2, 0])), 260, (0.35, 0.8, 1), 0.4)
    for i in range(3):  # les trois guides
        G_ = Bloc(f"GUIDE{i}", 0, LIEU["OBS"] + DIR * RO)
        t = 2 * math.pi * i / 3 + 1.05
        e = R @ np.array([math.cos(t), math.sin(t), 0])
        w = np.cross(DIR, e)
        B_ = np.stack([w, e, DIR], 1)
        G_.p.boite(e * 1.92 + DIR * 7.9, (1.5, 0.24, 1.1), "clair", B_, ch=0.05)
        G_.p.boite(e * 2.18 + DIR * 8.75, (1.0, 0.22, 1.1), "clair", B_ @ rotx(-0.45), ch=0.05)
        G_.p.boite(e * 2.33 + DIR * 8.7, (0.16, 0.1, 0.7), "ambre", B_ @ rotx(-0.45), ar=None, ch=0.004)
        G_.pose()
    return b


# ---------------------------------------------------------------- le télescope
def telescope():
    """axe +x : l'œil à droite, l'anneau d'amarrage à l'origine"""
    b = Bloc("TEL", -1, (0, 0, 0))
    p = b.p
    g = np.random.default_rng(9)
    a = XR
    p.tour(
        [
            (1.3, 0.0),
            (1.95, 0.0),
            (2.0, 0.15),
            (2.0, 0.8),
            (1.8, 1.0),
            (1.8, 1.5),
            (2.7, 2.2),
            (3.0, 2.4),
            (3.0, 2.8),
            (2.85, 2.9),
        ],
        ["metal", "arete", "clair", "metal", "noir", "acier", "metal", "clair", "metal"],
        56,
        (0, 0, 0),
        a,
    )
    p.tour([(0, 0.5), (1.3, 0.5), (1.3, 0)], "noir", 40, (0, 0, 0), a)
    n = 12  # le module de service : douze pans dorés et leurs coffres
    for i in range(n):
        t = 2 * math.pi * i / n
        d = np.array([0, math.cos(t), math.sin(t)])
        w = np.cross([1.0, 0, 0], d)
        B_ = np.stack([[1.0, 0, 0], w, d], 1)
        p.boite(d * 2.78 + [5.0, 0, 0], (4.2, 1.46, 0.16), "or", B_, ch=0.03)
        if i % 2:
            p.boite(
                d * 2.95 + [g.uniform(4, 6), 0, 0],
                (g.uniform(1.2, 2.4), 1.0, 0.4),
                g.choice(["blanche", "clair", "noir"]),
                B_,
                ch=0.06,
            )
        p.cyl(d * 2.92 + [2.9, 0, 0] + w * 0.74, d * 2.92 + [7.1, 0, 0] + w * 0.74, 0.07, "metal", 8)
    p.tour(
        [
            (2.8, 7.0),
            (3.05, 7.05),
            (3.05, 7.4),
            (2.5, 7.6),
            (2.42, 7.7),
            (2.42, 11.0),
            (2.52, 11.05),
            (2.52, 11.3),
            (2.42, 11.35),
            (2.42, 15.4),
            (2.52, 15.45),
            (2.52, 15.7),
            (2.42, 15.75),
            (2.42, 18.6),
        ],
        [
            "metal",
            "clair",
            "metal",
            "blanche",
            "blanche",
            "metal",
            "metal",
            "metal",
            "blanche",
            "metal",
            "metal",
            "metal",
            "blanche",
        ],
        64,
        (0, 0, 0),
        a,
    )
    for z in np.arange(8.4, 18.4, 1.1):
        for i in range(18):
            t = 2 * math.pi * (i + 0.5 * (int(z * 2) % 2)) / 18
            d = np.array([0, math.cos(t), math.sin(t)])
            p.boite(
                d * 2.42 + [z, 0, 0],
                (1.06, 0.82, 0.05),
                "blanche" if g.random() < 0.8 else "clair",
                np.stack([[1.0, 0, 0], np.cross([1.0, 0, 0], d), d], 1),
                ch=0.02,
            )
    p.tour(
        [(2.42, 18.6), (2.85, 18.7), (2.85, 20.6), (2.7, 20.7), (2.5, 20.7), (2.5, 18.9), (2.3, 18.9)],
        ["metal", "acier", "arete", "metal", "noir", "noir"],
        64,
        (0, 0, 0),
        a,
    )
    p.tour([(2.35, 18.4), (1.6, 18.0), (0.0, 17.8)], ["violette", "noir"], 56, (0, 0, 0), a)
    p.tour([(0.55, 18.0), (0.8, 18.0), (0.8, 19.6), (0.55, 19.6)], "noir", 32, (0, 0, 0), a, ferme=True)
    [
        p.boite((19.2, 1.55 * math.cos(t), 1.55 * math.sin(t)), (0.1, 1.7, 0.07), "noir", rotx(t))
        for t in (0.5, 2.6, 4.7)
    ]
    h = np.array([20.6, 0, 2.75])
    R = roty(-1.95 + math.pi / 2)
    p.tour(
        [(0, 0), (2.75, 0), (2.85, 0.1), (2.75, 0.22), (0, 0.22)],
        ["blanche", "metal", "metal", "noir"],
        56,
        h + R @ np.array([2.8, 0, 0]),
        R,
    )  # le volet, ouvert
    for t in (0.9, 2.3, 4.0, 5.4):
        d = np.array([0, math.cos(t), math.sin(t)])
        p.cyl(d * 2.62 + [7.6, 0, 0], d * 2.62 + [18.6, 0, 0], 0.09, "metal", 8)
    # antennes et mains courantes
    for s in (-1, 1):
        p.cyl((9.5, 0, s * 2.5), (9.5, 0, s * 5.2), 0.09, "metal", 8)
        S = [(1.05 * math.sin(t), 0.45 - 0.45 * math.cos(t)) for t in np.linspace(0.02, 1.35, 10)]
        p.tour(
            S + [(x * 0.96, z + 0.05) for x, z in S[::-1]],
            "clair",
            30,
            (9.5, 0, s * 5.2),
            base(np.array([-0.3, -0.7, s * 0.6])),
        )
    # tuyères : quatre grappes
    for i in range(4):
        t = math.pi / 4 + i * math.pi / 2
        d = np.array([0, math.cos(t), math.sin(t)])
        p.boite(
            d * 3.2 + [3.4, 0, 0],
            (0.8, 0.7, 0.7),
            "clair",
            np.stack([[1.0, 0, 0], np.cross([1.0, 0, 0], d), d], 1),
            ch=0.06,
        )
        for e in (np.array([-1.0, 0, 0]), d, np.array([1.0, 0, 0])):
            p.tour(
                [(0.10, 0), (0.14, 0.2), (0.24, 0.55), (0.20, 0.55), (0.08, 0.1)],
                "metal",
                18,
                d * 3.5 + [3.4, 0, 0] + e * 0.3,
                base(e),
            )
    for i in range(6):
        t = 2 * math.pi * i / 6
        p.boite(
            (2.45, 2.62 * math.cos(t), 2.62 * math.sin(t)),
            (0.12, 0.3, 0.3),
            "rouge" if i % 3 == 0 else "blanc",
            ar=None,
            ch=0.004,
        )
    b.pose()
    o = b.o
    b.ailes = []
    for s in (-1, 1):  # les deux ailes solaires, qui peuvent casser
        w = Bloc(f"AILE{s}", -1, (0, 0, 0))
        q = w.p
        q.cyl((0, 0, 0), (0, 0, s * 2.6), 0.16, "metal", 12)
        q.boite((0, 0, s * 2.7), (1.6, 0.35, 0.35), "clair")
        for i in range(5):
            for j in range(4):
                q.boite(
                    (-2.4 + j * 1.6, 0, s * (4.0 + i * 2.05)),
                    (1.52, 0.07, 1.95),
                    "cellule",
                    ch=0.01,
                    ar="metal",
                )
        for x in (-3.25, 0, 3.25):
            q.boite((x, 0.08, s * 8.1), (0.12, 0.18, 10.4), "clair", ch=0.02)
        w.pose()
        w.o.parent = o
        w.o.location = (5.2, 0, s * 2.8)
        b.ailes.append(w.o)
    b.lampe("AREA", (20.3, 0, 0), 500, (0.55, 0.32, 1), 3.0, (17, 0, 0))
    b.lampe("POINT", (-0.9, -1.6, 0), 90, (0.8, 0.9, 1), 0.3)
    return b


def pose_tel(o, p, axe=DIR, roulis=0.0):
    """place le télescope : son anneau en p, son œil vers axe"""
    x = Vector(axe).normalized()
    y = Vector((0, 1, 0))
    y = (y - x * y.dot(x)).normalized()
    z = x.cross(y)
    from mathutils import Matrix, Quaternion

    q = Matrix((x, y, z)).transposed().to_quaternion()
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Quaternion(x, roulis) @ q
    o.location = p


# ---------------------------------------------------------------- l'ensemble
def toile(cam_p, axe, D=900.0, fov=62.0, dec=(0, 0)):
    """la Terre : une toile tendue loin devant la caméra, calée sur sa position d'arrivée"""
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


def fabrique():
    kit.G = 9.0
    neuf()
    matieres()
    baies()
    croissant()
    L = LIEU
    gx = np.array([1.0, 0, 0])
    W2 = 10.0
    for i, k in enumerate(("T1", "T2", "T3", "C1", "C2", "C3", "P1", "P2", "P3")):
        caisson(k, seed=i)
        for s in (-1, 1):
            sas(f"S{k}{'g' if s < 0 else 'd'}", SEC[k], L[k] + gx * s * (W2 + 2.2), 2.7, seed=i * 2 + (s > 0))
    caisson("ANTI", 25, 17, 14, 14.5, 8.4, 3.4, seed=20)
    for i, k in enumerate(("N1", "N2", "N3")):
        sas(k, SEC[k], L[k], 3.7, 8.0, seed=40 + i)
    n = 0
    H0 = np.array([-58.6, 0, 0])

    def g_(nom, sec, a, c, ra, rc, **kw):
        nonlocal n
        d = (c - a) / np.linalg.norm(c - a)
        n += 1
        gaine(nom, sec, a + d * ra, c - d * rc, seed=n, **kw)

    for a, T_, b, sa, sb in (("HUB", "T", "N1", 8, 7), ("N1", "C", "N2", 6, 5), ("N2", "P", "N3", 4, 3)):
        for r in "123":
            A_ = H0 + np.array([0, 0, {"1": 6.0, "2": 0, "3": -6.0}[r]]) if a == "HUB" else L[a]
            g_(f"G{a}{T_}{r}", sa, A_, L[T_ + r] - gx * (W2 + 2.2), 0 if a == "HUB" else 3.5, 2.6)
            g_(f"G{T_}{r}{b}", sb, L[T_ + r] + gx * (W2 + 2.2), L[b], 2.6, 3.5)
    sas("SANTg", 1, L["ANTI"] - gx * 14.6, 3.1, seed=60)
    sas("SANTd", 1, L["ANTI"] + gx * 14.6, 3.1, seed=61)
    g_("GN3ANTI", 2, L["N3"], L["ANTI"] - gx * 14.6, 3.5, 3.0)
    g_("GCOL", 1, L["ANTI"] + gx * 14.6, L["OBS"], 3.0, 10.3, r=2.5, fen=False)
    coupole()
    t = telescope()
    pose_tel(t.o, PORT + DIR * 30)
    # le soleil rasant, et la clarté bleue de la Terre en dessous
    s = bpy.data.lights.new("soleil", "SUN")
    s.energy = 7.0
    s.angle = 0.01
    s.color = (1, 0.94, 0.86)
    o = bpy.data.objects.new("soleil", s)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = Vector((-0.78, 0.40, -0.48)).to_track_quat("-Z", "Y").to_euler()
    lampe("AREA", (0, 40, -120), 60000, (0.25, 0.52, 1), 200, (0, 0, 0), nom="clarte").visible_glossy = False
    im = bpy.data.images.load(T + "terre_large.exr")
    m, t, ou = noeuds("toile")
    e = t.nodes.new("ShaderNodeEmission")
    i = t.nodes.new("ShaderNodeTexImage")
    i.image = im
    e.name = "f_toile"
    lk(t, i.outputs[0], e.inputs[0])
    lk(t, e.outputs[0], ou.inputs[0])
    m.cycles.emission_sampling = "NONE"
    m.use_fake_user = True
    bpy.ops.wm.save_as_mainfile(filepath=FILM + "/station.blend", compress=False)
    print("faces", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))


if __name__ == "__main__":
    fabrique()
