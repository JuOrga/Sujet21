"""L'ARBRE DES MÉMOIRES, rendu comme un OBJET (05/12) — le plateau, les
alvéoles et le cœur de l'écran `src/arbre`.

La première maquette de l'arbre était dessinée au trait, en SVG : juste dans
l'idée, mais « graphiquement ce n'est pas ça », une interface générique sans
matière. Ici l'arbre devient une pièce du laboratoire, vue de dessus : un
plateau d'acier sombre cerclé d'une lunette où luit l'écriture des humains
telle que le liquide la voit (les glyphes de game/paliers.ts), des alvéoles
de verre serties dans l'acier — rondes pour le liquide, à six pans pour la
glace, à huit pour le général, en nuée pour la vapeur — qui se REMPLISSENT
de lumière, et au centre le volume dans son berceau.

CE QUI EST RENDU, ET CE QUI NE L'EST PAS. Le contenu de l'arbre va beaucoup
bouger : rien de ce qui dépend d'un nœud précis n'est cuit dans une image.
Le plateau ne porte que ce qui ne bouge pas (lunette, secteurs, anneaux) ;
une alvéole est un sprite par FORME et par ÉTAT (éteinte, pleine), que
l'écran pose où la table le dit ; les conduites et les symboles restent
dessinés par l'écran. Ajouter un nœud ne demande donc aucun rendu.

Sans interface (le conteneur d'analyse n'a pas de carte graphique : Cycles
sur le processeur, ~25 s l'alvéole, ~4 min le plateau) :

    pip install bpy
    python3 tools/images/blender/arbre.py /tmp/arbre/rendus            # tout
    python3 tools/images/blender/arbre.py /tmp/arbre/rendus plateau    # une pièce
    python3 tools/images/arbre_planches.py /tmp/arbre/rendus           # → public/assets/arbre/

Unités : 1 = 500 unités de l'écran (le disque de l'écran tient dans ±1).
"""
import math
import os
import random
import sys

import bpy  # avant bmesh et mathutils : hors de Blender, c'est lui qui les apporte
import bmesh
from mathutils import Vector

# ---------------------------------------------------------------- la charte
BLEU = (0.39, 0.72, 0.90)       # le liquide, #63b7e6
GLACE = (0.66, 0.89, 1.00)      # la glace : un cran plus froid que #c6eeff, qui brûlait au blanc une fois allumé
VIOLET = (0.73, 0.64, 1.00)     # le général, la mémoire, #b9a4ff
AMBRE = (0.95, 0.79, 0.56)      # la vapeur, #f2c98e
MYSTERE = (0.79, 0.60, 1.00)    # #c99aff

# les quatre formes : (nom, teinte, fonction du contour)
RAYON_ECRAN = 500.0


def lin(c):
    """sRGB → linéaire (les teintes ci-dessus sont celles de la charte, en sRGB)"""
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


# ---------------------------------------------------------------- la scène
def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '16'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    return sc


def monde(sc, force=1.0):
    """Un ciel d'atelier : presque noir, avec une lueur froide en haut à gauche
    et un contre-jour bleu en bas à droite. Vu de dessus, un métal ne montre
    que ce qu'il reflète : sans ce ciel, tout le plateau serait un aplat noir."""
    w = bpy.data.worlds.new('atelier')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    co = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(co.outputs['Generated'], sep.inputs[0])
    # la lueur vient d'en haut à gauche : −x + y
    mix = nt.nodes.new('ShaderNodeMath')
    mix.operation = 'SUBTRACT'
    nt.links.new(sep.outputs['Y'], mix.inputs[0])
    nt.links.new(sep.outputs['X'], mix.inputs[1])
    rampe = nt.nodes.new('ShaderNodeValToRGB')
    e = rampe.color_ramp.elements
    e[0].position = 0.0
    e[0].color = (0.004, 0.012, 0.035, 1)
    e[1].position = 1.0
    e[1].color = (0.75, 0.86, 1.0, 1)
    m = rampe.color_ramp.elements.new(0.52)
    m.color = (0.012, 0.02, 0.04, 1)
    m2 = rampe.color_ramp.elements.new(0.3)
    m2.color = (0.03, 0.07, 0.16, 1)
    aj = nt.nodes.new('ShaderNodeMapRange')
    aj.inputs['From Min'].default_value = -1.4
    aj.inputs['From Max'].default_value = 1.4
    nt.links.new(mix.outputs[0], aj.inputs['Value'])
    nt.links.new(aj.outputs[0], rampe.inputs[0])
    fond = nt.nodes.new('ShaderNodeBackground')
    fond.inputs['Strength'].default_value = force
    nt.links.new(rampe.outputs[0], fond.inputs['Color'])
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(fond.outputs[0], out.inputs[0])


def camera(sc, large, px):
    cam = bpy.data.cameras.new('dessus')
    cam.type = 'ORTHO'
    cam.ortho_scale = large
    ob = bpy.data.objects.new('dessus', cam)
    ob.location = (0, 0, 6)
    sc.collection.objects.link(ob)
    sc.camera = ob
    sc.render.resolution_x = px
    sc.render.resolution_y = px
    sc.render.resolution_percentage = 100


def lampe(sc, nom, lieu, taille, watts, couleur=(1, 1, 1)):
    d = bpy.data.lights.new(nom, 'AREA')
    d.size = taille
    d.energy = watts
    d.color = couleur
    ob = bpy.data.objects.new(nom, d)
    ob.location = lieu
    # elle regarde l'origine
    ob.rotation_euler = (Vector((0, 0, 0)) - Vector(lieu)).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------- les matières
def matiere(nom, couleur, metal=1.0, rug=0.35, emission=None, force=0.0, vernis=0.0, grain=0.0):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*couleur, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rug
    if 'Coat Weight' in b.inputs:
        b.inputs['Coat Weight'].default_value = vernis
        b.inputs['Coat Roughness'].default_value = 0.06
    if emission is not None:
        b.inputs['Emission Color'].default_value = (*emission, 1)
        b.inputs['Emission Strength'].default_value = force
    if grain > 0:
        # un grain d'usinage : sans lui l'acier est un miroir de synthèse
        nt = m.node_tree
        bruit = nt.nodes.new('ShaderNodeTexNoise')
        bruit.inputs['Scale'].default_value = 90
        bruit.inputs['Detail'].default_value = 6
        bosse = nt.nodes.new('ShaderNodeBump')
        bosse.inputs['Strength'].default_value = grain
        bosse.inputs['Distance'].default_value = 0.004
        nt.links.new(bruit.outputs['Fac'], bosse.inputs['Height'])
        nt.links.new(bosse.outputs['Normal'], b.inputs['Normal'])
    return m


def matiere_liquide(nom, teinte, force=5.0):
    """Le verre PLEIN : une lumière qui a de l'épaisseur. Plus claire au cœur,
    plus dense au bord, traversée de volutes lentes — et un vernis par-dessus,
    pour que le dôme garde son reflet."""
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    c = lin(teinte)
    b.inputs['Base Color'].default_value = (c[0] * 0.25, c[1] * 0.25, c[2] * 0.25, 1)
    b.inputs['Metallic'].default_value = 0.0
    b.inputs['Roughness'].default_value = 0.12
    b.inputs['Coat Weight'].default_value = 1.0
    b.inputs['Coat Roughness'].default_value = 0.04
    co = nt.nodes.new('ShaderNodeTexCoord')
    # du centre de l'objet vers le bord
    # (à plat : sur une sphère, la distance au centre est la même partout, et le
    # cœur sortait d'un bleu uniforme, sans cœur clair ni bord dense)
    plat = nt.nodes.new('ShaderNodeVectorMath')
    plat.operation = 'MULTIPLY'
    plat.inputs[1].default_value = (1, 1, 0)
    nt.links.new(co.outputs['Object'], plat.inputs[0])
    lg = nt.nodes.new('ShaderNodeVectorMath')
    lg.operation = 'LENGTH'
    nt.links.new(plat.outputs['Vector'], lg.inputs[0])
    bruit = nt.nodes.new('ShaderNodeTexNoise')
    bruit.inputs['Scale'].default_value = 2.6
    bruit.inputs['Detail'].default_value = 3
    bruit.inputs['Distortion'].default_value = 1.6
    nt.links.new(co.outputs['Object'], bruit.inputs['Vector'])
    som = nt.nodes.new('ShaderNodeMath')
    som.operation = 'MULTIPLY_ADD'
    som.inputs[1].default_value = 0.38
    nt.links.new(bruit.outputs['Fac'], som.inputs[0])
    nt.links.new(lg.outputs['Value'], som.inputs[2])
    rampe = nt.nodes.new('ShaderNodeValToRGB')
    e = rampe.color_ramp.elements
    # au cœur : la teinte éclaircie (pas du blanc — un verre brûlé n'a plus de couleur)
    e[0].position = 0.1
    e[0].color = (c[0] * 0.55 + 0.4, c[1] * 0.55 + 0.4, c[2] * 0.55 + 0.42, 1)
    e[1].position = 1.0
    e[1].color = (c[0] * 0.16, c[1] * 0.18, c[2] * 0.26, 1)
    mi = rampe.color_ramp.elements.new(0.55)
    mi.color = (c[0] * 0.8, c[1] * 0.8, c[2] * 0.85, 1)
    nt.links.new(som.outputs[0], rampe.inputs[0])
    nt.links.new(rampe.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = force
    return m


# ---------------------------------------------------------------- la géométrie
def objet(sc, nom, bm, mat, biseau=0.0, segments=3, lisse=True):
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nom, me)
    sc.collection.objects.link(ob)
    me.materials.append(mat)
    if lisse:
        for p in me.polygons:
            p.use_smooth = True
    if biseau > 0:
        mo = ob.modifiers.new('biseau', 'BEVEL')
        mo.width = biseau
        mo.segments = segments
        mo.limit_method = 'ANGLE'
        mo.angle_limit = math.radians(35)
        mo.harden_normals = True
    # des arêtes franches là où l'angle est fort, lisses ailleurs
    lis = ob.modifiers.new('lisse', 'WEIGHTED_NORMAL')
    lis.keep_sharp = True
    return ob


def prisme(sc, nom, pts, z0, z1, mat, biseau=0.0, segments=3, trou=None):
    """Un contour (liste de (x, y), sens trigonométrique) extrudé de z0 à z1.
    `trou` : un second contour, pour une couronne."""
    bm = bmesh.new()
    bas = [bm.verts.new((x, y, z0)) for x, y in pts]
    haut = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bas[i], bas[j], haut[j], haut[i]))
    if trou is None:
        bm.faces.new(haut)
        bm.faces.new(reversed(bas))
    else:
        assert len(trou) == n, 'couronne : les deux contours doivent avoir le même nombre de points'
        tb = [bm.verts.new((x, y, z0)) for x, y in trou]
        th = [bm.verts.new((x, y, z1)) for x, y in trou]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((tb[j], tb[i], th[i], th[j]))
            bm.faces.new((haut[i], haut[j], th[j], th[i]))
            bm.faces.new((bas[j], bas[i], tb[i], tb[j]))
    bm.normal_update()
    return objet(sc, nom, bm, mat, biseau, segments)


def cercle(r, n=128, a0=0.0):
    return [(r * math.cos(a0 + 2 * math.pi * i / n), r * math.sin(a0 + 2 * math.pi * i / n)) for i in range(n)]


def polygone(r, cotes, a0, par_cote=8):
    """Un polygone régulier, chaque côté recoupé (pour le biseau et la couronne)."""
    coins = [(r * math.cos(a0 + 2 * math.pi * i / cotes), r * math.sin(a0 + 2 * math.pi * i / cotes)) for i in range(cotes)]
    pts = []
    for i in range(cotes):
        a, b = coins[i], coins[(i + 1) % cotes]
        for k in range(par_cote):
            t = k / par_cote
            pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return pts


def nuee(r, lobes=8, n=128, creux=0.11):
    """Le contour en nuée de la vapeur : un cercle festonné."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1 - creux + creux * abs(math.cos(lobes * a / 2)) ** 0.7
        pts.append((r * k * math.cos(a), r * k * math.sin(a)))
    return pts


def contour(forme, r, n=128):
    if forme == 'rond':
        return cercle(r, n)
    if forme == 'hexagone':
        return polygone(r * 1.09, 6, math.pi / 6, n // 6 + (1 if n % 6 else 0))[:n] if n % 6 else polygone(r * 1.09, 6, math.pi / 6, n // 6)
    if forme == 'octogone':
        return polygone(r * 1.06, 8, math.pi / 8, n // 8)
    if forme == 'nuee':
        return nuee(r * 1.07, 8, n)
    raise ValueError(forme)


def coussin(sc, nom, pts, z, bombe, mat, anneaux=10):
    """Un verre bombé posé sur un contour : le contour rétrécit vers le centre
    en montant. C'est le dôme d'une alvéole — son reflet fait tout le volume."""
    bm = bmesh.new()
    cercles = []
    for k in range(anneaux + 1):
        t = k / anneaux            # 0 au bord, 1 au centre
        e = 1 - t
        h = z + bombe * (1 - e ** 2.4)
        cercles.append([bm.verts.new((x * e, y * e, h)) for x, y in pts] if k < anneaux else [bm.verts.new((0, 0, z + bombe))])
    n = len(pts)
    for k in range(anneaux - 1):
        a, b = cercles[k], cercles[k + 1]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    a = cercles[anneaux - 1]
    c = cercles[anneaux][0]
    for i in range(n):
        bm.faces.new((a[i], a[(i + 1) % n], c))
    bm.normal_update()
    return objet(sc, nom, bm, mat)


def boulon(sc, x, y, z, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=20, ring_count=10, location=(x, y, z))
    ob = bpy.context.object
    ob.scale = (1, 1, 0.55)
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def rendre(sc, chemin, echantillons):
    sc.cycles.samples = echantillons
    sc.render.filepath = chemin
    bpy.ops.render.render(write_still=True)
    print('→', chemin)


# ---------------------------------------------------------------- une alvéole
FORMES = {
    'rond': BLEU,
    'hexagone': GLACE,
    'octogone': VIOLET,
    'nuee': AMBRE,
}


def alveole(sortie, forme, pleine, maitre=False, px=256, echantillons=56, teinte=None, nom=None, voile=False):
    """Une alvéole vue de dessus : la sertissure d'acier à la forme de sa
    branche, le verre bombé dedans. Éteinte, le verre est sombre et ne montre
    que son reflet ; pleine, il est rempli de lumière. Le maître porte une
    seconde couronne, crantée : il couronne sa branche.

    Le rayon 1 est celui du nœud à l'écran ; l'image couvre ±1,5 (l'ombre et
    le halo débordent)."""
    sc = vide()
    monde(sc, 1.0)
    camera(sc, 3.0, px)
    lampe(sc, 'cle', (-2.2, 2.4, 3.2), 2.2, 260, (1.0, 0.97, 0.92))
    lampe(sc, 'contre', (2.6, -2.2, 1.6), 2.5, 90, (0.45, 0.65, 1.0))
    teinte = teinte or FORMES[forme]
    acier = matiere('acier', (0.33, 0.36, 0.40), rug=0.32, grain=0.25)
    acier_sombre = matiere('acier-sombre', (0.05, 0.06, 0.075), rug=0.42, grain=0.3)
    n = 96 if forme in ('hexagone', 'octogone') else 128
    # l'ombre portée sur le plateau
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -0.001))
    sol = bpy.context.object
    sol.is_shadow_catcher = True
    # la sertissure : une couronne à la forme de la branche
    prisme(sc, 'sertissure', contour(forme, 1.0, n), 0.0, 0.16, acier, biseau=0.035, trou=contour(forme, 0.80, n))
    prisme(sc, 'fond', contour(forme, 0.82, n), 0.0, 0.05, acier_sombre)
    if maitre:
        # la couronne du maître : un second cercle, cranté, plus bas
        crans = []
        m = 128
        for i in range(m):
            a = 2 * math.pi * i / m
            k = 1.2 if (i // 4) % 4 != 3 else 1.13
            crans.append((k * math.cos(a), k * math.sin(a)))
        prisme(sc, 'couronne', crans, 0.0, 0.085, acier_sombre, biseau=0.02, trou=cercle(0.98, m))
        for i in range(8):
            a = math.pi / 8 + i * math.pi / 4
            boulon(sc, 1.105 * math.cos(a), 1.105 * math.sin(a), 0.085, 0.035, acier)
    if pleine:
        verre = matiere_liquide('plein', teinte, 1.5 if forme == 'hexagone' else 2.1)
    elif voile:
        # le quatrième état : un verre qui couve, sans jamais s'allumer
        verre = matiere('verre-voile', (0.03, 0.012, 0.06), metal=0.0, rug=0.07, vernis=1.0, emission=lin(MYSTERE), force=0.22)
    else:
        verre = matiere('verre-eteint', (0.012, 0.018, 0.03), metal=0.0, rug=0.07, vernis=1.0)
    coussin(sc, 'verre', contour(forme, 0.80, n), 0.05, 0.2, verre)
    suffixe = ('-maitre' if maitre else '') + ('-pleine' if pleine else '')
    rendre(sc, os.path.join(sortie, (nom or f'alveole-{forme}') + suffixe + '.png'), echantillons)


def coeur(sortie, px=512, echantillons=72):
    """Le volume, au centre : une sphère de verre pleine de liquide vivant,
    tenue par un berceau d'acier à quatre griffes. Rayon 1 = le cœur de l'écran."""
    sc = vide()
    monde(sc, 1.0)
    camera(sc, 3.2, px)
    lampe(sc, 'cle', (-2.2, 2.4, 3.4), 2.2, 320, (1.0, 0.97, 0.92))
    lampe(sc, 'contre', (2.6, -2.2, 1.6), 2.5, 120, (0.45, 0.65, 1.0))
    acier = matiere('acier', (0.33, 0.36, 0.40), rug=0.3, grain=0.25)
    acier_sombre = matiere('acier-sombre', (0.05, 0.06, 0.075), rug=0.42, grain=0.3)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -0.001))
    bpy.context.object.is_shadow_catcher = True
    prisme(sc, 'berceau', cercle(1.2, 160), 0.0, 0.14, acier, biseau=0.04, trou=cercle(1.0, 160))
    prisme(sc, 'embase', cercle(1.36, 160), 0.0, 0.06, acier_sombre, biseau=0.02, trou=cercle(1.18, 160))
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        # une griffe : un petit pavé qui mord sur le verre
        pts = []
        for dx, dy in ((-0.11, 0.86), (0.11, 0.86), (0.13, 1.4), (-0.13, 1.4)):
            pts.append((dx * math.cos(a - math.pi / 2) - dy * math.sin(a - math.pi / 2),
                        dx * math.sin(a - math.pi / 2) + dy * math.cos(a - math.pi / 2)))
        prisme(sc, f'griffe{i}', pts, 0.0, 0.24, acier, biseau=0.03)
        boulon(sc, 1.27 * math.cos(a), 1.27 * math.sin(a), 0.24, 0.05, acier_sombre)
    liquide = matiere_liquide('volume', BLEU, 2.6)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, segments=96, ring_count=48, location=(0, 0, 0.1))
    s = bpy.context.object
    s.scale = (1, 1, 0.62)
    s.data.materials.append(liquide)
    for p in s.data.polygons:
        p.use_smooth = True
    rendre(sc, os.path.join(sortie, 'coeur.png'), echantillons)


def cadenas(sortie, px=96, echantillons=48):
    """Le cadenas d'une voie fermée : un petit objet d'acier, pas un pictogramme."""
    sc = vide()
    monde(sc, 1.1)
    camera(sc, 2.6, px)
    lampe(sc, 'cle', (-2.2, 2.4, 3.2), 2.2, 240, (1.0, 0.97, 0.92))
    acier = matiere('acier', (0.42, 0.45, 0.5), rug=0.3, grain=0.15)
    sombre = matiere('acier-sombre', (0.07, 0.08, 0.1), rug=0.4)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -0.001))
    bpy.context.object.is_shadow_catcher = True
    # le fond : une pastille sombre, pour qu'il se lise sur un verre comme sur l'acier
    prisme(sc, 'pastille', cercle(1.0, 96), 0.0, 0.08, sombre, biseau=0.03)
    # l'anse
    bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.075, location=(0, 0.14, 0.16), major_segments=48, minor_segments=16)
    anse = bpy.context.object
    anse.scale = (1, 1.25, 1)
    anse.data.materials.append(acier)
    for p in anse.data.polygons:
        p.use_smooth = True
    # le corps
    corps = [(-0.44, -0.56), (0.44, -0.56), (0.44, 0.1), (-0.44, 0.1)]
    prisme(sc, 'corps', corps, 0.08, 0.3, acier, biseau=0.07, segments=4)
    prisme(sc, 'serrure', cercle(0.09, 24), 0.3, 0.31, sombre).location = (0, -0.22, 0)
    rendre(sc, os.path.join(sortie, 'cadenas.png'), echantillons)


def cadre(sortie, px=512, echantillons=64):
    """Le cadre de la fiche : une plaque d'instrument à coins coupés, boulonnée,
    autour d'une vitre sombre. L'écran l'étire en neuf morceaux (border-image) :
    les coins restent tels quels, les bords s'allongent — d'où des bords SANS
    détail, et tout ce qui se remarque (coupes, boulons) dans les coins."""
    sc = vide()
    monde(sc, 0.9)
    camera(sc, 2.0, px)
    lampe(sc, 'cle', (-1.8, 2.0, 3.0), 2.4, 170, (1.0, 0.97, 0.92))
    lampe(sc, 'contre', (2.2, -1.9, 1.4), 2.6, 60, (0.4, 0.62, 1.0))
    acier = matiere('acier', (0.30, 0.33, 0.37), rug=0.32, grain=0.12)
    sombre = matiere('acier-sombre', (0.045, 0.055, 0.07), rug=0.42, grain=0.15)
    vitre = matiere('vitre', (0.006, 0.011, 0.02), metal=0.0, rug=0.16, vernis=0.6)

    def coupe(d, c, par=6):
        """un rectangle ±d à coins coupés de c, chaque côté recoupé"""
        coins = [(d - c, -d), (d, -d + c), (d, d - c), (d - c, d), (-d + c, d), (-d, d - c), (-d, -d + c), (-d + c, -d)]
        pts = []
        for i in range(8):
            a, b = coins[i], coins[(i + 1) % 8]
            for k in range(par):
                pts.append((a[0] + (b[0] - a[0]) * k / par, a[1] + (b[1] - a[1]) * k / par))
        return pts

    prisme(sc, 'embase', coupe(0.985, 0.15), -0.02, 0.0, sombre)
    prisme(sc, 'cadre', coupe(0.97, 0.15), 0.0, 0.05, acier, biseau=0.012, trou=coupe(0.84, 0.1))
    prisme(sc, 'feuillure', coupe(0.86, 0.11), 0.0, 0.022, sombre, trou=coupe(0.8, 0.085))
    prisme(sc, 'vitre', coupe(0.82, 0.09), 0.0, 0.012, vitre)
    for sx in (-1, 1):
        for sy in (-1, 1):
            boulon(sc, sx * 0.845, sy * 0.905, 0.05, 0.022, sombre)
            boulon(sc, sx * 0.905, sy * 0.845, 0.05, 0.022, sombre)
    rendre(sc, os.path.join(sortie, 'cadre.png'), echantillons)


# ---------------------------------------------------------------- le plateau
# les glyphes du brouillage (game/paliers.ts) : quels quarts de la case sont pleins
# (haut-gauche, haut-droit, bas-gauche, bas-droit)
GLYPHES = [
    (0, 0, 1, 0), (0, 0, 0, 1), (1, 0, 0, 0), (0, 1, 0, 0), (1, 0, 0, 1), (0, 1, 1, 0), (1, 0, 1, 1),
    (0, 1, 1, 1), (1, 1, 1, 0), (1, 1, 0, 1), (1, 0, 1, 0), (0, 1, 0, 1), (1, 1, 0, 0), (0, 0, 1, 1),
]


def pave_polaire(sc, nom, r0, r1, a0, a1, z0, z1, mat, biseau=0.0, pas=None):
    """Un pavé courbe : entre deux rayons et deux angles (radians)."""
    n = pas or max(2, int(abs(a1 - a0) / math.radians(1.5)) + 1)
    ext = [(r1 * math.cos(a0 + (a1 - a0) * i / n), r1 * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    inte = [(r0 * math.cos(a1 - (a1 - a0) * i / n), r0 * math.sin(a1 - (a1 - a0) * i / n)) for i in range(n + 1)]
    return prisme(sc, nom, ext + inte, z0, z1, mat, biseau)


def matiere_tournee(nom, couleur, rug=0.34, aniso=0.85, vernis=0.0):
    """Un métal TOURNÉ : ses stries font le tour de l'axe, et la lumière y
    dessine un éventail. C'est ce reflet qui dit « pièce usinée » d'un coup d'œil."""
    m = matiere(nom, couleur, rug=rug, vernis=vernis)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Anisotropic'].default_value = aniso
    tg = nt.nodes.new('ShaderNodeTangent')
    tg.direction_type = 'RADIAL'
    tg.axis = 'Z'
    nt.links.new(tg.outputs['Tangent'], b.inputs['Tangent'])
    # des sillons fins, comme un disque : ils accrochent la lumière
    co = nt.nodes.new('ShaderNodeTexCoord')
    onde = nt.nodes.new('ShaderNodeTexWave')
    onde.wave_type = 'RINGS'
    onde.rings_direction = 'Z'
    onde.inputs['Scale'].default_value = 150
    onde.inputs['Distortion'].default_value = 0.0
    nt.links.new(co.outputs['Object'], onde.inputs['Vector'])
    bosse = nt.nodes.new('ShaderNodeBump')
    bosse.inputs['Strength'].default_value = 0.12
    bosse.inputs['Distance'].default_value = 0.002
    nt.links.new(onde.outputs['Fac'], bosse.inputs['Height'])
    nt.links.new(bosse.outputs['Normal'], b.inputs['Normal'])
    return m


def plateau(sortie, px=2048, echantillons=64):
    """Le plateau, sans un seul nœud : ce qui ne bouge pas quand le contenu
    change. L'image couvre ±1,04 (±520 unités de l'écran)."""
    rng = random.Random(21)
    sc = vide()
    monde(sc, 0.55)
    camera(sc, 2.08, px)
    lampe(sc, 'cle', (-1.6, 1.8, 3.0), 2.4, 150, (1.0, 0.97, 0.92))
    lampe(sc, 'contre', (2.2, -1.9, 1.4), 2.6, 55, (0.4, 0.62, 1.0))
    acier = matiere('acier', (0.30, 0.33, 0.37), rug=0.3, grain=0.2)
    acier_sombre = matiere('acier-sombre', (0.045, 0.055, 0.07), rug=0.4, grain=0.25)
    noir = matiere('rigole', (0.008, 0.012, 0.02), metal=0.3, rug=0.5)
    plancher = matiere_tournee('plancher', (0.022, 0.032, 0.05), rug=0.36, vernis=0.35)
    email = matiere('email', (0.02, 0.05, 0.08), metal=0.0, rug=0.3, emission=lin(BLEU), force=7.0)
    email_dort = matiere('email-dort', (0.02, 0.04, 0.06), metal=0.0, rug=0.3, emission=lin(BLEU), force=0.9)

    # le socle et le plancher tourné
    prisme(sc, 'socle', cercle(0.996, 256), -0.03, 0.0, acier_sombre)
    prisme(sc, 'plancher', cercle(0.884, 256), 0.0, 0.004, plancher)

    # les anneaux gravés : là où se posent les rangs de l'arbre
    # (GEO.rayons de src/arbre/modele.ts, divisés par 500 : à tenir d'accord avec lui)
    for r, l in ((0.256, 0.0022), (0.472, 0.0022), (0.652, 0.0022), (0.776, 0.0022)):
        prisme(sc, f'anneau{r}', cercle(r + l, 256), 0.004, 0.0065, acier, trou=cercle(r - l, 256))
    # le tour du cœur : des tirets qui luisent
    for i in range(48):
        a = 2 * math.pi * i / 48
        pave_polaire(sc, f'tiret{i}', 0.158, 0.166, a, a + math.radians(4.2), 0.004, 0.007, email)

    # les quatre secteurs : une nervure sur chaque diagonale, boulonnée
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        d = math.radians(0.32)
        pave_polaire(sc, f'nervure{i}', 0.215, 0.884, a - d, a + d, 0.004, 0.011, acier, biseau=0.002, pas=1)
        for r in (0.3, 0.52, 0.72):
            boulon(sc, r * math.cos(a), r * math.sin(a), 0.011, 0.008, acier)

    # la lunette : deux joncs d'acier, une rigole entre eux
    prisme(sc, 'jonc-dedans', cercle(0.908, 256), 0.0, 0.034, acier, biseau=0.006, trou=cercle(0.882, 256))
    prisme(sc, 'rigole', cercle(0.972, 256), 0.0, 0.018, noir, trou=cercle(0.906, 256))
    prisme(sc, 'jonc-dehors', cercle(0.996, 256), 0.0, 0.04, acier, biseau=0.007, trou=cercle(0.970, 256))
    # la graduation, sur le jonc du dedans
    for i in range(120):
        a = 2 * math.pi * i / 120
        long = 0.016 if i % 5 == 0 else 0.008
        d = math.radians(0.14 if i % 5 else 0.22)
        pave_polaire(sc, f'trait{i}', 0.884, 0.884 + long, a - d, a + d, 0.034, 0.0365, acier_sombre, pas=1)

    # dans la rigole : l'écriture des humains vue par le liquide. Quatre arcs de
    # glyphes, et aux quatre points cardinaux une plaque nue où l'écran écrit le
    # nom de la branche.
    cote = 0.0125                      # un quart de glyphe
    pas_glyphe = math.radians(2.9)
    for q in range(4):
        debut = q * math.pi / 2 + math.radians(17.5)
        for g in range(20):
            ac = debut + g * pas_glyphe
            masque = rng.choice(GLYPHES)
            mat = email if rng.random() > 0.22 else email_dort
            for k, plein in enumerate(masque):
                if not plein:
                    continue
                haut, droite = k < 2, k % 2 == 1
                r0 = 0.939 + (0.0008 if haut else -cote - 0.0008)
                # « droite » dans le sens de la lecture : en tournant à rebours des aiguilles
                da = (cote + 0.0008) / 0.939
                a0 = ac + (-da if droite else 0.0008 / 0.939)
                pave_polaire(sc, f'g{q}-{g}-{k}', r0, r0 + cote, a0, a0 + cote / 0.939, 0.018, 0.0225, mat, pas=2)
        # la plaque du nom, et ses deux voyants
        centre = q * math.pi / 2
        demi = math.radians(15.2)
        pave_polaire(sc, f'plaque{q}', 0.912, 0.966, centre - demi, centre + demi, 0.018, 0.024, acier_sombre, biseau=0.003)
        # deux voyants à la couleur de la branche (à droite la glace, en haut le
        # liquide, à gauche la vapeur, en bas le général)
        teinte = (GLACE, BLEU, AMBRE, VIOLET)[q]
        voyant = matiere(f'voyant{q}', (0.02, 0.03, 0.05), metal=0.0, rug=0.2, emission=lin(teinte), force=9.0)
        for sens in (-1, 1):
            a = centre + sens * math.radians(16.3)
            boulon(sc, 0.939 * math.cos(a), 0.939 * math.sin(a), 0.02, 0.0095, voyant)

    # quatre brides sur les diagonales : elles tiennent la lunette
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        d = math.radians(2.3)
        pave_polaire(sc, f'bride{i}', 0.868, 1.006, a - d, a + d, 0.0, 0.052, acier, biseau=0.006)
        for r in (0.895, 0.983):
            boulon(sc, r * math.cos(a), r * math.sin(a), 0.052, 0.011, acier_sombre)

    rendre(sc, os.path.join(sortie, 'plateau.png'), echantillons)

# ---------------------------------------------------------------- le pupitre
def pupitre(sortie, px=1920, echantillons=48):
    """La tôle du pupitre : ce sur quoi le plateau et l'écran de la fiche sont
    montés. Sans elle, le plateau rendu flottait sur un dégradé de page web et
    redevenait une image posée sur une interface. Des plaques, des joints, des
    boulons — rien qui doive tomber en face de quoi que ce soit : l'écran la
    recadre selon sa taille (background-size: cover). Pas d'ouïes ni de
    marquages : le premier essai en avait, et une ouïe tombait sous le titre."""
    rng = random.Random(7)
    sc = vide()
    sc.render.film_transparent = False
    monde(sc, 0.4)
    camera(sc, 3.2, px)
    sc.render.resolution_y = px * 10 // 16     # 3,2 × 2,0 : le 16:10 du Steam Deck
    lampe(sc, 'cle', (-2.4, 2.0, 3.4), 3.2, 420, (1.0, 0.97, 0.92))
    lampe(sc, 'contre', (3.0, -2.2, 1.8), 3.0, 110, (0.4, 0.62, 1.0))
    toles = [matiere(f'tole{i}', (0.05 + 0.012 * i, 0.06 + 0.013 * i, 0.078 + 0.015 * i), rug=0.42 + 0.05 * i, grain=0.3) for i in range(3)]
    fond = matiere('joint', (0.003, 0.004, 0.007), metal=0.2, rug=0.7)
    boulonne = matiere('boulon', (0.16, 0.18, 0.21), rug=0.35)

    def rect(x0, y0, x1, y1):
        return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

    prisme(sc, 'fond', rect(-1.8, -1.2, 1.8, 1.2), -0.04, -0.012, fond)
    # des plaques INÉGALES : régulières, la tôle devenait un carrelage
    xs = [-1.66, -1.2, -0.22, 0.56, 1.24, 1.66]
    ys = [-1.06, -0.56, 0.44, 1.06]
    jeu = 0.005
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            x0, x1, y0, y1 = xs[i] + jeu, xs[i + 1] - jeu, ys[j] + jeu, ys[j + 1] - jeu
            prisme(sc, f'plaque{i}{j}', rect(x0, y0, x1, y1), -0.012, 0.0, toles[rng.randrange(3)], biseau=0.004)
            for bx in (x0 + 0.04, x1 - 0.04):
                for by in (y0 + 0.04, y1 - 0.04):
                    boulon(sc, bx, by, 0.0, 0.0085, boulonne)
    rendre(sc, os.path.join(sortie, 'pupitre.png'), echantillons)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    SORTIE = args[0] if args else '/tmp/arbre/rendus'
    quoi = set(args[1:])
    os.makedirs(SORTIE, exist_ok=True)
    random.seed(21)
    if 'essai' in quoi:
        alveole(SORTIE, 'hexagone', False)
        alveole(SORTIE, 'hexagone', True)
        alveole(SORTIE, 'rond', True, maitre=True, px=320)
    if not quoi or 'alveoles' in quoi:
        for forme in FORMES:
            for maitre in (False, True):
                for pleine in (False, True):
                    alveole(SORTIE, forme, pleine, maitre=maitre, px=320 if maitre else 256)
        alveole(SORTIE, 'rond', False, nom='alveole-voile', voile=True)
        cadenas(SORTIE)
    if not quoi or 'coeur' in quoi:
        coeur(SORTIE)
    if not quoi or 'cadre' in quoi:
        cadre(SORTIE)
    if not quoi or 'plateau' in quoi:
        plateau(SORTIE)
    if not quoi or 'pupitre' in quoi:
        pupitre(SORTIE)
    if 'plateau-essai' in quoi:
        plateau(SORTIE, 1024, 32)
