#!/usr/bin/env python3
"""
LES LUMINAIRES, de leurs rendus à leurs fichiers (04/12 ; lampe de coursive
23/12).

Le rendu Blender (tools/images/blender/lampes.py) sort chaque pièce deux
fois : « plein » (tout) et « corps » (le verre allumé caché à la caméra).
Ici on assemble l'image que le jeu charge, DEUX MOITIÉS côte à côte :

  · à gauche LE CORPS, ce qui est opaque : les culots, les étriers, les
    haubans. Alpha PRÉMULTIPLIÉ — le moteur filtre l'image en
    la réduisant, et une couleur non prémultipliée bave du noir autour des
    haubans, fins d'un pixel ;
  · à droite LA CARTE DE LUMIÈRE, en gris : ce que le verre AJOUTE à ce
    qu'il y a dessous (le sol, le liquide), de 0 à 1. Le moteur lui donne la
    couleur de la lampe et la blanchit vers son cœur (renderer.ts :
    LUMINAIRE_FS). Rien n'y est opaque : un tube se voit à travers,
    c'est ce qui la sépare d'un obstacle.

La carte de lumière ne sort pas telle quelle de Blender :

  · LE TUBE : sa lumière vient du rendu (les trois forces du verre : le
    manchon, le tube, le filament), plus le halo de l'air autour ;
  · LA LUEUR : deux flous de la lumière, ajoutés — le voile proche et le
    halo large. C'est elle qui mange la marge laissée autour du corps
    (CADRE_NEON, CADRE_TUBE).

LA LAMPE DE COURSIVE (la lampe ronde) et son CÂBLE sont d'une autre sorte :
elles sont VISSÉES au fond de la salle, et le liquide passe devant. Leur
moitié gauche porte donc aussi leur OMBRE DE CONTACT, du noir dans l'alpha :
c'est elle qui les pose sur la tôle — sans elle, le néon court du 23/12
« flottait » (le concepteur). Leur verre est OPAQUE, sombre une fois éteint :
on ne voit pas la tôle à travers un hublot, sa lumière s'ajoute par-dessus.

LES DEUX PIÈCES ORIENTÉES (une lampe qui n'éclaire que dans une direction,
src/render/retombee.ts) ont un dos et un devant, et leur lumière aussi :

  · L'APPLIQUE (un néon court) et LA RÉGLETTE (le tube) : la même lumière,
    mais son halo ne part que devant — le réflecteur le coupe derrière.
    L'applique est livrée tournée d'un quart de tour, son devant vers la
    droite : c'est ainsi que le moteur la pose ;
  · dans les deux, LA LUEUR s'éteint vite derrière le dos : une applique
    contre une paroi ne doit pas baver sur la pièce d'à côté.

Et les HAUBANS s'effacent en s'éloignant du corps : la suspension pend de
plus haut que l'image, on ne voit pas où ils s'accrochent.

Sources : masters/images/lampes/{plein,corps}/alpha/lampe-{coursive,cable,tube,applique,reglette}.png
Sorties : public/assets/lampe-coursive.webp, lampe-applique.webp (1024 × 512),
          public/assets/lampe-tube.webp, lampe-reglette.webp (1024 × 256),
          public/assets/lampe-cable.webp (204 × 256)

Usage : python3 tools/images/lampes.py [dossier des sources [pièce…]]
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
CADRE_NEON = 0.4
CADRE_TUBE = 0.6
DEMI_NEON = 36.0        # u monde
DEMI_TUBE = 62.0        # u monde
DEMI_QUAD_COURSIVE = 90.0
MAILLE_CABLE = 60.0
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


def ombre_de_contact(corps: np.ndarray, px: float, sigma: float, force: float, bas: float = 0.0) -> np.ndarray:
    """la pièce, prémultipliée, et son OMBRE sur la tôle : son contour flouté
    de `sigma` u, descendu de `bas` u, en noir sous elle"""
    a = corps[..., 3]
    n = int(np.ceil(3 * sigma * px))
    # (le bord se prolonge : le câble traverse l'image, son ombre aussi)
    ombre = flou(np.pad(a, n, 'edge'), sigma * px)[n:-n, n:-n] * force
    ombre = np.roll(ombre, int(round(bas * px)), axis=0)
    return np.concatenate([corps[..., :3] * a[..., None], (a + (1 - a) * ombre)[..., None]], axis=2)


def coursive(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'coursive')
    h, w = corps.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    px = (w / 2) / DEMI_QUAD_COURSIVE              # pixels par unité du jeu
    x = (xx - w / 2 + 0.5) / px
    y = -(yy - h / 2 + 0.5) / px
    # le hublot (blender/lampes.py : coursive) : une gélule de 31 × 8,5 u,
    # que cachent les deux barreaux de la cage
    d = np.hypot(np.maximum(np.abs(x) - 22.5, 0), y)
    cage = np.minimum(np.abs(x - 12), np.abs(x + 12))
    verre = lisse(9.0, 8.0, d) * lisse(1.2, 1.8, cage)
    e = verre * (0.45 + 0.5 * np.exp(-((d / 4) ** 2)))
    fixe = ombre_de_contact(corps, px, 5, 0.6, 3)
    # éteint, le verre est sombre : il ne garde qu'un dixième du rendu
    fixe[..., :3] *= 1 - 0.9 * verre[..., None]
    # un seul voile, court : la lampe est contre une tôle, pas en l'air
    e = 1 - (1 - e) * (1 - 0.35 * flou(e.astype(np.float32), 14 * px))
    return cote_a_cote(fixe, e.astype(np.float32))


def cable(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'cable')
    # il n'éclaire pas : sa carte de lumière est noire
    fixe = ombre_de_contact(corps, corps.shape[0] / MAILLE_CABLE, 3, 0.5)
    return cote_a_cote(fixe, np.zeros(corps.shape[:2], np.float32))


def lumiere_tube(plein: np.ndarray, corps: np.ndarray) -> np.ndarray:
    """la lumière d'un tube : ce que le rendu plein montre là où le corps n'est pas"""
    lum = (plein[..., :3] @ LUMA) * plein[..., 3] * (1 - corps[..., 3])
    return 0.62 * lisse(0.30, 0.62, lum) + 0.38 * lisse(0.80, 0.97, lum)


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
    e = lumiere_tube(plein, corps)
    # le halo de l'air autour du tube
    halo = 0.42 * np.exp(-((v / 0.55) ** 2)) * (1 - lisse(0.9, 1.15, u))
    e = 1 - (1 - e) * (1 - halo)
    return cote_a_cote(premultiplie(corps, alpha), lueur(e.astype(np.float32), demi_px / DEMI_TUBE))


def applique(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'applique')
    plein = charge(src, 'plein', 'applique')
    h, w = corps.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    px = (w / 2) * CADRE_NEON / DEMI_NEON
    travers = DEMI_TUBE * 0.26 * px
    u = np.abs(xx - w / 2 + 0.5) / (DEMI_NEON * px)
    # v : vers le DEVANT (le haut de l'image), 0 sur l'axe du néon — qui est
    # devant la source, au centre de l'image (blender/lampes.py : applique)
    v = -(yy - h / 2 + 0.5) / travers - 0.56
    e = lumiere_tube(plein, corps)
    # la loi de la réglette : un halo devant, plus rien derrière le réflecteur
    halo = 0.46 * np.exp(-((np.maximum(v, 0) / 0.75) ** 2)) * (1 - lisse(0.9, 1.25, u)) * lisse(-0.3, 0.1, v)
    e = 1 - (1 - e) * (1 - halo)
    out = lueur(e.astype(np.float32), px) * lisse(-1.5, -0.45, v)
    # LE QUART DE TOUR : le néon est rendu couché, son devant vers le haut ; le
    # moteur attend le devant d'une applique vers la DROITE (poseLuminaire)
    return cote_a_cote(np.rot90(premultiplie(corps, np.ones_like(u)), -1), np.rot90(out, -1))


def reglette(src: str) -> Image.Image:
    corps = charge(src, 'corps', 'reglette')
    plein = charge(src, 'plein', 'reglette')
    h, w = corps.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    demi_px = (w / 2) * CADRE_TUBE
    travers = demi_px * 0.26
    u = np.abs(xx - w / 2 + 0.5) / demi_px
    # v : vers le DEVANT (le haut de l'image) — les lignes vont de haut en bas
    v = -(yy - h / 2 + 0.5) / travers
    # les haubans, derrière, s'effacent
    alpha = np.where(v < -0.8, np.clip(1 - (-v - 0.8) / 1.6, 0, 1) * 0.75, 1.0)
    e = lumiere_tube(plein, corps)
    # le halo de l'air : devant le tube seulement, et un peu plus long que
    # celui du tube nu — le réflecteur renvoie vers l'avant ce qu'il arrête
    halo = 0.46 * np.exp(-((np.maximum(v, 0) / 0.75) ** 2)) * (1 - lisse(0.9, 1.15, u)) * lisse(-0.3, 0.1, v)
    e = 1 - (1 - e) * (1 - halo)
    out = lueur(e.astype(np.float32), demi_px / DEMI_TUBE)
    # la lueur s'éteint derrière le réflecteur
    out = out * lisse(-1.5, -0.45, v)
    return cote_a_cote(premultiplie(corps, alpha), out)


PIECES = (
    ('coursive', coursive),
    ('cable', cable),
    ('tube', tube),
    ('applique', applique),
    ('reglette', reglette),
)


def main() -> None:
    src = sys.argv[1] if len(sys.argv) > 1 else SRC
    voulues = sys.argv[2:]
    for nom, fabrique in PIECES:
        if voulues and nom not in voulues:
            continue
        im = fabrique(src)
        sortie = os.path.join(DST, f'lampe-{nom}.webp')
        # exact=True : la couleur garde ses valeurs là où l'alpha est nul — la
        # carte de lumière n'a pas d'alpha, mais le corps, prémultiplié, doit
        # y rester NOIR (un encodeur libre y met ce qui compresse le mieux)
        im.save(sortie, 'WEBP', quality=92, method=6, exact=True)
        print(f'{sortie} : {im.size[0]} × {im.size[1]}, {os.path.getsize(sortie) / 1024:.1f} Ko')


if __name__ == '__main__':
    main()
