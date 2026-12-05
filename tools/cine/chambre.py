"""La planche « la chambre » de l'ouverture (plan 5), rendue dans Blender.

Pourquoi ce script : le concepteur a demandé, le 05/12, que l'ouverture se
monte sans qu'il fournisse d'image. La chambre est la seule planche des
séquences I à IV qu'aucune image livrée ne couvre : une chambre la nuit, un
drap cloué sur la fenêtre et, derrière, une lumière de plein midi (le second
soleil), une radio allumée sur la table de chevet. Le drap est une vraie
simulation de tissu, accroché à trois clous : c'est lui qui fait l'image, la
lumière le traverse et fuit par ses bords.

    python3 tools/cine/chambre.py public/assets/cine/chambre.webp [largeur] [échantillons]

Sans interface : `pip install bpy` suffit (Cycles en CPU : 4 min 04 à
1600 × 900 et 96 échantillons dans le conteneur, mesuré le 05/12).
"""

import math
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector

SORTIE = Path(sys.argv[1] if len(sys.argv) > 1 else 'chambre.webp')
LARGEUR = int(sys.argv[2]) if len(sys.argv) > 2 else 1600
ECHANTILLONS = int(sys.argv[3]) if len(sys.argv) > 3 else 96

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def matiere(nom, couleur, rugosite=0.85, emission=None, force=0.0):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*couleur, 1)
    p.inputs['Roughness'].default_value = rugosite
    if emission:
        p.inputs['Emission Color'].default_value = (*emission, 1)
        p.inputs['Emission Strength'].default_value = force
    return m


def boite(nom, centre, taille, mat):
    bpy.ops.mesh.primitive_cube_add(location=centre)
    o = bpy.context.object
    o.name = nom
    o.scale = (taille[0] / 2, taille[1] / 2, taille[2] / 2)
    # l'échelle SEULE : par défaut transform_apply applique aussi position
    # et rotation, l'origine de chaque boîte tombait au centre du monde, et
    # la radio tournée de −22° pivotait autour de lui jusque sous la fenêtre
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    return o


# ---- la pièce : un mur du fond percé d'une fenêtre, un mur de gauche, le sol
mur = matiere('mur', (0.055, 0.058, 0.062), 0.95)
sol = matiere('sol', (0.045, 0.032, 0.022), 0.6)
boiserie = matiere('boiserie', (0.09, 0.075, 0.06), 0.7)
FX, FZ, FL, FH = 0.0, 1.55, 1.25, 1.45  # centre et taille de l'ouverture
boite('sol', (0, -2, -0.05), (8, 8, 0.1), sol)
boite('plafond', (0, -2, 2.85), (8, 8, 0.1), mur)
boite('mur-bas', (0, 0.06, (FZ - FH / 2) / 2), (8, 0.12, FZ - FH / 2), mur)
haut = FZ + FH / 2
boite('mur-haut', (0, 0.06, (haut + 2.8) / 2), (8, 0.12, 2.8 - haut), mur)
boite('mur-g', (-(FL / 2 + 2), 0.06, FZ), (4, 0.12, FH), mur)
boite('mur-d', ((FL / 2 + 2), 0.06, FZ), (4, 0.12, FH), mur)
boite('mur-cote', (-2.6, -2, 1.4), (0.1, 8, 2.8), mur)
# l'encadrement et l'appui : ils accrochent la lumière qui fuit
boite('appui', (FX, -0.08, FZ - FH / 2 - 0.02), (FL + 0.3, 0.22, 0.05), boiserie)
for sx in (-1, 1):
    boite(f'montant{sx}', (FX + sx * (FL / 2 + 0.03), -0.02, FZ), (0.06, 0.1, FH + 0.06), boiserie)
boite('linteau', (FX, -0.02, haut + 0.03), (FL + 0.12, 0.1, 0.06), boiserie)

# ---- dehors : le plein midi, en pleine nuit (un ciel blanc-bleu écrasant)
dehors = bpy.data.materials.new('dehors')
dehors.use_nodes = True
nt = dehors.node_tree
nt.nodes.clear()
em = nt.nodes.new('ShaderNodeEmission')
em.inputs['Color'].default_value = (0.86, 0.93, 1.0, 1)
em.inputs['Strength'].default_value = 7
out = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(em.outputs[0], out.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 1.6, 1.6), rotation=(math.radians(90), 0, 0))
ciel = bpy.context.object
ciel.scale = (8, 5, 1)
ciel.data.materials.append(dehors)
# le second soleil lui-même, haut et de biais, qui entre VERS la caméra : ses
# pinceaux traversent la brume et viennent tacher le sol
d_soleil = Vector((0.3, -1.0, -0.5)).normalized()
bpy.ops.object.light_add(type='SUN', rotation=(-d_soleil).to_track_quat('Z', 'Y').to_euler())
soleil = bpy.context.object.data
soleil.energy = 14
soleil.color = (0.9, 0.95, 1.0)
soleil.angle = math.radians(0.6)

# ---- le drap : un plan subdivisé, accroché à trois clous, simulé
DL, DH = FL + 0.22, FH + 0.12
bpy.ops.mesh.primitive_grid_add(x_subdivisions=56, y_subdivisions=64, size=1, location=(FX, -0.16, haut + 0.06 - DH / 2))
drap = bpy.context.object
drap.name = 'drap'
drap.rotation_euler = (math.radians(90), 0, 0)
drap.scale = (DL, DH, 1)
bpy.ops.object.transform_apply(rotation=True, scale=True)
# les clous ne sont pas aux coins : les coins retombent et la lumière s'y engouffre
clous_x = (FX - 0.5, FX + 0.04, FX + 0.52)
z_haut = max(v.co.z for v in drap.data.vertices)
z_bas = min(v.co.z for v in drap.data.vertices)
# les plis verticaux d'un drap qu'on a tendu à la hâte : une ondulation de
# départ, plus ample vers le bas, que la simulation laisse retomber
for v in drap.data.vertices:
    t = (z_haut - v.co.z) / (z_haut - z_bas)
    v.co.y += (0.03 * math.sin(v.co.x * 2 * math.pi / 0.26 + 1.7 * math.sin(v.co.x * 5.1))
               + 0.015 * math.sin(v.co.x * 2 * math.pi / 0.11)) * (0.25 + 0.75 * t)
pins = drap.vertex_groups.new(name='clous')
for v in drap.data.vertices:
    if v.co.z > z_haut - 1e-4 and any(abs(v.co.x - cx) < 0.035 for cx in clous_x):
        pins.add([v.index], 1.0, 'REPLACE')
mod = drap.modifiers.new('tissu', 'CLOTH')
mod.settings.quality = 6
mod.settings.mass = 0.25
mod.settings.tension_stiffness = 6
mod.settings.compression_stiffness = 2
mod.settings.bending_stiffness = 0.02
mod.settings.vertex_group_mass = 'clous'
mod.settings.effector_weights.gravity = 1.0
# un souffle léger depuis la fenêtre entrouverte : des plis qui ne tombent pas droit
bpy.ops.object.effector_add(type='WIND', location=(FX + 0.4, 0.6, FZ - 0.3), rotation=(math.radians(-90), 0, math.radians(8)))
vent = bpy.context.object
vent.field.strength = 3.0
vent.field.noise = 2.5
# ---- le lit, à gauche, la tête contre le mur de la fenêtre : un matelas, un
# oreiller, et une couverture jetée dessus (une seconde simulation de tissu)
# qui accroche la lumière blanche — quelqu'un essaie de dormir ici
couverture = matiere('couverture', (0.16, 0.17, 0.2), 0.95)
draps_lit = matiere('draps-lit', (0.5, 0.5, 0.52), 0.9)
LX0, LX1, LY0, LY1 = -2.35, -0.95, -3.6, -0.14
matelas = boite('matelas', ((LX0 + LX1) / 2, (LY0 + LY1) / 2, 0.24), (LX1 - LX0, LY1 - LY0, 0.48), draps_lit)
bm = matelas.modifiers.new('arrondi', 'BEVEL')
bm.width, bm.segments = 0.06, 4
oreiller = boite('oreiller', ((LX0 + LX1) / 2, LY1 - 0.32, 0.55), (0.9, 0.42, 0.14), draps_lit)
bo = oreiller.modifiers.new('arrondi', 'BEVEL')
bo.width, bo.segments = 0.06, 5
for o in (matelas, oreiller):
    o.modifiers.new('collision', 'COLLISION')
bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=56, size=1, location=((LX0 + LX1) / 2 + 0.1, (LY0 + LY1) / 2 - 0.35, 0.95))
couv = bpy.context.object
couv.scale = (1.9, 2.6, 1)
bpy.ops.object.transform_apply(scale=True)
mc = couv.modifiers.new('tissu', 'CLOTH')
mc.settings.quality = 5
mc.settings.mass = 0.4
mc.settings.bending_stiffness = 0.5
mc.collision_settings.use_self_collision = False
mc.point_cache.frame_start, mc.point_cache.frame_end = 1, 110

sc.frame_start, sc.frame_end = 1, 110
mod.point_cache.frame_start, mod.point_cache.frame_end = 1, 110
for f in range(1, 111):
    sc.frame_set(f)
# on fige la forme : le rendu ne relance pas la simulation
dg = bpy.context.evaluated_depsgraph_get()
for o in (drap, couv):
    fige = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = fige
    for poly in o.data.polygons:
        poly.use_smooth = True
couv.modifiers.new('epaisseur', 'SOLIDIFY').thickness = 0.02
couv.data.materials.append(couverture)
sol_drap = drap.modifiers.new('epaisseur', 'SOLIDIFY')
sol_drap.thickness = 0.004
tissu = bpy.data.materials.new('tissu')
tissu.use_nodes = True
nt = tissu.node_tree
nt.nodes.clear()
tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
tr.inputs['Color'].default_value = (0.95, 0.9, 0.8, 1)
di = nt.nodes.new('ShaderNodeBsdfDiffuse')
di.inputs['Color'].default_value = (0.75, 0.72, 0.66, 1)
mix = nt.nodes.new('ShaderNodeMixShader')
mix.inputs['Fac'].default_value = 0.55
out = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(di.outputs[0], mix.inputs[1])
nt.links.new(tr.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out.inputs[0])
drap.data.materials.append(tissu)
fer = matiere('fer', (0.2, 0.2, 0.21), 0.35)
for cx in clous_x:
    bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=0.05, location=(cx, -0.17, z_haut), rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(fer)

# ---- la table de chevet et la radio, au premier plan à droite
bois = matiere('bois', (0.07, 0.045, 0.03), 0.55)
TX, TY = 1.58, -1.24
boite('table', (TX, TY, 0.3), (0.5, 0.42, 0.6), bois)
boite('plateau', (TX, TY, 0.615), (0.56, 0.48, 0.03), bois)
bakelite = matiere('bakelite', (0.08, 0.06, 0.045), 0.3)
radio = boite('radio', (TX - 0.02, TY + 0.02, 0.74), (0.36, 0.16, 0.22), bakelite)
radio.rotation_euler = (0, 0, math.radians(-22))
bev = radio.modifiers.new('arrondi', 'BEVEL')
bev.width, bev.segments = 0.025, 4
grille = matiere('grille', (0.02, 0.02, 0.02), 0.8)
cadran = matiere('cadran', (0.1, 0.06, 0.02), 0.4, emission=(1.0, 0.55, 0.18), force=14.0)
c = Vector((TX - 0.02, TY + 0.02, 0.74))
# la face avant de la radio, tournée de −22° : vers la caméra
avant = Vector((-math.sin(math.radians(22)), -math.cos(math.radians(22)), 0)) * 0.081
droite = Vector((math.cos(math.radians(22)), -math.sin(math.radians(22)), 0))
for nom, dx, dz, taille, mat in (
    ('haut-parleur', -0.07, 0.0, (0.15, 0.004, 0.15), grille),
    ('cadran', 0.085, 0.035, (0.13, 0.004, 0.045), cadran),
):
    o = boite(nom, c + avant + droite * dx + Vector((0, 0, dz)), taille, mat)
    o.rotation_euler = (0, 0, math.radians(-22))
for dx in (0.05, 0.12):
    p = c + avant * 1.12 + droite * dx + Vector((0, 0, -0.05))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.018, depth=0.02, location=p, rotation=(math.radians(90), 0, math.radians(-22)))
    bpy.context.object.data.materials.append(fer)
# la lueur du cadran sur le plateau : la seule lumière chaude de la pièce
bpy.ops.object.light_add(type='POINT', location=c + avant * 2.2 + droite * 0.085 + Vector((0, 0, 0.02)))
lp = bpy.context.object.data
lp.energy, lp.color, lp.shadow_soft_size = 2.5, (1.0, 0.55, 0.2), 0.03

# ---- l'air de la pièce : une brume légère, pour que la lumière qui fuit se voie
bpy.ops.mesh.primitive_cube_add(location=(0, -2, 1.4))
brume = bpy.context.object
brume.scale = (3.9, 3.9, 1.38)
mb = bpy.data.materials.new('brume')
mb.use_nodes = True
nt = mb.node_tree
nt.nodes.clear()
vol = nt.nodes.new('ShaderNodeVolumePrincipled')
vol.inputs['Density'].default_value = 0.045
out = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(vol.outputs[0], out.inputs['Volume'])
brume.data.materials.append(mb)

# ---- la caméra, basse, de biais : la fenêtre au centre, la radio à droite.
# Basse à hauteur de lit (0,85 m) : le plateau de la table monte vers le
# milieu de l'image, et la radio sort de la bande où le lecteur écrit le
# texte (le bas de l'écran) — à 1,15 m, son cadran allumé luisait SOUS la
# réplique « comme une berceuse : »
bpy.ops.object.camera_add(location=(1.6, -3.3, 0.85))
cam = bpy.context.object
cible = Vector((0.3, 0.0, 1.18))
cam.rotation_euler = (cible - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 26
sc.camera = cam

monde = bpy.data.worlds.new('nuit')
monde.use_nodes = True
monde.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
sc.world = monde

sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = ECHANTILLONS
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.cycles.volume_bounces = 1
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.35
sc.render.resolution_x = LARGEUR
sc.render.resolution_y = LARGEUR * 9 // 16
sc.render.resolution_percentage = 100
png = Path(tempfile.mkdtemp()) / 'chambre.png'
sc.render.filepath = str(png)
bpy.ops.render.render(write_still=True)

from PIL import Image  # noqa: E402 — après le rendu : bpy embarque son propre Python

Image.open(png).convert('RGB').save(SORTIE, 'WEBP', quality=84, method=6)
print('écrit', SORTIE)
