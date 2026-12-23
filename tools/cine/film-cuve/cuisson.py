"""La lumière du décor est calculée UNE fois, longuement, et rangée dans les sommets.
Les images n'ont plus qu'à la relire : moins de grain, aucun scintillement, dix fois plus vite."""

from base import *
import kit


def soude(noms=None, nom="decor", sauf=()):
    """réalise les objets statiques en un seul maillage"""
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    obs = [o for o in sc.objects if o.type == "MESH" and not o.name.startswith(tuple(sauf))]
    V = []
    LS = []
    LI = []
    M = []
    nv = 0
    SH = []
    for o in obs:
        me = o.data
        n = len(me.vertices)
        v = np.empty(n * 3, np.float32)
        me.vertices.foreach_get("co", v)
        W = np.array(o.matrix_world)
        v = v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]
        V.append(v)
        li = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", li)
        LI.append(li + nv)
        k = np.empty(len(me.polygons), np.int32)
        me.polygons.foreach_get("loop_total", k)
        LS.append(k)
        mi = np.empty(len(me.polygons), np.int32)
        me.polygons.foreach_get("material_index", mi)
        t = np.array([kit.MI[m.name] if m.name in kit.MI else 0 for m in me.materials])
        M.append(t[mi])
        nv += n
    V = np.concatenate(V)
    LI = np.concatenate(LI)
    LS = np.concatenate(LS)
    M = np.concatenate(M)
    me = bpy.data.meshes.new(nom)
    me.vertices.add(len(V))
    me.vertices.foreach_set("co", V.astype(np.float32).ravel())
    me.loops.add(len(LI))
    me.loops.foreach_set("vertex_index", LI)
    me.polygons.add(len(LS))
    me.polygons.foreach_set("loop_start", (np.cumsum(LS) - LS).astype(np.int32))
    me.polygons.foreach_set("material_index", M)
    for m in kit.MATS:
        me.materials.append(bpy.data.materials[m])
    me.update(calc_edges=True)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(32))
    for o in obs:
        bpy.data.objects.remove(o)
    o = bpy.data.objects.new(nom, me)
    sc.collection.objects.link(o)
    return o


def cuit(o, attr, spp=48):
    sc = bpy.context.scene
    c = sc.cycles
    me = o.data
    if attr not in me.color_attributes:
        me.color_attributes.new(attr, "FLOAT_COLOR", "POINT")
    me.color_attributes.active_color = me.color_attributes[attr]
    bpy.context.view_layer.update()
    [x.select_set(False) for x in bpy.context.view_layer.objects if x]
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    sv = (c.samples, c.use_adaptive_sampling, c.use_denoising, c.sample_clamp_indirect)
    c.samples = spp
    c.use_adaptive_sampling = False
    c.use_denoising = False
    c.sample_clamp_indirect = 4
    b = sc.render.bake
    b.target = "VERTEX_COLORS"
    b.use_clear = True
    t = time.time()
    bpy.ops.object.bake(
        type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="VERTEX_COLORS", use_clear=True
    )
    c.samples, c.use_adaptive_sampling, c.use_denoising, c.sample_clamp_indirect = sv
    a = np.empty(len(me.vertices) * 4, np.float32)
    me.color_attributes[attr].data.foreach_get("color", a)
    print("cuisson", attr, round(time.time() - t), "s", "moy", a.reshape(-1, 4)[:, :3].mean(0), flush=True)
    return a


def relit(couches, vol=True):
    """remplace la matière diffuse par la lumière relue ; garde le reflet"""
    for m in bpy.data.materials:
        if m.name not in kit.MI or not m.use_nodes:
            continue
        t = m.node_tree
        b = next((n for n in t.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if b is None or m.name == "ecran":
            continue
        N = t.nodes.new
        o = t.nodes["Material Output"]
        src = lambda k: b.inputs[k].links[0].from_socket if b.inputs[k].links else None
        som = None
        for nom, val in couches.items():
            a = N("ShaderNodeVertexColor")
            a.layer_name = nom
            v = N("ShaderNodeValue")
            v.name = "v_" + nom
            v.label = nom
            v.outputs[0].default_value = val
            x = N("ShaderNodeVectorMath")
            x.operation = "SCALE"
            lk(t, a.outputs[0], x.inputs[0])
            lk(t, v.outputs[0], x.inputs[3])
            if som is None:
                som = x.outputs[0]
            else:
                s = N("ShaderNodeVectorMath")
                s.operation = "ADD"
                lk(t, som, s.inputs[0])
                lk(t, x.outputs[0], s.inputs[1])
                som = s.outputs[0]
        if vol:  # lueur du volume, sans ombre : calculée sur place
            g = N("ShaderNodeNewGeometry")
            p = N("ShaderNodeCombineXYZ")
            p.name = "pos_vol"
            d = N("ShaderNodeVectorMath")
            d.operation = "SUBTRACT"
            lk(t, p.outputs[0], d.inputs[0])
            lk(t, g.outputs["Position"], d.inputs[1])
            l = N("ShaderNodeVectorMath")
            l.operation = "LENGTH"
            lk(t, d.outputs[0], l.inputs[0])
            n = N("ShaderNodeVectorMath")
            n.operation = "DOT_PRODUCT"
            lk(t, d.outputs[0], n.inputs[0])
            lk(t, g.outputs["Normal"], n.inputs[1])
            q = N("ShaderNodeMath")
            q.operation = "POWER"
            q.inputs[1].default_value = 3
            lk(t, l.outputs["Value"], q.inputs[0])
            q2 = N("ShaderNodeMath")
            q2.operation = "ADD"
            q2.inputs[1].default_value = 0.05
            lk(t, q.outputs[0], q2.inputs[0])
            r = N("ShaderNodeMath")
            r.operation = "DIVIDE"
            r.use_clamp = False
            lk(t, n.outputs["Value"], r.inputs[0])
            lk(t, q2.outputs[0], r.inputs[1])
            mx = N("ShaderNodeMath")
            mx.operation = "MAXIMUM"
            mx.inputs[1].default_value = 0
            lk(t, r.outputs[0], mx.inputs[0])
            f = N("ShaderNodeValue")
            f.name = "f_vol"
            f.outputs[0].default_value = 0
            k = N("ShaderNodeMath")
            k.operation = "MULTIPLY"
            lk(t, mx.outputs[0], k.inputs[0])
            lk(t, f.outputs[0], k.inputs[1])
            cc = N("ShaderNodeVectorMath")
            cc.operation = "SCALE"
            cc.inputs[0].default_value = (0.15, 0.65, 1)
            lk(t, k.outputs[0], cc.inputs[3])
            s = N("ShaderNodeVectorMath")
            s.operation = "ADD"
            lk(t, som, s.inputs[0])
            lk(t, cc.outputs[0], s.inputs[1])
            som = s.outputs[0]
        al = src("Base Color")
        mu = N("ShaderNodeVectorMath")
        mu.operation = "MULTIPLY"
        lk(t, som, mu.inputs[0])
        lk(t, al, mu.inputs[1]) if al else setattr(
            mu.inputs[1], "default_value", b.inputs["Base Color"].default_value[:3]
        )
        e = N("ShaderNodeEmission")
        lk(t, mu.outputs[0], e.inputs[0])
        mt = src("Metallic")
        st = N("ShaderNodeMath")
        st.operation = "MULTIPLY_ADD"
        st.inputs[1].default_value = -0.75
        st.inputs[2].default_value = 1
        if mt:
            lk(t, mt, st.inputs[0])
        else:
            st.inputs[0].default_value = b.inputs["Metallic"].default_value
        lk(t, st.outputs[0], e.inputs[1])
        # reflet : teinte = F0 (diélectrique ou métal) x Schlick approché
        fr = N("ShaderNodeFresnel")
        fr.inputs[0].default_value = 1.45
        mix = N("ShaderNodeMix")
        mix.data_type = "RGBA"
        lk(t, (mt or st.outputs[0]), mix.inputs[0])
        lk(t, fr.outputs[0], mix.inputs[6])
        if al:
            lk(t, al, mix.inputs[7])
        gl = N("ShaderNodeBsdfAnisotropic")
        lk(t, mix.outputs[2], gl.inputs[0])
        ru = src("Roughness")
        lk(t, ru, gl.inputs["Roughness"]) if ru else None
        no = src("Normal")
        if no:
            lk(t, no, gl.inputs["Normal"])
            lk(t, no, fr.inputs["Normal"])
        ad = N("ShaderNodeAddShader")
        lk(t, e.outputs[0], ad.inputs[0])
        lk(t, gl.outputs[0], ad.inputs[1])
        lp = N("ShaderNodeLightPath")
        cx = N("ShaderNodeMixShader")
        lk(t, lp.outputs["Is Glossy Ray"], cx.inputs[0])
        lk(t, ad.outputs[0], cx.inputs[1])
        lk(t, e.outputs[0], cx.inputs[2])
        brume(t, cx.outputs[0], o.inputs[0])
        m.cycles.emission_sampling = "NONE"


def brume(t, sh, sortie):
    """l'air de la salle : ce qui est loin s'enfonce dans une brume bleutée, plus claire près de la cuve"""
    N = t.nodes.new
    cd = N("ShaderNodeCameraData")
    k = N("ShaderNodeValue")
    k.name = "brume"
    k.outputs[0].default_value = 0.035
    a = N("ShaderNodeMath")
    a.operation = "MULTIPLY"
    lk(t, cd.outputs["View Distance"], a.inputs[0])
    lk(t, k.outputs[0], a.inputs[1])
    e = N("ShaderNodeMath")
    e.operation = "EXPONENT"
    n = N("ShaderNodeMath")
    n.operation = "MULTIPLY"
    n.inputs[1].default_value = -1
    lk(t, a.outputs[0], n.inputs[0])
    lk(t, n.outputs[0], e.inputs[0])
    f = N("ShaderNodeEmission")
    f.name = "c_brume"
    f.inputs[0].default_value = (0.035, 0.085, 0.12, 1)
    m = N("ShaderNodeMixShader")
    lk(t, e.outputs[0], m.inputs[0])
    lk(t, f.outputs[0], m.inputs[1])
    lk(t, sh, m.inputs[2])
    lk(t, m.outputs[0], sortie)


def regle(nom, val, fr=None):
    for m in bpy.data.materials:
        if m.use_nodes and nom in m.node_tree.nodes:
            n = m.node_tree.nodes[nom]
            if n.type == "COMBXYZ":
                for i in range(3):
                    n.inputs[i].default_value = val[i]
                if fr is not None:
                    [n.inputs[i].keyframe_insert("default_value", frame=fr) for i in range(3)]
            else:
                n.outputs[0].default_value = val
                if fr is not None:
                    n.outputs[0].keyframe_insert("default_value", frame=fr)
