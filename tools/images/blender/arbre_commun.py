"""Un relief + des cartes de matière → un rendu Cycles. Repère de l'écran : 1200 × 1000, 500 = 1 unité."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.ndimage import gaussian_filter as flou, distance_transform_edt as edt, map_coordinates
from scipy.spatial import cKDTree
from PIL import Image
import arbre_phases as Q
W, H, K = 1200, 1000, float(os.environ.get("K", 1.5))
w, h = int(W * K), int(H * K)
yy, xx = (np.mgrid[0:h, 0:w].astype(np.float32) + .5) / K
rng = np.random.default_rng(21)
C3 = lambda s: np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
def pas(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): t = t[..., None] if np.ndim(t) == 2 else t; return a + (b - a) * t
def rampe(t, *st):
    o = np.zeros((*t.shape, 3), np.float32)
    for j in range(3): o[..., j] = np.interp(t, [s[0] for s in st], [C3(s[1])[j] for s in st])
    return o
def bruit(s, forme=None):
    f = forme or (h, w); e = max(1, int(s / 3)); n = flou(rng.standard_normal((f[0] // e + 8, f[1] // e + 8)).astype(np.float32), s / e, mode='wrap')
    y, x = np.mgrid[0:f[0], 0:f[1]].astype(np.float32); n = map_coordinates(n, [y / e + 2, x / e + 2], order=1); n -= n.mean(); return n / n.std()
def cellules(taille, X, Y, aire=(W, H)):
    """voronoi : distance au bord, numéro de cellule, écart au centre"""
    n = int(aire[0] * aire[1] / taille**2 * 1.3); p = rng.random((n, 2)) * [aire[0] + 300, aire[1] + 300] - 150
    d, i = cKDTree(p).query(np.stack([X.ravel(), Y.ravel()], 1), k=2, workers=-1); s = X.shape
    a, b = p[i[:, 0]], p[i[:, 1]]; m = (a + b) / 2; u = b - a; u /= np.linalg.norm(u, axis=1)[:, None]
    bord = ((m - np.stack([X.ravel(), Y.ravel()], 1)) * u).sum(1)
    return bord.reshape(s), i[:, 0].reshape(s), (X - a[:, 0].reshape(s)), (Y - a[:, 1].reshape(s)), n
def frontieres():
    """distance (en unités d'écran) à chaque ligne, et les trois territoires"""
    from PIL import ImageDraw
    def dist(pts):
        im = Image.new('L', (w, h), 255); ImageDraw.Draw(im).line([(x * K, y * K) for x, y in pts], fill=0, width=1); return edt(np.array(im) > 0).astype(np.float32) / K
    D = {k: dist(Q.courbe(p, 60)) for k, p in (('f', Q.FUSION), ('v', Q.VAPO), ('s', Q.SUBLI))}
    m = np.array(Image.fromarray((Q.masque()[..., :3] * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), np.float32) / 255
    return D, m[..., 0], m[..., 1], m[..., 2]
def nuage():
    return np.array(Image.open('/tmp/arbre/nuage.png').convert('L').resize((w, h), Image.BICUBIC), np.float32) / 255

def rendre(nom, haut, rgb, alpha, rug, emi=None, metal=None, vernis=0.0, lampes=(), ciel=(.5, .6, .8), cielf=.4, px=1800, ech=20, ez=1.0, mat_=False):
    import bpy
    from arbre import vide, camera, lampe
    sc = vide(); f = haut.shape; L_, H_ = f[1] / K / 500, f[0] / K / 500
    camera(sc, max(L_, H_), px); sc.render.resolution_y = round(px * f[0] / f[1])
    wd = bpy.data.worlds.new('c'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background'] if 'Background' in wd.node_tree.nodes else wd.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (*ciel, 1); bg.inputs[1].default_value = cielf
    for i, (lieu, taille, watts, coul) in enumerate(lampes): lampe(sc, f'l{i}', lieu, taille, watts, coul)
    for o in sc.objects:
        if o.type == 'LIGHT' and mat_: o.visible_glossy = False
    n, m = f; X, Y = np.meshgrid((np.arange(m) + .5) / m * L_ - L_ / 2, H_ / 2 - (np.arange(n) + .5) / n * H_)
    co = np.stack([X, Y, haut * ez], -1).astype(np.float32).reshape(-1)
    i = np.arange((n - 1) * m).reshape(n - 1, m)[:, :-1].ravel().astype(np.int32); q = np.stack([i, i + m, i + m + 1, i + 1], 1).ravel()
    me = bpy.data.meshes.new('r'); me.vertices.add(n * m); me.vertices.foreach_set('co', co); me.loops.add(len(q)); me.loops.foreach_set('vertex_index', q)
    me.polygons.add(len(i)); me.polygons.foreach_set('loop_start', np.arange(0, len(q), 4, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(i), bool))
    uv = me.uv_layers.new(name='UV'); U = np.stack([(q % m + .5) / m, 1 - (q // m + .5) / n], 1).astype(np.float32); uv.data.foreach_set('uv', U.ravel())
    ob = bpy.data.objects.new('r', me); sc.collection.objects.link(ob)
    mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); T = nt.nodes.new('ShaderNodeTexCoord')
    def carte(nm, a):
        b = bpy.data.images.new(nm, m, n, float_buffer=True, alpha=False); b.colorspace_settings.name = 'Non-Color'; r = np.ones((n, m, 4), np.float32)
        r[..., :3] = a if a.ndim == 3 else a[..., None]; b.pixels.foreach_set(r[::-1].ravel()); t = nt.nodes.new('ShaderNodeTexImage'); t.image = b; t.extension = 'EXTEND'; nt.links.new(T.outputs['UV'], t.inputs[0]); return t.outputs[0]
    B = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(carte('c', np.clip(rgb, 0, 1) ** 2.2), B.inputs['Base Color']); nt.links.new(carte('r', rug), B.inputs['Roughness'])
    if emi is not None: nt.links.new(carte('e', np.clip(emi, 0, 4) ** 2.2), B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value = 1
    if metal is not None: nt.links.new(carte('mt', metal), B.inputs['Metallic'])
    B.inputs['Coat Weight'].default_value = vernis; B.inputs['Coat Roughness'].default_value = .04
    O = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(B.outputs[0], O.inputs[0]); me.materials.append(mt)
    sc.cycles.samples = ech; sc.cycles.max_bounces = 3; sc.render.image_settings.color_depth = '8'; sc.render.filepath = f'/tmp/arbre/{nom}.brut.png'; bpy.ops.render.render(write_still=True)
    im = Image.open(f'/tmp/arbre/{nom}.brut.png').convert('RGB'); a = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS); im.putalpha(a); im.save(f'/tmp/arbre/{nom}.png'); print('→', nom, im.size)
