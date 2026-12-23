"""LE DIAGRAMME DE PHASES, rendu comme une cuve d'instrument à trois bassins.
1 unité = 500 unités de l'écran ; le plateau fait 1200 × 1000.

    pip install bpy numpy pillow ; mkdir -p /tmp/arbre
    python3 tools/images/blender/arbre_nuage.py           # /tmp/arbre/nuage.png, la matière des nuages
    python3 tools/images/blender/arbre_phases.py 2000 48  # /tmp/arbre/plateau.png (~7 min sur 4 cœurs)

Les autres looks : arbre_plateaux.py et arbre_noeuds.py. Puis
tools/images/arbre_planches.py pour livrer."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
import arbre as A
from arbre import vide, monde, camera, lampe, matiere, prisme, cercle, boulon, rendre, lin, BLEU, GLACE, AMBRE, VIOLET, GLYPHES

def P(x, y): return ((x - 600) / 500, (500 - y) / 500)

def courbe(pts, n=90):
    """Catmull-Rom passant par les points"""
    p = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            a, b, c, d = p[i-1], p[i], p[i+1], p[i+2]
            out.append(tuple(0.5 * ((2*b[j]) + (-a[j]+c[j])*t + (2*a[j]-5*b[j]+4*c[j]-d[j])*t*t + (-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out

T, C = (455, 600), (965, 300)
FUSION = [T, (437, 440), (408, 250), (380, 40)]
VAPO = [T, (640, 562), (820, 455), C]
SUBLI = [T, (372, 700), (250, 800), (40, 892)]

def masque(w=1200, h=1000):
    """R glace, G eau, B vapeur — flou au-delà du point critique, où les deux se confondent"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    fu = np.array(courbe(FUSION)); su = np.array(courbe(SUBLI)); va = np.array(courbe(VAPO))
    xf = np.interp(yy[:, 0], fu[::-1, 1], fu[::-1, 0])            # x de la fusion, par ligne
    o = np.argsort(su[:, 0]); ys = np.interp(xx[0], su[o, 0], su[o, 1])
    ov = np.argsort(va[:, 0]); yv = np.interp(xx[0], va[ov, 0], va[ov, 1])
    xt, yt = T
    glace = np.where(yy < yt, xx < xf[:, None], (xx < xt) & (yy < ys[None, :]))
    # au-delà de C : la frontière continue, de plus en plus large et floue
    pente = (300 - 455) / (965 - 820)
    yv2 = np.where(xx[0] > C[0], C[1] + pente * 0.6 * (xx[0] - C[0]), yv)
    large = np.where(xx[0] > C[0], 1.5 + (xx[0] - C[0]) * 1.1, 1.5)
    vap = np.clip((yy - yv2[None, :]) / large[None, :] * 0.5 + 0.5, 0, 1)
    vap = np.where(xx < xt, (yy >= yt).astype(np.float32), vap)
    m = np.zeros((h, w, 4), np.float32); m[..., 3] = 1
    g = glace.astype(np.float32)
    m[..., 0] = g; m[..., 1] = (1 - g) * (1 - vap); m[..., 2] = (1 - g) * vap
    return m

def nd(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n

def plancher():
    m = bpy.data.materials.new('bassins'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    co = nd(nt, 'ShaderNodeTexCoord'); geo = co.outputs['Object']
    ms = masque(); img = bpy.data.images.new('masque', 1200, 1000, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    img.pixels.foreach_set(ms[::-1].ravel())
    ti = nd(nt, 'ShaderNodeTexImage', image=img, extension='EXTEND'); L(co.outputs['UV'], ti.inputs[0])
    sep = nd(nt, 'ShaderNodeSeparateColor'); L(ti.outputs[0], sep.inputs[0])

    def bruit(scale, detail=4, dist=0.0, vec=None):
        b = nd(nt, 'ShaderNodeTexNoise'); b.inputs['Scale'].default_value = scale; b.inputs['Detail'].default_value = detail; b.inputs['Distortion'].default_value = dist
        L(vec or geo, b.inputs['Vector']); return b
    def rampe(src, *stops):
        r = nd(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
        for p, c in stops[1:-1]: x = e.new(p); x.color = (*c, 1)
        L(src, r.inputs[0]); return r
    def deforme(amp, scale):
        b = bruit(scale, 2); s = nd(nt, 'ShaderNodeVectorMath', operation='SUBTRACT'); s.inputs[1].default_value = (0.5, 0.5, 0.5); L(b.outputs['Color'], s.inputs[0])
        k = nd(nt, 'ShaderNodeVectorMath', operation='SCALE'); k.inputs['Scale'].default_value = amp; L(s.outputs[0], k.inputs[0])
        a = nd(nt, 'ShaderNodeVectorMath', operation='ADD'); L(geo, a.inputs[0]); L(k.outputs[0], a.inputs[1]); return a.outputs[0]
    def bsdf(col, rug, bosse=None, f=0.3, d=0.01, emi=None, ef=0.0, vernis=0.0, metal=0.0):
        b = nd(nt, 'ShaderNodeBsdfPrincipled')
        if isinstance(col, tuple): b.inputs['Base Color'].default_value = (*col, 1)
        else: L(col, b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
        b.inputs['Coat Weight'].default_value = vernis; b.inputs['Coat Roughness'].default_value = 0.05
        if bosse is not None:
            bp = nd(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = f; bp.inputs['Distance'].default_value = d
            L(bosse, bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal']); L(bp.outputs[0], b.inputs['Coat Normal'])
        if emi is not None: L(emi, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = ef
        return b

    # LA GLACE : des plaques facettées, leurs fractures blanches, un givre
    vg = deforme(0.10, 3.0)
    v1 = nd(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v1.inputs['Scale'].default_value = 5.2; L(vg, v1.inputs['Vector'])
    v2 = nd(nt, 'ShaderNodeTexVoronoi', feature='F1'); v2.inputs['Scale'].default_value = 5.2; L(vg, v2.inputs['Vector'])
    v3 = nd(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v3.inputs['Scale'].default_value = 17; L(vg, v3.inputs['Vector'])
    ton = nd(nt, 'ShaderNodeSeparateColor'); L(v2.outputs['Color'], ton.inputs[0])
    cg = rampe(ton.outputs[0], (0.0, (0.004, 0.030, 0.068)), (1.0, (0.010, 0.072, 0.135)))
    fr = rampe(v1.outputs[0], (0.0, (0.62, 0.86, 0.98)), (0.022, (0.10, 0.22, 0.3)), (0.075, (0, 0, 0)))
    fr2 = rampe(v3.outputs[0], (0.0, (0.10, 0.17, 0.21)), (0.03, (0, 0, 0)))
    add = nd(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='ADD'); add.inputs[0].default_value = 1; L(fr.outputs[0], add.inputs[6]); L(fr2.outputs[0], add.inputs[7])
    hg = nd(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); L(ton.outputs[1], hg.inputs[0]); hg.inputs[1].default_value = 0.8
    pl = nd(nt, 'ShaderNodeMath', operation='MINIMUM'); L(v1.outputs[0], pl.inputs[0]); pl.inputs[1].default_value = 0.09
    pk = nd(nt, 'ShaderNodeMath', operation='MULTIPLY'); L(pl.outputs[0], pk.inputs[0]); pk.inputs[1].default_value = 9; L(pk.outputs[0], hg.inputs[2])
    glace = bsdf(cg.outputs[0], 0.40, hg.outputs[0], 0.5, 0.015, add.outputs[2], 0.20, 0.15)

    # L'EAU : une nappe profonde, sa houle lisse, les caustiques au fond
    ve = deforme(0.22, 2.2)
    houle = bruit(3.4, 1.5, 0.9)
    k1 = nd(nt, 'ShaderNodeTexVoronoi', feature='SMOOTH_F1'); k1.inputs['Scale'].default_value = 6.5; k1.inputs['Smoothness'].default_value = 0.35; L(ve, k1.inputs['Vector'])
    ca = rampe(k1.outputs[0], (0.0, (0, 0, 0)), (0.42, (0.0, 0.004, 0.012)), (0.66, (0.006, 0.09, 0.19)), (1.0, (0.10, 0.50, 0.80)))
    fond = rampe(bruit(1.3, 2).outputs[0], (0.3, (0.002, 0.014, 0.034)), (0.7, (0.006, 0.05, 0.095)))
    eau = bsdf(fond.outputs[0], 0.07, houle.outputs[0], 0.4, 0.05, ca.outputs[0], 0.34, 0.9)

    # LA VAPEUR : des volutes claires (nuage.py) derrière un verre à peine dépoli
    nu = nd(nt, 'ShaderNodeTexImage', image=bpy.data.images.load('/tmp/arbre/nuage.png'), extension='EXTEND'); L(co.outputs['UV'], nu.inputs[0])
    vapeur = bsdf((0.012, 0.011, 0.012), 0.5, None, emi=nu.outputs[0], ef=0.74)

    m1 = nd(nt, 'ShaderNodeMixShader'); L(sep.outputs[2], m1.inputs[0]); L(eau.outputs[0], m1.inputs[1]); L(vapeur.outputs[0], m1.inputs[2])
    m2 = nd(nt, 'ShaderNodeMixShader'); L(sep.outputs[0], m2.inputs[0]); L(m1.outputs[0], m2.inputs[1]); L(glace.outputs[0], m2.inputs[2])
    L(m2.outputs[0], nd(nt, 'ShaderNodeOutputMaterial').inputs[0])
    return m

def ruban(sc, nom, pts, demi, z0, z1, mat, biseau=0.0):
    """Un ruban épais le long d'une courbe (points écran)"""
    q = [P(*p) for p in pts]; g, d = [], []
    for i, (x, y) in enumerate(q):
        a, b = q[max(0, i-1)], q[min(len(q)-1, i+1)]
        tx, ty = b[0]-a[0], b[1]-a[1]; l = math.hypot(tx, ty) or 1
        g.append((x - ty/l*demi, y + tx/l*demi)); d.append((x + ty/l*demi, y - tx/l*demi))
    return prisme(sc, nom, d + g[::-1], z0, z1, mat, biseau)

def arrondi(x0, y0, x1, y1, r, k=10):
    pts = []
    for cx, cy, a in ((x1-r, y1-r, 0), (x0+r, y1-r, 90), (x0+r, y0+r, 180), (x1-r, y0+r, 270)):
        for i in range(k+1):
            t = math.radians(a + 90*i/k); pts.append((cx + r*math.cos(t), cy + r*math.sin(t)))
    return pts

def plateau(sortie, px=1200, ech=24):
    rng = random.Random(21); sc = vide(); monde(sc, 0.5); camera(sc, 2.4, px)
    sc.render.resolution_y = px * 1000 // 1200
    lampe(sc, 'cle', (-1.9, 1.8, 3.0), 2.2, 150, (1.0, 0.97, 0.92)); lampe(sc, 'contre', (2.4, -1.9, 1.4), 2.6, 55, (0.4, 0.62, 1.0))
    acier = matiere('acier', (0.30, 0.33, 0.37), rug=0.3, grain=0.2); sombre = matiere('sombre', (0.045, 0.055, 0.07), rug=0.4, grain=0.25)
    noir = matiere('rigole', (0.006, 0.009, 0.016), metal=0.3, rug=0.45)
    email = matiere('email', (0.02, 0.05, 0.08), metal=0.0, rug=0.3, emission=lin(BLEU), force=5.0); dort = matiere('dort', (0.02, 0.04, 0.06), metal=0.0, rug=0.3, emission=lin(BLEU), force=0.7)
    X, Y = 1.185, 0.985
    # le bâti : une embase, un jonc dehors, une gouttière, un jonc dedans
    prisme(sc, 'embase', arrondi(-X, -Y, X, Y, 0.09), -0.05, -0.022, sombre)
    prisme(sc, 'jonc', arrondi(-X, -Y, X, Y, 0.09), -0.022, 0.044, acier, 0.007, trou=arrondi(-X+0.03, -Y+0.03, X-0.03, Y-0.03, 0.07))
    bx0, by0, bx1, by1 = -1.095, -0.895, 1.125, 0.925      # le bassin : la gouttière est plus large à gauche et en bas (les deux axes)
    prisme(sc, 'gouttiere', arrondi(-X+0.028, -Y+0.028, X-0.028, Y-0.028, 0.07), -0.022, 0.012, noir, trou=arrondi(bx0-0.02, by0-0.02, bx1+0.02, by1+0.02, 0.06))
    prisme(sc, 'levre', arrondi(bx0-0.024, by0-0.024, bx1+0.024, by1+0.024, 0.06), -0.022, 0.036, acier, 0.006, trou=arrondi(bx0, by0, bx1, by1, 0.045))
    # le fond des trois bassins
    me = bpy.data.meshes.new('fond'); a = [(bx0-.015, by0-.015), (bx1+.015, by0-.015), (bx1+.015, by1+.015), (bx0-.015, by1+.015)]
    me.from_pydata([(x, y, 0) for x, y in a], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='UV')
    for k, (x, y) in enumerate(a): uv.data[k].uv = ((x + 1.2) / 2.4, (y + 1) / 2)
    f = bpy.data.objects.new('fond', me); sc.collection.objects.link(f); me.materials.append(plancher())
    # les trois frontières : une conduite d'acier à gorge creuse
    for nom, pts in (('fusion', FUSION), ('vapo', VAPO), ('subli', SUBLI)):
        c = [p for p in courbe(pts, 40) if 52 < p[0] < 1160 and 38 < p[1] < 948]
        ruban(sc, nom+'-pied', c, 0.026, -0.01, 0.012, sombre, 0.004)
        for s in (-1, 1):
            q = [P(*p) for p in c]; dec = []
            for i, (x, y) in enumerate(q):
                a, b = q[max(0, i-1)], q[min(len(q)-1, i+1)]; tx, ty = b[0]-a[0], b[1]-a[1]; l = math.hypot(tx, ty) or 1
                xx, yy = x - ty/l*0.0135*s, y + tx/l*0.0135*s; dec.append((xx*500+600, 500-yy*500))
            ruban(sc, f'{nom}{s}', dec, 0.0052, 0.0, 0.03, acier, 0.002)
        ruban(sc, nom+'-gorge', c, 0.0085, 0.0, 0.0155, noir)
    # le point triple et le point critique : deux embases tournées
    for (x, y), r in ((T, 0.125), (C, 0.085)):
        o = P(x, y); d = lambda R, n=128: [(o[0]+u, o[1]+v) for u, v in cercle(R, n)]
        prisme(sc, 'socle', d(r), 0.0, 0.032, sombre, 0.004); prisme(sc, 'bague', d(r*0.93), 0.0, 0.044, acier, 0.005, trou=d(r*0.8))
        for i in range(8):
            a = math.pi/8 + i*math.pi/4; boulon(sc, o[0]+r*0.965*math.cos(a), o[1]+r*0.965*math.sin(a), 0.032, 0.0055, acier)
    # des cristaux de givre qui ont poussé contre le bâti et la frontière, côté glace
    cristal = matiere('cristal', (0.16, 0.30, 0.40), metal=0.0, rug=0.12, vernis=1.0, emission=lin(GLACE), force=0.04)
    ms = masque(); fus = courbe(FUSION, 30); sub = courbe(SUBLI, 30)
    for i in range(120):
        w = rng.random()
        if w < 0.42: x, y, a = 60 + rng.random()*16, 60 + rng.random()*800, rng.uniform(-0.7, 0.7)
        elif w < 0.6: x, y, a = 70 + rng.random()*290, 46 + rng.random()*14, -math.pi/2 + rng.uniform(-0.6, 0.6)
        elif w < 0.8: p = rng.choice(fus[8:]); x, y, a = p[0]-18-rng.random()*8, p[1], math.pi + rng.uniform(-0.6, 0.6)
        else: p = rng.choice(sub[10:]); x, y, a = p[0]-8, p[1]-20-rng.random()*6, math.pi/2 + 0.4 + rng.uniform(-0.6, 0.6)
        if not (56 < x < 1150 and 42 < y < 940) or ms[int(y), int(x), 0] < 0.5: continue
        l, e = rng.uniform(0.022, 0.075), rng.uniform(0.006, 0.014); ox, oy = P(x, y)
        ct = [(-e, -e*0.6), (l*0.72, -e), (l, 0), (l*0.72, e), (-e, e*0.6)]
        prisme(sc, f'cr{i}', [(ox+u*math.cos(a)-v*math.sin(a), oy+u*math.sin(a)+v*math.cos(a)) for u, v in ct], 0.0, rng.uniform(0.012, 0.034), cristal, 0.003)
    # des gouttes posées sur la frontière, côté eau
    goutte = matiere('goutte', (0.02, 0.10, 0.17), metal=0.0, rug=0.03, vernis=1.0, emission=lin(BLEU), force=0.12)
    vap = courbe(VAPO, 30)
    for i in range(46):
        p = rng.choice(vap[8:]) if rng.random() < 0.6 else rng.choice(fus[8:])
        cote = -1 if p in vap else 1
        x, y = (p[0]+rng.uniform(-14, 14), p[1]-24-rng.random()*22) if cote < 0 else (p[0]+24+rng.random()*20, p[1])
        if not (56 < x < 1150 and 42 < y < 940) or ms[int(y), int(x), 1] < 0.9: continue
        ox, oy = P(x, y); r = rng.uniform(0.004, 0.013); boulon(sc, ox, oy, 0.0, r, goutte)
    # l'écriture des humains le long des deux axes, telle que le liquide la voit
    c = 0.0115
    def glyphe(ox, oy):
        mat = email if rng.random() > 0.25 else dort
        for k, plein in enumerate(rng.choice(GLYPHES)):
            if plein:
                x0, y0 = ox + (k % 2)*(c+0.0015), oy + (0 if k >= 2 else c+0.0015)
                prisme(sc, 'g', [(x0, y0), (x0+c, y0), (x0+c, y0+c), (x0, y0+c)], 0.012, 0.017, mat)
    for i in range(34):
        if 11 <= i <= 21: continue
        glyphe(-1.02 + i*0.0625, -0.948)
    for i in range(28):
        if 9 <= i <= 17: continue
        glyphe(-1.15, -0.83 + i*0.0625)
    prisme(sc, 'plaque-t', arrondi(-0.345, -0.952, 0.345, -0.919, 0.008), 0.012, 0.019, sombre, 0.002)
    prisme(sc, 'plaque-p', arrondi(-1.152, -0.275, -1.119, 0.275, 0.008), 0.012, 0.019, sombre, 0.002)
    for i in range(41): # la graduation sur la lèvre
        x = bx0 + 0.06 + i*(bx1-bx0-0.12)/40; h = 0.016 if i % 5 == 0 else 0.009
        prisme(sc, 'gr', [(x-0.0012, by0-0.02), (x+0.0012, by0-0.02), (x+0.0012, by0-0.02+h), (x-0.0012, by0-0.02+h)], 0.035, 0.0375, sombre)
    for x in (-X+0.075, X-0.075):
        for y in (-Y+0.075, Y-0.075):
            s = 0.062; prisme(sc, 'bride', arrondi(x-s, y-s, x+s, y+s, 0.02), 0.0, 0.054, acier, 0.006); boulon(sc, x, y, 0.054, 0.018, sombre)
    rendre(sc, os.path.join(sortie, 'phases.png'), ech)

if __name__ == '__main__':
    plateau('/tmp/arbre', int(sys.argv[1]) if len(sys.argv) > 1 else 1000, int(sys.argv[2]) if len(sys.argv) > 2 else 16)
