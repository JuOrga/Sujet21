"""Le titre : des gouttes qui se rejoignent en lettres. Un champ (l'intérieur des lettres, bombé) moins un bruit qui s'éteint."""

from chemins import FILM
import numpy as np, bpy, cv2
from PIL import Image, ImageDraw, ImageFont
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom

F = FILM + "/tex/michroma.ttf"
NX, NZ, NY = 960, 150, 34
LARG = 0.90  # largeur du titre, en mètres


def champ():
    S = 4
    im = Image.new("L", (NX * S, NZ * S))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(F, int(86 * S))
    txt = "SUJET 21"
    esp = 22 * S
    w = sum(d.textlength(c, font=f) for c in txt) + esp * (len(txt) - 1)
    x = (NX * S - w) / 2
    X = []
    for c in txt:
        d.text((x, NZ * S / 2), c, 255, f, anchor="lm")
        x += d.textlength(c, font=f) + esp
        X.append(x - esp / 2)
    m = np.array(im) > 127
    sd = distance_transform_edt(m) - distance_transform_edt(~m)
    sd = cv2.resize(sd.astype(np.float32), (NX, NZ), interpolation=cv2.INTER_AREA) / S + 1.3
    return sd, X


sd, XB = champ()
e = NX / LARG
y = np.arange(NY) - NY / 2 + 0.5
# épaisseur bombée : ellipse sur la distance au bord
R0 = max(3.0, sd.max())
h = np.sqrt(np.clip(1 - (1 - np.clip(sd, 0, R0) / R0) ** 2, 0, 1)) * 11
phi = np.where(
    sd[None] > 0, h[None] - np.abs(y)[:, None, None], -np.sqrt(sd[None] ** 2 + y[:, None, None] ** 2)
).astype(np.float32)
phi = gaussian_filter(phi, 1.0)
g = np.random.default_rng(6)
B = gaussian_filter(g.standard_normal((NY + 16, NZ, NX)).astype(np.float32), (6, 6, 6))[8:-8]
B /= B.std()


def objet(s):
    from base import eau

    m = eau("eau_titre", dens=0.4, emi=3.5)
    me = bpy.data.meshes.new("t")
    me.materials.append(m)
    o = bpy.data.objects.new("titre", me)
    bpy.context.scene.collection.objects.link(o)
    return o


def reflets():
    """ce que les lettres réfractent : une aurore placée derrière elles, qu'elles sont seules à voir"""
    from base import noeuds, lk, plan_uv

    m, tr, o = noeuds("aurore")
    N = tr.nodes.new
    tc = N("ShaderNodeTexCoord")
    n = N("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 11
    n.inputs["Distortion"].default_value = 1.2
    lk(tr, tc.outputs["Object"], n.inputs[0])
    r = N("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position = 0.38
    e[0].color = (0.004, 0.03, 0.07, 1)
    e[1].position = 0.68
    e[1].color = (0.75, 0.95, 1, 1)
    r.color_ramp.elements.new(0.52).color = (0.03, 0.34, 0.62, 1)
    lk(tr, n.outputs[0], r.inputs[0])
    em = N("ShaderNodeEmission")
    em.inputs[1].default_value = 1.25
    lk(tr, r.outputs[0], em.inputs[0])
    lk(tr, em.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    p = plan_uv("aurore", (0, -0.545, 3.38), (1.2, 0, 0), (0, 0, 0.32), m)
    p.visible_camera = p.visible_glossy = p.visible_diffuse = p.visible_shadow = False
    q = plan_uv("aurore2", (0, -2.6, 3.9), (1.2, 0, 0), (0, 0.35, 0.25), m)
    q.visible_camera = q.visible_transmission = q.visible_diffuse = q.visible_shadow = False


def maj(o, t):
    from plans import pas

    # Chaque colonne a sa propre horloge : des points naissent, grossissent, se
    # rejoignent, de gauche à droite. Avec une seule horloge, le titre surgissait
    # déjà à moitié formé, d'une image à l'autre.
    gx = np.arange(NX) / NX
    v = np.clip((t - 2.2 - 1.3 * gx) / 2.7, 0, 1)
    v = (v * v * (3 - 2 * v)).astype(np.float32)
    u = pas(t, 2.2, 6.2)
    a = (1 - v) * 13
    c = (
        phi
        + (B * 1.15 - 1.0) * a * (0.75 + 0.25 * np.sin(B * 3 + t * 1.5))
        + 0.35 * np.sin(B * 4 + t * 1.3) * u
    )
    c = c - (np.clip(1 - v / 0.30, 0, 1) * 46)[None, None]
    c[0] = c[-1] = -1
    c[:, 0] = c[:, -1] = -1
    c[:, :, 0] = c[:, :, -1] = -1
    o.hide_render = bool(c.max() <= 0.02)
    if o.hide_render:
        return
    V, Fa, _, _ = marching_cubes(c, 0.0)
    V = np.stack([(V[:, 2] - NX / 2) / e, (V[:, 0] - NY / 2) / e, -(V[:, 1] - NZ / 2) / e], 1)
    me = o.data
    me.clear_geometry()
    me.vertices.add(len(V))
    me.vertices.foreach_set("co", V.astype(np.float32).ravel())
    me.loops.add(Fa.size)
    me.loops.foreach_set("vertex_index", Fa.astype(np.int32).ravel())
    me.polygons.add(len(Fa))
    me.polygons.foreach_set("loop_start", np.arange(len(Fa), dtype=np.int32) * 3)
    me.update(calc_edges=True)
    me.shade_smooth()
    o.location = (0, -0.62, 2.5 + 0.745)
