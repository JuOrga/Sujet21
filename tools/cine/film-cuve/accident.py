"""Dehors : la station entière, le télescope qui vient s'amarrer à la coupole, et ce qui arrive ensuite.
Tout est fonction du temps : aucune simulation, chaque éclat a sa droite (dans le vide, rien ne freine)."""

from chemins import FILM
from base import *
import station as ST
from station import LIEU, DIR, LAT, PORT, RO, pose_tel
from mathutils import Vector, Matrix, Quaternion

v3 = lambda *a: np.array(a, float)
Y = v3(0, 1, 0)
OBS = LIEU["OBS"]


def pas(t, a, b):
    return lisse((t - a) / (b - a))


def souffle_mat():
    m = bpy.data.materials.get("souffle")
    if m:
        return m
    m, t, o = noeuds("souffle")
    N = t.nodes.new
    tc = N("ShaderNodeTexCoord")
    v = N("ShaderNodeVectorMath")
    v.operation = "LENGTH"
    lk(t, tc.outputs["Object"], v.inputs[0])
    r = N("ShaderNodeMapRange")
    r.inputs[1].default_value = 0
    r.inputs[2].default_value = 1
    r.inputs[3].default_value = 1
    r.inputs[4].default_value = 0
    lk(t, v.outputs["Value"], r.inputs[0])
    p = N("ShaderNodeMath")
    p.operation = "POWER"
    p.inputs[1].default_value = 2.4
    lk(t, r.outputs[0], p.inputs[0])
    n = N("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.7
    n.inputs["Detail"].default_value = 3
    i = N("ShaderNodeObjectInfo")
    ad = N("ShaderNodeVectorMath")
    lk(t, tc.outputs["Object"], ad.inputs[0])
    lk(t, i.outputs["Random"], ad.inputs[1])
    lk(t, ad.outputs[0], n.inputs[0])
    k = N("ShaderNodeMath")
    k.operation = "MULTIPLY"
    lk(t, p.outputs[0], k.inputs[0])
    lk(t, n.outputs[0], k.inputs[1])
    a = N("ShaderNodeMath")
    a.operation = "MULTIPLY"
    lk(t, k.outputs[0], a.inputs[0])
    lk(t, i.outputs["Alpha"], a.inputs[1])
    e = N("ShaderNodeEmission")
    lk(t, i.outputs["Color"], e.inputs[0])
    lk(t, a.outputs[0], e.inputs[1])
    tr = N("ShaderNodeBsdfTransparent")
    s = N("ShaderNodeAddShader")
    lk(t, e.outputs[0], s.inputs[0])
    lk(t, tr.outputs[0], s.inputs[1])
    lk(t, s.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


class Souffles:
    """des voiles de lumière qui s'ouvrent et s'effacent : gaz, givre soulevé, éclair"""

    def __init__(s, n):
        me = bpy.data.meshes.new("voile")
        a = np.linspace(0, 2 * np.pi, 20, endpoint=False)
        me.from_pydata(
            [(0, 0, 0)] + [(math.cos(x), math.sin(x), 0) for x in a],
            [],
            [(0, 1 + i, 1 + (i + 1) % 20) for i in range(20)],
        )
        me.materials.append(souffle_mat())
        s.o = []
        for i in range(n):
            o = bpy.data.objects.new(f"voile{i}", me)
            bpy.context.scene.collection.objects.link(o)
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
            o.hide_render = True
            s.o.append(o)
        s.i = 0

    def debut(s):
        s.i = 0
        [setattr(o, "hide_render", True) for o in s.o]

    def un(s, p, r, c, f, oe):
        if f <= 0.002 or s.i >= len(s.o):
            return
        o = s.o[s.i]
        s.i += 1
        o.hide_render = False
        o.location = p
        o.scale = (r, r, r)
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = (Vector(oe) - Vector(p)).to_track_quat("Z", "Y")
        o.color = (*c, f)

    def jet(s, p, d, tau, oe, L=6.0, r=1.2, c=(0.75, 0.88, 1), f=1.0, n=5, dur=1.0):
        """une bouffée : tau son âge"""
        if not 0 < tau < dur:
            return
        d = np.asarray(d, float)
        d = d / np.linalg.norm(d)
        g = 1 - (1 - tau / dur) ** 3
        for k in range(n):
            u = (k + 0.6) / n * g
            s.un(
                np.asarray(p, float) + d * L * u,
                r * (0.22 + 1.1 * u),
                c,
                f * (1 - tau / dur) ** 1.3 * (1.25 - u),
                oe,
            )


class Grains:
    """un essaim de petits solides : éclats de verre, paillettes de givre, étincelles"""

    def __init__(s, nom, p, v, t0, taille, mat, forme="eclat", graine=0, etire=0.0, vie=None, g=(0, 0, 0)):
        R = np.random.default_rng(graine)
        n = len(p)
        s.p, s.v, s.t0 = (
            np.asarray(p, float),
            np.asarray(v, float),
            np.broadcast_to(np.asarray(t0, float), (n,)).copy(),
        )
        s.a = np.broadcast_to(np.asarray(taille, float), (n,)).copy()
        s.n = n
        s.et = etire
        s.vie = None if vie is None else np.broadcast_to(np.asarray(vie, float), (n,)).copy()
        s.g = np.asarray(g, float)
        if forme == "eclat":
            k = 5
            th = np.sort(R.uniform(0, 2 * np.pi, (n, k)), 1)
            r = R.uniform(0.45, 1, (n, k))
            b = np.stack([r * np.cos(th), r * np.sin(th), np.full((n, k), 0.03)], -1)
            s.b = np.concatenate([b, b * [1, 1, -1]], 1)
            F = [[0, 1, 2, 3, 4], [9, 8, 7, 6, 5]] + [
                [i, i + 5, (i + 1) % 5 + 5, (i + 1) % 5] for i in range(5)
            ]
        elif forme == "tole":
            q = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-0.07, 0.07)], float)
            s.b = q[None] * np.stack([R.uniform(0.5, 1.2, n), R.uniform(0.25, 0.9, n), np.ones(n)], 1)[
                :, None
            ] + R.normal(0, 0.09, (n, 8, 3))
            F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
        else:
            s.b = np.broadcast_to(
                np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float),
                (n, 6, 3),
            ).copy()
            F = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]
        m = s.b.shape[1]
        FF = [[j + i * m for j in f] for i in range(n) for f in F]
        me = bpy.data.meshes.new(nom)
        me.from_pydata([(0, 0, -1e4)] * (n * m), [], FF)
        me.materials.append(bpy.data.materials[mat] if isinstance(mat, str) else mat)
        s.o = bpy.data.objects.new(nom, me)
        bpy.context.scene.collection.objects.link(s.o)
        ax = R.normal(size=(n, 3))
        s.ax = ax / np.linalg.norm(ax, axis=1)[:, None]
        s.w = R.uniform(-5, 5, n)
        s.ph = R.uniform(0, 6.28, n)

    def maj(s, t):
        T_ = t - s.t0
        ok = T_ > 0
        if s.vie is not None:
            ok &= T_ < s.vie
        P = s.p + s.v * T_[:, None] + 0.5 * s.g * (T_**2)[:, None]
        k = s.a * (1.0 if s.vie is None else np.clip(1 - T_ / s.vie, 0, 1) ** 0.5)
        if s.et:  # étincelle : un trait couché sur sa vitesse
            d = s.v + s.g * T_[:, None]
            d = d / (np.linalg.norm(d, axis=1)[:, None] + 1e-9)
            l = s.b @ v3(1, 0, 0)
            per = s.b - 0
            V = (
                P[:, None]
                + per * k[:, None, None] * 0.35
                + d[:, None] * (l * np.minimum(np.linalg.norm(s.v, axis=1) * s.et, 3.0)[:, None])[..., None]
            )
        else:
            a = s.ph + s.w * T_
            c, sn = np.cos(a)[:, None, None], np.sin(a)[:, None, None]
            x = s.ax[:, None]
            b = s.b
            V = (
                P[:, None]
                + (
                    b * c
                    + np.cross(np.broadcast_to(x, b.shape), b) * sn
                    + x * (b * x).sum(-1, keepdims=True) * (1 - c)
                )
                * k[:, None, None]
            )
        V = np.where(ok[:, None, None], V, -1e4)
        s.o.data.vertices.foreach_set("co", V.astype(np.float32).ravel())
        s.o.data.update()


class Dehors:
    """la station chargée, avec de quoi l'éteindre et la secouer section par section"""

    def __init__(s, cam, vers, fov=95, dec=(0, 150), voiles=0):
        bpy.ops.wm.open_mainfile(filepath=FILM + "/station.blend")
        s.sc = bpy.context.scene
        c = s.sc.cycles
        c.use_adaptive_sampling = False
        c.max_bounces = 3
        c.diffuse_bounces = 1
        c.glossy_bounces = 1
        c.transparent_max_bounces = 40
        s.mob = []
        s.toile = ST.toile(v3(*cam), v3(*vers) - v3(*cam), fov=fov, dec=dec)
        s.tel = bpy.data.objects["B_TEL"]
        s.M = [
            (
                m,
                m["sec"],
                m["f0"],
                next((n for n in m.node_tree.nodes if n.type == "EMISSION"), None)
                or next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"),
            )
            for m in bpy.data.materials
            if m.use_nodes and "sec" in m
        ]
        s.L = [(l, l["sec"], l["f0"]) for l in bpy.data.lights if "sec" in l]
        s.B = [
            (o, o["sec"], Vector(o.location), i)
            for i, o in enumerate(
                x
                for x in bpy.data.objects
                if x.name.startswith("B_") and not x.name.startswith(("B_TEL", "B_AILE"))
            )
        ]
        s.S = Souffles(voiles) if voiles else None

    def feu(s, sec, v):
        for m, k, f, n in s.M:
            if k == sec:
                n.inputs["Strength" if n.type == "EMISSION" else "Emission Strength"].default_value = f * v
        for l, k, f in s.L:
            if k == sec:
                l.energy = f * v

    def choc(s, t, arrive, amp=0.55):
        """arrive(sec) : l'instant où le choc atteint la section"""
        for o, k, p, i in s.B:
            x = t - arrive(k) - 0.02 * (i % 5)
            if x <= 0:
                o.location = p
                o.rotation_mode = "XYZ"
                o.rotation_euler = (0, 0, 0)
                continue
            e = math.exp(-2.6 * x) * amp
            g = np.random.default_rng(i)
            d = g.normal(size=3)
            d /= np.linalg.norm(d)
            o.location = (
                p
                + Vector((DIR * -0.9 + d * 0.5) * e * math.sin(17 * x + i))
                + Vector(d * 0.12 * min(1, x) * amp)
            )
            o.rotation_euler = tuple(
                g.normal(0, 0.022, 3) * amp * (math.sin(13 * x) * math.exp(-2.2 * x) + 0.35 * min(1, x))
            )


VACILLE = [0.15, 0.9, 0.05, 0.6, 0.0, 0.35, 0.0, 0.12]


def meurt(x, d=0.32):
    return 1.0 if x < 0 else (0.0 if x > d else VACILLE[int(x / d * 8) % 8])


def telescope(s, dist, lat=0.0, prof=0.0, tilt=0.0, incl=0.0, roulis=0.0):
    """dist : ce qui reste entre les deux anneaux ; tilt et incl : de combien il est de travers"""
    a = DIR * math.cos(tilt) * math.cos(incl) + LAT * math.sin(tilt) * math.cos(incl) + Y * math.sin(incl)
    pose_tel(s.tel, PORT + DIR * dist + LAT * lat + Y * prof, a, roulis)
    bpy.context.view_layer.update()
    return a


def tuyere(s, i, sens, tau, oe, f=1.0, L=5.0, dur=0.45):
    """une bouffée de la grappe i, vers -x (freine), +x, ou le côté"""
    t = math.pi / 4 + i * math.pi / 2
    d = v3(0, math.cos(t), math.sin(t))
    M = np.array(s.tel.matrix_world)[:3, :3]
    p = M @ (d * 3.6 + v3(3.4, 0, 0)) + np.array(s.tel.location)
    s.S.jet(
        p,
        M @ {"a": v3(-1, 0, 0), "c": d, "r": v3(1, 0, 0)}[sens],
        tau,
        oe,
        L,
        0.95,
        (0.70, 0.84, 1),
        0.95 * f,
        7,
        dur,
    )


def bouge(P, Q, R, u):
    return P * (1 - u) ** 2 + 2 * Q * u * (1 - u) + R * u * u


# ---------------------------------------------------------------- les plans
def e01():
    """La station, de la cuve à la coupole ; au bout, quelque chose arrive."""
    from plans import oeil

    A, B_, C = v3(-60, -25, -9), v3(-62, -100, 6), v3(-27, -190, 43)
    a, b = v3(-67, 0, 1), v3(19, 0, 5)
    s = Dehors(C, b, fov=100, dec=(0, 150), voiles=60)

    def maj(t):
        u = pas(t, -0.6, 8.6)
        q = bouge(A, B_, C, u)
        w = bouge(a, v3(-30, 0, 2), b, u)
        telescope(s, 45 - 2.4 * t, roulis=0.12 - 0.012 * t)
        s.S.debut()
        for t0, i, k in (
            (3.4, 0, "a"),
            (3.4, 2, "a"),
            (5.2, 1, "a"),
            (5.2, 3, "a"),
            (6.9, 0, "a"),
            (6.9, 2, "a"),
        ):
            tuyere(s, i, k, t - t0, q, 2.0, 9.0, 0.7)
        oeil(q, w, 25 + 2 * u)

    return s, maj, 8.0, 24


def e02():
    """L'approche finale, de profil. Les derniers mètres ; et il se met de travers."""
    from plans import oeil, main_libre

    C = PORT + DIR * 1.4 + v3(-4, -21, -1.0)
    W = PORT + DIR * 3.1
    s = Dehors(C, W, fov=90, dec=(60, 130), voiles=90)
    por = [n for m, k, f, n in s.M if m.name == "cyan_s0"]

    def maj(t):
        d = 10.5 - 1.62 * t + 0.02 * t * t
        k = pas(t, 3.1, 6.2)
        telescope(s, d, 0.95 * k, 0.25 * k, 0.10 * k, -0.03 * k, 0.10 - 0.05 * t / 6 + 0.16 * k)
        cl = 1 if t < 3.4 else (1.0 if int((t - 3.4) * 5) % 2 else 0.12)
        s.feu(0, 1.0)
        for n in por:
            n.inputs[0].default_value = (0.12, 0.72, 1, 1) if t < 3.4 else (1, 0.22, 0.04, 1)
            n.inputs[1].default_value = (3.6 if t < 3.4 else 9) * cl
        q = C + DIR * 0.35 * t + main_libre(t, 0.05)
        s.S.debut()
        for t0, i, z, f in (
            (0.6, 0, "a", 1),
            (0.6, 2, "a", 1),
            (2.0, 1, "a", 1),
            (2.0, 3, "a", 1),
            (3.3, 1, "c", 1.2),
            (3.75, 1, "c", 1.4),
            (4.1, 0, "c", 1.4),
            (4.4, 1, "c", 1.6),
            (4.65, 0, "a", 1.6),
            (4.7, 2, "a", 1.6),
            (4.95, 1, "c", 1.8),
            (5.2, 0, "c", 1.8),
            (5.25, 3, "a", 1.8),
            (5.5, 1, "a", 2),
            (5.55, 0, "a", 2),
            (5.6, 1, "c", 2),
        ):
            tuyere(s, i, z, t - t0, q, f, 5.0, 0.55)
        oeil(q, W + DIR * (0.6 - 0.12 * t), 27 + 0.5 * t)

    return s, maj, 6.0, 12


def eclats_dome(t0, n=420, graine=3):
    """le verre de la coupole, rompu depuis le point d'impact"""
    g = np.random.default_rng(graine)
    r = 9.0 * np.sqrt(g.random(n))
    a = g.uniform(0, 2 * np.pi, n)
    p = np.stack([r * np.cos(a), -2.2 - np.array([ST.fleche(x) for x in r]), r * np.sin(a)], 1)
    im = DIR * 7.4 + v3(0, -4, 0)
    d = np.linalg.norm(p - im, axis=1)
    dep = t0 + d / 34
    v = (
        (p - im) / (d[:, None] + 1.2) * g.uniform(2, 8, n)[:, None]
        + v3(0, -1, 0) * g.uniform(3, 12, n)[:, None] * np.exp(-d / 9)[:, None]
        + g.normal(0, 1.1, (n, 3))
    )
    return p + OBS, v, dep, np.minimum(g.pareto(2.6, n) * 0.30 + 0.16, 0.95)


def verre_eclat():
    m, t, o = noeuds("eclat")
    N = t.nodes.new
    g = N("ShaderNodeBsdfAnisotropic")
    g.inputs[0].default_value = (0.85, 0.88, 1, 1)
    g.inputs["Roughness"].default_value = 0.08
    d = N("ShaderNodeBsdfTransparent")
    d.inputs[0].default_value = (0.80, 0.76, 1, 1)
    f = N("ShaderNodeFresnel")
    f.inputs[0].default_value = 1.9
    x = N("ShaderNodeMixShader")
    lk(t, f.outputs[0], x.inputs[0])
    lk(t, d.outputs[0], x.inputs[1])
    lk(t, g.outputs[0], x.inputs[2])
    w = N("ShaderNodeBsdfDiffuse")
    w.inputs[0].default_value = (0.5, 0.52, 0.62, 1)
    y = N("ShaderNodeMixShader")
    y.inputs[0].default_value = 0.16
    lk(t, x.outputs[0], y.inputs[1])
    lk(t, w.outputs[0], y.inputs[2])
    lk(t, y.outputs[0], o.inputs[0])
    return m


def gerbe(n, p, d, ouv, vit, t0, graine, etale=0.3):
    g = np.random.default_rng(graine)
    d = np.asarray(d, float)
    d = d / np.linalg.norm(d)
    v = d + g.normal(0, ouv, (n, 3))
    v /= np.linalg.norm(v, axis=1)[:, None]
    return (
        np.asarray(p, float) + g.normal(0, etale, (n, 3)),
        v * (g.gamma(2.2, 0.45, n) * vit)[:, None],
        t0 + g.exponential(0.10, n),
    )


T1, T2 = 0.80, 1.95  # l'anneau heurte le port ; la queue enfonce la coupole


def trajet(t):
    """le télescope pendant le choc : dist, latéral, profondeur, tilt, inclinaison, roulis"""
    if t < T1:
        d = 2.05 - 2.30 * t
        return d, 0.95 + 0.10 * t, 0.25, 0.10, -0.03, 0.10
    x = t - T1
    u = min(1, x / (T2 - T1))
    w = max(0, t - T2)
    # il rebondit de travers, glisse le long du mât et couche sa queue dans le verre
    return (
        0.21 - 0.25 * x + (-7.9 * u**1.7) + 0.55 * w * math.exp(-w * 1.2),
        1.03 - 3.4 * u**1.2 + 1.1 * w * math.exp(-w * 0.8),
        0.25 - 4.4 * u**1.25 - 0.5 * w,
        0.10 + 0.62 * u**1.3 + 0.13 * w,
        -0.03 - 0.20 * u - 0.05 * w,
        0.10 + 0.5 * u + 0.22 * w,
    )


def casse_port(s, t):
    x = max(0, t - T1)
    o = bpy.data.objects["B_PORT"]
    o.rotation_mode = "AXIS_ANGLE"
    a = 0.50 * (1 - math.exp(-5 * x)) + 0.035 * math.sin(24 * x) * math.exp(-3 * x)
    o.rotation_axis_angle = (a if x else 0, 0, 1, 0)
    for i in range(3):
        o = bpy.data.objects[f"B_GUIDE{i}"]
        g = np.random.default_rng(60 + i)
        p = v3(*OBS) + DIR * RO
        if x > 0:
            v = DIR * g.uniform(1.0, 3.0) + LAT * g.uniform(-4, 5) + v3(0, -g.uniform(3, 7), 0)
            c = Vector(DIR * 8.5)
            w = Quaternion(Vector(g.normal(size=3)).normalized(), x * g.uniform(2, 5))
            o.rotation_mode = "QUATERNION"
            o.rotation_quaternion = w
            o.location = Vector(p + v * x) + c - w @ c


def casse_aile(s, t, t0):
    x = t - t0
    o = bpy.data.objects["B_AILE-1"]
    o.rotation_mode = "XYZ"
    if x > 0:
        o.location = (5.2 - 1.2 * x, -1.6 * x, -2.8 - 2.6 * x)
        o.rotation_euler = (0.55 * x, 0.9 * x + 0.5 * (1 - math.exp(-6 * x)), 0.35 * x)
    else:
        o.location = (5.2, 0, -2.8)
        o.rotation_euler = (0, 0, 0)


def ruine(s, plis=1.0):
    """après le choc : nervures enfoncées, verre absent"""
    bpy.data.objects["verre_obs"].hide_render = True
    o = bpy.data.objects["B_NERV"]
    me = o.data
    n = len(me.vertices)
    V = np.empty(n * 3, np.float32)
    me.vertices.foreach_get("co", V)
    return V.reshape(-1, 3).copy()


def enfonce(V, k):
    im = DIR * 7.0 + v3(0, -4.6, 0)
    d = np.linalg.norm(V - im, axis=1)
    w = np.exp(-((d / 4.6) ** 2)) * k
    g = np.sin(V[:, 0] * 2.1 + V[:, 2] * 1.7) * 0.35
    return V + np.stack([-DIR[0] * 2.2 * w + g * w, (4.3 + g) * w, -DIR[2] * 2.2 * w - g * w], 1)


def e03():
    """Le choc."""
    from plans import oeil, main_libre

    C = OBS + v3(-9, -37, -3.5)
    W = OBS + v3(7.5, 0, 8)
    s = Dehors(C, W, fov=95, dec=(40, 150), voiles=130)
    V0 = ruine(s)
    bpy.data.objects["verre_obs"].hide_render = False
    g = np.random.default_rng(12)
    verre_eclat()
    P1 = PORT + LAT * 0.4 + v3(0, -1.6, 0)
    P2 = OBS + DIR * 7.4 + v3(0, -6.5, 0)
    lueur("etincelle", (1, 0.50, 0.16), 30)
    J = []
    K = []
    Z = []
    for i, (n, t0, p, d, v) in enumerate(
        (
            (260, T1, P1, LAT * 0.8 - Y * 0.8, 13),
            (200, T1, P1, -LAT * 0.9 - Y * 0.7, 12),
            (140, T1 + 0.28, P1 - DIR * 2.5, -LAT - Y, 9),
            (150, T1 + 0.62, P1 - DIR * 5, -Y + DIR * 0.2, 9),
            (300, T2, P2, -Y + DIR * 0.4, 14),
            (180, T2 + 0.25, P2 - DIR * 2, -Y - LAT * 0.6, 9),
        )
    ):
        a, b, c = gerbe(n, p, d, 0.55, v, t0, 20 + i)
        J.append(a)
        K.append(b)
        Z.append(c)
    J, K, Z = map(np.concatenate, (J, K, Z))
    E = [
        Grains(
            "etincelles",
            J,
            K,
            Z,
            0.10,
            "etincelle",
            "grain",
            1,
            etire=0.022,
            vie=g.uniform(0.25, 1.3, len(J)),
        )
    ]
    p, v, d, a = eclats_dome(T2)
    E.append(Grains("verre", p, v, d, a, "eclat", "eclat", 2))
    a, b, c = gerbe(70, P1, -Y + LAT * 0.2, 0.8, 5, T1, 40, 0.8)
    E.append(Grains("toles1", a, b, c, g.uniform(0.12, 0.55, 70), "clair", "tole", 3))
    a, b, c = gerbe(90, P2, -Y + DIR * 0.2, 0.8, 6, T2, 41, 1.6)
    E.append(Grains("toles2", a, b, c, g.uniform(0.12, 0.7, 90), "acier", "tole", 4))
    a, b, c = gerbe(60, P1, -Y + DIR * 0.6, 0.8, 5, T1 + 0.05, 43, 0.8)
    E.append(Grains("or", a, b, c, g.uniform(0.1, 0.4, 60), "or", "tole", 6))
    n = 2600
    a, b, c = gerbe(n, P2 - DIR * 2, -Y, 0.55, 7, T2, 42, 2.0)
    c = c + g.uniform(0, 2.2, n)
    E.append(Grains("givre", a, b, c, g.uniform(0.02, 0.055, n), "givre", "grain", 5))
    fl = lampe("POINT", tuple(P1 + v3(0, -1.5, 0)), 0, (1, 0.72, 0.42), 0.6, nom="eclair")
    f2 = lampe("POINT", tuple(P2 + v3(0, -2.0, 0)), 0, (0.85, 0.80, 1), 0.8, nom="eclair2")

    def maj(t):
        telescope(s, *trajet(t))
        casse_port(s, t)
        casse_aile(s, t, T2 + 0.12)
        s.choc(t, lambda k: T2 + 0.07 * k if k else T2, 0.75)
        casse_port(s, t) if t > T1 else None
        k = 1 - math.exp(-7 * max(0, t - T2))
        V = enfonce(V0, k)
        o = bpy.data.objects["B_NERV"]
        o.data.vertices.foreach_set("co", V.astype(np.float32).ravel())
        o.data.update()
        bpy.data.objects["verre_obs"].hide_render = bool(t >= T2)
        [e.maj(t) for e in E]
        x = t - T2
        v = (
            1.0
            if t < T1
            else (
                1 - 0.55 * math.exp(-9 * (t - T1)) * (int(t * 24) % 2)
                if x < 0
                else (float(VACILLE[int(x * 13) % 8]) if x < 1.5 else 0.10 * (int(x * 9) % 3 == 0))
            )
        )
        s.feu(0, v)
        s.feu(1, 1.0 if x < 0.55 else meurt(x - 0.55, 0.6))
        for m, k_, f, n_ in s.M:
            if m.name == "cyan_s0":
                n_.inputs[0].default_value = (1, 0.22, 0.04, 1)
        fl.data.energy = 26000 * (math.exp(-13 * (t - T1)) if t > T1 else 0)
        f2.data.energy = 42000 * (math.exp(-9 * x) if x > 0 else 0)
        sec_ = 0.9 * math.exp(-4.5 * max(0, t - T1)) * (t > T1) + 1.5 * math.exp(-2.4 * max(0, x)) * (x > 0)
        q = (
            C
            + v3(1.6, -1.2, 0.3) * t * 0.6
            + v3(math.sin(t * 61) + 0.6 * math.sin(t * 37), 0, math.sin(t * 53 + 1) + 0.5 * math.sin(t * 41))
            * 0.13
            * sec_
        )
        s.S.debut()
        for t0, i, z in (
            (0.0, 0, "a"),
            (0.05, 2, "a"),
            (0.15, 1, "a"),
            (0.3, 3, "a"),
            (0.35, 0, "c"),
            (0.5, 1, "c"),
            (1.2, 0, "c"),
            (1.5, 1, "r"),
        ):
            tuyere(s, i, z, t - t0, q, 2.4, 5.5, 0.6)
        s.S.un(P1 + v3(0, -1, 0), 5.5, (1, 0.78, 0.5), 7 * math.exp(-15 * (t - T1)) * (t >= T1), q)
        s.S.un(P2 + v3(0, -2, 0), 9.0, (0.85, 0.82, 1), 6 * math.exp(-10 * x) * (x >= 0), q)
        for j in range(16):  # l'air de la coupole qui s'échappe
            r = np.random.default_rng(80 + j)
            s.S.jet(
                P2 - DIR * r.uniform(0, 4) + LAT * r.uniform(-3, 3),
                -Y * 1.0 + DIR * r.uniform(-0.5, 0.7) + LAT * r.uniform(-0.7, 0.7),
                x - r.uniform(0, 0.5),
                q,
                r.uniform(9, 17),
                r.uniform(1.8, 3.2),
                (0.62, 0.60, 1),
                0.55,
                5,
                r.uniform(1.4, 3.0),
            )
        for j in range(4):
            s.S.jet(
                OBS - v3(10.8, 0, 0) + v3(0, -2.2, (j - 1.5) * 1.2),
                v3(-0.25, -1, (j - 1.5) * 0.5),
                x - 0.35 - 0.05 * j,
                q,
                8,
                1.3,
                (0.75, 0.88, 1),
                1.0,
                5,
                2.0,
            )
        oeil(q, W + v3(0.5, 0, -1.6) * pas(t, T1, T2 + 0.6), 27, roulis=0.012 * sec_ * math.sin(t * 47))

    return s, maj, 5.0, 24


ARR = lambda k: (
    1.00 + (8 - (8 - k)) * 0.46
)  # l'instant où le choc atteint la section k, comptée depuis la coupole


def e04():
    """Le choc remonte la station, module après module, jusqu'à la cuve."""
    from plans import oeil, main_libre

    C, W = v3(-98, -47, 15), v3(8, 0, 1)
    s = Dehors(C, W - v3(0, -10, 0), fov=95, dec=(0, 170), voiles=260)
    V0 = ruine(s)
    o = bpy.data.objects["B_NERV"]
    o.data.vertices.foreach_set("co", enfonce(V0, 1.0).astype(np.float32).ravel())
    o.data.update()
    casse_port(s, 3.0)
    casse_aile(s, 4.0, T2)
    g = np.random.default_rng(4)
    G_ = [
        (o_, o_["sec"])
        for o_ in bpy.data.objects
        if o_.name.startswith(("B_G", "B_S", "B_N")) and "GUIDE" not in o_.name and "NERV" not in o_.name
    ]
    pts = []
    for i, (o_, k) in enumerate(G_):
        if g.random() < 0.62 and k:
            pts.append(
                (
                    np.array(o_.location) + v3(0, -1.8, 0),
                    v3(g.normal(0, 0.5), -1, g.normal(0, 0.7)),
                    ARR(k) + g.uniform(0, 0.12),
                    k,
                )
            )
    pts += [
        (v3(-61, -3.2, z), v3(0.5, -1, q), ARR(7.7) + 0.05 * i, 8)
        for i, (z, q) in enumerate(((7.4, 0.8), (-7.4, -0.8), (8.6, 0.2)))
    ]
    lueur("etincelle", (1, 0.50, 0.16), 30)
    A_ = [gerbe(70, p, d, 0.6, 11 + 1.2 * (8 - k), t0, 100 + i) for i, (p, d, t0, k) in enumerate(pts)]
    J, K, Z = [np.concatenate(x) for x in zip(*A_)]
    E = [
        Grains(
            "etincelles",
            J,
            K,
            Z,
            np.repeat([0.10 + 0.035 * (8 - k) for *_, k in pts], 70),
            "etincelle",
            "grain",
            1,
            etire=0.026,
            vie=g.uniform(0.2, 1.0, len(J)),
        )
    ]
    A_ = [
        (lambda q: (q[0], q[1], q[2] + g.uniform(0, 1.6, 150)))(gerbe(150, p, d, 0.33, 9, t0, 300 + i, 0.4))
        for i, (p, d, t0, k) in enumerate(pts)
    ]
    J, K, Z = [np.concatenate(x) for x in zip(*A_)]
    E.append(Grains("givre", J, K, Z, g.uniform(0.03, 0.09, len(J)), "givre", "grain", 5))
    A_ = [gerbe(9, p, d, 0.7, 5, t0, 500 + i, 0.6) for i, (p, d, t0, k) in enumerate(pts)]
    J, K, Z = [np.concatenate(x) for x in zip(*A_)]
    E.append(Grains("toles", J, K, Z, g.uniform(0.12, 0.5, len(J)), "clair", "tole", 7))
    fl = lampe("POINT", (80, -10, 8), 0, (0.85, 0.8, 1), 1.0, nom="eclair")

    def maj(t):
        telescope(s, *trajet(T2 + 0.9 + t * 0.35))
        s.choc(t, ARR, 0.8)
        [e.maj(t) for e in E]
        casse_port(s, 3.0)
        for k in range(9):
            s.feu(
                k,
                (0.12 * (int(t * 7) % 4 == 0) if k == 0 else meurt(t - ARR(k) - 0.08, 0.42))
                if k < 8
                else (
                    1.0
                    if t < ARR(8)
                    else [0.3, 1, 0.15, 0.8, 0.05, 0.5, 0.9, 0.1, 0.35, 0.0, 0.2, 0.0, 0.0][
                        min(12, int((t - ARR(8)) * 12))
                    ]
                ),
            )
        fl.data.energy = 60000 * math.exp(-5 * max(0, t - 0.1)) * (t > 0.1)
        h = 1.6 * math.exp(-3 * max(0, t - ARR(7.6))) * (t > ARR(7.6)) + 0.25 * math.exp(-3 * abs(t - ARR(5)))
        q = (
            C
            + v3(1.0, 0.5, -0.5) * t * 0.5
            + main_libre(t, 0.05)
            + v3(math.sin(t * 59), math.sin(t * 43), math.sin(t * 51 + 1)) * 0.12 * h
        )
        s.S.debut()
        s.S.un(v3(88, -9, 6), 15, (0.85, 0.82, 1), 4 * math.exp(-5 * max(0, t - 0.1)) * (t > 0.1), q)
        for i, (p, d, t0, k) in enumerate(pts):
            s.S.jet(p, d, t - t0, q, 9 + 0.8 * (8 - k), 1.5 + 0.2 * (8 - k), (0.70, 0.86, 1), 0.8, 5, 1.7)
            # un éclair : un point brûlant et un halo à peine visible (un seul voile large faisait une boule de lampe)
            if t > t0:
                s.S.un(
                    p + v3(0, -1.5, 0), 1.0 + 0.16 * (8 - k), (1, 0.80, 0.55), 9 * math.exp(-15 * (t - t0)), q
                )
                s.S.un(
                    p + v3(0, -1.7, 0),
                    6.0 + 0.8 * (8 - k),
                    (1, 0.66, 0.34),
                    0.42 * math.exp(-6 * (t - t0)),
                    q,
                )
        oeil(q, W + v3(-14, 0, 1.0) * pas(t, 1.0, 5.6), 25, roulis=0.014 * h * math.sin(t * 45))

    return s, maj, 5.6, 24


def e05():
    """Dans le laboratoire : le sol se dérobe, la main est arrachée de la vitre."""
    import plans as P_

    s = P_.Labo(homme=True, bulle=40)
    k = s.sc.cycles
    lueur("etincelle", (1, 0.55, 0.2), 24)
    g = np.random.default_rng(6)
    n = 620
    x = 0.42
    p = np.where(g.random(n)[:, None] < 0.55, v3(-0.75, -1.75, 3.55), v3(-2.3, 0.4, 3.7)) + g.normal(
        0, 0.05, (n, 3)
    )
    v = np.stack([g.normal(0, 1.1, n), g.normal(-0.3, 0.9, n), g.uniform(-1.5, 1.2, n)], 1)
    E = Grains(
        "etincelles",
        p,
        v,
        x + g.exponential(0.22, n) + 0.05,
        0.016,
        "etincelle",
        "grain",
        1,
        etire=0.022,
        vie=g.uniform(0.4, 1.1, n),
        g=(0, 0, -6.5),
    )
    ec_ = lampe("POINT", (-0.75, -1.75, 3.3), 0, (1, 0.6, 0.28), 0.15, nom="gerbe")

    def maj(t):
        r = pas(t, x - 0.02, x + 0.42)
        z = max(0, t - x)
        c = (
            1.0
            if t < x + 0.10
            else [0.15, 1, 0.3, 1, 0.1, 0.9, 0.5, 1, 0.05, 0.8, 0.2, 0.6, 0.9, 0.1, 0.0, 0.5, 0.0, 0.0][
                min(17, int((t - x - 0.10) * 11))
            ]
        )
        s.feux(A=0.30 * (0.22 + 0.78 * c), C=c, E=1.4 * c, ec=0.15 + 0.85 * c)
        [setattr(l.data, "energy", e * (0.25 + 0.75 * c)) for l, e in zip(s.fill, (75, 70))]
        ec_.data.energy = 90 * math.exp(-3.2 * z) * (z > 0) * (0.6 + 0.4 * math.sin(t * 70))
        E.maj(t)
        rec = pas(t, x, x + 0.30)
        b = 0.30 * pas(t, x + 0.05, x + 0.75) - 0.10 * pas(t, x + 0.9, x + 1.7)
        s.homme(
            1.0,
            (0.10 - 0.05 * r, -1.60 - 0.46 * pas(t, x + 0.03, x + 0.85), 0.34),
            cap=0.16 * r,
            penche=-0.10 * r,
            recul=rec,
            bascule=b,
        )
        # l'eau garde son élan quand la cuve, elle, est chassée de côté
        e = math.exp(-1.5 * z) * (z > 0)
        cx = v3(
            0.30 * math.sin(5.2 * z) * e,
            -0.33 + 0.30 * pas(t, x, x + 0.35) - 0.16 * math.sin(4.6 * z) * e * (z > 0.35),
            2.15 + 0.16 * math.sin(6.1 * z) * e,
        )
        s.volume(
            cx,
            t + 49,
            0.045 + 0.13 * pas(t, x, x + 0.4),
            1.2 + 2.2 * r,
            bosse=(
                (0.22 * (1 - r) + 0.9 * r, -1 + 0.7 * r, -0.06 + 0.5 * r),
                0.34 * (1 - r) + 0.26 * r * abs(math.sin(4 * z)),
                0.34,
            ),
        )
        h = 1.7 * math.exp(-2.6 * z) * (z > 0)
        P_.oeil(
            v3(1.75, -2.75, 2.22)
            + P_.main_libre(t, 0.008)
            + v3(math.sin(t * 57) + 0.5 * math.sin(t * 33), 0, math.sin(t * 49 + 1)) * 0.035 * h,
            v3(0.02 + 0.10 * r, -1.24 - 0.16 * r, 2.00),
            27,
            2.8,
            v3(0.15, -1.4, 2.05),
            roulis=0.03 * h * math.sin(t * 41),
        )

    return s, maj, 2.4, 24
