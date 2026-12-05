"""La planche « le dessin aux deux soleils » de l'ouverture (plans 7 et 8),
rendue dans Blender.

Pourquoi ce script : le 05/12, le concepteur n'a plus voulu des draps
cloués aux fenêtres ni de la radio qui rassurait (l'ancienne planche
« chambre »). À la place : « Dans les écoles, les enfants se sont mis à
dessiner deux soleils. Leurs parents, eux, savaient ce que le second
annonçait. » L'image est ce dessin, posé sur un pupitre d'école, en pleine
nuit, sous la lumière du second soleil qui entre par la fenêtre. La lumière
est celle de la chambre (blanc-bleu, écrasante) : c'est la même nuit.

La feuille est tracée à plat par dessin_enfant.py (le crayon de cire), puis
posée ici : un papier qui gondole un peu, des crayons autour, l'ombre de la
croisée de la fenêtre sur le pupitre.

    python3 tools/cine/dessin.py public/assets/cine/dessin.webp [largeur] [échantillons]

Sans interface : `pip install bpy` suffit (Cycles en CPU).
"""

import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Euler, Vector

SORTIE = Path(sys.argv[1] if len(sys.argv) > 1 else 'dessin.webp')
LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 2560  # le format des planches depuis le soir du 05/12
ECHANTILLONS = int(sys.argv[3]) if len(sys.argv) > 3 else 96

TMP = Path(tempfile.mkdtemp())
FEUILLE = TMP / 'feuille.png'
subprocess.run([sys.executable, str(Path(__file__).with_name('dessin_enfant.py')), str(FEUILLE)], check=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def matiere(nom, couleur, rugosite=0.8):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*couleur, 1)
    p.inputs['Roughness'].default_value = rugosite
    return m


def boite(nom, centre, taille, mat, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=centre)
    o = bpy.context.object
    o.name = nom
    o.scale = (taille[0] / 2, taille[1] / 2, taille[2] / 2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


# ---- le pupitre : un bois sombre, verni, usé
bois = bpy.data.materials.new('pupitre')
bois.use_nodes = True
nt = bois.node_tree
p = nt.nodes['Principled BSDF']
p.inputs['Roughness'].default_value = 0.45
coord = nt.nodes.new('ShaderNodeTexCoord')
etire = nt.nodes.new('ShaderNodeMapping')
etire.inputs['Scale'].default_value = (2.0, 40.0, 2.0)  # les veines, dans le sens de la planche
veines = nt.nodes.new('ShaderNodeTexNoise')
veines.inputs['Scale'].default_value = 6.0
veines.inputs['Detail'].default_value = 8.0
rampe = nt.nodes.new('ShaderNodeValToRGB')
rampe.color_ramp.elements[0].color = (0.03, 0.017, 0.009, 1)
rampe.color_ramp.elements[1].color = (0.085, 0.048, 0.024, 1)
nt.links.new(coord.outputs['Object'], etire.inputs['Vector'])
nt.links.new(etire.outputs['Vector'], veines.inputs['Vector'])
nt.links.new(veines.outputs['Fac'], rampe.inputs['Fac'])
nt.links.new(rampe.outputs['Color'], p.inputs['Base Color'])
boite('pupitre', (0, 0.1, -0.02), (1.4, 0.9, 0.04), bois)

# ---- la feuille : un A4 à l'italienne qui gondole un peu, un coin relevé
bpy.ops.mesh.primitive_grid_add(x_subdivisions=90, y_subdivisions=64, size=1, location=(0, 0, 0))
feuille = bpy.context.object
feuille.scale = (0.297, 0.21, 1)
bpy.ops.object.transform_apply(scale=True)
for v in feuille.data.vertices:
    x, y = v.co.x, v.co.y
    # le coin bas droit se soulève (la feuille a été roulée dans un cartable)
    u = max(0.0, (x - 0.06) / 0.09) * max(0.0, (-y - 0.02) / 0.085)
    # toujours AU-DESSUS du plateau (z = 0) : à 0,7 mm près, les creux de
    # l'ondulation passaient dessous et le bois perçait la feuille en ronds
    v.co.z = 0.002 + 0.0012 * math.sin(x * 21 + 0.4) * math.sin(y * 17) + 0.016 * u * u
for poly in feuille.data.polygons:
    poly.use_smooth = True
feuille.rotation_euler = (0, 0, math.radians(-4))
papier = bpy.data.materials.new('papier')
papier.use_nodes = True
nt = papier.node_tree
p = nt.nodes['Principled BSDF']
p.inputs['Roughness'].default_value = 0.9
img = nt.nodes.new('ShaderNodeTexImage')
img.image = bpy.data.images.load(str(FEUILLE))
nt.links.new(img.outputs['Color'], p.inputs['Base Color'])
feuille.data.materials.append(papier)

# ---- les crayons de cire, autour et sur la feuille
def crayon(couleur, centre, angle, longueur=0.085, use=0.0):
    m = matiere(f'cire{couleur}', couleur, 0.5)
    papier_c = matiere(f'etui{couleur}', tuple(c * 0.55 + 0.25 for c in couleur), 0.85)
    r = 0.0045
    d = Vector((math.cos(angle), math.sin(angle), 0))
    corps = longueur * (1 - use)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=corps,
                                        location=Vector(centre) + Vector((0, 0, r)),
                                        rotation=(0, math.radians(90), angle))
    bpy.context.object.data.materials.append(m)
    # l'étui de papier, un peu plus large, sur les deux tiers
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r * 1.06, depth=corps * 0.66,
                                        location=Vector(centre) + Vector((0, 0, r)) - d * corps * 0.12,
                                        rotation=(0, math.radians(90), angle))
    bpy.context.object.data.materials.append(papier_c)
    # la pointe, usée de biais
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, radius2=r * 0.35, depth=0.011,
                                    location=Vector(centre) + Vector((0, 0, r)) + d * (corps / 2 + 0.0055),
                                    rotation=(0, math.radians(90), angle))
    bpy.context.object.data.materials.append(m)


crayon((0.30, 0.72, 0.92), (0.105, -0.082, 0.001), math.radians(158), use=0.25)  # le bleu, sur l'herbe
crayon((0.98, 0.80, 0.12), (-0.205, 0.02, 0.0), math.radians(78))
crayon((0.30, 0.66, 0.22), (-0.19, -0.085, 0.0), math.radians(64), use=0.4)
crayon((0.85, 0.16, 0.12), (0.215, 0.105, 0.0), math.radians(-118), use=0.55)

# ---- la lumière : le second soleil, par la fenêtre. La baie découpe un
# carré de plein jour sur le pupitre ; tout le reste de la classe est noir.
# Pas de croisée : son ombre barrait le dessin, qu'on ne lisait plus
d_soleil = Vector((-0.42, -0.5, -0.76)).normalized()
bpy.ops.object.light_add(type='SUN', rotation=(-d_soleil).to_track_quat('Z', 'Y').to_euler())
soleil = bpy.context.object.data
soleil.energy = 9
soleil.color = (0.88, 0.94, 1.0)
soleil.angle = math.radians(1.2)

bpy.ops.object.empty_add(location=Vector((-0.01, 0.05, 0)) - d_soleil * 0.95)
cadre = bpy.context.object
cadre.rotation_euler = (-d_soleil).to_track_quat('Z', 'Y').to_euler()
mur = matiere('mur', (0.05, 0.05, 0.05), 0.9)
# la baie, au centre de son repère, dans un mur de 4 m
BL, BH = 0.40, 0.27
for nom, c, t in (
    ('mur-g', (-(BL / 2 + 1), 0, 0), (2, 4, 0.02)),
    ('mur-d', ((BL / 2 + 1), 0, 0), (2, 4, 0.02)),
    ('mur-h', (0, (BH / 2 + 1), 0), (BL, 2, 0.02)),
    ('mur-b', (0, -(BH / 2 + 1), 0), (BL, 2, 0.02)),
):
    boite(nom, c, t, mur, parent=cadre)

monde = bpy.data.worlds.new('classe')
monde.use_nodes = True
monde.node_tree.nodes['Background'].inputs['Color'].default_value = (0.012, 0.016, 0.024, 1)
sc.world = monde

# ---- la caméra : au-dessus du pupitre, un peu de biais, comme un enfant
# penché sur sa feuille. La feuille tient le HAUT de l'image : le bas est
# la bande où le lecteur écrit les sous-titres, et un texte clair sur le
# papier blanc ne se lisait pas (premier rendu) ; il y faut le bois sombre,
# hors du carré de lumière
bpy.ops.object.camera_add(location=(0.0, -0.44, 0.60))
cam = bpy.context.object
cible = Vector((0.0, -0.05, 0.0))
cam.rotation_euler = (cible - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 50
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = (cible - cam.location).length
cam.data.dof.aperture_fstop = 4.0
sc.camera = cam

sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = ECHANTILLONS
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
# luminance moyenne ≤ 0,50 (docs/ouverture.md §4) : le papier blanc tire
# l'image vers le haut, c'est la pose qui la ramène
sc.view_settings.exposure = -0.8
sc.render.resolution_x = LARGEUR
sc.render.resolution_y = LARGEUR * 9 // 16
sc.render.resolution_percentage = 100
png = TMP / 'dessin.png'
sc.render.filepath = str(png)
bpy.ops.render.render(write_still=True)

from PIL import Image  # noqa: E402 — après le rendu : bpy embarque son propre Python

Image.open(png).convert('RGB').save(SORTIE, 'WEBP', quality=84, method=6)
print('écrit', SORTIE)
