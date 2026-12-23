from chemins import FILM
import bpy, math, numpy as np, sys, os, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
T = FILM + "/tex/"


def neuf(L=1600, H=670, spp=32, fps=24):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.engine = "CYCLES"
    c = sc.cycles
    r.resolution_x = L
    r.resolution_y = H
    r.resolution_percentage = 100
    r.fps = fps
    c.device = "CPU"
    c.samples = spp
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.03
    c.adaptive_min_samples = 8
    c.max_bounces = 9
    c.diffuse_bounces = 2
    c.glossy_bounces = 4
    c.transmission_bounces = 9
    c.transparent_max_bounces = 12
    c.volume_bounces = 0
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 3
    c.sample_clamp_direct = 0
    c.blur_glossy = 0.4
    c.use_light_tree = True
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.denoising_prefilter = "FAST"
    r.use_persistent_data = True
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.5
    r.image_settings.file_format = "OPEN_EXR"
    r.image_settings.color_depth = "16"
    r.image_settings.exr_codec = "DWAA"
    sc.view_settings.view_transform = "Raw" if False else "Standard"
    w = bpy.data.worlds.new("M")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    materiaux()
    return sc


def img(n, nc=True):
    i = bpy.data.images.load(T + n, check_existing=True)
    if nc:
        i.colorspace_settings.name = "Non-Color"
    return i


def noeuds(nom):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    t = m.node_tree
    for n in list(t.nodes):
        t.nodes.remove(n)
    o = t.nodes.new("ShaderNodeOutputMaterial")
    return m, t, o


def lk(t, a, b):
    t.links.new(a, b)


def peint(
    nom,
    coul,
    usure=1.0,
    rug=(0.28, 0.7),
    metal=0.0,
    ech=0.42,
    relief=0.35,
    met=(0.23, 0.25, 0.27),
    crasse=0.75,
    lieu="Object",
):
    m, t, o = noeuds(nom)
    N = t.nodes.new
    b = N("ShaderNodeBsdfPrincipled")
    co = N("ShaderNodeTexCoord")
    mp = N("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (ech,) * 3
    lk(t, co.outputs[lieu], mp.inputs[0])
    x = N("ShaderNodeTexImage")
    x.image = img("grunge.png")
    x.projection = "BOX"
    x.projection_blend = 0.15
    lk(t, mp.outputs[0], x.inputs[0])
    s = N("ShaderNodeSeparateColor")
    lk(t, x.outputs[0], s.inputs[0])
    d = N("ShaderNodeMix")
    d.data_type = "RGBA"
    d.inputs[6].default_value = tuple(v * (1 - crasse) + 0.002 for v in coul) + (1,)
    d.inputs[7].default_value = tuple(min(1, v * 1.35) for v in coul) + (1,)
    lk(t, s.outputs[0], d.inputs[0])
    u = N("ShaderNodeMix")
    u.data_type = "RGBA"
    u.inputs[7].default_value = tuple(met) + (1,)
    lk(t, d.outputs[2], u.inputs[6])
    k = N("ShaderNodeMath")
    k.operation = "MULTIPLY"
    k.inputs[1].default_value = usure
    lk(t, s.outputs[1], k.inputs[0])
    lk(t, k.outputs[0], u.inputs[0])
    lk(t, u.outputs[2], b.inputs["Base Color"])
    mm = N("ShaderNodeMath")
    mm.operation = "MAXIMUM"
    mm.inputs[1].default_value = metal
    lk(t, k.outputs[0], mm.inputs[0])
    lk(t, mm.outputs[0], b.inputs["Metallic"])
    r = N("ShaderNodeMapRange")
    r.inputs[1].default_value = 0.2
    r.inputs[2].default_value = 0.75
    r.inputs[3].default_value = rug[0]
    r.inputs[4].default_value = rug[1]
    lk(t, s.outputs[2], r.inputs[0])
    lk(t, r.outputs[0], b.inputs["Roughness"])
    if relief:
        h = N("ShaderNodeTexImage")
        h.image = img("relief.png")
        h.projection = "BOX"
        h.projection_blend = 0.15
        lk(t, mp.outputs[0], h.inputs[0])
        bu = N("ShaderNodeBump")
        bu.inputs["Strength"].default_value = relief
        bu.inputs["Distance"].default_value = 0.02
        lk(t, h.outputs[0], bu.inputs["Height"])
        lk(t, bu.outputs[0], b.inputs["Normal"])
    lk(t, b.outputs[0], o.inputs[0])
    return m


def lueur(nom, coul, f):
    m, t, o = noeuds(nom)
    e = t.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value = tuple(coul) + (1,)
    e.inputs[1].default_value = f
    lk(t, e.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


def imgmat(nom, f, force=2.0, alpha=False, rug=0.25):
    m, t, o = noeuds(nom)
    N = t.nodes.new
    x = N("ShaderNodeTexImage")
    x.image = img(f, False)
    e = N("ShaderNodeBsdfPrincipled")
    e.inputs["Base Color"].default_value = (0.01, 0.012, 0.015, 1)
    e.inputs["Roughness"].default_value = rug
    if alpha:
        lk(t, x.outputs[0], e.inputs["Base Color"])
        lk(t, x.outputs[1], e.inputs["Alpha"])
        e.inputs["Roughness"].default_value = 0.6
    if force:
        lk(t, x.outputs[0], e.inputs["Emission Color"])
        e.inputs["Emission Strength"].default_value = force
    lk(t, e.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


def verre(nom, coul=(0.86, 0.96, 1), rug=0.0, ior=1.45, buee=0.0):
    """vitre : les rayons d'ombre la traversent (pas de caustiques calculées)"""
    m, t, o = noeuds(nom)
    N = t.nodes.new
    g = N("ShaderNodeBsdfGlass")
    g.inputs["Color"].default_value = coul + (1,)
    g.inputs["Roughness"].default_value = rug
    g.inputs["IOR"].default_value = ior
    tr = N("ShaderNodeBsdfTransparent")
    tr.inputs[0].default_value = tuple(v * 0.92 for v in coul) + (1,)
    lp = N("ShaderNodeLightPath")
    mx = N("ShaderNodeMixShader")
    lk(t, lp.outputs["Is Shadow Ray"], mx.inputs[0])
    lk(t, g.outputs[0], mx.inputs[1])
    lk(t, tr.outputs[0], mx.inputs[2])
    lk(t, mx.outputs[0], o.inputs[0])
    return m


def eau(nom="eau", dens=1.1, emi=0.0, coul=(0.30, 0.78, 0.95), ior=1.33):
    m = verre(nom, (1, 1, 1), 0, ior)
    t = m.node_tree
    N = t.nodes.new
    a = N("ShaderNodeVolumeAbsorption")
    a.inputs[0].default_value = coul + (1,)
    a.inputs[1].default_value = dens
    out = a.outputs[0]
    if emi:
        e = N("ShaderNodeEmission")
        e.inputs[0].default_value = (0.10, 0.62, 1, 1)
        e.inputs[1].default_value = emi
        s = N("ShaderNodeAddShader")
        lk(t, a.outputs[0], s.inputs[0])
        lk(t, e.outputs[0], s.inputs[1])
        out = s.outputs[0]
    lk(t, out, t.nodes["Material Output"].inputs[1])
    m.cycles.volume_sampling = "EQUIANGULAR"
    return m


def materiaux():
    peint("acier", (0.030, 0.042, 0.056), 0.8)
    peint("clair", (0.075, 0.095, 0.115), 1.0, (0.3, 0.65))
    peint("arete", (0.14, 0.155, 0.17), 1.0, (0.25, 0.5), 0.6, relief=0, crasse=0.6)
    peint("noir", (0.008, 0.009, 0.011), 0, (0.45, 0.8), relief=0.2)
    peint("metal", (0.19, 0.205, 0.22), 0.3, (0.18, 0.5), 1.0, relief=0.12)
    peint("cuivre", (0.17, 0.085, 0.04), 0.6, (0.25, 0.55), 0.8, relief=0.15)
    peint("tuyau", (0.022, 0.030, 0.038), 0.7, (0.2, 0.5), ech=0.8)
    peint("bande", (0.35, 0.17, 0.02), 1.0)
    peint("grille", (0.05, 0.055, 0.06), 0.6, (0.2, 0.5), 0.9)
    lueur("ambre", (1, 0.42, 0.09), 9)
    lueur("cyan", (0.12, 0.72, 1), 7)
    lueur("blanc", (0.62, 0.88, 1), 12)
    lueur("rouge", (1, 0.05, 0.02), 14)
    imgmat("ecran", "ecrans.png", 2.6)


def plan_uv(nom, c, u, v, mat, uv=(0, 0, 1, 1), R=None):
    """rectangle texturé : centre, demi-axes u et v"""
    c, u, v = map(np.asarray, (c, u, v))
    me = bpy.data.meshes.new(nom)
    me.from_pydata(
        [tuple(c - u - v), tuple(c + u - v), tuple(c + u + v), tuple(c - u + v)], [], [(0, 1, 2, 3)]
    )
    l = me.uv_layers.new()
    for i, q in enumerate([(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])]):
        l.data[i].uv = q
    me.materials.append(bpy.data.materials[mat] if isinstance(mat, str) else mat)
    o = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def lampe(kind, p, e, c=(1, 1, 1), taille=1.0, vers=None, ty=None, angle=60, nom=None, cam=False, flou=0.4):
    d = bpy.data.lights.new(nom or kind, kind)
    d.energy = e
    d.color = c
    if kind == "AREA":
        d.size = taille
        d.shape = "RECTANGLE" if ty else "DISK"
    if ty:
        d.size_y = ty
    if kind in ("POINT", "SPOT"):
        d.shadow_soft_size = taille
    if kind == "SPOT":
        d.spot_size = math.radians(angle)
        d.spot_blend = flou
    o = bpy.data.objects.new(d.name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = p
    if vers is not None:
        from mathutils import Vector

        o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = cam
    o.visible_transmission = cam
    o.visible_glossy = cam or kind == "AREA"
    return o


def camera(p, vers, mm=35, f=None, mise=None):
    from mathutils import Vector

    sc = bpy.context.scene
    d = bpy.data.cameras.new("cam")
    o = bpy.data.objects.new("cam", d)
    sc.collection.objects.link(o)
    sc.camera = o
    d.lens = mm
    d.clip_start = 0.01
    d.clip_end = 1e5
    vise(o, p, vers)
    if f:
        d.dof.use_dof = True
        d.dof.aperture_fstop = f
        d.dof.focus_distance = mise or (Vector(vers) - Vector(p)).length
        d.dof.aperture_blades = 0
    return o


def vise(o, p, vers, roulis=0, fr=None):
    from mathutils import Vector, Quaternion

    o.location = p
    q = (Vector(vers) - Vector(p)).to_track_quat("-Z", "Y")
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = q @ Quaternion((0, 0, 1), roulis)
    if fr is not None:
        o.keyframe_insert("location", frame=fr)
        o.keyframe_insert("rotation_quaternion", frame=fr)


def lisse(t):
    t = min(1, max(0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


def rendre(f, fichier):
    sc = bpy.context.scene
    sc.frame_set(f)
    sc.render.filepath = fichier
    t = time.time()
    bpy.ops.render.render(write_still=True)
    return time.time() - t
