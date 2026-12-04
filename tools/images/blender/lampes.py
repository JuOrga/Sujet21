"""LES LUMINAIRES, TROISIÈME FAÇON (04/12) — des SUSPENSIONS : une cloche de
verre pour la lampe ronde, un tube nu pour le bandeau. Et, pour une lampe
ORIENTÉE (elle n'éclaire que dans une direction, retombee.ts), leurs deux
sœurs : l'APPLIQUE en demi-lune et la RÉGLETTE à réflecteur.

Deux façons ont été retirées avant celle-ci, et il faut s'en souvenir :

  · le CAPOT (16/11, retiré le 03/12) : un acier sombre cerclé d'un liseré
    clair, dessiné par-dessus l'eau. À l'échelle du jeu — quinze pixels de
    rayon, et pour le bandeau une barre d'un seul tenant — « on croit que
    c'est des obstacles, des parois » (le concepteur, 03/12) ;
  · RIEN (03/12 → 04/12) : la lumière seule. « Je n'aime pas non plus sans
    les assets » (le concepteur, 04/12) : la flaque d'une lampe est trop
    discrète pour dire où elle est.

Ce qui fait qu'une suspension ne se lit pas comme un mur :

  · elle est de VERRE ET DE LUMIÈRE. Son verre S'AJOUTE à ce qu'il y a
    dessous au lieu de le couvrir : le sol, le liquide se voient à travers.
    Il ne reste d'opaque que peu d'acier — un culot, un cerclage, des
    haubans fins ;
  · un bandeau n'est plus UNE barre mais une RANGÉE de tubes séparés (le
    moteur en pose autant que la longueur en demande, luminaires.ts) : c'est
    la ligne continue qui se lisait comme une cloison.

Chaque pièce sort DEUX FOIS, de la même scène :

  · « plein » : tout — sert à relever la lumière du tube ;
  · « corps » : le verre allumé caché À LA CAMÉRA seulement (il éclaire
    toujours l'acier autour de lui) — le culot, le cerclage, les étriers, les
    haubans. C'est la part opaque que le jeu pose.

tools/images/lampes.py assemble ensuite, pour chaque pièce, l'image que le
jeu charge : le corps à gauche, la CARTE DE LUMIÈRE à droite (ce que le
verre ajoute, en gris : le moteur lui donne la couleur de la lampe).

LES LAMPES ORIENTÉES (04/12, le soir). Le concepteur : « j'aimerais pouvoir
mettre des lumières contre les parois comme si elles éclairaient sur le
côté […] choisir la direction de la lumière et que l'asset s'adapte ». Une
cloche ronde ne dit pas où elle éclaire. Les deux pièces orientées ont donc
un DOS et un DEVANT, et le moteur les tourne vers la direction choisie :

  · l'APPLIQUE : la cloche coupée en deux. Son côté plat (une platine fine et
    un petit boîtier) va contre la paroi, son verre bombe vers la pièce —
    devant : vers +x de l'image ;
  · la RÉGLETTE : le tube nu, doublé d'un réflecteur fin sur son dos ; ses
    étriers et ses haubans ne partent plus que vers l'arrière — devant : vers
    le haut de l'image.

Mêmes règles que leurs aînées : du verre et de la lumière, presque rien
d'opaque, jamais une barre d'un seul tenant plus longue qu'un tube.

Le cadrage laisse de la place à la lueur : le corps de la cloche tient dans
la moitié de l'image (CADRE_CLOCHE), le tube dans les 6/10 de sa longueur
(CADRE_TUBE) — mêmes nombres dans luminaires.ts.

Dans Blender, ou sans interface (pip install bpy) :
    DOSSIER = r'...\\tools\\images\\blender'
    exec(open(DOSSIER + r'\\lampes.py', encoding='utf-8').read())
    lampes() ; rend_lampes(SORTIE, 96)          (ou rend_lampes(SORTIE, 96, ['applique']))
    (SORTIE : masters\\images\\lampes ; puis python3 tools/images/lampes.py)
"""
import bpy, bmesh, math, os, random
from mathutils import Matrix, Vector

_src = os.path.join(DOSSIER, 'surfaces.py')
exec(compile(open(_src, encoding='utf-8').read(), _src, 'exec'), globals())

PREFIXE = 'lampe-'
LAMPES = ['cloche', 'tube', 'applique', 'reglette']
CADRE_CLOCHE = 0.5        # le rayon du corps, en part de la demi-image
CADRE_TUBE = 0.6          # la demi-longueur du tube, en part de la demi-image
# ce qui est allumé : caché à la caméra dans la passe « corps »
ALLUME = ('verre', 'verre2', 'coeur')


def matieres_lampes():
    mats = matieres_biome()
    mats['capot'] = mat_brosse('lampe-capot', (0x26, 0x32, 0x3e), (0x50, 0x60, 0x6e), 81, brosse=0.10)
    mats['plat'] = mat_brosse('lampe-monture', (0x3a, 0x48, 0x56), (0x6c, 0x7c, 0x8a), 83, brosse=0.08)
    mats['rivet'] = mats['plat']
    mats['ecrou'] = mat_simple('lampe-ecrou', (0x70, 0x7a, 0x84), rug=0.4, metal=0.6)
    mats['cable'] = mat_simple('lampe-cable', (0x18, 0x1e, 0x26), rug=0.5, metal=0.3)
    # le verre allumé : un blanc à peine froid — le jeu lui donne sa couleur.
    # Trois forces, du halo du verre au filament : c'est leur écart que la
    # carte de lumière garde (lampes.py, à côté)
    mats['verre2'] = mat_simple('lampe-verre2', (0xc0, 0xd4, 0xe8), rug=0.35, emission=(0xd0, 0xe2, 0xf4), force=0.5)
    mats['verre'] = mat_simple('lampe-verre', (0xe8, 0xf2, 0xff), rug=0.35, emission=(0xe8, 0xf2, 0xff), force=1.15)
    mats['coeur'] = mat_simple('lampe-coeur', (0xff, 0xff, 0xff), rug=0.3, emission=(0xff, 0xff, 0xff), force=2.2)
    return mats


def gelule(at, mat, xc, zc, L, r, yf, yb, var=0.0, seg=24):
    """une gélule couchée le long de x (demi-longueur L, rayon r), d'un seul
    tenant : un pavé et deux disques confondus se disputaient leurs faces et
    sortaient en éclats blancs aux raccords (essai 1)"""
    bm = at._bm(mat)
    pts = []
    for (cx, a0) in ((xc + L - r, -math.pi / 2), (xc - L + r, math.pi / 2)):
        for i in range(seg + 1):
            a = a0 + math.pi * i / seg
            pts.append((cx + r * math.cos(a), zc + r * math.sin(a)))
    av = [bm.verts.new((x, yf, z)) for x, z in pts]
    ar = [bm.verts.new((x, yb, z)) for x, z in pts]
    faces = [bm.faces.new(av), bm.faces.new(list(reversed(ar)))]
    n = len(pts)
    for i in range(n):
        faces.append(bm.faces.new((av[i], ar[i], ar[(i + 1) % n], av[(i + 1) % n])))
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    at._marque(mat, av + ar, var)


def piece(sc, mats, nom, bati, x1, z1):
    P = parent(sc, nom)
    at = Atelier()
    bati(at)
    at.objets(P, mats, {'capot': 0.0016, 'plat': 0.0012}, prefixe='lampe-' + nom)
    for ob in P.objects:
        ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
        try:
            ob.data.set_sharp_from_angle(angle=math.radians(40))
        except Exception as e:
            print('lissage :', e)
    declare(nom, P, 0, x1, 0, z1, alpha=True)


def cloche(at):
    """la lampe ronde : une cloche de verre pendue, vue du dessus"""
    c = 0.25                       # le centre de l'image (0,5 de côté)
    R = 0.25 * CADRE_CLOCHE        # le corps
    # le verre (sa lumière et sa transparence se posent à l'assemblage : ici
    # il ne sert qu'à éclairer l'acier)
    at.disque('verre2', c, c, R * 0.96, -0.010, -0.006, 0, seg=96)
    at.anneau('verre', c, c, R * 0.60, R * 0.30, -0.014, -0.010, 0, seg=96)
    # son cerclage : fin — c'est lui qui dessine le rond, il ne doit pas
    # faire un mur (à 0,94 du rayon, pas moins)
    at.anneau('plat', c, c, R, R * 0.94, -0.016, -0.004, 0.3, seg=96)
    # le culot, au centre, et son écrou
    at.disque('capot', c, c, R * 0.30, -0.030, -0.010, 0, seg=64)
    at.disque('plat', c, c, R * 0.17, -0.036, -0.030, 0.3, seg=48)
    at.cylindre('ecrou', c, c, R * 0.08, -0.042, -0.036, 0, seg=6)
    # trois haubans, du culot jusqu'au-delà du cerclage : ils s'effacent à
    # l'assemblage, la cloche pend de plus haut que l'image
    for k in range(3):
        a = math.pi / 2 + k * 2 * math.pi / 3
        r0, r1 = R * 0.28, R * 1.36
        rm = (r0 + r1) / 2
        at.boite('cable', c + math.cos(a) * rm - (r1 - r0) / 2, c + math.cos(a) * rm + (r1 - r0) / 2,
                 c + math.sin(a) * rm - R * 0.012, c + math.sin(a) * rm + R * 0.012,
                 -0.034, -0.031, 0, rot=Matrix.Rotation(-a, 4, 'Y'))


def tube(at):
    """un module de la rampe d'un bandeau : un tube nu pendu par deux
    étriers. PAS DE CAISSON : un rectangle cerclé, même de verre, se lisait
    comme un bloc (essai 1)"""
    xc, zc = 0.25, 0.125           # l'image fait 0,5 × 0,25
    L = 0.25 * CADRE_TUBE          # la demi-longueur du tube
    H = L * 0.26                   # l'échelle du travers
    gelule(at, 'verre2', xc, zc, L, H * 0.30, -0.013, -0.006)
    gelule(at, 'verre', xc, zc, L - H * 0.08, H * 0.22, -0.0145, -0.006)
    gelule(at, 'coeur', xc, zc, L - H * 0.2, H * 0.09, -0.0152, -0.006)
    # deux étriers, et leurs haubans en travers (effacés vers le bord)
    for sx in (-1, 1):
        x = xc + sx * L * 0.62
        at.boite('capot', x - H * 0.16, x + H * 0.16, zc - H * 0.46, zc + H * 0.46, -0.022, -0.008, 0)
        at.cylindre('ecrou', x, zc, H * 0.09, -0.027, -0.022, 0, seg=6)
        at.boite('cable', x - H * 0.028, x + H * 0.028, zc - H * 2.4, zc + H * 2.4, -0.020, -0.018, 0)
    # les culots, à chaque bout
    for sx in (-1, 1):
        x = xc + sx * (L + H * 0.05)
        at.boite('plat', x - H * 0.14, x + H * 0.14, zc - H * 0.36, zc + H * 0.36, -0.017, -0.006, 0.3)


def arc(cx, cz, r, a0, a1, seg):
    """les points d'un arc de cercle, de l'angle a0 à l'angle a1"""
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / seg), cz + r * math.sin(a0 + (a1 - a0) * i / seg))
            for i in range(seg + 1)]


def applique(at):
    """la lampe ronde ORIENTÉE : une demi-lune de verre, vue du dessus. Le
    centre de l'image est la SOURCE (là où le fichier pose la lampe) : le
    côté plat y passe, le verre bombe vers +x. Posée au ras d'une paroi, sa
    platine s'y adosse."""
    c = 0.25
    R = 0.25 * CADRE_CLOCHE
    q = math.pi / 2
    # le verre : une demi-lune (il ne sert ici qu'à éclairer l'acier)
    at.prisme('verre2', arc(c, c, R * 0.96, -q, q, 64), -0.010, -0.006, 0)
    at.prisme('verre', arc(c, c, R * 0.60, -q, q, 48) + arc(c, c, R * 0.30, q, -q, 32), -0.014, -0.010, 0)
    # son cerclage, fin comme celui de la cloche : l'arc seul
    at.prisme('plat', arc(c, c, R, -q, q, 64) + arc(c, c, R * 0.94, q, -q, 64), -0.016, -0.004, 0.3)
    # LA PLATINE, le long du côté plat : fine (0,07 R : trois ou quatre
    # unités en jeu) — c'est elle qui s'adosse à la paroi, elle ne doit pas
    # en faire une seconde
    at.boite('plat', c - R * 0.07, c, c - R, c + R, -0.016, -0.004, 0.3)
    # le boîtier, derrière la platine : court (la moitié du verre), c'est par
    # lui que l'applique tient au mur
    at.boite('capot', c - R * 0.30, c - R * 0.05, c - R * 0.46, c + R * 0.46, -0.028, -0.008, 0)
    # le culot, à la source, et son écrou
    at.prisme('capot', arc(c, c, R * 0.30, -q, q, 40), -0.030, -0.010, 0)
    at.cylindre('ecrou', c + R * 0.10, c, R * 0.08, -0.036, -0.030, 0, seg=6)
    # deux vis sur le boîtier
    for sz in (-1, 1):
        at.cylindre('ecrou', c - R * 0.175, c + sz * R * 0.32, R * 0.05, -0.032, -0.028, 0, seg=6)


def reglette(at):
    """un module de la rampe d'un bandeau ORIENTÉ : le tube nu, et sur son
    DOS (le bas de l'image) un réflecteur fin. Les étriers et les haubans ne
    partent que vers l'arrière : la réglette tient à ce qui est derrière
    elle, elle éclaire devant."""
    xc, zc = 0.25, 0.125
    L = 0.25 * CADRE_TUBE
    H = L * 0.26
    gelule(at, 'verre2', xc, zc, L, H * 0.30, -0.013, -0.006)
    gelule(at, 'verre', xc, zc, L - H * 0.08, H * 0.22, -0.0145, -0.006)
    gelule(at, 'coeur', xc, zc, L - H * 0.2, H * 0.09, -0.0152, -0.006)
    # le réflecteur : une gouttière fine, au ras du tube, de sa longueur —
    # pas plus (deux réglettes voisines ne se rejoignent pas : la rangée
    # reste une rangée)
    at.boite('plat', xc - L, xc + L, zc - H * 0.56, zc - H * 0.38, -0.020, -0.006, 0.3)
    # deux étriers, vers l'arrière seulement, et leurs haubans (effacés)
    for sx in (-1, 1):
        x = xc + sx * L * 0.62
        at.boite('capot', x - H * 0.16, x + H * 0.16, zc - H * 0.78, zc + H * 0.12, -0.024, -0.008, 0)
        at.cylindre('ecrou', x, zc - H * 0.47, H * 0.09, -0.029, -0.024, 0, seg=6)
        at.boite('cable', x - H * 0.028, x + H * 0.028, zc - H * 2.4, zc - H * 0.78, -0.020, -0.018, 0)
    # les culots, à chaque bout
    for sx in (-1, 1):
        x = xc + sx * (L + H * 0.05)
        at.boite('plat', x - H * 0.14, x + H * 0.14, zc - H * 0.56, zc + H * 0.36, -0.017, -0.006, 0.3)


def lampes():
    """bâtit les deux luminaires dans LEUR scène (« lampes »), sans vider le
    fichier ouvert (vide_scene efface tous les objets de toutes les scènes)"""
    ancienne = bpy.data.scenes.get('lampes')
    sc = bpy.data.scenes.new('lampes-neuve')
    if bpy.context.window:
        bpy.context.window.scene = sc
    if ancienne:
        for o in list(ancienne.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        for c in list(ancienne.collection.children_recursive):
            bpy.data.collections.remove(c)
        bpy.data.scenes.remove(ancienne)
    sc.name = 'lampes'
    PIECES.clear()
    mats = matieres_lampes()
    piece(sc, mats, 'cloche', cloche, 0.5, 0.5)
    piece(sc, mats, 'tube', tube, 0.5, 0.25)
    piece(sc, mats, 'applique', applique, 0.5, 0.5)
    piece(sc, mats, 'reglette', reglette, 0.5, 0.25)
    lumiere_camera(sc)
    sc.render.engine = 'CYCLES'
    return sc


def rend_lampes(sortie, echantillons=96, noms=None):
    """rend chaque pièce (ou celles de `noms`) deux fois : sortie/plein et
    sortie/corps (chacun avec ses dossiers brut/ et alpha/, comme rend les
    veut)"""
    mesures = []
    for passe in ('plein', 'corps'):
        d = os.path.join(sortie, passe)
        for sous_d in ('brut', 'alpha'):
            os.makedirs(os.path.join(d, sous_d), exist_ok=True)
        for nom in noms or LAMPES:
            for ob in PIECES[nom]['coll'].objects:
                ob.visible_camera = not (passe == 'corps' and ob.name.endswith(ALLUME))
            m = rend(nom, d, echantillons)
            m['passe'] = passe
            mesures.append(m)
    for nom in LAMPES:
        for ob in PIECES[nom]['coll'].objects:
            ob.visible_camera = True
    return mesures
