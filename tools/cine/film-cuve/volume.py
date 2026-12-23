"""Le volume au repos : une goutte d'eau en apesanteur, qui vibre selon ses vrais modes propres."""

import numpy as np, bpy, bmesh
from scipy.special import sph_harm_y


class Goutte:
    def __init__(s, R=0.5, sub=6, graine=4, lmax=9):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
        s.D = np.array([v.co[:] for v in bm.verts])
        s.F = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        th = np.arccos(np.clip(s.D[:, 2], -1, 1))
        ph = np.arctan2(s.D[:, 1], s.D[:, 0])
        s.M = []
        g = np.random.default_rng(graine)
        s.R = R
        for l in range(2, lmax + 1):
            for m in range(-l, l + 1):
                Y = sph_harm_y(l, abs(m), th, ph)
                s.M.append((l, m, (Y.real if m >= 0 else Y.imag) * 1.4, g.uniform(0, 6.28), g.normal()))

    def forme(s, t, ampl=0.05, w0=1.2, pente=1.6, etire=(1, 1, 1)):
        """fréquence de Rayleigh : w² = l(l-1)(l+2)"""
        r = np.ones(len(s.D))
        for l, m, Y, p, a in s.M:
            r += (
                ampl
                * a
                * Y
                * (2 / l) ** pente
                * np.cos(w0 * np.sqrt(l * (l - 1) * (l + 2) / 8) * t + p)
                / np.sqrt(l)
            )
        return s.D * (r * s.R)[:, None] * np.asarray(etire)

    def objet(s, nom, mat):
        me = bpy.data.meshes.new(nom)
        me.from_pydata([tuple(v) for v in s.D * s.R], [], s.F)
        me.shade_smooth()
        me.materials.append(mat)
        o = bpy.data.objects.new(nom, me)
        bpy.context.scene.collection.objects.link(o)
        return o


def bulles(nom, n, R, graine=3, mat=None, r=(0.004, 0.018), creux=0.0):
    """bulles d'air dans l'eau"""
    g = np.random.default_rng(graine)
    bm = bmesh.new()
    from mathutils import Matrix

    for i in range(n):
        d = g.standard_normal(3)
        d /= np.linalg.norm(d)
        p = d * R * max(creux, g.random() ** (1 / 3)) * 0.86
        q = r[0] + (r[1] - r[0]) * g.random() ** 4
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=q, matrix=Matrix.Translation(p))
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.flip_normals() if False else None
    me.shade_smooth()
    me.materials.append(mat)
    o = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def noyau(
    mat_nom="noyau",
    R=(0.07, 0.11, 0.15, 0.20, 0.26, 0.33, 0.40),
    f=(0.9, 0.5, 0.34, 0.22, 0.14, 0.09, 0.06),
    coul=(0.25, 0.80, 1),
):
    """le cœur du volume : trois sphères de lumière emboîtées, sans bord visible"""
    from base import noeuds, lk

    out = []
    for i, (r, k) in enumerate(zip(R, f)):
        m, t, o = noeuds(f"{mat_nom}{i}")
        e = t.nodes.new("ShaderNodeEmission")
        e.name = "f_noyau"
        e.inputs[0].default_value = coul + (1,)
        e.inputs[1].default_value = k
        lk(t, e.outputs[0], o.inputs[1])
        tr = t.nodes.new("ShaderNodeBsdfTransparent")
        lk(t, tr.outputs[0], o.inputs[0])
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r)
        me = bpy.data.meshes.new(m.name)
        bm.to_mesh(me)
        bm.free()
        me.shade_smooth()
        me.materials.append(m)
        q = bpy.data.objects.new(m.name, me)
        bpy.context.scene.collection.objects.link(q)
        q.visible_shadow = False
        out.append(q)
    return out
