#!/usr/bin/env python3
"""
LES NÉBULEUSES DES QUATRE CIELS — préparer les images de la supernova pour
le ciel TERRE (src/render/cielEtapes.ts, docs/ciel.md « Les quatre ciels »).

DEUX USAGES.

1. Préparer une image fournie (une par étape, 1 à 3 ; l'étape 4 n'a pas de
   nébuleuse) :

    python3 tools/ciel/prepare-nebuleuse.py 2 assets-src/nebuleuse-2.png

   L'image est carrée (sinon : le plus grand carré centré), sur FOND NOIR,
   sans transparence : le jeu l'AJOUTE au noir du ciel. Elle est réduite au
   côté de l'étape (TAILLES, jamais agrandie), son noir est remis au noir
   (`--noir`, ce que le générateur laisse de voile gris), ses bords sont
   fondus (`--fondu`), et elle part en WebP dans
   public/assets/ciel/nebuleuse-N.webp. Rien d'autre à changer : le jeu
   prend l'image qu'il trouve.

2. Refaire les images PROVISOIRES (une coquille de supernova calculée, en
   attendant les vraies) :

    python3 tools/ciel/prepare-nebuleuse.py --provisoire

   La MÊME coquille aux trois étapes, plus grande et plus fouillée à mesure
   qu'elle approche (la graine est fixe : les trois se ressemblent).

L'ORIGINAL N'ENTRE PAS DANS LE DÉPÔT (assets-src/ est ignoré par git) :
seul le WebP de public/assets/ciel/ est versionné.
"""

from __future__ import annotations

import argparse
import os

import numpy as np
from PIL import Image

# Le côté de l'image, par étape. Le jeu l'affiche à `nebTaille` de la grande
# dimension de l'écran (cielEtapes.ts) : 0,24, 0,46, 0,95. Sur un écran de
# 1920 px de densité 2, cela fait ~920, ~1770 et ~3650 pixels de toile : au
# delà de 2048, la mémoire graphique (16 Mo par 2048², 64 Mo par 4096² avec
# les niveaux de détail) coûte plus que la netteté ne rapporte sur le Deck
# (1280 × 800, densité 1 : 1216 px y suffisent à l'étape 3).
TAILLES = {1: 1024, 2: 2048, 3: 2048}

SORTIE = os.path.join(os.path.dirname(__file__), "..", "..", "public", "assets", "ciel")


def fondu(a: np.ndarray, part: float) -> np.ndarray:
    """Éteint les bords en disque : l'image ne doit jamais se lire comme
    une affiche carrée découpée dans le ciel."""
    n = a.shape[0]
    yy, xx = np.mgrid[0:n, 0:n]
    r = np.hypot(xx - (n - 1) / 2, yy - (n - 1) / 2) / (n / 2)
    t = np.clip((1.0 - r) / max(part, 1e-6), 0.0, 1.0)
    t = t * t * (3 - 2 * t)
    return a * t[..., None]


def bruit(n: int, graine: int, octaves: int, base: int = 4) -> np.ndarray:
    """Un bruit fractal, par octaves de grilles aléatoires agrandies en
    bicubique : rien d'autre que PIL et numpy."""
    rng = np.random.default_rng(graine)
    acc = np.zeros((n, n), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        g = base * 2**o
        grille = rng.random((g, g)).astype(np.float32)
        im = Image.fromarray(grille, mode="F").resize((n, n), Image.BICUBIC)
        acc += np.asarray(im) * amp
        tot += amp
        amp *= 0.55
    return acc / tot


def provisoire(etape: int) -> np.ndarray:
    """UNE COQUILLE DE SUPERNOVA, calculée. Le front est une coquille mince
    et dense (bible §1) : un anneau de filaments, rouge (l'hydrogène) au
    dehors, bleu-vert (l'oxygène) au dedans, une lueur diffuse au centre.
    Plus l'étape avance, plus elle est fouillée (des octaves en plus)."""
    n = TAILLES[etape]
    octaves = {1: 6, 2: 7, 3: 8}[etape]
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    x = (xx - n / 2) / (n / 2)
    y = (yy - n / 2) / (n / 2)
    # la coquille, déformée par un bruit lent : jamais un cercle parfait
    d1 = bruit(n, 7, 4, 3) - 0.5
    d2 = bruit(n, 11, 4, 3) - 0.5
    r = np.hypot(x + d1 * 0.25, y + d2 * 0.25)
    fil = bruit(n, 3, octaves, 4)
    fil = np.abs(fil - 0.5) * 2.0  # des crêtes : les filaments
    fil = np.clip(1.0 - fil, 0.0, 1.0) ** 6
    coquille = np.exp(-(((r - 0.62) / 0.07) ** 2))
    dedans = np.exp(-(((r - 0.5) / 0.12) ** 2))
    coeur = np.exp(-((r / 0.35) ** 2)) * 0.25
    nuage = bruit(n, 5, octaves, 2)
    rouge = coquille * (0.35 + 1.6 * fil) * (0.6 + nuage)
    oxy = dedans * (0.25 + 1.2 * fil) * nuage
    a = np.zeros((n, n, 3), np.float32)
    a += rouge[..., None] * np.array([1.0, 0.28, 0.32], np.float32)
    a += oxy[..., None] * np.array([0.25, 0.75, 0.85], np.float32)
    a += coeur[..., None] * np.array([0.55, 0.5, 0.75], np.float32) * nuage[..., None]
    a = 1.0 - np.exp(-a * 1.1)  # une courbe de film : rien ne brûle
    return fondu(a, 0.12)


def depuis_source(chemin: str, etape: int, noir: float, part: float) -> np.ndarray:
    im = Image.open(chemin).convert("RGB")
    w, h = im.size
    c = min(w, h)
    im = im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c))
    n = min(TAILLES[etape], c)  # jamais agrandie
    im = im.resize((n, n), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255.0
    a = np.clip((a - noir) / max(1.0 - noir, 1e-6), 0.0, 1.0)
    return fondu(a, part)


def ecrit(a: np.ndarray, etape: int, qualite: int) -> str:
    os.makedirs(SORTIE, exist_ok=True)
    chemin = os.path.normpath(os.path.join(SORTIE, f"nebuleuse-{etape}.webp"))
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(
        chemin, "WEBP", quality=qualite, method=6
    )
    print(f"{chemin} : {a.shape[0]} px, {os.path.getsize(chemin) // 1024} Ko")
    return chemin


def main() -> None:
    p = argparse.ArgumentParser(description="Prépare les nébuleuses des quatre ciels")
    p.add_argument("etape", nargs="?", type=int, choices=(1, 2, 3))
    p.add_argument("source", nargs="?")
    p.add_argument("--provisoire", action="store_true", help="refaire les trois images calculées")
    p.add_argument("--noir", type=float, default=0.03, help="le voile ramené au noir (0 à 1)")
    p.add_argument("--fondu", type=float, default=0.15, help="la part du rayon fondue au bord")
    p.add_argument("--qualite", type=int, default=82)
    o = p.parse_args()
    if o.provisoire:
        for e in (1, 2, 3):
            ecrit(provisoire(e), e, o.qualite)
        return
    if o.etape is None or o.source is None:
        p.error("donner l'étape et l'image, ou --provisoire")
    ecrit(depuis_source(o.source, o.etape, o.noir, o.fondu), o.etape, o.qualite)


if __name__ == "__main__":
    main()
