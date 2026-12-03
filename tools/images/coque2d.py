#!/usr/bin/env python3
"""LE MODULE EN 2D DE FACE — prépare les pièces de sa coque (assets-ia §35).

Les sources, déposées dans masters/images/coque2d/ (non versionné, comme les
autres masters) : la tôle (deux variantes), les bords haut et bas, les deux
bouts, la baie, la trappe, la machinerie, la cellule de la mini-carte, la
planche des équipements et le couloir. Le moteur les lit dans public/assets/coque2d-*.webp
(render/module2d.ts, render/module2dCanvas.ts).

· TOUT À 80 % : les sources font 1024 à 1536 px. La moitié suffisait au
  zoom de jeu, mais près de la salle, zoomé, le décor était flou (aperçu du
  02/10) : la toile proche (render/module2d.ts, DENSITE_PROCHE) demande
  ~850 px par largeur de salle, soit 80 % des sources.
· LE NOIR DÉTOURÉ PAR REMPLISSAGE depuis les bords de l'image : un seuil de
  luminance rendait transparentes les zones sombres de la coque elle-même
  (maquette du 01/10 : la machinerie « fantôme »).
· LA COQUE ASSOMBRIE d'un quart : la salle jouée et les cellules doivent
  rester ce qui se lit en premier (maquette v0).
· LA CELLULE, NEUTRE : ses états (jouée, joignable maintenant, plus loin,
  fermée) et l'icône de son nœud se peignent dans le moteur.
· LE CORPS DE CHAQUE BOUT, sans son collier : une bande prise en haut de
  l'image, qui se répète le long d'un bord vertical de n'importe quelle
  hauteur.

· LA CHAUFFERIE A SES PIÈCES (12/11) : elles ne sortent pas d'un générateur
  mais d'une scène Blender (tools/images/blender/chaud_biome.py) — voir chaud().

    python3 tools/images/coque2d.py            (tout)
    python3 tools/images/coque2d.py chaud      (les seules pièces de la chaufferie)
    python3 tools/images/coque2d.py serre      (le cylindre de culture)
    python3 tools/images/coque2d.py equipements (ce qui se dresse sur la coque)
    python3 tools/images/coque2d.py tempere    (tout le reste)
    python3 tools/images/coque2d.py cryostat   (le module entier d'un des douze biomes, par son nom)
    python3 tools/images/coque2d.py decoupe    (découper du noir les modules DÉJÀ livrés, sans leurs sources)
    python3 tools/images/coque2d.py fin cryostat (le même module rendu plus fin, en tuiles : voir fin())
"""

import io
import json
import sys

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RACINE = Path(__file__).resolve().parents[2]
SOURCES = RACINE / 'masters/images/coque2d'
SORTIE = RACINE / 'public/assets'
ECHELLE = 0.8
SOMBRE_COQUE = 0.72
SOMBRE_EQUIPEMENT = 0.8


def lit(nom: str) -> np.ndarray:
    src = next(SOURCES / f'{nom}{e}' for e in ('.png', '.webp') if (SOURCES / f'{nom}{e}').exists())
    return np.asarray(Image.open(src).convert('RGB')).astype(float) / 255


def detoure(a: np.ndarray, rogne: bool = False) -> np.ndarray:
    """RGBA : le noir relié aux bords de l'image devient transparent."""
    m = Image.fromarray(((a.max(2) >= 0.06) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    h, w = a.shape[:2]
    for p in [(x, y) for x in (0, w // 2, w - 1) for y in (0, h // 2, h - 1)]:
        if m.getpixel(p) == 0:
            ImageDraw.floodfill(m, p, 128)
    dedans = (np.asarray(m) != 128).astype(np.uint8) * 255
    al = np.asarray(Image.fromarray(dedans).filter(ImageFilter.GaussianBlur(1))).astype(float) / 255
    rgba = np.dstack([a, al])
    if rogne:
        ys, xs = np.where(al > 0.5)
        rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return rgba


def ecrit(nom: str, a: np.ndarray, echelle: float = ECHELLE, qualite: int = 86) -> None:
    mode = 'RGBA' if a.shape[2] == 4 else 'RGB'
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), mode)
    if echelle != 1:
        im = im.resize((max(1, round(im.width * echelle)), max(1, round(im.height * echelle))), Image.LANCZOS)
    out = SORTIE / f'coque2d-{nom}.webp'
    im.save(out, 'WEBP', quality=qualite, method=6)
    print(f'  {nom} : {im.width}×{im.height}, {out.stat().st_size // 1024} Ko')


def raccorde(a: np.ndarray, b: int = 48, sens: int = 2) -> np.ndarray:
    """Rend une tôle VRAIMENT raccordable : le générateur promet le raccord
    mais le rate souvent en haut/bas (tôles du 02/10 : écart au bord 8 à 20
    fois celui de deux lignes voisines, une couture visible à chaque rangée).
    Les b dernières lignes (puis colonnes) sont fondues dans les b premières ;
    l'image perd b pixels par axe traité et devient périodique. sens=1 : à gauche
    et à droite seulement (une tranche du cylindre a ses rebords en haut et
    en bas, qui ne se répètent pas)."""
    if sens == 1:
        a = a.transpose(1, 0, 2)
    for _ in range(sens):
        h = a.shape[0]
        w = np.linspace(0, 1, b)[:, None, None]
        tete = a[h - b:] * (1 - w) + a[:b] * w
        a = np.concatenate([tete, a[b:h - b]], axis=0)
        a = a.transpose(1, 0, 2)
    return a


def boucle(t: np.ndarray, avant: np.ndarray) -> np.ndarray:
    """Rend t répétable SANS décaler sa coupe : ses len(avant) dernières
    lignes se fondent dans `avant`, les lignes qui précèdent son début dans
    l'image d'origine. Son premier pixel reste la ligne de coupe — raccorde,
    qui fondait la fin dans le début, la décalait, et la jonction avec la
    pièce voisine faisait couture (relecture du 06/10)."""
    b = len(avant)
    w = np.linspace(0, 1, b)[:, None, None]
    t = t.copy()
    t[-b:] = t[-b:] * (1 - w) + avant * w
    return t


def amorce(t: np.ndarray, suite: np.ndarray) -> np.ndarray:
    """L'inverse, pour la pièce qui suit une pièce bouclée : ses premières
    lignes partent de `suite` (ce qui suit la fin bouclée dans l'image
    d'origine) et se fondent vers les siennes."""
    b = len(suite)
    w = np.linspace(0, 1, b)[:, None, None]
    t = t.copy()
    t[:b] = suite * (1 - w) + t[:b] * w
    return t


def neuf(prefixe: str, a: np.ndarray, haut: int, bande: int, bas: int, g: int = 200, d: int = 830, b: int = 24, debut_bas: int | None = None) -> None:
    """Neuf morceaux : trois lignes (haut, bande répétée en hauteur, bas) et
    trois colonnes (bord gauche et son arc, cœur répété en largeur, bord
    droit). Les quatre jonctions se raccordent, miroir du cœur compris : le
    bout bouclé d'un morceau répété retombe sur la ligne qui précède sa
    coupe, et le morceau suivant part de celle qui la suit. debut_bas : le bas
    peut commencer plus loin que la fin de la bande (les tranches sautent
    une étagère, 703–1281)."""
    T = lambda x: x.transpose(1, 0, 2)
    lignes = {
        'haut': a[:haut],
        'bande': boucle(a[haut:bande], a[haut - b:haut]),
        'bas': amorce(a[bande if debut_bas is None else debut_bas:bas], a[haut:haut + b]),
    }
    for nl, l in lignes.items():
        ecrit(f'{prefixe}-{nl}-g', l[:, :g], 1)
        ecrit(f'{prefixe}-{nl}-m', T(boucle(T(l[:, g:d]), T(l[:, g - 2 * b:g]))), 1)
        ecrit(f'{prefixe}-{nl}-d', T(amorce(T(l[:, d:]), T(l[:, g:g + 2 * b]))), 1)


def sombre(a: np.ndarray, k: float) -> np.ndarray:
    b = a.copy()
    b[..., :3] *= k
    return b


def cellule(source: str = 'cellule', prefixe: str = 'cellule', capsule: bool = False) -> None:
    """La cellule NEUTRE, seule : l'état (jouée, joignable, fermée), son
    liseré et l'icône de son nœud se peignent dans le moteur
    (render/module2dCanvas.ts, peintCellule) — les quatre images d'état
    précalculées portaient leurs lampes en aplats ovales et ne disaient rien
    du nœud (10/11).

    capsule : la capsule de culture de la serre, détourée (fond transparent)."""
    a = lit(source)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    if capsule:
        r = detoure(a, rogne=True)
        im = Image.fromarray((np.clip(r[..., :3], 0, 1) * 255).astype(np.uint8)).convert('RGBA')
        im.putalpha(Image.fromarray((r[..., 3] * 255).astype(np.uint8)))
    ecrit(f'{prefixe}-neutre', np.asarray(im).astype(float) / 255)


# la planche des équipements (livrée le 01/10, 1536 × 1024) : chaque élément
# dans sa boîte, mesurée sur l'image
EQUIPEMENTS = {
    'grand-solaire': (26, 43, 596, 500),
    'petit-solaire': (641, 106, 977, 444),
    'antenne': (1048, 27, 1512, 487),
    'mat': (95, 485, 377, 992),
    'radiateur': (440, 562, 952, 968),
    'reservoir': (1018, 668, 1523, 919),
}


# la planche des petits détails (livrée le 02/10, 1536 × 1024) : une case
# large par détail — le détourage rogne au détail lui-même
DETAILS = {
    'panneau': (40, 40, 500, 520),
    'reparation': (530, 40, 1030, 520),
    'vanne': (1080, 10, 1530, 530),
    'grille': (40, 545, 500, 1010),
    'cuve': (510, 545, 1040, 1000),
    'aerations': (1050, 545, 1530, 1000),
}


# le dôme rendu fait 3686 × 4608 ; resserré en largeur, son débord vaut
# 0,655 hauteur (CYL_DOME)
DOME_SERRE = 0.834


def serre() -> None:
    """LA SERRE ORBITALE (12/11) : le cylindre de culture, refait dans Blender
    (tools/images/blender/serre.py) — des bandes qui s'empilent dans n'importe
    quel ordre, plantées chacune par un tirage, une sur trois avec sa
    passerelle et son poste de travail ; la cloison et son échelle ; le
    berceau, les dômes, la capsule de la mini-carte.

    · LES BANDES TELLES QUE RENDUES, à 1536 px par salle (3072 × 411) : elles
      se raccordent à gauche et à droite par construction. À 1024, le tableau
      en plein écran les agrandissait près de deux fois (12/11).
    · LA COQUE ASSOMBRIE à la luminance des pièces remplacées (tranche 0,097,
      anneau 0,095 — mesuré le 12/11 ; le berceau un cran dessous), pour que la salle et
      les capsules restent ce qui se lit en premier.
    · LA CLOISON EN TROIS MORCEAUX, au gabarit de l'ancien anneau : sa tête
      (1148 lignes), une bande d'échelle répétée (390 : quatre barreaux), son
      pied et sa porte.
    · LES DÔMES RESSERRÉS en largeur : rendus à 0,785 fois leur hauteur, ils
      débordent de 0,655 dans le moteur (render/module2d.ts, CYL_DOME)."""
    for n, k in (('haut', 0.8), ('bas', 0.75), ('bande-feuillus', 0.8), ('bande-fougeres', 0.8), ('bande-aromates', 0.75),
                 ('bande-mixte', 0.8), ('bande-semis', 0.8), ('bande-algues', 0.6), ('poste-analyse', 0.75),
                 ('poste-nutriments', 0.75), ('poste-semis', 0.72)):
        ecrit(f'serre-{n}', affine(sombre(lit(f'serre-{n}'), k)), 1)
    an = affine(sombre(lit('serre-anneau'), 0.78))
    ecrit('serre-anneau-haut', an[:1148], 1)
    ecrit('serre-anneau-bande', boucle(an[1148:1538], an[1148 - 24:1148]), 1)
    ecrit('serre-anneau-bas', amorce(an[1538:], an[1148:1148 + 24]), 1)
    for n in ('dome-gauche', 'dome-droit'):
        d = Image.fromarray((np.clip(lit_alpha(f'serre-{n}'), 0, 1) * 255).astype(np.uint8), 'RGBA')
        # À PLEINE HAUTEUR (13/11) : rendu à 2304 px par salle pour un cylindre
        # de deux salles, le dôme a la finesse de la toile proche jusqu'à un
        # cylindre de trois (trois voies). Livré aux trois quarts, il était
        # agrandi 1,4 à 2 fois au premier et au dernier tableau
        d = d.resize((round(d.width * DOME_SERRE), d.height), Image.LANCZOS)
        # qualité 74 : à 86, 430 et 352 Ko, au-dessus des 350 Ko qu'un
        # décalque peut peser sur un téléphone (prepare.py --audit, 13/11)
        ecrit(f'serre-{n}', affine(np.asarray(d).astype(float) / 255), 1, 74)
    ecrit('serre-berceau', affine(sombre(lit_alpha('serre-berceau'), 0.72)), 1)
    # la capsule de la mini-carte reste petite à l'écran : 1024 de large
    ecrit('serre-cellule-neutre', lit_alpha('serre-cellule'), 1024 / 1536)


# LA CHAUFFERIE — douze pièces rendues dans Blender, toutes à la même caméra
# de face. D'abord rendues à 1024 px par largeur de salle et ramenées à 853
# (l'échelle livrée des tempérées) ; le tableau en plein écran — une salle sur
# ~1900 px — les agrandissait alors plus de deux fois, « pas net du tout »
# (12/11). Elles sont rendues à 1536 px par salle et livrées TELLES QUELLES :
# le moteur connaît leur échelle (module2dCanvas.ts, JEUX, echelle).
PX_BLENDER = 1536
PX_LIVRE = 1536
# la tôle sort de Blender à 0,135 de luminance ; la tôle tempérée LIVRÉE
# mesure 0,085 (12/11) — la coque ne doit pas passer devant la salle
SOMBRE_CHAUD = 0.63


def lit_alpha(nom: str) -> np.ndarray:
    """Une pièce détourée PAR SON RENDU (film transparent) : le remplissage du
    noir depuis les bords mordrait le dessous des fûts, presque noir."""
    return np.asarray(Image.open(SOURCES / 'alpha' / f'{nom}.png').convert('RGBA')).astype(float) / 255


def sombre_sauf_braise(a: np.ndarray, k: float) -> np.ndarray:
    """Assombrit la coque SANS éteindre ce qui luit : une résistance ou une
    veilleuse (clair ET chaud) garde son éclat, le fondu entre les deux est
    continu — un seuil net cernerait chaque barreau."""
    rgb = a[..., :3]
    clair = np.clip((rgb.max(2) - 0.45) / 0.25, 0, 1)
    chaud = np.clip((rgb[..., 0] - rgb[..., 2] - 0.15) / 0.2, 0, 1)
    b = a.copy()
    b[..., :3] *= (k + (1 - k) * clair * chaud)[..., None]
    return b


def affine(a: np.ndarray, force: int = 70) -> np.ndarray:
    """Accentue les arêtes (masque flou, rayon 1,2 px) : un rendu Blender est
    plus doux qu'une peinture — trois à quatre fois moins de contraste local
    que les pièces générées, mesuré le 12/11. La couche alpha n'y passe pas."""
    im = Image.fromarray((np.clip(a[..., :3], 0, 1) * 255).astype(np.uint8), 'RGB').filter(ImageFilter.UnsharpMask(radius=1.2, percent=force, threshold=1))
    b = a.copy()
    b[..., :3] = np.asarray(im).astype(float) / 255
    return b


def reduit(a: np.ndarray, boucle_x: bool = False, boucle_y: bool = False) -> np.ndarray:
    """De 1024 à 853 px par salle. Une pièce qui se répète est réduite ENTRE
    DEUX COPIES d'elle-même, puis recoupée : réduite seule, le filtre lisait
    son bord comme une fin d'image, et la couture revenait."""
    if PX_LIVRE == PX_BLENDER:
        return affine(a)
    h, w = a.shape[:2]
    nh, nw = round(h * PX_LIVRE / PX_BLENDER), round(w * PX_LIVRE / PX_BLENDER)
    t = np.tile(a, (3 if boucle_y else 1, 3 if boucle_x else 1, 1))
    mode = 'RGBA' if a.shape[2] == 4 else 'RGB'
    im = Image.fromarray((np.clip(t, 0, 1) * 255).astype(np.uint8), mode)
    im = im.resize((nw * (3 if boucle_x else 1), nh * (3 if boucle_y else 1)), Image.LANCZOS)
    r = np.asarray(im).astype(float) / 255
    return r[(nh if boucle_y else 0):(2 * nh if boucle_y else nh), (nw if boucle_x else 0):(2 * nw if boucle_x else nw)]


def chaud() -> None:
    """LES PIÈCES DE LA CHAUFFERIE. Sources : chaud-<pièce>.png (les tôles,
    opaques) et alpha/chaud-<pièce>.png (le reste, détouré par le rendu),
    sorties de chaud_biome.py. Ni raccorde() ni detoure() : les tôles et les
    bords se raccordent par construction (rendus au milieu de leurs copies)."""
    b = 'chaud-'
    # la salle des machines, un cran plus sombre que le reste de la coque,
    # comme la tempérée (0,057 contre 0,085, mesuré le 12/11)
    for n, k in (('tole', 1), ('tole-2', 1), ('tole-machines', 0.7)):
        ecrit(b + n, reduit(sombre_sauf_braise(lit(b + n), SOMBRE_CHAUD * k), True, True), 1)
    for n in ('bord-haut', 'bord-bas'):
        ecrit(b + n, reduit(sombre_sauf_braise(lit_alpha(b + n), SOMBRE_CHAUD), boucle_x=True), 1)
    for n in ('bout-gauche', 'bout-droit', 'baie', 'baie-2', 'colonne', 'trappe', 'machinerie'):
        ecrit(b + n, reduit(sombre_sauf_braise(lit_alpha(b + n), SOMBRE_CHAUD)), 1)


# LES DOUZE BIOMES DE LA CARTE (01/12, assets-ia §40) : dix modules de plus,
# sortis de tools/images/blender/biomes.py — la serre et la chaufferie ont
# déjà leur coque. Un premier essai livrait par biome un JEU DE PIÈCES aux
# gabarits de la chaufferie, monté sur la même forme : dix fois la même
# station à la couleur près (« on voit que c'est organisé pareil », retour du
# 01/12). Chaque biome est désormais UN MODULE ENTIER, vu en coupe, avec sa
# silhouette à lui : une seule image, et ses repères pour y poser la mini-carte.
BIOMES12 = ('cryostat', 'echangeurs', 'puits', 'dortoir', 'collecteurs', 'pompage', 'laboratoire', 'infirmerie', 'turbines', 'tokamak')
# rendus clairs pour que le débruiteur ait de quoi lire, les modules sont
# assombris ici — sauf ce qui luit. 0,78 : la valeur des planches validées le 01/12.
SOMBRE_MODULE = 0.78
# LES VIGNETTES — la baie de chaque module, sur la carte de la station. Un
# cadrage trois sur deux, serré sur LA pièce qui fait reconnaître le biome :
# une baie fait une centaine de pixels à l'écran, il n'y tient qu'une forme.
# (x, z) du centre et largeur, en largeurs de salle, dans le repère des
# compositions (x = 0 au premier rang, z = 0 à la voie du milieu, z vers le
# haut) : le cadrage survit à un nouveau rendu, même si l'image change de taille.
VIGNETTE = (600, 400)
VIGNETTES = {
    'cryostat': (3.375, 1.75, 2.6),        # le grand silo et sa jauge
    'echangeurs': (2.7, 0.0, 3.0),         # les ventilateurs entre deux murs d'ailettes
    'puits': (3.375, -2.5, 2.4),           # le puits qui plonge sous la quille
    'dortoir': (3.375, 0.3, 2.0),          # les alvéoles de part et d'autre du tronc froid
    'collecteurs': (5.0, 2.3, 3.6),        # les tuyaux d'orgue et leurs niveaux
    'pompage': (1.35, 1.55, 2.9),          # la grande sphère, pleine
    'laboratoire': (5.4, -1.95, 2.7),      # la sphère d'observation et sa goutte
    'infirmerie': (4.68, -0.41, 3.0),      # la croix, les lits, les cuves de soin
    'turbines': (2.45, 0.8, 3.9),          # la ligne d'arbre, ouverte
    'tokamak': (3.375, 0.0, 6.2),          # l'anneau
}
REPERES = RACINE / 'src/render/coqueModules.json'


def sombre_sauf_lueur(a: np.ndarray, k: float) -> np.ndarray:
    """sombre_sauf_braise, pour toute teinte : ce qui luit n'est plus
    seulement chaud (un bain d'azote est bleu, un plasma rose). Garde son
    éclat ce qui est clair ET saturé, et ce qui est très clair quelle que
    soit sa teinte (le cœur d'une lueur, qui sature vers le blanc ; une
    arête de givre au soleil)."""
    rgb = a[..., :3]
    mx, mn = rgb.max(2), rgb.min(2)
    clair = np.clip((mx - 0.45) / 0.25, 0, 1)
    sature = np.clip(((mx - mn) / np.maximum(mx, 1e-6) - 0.25) / 0.25, 0, 1)
    vif = np.clip((mx - 0.8) / 0.15, 0, 1)
    b = a.copy()
    b[..., :3] *= (k + (1 - k) * np.maximum(clair * sature, vif))[..., None]
    return b


def decoupe_du_noir(rgb: np.ndarray, seuil: int = 5, jour: int = 7) -> np.ndarray:
    """L'ALPHA D'UN MODULE RENDU SUR NOIR (octets RGB → octets alpha).

    Les dix modules ont été livrés OPAQUES (01/12) : le rendu n'avait pas son
    film transparent, et libwebp écrit sans alpha une image qui n'a rien de
    transparent. Posée derrière la mini-carte, l'image était une dalle noire
    de 3 500 px qui cachait le ciel, la nébuleuse et la Terre.

    · LE DEHORS : le noir relié aux bords de l'image, par remplissage — comme
      detoure, un seuil seul trouait les ombres de la coque. On ne sème QUE
      sur les bords : le milieu de l'image tombe dans la coque.
    · LES JOURS : ce qu'on voit du ciel À TRAVERS le module — entre les
      barres du chevalement du puits froid, entre les ailettes de la baie des
      échangeurs, sous la passerelle de la station de pompage. Enfermés par
      la structure, le remplissage ne les atteint pas ; restés noirs, ils
      faisaient des triangles d'encre sur la nébuleuse. Ce sont des aplats de
      noir FRANC (0 ou 1 sur 255) larges d'au moins `jour` pixels : une ombre
      de la coque a du grain, pas le vide.
    """
    mx = rgb.max(2)
    m = Image.fromarray(np.where(mx <= seuil, 0, 255).astype(np.uint8)).copy()
    h, w = mx.shape
    for p in [(0, 0), (w // 2, 0), (w - 1, 0), (0, h // 2), (w - 1, h // 2), (0, h - 1), (w // 2, h - 1), (w - 1, h - 1)]:
        if m.getpixel(p) == 0:
            ImageDraw.floodfill(m, p, 128)
    dehors = np.asarray(m) == 128
    franc = Image.fromarray(((mx <= 1) * 255).astype(np.uint8))
    # une ouverture (le cœur des aplats), puis quatre pixels de plus pour
    # reprendre leur frange, que la compression a salie
    coeur = franc.filter(ImageFilter.MinFilter(jour)).filter(ImageFilter.MaxFilter(jour + 4))
    jours = (np.asarray(coeur) > 0) & (mx <= seuil)
    plein = (~(dehors | jours)).astype(np.uint8) * 255
    # UN BORD NET, lissé puis retranché : fondu sur deux pixels, l'alpha
    # pesait 62 à 92 Ko par image (mesuré le 02/12), net 7 à 11 Ko. L'image
    # est posée à moins d'un pixel d'écran par pixel : le fondu se refait là
    return np.where(np.asarray(Image.fromarray(plein).filter(ImageFilter.GaussianBlur(1))) >= 128, 255, 0).astype(np.uint8)


def note_contenu(nom: str, alpha: np.ndarray) -> None:
    """LA BOÎTE DE CE QUI N'EST PAS DU CIEL, dans les repères du module : la
    carte cadre le module sur elle. Chaque image garde une marge de noir
    autour de sa silhouette (de 48 à 219 px le 02/12) ; cadrer sur l'image
    entière rapetissait d'autant les caissons de la mini-carte."""
    ys, xs = np.where(alpha > 0)
    reperes = json.loads(REPERES.read_text(encoding='utf-8'))
    reperes[nom]['contenu'] = {'x': int(xs.min()), 'y': int(ys.min()), 'l': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1)}
    REPERES.write_text(json.dumps({k: reperes[k] for k in sorted(reperes)}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def _morceaux(octets: bytes) -> list[tuple[bytes, bytes]]:
    """Les morceaux d'un fichier WebP (RIFF) : (nom, contenu)."""
    assert octets[:4] == b'RIFF' and octets[8:12] == b'WEBP', 'pas un WebP'
    out, i = [], 12
    while i + 8 <= len(octets):
        n = int.from_bytes(octets[i + 4:i + 8], 'little')
        out.append((octets[i:i + 4], octets[i + 8:i + 8 + n]))
        i += 8 + n + (n & 1)
    return out


def decoupe_livree(nom: str) -> None:
    """DÉCOUPER UN MODULE DÉJÀ LIVRÉ, sans ses sources (les masters ne
    voyagent pas avec le dépôt, et un rendu prend cinq minutes).

    Réécrire l'image l'aurait compressée une SECONDE fois. Un WebP range sa
    couleur et son alpha dans deux morceaux séparés : on garde le morceau de
    couleur tel qu'il a été livré, à l'octet près, et on lui ajoute le seul
    morceau d'alpha (sans perte). L'image découpée a exactement les couleurs
    de celle que le concepteur a validée."""
    chemin = SORTIE / f'coque2d-module-{nom}.webp'
    brut = chemin.read_bytes()
    morceaux = dict(_morceaux(brut))
    couleur = morceaux.get(b'VP8 ')
    if couleur is None or b'ALPH' in morceaux:
        print(f'  {nom} : déjà découpé (ou sans perte), laissé tel quel')
        note_contenu(nom, np.asarray(Image.open(io.BytesIO(brut)).convert('RGBA'))[..., 3])
        return
    im = Image.open(io.BytesIO(brut)).convert('RGB')
    alpha = decoupe_du_noir(np.asarray(im))
    # libwebp encode l'alpha ; on ne lui prend que ce morceau
    tampon = io.BytesIO()
    Image.merge('RGBA', (*im.split(), Image.fromarray(alpha))).save(tampon, 'WEBP', quality=50, method=6, alpha_quality=100)
    alph = dict(_morceaux(tampon.getvalue()))[b'ALPH']

    def morceau(n: bytes, c: bytes) -> bytes:
        return n + len(c).to_bytes(4, 'little') + c + (b'\0' if len(c) & 1 else b'')

    # l'en-tête étendu : le drapeau « alpha », puis la taille moins un
    vp8x = bytes([0x10, 0, 0, 0]) + (im.width - 1).to_bytes(3, 'little') + (im.height - 1).to_bytes(3, 'little')
    corps = b'WEBP' + morceau(b'VP8X', vp8x) + morceau(b'ALPH', alph) + morceau(b'VP8 ', couleur)
    sortie = b'RIFF' + len(corps).to_bytes(4, 'little') + corps
    # relue avant d'écrire : mêmes couleurs, l'alpha demandé
    relu = np.asarray(Image.open(io.BytesIO(sortie)).convert('RGBA'))
    assert np.array_equal(relu[..., 3], alpha), f'{nom} : alpha relu différent'
    assert np.array_equal(relu[..., :3][alpha == 255], np.asarray(im)[alpha == 255]), f'{nom} : couleurs changées'
    chemin.write_bytes(sortie)
    note_contenu(nom, alpha)
    print(f'  {nom} : découpé, {100 * (alpha == 0).mean():.0f} % de ciel, {len(brut) // 1024} → {len(sortie) // 1024} Ko')


def module(nom: str) -> None:
    """LE MODULE ENTIER D'UN BIOME : son rendu, tel que Blender l'écrit
    (masters/images/coque2d/modules/<nom>-module.png, détouré par son film
    transparent), et ses repères, dernière ligne du journal posé à côté
    (<nom>-journal.jsonl). L'image sort à sa taille de rendu — 320 px par
    largeur de salle, ce qu'il faut à la mini-carte, pas au gros plan sur la
    salle jouée. Les repères rejoignent src/render/coqueModules.json : sans
    eux, rien ne dit où tombe le rang 0 dans une image dont la silhouette
    déborde de partout."""
    src = SOURCES / 'modules'
    a = np.asarray(Image.open(src / f'{nom}-module.png').convert('RGBA')).astype(float) / 255
    cuit = sombre_sauf_lueur(a, SOMBRE_MODULE)
    if a[..., 3].min() >= 1:
        # un rendu SANS film transparent (les dix du 01/12) : opaque, il
        # cachait le ciel derrière la mini-carte — on le découpe de son noir.
        # La vignette, elle, reste prise dans l'image pleine (plus bas)
        cuit[..., 3] = decoupe_du_noir((np.clip(cuit[..., :3], 0, 1) * 255).astype(np.uint8)) / 255
    ecrit(f'module-{nom}', cuit, 1)
    r = json.loads((src / f'{nom}-journal.jsonl').read_text(encoding='utf-8').strip().split('\n')[-1])['ancres']
    reperes = json.loads(REPERES.read_text(encoding='utf-8')) if REPERES.exists() else {}
    reperes[nom] = {
        'largeur': a.shape[1], 'hauteur': a.shape[0], 'pxParSalle': r['px_par_salle'], 'rangs': r.get('rangs', 6),
        'rang0X': round(r['rang0_x'], 2), 'voieMilieuY': round(r['voie_milieu_y'], 2),
        'pasRang': round(r['pas_rang'], 2), 'pasVoie': round(r['pas_voie'], 2),
    }
    # LA VIGNETTE : ce que la baie du module montre sur la carte de la station.
    # Prise dans l'image du module, PAS rendue à part : en plongeant par la
    # baie on arrive sur ce qu'on y voyait (le repère dit où elle a été prise)
    cx, cz, l = VIGNETTES[nom]
    px = r['px_par_salle']
    h = l * VIGNETTE[1] / VIGNETTE[0]
    x0, y0 = round(r['rang0_x'] + (cx - l / 2) * px), round(r['voie_milieu_y'] - (cz + h / 2) * px)
    x1, y1 = x0 + round(l * px), y0 + round(h * px)
    assert 0 <= x0 and 0 <= y0 and x1 <= a.shape[1] and y1 <= a.shape[0], f'la vignette de {nom} sort de son image'
    ecrit(f'vignette-{nom}', sombre_sauf_lueur(a[y0:y1, x0:x1], SOMBRE_MODULE), VIGNETTE[0] / (x1 - x0))
    reperes[nom]['vignette'] = {'x': x0, 'y': y0, 'l': x1 - x0, 'h': y1 - y0}
    REPERES.write_text(json.dumps({k: reperes[k] for k in sorted(reperes)}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    note_contenu(nom, cuit[..., 3])


def tempere() -> None:
    """Tout ce qui n'est pas la chaufferie : le module tempéré, la serre, les
    équipements, les détails, le tube."""
    b = 'tempere-'
    for n in ('tole', 'tole-2', 'tole-machines'):
        ecrit(f'{b}{n}', sombre(raccorde(lit(b + n)), SOMBRE_COQUE))
    # les bords et les bouts ; les coins et les angles rentrants ne se livrent
    # plus — peints à d'autres échelles que les bords, ils ne s'y raccordaient
    # pas : le moteur dessine un gousset à chaque sommet (module2dCanvas.ts)
    for n in ('bord-haut', 'bord-bas', 'bout-gauche', 'bout-droit'):
        ecrit(f'{b}{n}', sombre(detoure(lit(b + n)), SOMBRE_COQUE))
    for n in ('baie', 'baie-2', 'colonne', 'trappe', 'machinerie'):
        ecrit(f'{b}{n}', sombre(detoure(lit(b + n), rogne=True), SOMBRE_COQUE))
    cellule()
    planche = lit('details')
    for n, (x0, y0, x1, y1) in DETAILS.items():
        # un cran plus sombres que la coque : posés dessus, leurs liserés bleus
        # ressortaient plus que la tôle autour (rendu du 02/10)
        ecrit(f'detail-{n}', sombre(detoure(planche[y0:y1, x0:x1], rogne=True), SOMBRE_COQUE * 0.85))
    # le tube : la bande du couloir, sans ses colliers d'extrémité
    c = lit('couloir')
    h = c.shape[0]
    ecrit('tube', c[round(0.172 * h):round(0.787 * h), 150:-150])
    # son collier d'entrée, l'anneau seul : posé à chaque bout de tube, il en
    # fait une conduite raccordée plutôt qu'un trait (aperçu du 05/10)
    ecrit('tube-collier', c[105:580, 60:145])


def equipements() -> None:
    """LES ÉQUIPEMENTS DE COQUE (13/11) : refaits dans Blender
    (tools/images/blender/equipements.py) à 1536 px par salle, aux dimensions
    des anciens. Ceux de la planche (EQUIPEMENTS), livrés à 853 px par salle,
    étaient agrandis 1,9 fois quand le tableau tient l'écran : l'endroit le
    plus flou du décor. Le moteur les pose à 1536 px par salle
    (module2dCanvas.ts, PX_EQUIPEMENT)."""
    for n in EQUIPEMENTS:
        ecrit(f'equipement-{n}', affine(sombre(lit_alpha(f'equipement-{n}'), SOMBRE_EQUIPEMENT)), 1)


# LE RENDU FIN, EN TUILES (02/12) : la taille d'une tuile, en pixels du rendu fin
TUILE_FINE = 512


def fin(nom: str) -> None:
    """LE MÊME MODULE, RENDU PLUS FIN, EN TUILES.

    L'image entière (320 px par largeur de salle) est faite pour la
    mini-carte ; autour de la salle jouée le jeu l'agrandissait de 1,4 à 3,6
    fois, et le concepteur l'a trouvée « clairement pas assez nette » (02/12).
    Le module est rendu une seconde fois, plus fin (biomes.py --px 640), et
    livré en carrés de TUILE_FINE pixels : le jeu ne charge que ceux qui
    couvrent la fenêtre qu'il peint autour de la salle (module2dImage.ts,
    demandeFinesse), l'image entière restant dessous.

    Source : masters/images/coque2d/modules/<nom>-module-fin.png et la
    dernière ligne de <nom>-journal-fin.jsonl. Ses repères doivent être ceux
    de l'image entière, à l'échelle près : un écart d'un pixel décalerait la
    tuile sur l'image qu'elle recouvre — on s'arrête plutôt que de livrer ça."""
    src = SOURCES / 'modules'
    reperes = json.loads(REPERES.read_text(encoding='utf-8'))
    r = reperes[nom]
    a = np.asarray(Image.open(src / f'{nom}-module-fin.png').convert('RGBA')).astype(float) / 255
    ancres = json.loads((src / f'{nom}-journal-fin.jsonl').read_text(encoding='utf-8').strip().split('\n')[-1])['ancres']
    k = ancres['px_par_salle'] / r['pxParSalle']
    # Les deux journaux notent leurs repères ARRONDIS au pixel : celui de
    # l'image entière porte jusqu'à un demi-pixel d'écart, que l'échelle
    # multiplie, et celui du rendu fin un demi de plus. Une tolérance d'un
    # demi-pixel fin arrêtait trois modules sur sept (02/12, « 2157 pour
    # 2156 attendu ») dont la géométrie était pourtant exacte : seuls les
    # arrondis diffèrent. Au-delà, c'est bien le module qui a bougé.
    tolere = 0.5 * k + 0.5 + 1e-6
    for cle_fin, cle in (('rang0_x', 'rang0X'), ('voie_milieu_y', 'voieMilieuY'), ('pas_rang', 'pasRang'), ('pas_voie', 'pasVoie')):
        assert abs(ancres[cle_fin] - r[cle] * k) <= tolere, f'{nom} : {cle} fin {ancres[cle_fin]} pour {r[cle] * k:.2f} attendu'
    assert abs(a.shape[1] - r['largeur'] * k) < 1.5 and abs(a.shape[0] - r['hauteur'] * k) < 1.5, f'{nom} : taille {a.shape[1]}×{a.shape[0]}'
    cuit = sombre_sauf_lueur(a, SOMBRE_MODULE)
    if a[..., 3].min() >= 1:
        cuit[..., 3] = decoupe_du_noir((np.clip(cuit[..., :3], 0, 1) * 255).astype(np.uint8)) / 255
    h, w = cuit.shape[:2]
    colonnes, lignes = -(-w // TUILE_FINE), -(-h // TUILE_FINE)
    for vieux in SORTIE.glob(f'coque2d-fin-{nom}-*.webp'):
        vieux.unlink()
    vides, poids = [], 0
    for l in range(lignes):
        for c in range(colonnes):
            t = cuit[l * TUILE_FINE:(l + 1) * TUILE_FINE, c * TUILE_FINE:(c + 1) * TUILE_FINE]
            # que du ciel : pas de fichier, l'image entière dessous n'a rien non plus
            if t[..., 3].max() <= 0:
                vides.append(l * colonnes + c)
                continue
            im = Image.fromarray((np.clip(t, 0, 1) * 255).astype(np.uint8), 'RGBA')
            out = SORTIE / f'coque2d-fin-{nom}-{c}-{l}.webp'
            im.save(out, 'WEBP', quality=86, method=6)
            poids += out.stat().st_size
    r['fin'] = {'echelle': round(k, 4), 'tuile': TUILE_FINE, 'colonnes': colonnes, 'lignes': lignes, 'vides': vides}
    REPERES.write_text(json.dumps({n: reperes[n] for n in sorted(reperes)}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'  {nom} fin : {w}×{h}, ×{k:g}, {colonnes * lignes - len(vides)} tuiles, {poids // 1024} Ko')


def main() -> None:
    quoi = sys.argv[1:]
    if not quoi or 'tempere' in quoi:
        tempere()
    if not quoi or 'chaud' in quoi:
        chaud()
    if not quoi or 'serre' in quoi:
        serre()
    if not quoi or 'equipements' in quoi:
        equipements()
    # un biome ne se refait que nommé : ses sources (masters, non versionnés)
    # ne sont pas sur toutes les machines
    if 'decoupe' in quoi:
        # les modules déjà livrés, nommés ou tous : leur image seule suffit
        for nom in [n for n in quoi if n in BIOMES12] or [n for n in BIOMES12 if (SORTIE / f'coque2d-module-{n}.webp').exists()]:
            decoupe_livree(nom)
        return
    if 'fin' in quoi:
        for nom in [n for n in quoi if n in BIOMES12]:
            fin(nom)
        return
    for nom in quoi:
        if nom in BIOMES12:
            module(nom)


if __name__ == '__main__':
    main()
