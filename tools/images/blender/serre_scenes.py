"""LES SCÈNES DE LA SERRE — ce qui s'y passe pendant qu'on joue (02/12).

Le décor de la serre est une image fixe ; le concepteur voulait « quelque
chose de plus animé », sur le modèle de l'humain qu'on aperçoit derrière la
vitre du hub, mais DÉTAILLÉ (au hub il est caché par le verre), « un style
de personnage un peu comme le jeu Inside, dans leur structure 3D ». Pas une
copie : un personnage à nous, dans cet esprit — un visage sans traits, des
volumes lisses et simples, une silhouette fine, une lumière douce qui modèle.

Trois scènes retenues : le RELEVÉ (un scientifique prélève à la pipette dans
une cuve d'algues), le DRONE D'ARROSAGE, le BRAS DE SEMIS. Chacune sort en
séquence d'images détourées, à l'échelle des pièces de la serre (serre.py :
1024 px par salle, 1 m = 0,244 salle), caméra orthographique de face.

Le personnage est un pantin : des segments lisses (capsules effilées) pendus
à une chaîne d'empties — hanche, torse, cou, tête, épaules, bras, mains,
cuisses, jambes, pieds. Pas d'armature ni de peau : rien qui casse en
rendu sans interface, et des articulations cachées par le recouvrement des
volumes. La blouse est un fourreau évasé lié au torse, sa jupe aux cuisses.

Sans interface :
    python3 -c "DOSSIER='tools/images/blender'; exec(open(DOSSIER + '/serre_scenes.py').read()); essai('/tmp/essai.png')"
"""
import bpy, bmesh, math, os
from mathutils import Vector, Euler

M = 0.244          # un mètre, en salles (serre.py)
PX = 1024          # pixels par salle


# ------------------------------------------------------------------ l'atelier
def vide():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for b in list(coll):
            coll.remove(b)


def matiere(nom, couleur, rugosite=0.6, sss=0.0, emission=None, force=0.0):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1)
    b.inputs['Roughness'].default_value = rugosite
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.02, 0.012, 0.01)
    if emission:
        b.inputs['Emission Color'].default_value = (*emission, 1)
        b.inputs['Emission Strength'].default_value = force
    return m


def capsule(nom, longueur, r0, r1, mat, seg=20, anneaux=8):
    """une capsule EFFILÉE le long de -z (de l'articulation vers le bout) :
    rayon r0 en haut, r1 en bas, deux demi-sphères aux bouts. L'origine est
    l'articulation : tourner l'objet, c'est plier le membre"""
    bm = bmesh.new()
    rangs = []
    # profil : demi-sphère haute, fût, demi-sphère basse
    prof = []
    for i in range(anneaux + 1):
        a = math.pi / 2 * (1 - i / anneaux)
        prof.append((r0 * math.cos(a), r0 * math.sin(a)))
    for i in range(1, 6):
        t = i / 6
        prof.append((r0 + (r1 - r0) * t, -longueur * t))
    for i in range(anneaux + 1):
        a = math.pi / 2 * i / anneaux
        prof.append((r1 * math.cos(a), -longueur - r1 * math.sin(a)))
    for r, z in prof:
        anneau = []
        for j in range(seg):
            t = 2 * math.pi * j / seg
            anneau.append(bm.verts.new((max(r, 1e-5) * math.cos(t), max(r, 1e-5) * math.sin(t), z)))
        rangs.append(anneau)
    for a, b in zip(rangs, rangs[1:]):
        for j in range(seg):
            bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(nom, me)
    o.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(o)
    return o


def ellipsoide(nom, rx, ry, rz, mat, seg=32):
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * rx, v.co.y * ry, v.co.z * rz))
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(nom, me)
    o.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(o)
    return o


def fourreau(nom, sections, mat, seg=28):
    """un tube lofté de section elliptique : sections = [(z, rx, ry, dy)…] de
    haut en bas — la blouse, sa jupe"""
    bm = bmesh.new()
    rangs = []
    for z, rx, ry, dy in sections:
        rangs.append([bm.verts.new((rx * math.cos(2 * math.pi * j / seg), dy + ry * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
    for a, b in zip(rangs, rangs[1:]):
        for j in range(seg):
            bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(nom, me)
    o.data.materials.append(mat)
    sol = o.modifiers.new('epaisseur', 'SOLIDIFY')
    sol.thickness = 0.006
    bpy.context.scene.collection.objects.link(o)
    return o


def joint(nom, parent, pos):
    e = bpy.data.objects.new(nom, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = pos
    e.rotation_mode = 'XYZ'
    return e


def accroche(o, j, pos=(0, 0, 0), rot=(0, 0, 0)):
    o.parent = j
    o.location = pos
    o.rotation_euler = rot
    return o


# --------------------------------------------------------------- le personnage
def chair(nom, points, aretes, mat, subdiv=2):
    """UNE PEAU SUR LE SQUELETTE : des sommets posés aux articulations
    (points = [(joint, décalage local, rayon x, rayon y)…], en mètres),
    reliés par des arêtes, habillés par le modificateur Skin puis lissés.
    Chaque sommet est accroché (Hook) à son articulation : le corps plie
    avec elle. Des capsules rigides laissaient des coudes et une taille
    cassés — le premier essai se lisait comme un mannequin de bois"""
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new(nom)
    co = [(e.matrix_world @ Vector(tuple(x * M for x in d))) for e, d, _, _ in points]
    me.from_pydata(co, aretes, [])
    o = bpy.data.objects.new(nom, me)
    sc.collection.objects.link(o)
    o.data.materials.append(mat)
    for i, (e, d, rx, ry) in enumerate(points):
        crochet = o.modifiers.new(f'h{i}', 'HOOK')
        crochet.object = e
        crochet.vertex_indices_set([i])
        crochet.matrix_inverse = e.matrix_world.inverted()
        crochet.center = co[i]
    sk = o.modifiers.new('peau', 'SKIN')
    sk.use_smooth_shade = True
    for i, (_, _, rx, ry) in enumerate(points):
        o.data.skin_vertices[0].data[i].radius = (rx * M, ry * M)
    o.data.skin_vertices[0].data[0].use_root = True
    sub = o.modifiers.new('lisse', 'SUBSURF')
    sub.levels = sub.render_levels = subdiv
    return o


def personnage():
    """le scientifique : rend le dict de ses articulations"""
    peau = matiere('peau', (0.27, 0.24, 0.225), 0.55, sss=0.2)
    blouse = matiere('blouse', (0.34, 0.37, 0.37), 0.85)
    pantalon = matiere('pantalon', (0.06, 0.065, 0.075), 0.75)
    chaussure = matiere('chaussure', (0.03, 0.03, 0.035), 0.45)
    gant = matiere('gant', (0.42, 0.55, 0.6), 0.35, sss=0.1)
    sombre = matiere('couture', (0.16, 0.17, 0.18), 0.8)
    j = {}
    racine = joint('racine', None, (0, 0, 0))
    j['racine'] = racine
    h = j['hanche'] = joint('hanche', racine, (0, 0, 0.96 * M))
    t = j['torse'] = joint('torse', h, (0, 0, 0.04 * M))
    poitrine = j['poitrine'] = joint('poitrine', t, (0, 0, 0.3 * M))
    c = j['cou'] = joint('cou', poitrine, (0, 0, 0.21 * M))
    tete = j['tete'] = joint('tete', c, (0, 0, 0.09 * M))
    for cote, s_ in (('g', -1), ('d', 1)):
        ep = j[f'epaule-{cote}'] = joint(f'epaule-{cote}', poitrine, (s_ * 0.17 * M, 0, 0.14 * M))
        # les bras tombent un peu écartés : collés, les mains entraient dans la blouse
        ep.rotation_euler = (0, s_ * math.radians(-7), 0)
        ep['repos'] = s_ * math.radians(-7)
        cd = j[f'coude-{cote}'] = joint(f'coude-{cote}', ep, (0, 0, -0.29 * M))
        j[f'poignet-{cote}'] = joint(f'poignet-{cote}', cd, (0, 0, -0.26 * M))
        hc = j[f'cuisse-{cote}'] = joint(f'cuisse-{cote}', h, (s_ * 0.09 * M, 0, 0))
        ge = j[f'genou-{cote}'] = joint(f'genou-{cote}', hc, (0, 0, -0.43 * M))
        j[f'cheville-{cote}'] = joint(f'cheville-{cote}', ge, (0, 0, -0.44 * M))
    # LA BLOUSE ET LES BRAS : un seul vêtement, du col aux genoux. Le bas de
    # la blouse est porté par les cuisses — elle s'ouvre quand on marche
    P = [(h, (0, 0, 0), 0.145, 0.1),             # 0 la taille
         (t, (0, 0, 0.15), 0.13, 0.085),         # 1
         (poitrine, (0, 0, 0.05), 0.14, 0.09),   # 2 la poitrine
         (poitrine, (0, 0, 0.15), 0.125, 0.08),  # 3 les épaules
         (c, (0, 0, 0.0), 0.065, 0.06)]          # 4 le col
    A = [(0, 1), (1, 2), (2, 3), (3, 4)]
    for cote in ('g', 'd'):
        n = len(P)
        P += [(j[f'epaule-{cote}'], (0, 0, -0.02), 0.044, 0.046),
              (j[f'coude-{cote}'], (0, 0, 0), 0.037, 0.038),
              (j[f'poignet-{cote}'], (0, 0, 0.0), 0.032, 0.033),
              (j[f'cuisse-{cote}'], (0, 0, -0.2), 0.08, 0.085),
              (j[f'cuisse-{cote}'], (0, 0, -0.42), 0.085, 0.09)]
        A += [(3, n), (n, n + 1), (n + 1, n + 2), (0, n + 3), (n + 3, n + 4)]
    # le pan de la blouse : une seule nappe entre les deux cuisses, sans
    # quoi elle se lisait de face comme un short (essai du 02/12)
    n = len(P)
    P += [(h, (0, 0.01, -0.2), 0.13, 0.1), (h, (0, 0.015, -0.42), 0.14, 0.105)]
    A += [(0, n), (n, n + 1)]
    chair('blouse', P, A, blouse)
    # LES JAMBES, sous la blouse
    P, A = [(h, (0, 0, 0.05), 0.07, 0.05)], []
    for cote in ('g', 'd'):
        n = len(P)
        P += [(j[f'cuisse-{cote}'], (0, 0, -0.12), 0.06, 0.062),
              (j[f'genou-{cote}'], (0, 0, 0), 0.052, 0.055),
              (j[f'cheville-{cote}'], (0, 0, -0.01), 0.036, 0.038)]
        A += [(0, n), (n, n + 1), (n + 1, n + 2)]
    chair('jambes', P, A, pantalon)
    # les chaussures, les mains gantées : rigides, accrochées
    for cote in ('g', 'd'):
        ch = j[f'cheville-{cote}']
        pied = ellipsoide(f'pied-{cote}', 0.048 * M, 0.125 * M, 0.05 * M, chaussure)
        accroche(pied, ch, (0, -0.055 * M, -0.03 * M))
        po = j[f'poignet-{cote}']
        accroche(ellipsoide(f'main-{cote}', 0.026 * M, 0.046 * M, 0.07 * M, gant), po, (0, 0.004 * M, -0.035 * M))
        accroche(ellipsoide(f'pouce-{cote}', 0.014 * M, 0.014 * M, 0.03 * M, gant, seg=16), po, (0, -0.032 * M, -0.025 * M), (math.radians(-30), 0, 0))
    # le cou, la tête SANS TRAITS, la chevelure courte collée au crâne
    # le cou ET la tête d'une seule peau : un ovoïde sur une tige se lisait
    # comme une tête de mannequin (essai du 02/12)
    chair('tete', [(c, (0, 0, -0.02), 0.05, 0.052), (tete, (0, -0.005, 0.0), 0.05, 0.055),
                   (tete, (0, -0.012, 0.06), 0.08, 0.092), (tete, (0, -0.012, 0.13), 0.082, 0.094),
                   (tete, (0, -0.008, 0.18), 0.05, 0.06)],
          [(0, 1), (1, 2), (2, 3), (3, 4)], peau)
    cheveux = matiere('cheveux', (0.04, 0.035, 0.03), 0.5)
    accroche(ellipsoide('cheveux', 0.088 * M, 0.098 * M, 0.08 * M, cheveux), tete, (0, 0.016 * M, 0.135 * M))
    # le col rabattu, la couture du devant, une poche et son stylo — ce qui
    # fait une BLOUSE et pas une robe
    # (des revers en ellipsoïdes faisaient des ailes : un simple V sombre,
    # le pull sous la blouse, dit le col)
    accroche(ellipsoide('col-dessous', 0.04 * M, 0.02 * M, 0.07 * M, sombre, seg=16), poitrine, (0, -0.07 * M, 0.13 * M))
    accroche(capsule('couture', 0.62 * M, 0.0035 * M, 0.0035 * M, sombre, seg=8, anneaux=2), poitrine, (0.01 * M, -0.104 * M, 0.06 * M))
    accroche(ellipsoide('poche', 0.042 * M, 0.006 * M, 0.034 * M, blouse, seg=12), poitrine, (-0.08 * M, -0.1 * M, 0.04 * M))
    stylo = matiere('stylo', (0.05, 0.25, 0.35), 0.3)
    accroche(capsule('stylo', 0.055 * M, 0.006 * M, 0.006 * M, stylo, seg=8, anneaux=2), poitrine, (-0.065 * M, -0.104 * M, 0.09 * M))
    return j


def pipette(poignet):
    """la pipette tenue dans la main, son échantillon vert qui luit"""
    verre = matiere('verre-pipette', (0.75, 0.85, 0.88), 0.15)
    algue = matiere('echantillon', (0.1, 0.5, 0.2), 0.3, emission=(0.2, 0.9, 0.35), force=2.0)
    p = joint('pipette', poignet, (0, -0.01 * M, -0.08 * M))
    accroche(capsule('pipette-corps', 0.16 * M, 0.008 * M, 0.004 * M, verre, seg=10, anneaux=3), p)
    accroche(capsule('pipette-poire', 0.03 * M, 0.014 * M, 0.012 * M, matiere('poire', (0.1, 0.1, 0.11), 0.5), seg=10, anneaux=3), p, (0, 0, 0.035 * M))
    accroche(capsule('pipette-algue', 0.06 * M, 0.006 * M, 0.0035 * M, algue, seg=10, anneaux=3), p, (0, 0, -0.095 * M))
    return p


# ------------------------------------------------------------- lumière, caméra
def soleil(nom, direction, force, couleur, ombre=True, angle=6):
    l = bpy.data.lights.new(nom, 'SUN')
    l.energy = force
    l.color = couleur
    l.angle = math.radians(angle)
    l.use_shadow = ombre
    o = bpy.data.objects.new(nom, l)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
    return o


def eclairage():
    """la lumière de la serre : les rampes de culture blanches juste au-dessus
    (une aire large, douce), le vert renvoyé par les plantes d'en face et
    d'en dessous, un liseré froid derrière qui détache le corps du fond
    sombre — sans lui, la blouse elle-même se perdait dans les étagères"""
    sc = bpy.context.scene
    w = bpy.data.worlds.new('serre')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.02, 0.035, 0.03, 1)
    bg.inputs['Strength'].default_value = 0.25
    sc.world = w
    rampe = bpy.data.lights.new('rampe', 'AREA')
    rampe.shape = 'RECTANGLE'
    rampe.size, rampe.size_y = 2.0 * M, 0.25 * M
    rampe.energy = 0.45
    rampe.color = (0.95, 0.98, 1.0)
    o = bpy.data.objects.new('rampe', rampe)
    sc.collection.objects.link(o)
    o.location = (0, -0.25 * M, 2.15 * M)
    # (les forces de la charte : le soleil du haut des pièces vaut 1,6, la
    # face 0,13 — le personnage doit tomber dans la même gamme que le décor)
    soleil('vert', (0.2, 0.6, 0.5), 0.25, (0.45, 0.85, 0.5), False, 30)
    soleil('liseré', (-0.5, -0.9, -0.2), 0.55, (0.7, 0.85, 1.0), True, 4)
    soleil('face', (0, 1, -0.15), 0.13, (0.9, 0.95, 1.0), False, 10)
    sc.view_settings.view_transform = 'Standard'


def camera(cx, cz, largeur, hauteur, echelle=0.5):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new('cam')
    cd.type = 'ORTHO'
    cd.ortho_scale = max(largeur, hauteur)
    o = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(o)
    o.location = (cx, -3, cz)
    o.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = o
    r = sc.render
    r.resolution_x = round(largeur * PX * echelle)
    r.resolution_y = round(hauteur * PX * echelle)
    r.film_transparent = True
    r.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA'


# ---------------------------------------------------------------------- l'essai
def essai(sortie):
    """le personnage seul, au repos, de trois quarts : pour juger du style"""
    vide()
    j = personnage()
    eclairage()
    j['racine'].rotation_euler = (0, 0, math.radians(-60))
    j['tete'].rotation_euler = (math.radians(8), 0, math.radians(10))
    j['epaule-d'].rotation_euler = (math.radians(-25), 0, math.radians(8))
    j['coude-d'].rotation_euler = (math.radians(-110), 0, 0)
    j['poignet-d'].rotation_euler = (math.radians(40), 0, 0)
    j['tete'].rotation_euler = (math.radians(-12), 0, math.radians(15))
    j['epaule-g'].rotation_euler = (math.radians(6), 0, math.radians(-4))
    j['coude-g'].rotation_euler = (math.radians(-8), 0, 0)
    pipette(j['poignet-d'])
    camera(0, 0.95 * M, 0.8 * M, 2.0 * M, echelle=1.0)
    bpy.context.scene.render.filepath = sortie
    bpy.ops.render.render(write_still=True)


# -------------------------------------------------------------------- le drone
def drone():
    """LE DRONE D'ARROSAGE : un corps rond de la taille d'un ballon, quatre
    rotors carénés, un voyant cyan, une buse dessous. Rend (racine, rotors,
    buse) — la racine porte tout, les rotors tournent, la buse arrose"""
    coque = matiere('drone-coque', (0.3, 0.32, 0.33), 0.35)
    clair = matiere('drone-clair', (0.42, 0.44, 0.45), 0.4)
    voyant = matiere('drone-voyant', (0.1, 0.5, 0.6), 0.2, emission=(0.3, 0.85, 1.0), force=2.5)
    pale = matiere('drone-pale', (0.08, 0.08, 0.09), 0.5)
    r = joint('drone', None, (0, 0, 0))
    accroche(ellipsoide('drone-corps', 0.13 * M, 0.11 * M, 0.07 * M, coque), r)
    accroche(ellipsoide('drone-dos', 0.08 * M, 0.07 * M, 0.04 * M, clair), r, (0, 0, 0.045 * M))
    accroche(ellipsoide('drone-oeil', 0.022 * M, 0.01 * M, 0.016 * M, voyant, seg=16), r, (0, -0.105 * M, 0.005 * M))
    rotors = []
    for k, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        x, y = sx * 0.2 * M, sy * 0.13 * M
        bras = capsule(f'drone-bras-{k}', math.hypot(x, y) * 0.8, 0.012 * M, 0.01 * M, coque, seg=10, anneaux=3)
        accroche(bras, r, (0, 0, 0), (math.radians(90), 0, math.atan2(y, x) - math.pi / 2))
        bras.rotation_mode = 'XYZ'
        bras.rotation_euler = (0, math.radians(90), math.atan2(y, x))
        ch = joint(f'drone-moyeu-{k}', r, (x, y, 0.02 * M))
        # le carénage : un anneau aplati
        car = ellipsoide(f'drone-carene-{k}', 0.1 * M, 0.1 * M, 0.012 * M, clair, seg=32)
        accroche(car, ch)
        trou = ellipsoide(f'drone-trou-{k}', 0.085 * M, 0.085 * M, 0.02 * M, pale, seg=32)
        accroche(trou, ch, (0, 0, 0.001 * M))
        rot = joint(f'drone-rotor-{k}', ch, (0, 0, 0.008 * M))
        for b in range(2):
            accroche(ellipsoide(f'drone-pale-{k}-{b}', 0.08 * M, 0.012 * M, 0.003 * M, clair, seg=12), rot, (0, 0, 0), (0, 0, b * math.pi))
        rotors.append(rot)
    buse = joint('drone-buse', r, (0, 0, -0.07 * M))
    accroche(capsule('drone-buse', 0.04 * M, 0.012 * M, 0.008 * M, clair, seg=10, anneaux=3), buse, (0, 0, 0.02 * M))
    return r, rotors, buse


def brume_drone(buse, n=70):
    """les gouttelettes, fines, d'un blanc verdâtre, translucides : un cône
    qui tombe sous la buse. Rend la liste (objet, graine) que poseBrume anime"""
    goutte = matiere('goutte', (0.7, 0.85, 0.8), 0.1, emission=(0.55, 0.8, 0.7), force=0.8)
    goutte.blend_method = 'BLEND' if hasattr(goutte, 'blend_method') else None
    b = goutte.node_tree.nodes['Principled BSDF']
    b.inputs['Alpha'].default_value = 0.3
    out = []
    for i in range(n):
        o = ellipsoide(f'goutte-{i}', 0.005 * M, 0.005 * M, 0.007 * M, goutte, seg=8)
        o.parent = buse
        out.append((o, i))
    return out


def pose_brume(gouttes, f, cadence=12, active=1.0):
    """chaque goutte tombe en 0,8 s sur un cône, renaît à la buse"""
    import random
    for o, i in gouttes:
        rg = random.Random(i * 7919)
        phase = rg.random()
        a = rg.random() * 2 * math.pi
        ev = rg.uniform(0.2, 1.0)
        t = (f / cadence / 0.8 + phase) % 1.0
        z = -t * 0.55 * M
        rr = t * 0.17 * M * ev
        o.location = (rr * math.cos(a), rr * math.sin(a) * 0.6, z)
        s = active * (1.0 - t * 0.6)
        o.scale = (s, s, s)
        o.hide_render = active <= 0.01


# ---------------------------------------------------------------- les séquences
def rend_sequence(nom, sortie, n, pose, cadre, echelle=0.5, echantillons=32):
    """rend n images (pose(f) règle la scène image par image) dans
    sortie/<nom>/0000.png…, caméra fixe sur `cadre` = (cx, cz, largeur,
    hauteur) en salles"""
    os.makedirs(os.path.join(sortie, nom), exist_ok=True)
    cx, cz, w, h = cadre
    camera(cx, cz, w, h, echelle)
    sc = bpy.context.scene
    sc.cycles.samples = echantillons
    # le cadre, pour l'assembleur (tools/images/serre_scenes_atlas.py) : où
    # tombe l'origine de la scène dans l'image, et l'échelle
    import json
    with open(os.path.join(sortie, nom, 'cadre.json'), 'w') as fj:
        json.dump({'cx': cx, 'cz': cz, 'largeur': w, 'hauteur': h, 'pxParSalle': PX * echelle, 'images': n}, fj)
    for f in range(n):
        pose(f)
        sc.render.filepath = os.path.join(sortie, nom, f'{f:04d}.png')
        bpy.ops.render.render(write_still=True)


def scene_drone(sortie, echelle=0.75):
    """deux boucles : le VOL (rotors, léger roulis, la brume coupée) et
    l'ARROSAGE (la brume tombe). Le jeu fait glisser le drone le long d'une
    culture ; seule la pose change ici"""
    vide()
    r, rotors, buse = drone()
    gouttes = brume_drone(buse)
    eclairage()
    N = 12

    def pose(f, brume):
        for k, rt in enumerate(rotors):
            # (les pales tournent trop vite pour l'œil : une fraction de tour
            # par image, et la pale floue d'un flou de mouvement)
            rt.rotation_euler = (0, 0, (f * 1.7 + k * 0.6) * (1 if k % 2 else -1))
        r.location = (0, 0, 0.012 * M * math.sin(2 * math.pi * f / N))
        # penché vers la caméra (on voit son dos et ses rotors, de profil
        # ce n'était qu'une soucoupe) et un peu vers sa route
        r.rotation_euler = (math.radians(-28 + 3 * math.sin(2 * math.pi * f / N)), math.radians(-6), 0)
        # (à sa taille d'un ballon il se perdait dans les étagères, vu de loin)
        r.scale = (1.7, 1.7, 1.7)
        pose_brume(gouttes, f, active=1.0 if brume else 0.0)
    sc = bpy.context.scene
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    cadre = (0, -0.25 * M, 1.1 * M, 1.1 * M)
    rend_sequence('drone-vol', sortie, N, lambda f: pose(f, False), cadre, echelle)
    rend_sequence('drone-arrose', sortie, N, lambda f: pose(f, True), cadre, echelle)


# ---------------------------------------------------------- le bras de semis
def bras_semis():
    """LE BRAS DE SEMIS : un chariot qui roule sous le bac du dessus, un bras
    télescopique en trois tubes, une pince à deux doigts qui tient une motte
    et sa pousse. Rend (chariot, tubes, pince, doigts, pousse)"""
    acier = matiere('bras-acier', (0.62, 0.65, 0.67), 0.3)
    sombre = matiere('bras-sombre', (0.08, 0.085, 0.09), 0.5)
    ambre = matiere('bras-ambre', (0.6, 0.35, 0.05), 0.3, emission=(1.0, 0.55, 0.1), force=2.0)
    ch = joint('chariot', None, (0, 0, 0))
    accroche(ellipsoide('chariot-corps', 0.12 * M, 0.08 * M, 0.045 * M, sombre), ch)
    accroche(ellipsoide('chariot-capot', 0.1 * M, 0.07 * M, 0.03 * M, acier), ch, (0, -0.01 * M, -0.02 * M))
    accroche(ellipsoide('chariot-voyant', 0.012 * M, 0.006 * M, 0.008 * M, ambre, seg=12), ch, (0.06 * M, -0.07 * M, -0.015 * M))
    for sx in (-1, 1):
        accroche(ellipsoide(f'roue-{sx}', 0.025 * M, 0.02 * M, 0.025 * M, sombre, seg=16), ch, (sx * 0.09 * M, 0, 0.035 * M))
    tubes = []
    parent_ = ch
    for k, r in enumerate((0.03, 0.025, 0.02, 0.015)):
        t = joint(f'tube-{k}', parent_, (0, 0, -0.03 * M if k == 0 else -0.02 * M))
        accroche(capsule(f'tube-{k}', 0.3 * M, r * M, r * M, acier if k % 2 == 0 else sombre, seg=16, anneaux=4), t)
        # une bague claire au bout de chaque tube : on lit le télescope
        accroche(ellipsoide(f'bague-{k}', (r + 0.004) * M, (r + 0.004) * M, 0.008 * M, acier, seg=16), t, (0, 0, -0.29 * M))
        tubes.append(t)
        parent_ = t
    pince = joint('pince', tubes[-1], (0, 0, -0.3 * M))
    accroche(ellipsoide('pince-tete', 0.03 * M, 0.025 * M, 0.02 * M, sombre, seg=16), pince)
    doigts = []
    for sx in (-1, 1):
        d = joint(f'doigt-{sx}', pince, (sx * 0.018 * M, 0, -0.01 * M))
        accroche(capsule(f'doigt-{sx}', 0.05 * M, 0.006 * M, 0.004 * M, acier, seg=8, anneaux=3), d)
        doigts.append(d)
    terre = matiere('motte', (0.12, 0.08, 0.05), 0.9)
    feuille = matiere('pousse', (0.12, 0.3, 0.08), 0.5, sss=0.2)
    pousse = joint('pousse', pince, (0, 0, -0.065 * M))
    accroche(ellipsoide('motte', 0.026 * M, 0.026 * M, 0.026 * M, terre, seg=12), pousse)
    accroche(capsule('tige', 0.05 * M, 0.004 * M, 0.003 * M, feuille, seg=6, anneaux=2), pousse, (0, 0, -0.01 * M))
    for sx in (-1, 1):
        accroche(ellipsoide(f'cotyledon-{sx}', 0.03 * M, 0.012 * M, 0.006 * M, feuille, seg=10), pousse,
                 (sx * 0.024 * M, 0, -0.06 * M), (0, math.radians(sx * 25), 0))
    return ch, tubes, pince, doigts, pousse


def scene_bras(sortie, echelle=0.75):
    """une séquence : le bras descend la pousse jusqu'au substrat (0,55 m),
    ouvre la pince, remonte sans elle, se replie. Le jeu fait rouler le
    chariot d'un semis à l'autre, bras replié (la première image)"""
    vide()
    ch, tubes, pince, doigts, pousse = bras_semis()
    eclairage()
    N = 48
    # (à l'échelle, des tubes de 3 cm disparaissaient vus de loin : le bras
    # est grossi d'un tiers, sa course réduite d'autant)
    ch.scale = (1.35, 1.35, 1.35)
    descente = 0.55 * M / 1.35

    def lisse(x):
        x = min(max(x, 0.0), 1.0)
        return x * x * (3 - 2 * x)

    def pose(f):
        t = f / (N - 1)
        # 0 → 0,4 : descend ; 0,4 → 0,55 : pose et ouvre ; 0,55 → 1 : remonte
        d = lisse(t / 0.4) if t < 0.55 else 1 - lisse((t - 0.55) / 0.45)
        # le télescope s'allonge : chaque tube sort d'un tiers de la course
        for tb in tubes[1:]:
            tb.location = (0, 0, -0.02 * M - (descente / 3) * d)
        ouvre = lisse((t - 0.42) / 0.1) * (1 - lisse((t - 0.75) / 0.15))
        for sx, dg in zip((-1, 1), doigts):
            dg.rotation_euler = (0, math.radians(sx * (6 + 22 * ouvre)), 0)
        # la pousse reste plantée une fois lâchée : on la sort du cadre
        # (elle rejoint les semis peints)
        pousse.hide_render = t > 0.5
        for o in pousse.children:
            o.hide_render = t > 0.5
        ch.location = (0, 0, 0.004 * M * math.sin(t * 20))
    cadre = (0, -0.58 * M, 0.6 * M, 1.2 * M)
    rend_sequence('bras-semis', sortie, N, pose, cadre, echelle)
