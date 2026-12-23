"""LES LUMINAIRES, QUATRIÈME FAÇON (23/12) — des NÉONS : un néon court pour la
lampe ronde, une rangée de tubes nus pour le bandeau. Et, pour une lampe
ORIENTÉE (elle n'éclaire que dans une direction, retombee.ts), les mêmes avec
un réflecteur au dos : l'APPLIQUE et la RÉGLETTE.

Trois façons ont été retirées avant celle-ci, et il faut s'en souvenir :

  · le CAPOT (16/11, retiré le 03/12) : un acier sombre cerclé d'un liseré
    clair, dessiné par-dessus l'eau. À l'échelle du jeu — quinze pixels de
    rayon, et pour le bandeau une barre d'un seul tenant — « on croit que
    c'est des obstacles, des parois » (le concepteur, 03/12) ;
  · RIEN (03/12 → 04/12) : la lumière seule. « Je n'aime pas non plus sans
    les assets » (le concepteur, 04/12) : la flaque d'une lampe est trop
    discrète pour dire où elle est ;
  · la CLOCHE DE VERRE de la lampe ronde (04/12 → 23/12) : un disque cerclé,
    un moyeu, trois rayons — « on dirait des éléments du décor avec lesquels
    on peut interagir » (le concepteur, 23/12). Le rond cerclé est, dans ce
    jeu, la forme de ce qui sert : iris, vannes, mires, tampons. Le tube, lui,
    n'a jamais été pris pour autre chose qu'une lampe : la ronde le reprend.

Ce qui fait qu'un néon ne se lit pas comme un mur :

  · elle est de VERRE ET DE LUMIÈRE. Son verre S'AJOUTE à ce qu'il y a
    dessous au lieu de le couvrir : le sol, le liquide se voient à travers.
    Il ne reste d'opaque que peu d'acier — des culots, des étriers, des
    haubans fins ;
  · un bandeau n'est plus UNE barre mais une RANGÉE de tubes séparés (le
    moteur en pose autant que la longueur en demande, luminaires.ts) : c'est
    la ligne continue qui se lisait comme une cloison.

Chaque pièce sort DEUX FOIS, de la même scène :

  · « plein » : tout — sert à relever la lumière du tube ;
  · « corps » : le verre allumé caché À LA CAMÉRA seulement (il éclaire
    toujours l'acier autour de lui) — les culots, les étriers, les haubans. C'est la part opaque que le jeu pose.

tools/images/lampes.py assemble ensuite, pour chaque pièce, l'image que le
jeu charge : le corps à gauche, la CARTE DE LUMIÈRE à droite (ce que le
verre ajoute, en gris : le moteur lui donne la couleur de la lampe).

LES LAMPES ORIENTÉES (04/12, le soir). Le concepteur : « j'aimerais pouvoir
mettre des lumières contre les parois comme si elles éclairaient sur le
côté […] choisir la direction de la lumière et que l'asset s'adapte ». Un
tube nu ne dit pas de quel côté il éclaire. Les deux pièces orientées ont donc
un DOS et un DEVANT, et le moteur les tourne vers la direction choisie :

  · l'APPLIQUE : le néon court couché contre sa paroi, un réflecteur fin sur
    son dos ;
  · la RÉGLETTE : le tube nu, doublé du même réflecteur ; ses étriers et ses
    haubans ne partent plus que vers l'arrière.
  Devant, pour les deux : vers le haut du rendu (l'assemblage tourne ensuite
  l'applique d'un quart de tour, son devant vers la droite).

Mêmes règles que leurs aînées : du verre et de la lumière, presque rien
d'opaque, jamais une barre d'un seul tenant plus longue qu'un tube.

Le cadrage laisse de la place à la lueur : le néon court tient dans
les 4/10 de l'image (CADRE_NEON), le tube dans les 6/10 de sa longueur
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
LAMPES = ['neon', 'tube', 'applique', 'reglette']
CADRE_NEON = 0.4          # la demi-longueur du néon court, en part de la demi-image
DEMI_NEON = 36.0          # la même, en unités du jeu
DEMI_TUBE = 62.0          # celle du tube d'un bandeau : la même section pour les deux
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


def neon(at):
    """la lampe ronde (un point de lumière) : UN néon court, seul, le petit
    frère du tube des bandeaux — même section, mêmes étriers, un peu plus de
    la moitié de sa longueur. Rien de rond : un disque cerclé à moyeu se
    lisait comme une vanne, un bouton (la cloche, retirée le 23/12)"""
    c = 0.25                       # le centre de l'image (0,5 de côté)
    L = 0.25 * CADRE_NEON          # la demi-longueur du néon
    H = L * DEMI_TUBE / DEMI_NEON * 0.26   # le travers du tube des bandeaux
    neon_nu(at, c, c, L, H)
    for sx in (-1, 1):
        x = c + sx * L * 0.62
        at.boite('capot', x - H * 0.13, x + H * 0.13, c - H * 0.46, c + H * 0.46, -0.022, -0.008, 0)
        at.cylindre('ecrou', x, c, H * 0.08, -0.027, -0.022, 0, seg=6)
        at.boite('cable', x - H * 0.028, x + H * 0.028, c - H * 2.0, c + H * 2.0, -0.020, -0.018, 0)


def neon_nu(at, xc, zc, L, H):
    """le verre et les deux culots d'un néon court, couché le long de x"""
    gelule(at, 'verre2', xc, zc, L, H * 0.30, -0.013, -0.006)
    gelule(at, 'verre', xc, zc, L - H * 0.08, H * 0.22, -0.0145, -0.006)
    gelule(at, 'coeur', xc, zc, L - H * 0.2, H * 0.09, -0.0152, -0.006)
    for sx in (-1, 1):
        x = xc + sx * (L + H * 0.05)
        at.boite('plat', x - H * 0.14, x + H * 0.14, zc - H * 0.36, zc + H * 0.36, -0.017, -0.006, 0.3)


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


def applique(at):
    """la lampe ronde ORIENTÉE : le néon court, doublé d'un réflecteur sur son
    dos. Il éclaire vers le HAUT de l'image, comme la réglette. Le centre de
    l'image est la SOURCE (là où le fichier pose la lampe, au ras de sa
    paroi) : le dos du réflecteur y passe, le néon est devant."""
    c = 0.25
    L = 0.25 * CADRE_NEON
    H = L * DEMI_TUBE / DEMI_NEON * 0.26
    z = c + H * 0.56               # l'axe du néon : le dos du réflecteur en c
    neon_nu(at, c, z, L, H)
    at.boite('plat', c - L, c + L, z - H * 0.56, z - H * 0.38, -0.020, -0.006, 0.3)
    # deux étriers courts, vers l'arrière : ils mordent sur la paroi
    for sx in (-1, 1):
        x = c + sx * L * 0.62
        at.boite('capot', x - H * 0.13, x + H * 0.13, z - H * 0.78, z + H * 0.12, -0.024, -0.008, 0)
        at.cylindre('ecrou', x, z - H * 0.47, H * 0.08, -0.029, -0.024, 0, seg=6)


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
    """bâtit les luminaires dans LEUR scène (« lampes »), sans vider le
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
    piece(sc, mats, 'neon', neon, 0.5, 0.5)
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
