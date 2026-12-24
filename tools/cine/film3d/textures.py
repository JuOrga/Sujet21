"""Les deux textures de la Terre, refaites depuis les images de la NASA que
publient deux paquets npm sous licence MIT. Elles ne sont pas dans le dépôt :
16 Mo pour un film qui, lui, est déjà rendu.

   npm pack three-globe@2.45.7 earth-visualization@1.1.0
   (les décompresser chacun dans son dossier)
   python textures.py dossier/three-globe dossier/earth-visualization /tmp/film3d/textures

jour.png     le sol sans nuages (Blue Marble)
donnees.png  rouge : les nuages ; vert : les lumières de nuit ; bleu : la mer
"""
import os, shutil, sys
import numpy as np
from PIL import Image

tg, ev, sortie = sys.argv[1:4]
IMG = os.path.join(tg, 'package/example/img')
TEX = os.path.join(ev, 'package/dist/textures')
os.makedirs(sortie, exist_ok=True)
T = (4096, 2048)

Image.open(os.path.join(IMG, 'earth-blue-marble.jpg')).convert('RGB').save(os.path.join(sortie, 'jour.png'))
nuages = np.asarray(Image.open(os.path.join(TEX, 'earth_clouds_4096x2048.jpg')).convert('L').resize(T))
# la carte de nuit de la NASA montre aussi le sol, bleuté : les villes sont ce
# qu'elle a de plus JAUNE que lui
nuit = np.asarray(Image.open(os.path.join(IMG, 'earth-night.jpg')).convert('RGB').resize(T)).astype(np.float32)
villes = np.clip((nuit[..., 0] - .75 * nuit[..., 2] - 8) * 1.5, 0, 255).astype(np.uint8)
mer = np.asarray(Image.open(os.path.join(TEX, 'earth_landocean_4050x2025.png')).convert('L').resize(T, Image.LANCZOS))
Image.fromarray(np.dstack([nuages, villes, mer])).save(os.path.join(sortie, 'donnees.png'))
