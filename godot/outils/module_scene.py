"""LES MODULES DE LA STATION, EN VRAIE 3D : la scène que biomes_modules.py
monte pour en faire une image, sortie en un maillage par matière (.glb).
    python3 module_glb.py <biome> <sortie.glb>
Les biseaux ne sont pas appliqués (dix fois plus de triangles, invisibles à
cette distance) ; les matières de Cycles deviennent des noms, que Godot habille.
"""
import sys, os, time, collections
import numpy as np
DOSSIER = os.environ.get('BLENDER_DOSSIER', '/home/user/Sujet21/tools/images/blender')
exec(compile(open(DOSSIER + '/biomes.py', encoding='utf-8').read().replace("if __name__ == '__main__':", 'if False:'), 'biomes', 'exec'), globals())
t = time.time()
nom, sortie = sys.argv[1], sys.argv[2]
module12(nom, mur=False)
print('scène', time.time() - t, flush=True)
for o in bpy.data.objects:
    for m in list(o.modifiers): o.modifiers.remove(m)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
lots = collections.defaultdict(list); cache = {}
for i in dg.object_instances:
    o = i.object
    if o.type != 'MESH': continue
    me = o.data; k = me.name
    if k not in cache:
        me.calc_loop_triangles(); n = len(me.loop_triangles)
        tl = np.empty(n * 3, 'i'); me.loop_triangles.foreach_get('loops', tl)
        vi = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', vi)
        co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co)
        no = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', no)
        cache[k] = (co.reshape(-1, 3)[vi[tl]], no.reshape(-1, 3)[tl], me.materials[0].name if me.materials else 'rien')
    co, no, mat = cache[k]
    M = np.array(i.matrix_world); lots[mat].append((co @ M[:3, :3].T + M[:3, 3], no @ np.linalg.inv(M[:3, :3])))
c = {k: sum(len(a) for a, _ in v) // 3 for k, v in lots.items()}
print('triangles', sum(c.values()), sorted(c.items(), key=lambda x: -x[1]), time.time() - t, flush=True)
np.savez_compressed(sortie, **{k + '|' + s: np.concatenate([x[j] for x in v]).astype('f4') for k, v in lots.items() for j, s in enumerate('vn')})
