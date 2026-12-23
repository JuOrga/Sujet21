"""Les plans du film. Chaque plan prépare son décor et rend une fonction du temps ; tout le reste est commun.
python plans.py <brouillon|final> <plan> [début:fin:pas] [part/parts]   — les images déjà faites sont sautées"""

from chemins import FILM
from scene import *
import homme as H, verre_casse as VC, breche
from apercu import pose_maille
from mathutils import Vector

S = FILM + "/sim/"
L2 = lambda a, b, t: a + (b - a) * min(1, max(0, t))
v3 = lambda *a: np.array(a, float)


def pas(t, a, b):
    return lisse((t - a) / (b - a))


class Labo:
    def __init__(s, homme=False, volume=True, perce=False, bulle=0):
        s.sc = ouvre(8)
        s.k = bpy.data.collections["recoit"]
        s.mob = []
        s.verre = bpy.data.objects["verre"]
        s.g = Goutte()
        if perce:
            s.verre.hide_render = True
            VC.vitre_percee(bpy.data.materials["verre"])
        if os.path.exists(T + "fond_couloir.exr"):
            m, t, ou = noeuds("fond")
            x = t.nodes.new("ShaderNodeTexImage")
            x.image = bpy.data.images.load(T + "fond_couloir.exr")
            e = t.nodes.new("ShaderNodeEmission")
            e.inputs[1].default_value = 1.0
            e.name = "f_fond"
            lk(t, x.outputs[0], e.inputs[0])
            lk(t, e.outputs[0], ou.inputs[0])
            m.cycles.emission_sampling = "NONE"
            s.fond = plan_uv("fond", (0, 7.4, 1.4), (1.6, 0, 0), (0, 0, 1.6), m)
        s.eau = s.g.objet("volume", eau(dens=0.7, emi=0.10))
        s.n = noyau()
        s.f0 = [
            (m, m.node_tree.nodes["f_noyau"].inputs[1].default_value)
            for m in [a.data.materials[0] for a in s.n]
        ]
        s.b = bulles("bulles", bulle, 0.45, mat=verre("air", (1, 1, 1), 0, 1 / 1.33)) if bulle else None
        s.mob += [s.eau] + s.n + ([s.b] if bulle else [])
        s.lum = lampe("POINT", (0, -0.3, 2.25), 50, (0.25, 0.75, 1), 0.3)
        s.fill = [
            lampe("POINT", (-2.2, -3.4, 4.4), 40, (1, 0.62, 0.3), 0.25),
            lampe("POINT", (2.4, -2.6, 4.2), 45, (0.6, 0.85, 1), 0.25),
        ]
        s.peau = bpy.data.collections.new("peau")
        s.sc.collection.children.link(s.peau)
        for l in [s.lum] + s.fill:
            l.light_linking.receiver_collection = s.peau
        s.H = None
        s.voyant = None
        if homme:
            h, c = H.objet()
            s.H = (h, c)
            s.Ho = [h, c, c.children[0]] + [bpy.data.objects["homme_poignet" + q] for q in "RL"]
            [s.peau.objects.link(x) for x in s.Ho]
            s.mob += s.Ho[1:2] + s.Ho[3:]
        s.E0 = {
            m: next(
                x for x in bpy.data.materials[m].node_tree.nodes if x.type in ("EMISSION", "BSDF_PRINCIPLED")
            )
            for m in ("ambre", "cyan", "blanc", "rouge", "ecran", "m_haut", "m_bas")
        }
        s.e0 = {
            m: n.inputs["Strength" if n.type == "EMISSION" else "Emission Strength"].default_value
            for m, n in s.E0.items()
        }

    def feux(s, A=0.30, C=1.0, E=1.4, R=0.0, th=0.0, ec=1.0, br=0.022, cb=(0.018, 0.055, 0.08), vol=0.0):
        """A salle, C cuve allumée, E couloir, R gyrophare et son angle, ec écrans et voyants, vol lueur portée par le volume"""
        w = [max(0, math.cos(th - 2 * math.pi * k / 3)) ** 2 * R for k in range(3)]
        etat(A=A, C=3.5 * C, E=E, R0=w[0], R1=w[1], R2=w[2])
        for m, n in s.E0.items():
            n.inputs["Strength" if n.type == "EMISSION" else "Emission Strength"].default_value = s.e0[m] * (
                C if m in ("m_haut", "m_bas") else ec
            )
        bpy.data.materials["colonne"].node_tree.nodes["f_colonne"].inputs[1].default_value = 0.012 * C
        s.fond.data.materials[0].node_tree.nodes["f_fond"].inputs[1].default_value = (
            min(1, max(0.07, E / 1.4)) if hasattr(s, "fond") else 0
        )
        regle("f_vol", vol)
        ambiance(br, cb)

    def volume(s, c, t=0.0, ampl=0.05, w0=1.2, etire=(1, 1, 1), bosse=None, coeur=1.0, R=1.0, rot=None):
        V = s.g.forme(t, ampl, w0, etire=etire) * R
        if bosse:
            d, b, l = bosse
            d = np.asarray(d, float)
            d /= np.linalg.norm(d)
            u = s.g.D @ d
            V = V + d * (b * np.exp(-(np.arccos(np.clip(u, -1, 1)) ** 2) / l))[:, None]
        s.eau.data.vertices.foreach_set("co", V.astype(np.float32).ravel())
        s.eau.data.update()
        s.eau.location = c
        s.coeur(c, coeur, R)
        if s.b:
            s.b.location = c
            s.b.rotation_euler = (t * 0.05, t * 0.03, t * 0.08)
        regle("pos_vol", c)
        s.lum.location = c

    def coeur(s, c, f, R=1.0):
        for a in s.n:
            a.location = c
            a.scale = (R,) * 3
            a.hide_render = bool(f < 0.004)
        for m, f0 in s.f0:
            m.node_tree.nodes["f_noyau"].inputs[1].default_value = f0 * f

    def teinte(s, k):
        next(n for n in s.eau.data.materials[0].node_tree.nodes if n.type == "EMISSION").inputs[
            1
        ].default_value = k

    def maille(s, f, c=(0, 0, 0)):
        pose_maille(s.eau, f)
        s.eau.location = c

    def homme(s, leve, pos=(0.12, -1.66, 0.34), cap=0.0, penche=0.0):
        """leve : 0 bras le long du corps, 1 main à plat sur la vitre"""
        a, b, m = v3(-3.0, 0.6, 1.3), v3(-1.9, 5.2, 3.6), v3(-1.35, 6.9, 5.0)
        u = leve
        p = a * (1 - u) ** 2 + 2 * b * u * (1 - u) + m * u * u
        d = v3(0, -0.6, 1) * (1 - u) + v3(0.05, 1, 0.12) * u
        q = v3(1, 0, 0) * (1 - u) ** 2 + v3(0, 0, 1) * u
        rot = H.bras(p, (-1, -1, 0), "R", (d, q + 1e-3))
        rot.update(H.bras((3.2, 0.4, 1.6), (1, 0, -1), "L"))
        H.place(s.H[0], s.H[1], rot, np.asarray(pos, float), cap, penche)

    def cache(s, *o, oui=True):
        for x in o:
            x.hide_render = bool(oui)


cam = None


def oeil(p, v, mm=30, f=None, mise=None, roulis=0.0):
    global cam
    if cam is None or cam.name not in bpy.data.objects:
        cam = camera(p, v, mm, f or 5.6, 1.0)
    vise(cam, p, v, roulis)
    d = cam.data
    d.lens = mm
    d.dof.use_dof = bool(f)
    if f:
        d.dof.aperture_fstop = f
        d.dof.focus_distance = np.linalg.norm(
            np.asarray(mise if mise is not None else v, float) - np.asarray(p, float)
        )


def main_libre(t, a=0.012):
    return (
        v3(
            math.sin(t * 0.9) + 0.4 * math.sin(t * 2.3 + 1),
            0.6 * math.sin(t * 0.7 + 2),
            0.8 * math.sin(t * 1.1 + 0.5) + 0.3 * math.sin(t * 2.9),
        )
        * a
    )


# ---------------------------------------------------------------- les plans
def cam_aube(t, C):
    k = pas(t, 0, 10)
    return C + v3(0.10 + 0.10 * k, -1.32 - 0.55 * pas(t, 5, 11), 0.10 - 0.16 * k)


def couronne(C, eaux):
    """la lumière de l'aube : derrière la boule, un secteur de couronne qu'on ne voit que par son reflet rasant, donc en croissant"""
    m, t, o = noeuds("aube")
    N = t.nodes.new
    tc = N("ShaderNodeTexCoord")
    sp = N("ShaderNodeSeparateXYZ")
    lk(t, tc.outputs["Object"], sp.inputs[0])

    def M(op, a, b=0.0, nm=None):
        n = N("ShaderNodeMath")
        n.operation = op
        for i, x in enumerate((a, b)):
            if hasattr(x, "type"):
                lk(t, x, n.inputs[i])
            else:
                n.inputs[i].default_value = x
        if nm:
            n.name = nm
        return n.outputs[0]

    x, y = sp.outputs[0], sp.outputs[1]
    r = M("SQRT", M("ADD", M("MULTIPLY", x, x), M("MULTIPLY", y, y)))
    az = M("ARCTAN2", y, x)
    d = M("SUBTRACT", az, 2.4, "centre")
    q = M("DIVIDE", d, 0.5, "largeur")
    ga = M("EXPONENT", M("MULTIPLY", M("MULTIPLY", q, q), -1.0))
    ra = M("EXPONENT", M("MULTIPLY", r, -2.6))
    f = M("MULTIPLY", M("MULTIPLY", ga, ra), 1.0, "force")
    cr = N("ShaderNodeValToRGB")
    e = cr.color_ramp.elements
    e[0].color = (0.10, 0.34, 1, 1)
    e[1].color = (1, 0.90, 0.74, 1)
    e[0].position = 0.12
    e[1].position = 0.93
    lk(t, ga, cr.inputs[0])
    em = N("ShaderNodeEmission")
    lk(t, cr.outputs[0], em.inputs[0])
    lk(t, f, em.inputs[1])
    lk(t, em.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    p = plan_uv("aube", (0, 0, 0), (3.2, 0, 0), (0, 3.2, 0), m)
    p.visible_camera = p.visible_transmission = p.visible_diffuse = p.visible_shadow = False
    m.cycles.emission_sampling = "FRONT_BACK"
    k_ = bpy.data.collections.new("aube_recoit")
    bpy.context.scene.collection.children.link(k_)
    p.light_linking.receiver_collection = k_
    [k_.objects.link(o_) for o_ in eaux]

    def f_(c, l, k, C, oe):
        n = t.nodes
        n["centre"].inputs[1].default_value = c
        n["largeur"].inputs[1].default_value = l
        n["force"].inputs[1].default_value = k * 170
        ax = Vector(C) - Vector(oe)
        ax.normalize()
        p.location = Vector(C) + ax * 2.2
        p.rotation_mode = "QUATERNION"
        p.rotation_quaternion = ax.to_track_quat("-Z", "Y")

    return f_


def p01():
    """L'aube. On croit voir une planète ; c'est de l'eau."""
    s = Labo(bulle=70)
    s.fond.location.y += 0
    s.cache(s.verre, *[o for o in bpy.data.objects if o.name.startswith("pv")])
    C = v3(0, 0, 2.5)
    aube = couronne(C, [s.eau])
    a = next(n for n in s.eau.data.materials[0].node_tree.nodes if n.type == "VOLUME_ABSORPTION")
    em = next(n for n in s.eau.data.materials[0].node_tree.nodes if n.type == "EMISSION")

    def maj(t):
        r = pas(t, 6.6, 10.0)
        aube(
            2.55 - 0.45 * pas(t, 0, 7),
            0.18 + 0.95 * pas(t, 0.5, 6.0),
            1.6 * pas(t, 0.4, 3.5) * (1 - 0.85 * r),
            C,
            cam_aube(t, C),
        )
        a.inputs[1].default_value = 9 * (1 - r) ** 2 + 0.7
        em.inputs[1].default_value = 0.10 * r
        s.cache(bpy.data.objects["decor"], s.fond, oui=r < 0.01)
        s.volume(C, t, 0.006 + 0.05 * pas(t, 5.6, 8.5), 1.5, coeur=r**2)
        s.b.hide_render = r < 0.02
        s.feux(A=0.30 * r, C=r**1.5, E=1.4 * r, ec=r**1.3 + 1e-4, cb=(0.018 * r, 0.055 * r, 0.08 * r))
        oeil(cam_aube(t, C), C + v3(-0.10 * (1 - r), 0, 0.20 * (1 - r)), 46, 2.8, C + v3(0, -0.46, 0.2))

    return s, maj, 10.0, 12


def p02():
    """Le laboratoire. Travelling arrière : la cuve, puis quelqu'un."""
    s = Labo(homme=True, bulle=70)
    s.feux()

    def maj(t):
        u = lisse(t / 8.6)
        p = v3(0.9, -2.4, 2.75) * (1 - u) + v3(2.35, -4.35, 1.55) * u
        s.volume(v3(0, 0.0, 2.45), t + 10, 0.05)
        s.homme(0.0, (-0.25, -2.05, 0.34))
        oeil(
            p + main_libre(t),
            v3(0, 0, 2.55) * (1 - u) + v3(-0.25, -0.6, 2.25) * u,
            28 - 4 * u,
            2.4,
            v3(0, -0.4, 2.4),
        )

    return s, maj, 8.0, 12


def p03():
    """Il lève la main."""
    s = Labo(homme=True, bulle=70)
    s.feux()

    def maj(t):
        u = lisse(t / 5.5)
        l = pas(t, 0.6, 3.6)
        s.volume(
            v3(0, -0.04 - 0.10 * pas(t, 2.2, 5), 2.42 - 0.14 * u),
            t + 30,
            0.05,
            bosse=((0, -1, -0.25), 0.10 * pas(t, 3, 5.2), 0.35),
        )
        s.homme(l)
        oeil(
            v3(0.95, -3.35, 2.55) * (1 - u) + v3(0.70, -2.95, 2.42) * u + main_libre(t),
            (0, -0.6, 2.18),
            30,
            2.6,
            v3(0, -1.1, 2.1),
        )

    return s, maj, 5.0, 12


def p04():
    """La visière : pas de visage, le volume dedans."""
    s = Labo(homme=True, bulle=0)
    s.feux()

    def maj(t):
        u = t / 3.5
        s.homme(1.0, penche=-0.03 * u)
        s.volume(v3(0, -0.16 - 0.06 * u, 2.27), t + 40, 0.05, bosse=((0, -1, -0.25), 0.10 + 0.10 * u, 0.35))
        oeil(
            v3(-0.98 + 0.10 * u, -0.99 - 0.02 * u, 2.12) + main_libre(t, 0.006),
            (0.05 - 0.02 * u, -1.54, 2.03),
            54 + 5 * u,
            2.2,
            v3(0.0, -1.45, 2.05),
        )

    return s, maj, 3.0, 12


def p05():
    """Le volume vient à la main. Puis la lumière cligne."""
    s = Labo(homme=True, bulle=40)

    def maj(t):
        u = pas(t, 0, 4.2)
        cl = (
            0
            if t < 4.35
            else [1, 0.15, 0.9, 0.05, 0.6, 0.0, 0.0, 0.25, 0, 0, 0, 0, 0][min(12, int((t - 4.35) * 12))]
        )
        c = 1 if t < 4.35 else cl
        rec = pas(t, 4.75, 5.5)
        s.feux(A=0.30 * (0.25 + 0.75 * c), C=c, E=1.4 * c, R=0, ec=0.15 + 0.85 * c)
        [setattr(l.data, "energy", e * (0.12 + 0.88 * c)) for l, e in zip(s.fill, (40, 45))]
        s.homme(1 - 0.35 * rec, (0.12, -1.66 - 0.12 * rec, 0.34))
        s.volume(
            v3(0, -0.18 - 0.14 * u, 2.25 - 0.10 * u),
            t + 45,
            0.045 + 0.05 * rec,
            bosse=((0, -1, -0.10), 0.10 + 0.24 * u - 0.12 * rec, 0.34),
        )
        s.lum.data.energy = 240
        oeil(
            v3(-0.80 + 0.08 * u, -1.42, 2.32) + main_libre(t, 0.006),
            v3(-0.02, -1.03, 2.06),
            38,
            2.2,
            v3(0, -1.09, 2.06),
        )

    return s, maj, 5.5, 12


def p06():
    """Dehors. La station s'éteint, section par section, sans un bruit."""
    import dehors as D

    bpy.ops.wm.open_mainfile(filepath=FILM + "/dehors.blend")
    sc = bpy.context.scene
    c = sc.cycles
    c.samples = 12
    c.use_adaptive_sampling = False
    c.max_bounces = 3
    c.diffuse_bounces = 1
    c.glossy_bounces = 1
    P, V = v3(-38, -46, 13), v3(6, 0, 1)
    T_ = D.toile(P, V - P, fov=95, dec=(0, 190))
    ordre = [4, 3, 5, 2, 6, 1, 7, 0, 8]
    e0 = {o.name: o.data.energy for o in sc.objects if o.type == "LIGHT" and o.name.startswith("S")}

    class X:
        mob = []

    X.sc = sc

    def maj(t):
        for k, i in enumerate(ordre):
            t0 = 2.6 + k * 0.36
            v = (
                1.0
                if t < t0
                else (0.0 if t > t0 + 0.30 else [0.1, 0.9, 0.0, 0.35][int((t - t0) / 0.075) % 4])
            )
            for m in ("ambre", "blanc"):
                q = bpy.data.materials.get(f"{m}_{i}")
                if q:
                    next(n for n in q.node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = (
                        16 * v
                    )
            for n, e in e0.items():
                if n.startswith(f"S{i}_"):
                    bpy.data.objects[n].data.energy = e * v
        for m in ("ambre", "blanc", "cyan", "rouge"):
            if m in bpy.data.materials:
                next(n for n in bpy.data.materials[m].node_tree.nodes if n.type == "EMISSION").inputs[
                    1
                ].default_value = 9 * (1 - pas(t, 5.2, 6.0)) if m != "rouge" else 14
        u = t / 8
        oeil(P + v3(5.5 * u, 1.5 * u, -1.0 * u), V + v3(5 * u, 0, 0.4 * u), 26 + 1.2 * u)

    return X, maj, 8.0, 12


def p07():
    """Le noir. Le gyrophare tourne ; dans la cuve morte, il est la seule lumière."""
    s = Labo(bulle=40)

    def maj(t):
        s.feux(
            A=0.05,
            C=0,
            E=0,
            R=15 * pas(t, 0.5, 1.3),
            th=t * 3.6,
            ec=0.06,
            br=0.03,
            cb=(0.022, 0.012, 0.015),
            vol=1.6,
        )
        s.volume(
            v3(0.10 * math.sin(t * 2), -0.12 - 0.16 * t / 4, 2.45),
            t * 1.6 + 60,
            0.10 + 0.03 * t,
            2.2,
            bosse=((0, -1, 0.12), 0.04 + 0.07 * t, 0.7),
        )
        u = t / 4
        oeil(
            v3(2.75 - 0.25 * u, -4.45 + 0.35 * u, 1.75) + main_libre(t, 0.02),
            (0, 0, 2.35),
            24,
            2.8,
            v3(0, -0.5, 2.4),
        )

    return s, maj, 4.0, 12


def p08():
    """La fissure court."""
    s = Labo(bulle=0)
    f, *Q = VC.objet_fentes(VC.matiere_fente())
    b = [
        (0, 0),
        (0.35, 0.10),
        (0.42, 0.16),
        (1.35, 0.20),
        (1.42, 0.42),
        (1.95, 0.46),
        (2.02, 0.75),
        (2.7, 0.80),
        (2.78, 1.35),
        (3.3, 1.5),
    ]

    def maj(t):
        s.feux(A=0.05, C=0, E=0, R=15, th=t * 3.6 + 14.4, ec=0.06, br=0.03, cb=(0.022, 0.012, 0.015), vol=1.4)
        fr = np.interp(t, *zip(*b))
        VC.avance(f, *Q, fr + 1e-3)
        s.volume(v3(0, -0.42, 2.5), t * 1.6 + 66, 0.06, 2.5, bosse=((0, -1, 0), 0.17, 0.5))
        se = sum(math.exp(-(t - a) * 14) * (t > a) for a in (0.35, 1.35, 1.95, 2.7))
        u = t / 3.3
        oeil(
            v3(-0.60 + 0.12 * u, -2.35 + 0.28 * u, 2.72)
            + v3(math.sin(t * 91), 0, math.cos(t * 77)) * 0.006 * se,
            (0.04, -1.05, 2.5),
            36,
            2.2,
            v3(0, -1.1, 2.5),
        )

    return s, maj, 3.2, 24


def p09():
    """La rupture, au ralenti."""
    s = Labo(perce=True)
    E = VC.eclats(bpy.data.materials["verre"])
    s.mob += [e[0] for e in E]

    def maj(t):
        # 1 pas = 1/240 s : la vitre lâche d'un coup, puis le temps s'étire
        q = float(np.interp(t, [0, 0.35, 3.4, 4.2], [0, 26, 150, 186]))
        i = int(round(q))
        s.maille(S + f"breche_l/m_{i:04d}.npz")
        y = np.interp(q, [0, 40, 100, 186], [-0.45, -0.95, -1.75, -2.5])
        s.coeur((0, y, 2.5), 0.45 * np.interp(q, [0, 60, 186], [1, 0.7, 0.25]), 0.8)
        regle("pos_vol", (0, y, 2.5))
        VC.vole(E, q / 240)
        s.teinte(0.10 + 0.07 * min(1, q / 90))
        u = t / 4.2
        s.feux(
            A=0.40,
            C=0.25 * math.exp(-t * 2.2),
            E=6,
            R=9,
            th=t * 1.5 + 27.2,
            ec=0.7,
            br=0.03,
            cb=(0.012, 0.024, 0.034),
            vol=1.5,
        )
        oeil(
            v3(2.15 - 0.30 * u, -4.45 - 0.1 * u, 2.45 - 0.30 * u) + main_libre(t, 0.01),
            v3(-0.02, -1.35 - 0.65 * u, 2.5),
            27,
            2.8,
            v3(0, -1.7, 2.5),
        )

    return s, maj, 4.2, 24


RE = v3(0.15, -2.75, 2.15)
DR = 8.0


def temps_reunion(t):
    """l'explosion simulée, à rebours : elle flotte longtemps, puis se rejoint d'un élan qui s'amortit"""
    return float(np.interp(t, [0, 2.6, 4.6, 6.0, 7.0, 7.5], [128, 92, 52, 24, 7, 0]))


def p10():
    """Mille gouttes dans le noir. Elles se retrouvent."""
    s = Labo(perce=True)

    def maj(t):
        i = int(round(t * 24))
        f = temps_reunion(t)
        uni = pas(t, 6.9, 8.0)
        if f > 0:
            q = S + f"reunion_t/m_{i:04d}.npz"
            s.maille(q if os.path.exists(q) else S + f"reunion/m_{int(round(f)):04d}.npz", RE)
            s.coeur(RE, 0)
        else:
            w = t - 7.5
            if len(s.eau.data.vertices) != len(s.g.D):
                o = s.g.objet("volume2", s.eau.data.materials[0])
                bpy.data.objects.remove(s.eau)
                s.eau = o
                s.mob[0] = o
            s.volume(RE, 0, 0)
            V = (
                s.g.D
                * 0.5
                * (1 + 0.10 * math.sin(w * 7) * math.exp(-w * 1.2) * (1.5 * s.g.D[:, 2:3] ** 2 - 0.5))
            )
            s.eau.data.vertices.foreach_set("co", V.astype(np.float32).ravel())
            s.eau.data.update()
        s.coeur(RE, uni)
        s.teinte(float(np.interp(t, [0, 3, 5.2, 6.6, 7.5], [1.5, 1.3, 0.65, 0.22, 0.10])))
        regle("pos_vol", RE)
        s.feux(
            A=0.38,
            C=0,
            E=7.0,
            R=5 * (1 - pas(t, 3, 6)),
            th=t * 3.6,
            ec=0.6,
            br=0.03,
            cb=(0.012, 0.026, 0.038),
            vol=0.8 + 0.9 * uni,
        )
        u = lisse(t / 8)
        oeil(
            RE + v3(1.3 - 0.5 * u, -2.45 + 0.55 * u, -0.35 + 0.25 * u) + main_libre(t),
            RE + v3(-0.05, 0, 0.0),
            24 + 5 * u,
            2.8,
            RE,
        )

    return s, maj, DR, 24


def p11():
    """Il est entier. Il regarde la porte ouverte."""
    s = Labo(perce=True)
    K = [
        (0, RE),
        (1.0, RE + v3(-0.25, 0.1, 0.05)),
        (2.2, v3(-1.75, -1.2, 2.1)),
        (3.2, v3(-1.75, 0.9, 1.95)),
        (4.0, v3(-0.75, 3.4, 1.75)),
    ]
    from scipy.interpolate import CubicSpline

    cs = CubicSpline([k[0] for k in K], [k[1] for k in K], bc_type=((1, (0, 0, 0)), "natural"))

    def maj(t):
        c = cs(t)
        v = cs(t, 1)
        a = min(0.35, np.linalg.norm(v) * 0.16)
        d = v / (np.linalg.norm(v) + 1e-6)
        s.volume(c, t * 1.6 + 80, 0.06, 2.4, bosse=None)
        V = s.g.forme(t * 1.6 + 80, 0.06, 2.4)
        V = V + (V @ d)[:, None] * d * a
        V = V * (1 + a) ** (-1 / 3)
        s.eau.data.vertices.foreach_set("co", V.astype(np.float32).ravel())
        s.eau.data.update()
        s.feux(A=0.38, C=0, E=7.0, R=0, ec=0.6, br=0.03, cb=(0.012, 0.026, 0.038), vol=1.8)
        u = pas(t, 0.4, 3.6)
        oeil(
            RE + v3(0.8, -1.90, -0.1) * (1 - u) + v3(-1.95, -1.5, -0.15) * u + main_libre(t),
            c * 0.8 + v3(-0.75, 3.0, 1.9) * 0.2,
            29 - 5 * u,
            2.8,
            c,
        )

    return s, maj, 3.5, 24


def imgfond():
    m, t, ou = noeuds("sas")
    x = t.nodes.new("ShaderNodeTexImage")
    x.image = bpy.data.images.load(T + "fond_couloir.exr")
    e = t.nodes.new("ShaderNodeEmission")
    e.inputs[1].default_value = 1.3
    lk(t, x.outputs[0], e.inputs[0])
    lk(t, e.outputs[0], ou.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


class Couloir(Labo):
    def __init__(s):
        import couloir as CO

        s.CO = CO
        s.centre = np.load(S + "course/centre.npy")
        s.sc = ouvre(8, fichier=FILM + "/couloir_f.blend")
        k = bpy.data.collections["recoit"]
        [k.objects.link(bpy.data.objects[f"lame{i}"]) for i in range(10)]
        s.lames = bpy.data.collections.new("lames")
        s.sc.collection.children.link(s.lames)
        [s.lames.objects.link(bpy.data.objects[f"lame{i}"]) for i in range(10)]
        m, t, ou = noeuds("terre")
        x = t.nodes.new("ShaderNodeTexImage")
        x.image = bpy.data.images.load(T + "terre_porte.exr")
        e = t.nodes.new("ShaderNodeEmission")
        e.inputs[1].default_value = 1.5
        lk(t, x.outputs[0], e.inputs[0])
        lk(t, e.outputs[0], ou.inputs[0])
        m.cycles.emission_sampling = "NONE"
        plan_uv("terre", (0, 9, -1.1), (4, 0, 0), (0, 0, 4), m)
        plan_uv("sas", (0, -26.6, 0), (2, 0, 0), (0, 0, 2), imgfond())
        s.g = Goutte()
        s.eau = s.g.objet("volume", eau(dens=0.7, emi=0.13))
        s.n = noyau()
        s.f0 = [
            (m, m.node_tree.nodes["f_noyau"].inputs[1].default_value)
            for m in [a.data.materials[0] for a in s.n]
        ]
        s.b = None
        s.mob = [s.eau] + s.n
        s.feu = [
            lampe("POINT", p, 0, c, 0.08)
            for p, c in (
                ((0.75, -1.6, 0.7), (1, 0.07, 0.03)),
                ((-0.8, -1.3, -0.5), (1, 0.07, 0.03)),
                ((-0.5, -2.6, 0.6), (0.45, 0.8, 1)),
            )
        ]
        s.lum = lampe("POINT", (0, -1, 0), 0, (0.2, 0.7, 1), 0.25)
        for l in s.feu + [s.lum]:
            l.light_linking.receiver_collection = s.lames

    def feux(s, A=0.35, E=0.25, R=14.0, th=0.0, vol=1.0, br=0.05, cb=(0.028, 0.05, 0.065), lam=30.0):
        w = [max(0, math.cos(th - 2 * math.pi * k / 3)) ** 2 * R for k in range(3)]
        etat(A=A, E=E, R0=w[0], R1=w[1], R2=w[2])
        regle("f_vol", vol)
        ambiance(br, cb)
        s.feu[0].data.energy = lam * max(0, math.cos(th)) ** 2
        s.feu[1].data.energy = lam * max(0, math.cos(th - 2.1)) ** 2
        s.feu[2].data.energy = 9
        s.lum.data.energy = 14 * vol


def course(s, i, y, z=0.0):
    s.maille(S + f"course/m_{min(170, i):04d}.npz", (0, y, z))
    c = v3(0, y, z) + s.centre[min(170, i)]
    s.coeur(c, 1.9, 0.62)
    regle("pos_vol", c)
    s.lum.location = c
    return c


def p12():
    """Le couloir, face à lui."""
    s = Couloir()
    s.CO.ferme(0)

    def maj(t):
        y = -25.0 + 2.6 * t + 0.55 * t * t
        s.feux(R=16, th=t * 4.2, E=0.35)
        c = course(s, int(round(t * 24)), y)
        oeil(
            v3(0.28 + 0.1 * math.sin(t * 1.3), y + 3.0 - 0.30 * t, -0.35 + 0.05 * t)
            + main_libre(t * 2.2, 0.02),
            (0, y - 0.6, 0.02),
            19,
            2.8,
            c,
            0.05 * math.sin(t * 1.7),
        )

    return s, maj, 3.4, 24


def p13():
    """Derrière lui. Au bout, la Terre ; et l'iris qui se ferme."""
    s = Couloir()

    def maj(t):
        y = -19.6 + 3.9 * t + 0.12 * t * t
        s.CO.ferme(pas(t, 1.1, 4.2) * 0.97)
        s.feux(R=16, th=t * 4.2 + 2, E=0.55 * (1 - pas(t, 1.1, 4.0)))
        c = course(s, 85 + int(round(t * 24)), y, -0.30)
        oeil(
            v3(0.40 - 0.1 * t / 4, y - 4.3 + 0.35 * t, 0.74) + main_libre(t * 2.2, 0.02),
            (-0.04, y + 5.5, 0.10),
            23,
            2.8,
            c,
            0.05 * math.sin(t * 1.5 + 1),
        )

    return s, maj, 4.0, 24


def p14():
    """Trop tard : il s'écrase sur la porte. Puis la pompe."""
    s = Couloir()
    s.CO.ferme(1.0)

    def maj(t):
        i = min(135, int(round(t * 24)))
        q = min(1, max(0, (i - 70) / 55))
        s.maille(S + f"porte/m_{i:04d}.npz", (0, -0.07, 0))
        y = np.interp(i, [0, 18, 66, 130], [-1.45, -0.35, -0.35, -0.9])
        c = v3(0, y, 0.03 - 0.75 * q)
        s.coeur(c, 2 * float(np.interp(i, [0, 10, 22], [1, 0.7, 0])), 0.6)
        s.teinte(float(np.interp(i, [0, 12, 26, 66, 100], [0.18, 0.4, 1.2, 1.0, 0.5])))
        regle("pos_vol", c)
        s.lum.location = c
        s.feux(
            A=0.55,
            E=0,
            R=60 * (1 - 0.8 * pas(t, 4.2, 5.6)),
            th=t * 3.6 + 1,
            vol=1.1 * (1 - q) + 0.05,
            lam=200 * (1 - 0.8 * pas(t, 4.2, 5.6)),
        )
        se = math.exp(-max(0, t - 0.62) * 5) * (t > 0.62)
        u = pas(t, 2.2, 5.4)
        oeil(
            v3(0.85, -3.4, 0.30) * (1 - u)
            + v3(0.62, -3.0, -0.30) * u
            + v3(math.sin(t * 83), 0, math.cos(t * 71)) * 0.02 * se,
            v3(-0.05, 0, -0.02) * (1 - u) + v3(0, -0.7, -0.72) * u,
            24,
            2.8,
            v3(0, -0.5, -0.1 - 0.6 * u),
        )

    return s, maj, 5.6, 24


def p15():
    """La cuve, de nouveau. Le même croissant ; et le titre, en eau."""
    s = Labo(bulle=0)
    s.cache(s.verre, *[o for o in bpy.data.objects if o.name.startswith("pv")], *s.n)
    C = v3(0, 0, 2.5)
    import titre

    aube = couronne(C, [s.eau])
    a = next(n for n in s.eau.data.materials[0].node_tree.nodes if n.type == "VOLUME_ABSORPTION")
    em = next(n for n in s.eau.data.materials[0].node_tree.nodes if n.type == "EMISSION")
    a.inputs[1].default_value = 9.7
    em.inputs[1].default_value = 0
    ti = titre.objet(s)
    titre.reflets()
    bpy.data.collections["aube_recoit"].objects.link(ti)
    s.cache(
        bpy.data.objects["decor"],
        s.fond,
        *[o for o in bpy.data.objects if o.name.startswith(("ecr", "diff_", "plaque", "colonne"))],
    )
    s.feux(A=0, C=0, E=0, ec=1e-4, cb=(0, 0, 0))

    def maj(t):
        aube(1.95, 0.75, 1.3 * pas(t, 0.3, 3), C, C + v3(0, -2.0 + 0.10 * t / 9, 0.62))
        s.volume(C, t + 100, 0.006, 1.2, coeur=0)
        u = t / 9
        titre.maj(ti, t)
        oeil(C + v3(0, -2.0 + 0.10 * u, 0.62), C + v3(0, 0, 0.62), 40, None)

    return s, maj, 9.6, 12


PLANS = {f.__name__: f for f in (p01, p02, p03, p04, p05, p06, p07, p08, p09, p10, p11, p12, p13, p14, p15)}
QUAL = dict(brouillon=(576, 241, 3), essai=(960, 402, 8), final=(1440, 603, 6))


def main():
    import OpenEXR

    mode, nom = sys.argv[1:3]
    s, maj, T_, cad = PLANS[nom]()
    L, Hh, spp = QUAL[mode]
    sc = s.sc
    r = sc.render
    r.resolution_x = L
    r.resolution_y = Hh
    c = sc.cycles
    c.samples = spp + (6 if nom == "p06" else 0)
    c.use_adaptive_sampling = False
    c.use_light_tree = nom == "p06"
    c.adaptive_min_samples = 4
    c.adaptive_threshold = float(os.environ.get("SEUIL", ".06"))
    c.use_animated_seed = False
    if nom != "p06":
        c.max_bounces = 5
        c.transmission_bounces = 5
        c.glossy_bounces = 2
    N = int(round(T_ * cad))
    a = [int(x) if x else None for x in (sys.argv[3] if len(sys.argv) > 3 else "::").split(":")]
    I = list(range(N))[slice(*a)]
    k, n = map(int, (sys.argv[4] if len(sys.argv) > 4 else "0/1").split("/"))
    D = f"{FILM}/img/{mode}/{nom}/"
    os.makedirs(D, exist_ok=True)
    r.use_motion_blur = (
        nom in ("p02", "p03", "p04", "p05", "p09", "p11", "p12", "p13", "p14") and mode != "brouillon"
    )
    r.motion_blur_shutter = 1.0
    r.motion_blur_position = "CENTER"
    for i in I[k::n]:
        f = D + f"f_{i:04d}.exr"
        if os.path.exists(f):
            continue
        t0 = time.time()
        if r.use_motion_blur:
            # le flou : positions un quart d'image avant et après, posées en clés, puis effacées
            M = [o for o in s.mob if o.name in bpy.data.objects]
            for q, fr in ((-0.25, 0), (0.25, 2)):
                maj(max(0, i / cad + q / cad))
                for o in M + [cam]:
                    for z in (
                        "location",
                        "rotation_quaternion" if o.rotation_mode == "QUATERNION" else "rotation_euler",
                    ):
                        o.keyframe_insert(z, frame=fr)
            maj(i / cad)
            for o in M + [cam]:
                for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
                    for kp in fc.keyframe_points:
                        kp.interpolation = "LINEAR"
        else:
            maj(i / cad)
        c.seed = i * 7 + 1
        rendre(1, f + ".tmp.exr")
        os.replace(f + ".tmp.exr", f)
        if r.use_motion_blur:
            for o in M + [cam]:
                o.animation_data_clear()
        print("##", nom, i, N, round(time.time() - t0, 1), flush=True)


if __name__ == "__main__":
    main()
