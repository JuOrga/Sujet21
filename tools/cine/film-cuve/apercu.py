from chemins import FILM
from base import *
import cv2, post


def pose_maille(o, f):
    d = np.load(f)
    V, F = d["v"], d["f"]
    me = bpy.data.meshes.new("eau")
    me.vertices.add(len(V))
    me.vertices.foreach_set("co", V.ravel())
    me.loops.add(F.size)
    me.loops.foreach_set("vertex_index", F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set("loop_start", np.arange(len(F), dtype=np.int32) * 3)
    me.update(calc_edges=True)
    me.shade_smooth()
    old = o.data
    for m in old.materials:
        me.materials.append(m)
    o.data = me
    bpy.data.meshes.remove(old)


if __name__ == "__main__":
    D = sys.argv[1]
    L = [int(x) for x in sys.argv[2].split(",")]
    p = eval(sys.argv[3])
    v = eval(sys.argv[4])
    mm = float(sys.argv[5])
    S = sys.argv[6]
    sc = neuf(640, 268, 12)
    sc.cycles.use_adaptive_sampling = False
    sc.render.use_motion_blur = False
    w = sc.world.node_tree
    t = w.nodes.new("ShaderNodeTexGradient")
    bg = w.nodes["Background"]
    co = w.nodes.new("ShaderNodeTexCoord")
    r = w.nodes.new("ShaderNodeValToRGB")
    se = w.nodes.new("ShaderNodeSeparateXYZ")
    w.links.new(co.outputs["Generated"], se.inputs[0])
    w.links.new(se.outputs[2], r.inputs[0])
    w.links.new(r.outputs[0], bg.inputs[0])
    e = r.color_ramp.elements
    e[0].position = 0.0
    e[0].color = (0.01, 0.015, 0.02, 1)
    e[1].position = 1
    e[1].color = (2, 2.4, 2.6, 1)
    r.color_ramp.elements.new(0.55).color = (0.02, 0.05, 0.07, 1)
    me = bpy.data.meshes.new("x")
    me.materials.append(eau(dens=0.7, emi=0.10))
    o = bpy.data.objects.new("eau", me)
    sc.collection.objects.link(o)
    camera(p, v, mm)
    T = []
    for f in L:
        pose_maille(o, f"{D}/m_{f:04d}.npz")
        rendre(1, FILM + "/out/ap_" + str(os.getpid()) + ".exr")
        T.append(post.tirage(post.lire(FILM + "/out/ap_" + str(os.getpid()) + ".exr"), 1, 0, 640, 268))
    n = 3
    T += [T[0] * 0] * ((-len(T)) % n)
    cv2.imwrite(S, np.vstack([np.hstack(T[i : i + n]) for i in range(0, len(T), n)]), [1, 88])
