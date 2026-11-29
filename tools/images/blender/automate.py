"""L'AUTOMATE DE L'ÉCONOMAT (29/11) — le marchand du condensat, PROVISOIRE.

REMPLACÉ le jour même par l'image du concepteur (docs/assets-ia.md §15a) :
ce script ne sert plus qu'à refaire une maquette. Ses contrats (image
carrée, tube sur 44 %) ne sont PLUS ceux du jeu — voir TUBE_AUTOMATE.

La bible du lore (docs/lore.md, §8) a changé l'occupant de l'Économat : ce
n'est plus le « Semblable, le Sujet 12 », une masse de liquide captive, mais
un AUTOMATE de la station, en mode survie, qui pèse le condensat et rend des
provisions SANS SAVOIR à qui il a affaire. L'ancienne capsule de liquide
reste à l'Aîné, au comptoir du hub (meta-aine.webp).

Cette pièce est une MAQUETTE DE CODE : elle tient la place, à la bonne
forme et au bon rapport, en attendant l'image du concepteur. La charte
visuelle attend encore ses précisions (PR 642 : forme des écrans et des
voyants, place de la fusion, station d'avant ou en mode survie) — rien ici
ne les tranche. On reprend donc l'atelier des stations du hub (même acier,
même lumière, sarcelle en liseré, ambre en veilleuse) sans rien inventer
de neuf.

CE QUI EST UN CONTRAT AVEC LE JEU (src/game/metaAssets.ts) :
  · l'image est CARRÉE (RAPPORT_AUTOMATE = 1) et se pose sur 380 u de haut ;
  · le TUBE DE VERRE central occupe 44 % de la largeur (PART_COLONNE_AUTOMATE)
    et toute la hauteur utile : c'est lui qui couvre la colonne de pesée
    physique de la salle (economat.ts, 160 u de large, hydrophile).

La pièce, de bas en haut : le socle et sa goulotte de distribution ; deux
tours d'acier de part et d'autre du tube — à gauche une colonne de voyants
qui s'allument en chenillard (la pesée en cours), à droite un cadran dont
l'aiguille monte ; le tube, le condensat au fond, un index de laiton qui
monte avec la pesée ; le chapeau, sa pince au-dessus du tube.

LES VUES (planche animée, 8 vues, 12 par seconde) : la vue k allume le
voyant k mod 4, porte l'index et l'aiguille au k-ième cran. La vue 0 est
l'image fixe.

Sans interface (conteneur, bpy) :
    DOSSIER = 'tools/images/blender'
    exec(open(DOSSIER + '/automate.py', encoding='utf-8').read())
    rend_vues(SORTIE, 48)
puis :
    copier SORTIE/alpha/meta-automate-00.png → masters/images/meta-automate.png
    python3 tools/images/planche.py meta-automate SORTIE/alpha
    python3 tools/images/prepare.py meta-automate meta-automate-anime
"""
import bpy, math, os, shutil

_src = os.path.join(DOSSIER, 'hub_stations.py')
exec(compile(open(_src, encoding='utf-8').read(), _src, 'exec'), globals())

PREFIXE = ''
NOM = 'meta-automate'
VUES = 8
PART_COLONNE = 0.44   # metaAssets.PART_COLONNE_AUTOMATE — le contrat


def automate(sc, mats, k):
    """la pièce dans l'état de la vue k (0 ≤ k < VUES)"""
    P = parent(sc, NOM)
    at = Atelier()
    w, h = 1.0, 1.0
    rt = PART_COLONNE / 2            # le rayon du tube : 0,22
    xt = rt + 0.015                  # le bord intérieur des tours
    XT = 0.47                        # le bord extérieur des tours
    Z0, Z1 = 0.10, 0.86              # le tube, du socle au chapeau
    cran = k / (VUES - 1)

    # LE SOCLE : une semelle large, la goulotte de distribution au milieu
    at.boite('peinture', -0.49, 0.49, 0.0, 0.025, -0.14, 0.12, -0.4)
    at.boite('peinture', -0.47, 0.47, 0.025, Z0, -0.12, 0.12, -0.3)
    rivets_ligne(at, -0.45, 0.45, 0.06, -0.123, pas=0.05)
    at.boite('fond', -0.09, 0.09, 0.03, 0.085, -0.13, -0.11, 0)
    at.boite('lame', -0.1, 0.1, 0.083, 0.092, -0.15, -0.11, -0.2)   # la lèvre
    at.boite('cyan', -0.45, 0.45, Z0 - 0.008, Z0 - 0.002, -0.124, -0.12, 0)

    # LES DEUX TOURS : panneaux rivetés, du socle au chapeau
    for s in (-1, 1):
        a, b = sorted((s * xt, s * XT))
        at.boite('peinture', a, b, Z0, Z1, -0.10, 0.10, -0.25)
        at.boite('lame', a + 0.02, b - 0.02, Z0 + 0.03, Z1 - 0.03, -0.104, -0.1, -0.5)
        for z in (Z0 + 0.015, Z1 - 0.015):
            rivets_ligne(at, a + 0.012, b - 0.012, z, -0.103, pas=0.04)
    # à GAUCHE, la colonne de voyants : quatre, en chenillard
    xg = -(xt + XT) / 2
    at.boite('plaque', xg - 0.07, xg + 0.07, 0.24, 0.72, -0.112, -0.104, 0.1)
    for i in range(4):
        z = 0.30 + i * 0.13
        at.cylindre('tuyau', xg, z, 0.032, -0.13, -0.11, 0, seg=24)
        at.dome('ambre' if i == k % 4 else 'lampe', xg, z, 0.022, -0.132, 0, aplati=0.7)
    # à DROITE, le cadran de pesée (vierge : ni chiffre ni texte) et deux
    # interrupteurs
    xd = (xt + XT) / 2
    at.boite('lame', xd - 0.085, xd + 0.085, 0.53, 0.70, -0.12, -0.104, -0.5)
    cadran(at, xd, 0.615, 0.068, -0.126, angle=-0.9 + 1.9 * cran)
    for z in (0.40, 0.30):
        levier(at, xd, z, -0.104)

    # LE TUBE DE VERRE. Derrière, le fond de l'armoire et sa graduation nue
    # (des traits, aucun chiffre) ; dedans, le condensat au fond, le plateau
    # de la balance et l'index de laiton qui monte avec la pesée ; devant,
    # un verre à peine teinté — opaque, il cachait tout (essai 1).
    at.boite('fond', -xt, xt, Z0, Z1, 0.06, 0.1, 0)
    for j in range(17):
        z = Z0 + 0.06 + j * (Z1 - Z0 - 0.12) / 16
        lg = 0.05 if j % 4 == 0 else 0.025
        for x0 in (-rt + 0.02, rt - 0.02 - lg):
            at.boite('cadran', x0, x0 + lg, z - 0.002, z + 0.002, 0.055, 0.06, 0)
    at.tube('liquide', (0, 0.0, Z0 + 0.005), (0, 0.0, Z0 + 0.13), rt - 0.014, seg=48)
    at.tube('tuyau', (0, 0.0, Z0 + 0.13), (0, 0.0, Z0 + 0.145), rt - 0.03, seg=48)   # le plateau
    zi = Z0 + 0.20 + cran * (Z1 - Z0 - 0.30)
    # (un disque mince, couché : l'anneau de l'atelier se dresse face à la
    # caméra et dessinait une arche — essai 2)
    at.tube('laiton', (0, 0.0, zi - 0.006), (0, 0.0, zi + 0.006), rt - 0.006, seg=48)
    at.tube('vitre', (0, 0.0, Z0), (0, 0.0, Z1), rt, seg=48)
    # les colliers du tube, haut et bas
    for z in (Z0 + 0.012, Z1 - 0.012):
        at.tube('tuyau', (0, 0.0, z - 0.012), (0, 0.0, z + 0.012), rt + 0.018, seg=48)
    # un reflet vertical, fin et doux : que le verre se lise comme du verre
    at.boite('lisere', -rt * 0.62, -rt * 0.58, Z0 + 0.06, Z1 - 0.06, -rt - 0.02, -rt - 0.015, 0)

    # LE CHAPEAU : un caisson sur les trois, la pince au-dessus du tube
    at.boite('peinture', -0.48, 0.48, Z1, Z1 + 0.10, -0.12, 0.12, -0.2)
    rivets_ligne(at, -0.46, 0.46, Z1 + 0.05, -0.123, pas=0.05)
    at.boite('cyan', -0.46, 0.46, Z1 + 0.09, Z1 + 0.096, -0.124, -0.12, 0)
    at.tube('tuyau', (0, -0.02, Z1), (0, -0.02, Z1 - 0.05), 0.016, seg=16)
    for s in (-1, 1):
        at.tube('tuyau', (0, -0.02, Z1 - 0.05), (s * 0.04, -0.02, Z1 - 0.085), 0.008, seg=10)
    # les câbles qui sortent par le haut
    for x in (-0.3, -0.26, 0.26, 0.3):
        at.tube('cable', (x, 0.02, Z1 + 0.10), (x * 0.9, 0.02, 0.985), 0.01, seg=10)

    at.objets(P, mats, BISEAU_HUB, True, NOM)
    declare_dans(NOM, P, w, h)


def scene(k):
    vide_scene()
    PIECES.clear()
    sc = bpy.context.scene
    mats = matieres_hub()
    # le verre du tube : à peine teinté, on voit au travers (un verre
    # transmissif sortait gris uni sur fond transparent — distillateur, 13/11)
    v = specul_bride(mat_simple('vitre', (0x3a, 0x5a, 0x6a), rug=0.05), 0.5)
    b = next(n for n in v.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Alpha'].default_value = 0.18
    mats['vitre'] = v
    mats['lisere'] = mat_simple('lisere', (0x9a, 0xb8, 0xc8), rug=0.2, emission=(0xc8, 0xe0, 0xee), force=0.12)
    automate(sc, mats, k)
    lumiere_camera(sc)
    sc.cycles.device = 'CPU'
    return sc


def rend_vues(sortie, echantillons=48, vues=None):
    """rend les vues une à une (la 0 est la fixe) et range leurs versions
    détourées sous alpha/meta-automate-<k>.png"""
    os.makedirs(os.path.join(sortie, 'alpha'), exist_ok=True)
    os.makedirs(os.path.join(sortie, 'brut'), exist_ok=True)
    for k in (range(VUES) if vues is None else vues):
        scene(k)
        m = rend(NOM, sortie, echantillons)
        print('vue', k, m)
        src = os.path.join(sortie, 'alpha', f'{NOM}.png')
        shutil.move(src, os.path.join(sortie, 'alpha', f'{NOM}-{k:02d}.png'))
