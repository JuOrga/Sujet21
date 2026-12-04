#!/usr/bin/env python3
"""
LES LUMINAIRES, de leurs rendus à leurs deux fichiers (04/12).

Le rendu Blender (tools/images/blender/lampes.py) sort chaque pièce deux
fois : « plein » (tout) et « corps » (le verre allumé caché à la caméra).
Ici on assemble l'image que le jeu charge, DEUX MOITIÉS côte à côte :

  · à gauche LE CORPS, ce qui est opaque : le culot, le cerclage, les
    étriers, les haubans. Alpha PRÉMULTIPLIÉ — le moteur filtre l'image en
    la réduisant, et une couleur non prémultipliée bave du noir autour des
    haubans, fins d'un pixel ;
  · à droite LA CARTE DE LUMIÈRE, en gris : ce que le verre AJOUTE à ce
    qu'il y a dessous (le sol, le liquide), de 0 à 1. Le moteur lui donne la
    couleur de la lampe et la blanchit vers son cœur (renderer.ts :
    LUMINAIRE_FS). Rien n'y est opaque : une suspension se voit à travers,
    c'est ce qui la sépare d'un obstacle.

La carte de lumière ne sort pas telle quelle de Blender :

  · LA CLOCHE : un verre dépoli vu du dessus est un dégradé — clair autour
    du culot (l'ampoule est dessous), plus pâle vers le cerclage, où
    l'épaisseur du verre le rallume un peu. Un disque émissif, dans Cycles,
    sortait en aplat blanc écrêté ; la loi est posée ici, en clair ;
  · LE TUBE : sa lumière vient du rendu (les trois forces du verre : le
    manchon, le tube, le filament), plus le halo de l'air autour de lui ;
  · LA LUEUR : deux flous de la lumière, ajoutés — le voile proche et le
    halo large. C'est elle qui mange la marge laissée autour du corps
    (CADRE_CLOCHE, CADRE_TUBE).

Et les HAUBANS s'effacent en s'éloignant du corps : la suspension pend de
plus haut que l'image, on ne voit pas où ils s'accrochent.

Sources : masters/images/lampes/{plein,corps}/alpha/lampe-{cloche,tube}.png
Sorties : public/assets/lampe-cloche.webp (1024 × 512),
          public/assets/lampe-tube.webp (1024 × 256)

Usage : python3 tools/images/lampes.py [dossier des sources]
"""

from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'masters', 'images', 'lampes')
DST = os.path.join(ROOT, 'public', 'assets')

# le cadrage et les tailles en jeu — les mêmes que src/render/luminaires.ts
CADRE_CLOCHE = 0.5
CADRE_TUBE = 0.6
RAYON_CLOCHE = 50.0     # u monde
DEMI_TUBE = 62.0        # u monde
# les deux flous de la lueur (u monde) et leur part
LUEUR = ((8.0, 0.30), (30.0, 0.38))

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)


def lisse(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def charge(src: str, passe: str, nom: str) -> np.ndarray:
    chemin = os.path.join(src, passe, 'alpha', f'lampe-{nom}.png')
    return np.asarray(Image.open(chemin).convert('RGBA')).astype(np.float32) / 255


def flou(a: np.ndarray, sigma_px: float) -> np.ndarray:
    """un flou gaussien en flottants, séparable (celui de Pillow passe par
    8 bits : un dégradé de lueur y prenait des marches)"""
    n = int(np.ceil(3 * sigma_px))
    noyau = np.exp(-0.5 * (np.arange(-n, n + 1) / sigma_px) ** 2).astype(np.float32)
    noyau /= noyau.sum()
    bord = np.pad(a, n)
    lignes = np.apply_along_axis(lambda v: np.convolve(v, noyau, mode='valid'), 1, bord)
    return np.apply_along_axis(lambda v: np.convolve(v, noyau, mode='valid'), 0, lignes).astype(np.float32)


def lueur(e: np.ndarray, px_par_u: float) -> np.ndarray:
    """la lumière et ses deux flous, ajoutés « en écran » (jamais au-delà de 1)"""
    reste = 1 - np.clip(e, 0, 1)
    for sigma, part in LUEUR:
        reste = reste * (1 - part * flou(e, sigma * px_par_u))
    return 1 - reste


def premultiplie(corps: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    a = np.clip(corps[..., 3] * alpha, 0, 1)[..., None]
    return np.concatenate([corps[..., :3] * a, a], axis=2)


def cote_a_cote(corps: np.ndarray, lum: np.ndarray) -> Image.Image:
    droite = np.concatenate([np.repeat(lum[..., None], 3, axis=2), np.ones_like(lum)[..., None]], axis=2)
    tout = np.concatenate([corps, droite], axis=1)
    return Image.fromarray((np.clip(tout, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


def cloche(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'cloche')
    h, w = corps.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    # r : 1 au cerclage
    r = np.hypot((xx - w / 2 + 0.5) / (w / 2), (yy - h / 2 + 0.5) / (h / 2)) / CADRE_CLOCHE
    # les haubans, hors du cerclage, s'effacent
    alpha = np.where(r > 1.0, np.clip(1 - (r - 1.0) / 0.34, 0, 1) * 0.75, 1.0)
    # le verre : clair autour du culot, pâle au milieu, rallumé au bord
    verre = (r > 0.30) & (r < 0.955)
    e = np.where(verre, 0.80 * np.exp(-(((r - 0.31) / 0.34) ** 2)) + 0.20 + 0.25 * lisse(0.80, 0.93, r), 0.0)
    e = e * lisse(0.955, 0.94, r) * lisse(0.29, 0.31, r)
    return cote_a_cote(premultiplie(corps, alpha), lueur(e.astype(np.float32), (w / 2) / (RAYON_CLOCHE / CADRE_CLOCHE)))


def tube(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'tube')
    plein = charge(src, 'plein', 'tube')
    h, w = corps.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    demi_px = (w / 2) * CADRE_TUBE                 # la demi-longueur du tube
    travers = demi_px * 0.26                       # l'échelle du travers (H du rendu)
    u = np.abs(xx - w / 2 + 0.5) / demi_px
    v = (yy - h / 2 + 0.5) / travers
    # les haubans, en travers, s'effacent
    alpha = np.where(np.abs(v) > 0.6, np.clip(1 - (np.abs(v) - 0.6) / 1.8, 0, 1) * 0.75, 1.0)
    # la lumière du tube : ce que le rendu plein montre là où le corps n'est pas
    lum = (plein[..., :3] @ LUMA) * plein[..., 3] * (1 - corps[..., 3])
    e = 0.62 * lisse(0.30, 0.62, lum) + 0.38 * lisse(0.80, 0.97, lum)
    # le halo de l'air autour du tube
    halo = 0.42 * np.exp(-((v / 0.55) ** 2)) * (1 - lisse(0.9, 1.15, u))
    e = 1 - (1 - e) * (1 - halo)
    return cote_a_cote(premultiplie(corps, alpha), lueur(e.astype(np.float32), demi_px / DEMI_TUBE))


def main() -> None:
    src = sys.argv[1] if len(sys.argv) > 1 else SRC
    for nom, fabrique in (('cloche', cloche), ('tube', tube)):
        im = fabrique(src)
        sortie = os.path.join(DST, f'lampe-{nom}.webp')
        # exact=True : la couleur garde ses valeurs là où l'alpha est nul — la
        # carte de lumière n'a pas d'alpha, mais le corps, prémultiplié, doit
        # y rester NOIR (un encodeur libre y met ce qui compresse le mieux)
        im.save(sortie, 'WEBP', quality=92, method=6, exact=True)
        print(f'{sortie} : {im.size[0]} × {im.size[1]}, {os.path.getsize(sortie) / 1024:.1f} Ko')


if __name__ == '__main__':
    main()
