#!/usr/bin/env python3
"""
LA CHAÎNE DES IMAGES — des masters à public/assets/.

POURQUOI UNE CHAÎNE ET PAS UN DÉPÔT À LA MAIN. L'audio en a une depuis le
début (tools/audio/prepare.py) : les masters restent intacts dans masters/,
un script produit ce que le jeu charge, et une règle MESURABLE (rien
au-dessus de 3 kHz) tranche ce qui passe et ce qui repart. Les images, elles,
arrivaient une à une, à la taille que le générateur avait bien voulu donner
(1254², 1024², 1536×614 dans la même famille), sans que rien ne vérifie un
raccord, une transparence ou un poids. Ce script est le pendant de
l'audio : les sources en pleine résolution vont dans masters/images/, il
produit public/assets/ à la taille de la famille, en WebP à la qualité de
la famille, et REFUSE ce qui ne passe pas ses mesures.

LES MESURES, par famille (voir FAMILLES, et docs/charte-visuelle.md) :

  · le RACCORD d'une texture répétée : l'écart entre la première et la
    dernière colonne, rapporté à l'écart moyen entre deux colonnes voisines
    dans l'image. Un raccord invisible tient sous 3 (mesuré, voir
    RACCORD_MAX) ; au-delà, la couture se voit à l'affichage ;
  · la LUMINANCE moyenne (luma Rec. 709, 0 à 1) : le vide doit rester plus
    sombre que la cuve, la cuve plus sombre que le corps — sinon la
    hiérarchie lumineuse s'inverse et la scène se noie (c'est écrit dans le
    shader). Chaque famille a son plafond ;
  · la part de pixels CHAUDS (teinte orange/rouge, saturée) : la palette est
    froide, l'ambre est réservé aux veilleuses. Une image qui vire au chaud
    a été générée hors charte ;
  · la BORDURE d'un décalque : une pièce détourée doit être transparente sur
    son bord, sinon elle est coupée par le cadre et se lit comme une
    vignette collée ;
  · le POIDS : au-delà du plafond de la famille, on baisse la qualité avant
    de livrer — le jeu se joue sur téléphone ;
  · le RELIEF des surfaces que les lampes éclairent (familles `relief`) :
    l'alpha y porte la hauteur, pas une transparence — exigé, raccordé
    comme la couleur, jamais compté dans la luminance (docs/assets-ia.md §37).

Usage :
  python3 tools/images/prepare.py                 # tout masters/images/ → public/assets/
  python3 tools/images/prepare.py decal-vanne     # un seul master (nom sans extension)
  python3 tools/images/prepare.py --audit         # mesure ce qui est DÉJÀ dans public/assets/
  python3 tools/images/prepare.py --verifie       # mesure les masters sans rien écrire
  python3 tools/images/prepare.py --recadre       # accepte un master au mauvais format (recadrage centré)

Dépendances : pillow, numpy
"""

from __future__ import annotations

import argparse
import os
import re
import sys
from dataclasses import dataclass, field
from typing import IO, Iterable

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'masters', 'images')
DST = os.path.join(ROOT, 'public', 'assets')

EXTENSIONS = ('.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff')

# Au-delà de ce rapport entre la couture et le grain interne, le raccord se
# voit. Mesuré le 08/09/2026 sur les textures livrées (x / y) : wall-a 1,0 /
# 1,7, phile 1,8 / 1,6, phobe 2,3 / 2,5, froid 1,3 / 2,4 — celles-là ne
# montrent pas leur couture. La grille (4,6 / 4,7) et le vieux mur de
# substitution (1,9 / 4,7), si : on les voit se répéter.
RACCORD_MAX = 3.0
# La part de pixels chauds au-delà de laquelle une image est hors palette,
# quand la famille n'en dit pas plus. Mesuré : les planches de cinématique
# froides 0 %, la serre 2 à 5 %, le plafond de la chaufferie (ambre voulu)
# 17 %, l'éponge (ocre par nature) 52 à 75 %.
CHAUD_MAX = 0.15


@dataclass
class Famille:
    nom: str
    motifs: tuple[str, ...]
    # taille de sortie (largeur, hauteur) ; None = celle du master, plafonnée
    # par `cote_max`. Une taille fixe s'applique à un master du même RAPPORT
    # (à 2 % près) : un rapport différent est refusé, sauf --recadre.
    taille: tuple[int, int] | None = None
    cote_max: int = 1536
    alpha: bool = False  # pièce détourée : l'alpha est exigé, le bord doit être vide
    # l'alpha porte la HAUTEUR de la surface (tools/images/blender/relief.py),
    # pas une transparence : exigé, il ne pondère ni la luminance ni la part
    # chaude, et son raccord se mesure comme celui de la couleur — le shader
    # en tire la lumière des lampes, une couture du relief s'y verrait
    relief: bool = False
    raccord_x: bool = False  # se répète horizontalement : couture gauche/droite mesurée
    raccord_y: bool = False  # se répète verticalement : couture haut/bas mesurée
    luma_max: float = 1.0  # luminance moyenne au-delà de laquelle l'image est refusée
    chaud_max: float | None = None  # part de pixels chauds tolérée ; None = CHAUD_MAX
    qualite: int = 82
    poids_max_ko: int = 350
    # Un master plus petit que la sortie est agrandi (Lanczos), puis
    # rendu un peu plus net (masque flou) : sans cela, l'agrandissement
    # amollit l'image autant que celui du navigateur qu'il remplace
    nettete: bool = False
    note: str = ''
    # rempli à l'usage
    _regex: list[re.Pattern[str]] = field(default_factory=list)

    def accepte(self, nom: str) -> bool:
        if not self._regex:
            self._regex = [re.compile('^' + m.replace('*', '.*') + '$') for m in self.motifs]
        return any(r.match(nom) for r in self._regex)


# L'ordre compte : la première famille dont un motif accepte le nom gagne.
FAMILLES: list[Famille] = [
    Famille(
        'plaque de ciel', ('ciel',), taille=(4096, 4096), raccord_x=True, raccord_y=True,
        luma_max=0.16, qualite=80, poids_max_ko=1100,
        # la plaque fabriquée par tools/ciel mesure 0,14 : la nébulosité
        # compte, un fond d'étoiles nues descend à 0,02
        note='le fond du vide : plus sombre que la cuve (docs/ciel.md)',
    ),
    Famille(
        'fond étoilé', ('stars', 'stars-far'), taille=(1024, 1024), raccord_x=True, raccord_y=True,
        luma_max=0.08, qualite=80, poids_max_ko=120,
    ),
    Famille(
        'coque', ('hull',), cote_max=2048, raccord_x=True, luma_max=0.25, poids_max_ko=120,
        note='la bande de coque se répète à l’horizontale',
    ),
    Famille(
        'atlas des habillages', ('paroi-atlas',), taille=(4096, 2048), luma_max=0.30, qualite=80,
        poids_max_ko=1200, relief=True,
        note='grille 4×2 de cases 1024² — le raccord des cases n’est PAS mesuré ici (habillages.py le mesure case par case)',
    ),
    Famille(
        # (14/11) ce que les lampes du jeu éclairent : rendu sous la lumière
        # neutre de l'atelier, le relief dans l'alpha (docs/assets-ia.md §37)
        'surface en relief',
        ('wall', 'wall-*', 'phile', 'phobe'),
        taille=(1024, 1024), raccord_x=True, raccord_y=True, luma_max=0.32, poids_max_ko=300, relief=True,
    ),
    Famille(
        # les pastilles opaques de la légende (relief.py) : les surfaces
        # elles-mêmes y seraient transparentes, leur alpha est un relief
        'pastilles de légende', ('legende-surfaces',), taille=(216, 72), luma_max=0.32, poids_max_ko=20,
    ),
    Famille(
        'surface répétée',
        ('froid',),
        taille=(1024, 1024), raccord_x=True, raccord_y=True, luma_max=0.32, poids_max_ko=300,
    ),
    Famille(
        # LA DALLE du fond de cuve (16/11, blender/fond_cuve.py) : trois
        # carreaux sur deux, 2700 × 1800 unités — un tableau standard n'en
        # voit qu'une. Même finesse que l'ancien carreau (1024 px pour 900
        # unités), six fois sa surface : le plafond de poids suit.
        'fond de cuve',
        ('tank-bg',),
        taille=(3072, 2048), raccord_x=True, raccord_y=True, luma_max=0.32, poids_max_ko=700,
    ),
    Famille(
        'éponge', ('sponge-*',), taille=(1024, 1024), raccord_x=True, raccord_y=True,
        luma_max=0.32, chaud_max=1.0, poids_max_ko=300, note='ocre par nature : la palette froide ne s’y applique pas',
    ),
    Famille(
        'iris du sas', ('iris',), taille=(1024, 1024), luma_max=0.32, chaud_max=0.5, poids_max_ko=300,
        note='centré, jamais répété ; ses veilleuses sont ambre',
    ),
    Famille(
        'plafond du reflet', ('plafond', 'plafond-*'), taille=(1024, 1024), luma_max=0.24,
        chaud_max=0.25, poids_max_ko=380, note='répété en miroir : pas de raccord à mesurer — la chaufferie est ambre',
    ),
    Famille(
        # 2560 × 1440 depuis le 05/12 (le concepteur trouvait les planches de
        # l'ouverture floues). En 1600, le lecteur les agrandissait lui-même
        # d'environ 1,5 fois sur un écran 1920 (marge de 12 %, zoom de 1,1).
        # Mesuré sur le hublot (approche-6, master 1672 px), à la taille
        # affichée : variance du laplacien 330 en 1600 qualité 84, 774 en
        # 2560 agrandi et affûté qualité 88. Un master de 1672 px n'a pas
        # plus de DÉTAIL pour autant : il faut pour cela un master plus grand
        'planche de cinématique', ('cine/*',), taille=(2560, 1440), luma_max=0.50, chaud_max=1.0,
        qualite=88, poids_max_ko=900, nettete=True,
        note='2560×1440 paysage, marge sur les bords (docs/assets-ia.md §11) ; l’alerte rouge y a droit',
    ),
    # Les planches et objets de la cérémonie « station » (rendus Blender). Elles
    # passent AVANT « planche de vues » et « décalque » : sans cela, `fin-*`
    # et `ceremonie-*` tomberaient dans « (inconnue) » — et aucun motif
    # générique ne les mesurerait comme il faut. Plafonds de chauds : ceux
    # par défaut ; le lot Blender ajuste les poids quand il les a MESURÉS.
    Famille(
        # le plafond, d'après ce qui est MESURÉ (13/11, qualité 82) : les
        # icônes (3584×2048, 26 cases pleines) 301 Ko, luminance 0,30, 1 % de
        # chauds (les bandes ocre du danger, la prime du tirage) ; les sceaux
        # (1536×1024, acier neutre) 70 Ko, luminance 0,27, aucun chaud.
        'planche de cérémonie', ('ceremonie-icones', 'ceremonie-sceaux'),
        alpha=True, cote_max=4096, poids_max_ko=400,
        note='grille de cases carrées de 512² (icônes 7×4, sceaux 3×2) — l’ordre des cases est un contrat avec src/game/iconesStation.ts et ceremonieObjets.ts',
    ),
    Famille(
        # l'anneau de PALIER s'allume quand on le franchit : son or est celui
        # que la charte réserve aux paliers (§3). Mesuré le 13/11 : 33 % de
        # pixels chauds (l'intact luit, le brisé garde une braise), 17 Ko.
        # Dans la planche de cérémonie, il tombait sous le plafond de 15 % des
        # icônes — qu'on ne relève pas pour elles
        'anneau de palier', ('ceremonie-anneau',), alpha=True, cote_max=4096, chaud_max=0.40,
        poids_max_ko=60,
        note='deux cases de 512² : intact, brisé (ceremonieObjets.ts, ANNEAU_URL)',
    ),
    Famille(
        # mesuré le 13/11 (qualité 82) : 167 Ko, luminance 0,29, 1 % de chauds
        # (le volant de la vanne de secours, la zone du sur-régime) ; le 23/11,
        # passée à 8 × 5 pour la Tuyère et le Surpresseur : 178 Ko, mêmes
        # luminance et chauds
        'planche des instruments', ('instruments-icones',), alpha=True, cote_max=4096,
        poids_max_ko=250,
        note='8×5 cases de 256² — l’ordre est ORDRE_INSTRUMENTS (src/game/iconesStation.ts)',
    ),
    Famille(
        # mesuré le 13/11 (qualité 82) : les dos 20 à 21 Ko, les verres 33 Ko
        # (bonbonne), 61 Ko (colonne), 113 Ko (bocal, le plus large : 880 px)
        'objet de cérémonie', ('ceremonie-*-dos', 'ceremonie-*-verre'), alpha=True, cote_max=1600,
        poids_max_ko=160,
        note='le dos et le verre d’une cuve, le liquide passe entre les deux (ceremonieObjets.ts)',
    ),
    Famille(
        # mesuré le 13/11 (qualité 84) : la capsule 29 Ko, luminance 0,06 ; la
        # fiole brisée 15 Ko, 0,04 ; aucune des deux n'a de pixel chaud (les
        # veilleuses ambre de la capsule sont des points) — le plafond de
        # chauds reprend celui de la charte, l'alerte rouge des cinématiques
        # n'a rien à faire ici
        'scène de fin', ('fin-*',), taille=(1600, 900), luma_max=0.50,
        qualite=84, poids_max_ko=120,
        note='1600×900 paysage : la capsule bouclée, la fiole brisée',
    ),
    Famille(
        # (18/11) les icônes peintes qui remplacent les emoji : la vapeur est
        # CHAUDE dans la charte (#f2c98e) — sur la planche du cycle, ses cinq
        # nuées font 17 % de pixels chauds, voulus
        'planche d’icônes', ('cycle-icones', 'trophees-icones'), alpha=True, cote_max=1024,
        luma_max=0.40, chaud_max=0.25, poids_max_ko=120,
        note='cases de 256, cernées (tools/images/icones_planches.py) — leur ordre est un contrat avec src/game/iconesPeintes.ts',
    ),
    Famille(
        'planche de vues', ('*-anime', 'meta-eclat', 'meta-icones'), alpha=True, cote_max=4096,
        poids_max_ko=600,
        # 4096 : le plancher de MAX_TEXTURE_SIZE sur les téléphones encore en
        # service — plus large, la bande ne se charge pas (render/planche.ts)
        note='une bande de vues côte à côte (tools/images/planche.py, docs/charte-visuelle.md §8)',
    ),
    Famille(
        # (17/11) agrandi à 1024 × 2048 : la tranche du relief 2.5D au bas
        'atlas de la conduite', ('conduite-atlas',), taille=(1024, 2048), luma_max=0.60,
        # mesuré : 450 Ko à 84, 398 Ko à 78 — il REMPLACE froid.webp (256 Ko) ;
        # la tête de vanne (25/09) le porte à 441 Ko à 78
        qualite=78, poids_max_ko=450,
        note='quatre pièces assemblées par tools/images/conduite_atlas.py — leurs cadres sont un contrat avec le shader',
    ),
    Famille(
        # la grille de l'évent (l'ancienne grille.webp, qu'il remplace) et le
        # rideau lamellaire — la famille des filtres, sur l'unité de la grille
        'atlas des filtres', ('filtres-atlas',), taille=(1024, 2048), luma_max=0.60,
        qualite=80, poids_max_ko=450,
        note='la grille et le rideau assemblés par tools/images/filtres_atlas.py — leurs cadres sont un contrat avec le shader',
    ),
    Famille(
        'atlas des chaleurs', ('chaudiere-atlas',), taille=(1024, 2048), luma_max=0.60,
        # la lueur des résistances est AMBRE (charte §3 : ce qui chauffe
        # l'admet) — mesuré sur les sources du 26/09 : 7 à 19 % de pixels
        # chauds pour la chaudière (24 % dans l'atlas seul), 18 à 40 % pour
        # le surchauffeur, chauffé à blanc ; l'atlas des deux mesure 33 %
        chaud_max=0.35, qualite=78, poids_max_ko=450,
        note='la chaudière (moitié haute) et le surchauffeur (moitié basse), assemblés par tools/images/chaudiere_atlas.py — leurs cadres sont un contrat avec le shader',
    ),
    Famille(
        # (22/11) les portes de l'éditeur, rendues dans Blender
        # (blender/porte_blindee.py) : quatre pièces côte à côte, que le
        # moteur découpe au pixel près (render/porteBlindee.ts) — jamais
        # redimensionné. Mesuré : luminance 0,19, 3 % de chauds (les deux
        # liserés rouges, la couleur des lasers qui commandent la porte)
        'atlas de la porte blindée', ('porte-blindee',), alpha=True, cote_max=2048,
        luma_max=0.40, poids_max_ko=60,
        note='dessus, bout, flanc, trappe, trappe-bout — gouttières de 4 px ; les rectangles sont un contrat avec src/render/porteBlindee.ts',
    ),
    Famille(
        # (22/11) la porte OUVERTE, en décalques de sol (blender/
        # porte_blindee.py, decalques()) : le dessus et le sabot de la dalle
        # enfoncée, liserés et veilleuse verts, et leurs quarts de tour. Des
        # carreaux OPAQUES posés bout à bout par le moteur (porteBlindee.ts :
        # decalsDesPortes) — pas de bord détouré à mesurer, jamais
        # redimensionnés
        'trappe de porte', ('porte-trappe*',), cote_max=512, luma_max=0.40, poids_max_ko=30,
        note='carreaux opaques bout à bout, à leur taille de rendu',
    ),
    Famille(
        'décalque',
        # hub-* : les pièces des stations du hub (blender/hub_stations.py) —
        # sans motif, elles tombaient dans « (inconnue) », sans mesure d'alpha
        ('decal-*', 'fiole-*', 'serre-*', 'meta-*', 'sas-raccord*', 'zone-*', 'lampe-*', 'hub-*'),
        alpha=True, cote_max=1600, luma_max=0.60, poids_max_ko=350,
        note='pièce détourée, bord transparent',
    ),
    # LE STADE DU HOCKEY du multi (blender/stade_hockey.py) : une vue de dessus
    # posée sous la patinoire. Sa taille est un CONTRAT avec le shader
    # (renduMulti.ts, STADE : 4 000 × 2 500 unités du monde). Sombre par
    # nature (une arène de nuit, des néons) ; la foule porte toutes les
    # couleurs, du chaud compris.
    Famille(
        'stade du multi', ('multi/stade-*',), taille=(2880, 1800), luma_max=0.2, chaud_max=0.2, qualite=80,
        poids_max_ko=400, note='chargé à la première image d’un match de hockey, jamais avant — mesuré le 22/11 : 290 Ko',
    ),
    Famille('emblème', ('badge',), taille=(512, 512), chaud_max=1.0, poids_max_ko=100),
    Famille('illustration', ('home', 'card-*'), cote_max=1800, luma_max=0.55, poids_max_ko=160),
    # les images des ÉCRANS, nommées par un id du jeu et rangées par dossier :
    # elles tombaient dans « (inconnue) », et rien ne les mesurait. Ce sont
    # des illustrations (perspective, lumière visible) : la charte de la cuve
    # ne s'y applique pas, la taille, le poids et la luminance, si. Mesuré le
    # 10/09/2026 sur les sept avaries livrées : 640×360, 0,15 à 0,34 de
    # luminance, 34 à 50 Ko.
    Famille(
        'illustration d’avarie', ('avaries/*',), taille=(640, 360), luma_max=0.45, chaud_max=0.25,
        poids_max_ko=120, note='16:9, une par station (public/assets/avaries/LISEZ-MOI.md)',
    ),
    Famille(
        'aperçu du codex', ('codex/*',), cote_max=640, luma_max=0.55, chaud_max=0.25, poids_max_ko=120,
        note='l’image d’attente d’une vidéo : sa première image (public/assets/codex/LISEZ-MOI.md)',
    ),
]

FAMILLE_INCONNUE = Famille('(inconnue)', (), cote_max=1536, poids_max_ko=350)


def famille_de(nom: str) -> Famille:
    for f in FAMILLES:
        if f.accepte(nom):
            return f
    return FAMILLE_INCONNUE


# ---- les mesures -------------------------------------------------------------


def luminance(rgb: np.ndarray, alpha: np.ndarray | None = None) -> float:
    """Luma Rec. 709 moyenne, 0..1 — pondérée par l'alpha pour une pièce
    détourée (le vide autour ne compte pas)."""
    y = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    if alpha is None:
        return float(y.mean())
    poids = alpha.sum()
    return float((y * alpha).sum() / poids) if poids > 0 else 0.0


def part_chaude(rgb: np.ndarray, alpha: np.ndarray | None = None) -> float:
    """La part des pixels CHAUDS : rouge dominant, nettement au-dessus du
    bleu, et assez saturés pour se voir. Un gris chaud ne compte pas."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    maxi = rgb.max(axis=-1)
    mini = rgb.min(axis=-1)
    sat = np.where(maxi > 0, (maxi - mini) / np.maximum(maxi, 1e-6), 0)
    chaud = (r > b * 1.35) & (r >= g) & (sat > 0.25) & (maxi > 0.15)
    if alpha is None:
        return float(chaud.mean())
    poids = alpha.sum()
    return float((chaud * alpha).sum() / poids) if poids > 0 else 0.0


def raccord(rgb: np.ndarray, axe: str) -> float:
    """Le rapport entre l'écart de la couture (première/dernière colonne, ou
    ligne) et l'écart moyen entre voisines dans l'image : 1 = la couture
    n'est pas plus marquée qu'un pas ordinaire."""
    a = rgb if axe == 'x' else np.transpose(rgb, (1, 0, 2))
    voisines = np.abs(a[:, 1:, :] - a[:, :-1, :]).mean()
    couture = np.abs(a[:, 0, :] - a[:, -1, :]).mean()
    # plancher d'un niveau sur 255 : un aplat quasi uniforme n'a pas de grain
    # à comparer, et diviserait par presque rien
    return float(couture / max(voisines, 1.0 / 255.0))


def bord_plein(alpha: np.ndarray) -> float:
    """La part du bord (un pixel d'épaisseur) qui n'est pas transparente."""
    bord = np.concatenate([alpha[0, :], alpha[-1, :], alpha[:, 0], alpha[:, -1]])
    return float((bord > 0.1).mean())


@dataclass
class Mesure:
    nom: str
    famille: Famille
    largeur: int
    hauteur: int
    alpha: bool
    luma: float
    chaud: float
    raccord_x: float | None
    raccord_y: float | None
    bord: float | None
    poids_ko: int
    defauts: list[str] = field(default_factory=list)
    # le raccord du relief rangé dans l'alpha (familles « relief »)
    relief_x: float | None = None
    relief_y: float | None = None


def a_de_l_alpha(img: Image.Image) -> bool:
    return img.mode in ('RGBA', 'LA', 'PA') or (img.mode == 'P' and 'transparency' in img.info)


def mesure(nom: str, img: Image.Image, poids_octets: int, fam: Famille, alpha_source: bool | None = None) -> Mesure:
    # `alpha_source` : le master avait-il une couche alpha ? Après conversion
    # en RGBA pour la livraison, l'image en a toujours une — c'est le master
    # qui dit la vérité
    a_alpha = a_de_l_alpha(img) if alpha_source is None else alpha_source
    im = img.convert('RGBA')
    arr = np.asarray(im, dtype=np.float32) / 255.0
    rgb = arr[..., :3]
    # un alpha de relief n'est pas une transparence : rien ne se pondère
    alpha = arr[..., 3] if (a_alpha and not fam.relief) else None
    m = Mesure(
        nom=nom, famille=fam, largeur=im.width, hauteur=im.height, alpha=a_alpha,
        luma=luminance(rgb, alpha), chaud=part_chaude(rgb, alpha),
        raccord_x=raccord(rgb, 'x') if fam.raccord_x else None,
        raccord_y=raccord(rgb, 'y') if fam.raccord_y else None,
        bord=bord_plein(alpha) if (fam.alpha and alpha is not None) else None,
        poids_ko=round(poids_octets / 1024),
    )
    if fam.alpha and not a_alpha:
        m.defauts.append('pas de couche alpha : une pièce détourée en exige une')
    if fam.relief:
        if not a_alpha:
            m.defauts.append('pas de relief dans l’alpha : les lampes ne la sculpteraient pas (relief.py)')
        else:
            hauteur = arr[..., 3:4]
            m.relief_x = raccord(hauteur, 'x') if fam.raccord_x else None
            m.relief_y = raccord(hauteur, 'y') if fam.raccord_y else None
            for axe, v in (('horizontal', m.relief_x), ('vertical', m.relief_y)):
                if v is not None and v > RACCORD_MAX:
                    m.defauts.append(f'raccord {axe} du relief {v:.1f} > {RACCORD_MAX} : la couture se verrait à la lampe')
    if m.bord is not None and m.bord > 0.05:
        m.defauts.append(f'bord plein à {m.bord:.0%} : la pièce est coupée par le cadre')
    if m.luma > fam.luma_max:
        m.defauts.append(f'luminance {m.luma:.2f} > {fam.luma_max:.2f} : trop clair pour sa place')
    chaud_max = CHAUD_MAX if fam.chaud_max is None else fam.chaud_max
    if m.chaud > chaud_max:
        m.defauts.append(f'{m.chaud:.0%} de pixels chauds > {chaud_max:.0%} : hors palette (ambre = veilleuses seulement)')
    if m.raccord_x is not None and m.raccord_x > RACCORD_MAX:
        m.defauts.append(f'raccord horizontal {m.raccord_x:.1f} > {RACCORD_MAX} : la couture se verra')
    if m.raccord_y is not None and m.raccord_y > RACCORD_MAX:
        m.defauts.append(f'raccord vertical {m.raccord_y:.1f} > {RACCORD_MAX} : la couture se verra')
    if m.poids_ko > fam.poids_max_ko:
        m.defauts.append(f'{m.poids_ko} Ko > {fam.poids_max_ko} Ko : trop lourd pour un téléphone')
    if fam.taille and abs(im.width / im.height - fam.taille[0] / fam.taille[1]) > 0.02 * (fam.taille[0] / fam.taille[1]):
        m.defauts.append(f'rapport {im.width}×{im.height} ≠ {fam.taille[0]}×{fam.taille[1]} attendu')
    return m


# ---- la fabrication ------------------------------------------------------------


def recadre_centre(img: Image.Image, rapport: float) -> Image.Image:
    w, h = img.size
    if w / h > rapport:
        nw = round(h * rapport)
        x = (w - nw) // 2
        return img.crop((x, 0, x + nw, h))
    nh = round(w / rapport)
    y = (h - nh) // 2
    return img.crop((0, y, w, y + nh))


def taille_de_sortie(img: Image.Image, fam: Famille) -> tuple[int, int]:
    if fam.taille:
        return fam.taille
    w, h = img.size
    if max(w, h) <= fam.cote_max:
        return (w, h)
    k = fam.cote_max / max(w, h)
    return (max(1, round(w * k)), max(1, round(h * k)))


def encode(img: Image.Image, chemin: str | IO[bytes], qualite: int, exact: bool = False) -> int:
    """Écrit le WebP et rend son poids. method=6 : le plus lent, le plus
    petit — on ne fabrique pas soixante fois par seconde. `exact` : libwebp
    garde la couleur sous un alpha nul — sinon il la remplace (elle est
    invisible sous une transparence), mais sous un alpha de RELIEF le fond
    des joints est à 0, et sa couleur se voit."""
    img.save(chemin, 'WEBP', quality=qualite, method=6, exact=exact)
    return chemin.tell() if hasattr(chemin, 'tell') else os.path.getsize(chemin)


def fabrique(nom: str, chemin_master: str, dst: str, fam: Famille, recadre: bool, ecrit: bool) -> Mesure:
    img = Image.open(chemin_master)
    img.load()
    alpha_source = a_de_l_alpha(img)
    img = img.convert('RGBA' if (fam.alpha or alpha_source) else 'RGB')
    if fam.taille:
        rapport = fam.taille[0] / fam.taille[1]
        if abs(img.width / img.height - rapport) > 0.02 * rapport:
            if not recadre:
                m = mesure(nom, img, os.path.getsize(chemin_master), fam, alpha_source)
                m.defauts.append('→ passez --recadre pour un recadrage centré, ou refaites le master')
                return m
            img = recadre_centre(img, rapport)
    cible = taille_de_sortie(img, fam)
    if cible != img.size:
        agrandie = cible[0] > img.width
        img = img.resize(cible, Image.LANCZOS)
        if agrandie and fam.nettete:
            img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    sortie = os.path.join(dst, nom + '.webp')
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    if not ecrit:
        # la mesure porte sur ce qui SERAIT livré : la taille de sortie, mais
        # le poids ne se connaît qu'en encodant — on encode en mémoire
        import io

        tampon = io.BytesIO()
        return mesure(nom, img, encode(img, tampon, fam.qualite, fam.relief), fam, alpha_source)
    # au-dessus du plafond de poids, on descend la qualité par pas de 4 —
    # jamais sous 60, où le WebP se met à baver sur les aplats sombres
    qualite = fam.qualite
    poids = encode(img, sortie, qualite, fam.relief)
    while poids > fam.poids_max_ko * 1024 and qualite > 60:
        qualite -= 4
        poids = encode(img, sortie, qualite, fam.relief)
    m = mesure(nom, img, poids, fam, alpha_source)
    if qualite != fam.qualite:
        m.defauts = [d for d in m.defauts if 'trop lourd' not in d]
        m.defauts.append(f'qualité descendue à {qualite} pour tenir sous {fam.poids_max_ko} Ko')
    return m


# ---- le rapport ------------------------------------------------------------------


def ligne(m: Mesure) -> str:
    def f(v: float | None) -> str:
        return '   —' if v is None else f'{v:4.1f}'

    bord = '  —' if m.bord is None else f'{m.bord:3.0%}'
    return (
        f'{m.nom:<28} {m.famille.nom:<22} {m.largeur:>5}×{m.hauteur:<5} '
        f'{m.luma:5.2f} {m.chaud:5.0%} {f(m.raccord_x)} {f(m.raccord_y)} {bord} {m.poids_ko:>5} Ko'
        + (f'   relief {f(m.relief_x)} {f(m.relief_y)}' if (m.relief_x is not None or m.relief_y is not None) else '')
    )


ENTETE = (
    f'{"image":<28} {"famille":<22} {"taille":<11} {"luma":>5} {"chaud":>5} {"rac.x":>4} {"rac.y":>4} {"bord":>4} {"poids":>8}'
)


def rapporte(mesures: Iterable[Mesure]) -> int:
    print(ENTETE)
    print('-' * len(ENTETE))
    fautifs = 0
    for m in mesures:
        print(ligne(m))
        for d in m.defauts:
            print(f'{"":<28} ✗ {d}')
        if m.defauts:
            fautifs += 1
    return fautifs


def noms_relatifs(racine: str) -> list[str]:
    out: list[str] = []
    for dossier, sous, fichiers in os.walk(racine):
        # les SOURCES d'un assemblage (l'atlas de la conduite) ne sont pas
        # livrées telles quelles : leur outil en fait un master
        sous[:] = [d for d in sous if d != 'sources']
        for fic in fichiers:
            base, ext = os.path.splitext(fic)
            if ext.lower() in EXTENSIONS:
                rel = os.path.relpath(os.path.join(dossier, base), racine)
                out.append(rel.replace(os.sep, '/'))
    return sorted(out)


def chemin_master(src: str, nom: str) -> str | None:
    for ext in EXTENSIONS:
        p = os.path.join(src, nom + ext)
        if os.path.exists(p):
            return p
    return None


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('noms', nargs='*', help='les masters à préparer (sans extension) ; rien = tous')
    ap.add_argument('--audit', action='store_true', help='mesure public/assets/ tel quel, sans master')
    ap.add_argument('--verifie', action='store_true', help='mesure les masters sans écrire')
    ap.add_argument('--recadre', action='store_true', help='recadrage centré si le rapport ne correspond pas')
    ap.add_argument('--depuis', default=SRC, help='le dossier des masters (défaut : masters/images/)')
    ap.add_argument('--vers', default=DST, help='le dossier livré (défaut : public/assets/)')
    args = ap.parse_args(argv)
    src, dst = args.depuis, args.vers

    if args.audit:
        mesures = []
        for nom in noms_relatifs(dst):
            chemin = os.path.join(dst, nom + '.webp')
            if not os.path.exists(chemin):
                continue
            img = Image.open(chemin)
            img.load()
            mesures.append(mesure(nom, img, os.path.getsize(chemin), famille_de(nom)))
        fautifs = rapporte(mesures)
        print(f'\n{len(mesures)} images, {fautifs} hors mesure.')
        return 0

    noms = args.noms or (noms_relatifs(src) if os.path.isdir(src) else [])
    if not noms:
        print(f'Aucun master dans {src} — déposez-y les sources (masters/images/LISEZ-MOI.md).')
        return 1
    mesures = []
    for nom in noms:
        chemin = chemin_master(src, nom)
        if not chemin:
            print(f'✗ {nom} : aucun master dans masters/images/')
            return 1
        fam = famille_de(nom)
        if fam is FAMILLE_INCONNUE:
            print(f'· {nom} : famille inconnue — ajoutez-la dans FAMILLES (mesures par défaut)')
        mesures.append(fabrique(nom, chemin, dst, fam, args.recadre, ecrit=not args.verifie))
    fautifs = rapporte(mesures)
    verbe = 'mesurée' if args.verifie else 'livrée'
    print(f'\n{len(mesures)} image{"s" if len(mesures) > 1 else ""} {verbe}{"s" if len(mesures) > 1 else ""}, {fautifs} hors mesure.')
    return 1 if fautifs else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
