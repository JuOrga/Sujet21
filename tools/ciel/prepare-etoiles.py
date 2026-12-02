#!/usr/bin/env python3
"""LES ÉTOILES DU FOND COMMUN — public/assets/ciel-etoiles.webp.

Le concepteur a retenu (02/12) un fond unique pour le hub, la carte de la
station et les tableaux : la Terre entière à droite, la nébuleuse en face
(le « fond C »), sur un ciel SOBRE — « trop chargé et lumineux, cela ne
fait pas réaliste », puis « les étoiles à peine plus, une image réelle ça
serait bien ».

Les étoiles viennent donc de la vraie photographie du jeu (ciel.webp, la
panoramique ESO/S. Brunier, CC BY 4.0), mais vue comme de l'orbite à côté
d'une Terre éclairée : l'œil n'y garde que les étoiles les plus vives, et à
peine la Voie lactée.
  - LES ÉTOILES : ce qui dépasse franchement son voisinage (l'image moins
    son flou), au-dessus d'un seuil — sans ce passe-haut, le cœur de la Voie
    lactée, où tout est dense, restait un amas blanc ;
  - LA VOIE LACTÉE : un souffle flou, à peine au-dessus du noir ;
  - la couleur à demi éteinte.
Le recadrage est celui des planches proposées (fonds-proposes, plan C).

    python3 tools/ciel/prepare-etoiles.py [seuil] [voie]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

RACINE = Path(__file__).resolve().parents[2]
SEUIL = float(sys.argv[1]) if len(sys.argv) > 1 else 0.20
VOIE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.22
# 16:9, À LA DÉFINITION DE LA PHOTO : le morceau retenu fait ~1 470 px de
# large ; l'agrandir ici n'ajouterait aucun détail, seulement du poids

plaque = Image.open(RACINE / 'public/assets/ciel.webp').convert('RGB')
pw, ph = plaque.size
cw = int(pw * 0.55 / 0.9)
ch = int(cw * 9 / 16)
W, H = cw, ch
x0, y0 = int(0.4 * (pw - cw)), int(0.2 * (ph - ch))
crop = plaque.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS)
c = np.asarray(crop).astype(np.float32) / 255
g = c.mean(-1, keepdims=True)
c = c * 0.35 + g * 0.65
# le flou à la même échelle que les planches (14 px pour 1280 de large)
flou = np.asarray(crop.filter(ImageFilter.GaussianBlur(14 * W / 1280))).astype(np.float32) / 255
pic = g - flou.mean(-1, keepdims=True)
etoiles = np.clip((pic - SEUIL) / 0.5, 0, 1) ** 1.4 * (c / np.maximum(g, 1e-3))
voie = np.clip(flou.mean(-1, keepdims=True) - 0.08, 0, 1) * VOIE
sortie_px = np.clip(etoiles + voie * np.array([1.0, 0.95, 0.88], np.float32), 0, 1)
sortie = RACINE / 'public/assets/ciel-etoiles.webp'
Image.fromarray((sortie_px * 255 + 0.5).astype(np.uint8)).save(sortie, quality=85, method=6)
print(sortie, sortie.stat().st_size, 'octets')
