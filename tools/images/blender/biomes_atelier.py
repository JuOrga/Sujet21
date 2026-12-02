"""L'ATELIER DES DOUZE BIOMES — ce que tous leurs jeux de coque partagent
(assets-ia §40 : quatre biomes par rangée de la carte, un jeu de douze pièces
chacun, aux gabarits de la chaufferie).

La chaufferie (chaud_biome.py) a montré la voie le 12/11 : une scène Blender
par biome, douze pièces (trois tôles, deux bords, deux colliers, cinq
éléments), même caméra de face, même échelle, mêmes soleils. Douze biomes
écrits ainsi douze fois, c'était douze fois la lèvre de coque, la quille, le
cadre de la baie — et douze occasions de les faire diverger. Ici la STRUCTURE
est écrite une fois (le rebord et son rail, la quille, les colliers, les
cadres des cinq éléments) et chaque biome n'apporte que ce qui le dit : ce
qu'on voit DANS ses baies, ce qui pend sous son rebord, ce qui sort de sa
quille, les panneaux propres à sa tôle, sa palette et sa lueur.

Ce qui tient les douze ensemble : l'acier presque noir de la charte, la
rouille légère, les rivets, les veilleuses ambre, le trait cyan — et par
rangée de la carte une matière de plus, posée sur les MÊMES matières : le
givre en haut (dans les creux et sur le dessus des fûts), les coulures de
calcaire au milieu, la suie et la patine cuite en bas.

Les gabarits et les ancres sont ceux de chaud_biome.py, au pixel : le moteur
pose un jeu de biome avec les mesures de la chaufferie (module2dCanvas.ts,
JEUX) — seul le préfixe des fichiers change.

Sans interface (conteneur, pas de carte graphique) :
    python3 tools/images/blender/biomes.py <biome> <dossier de sortie> [pièces…]
"""
import bpy, bmesh, math, os, sys, json, random, time
from mathutils import Matrix, Vector

DOSSIER = globals().get('DOSSIER') or os.path.dirname(os.path.abspath(__file__))
SEUL = False
_src = os.path.join(DOSSIER, 'chaud_biome.py')
exec(compile(open(_src, encoding='utf-8').read(), _src, 'exec'), globals())

# livrées telles que rendues, comme la chaufferie (coque2d.py, PX_BLENDER)
PX = 1536
MARGE = 64

GIVRE = (0xc4, 0xdc, 0xee)
CALCAIRE = (0x7c, 0x92, 0x98)
CUIVRE = (0xb0, 0x62, 0x34)
# les matières qui ne portent pas d'ombre : un verre, une brume, un voile
SANS_OMBRE = {'verre', 'brume', 'halo', 'givre-vitre', 'suie'}


# ------------------------------------------------------- l'atelier, en plus
def _objets12(self, coll, mats, biseau, lisse=True, prefixe='tole'):
    """comme chaud_biome, mais TOUJOURS lissé par l'angle (les fûts et les
    rivets ronds, les boîtes vives) et sans ombre pour les verres"""
    for nom, bm in self.bm.items():
        me = bpy.data.meshes.new(f'{prefixe}-{nom}')
        bm.to_mesh(me)
        bm.free()
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        try:
            me.set_sharp_from_angle(angle=math.radians(40))
        except Exception as e:
            print('lissage :', e)
        me.materials.append(mats[nom])
        ob = bpy.data.objects.new(f'{prefixe}-{nom}', me)
        if nom in SANS_OMBRE:
            ob.visible_shadow = False
        coll.objects.link(ob)
        if nom in biseau:
            b = ob.modifiers.new('biseau', 'BEVEL')
            b.width = biseau[nom]
            b.segments = 2
            b.limit_method = 'ANGLE'
    self.bm = {}


def _balaye(self, mat, pts, r, var=0.0, seg=14, ferme=False):
    """un tube le long d'une ligne de points — un coude, un serpentin, une
    volute, un tore (ferme). r : un rayon, ou un par point."""
    bm = self._bm(mat)
    P = [Vector(p) for p in pts]
    n = len(P)
    R = list(r) if isinstance(r, (list, tuple)) else [r] * n
    T = []
    for i in range(n):
        a = P[i - 1] if (i > 0 or ferme) else P[i]
        b = P[(i + 1) % n] if (i < n - 1 or ferme) else P[i]
        T.append((b - a).normalized())
    ref = Vector((0, 1, 0))
    if abs(T[0].dot(ref)) > 0.9:
        ref = Vector((0, 0, 1))
    N = (ref - T[0] * ref.dot(T[0])).normalized()
    anneaux = []
    for i in range(n):
        if i:
            N2 = N - T[i] * N.dot(T[i])
            if N2.length > 1e-6:
                N = N2.normalized()
        B = T[i].cross(N)
        anneaux.append([bm.verts.new(P[i] + (N * math.cos(2 * math.pi * k / seg) + B * math.sin(2 * math.pi * k / seg)) * R[i])
                        for k in range(seg)])
    faces = []
    for i in range(n if ferme else n - 1):
        A, C = anneaux[i], anneaux[(i + 1) % n]
        for k in range(seg):
            faces.append(bm.faces.new((A[k], A[(k + 1) % seg], C[(k + 1) % seg], C[k])))
    if not ferme:
        faces.append(bm.faces.new(anneaux[0]))
        faces.append(bm.faces.new(anneaux[-1][::-1]))
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    self._marque(mat, [v for a in anneaux for v in a], var)


def _prisme(self, mat, contour, yf, yb, var=0.0):
    """un contour (x, z) vu de face, extrudé de yf à yb"""
    bm = self._bm(mat)
    av = [bm.verts.new((x, yf, z)) for x, z in contour]
    ar = [bm.verts.new((x, yb, z)) for x, z in contour]
    n = len(contour)
    faces = [bm.faces.new(av), bm.faces.new(ar[::-1])]
    for i in range(n):
        faces.append(bm.faces.new((av[i], av[(i + 1) % n], ar[(i + 1) % n], ar[i])))
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    self._marque(mat, av + ar, var)


def _volant(self, x, z, r, y, mat='tuyau', rayons=5, tube=None):
    """un volant de vanne vu de face : la jante, ses rayons, son moyeu"""
    t = tube or r * 0.11
    self.balaye(mat, [(x + r * math.cos(a), y, z + r * math.sin(a)) for a in [2 * math.pi * k / 40 for k in range(40)]], t, seg=10, ferme=True)
    for k in range(rayons):
        a = 2 * math.pi * k / rayons + 0.3
        self.tube(mat, (x, y + t * 0.3, z), (x + r * math.cos(a), y, z + r * math.sin(a)), t * 0.75, seg=8)
    self.disque(mat, x, z, r * 0.22, y - t * 1.4, y + t * 2.2, 0, seg=20)
    self.cylindre('peinture', x, z, r * 0.1, y - t * 2.2, y - t * 1.4, 0.4, seg=6)


Atelier.objets, Atelier.balaye, Atelier.prisme, Atelier.volant = _objets12, _balaye, _prisme, _volant


def arc(cx, cz, R, a0, a1, y, n=24):
    """les points d'un arc vu de face, angles en degrés (0 : à droite, 90 : en haut)"""
    return [(cx + R * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y, cz + R * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


def voile(coll, mat, x0, x1, z0, z1, y, poids, nu=14, nv=10, nom='voile'):
    """une grille plane dont chaque sommet porte 'voile' = poids(u, v) : un
    givre qui monte des coins d'une vitre, une brume au fond d'une baie (le
    dégradé par UV ne passe pas au rendu — chaud_tole.py, la suie)"""
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    lay = bm.verts.layers.float.new('voile')
    g = []
    for j in range(nv + 1):
        ligne = []
        for k in range(nu + 1):
            u, v = k / nu, j / nv
            p = bm.verts.new((x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v))
            p[lay] = max(0.0, min(1.0, poids(u, v)))
            ligne.append(p)
        g.append(ligne)
    for j in range(nv):
        for k in range(nu):
            bm.faces.new((g[j][k], g[j][k + 1], g[j + 1][k + 1], g[j + 1][k]))
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(nom, me)
    ob.visible_shadow = False
    coll.objects.link(ob)
    return ob


def bords(largeur=0.14, haut=1.0, bas=1.0, allonge=1.0):
    """le poids d'un givre de vitre : fort aux bords, nul au milieu ; haut et
    bas pèsent chacun leur part (le givre descend du haut, la buée monte).
    allonge : la largeur de la vitre en hauteurs — sans lui, le givre des
    côtés d'une fenêtre trois fois plus large que haute en mangeait le tiers"""
    def f(u, v):
        d = min(u * allonge, (1 - u) * allonge, (1 - v) / max(haut, 1e-3), v / max(bas, 1e-3))
        return 1 - d / largeur
    return f


def vitre(coll, mats, x0, x1, z0, z1, y, givre=None, buee=None):
    """la vitre d'une baie : des reflets en biais, et selon le biome le givre
    qui gagne par les bords ou la buée qui monte"""
    voile(coll, mats['verre'], x0, x1, z0, z1, y, lambda u, v: 1.0, 2, 2, 'verre')
    if givre and 'givre-vitre' in mats:
        voile(coll, mats['givre-vitre'], x0, x1, z0, z1, y - 0.0006, bords(allonge=max(1.0, (x1 - x0) / (z1 - z0)), **givre), 28, 16, 'givre-vitre')


# ---------------------------------------------------------------- les matières
def mat_lueur(nom, sombre, clair, force=1.0, base=0.45, graine=14, echelle=7.0, corps=None):
    """ce qui luit dans un biome — le froid d'un bain d'azote, l'eau d'un
    regard, un plasma : jamais uni (un aplat fait un néon, chaud_biome.py, la
    braise), du sombre au clair selon un bruit large"""
    mat = mat_simple(nom, corps or tuple(int(c * 0.22) for c in sombre), rug=0.5, emission=clair, force=force)
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    f = rampe(nt, bruit_tore(nt, echelle, echelle, graine, detail=3, rugo=0.5), 0.3, 0.7)
    nt.links.new(melange(nt, f, lin(sombre), lin(clair)), b.inputs['Emission Color'])
    nt.links.new(op(nt, 'MULTIPLY', op(nt, 'MULTIPLY_ADD', f, 0.9, base), force), b.inputs['Emission Strength'])
    return mat


def mat_voile(nom, couleur, opacite, emission=0.0, bruit=(4.0, 4.0), graine=31, seuil=(0.25, 0.6), rug=0.95, ronge=0.9, corps=None):
    """un voile : transparent où son poids ('voile', par sommet) est nul,
    de la couleur donnée où il est plein, déchiqueté par un bruit"""
    mat = bpy.data.materials.new(nom)
    nt, N, L = noeuds(mat)
    out = N.new('ShaderNodeOutputMaterial')
    tr = N.new('ShaderNodeBsdfTransparent')
    p = N.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = lin(corps or couleur)
    p.inputs['Roughness'].default_value = rug
    p.inputs['Specular IOR Level'].default_value = 0.1 if corps is None else 0.0
    if emission:
        p.inputs['Emission Color'].default_value = lin(couleur)
        p.inputs['Emission Strength'].default_value = emission
    mix = N.new('ShaderNodeMixShader')
    at = N.new('ShaderNodeAttribute')
    at.attribute_type = 'GEOMETRY'
    at.attribute_name = 'voile'
    d = bruit_tore(nt, bruit[0], bruit[1], graine, detail=5, rugo=0.6)
    # le bruit ronge le poids au lieu de le multiplier : le bord du voile est
    # déchiqueté, son cœur plein
    a = rampe(nt, op(nt, 'ADD', at.outputs['Fac'], op(nt, 'MULTIPLY_ADD', d, ronge, -ronge / 2)), seuil[0], seuil[1])
    L.new(op(nt, 'MULTIPLY', a, opacite), mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(p.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    return mat


def mat_verre(teinte=(0xd6, 0xe8, 0xf5), force=0.05):
    """une vitre vue de face : rien, sauf des reflets en biais — deux bandes
    pâles par vitre, que le bruit interrompt. Pas de vraie réfraction : sous
    un monde noir et deux soleils, un verre physique ne montre rien"""
    mat = bpy.data.materials.new('verre')
    nt, N, L = noeuds(mat)
    out = N.new('ShaderNodeOutputMaterial')
    tr = N.new('ShaderNodeBsdfTransparent')
    em = N.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin(teinte)
    em.inputs['Strength'].default_value = 1.0
    mix = N.new('ShaderNodeMixShader')
    geo = N.new('ShaderNodeNewGeometry')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(geo.outputs['Position'], sep.inputs[0])
    t = op(nt, 'FRACT', op(nt, 'MULTIPLY', op(nt, 'ADD', sep.outputs['X'], op(nt, 'MULTIPLY', sep.outputs['Z'], 0.7)), 4.0))
    bande = op(nt, 'ADD', op(nt, 'MULTIPLY', rampe(nt, op(nt, 'ABSOLUTE', op(nt, 'SUBTRACT', t, 0.3)), 0.07, 0.0), 1.0),
               op(nt, 'MULTIPLY', rampe(nt, op(nt, 'ABSOLUTE', op(nt, 'SUBTRACT', t, 0.48)), 0.025, 0.0), 0.6))
    trou = rampe(nt, bruit_tore(nt, 3, 3, 41, detail=2, rugo=0.5), 0.35, 0.6)
    L.new(op(nt, 'MULTIPLY', op(nt, 'MULTIPLY', bande, trou), force), mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(em.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    return mat


def mat_metal(nom, couleur, rug=0.38, sale=0.6, graine=51):
    """un métal nu (le cuivre des bobines, l'inox d'une paillasse), terni"""
    mat = mat_simple(nom, couleur, rug=rug, metal=0.85)
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    s = bruit_tore(nt, 8, 8, graine, detail=6, rugo=0.6)
    c = melange(nt, op(nt, 'MULTIPLY', rampe(nt, s, 0.38, 0.72), sale), lin(couleur), lin(FOND))
    # le fil des spires, le brossé : des stries fines qui accrochent le soleil
    strie = bruit_tore(nt, 3, 90, graine + 1, detail=2, rugo=0.5)
    c = melange(nt, op(nt, 'MULTIPLY', rampe(nt, strie, 0.5, 0.7), 0.35), c, lin(tuple(min(255, int(v * 1.5)) for v in couleur)))
    nt.links.new(c, b.inputs['Base Color'])
    nt.links.new(op(nt, 'MULTIPLY_ADD', s, 0.25, rug - 0.1), b.inputs['Roughness'])
    return mat


def mat_givre():
    """le givre en masse : une glaçon, une congère sur un fût — blanc bleuté,
    mat, grenu"""
    mat = mat_simple('givre', GIVRE, rug=0.85)
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    g = bruit_tore(nt, 50, 50, 61, detail=6, rugo=0.7)
    nt.links.new(melange(nt, rampe(nt, g, 0.3, 0.75), lin((0x86, 0xa8, 0xc4)), lin((0xe6, 0xf2, 0xfa))), b.inputs['Base Color'])
    bosse = nt.nodes.new('ShaderNodeBump')
    bosse.inputs['Strength'].default_value = 0.7
    bosse.inputs['Distance'].default_value = 0.002
    nt.links.new(g, bosse.inputs['Height'])
    nt.links.new(bosse.outputs[0], b.inputs['Normal'])
    try:
        b.inputs['Subsurface Weight'].default_value = 0.0
    except KeyError:
        pass
    return mat


def depose(mat, couleur, creux=0.9, dessus=0.9, taches=0.5, graine=71, rug=None, etire=None):
    """POSE UNE MATIÈRE DE RANGÉE sur une matière existante : dans ses creux
    (l'occlusion : le pied des rivets, les joints), sur ce qui regarde vers le
    haut (le dessus d'un fût, le biseau haut d'une plaque) et par taches. Le
    givre en haut de la carte ; le calcaire au milieu (etire : en coulures).
    Le moteur ne reteinte donc rien : la matière est DANS l'image."""
    nt = mat.node_tree
    N, L = nt.nodes, nt.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    lien = b.inputs['Base Color'].links
    base = lien[0].from_socket if lien else None
    geo = N.new('ShaderNodeNewGeometry')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(geo.outputs['Normal'], sep.inputs[0])
    haut = rampe(nt, sep.outputs['Z'], 0.15, 0.75)
    ao = N.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value = 0.014
    ao.samples = 4
    cr = rampe(nt, ao.outputs['AO'], 0.92, 0.55)
    ex, ez = etire or (5.0, 5.0)
    large = bruit_tore(nt, ex, ez, graine, detail=4, rugo=0.6)
    fin = bruit_tore(nt, 48, 48, graine + 1, detail=5, rugo=0.7)
    grain = rampe(nt, fin, 0.3, 0.62)
    m = op(nt, 'MULTIPLY', op(nt, 'MAXIMUM', op(nt, 'MULTIPLY', haut, dessus), op(nt, 'MULTIPLY', cr, creux)), op(nt, 'MULTIPLY_ADD', grain, 0.6, 0.4))
    m = op(nt, 'MAXIMUM', m, op(nt, 'MULTIPLY', op(nt, 'MULTIPLY', rampe(nt, large, 0.56, 0.72), grain), taches))
    m = op(nt, 'MINIMUM', m, 1.0)
    c = melange(nt, m, base if base is not None else b.inputs['Base Color'].default_value[:], lin(couleur))
    L.new(c, b.inputs['Base Color'])
    if rug is not None:
        rl = b.inputs['Roughness'].links
        r0 = rl[0].from_socket if rl else b.inputs['Roughness'].default_value
        mr = N.new('ShaderNodeMix')
        mr.data_type = 'FLOAT'
        L.new(m, mr.inputs[0])
        if rl:
            L.new(r0, mr.inputs[2])
        else:
            mr.inputs[2].default_value = r0
        mr.inputs[3].default_value = rug
        L.new(mr.outputs[0], b.inputs['Roughness'])
    # le métal ne perce pas sous le dépôt
    ml = b.inputs['Metallic'].links
    if ml:
        L.new(op(nt, 'MULTIPLY', ml[0].from_socket, op(nt, 'SUBTRACT', 1.0, m)), b.inputs['Metallic'])
    return mat


# la palette d'un biome remplace celle de chaud_tole.py le temps de bâtir ses
# matières (mat_peinture lit ACIER_FROID, PATINE, ROUILLE… au moment de l'appel)
PALETTE_CHAUD = dict(ACIER_FROID=ACIER_FROID, PATINE=PATINE, ROUILLE=ROUILLE, METAL_NU=METAL_NU, FOND=FOND, ISOLANT=ISOLANT)


def matieres12(spec):
    g = globals()
    g.update(PALETTE_CHAUD)
    g.update(spec.get('palette', {}))
    m = matieres_biome()
    sombre, clair = spec['lueur']
    f = spec.get('force', 1.0)
    m['lueur'] = mat_lueur('lueur', sombre, clair, force=1.0 * f)
    moyen = tuple((a + b) // 2 for a, b in zip(sombre, clair))
    # la même, en retrait : un fond de baie qui détache ce qui est devant lui
    m['lueur-fond'] = mat_lueur('lueur-fond', sombre, moyen, force=0.1 * f, base=0.35, graine=15, echelle=3.0)
    # un halo : la lueur du biome en dégradé lisse (le poids par sommet), sans
    # corps — au fond d'une baie, il détache ce qui est devant sans faire un mur
    m['halo'] = mat_voile('halo', moyen, 1.0, emission=0.4 * f, seuil=(0.0, 1.0), ronge=0.12, corps=(0, 0, 0))
    # la même, vive : un niveau, un cœur — elle sature vers le blanc par la force, pas par la teinte
    m['lueur-vive'] = mat_lueur('lueur-vive', moyen, clair, force=1.7 * f, base=0.75, graine=16)
    m['verre'] = mat_verre()
    m['brume'] = mat_voile('brume', clair, 0.3, emission=0.22 * f, bruit=(3.0, 2.0), graine=33, seuil=(0.3, 0.9))
    m['cuivre'] = mat_metal('cuivre', CUIVRE)
    m['inox'] = mat_metal('inox', (0x8c, 0x96, 0x9e), rug=0.32, sale=0.45, graine=53)
    m['blanc'] = mat_simple('blanc', (0xa8, 0xb4, 0xba), rug=0.55)
    m['noir'] = mat_simple('noir', (0x08, 0x0a, 0x0d), rug=0.5)
    rangee = spec['rangee']
    if rangee == 'haut':
        m['givre'] = mat_givre()
        m['givre-vitre'] = mat_voile('givre-vitre', GIVRE, 0.8, emission=0.1, bruit=(11.0, 11.0), graine=35, seuil=(0.38, 0.72))
        k = spec.get('givre', 1.0)
        depose(m['peinture'], GIVRE, creux=0.5 * k, dessus=0.95, taches=0.2 * k, graine=71, rug=0.9)
        depose(m['tuyau'], GIVRE, creux=0.45 * k, dessus=1.0, taches=0.3 * k, graine=73, rug=0.9)
        depose(m['isolant'], GIVRE, creux=0.4 * k, dessus=0.9, taches=0.2 * k, graine=75)
        depose(m['lame'], GIVRE, creux=0.4 * k, dessus=0.9, taches=0.3 * k, graine=77)
    elif rangee == 'milieu':
        k = spec.get('calcaire', 1.0)
        depose(m['peinture'], CALCAIRE, creux=0.3 * k, dessus=0.0, taches=0.5 * k, graine=81, etire=(18.0, 1.8))
        depose(m['tuyau'], CALCAIRE, creux=0.35 * k, dessus=0.0, taches=0.5 * k, graine=83, etire=(14.0, 3.0))
    g.update(PALETTE_CHAUD)
    return m


# ------------------------------------------------- la structure, écrite une fois
def bord_haut12(sc, mats, fenetre, dessous=None, conduite='tuyau', condamnee=3):
    """LE REBORD DU HAUT (chaud_biome.py, bord_haut) : la lèvre de coque, le
    rail et ses cinq baies entre montants, une conduite dessous. Le biome
    remplit les baies (fenetre) et pend ce qu'il veut dessous (dessous)."""
    L = 2.0
    P = parent(sc, 'bord-haut')
    lg, mo = Atelier(), Atelier()
    # la lèvre, ouverte à hauteur des baies : pleine, elle masquait tout ce
    # qu'un biome range derrière ses vitres (premier montage du 01/12 : les
    # fenêtres de la station de pompage ne montraient que de la tôle)
    lg.boite('peinture', -L, 2 * L, -0.28, -0.184, 0.0, 0.02, -0.3)
    lg.boite('peinture', -L, 2 * L, -0.076, 0.0, 0.0, 0.02, -0.3)
    lg.boite('fond', -L, 2 * L, -0.184, -0.076, 0.05, 0.054, 0)
    lg.boite('peinture', -L, 2 * L, -0.03, 0.0, -0.03, 0.0, 0.2)
    lg.boite('cyan', -L, 2 * L, -0.047, -0.042, -0.001, 0.0, 0)
    for z0, z1 in ((-0.076, -0.06), (-0.2, -0.184)):
        lg.boite('peinture', -L, 2 * L, z0, z1, -0.024, 0.0, 0.1)
    if conduite:
        lg.tube(conduite, (-L, -0.015, -0.234), (2 * L, -0.015, -0.234), 0.013)
    n = 5
    pas = L / n
    for i in range(n):
        x0 = i * pas
        mo.boite('peinture', x0 - 0.035, x0 + 0.035, -0.2, -0.06, -0.028, 0.0, 0.4)
        for z in (-0.068, -0.192):
            mo.cylindre('peinture', x0, z, 0.006, -0.032, -0.028, 0.4, seg=6)
        if i % 2:
            voyant(mo, x0, -0.13, -0.028)
        mo.boite('peinture', x0 - 0.011, x0 + 0.011, -0.256, -0.212, -0.034, 0.0, 0.3)
        a, b = x0 + 0.035, x0 + pas - 0.035
        if i == condamnee:
            mo.boite('peinture', a, b, -0.184, -0.076, -0.014, 0.0, -0.8)
            rivets(mo, a, b, -0.184, -0.076, -0.014, -0.8, retrait=0.009, pas=0.04, r=0.003)
        else:
            fenetre(mo, P, mats, a, b, -0.184, -0.076, i)
        if conduite:
            mo.fut(conduite, x0 + pas / 2 - 0.01, x0 + pas / 2 + 0.01, 0.02, 0, -0.015, -0.234, seg=20)
        k = 8
        for j in range(k):
            mo.dome('rivet', x0 + (j + 0.5) * pas / k, -0.015, 0.0036, -0.03, 0.2)
        if dessous:
            dessous(mo, x0, pas, i)
    lg.objets(P, mats, BISEAU, True, 'bord-haut-long')
    M = sous(P, 'bord-haut-motif')
    mo.objets(M, mats, BISEAU, True, 'bord-haut')
    # ce que fenetre a posé hors atelier (une vitre, un voile) est dans P, et
    # ne se répète pas : il est dans la période rendue, loin de la couture
    copies(P, M, [(-L, 0), (L, 0)])
    declare('bord-haut', P, 0, L, -0.26, 0.04, mx=MARGE,
            ancres={'ligne_de_coque_depuis_le_haut': 0.04, 'dedans': 0.26, 'dehors': 0.0, 'periode': L})


def bord_bas12(sc, mats, buse, conduite='tuyau', treillis=True):
    """LA QUILLE (chaud_biome.py, bord_bas) : la poutre de coque, une grosse
    conduite, un treillis, et trois sorties sous la coque — ce que le biome
    rejette (buse)."""
    L = 2.0
    P = parent(sc, 'bord-bas')
    lg, mo = Atelier(), Atelier()
    lg.boite('peinture', -L, 2 * L, 0.0, 0.22, 0.0, 0.02, -0.3)
    lg.boite('peinture', -L, 2 * L, 0.0, 0.035, -0.035, 0.0, 0.2)
    lg.boite('cyan', -L, 2 * L, 0.042, 0.047, -0.001, 0.0, 0)
    lg.tube(conduite, (-L, -0.021, 0.08), (2 * L, -0.021, 0.08), 0.02)
    for z0, z1 in ((0.108, 0.12), (0.166, 0.18)):
        lg.boite('peinture', -L, 2 * L, z0, z1, -0.02, 0.0, 0.1)
    ang = math.atan2(0.046, 0.1)
    for k in range(20):
        xc = k * 0.1 + 0.05
        if treillis:
            mo.boite('peinture', xc - 0.056, xc + 0.056, 0.14, 0.146, -0.013, -0.005, 0.0,
                     rot=Matrix.Rotation(ang if k % 2 else -ang, 4, 'Y'))
        mo.dome('rivet', k * 0.1, 0.114, 0.0032, -0.02, 0.1)
        mo.dome('rivet', k * 0.1, 0.173, 0.0032, -0.02, 0.1)
    for i in range(4):
        x = i * 0.5
        mo.boite('peinture', x - 0.012, x + 0.012, 0.048, 0.112, -0.046, 0.0, 0.3)
        mo.fut(conduite, x + 0.238, x + 0.262, 0.028, 0, -0.021, 0.08, seg=24)
    for j in range(40):
        mo.dome('rivet', (j + 0.5) * 0.05, 0.0175, 0.0036, -0.035, 0.2)
    for k, x in enumerate((0.3, 0.95, 1.55)):
        mo.boite('peinture', x - 0.05, x + 0.05, 0.0, 0.035, -0.05, 0.0, 0.5)
        buse(mo, x, k)
    lg.objets(P, mats, BISEAU, True, 'bord-bas-long')
    M = sous(P, 'bord-bas-motif')
    mo.objets(M, mats, BISEAU, True, 'bord-bas')
    copies(P, M, [(-L, 0), (L, 0)])
    declare('bord-bas', P, 0, L, -0.1, 0.2, mx=MARGE,
            ancres={'ligne_de_coque_depuis_le_haut': 0.2, 'dedans': 0.2, 'dehors': 0.1, 'periode': L})


def tuyere(mo, x, mat='braise', corps='tuyau'):
    """la sortie de la chaufferie, à la teinte du biome : un col, un pavillon,
    la gueule qui luit"""
    mo.tube(corps, (x, -0.03, 0.0), (x, -0.03, -0.014), 0.03, seg=24)
    mo.tube(corps, (x, -0.03, -0.012), (x, -0.03, -0.085), 0.021, seg=24, r2=0.04)
    mo.tube(mat, (x, -0.03, -0.0852), (x, -0.03, -0.0885), 0.034, seg=24)


def baie12(sc, mats, remplit, meneaux=(-0.145, 0.145), profondeur=0.06, givre=None, verre=True):
    """LA GRANDE BAIE : le cadre riveté de la chaufferie, ses goussets, ses
    veilleuses — et derrière la vitre, en retrait, ce que le biome y range.
    remplit(at, P, mats, xa, xb, z0, z1, i, yfond) par travée."""
    P = parent(sc, 'baie')
    at = Atelier()
    W, H = 0.475, 0.1875
    m = 0.04
    cadre(at, -W, W, -H, H, -0.035, 0.1, m)
    rivets(at, -W, W, -H, H, -0.035, 0.1, retrait=0.012, pas=0.05, r=0.0042)
    # l'embrasure : une baie PROFONDE (0,06 salle contre 0,02 à la chaufferie) —
    # l'ombre du linteau tombe sur ce qu'elle abrite, et c'est elle qui fait
    # lire un dedans
    at.boite('fond', -W + m, W - m, -H + m, H - m, profondeur, profondeur + 0.02, 0)
    for z in (-H + m, H - m):
        at.boite('peinture', -W + m, W - m, z - 0.004, z + 0.004, -0.03, profondeur, -0.4)
    for x in (-W + m, W - m):
        at.boite('peinture', x - 0.004, x + 0.004, -H + m, H - m, -0.03, profondeur, -0.4)
    for xm in meneaux:
        at.boite('peinture', xm - 0.016, xm + 0.016, -H + m, H - m, -0.03, 0.0, 0.4)
        for z in (-H + m + 0.02, 0, H - m - 0.02):
            at.dome('rivet', xm, z, 0.0034, -0.03, 0.4)
    xs = [-W + m] + [v for xm in meneaux for v in (xm - 0.016, xm + 0.016)] + [W - m]
    for i in range(len(xs) // 2):
        xa, xb = xs[2 * i], xs[2 * i + 1]
        remplit(at, P, mats, xa, xb, -H + m, H - m, i, profondeur)
        voyant(at, (xa + xb) / 2, H - m / 2, -0.035)
        if verre:
            vitre(P, mats, xa, xb, -H + m, H - m, -0.012, givre=givre)
    for sx in (-1, 1):
        for sz in (-1, 1):
            cx, cz = sx * (W - 0.03), sz * (H - 0.03)
            at.boite('peinture', cx - 0.03, cx + 0.03, cz - 0.03, cz + 0.03, -0.043, -0.03, 0.6)
            at.cylindre('peinture', cx, cz, 0.009, -0.049, -0.043, 0.6, seg=6)
    at.boite('cyan', -W + 0.017, -W + 0.022, -0.09, 0.09, -0.036, -0.035, 0)
    at.objets(P, mats, dict(BISEAU, peinture=0.004), True, 'baie')
    declare('baie', P, -W, W, -H, H, ancres={'largeur_posee': 0.95})


def baie2_12(sc, mats, regard, n=4, givre=None):
    """LA RANGÉE DE REGARDS : quatre hublots boulonnés ; le biome dit ce
    qu'on y voit. regard(at, P, mats, x, i) — le trou fait 0,076 de rayon."""
    P = parent(sc, 'baie-2')
    at = Atelier()
    W, H = 0.45, 0.145
    at.boite('peinture', -W, W, -H, H, -0.02, 0.02, -0.2)
    cadre(at, -W, W, -H, H, -0.032, 0.2, 0.02)
    rivets(at, -W, W, -H, H, -0.032, 0.2, retrait=0.01, pas=0.05, r=0.0036)
    for i in range(n):
        x = -0.3375 + i * 0.225
        at.anneau('peinture', x, 0, 0.1, 0.076, -0.046, -0.02, 0.5, seg=48)
        at.boulons(x, 0, 0.088, 8, -0.046, rr=0.0045, var=0.5, phase=0.5)
        # (devant la plaque, qui va jusqu'à y = −0,02 : le regard n'a que 26 mm
        # de creux sous sa couronne — tout ce que le biome y pose tient dedans)
        at.disque('fond', x, 0, 0.077, -0.0215, -0.02, 0, seg=48)
        regard(at, P, mats, x, i)
        if i < n - 1:
            voyant(at, x + 0.1125, 0.1, -0.02)
    for sx in (-1, 1):
        at.boite('cyan', sx * (W - 0.035) - 0.0025, sx * (W - 0.035) + 0.0025, -0.07, 0.07, -0.021, -0.02, 0)
    at.objets(P, mats, dict(BISEAU, peinture=0.004), True, 'baie-2')
    declare('baie-2', P, -W, W, -H, H, ancres={'largeur_posee': 0.9})


def colonne12(sc, mats, contenu, brides=(-0.33, -0.11, 0.11, 0.33)):
    """LA COLONNE : un cadre debout, des brides qui tiennent ce que le biome
    y dresse. contenu(at, P, mats) — le logement va de x ±0,085, z ±0,44."""
    P = parent(sc, 'colonne')
    at = Atelier()
    W, H = 0.157, 0.512
    at.boite('peinture', -W, W, -H, H, -0.02, 0.02, -0.2)
    cadre(at, -W, W, -H, H, -0.034, 0.2, 0.03)
    rivets(at, -W, W, -H, H, -0.034, 0.2, retrait=0.012, pas=0.05, r=0.0038)
    at.boite('fond', -0.085, 0.085, -0.44, 0.44, -0.012, -0.01, 0)
    contenu(at, P, mats)
    for zc in brides:
        at.boite('peinture', -0.105, 0.105, zc - 0.012, zc + 0.012, -0.062, -0.02, 0.5)
        for x in (-0.09, 0.09):
            at.cylindre('peinture', x, zc, 0.007, -0.067, -0.062, 0.5, seg=6)
    for sz in (-1, 1):
        at.boite('peinture', -0.11, 0.11, sz * 0.46 - 0.022, sz * 0.46 + 0.022, -0.046, -0.02, 0.6)
        voyant(at, 0, sz * 0.46, -0.046)
    at.boite('cyan', W - 0.019, W - 0.014, -0.2, 0.2, -0.035, -0.034, 0)
    at.objets(P, mats, dict(BISEAU, peinture=0.004), True, 'colonne')
    declare('colonne', P, -W, W, -H, H, ancres={'hauteur_sur_largeur': H / W})


def trappe12(sc, mats, contenu, verrous=True):
    """LA TRAPPE : un disque, sa couronne boulonnée, quatre verrous ; le
    biome en fait une porte, un couvercle, un regard. contenu(at, P, mats) —
    le dedans de la couronne fait 0,192 de rayon."""
    P = parent(sc, 'trappe')
    at = Atelier()
    at.disque('peinture', 0, 0, 0.25, -0.02, 0.02, 0.1, seg=64)
    at.anneau('peinture', 0, 0, 0.25, 0.205, -0.04, -0.02, 0.4, seg=64)
    at.boulons(0, 0, 0.228, 16, -0.04, rr=0.0055, var=0.4, phase=0.5)
    contenu(at, P, mats)
    if verrous:
        for a in range(4):
            r = Matrix.Rotation(a * math.pi / 2, 4, 'Y')
            c = r @ Vector((0, 0, 0.212))
            w, h = (0.036, 0.03) if a % 2 else (0.03, 0.036)
            at.boite('peinture', c.x - w, c.x + w, c.z - h, c.z + h, -0.056, -0.02, 0.7)
            at.cylindre('peinture', c.x, c.z, 0.012, -0.064, -0.056, 0.7, seg=6)
    at.objets(P, mats, dict(BISEAU, peinture=0.004), True, 'trappe')
    declare('trappe', P, -0.25, 0.25, -0.25, 0.25, ancres={'largeur_posee': 0.5})


def machinerie12(sc, mats, contenu):
    """LA MACHINERIE : le châssis et sa tôle de fond ; le biome y monte son
    groupe. contenu(at, P, mats) — le châssis va de x ±0,385, la tôle monte de
    z −0,172 à 0,15 ; rien ne dépasse x ±0,41 ni z 0,2075."""
    P = parent(sc, 'machinerie')
    at = Atelier()
    Z0 = -0.2075
    at.boite('peinture', -0.385, 0.385, Z0, -0.172, -0.13, 0.0, 0.3)
    rivets(at, -0.385, 0.385, Z0, -0.172, -0.13, 0.3, retrait=0.01, pas=0.06, r=0.004)
    at.boite('cyan', -0.3, 0.3, -0.1915, -0.1875, -0.131, -0.13, 0)
    at.boite('peinture', -0.31, 0.31, -0.172, 0.15, -0.012, 0.0, -0.7)
    contenu(at, P, mats)
    at.objets(P, mats, dict(BISEAU, peinture=0.004), True, 'machinerie')
    declare('machinerie', P, -0.41, 0.41, Z0, 0.2075, ancres={'largeur_posee': 0.8})


def raccords_lateraux(at, z=-0.06, y=-0.085, mat='tuyau', volant=True):
    """les deux conduites qui sortent du châssis de la machinerie, bridées,
    avec leur vanne : ce par quoi le groupe tient au module (chaufferie)"""
    for s in (-1, 1):
        at.fut(mat, min(s * 0.3, s * 0.41), max(s * 0.3, s * 0.41), 0.022, 0, y, z, seg=24)
        at.fut(mat, min(s * 0.385, s * 0.41), max(s * 0.385, s * 0.41), 0.032, 0, y, z, seg=24)
        if volant:
            at.volant(s * 0.345, z, 0.028, y - 0.036)


# ----------------------------------------------------- les panneaux en commun
def grille(at, x0, x1, z0, z1, yf, var, fin):
    """un caillebotis sur un puits sombre (chaud_biome.py)"""
    m = 0.014
    cadre(at, x0, x1, z0, z1, yf, var, m)
    rivets(at, x0, x1, z0, z1, yf, var, retrait=0.007, pas=0.04, r=0.0026)
    at.boite('fond', x0 + m, x1 - m, z0 + m, z1 - m, 0.012, FOND_Y, 0)
    pas = 0.011
    x = x0 + m + pas / 2
    while x < x1 - m:
        at.boite('lame', x - 0.0016, x + 0.0016, z0 + m, z1 - m, yf + 0.003, yf + 0.008, var)
        x += pas
    z = z0 + m + pas / 2
    while z < z1 - m:
        at.boite('lame', x0 + m, x1 - m, z - 0.0016, z + 0.0016, yf + 0.002, yf + 0.006, var)
        z += pas


def ailettes(at, x0, x1, z0, z1, yf, var, fin):
    """un échangeur à ailettes : des lames verticales serrées sur deux tubes"""
    m = 0.014
    cadre(at, x0, x1, z0, z1, yf, var, m)
    rivets(at, x0, x1, z0, z1, yf, var, retrait=0.007, pas=0.04, r=0.0026)
    at.boite('fond', x0 + m, x1 - m, z0 + m, z1 - m, 0.014, FOND_Y, 0)
    pas = 0.0075
    x = x0 + m + pas / 2
    while x < x1 - m:
        at.boite('lame', x - 0.0011, x + 0.0011, z0 + m + 0.004, z1 - m - 0.004, yf - 0.002, yf + 0.012, var)
        x += pas
    for t in (0.3, 0.7):
        z = z0 + (z1 - z0) * t
        at.tube('tuyau', (x0 + m, yf + 0.004, z), (x1 - m, yf + 0.004, z), 0.006, seg=10)


def serpentin(at, x0, x1, z0, z1, yf, var, fin):
    """un serpentin posé sur sa plaque : des montées et des coudes, tenu par
    deux pattes — vertical, pour ne pas se confondre avec les tubes de la
    mini-carte, qui courent à l'horizontale (analyse du 02/10)"""
    plaque(at, x0, x1, z0, z1, yf, var)
    mx, mz = 0.03, 0.03
    n = max(3, int((x1 - x0 - 2 * mx) / 0.026))
    pas = (x1 - x0 - 2 * mx) / n
    y = yf - 0.008
    pts = []
    for i in range(n + 1):
        x = x0 + mx + i * pas
        za, zb = (z0 + mz, z1 - mz) if i % 2 == 0 else (z1 - mz, z0 + mz)
        pts.append((x, y, za + (0.012 if za < zb else -0.012)))
        pts.append((x, y, zb - (0.012 if za < zb else -0.012)))
        if i < n:
            # le coude : un demi-cercle vers la montée suivante
            cz = zb - (0.012 if za < zb else -0.012)
            s = 1 if zb > za else -1
            for k in range(1, 6):
                a = math.pi * k / 6
                pts.append((x + pas / 2 - pas / 2 * math.cos(a), y, cz + s * pas / 2 * math.sin(a) * 0.9))
    at.balaye('tuyau', pts, 0.0048, seg=10)
    for zz in (z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.7):
        at.boite('peinture', x0 + mx - 0.008, x1 - mx + 0.008, zz - 0.004, zz + 0.004, yf - 0.016, yf - 0.012, var)


def hublot_p(at, x0, x1, z0, z1, yf, var, fin, mat='lueur'):
    """un petit regard rond sur sa plaque : la lueur du biome derrière un
    croisillon"""
    plaque(at, x0, x1, z0, z1, yf, var)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    r = min(x1 - x0, z1 - z0) * 0.28
    at.anneau('peinture', cx, cz, r, r * 0.72, yf - 0.012, yf, var + 0.3, seg=32)
    at.boulons(cx, cz, r * 0.86, 8, yf - 0.012, rr=0.0028, var=var, phase=0.5)
    at.disque(mat, cx, cz, r * 0.73, yf - 0.003, yf, 0, seg=32)
    at.boite('lame', cx - r * 0.72, cx + r * 0.72, cz - 0.002, cz + 0.002, yf - 0.007, yf - 0.004, 0)
    at.boite('lame', cx - 0.002, cx + 0.002, cz - r * 0.72, cz + r * 0.72, yf - 0.007, yf - 0.004, 0)


def cadran(at, x, z, r, y, aiguille=0.6, mat='lueur'):
    """un manomètre : la lunette, le fond noir, des graduations, un arc à la
    lueur du biome (la plage de service), l'aiguille"""
    at.anneau('tuyau', x, z, r, r * 0.82, y - 0.012, y, 0, seg=36)
    at.disque('noir', x, z, r * 0.83, y - 0.003, y, 0, seg=36)
    for k in range(11):
        a = math.radians(220 - k * 26)
        r0, r1 = r * (0.6 if k % 5 == 0 else 0.68), r * 0.76
        at.tube('blanc', (x + r0 * math.cos(a), y - 0.004, z + r0 * math.sin(a)), (x + r1 * math.cos(a), y - 0.004, z + r1 * math.sin(a)), r * 0.018, seg=6)
    at.balaye(mat, arc(x, z, r * 0.5, 220 - 260 * 0.35, 220 - 260 * 0.8, y - 0.004, 14), r * 0.035, seg=6)
    a = math.radians(220 - 260 * aiguille)
    at.tube('blanc', (x - r * 0.15 * math.cos(a), y - 0.007, z - r * 0.15 * math.sin(a)), (x + r * 0.7 * math.cos(a), y - 0.007, z + r * 0.7 * math.sin(a)), r * 0.03, seg=6, r2=r * 0.008)
    at.disque('tuyau', x, z, r * 0.09, y - 0.01, y - 0.003, 0, seg=12)


def cadran_p(at, x0, x1, z0, z1, yf, var, fin):
    plaque(at, x0, x1, z0, z1, yf, var)
    r = min(x1 - x0, z1 - z0) * 0.3
    cadran(at, (x0 + x1) / 2, (z0 + z1) / 2, r, yf, fin.uniform(0.3, 0.8))


def vanne_p(at, x0, x1, z0, z1, yf, var, fin):
    """une descente et sa vanne à volant, sur une plaque"""
    plaque(at, x0, x1, z0, z1, yf, var)
    cx = x0 + (x1 - x0) * fin.choice((0.35, 0.5, 0.65))
    y = yf - 0.012
    at.tube('tuyau', (cx, y, z0 + 0.012), (cx, y, z1 - 0.012), 0.009, seg=14)
    for z in (z0 + 0.018, z1 - 0.018):
        at.tube('tuyau', (cx, y, z - 0.004), (cx, y, z + 0.004), 0.014, seg=14)
    zc = (z0 + z1) / 2
    at.tube('peinture', (cx, y, zc - 0.014), (cx, y, zc + 0.014), 0.015, var, seg=14)
    at.volant(cx, zc, min(0.032, (z1 - z0) * 0.22), y - 0.024)


def tuiles(at, x0, x1, z0, z1, yf, var, fin):
    """l'écran thermique d'une chambre à plasma : des tuiles carrées, jointives,
    chacune un rien plus haute ou plus usée que sa voisine ; une manque"""
    m = 0.012
    cadre(at, x0, x1, z0, z1, yf, var, m)
    at.boite('fond', x0 + m, x1 - m, z0 + m, z1 - m, 0.006, FOND_Y, 0)
    nx = max(2, round((x1 - x0 - 2 * m) / 0.03))
    nz = max(2, round((z1 - z0 - 2 * m) / 0.03))
    cw, ch = (x1 - x0 - 2 * m) / nx, (z1 - z0 - 2 * m) / nz
    manque = (fin.randrange(nx), fin.randrange(nz))
    for i in range(nx):
        for j in range(nz):
            if (i, j) == manque:
                continue
            xa, za = x0 + m + i * cw, z0 + m + j * ch
            at.boite('peinture', xa + 0.0012, xa + cw - 0.0012, za + 0.0012, za + ch - 0.0012,
                     yf - fin.choice((0.0, 0.001, 0.002, 0.003)), 0.006, fin.uniform(-1, 1))
            at.dome('rivet', xa + cw / 2, za + ch / 2, 0.0016, yf - 0.002, 0)


def barres(at, x0, x1, z0, z1, yf, var, fin):
    """un jeu de barres : trois méplats de cuivre debout, tenus par des
    isolateurs"""
    plaque(at, x0, x1, z0, z1, yf, var)
    cx = (x0 + x1) / 2
    for k in (-1, 0, 1):
        x = cx + k * 0.022
        at.boite('cuivre', x - 0.006, x + 0.006, z0 + 0.012, z1 - 0.012, yf - 0.014, yf - 0.008, 0)
    for t in (0.22, 0.78):
        z = z0 + (z1 - z0) * t
        at.boite('noir', cx - 0.042, cx + 0.042, z - 0.007, z + 0.007, yf - 0.018, yf, 0)
        for sx in (-0.036, 0.036):
            at.cylindre('peinture', cx + sx, z, 0.004, yf - 0.021, yf - 0.018, var, seg=6)


def rayee(at, x0, x1, z0, z1, yf, var, fin):
    plaque(at, x0, x1, z0, z1, yf, var)
    zc = (z0 + z1) / 2
    at.boite('rayures', x0 + 0.022, x1 - 0.022, zc - 0.014, zc + 0.014, yf - 0.003, yf, var)


def traits_cyan(at, poses, fin):
    for (x0, x1, z0, z1), yf in poses[:3]:
        at.boite('cyan', x0 + 0.02, x0 + 0.02 + min(0.07, (x1 - x0) * 0.4), z0 + 0.02, z0 + 0.024, yf - 0.001, yf, 0)


PANNEAUX = {'grille': grille, 'ailettes': ailettes, 'serpentin': serpentin, 'hublot': hublot_p, 'cadran': cadran_p,
            'vanne': vanne_p, 'tuiles': tuiles, 'barres': barres, 'rayee': rayee, 'boitier': boitier}


# -------------------------------------------------------------------- la scène
BIOMES = {}
DEBRUITE = True


def hublots_rares(tirage, part):
    """le hublot passe EN TÊTE du tirage, avec une petite part : ailleurs dans
    la liste il ramassait tous les petits panneaux que l'entrée d'avant
    refusait (le gabarit), et la tôle posée était un semis de points de
    lueur — premier montage du cryostat et des collecteurs, le 01/12"""
    h = [e for e in tirage if e[1] == 'hublot']
    if not h:
        return tirage
    return [(part,) + tuple(h[0][1:])] + [e for e in tirage if e[1] != 'hublot']


def tole_kw(spec, k, p):
    """les réglages de la k-ième tôle d'un biome"""
    t = spec['toles']
    kw = dict(t[min(k, len(t) - 1)])
    kw['tirage'] = hublots_rares(kw['tirage'], spec.get('hublots', 0.035))
    kw.setdefault('graine', (21, 34, 55)[k] + spec.get('graine', 0))
    if p == 'tole-machines':
        kw.setdefault('hauteurs', [0.13, 0.17, 0.12, 0.2, 0.15, 0.11, 0.12])
        kw.setdefault('largeurs', [0.1, 0.14, 0.18, 0.22, 0.26])
        kw.setdefault('apres', traits_cyan)
    return kw


def regle_rendu(sc):
    # sans carte graphique : le processeur, et des rebonds courts — l'acier
    # de la charte renvoie 3 % de ce qu'il reçoit, le troisième rebond ne
    # pèse rien et coûtait la moitié du temps (mesuré le 01/12 sur la tôle)
    sc.cycles.device = 'CPU'
    sc.cycles.max_bounces = 3
    sc.cycles.diffuse_bounces = 1
    sc.cycles.glossy_bounces = 1
    sc.cycles.transparent_max_bounces = 6
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    # le débruiteur : sans lui, une tôle en taille réelle dépassait dix minutes
    # à 48 échantillons. À demi-taille, mesuré le 01/12 sur la tôle du
    # cryostat : 140 s à 48 échantillons, 38 s à 12 débruités, pour un écart
    # moyen de 2,35 / 255 — le grain du matelas à peine adouci, rien qui
    # survive à la réduction que le jeu fait de ces pièces
    sc.cycles.use_denoising = DEBRUITE
    if DEBRUITE:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
        sc.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        sc.cycles.denoising_prefilter = 'ACCURATE'


def biome12(nom, seules=None):
    """monte la scène d'un biome ; seules : n'y bâtir que ces pièces (un
    essai n'attend pas les trois tôles, ~1 min chacune à bâtir)"""
    global PREFIXE
    spec = BIOMES[nom]
    PREFIXE = nom + '-'
    vide_scene()
    PIECES.clear()
    sc = bpy.context.scene
    mats = matieres12(spec)
    veut = lambda p: seules is None or p in seules
    extra = dict(PANNEAUX)
    extra.update(spec.get('panneaux', {}))
    for k, p in enumerate(('tole', 'tole-2', 'tole-machines')):
        if veut(p):
            tuile(sc, mats, p, extra=extra, **tole_kw(spec, k, p))
    if veut('bord-haut'):
        bord_haut12(sc, mats, **spec['bord_haut'])
    if veut('bord-bas'):
        bord_bas12(sc, mats, **spec['bord_bas'])
    if veut('bout-gauche') or veut('bout-droit'):
        colliers(sc, mats)
    for p, f in (('baie', baie12), ('baie-2', baie2_12), ('colonne', colonne12), ('trappe', trappe12), ('machinerie', machinerie12)):
        if veut(p):
            f(sc, mats, **spec[p.replace('-', '_')])
    lumiere_camera(sc)
    regle_rendu(sc)
    return sc
