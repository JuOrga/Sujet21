#!/usr/bin/env python3
"""LA TERRE DE JOUR DE LA CARTE DE LA STATION — public/assets/terre-jour.webp.

La carte peinte (src/carteNeo/terre.ts) projette elle-même la Terre sur un
globe, pixel par pixel : il lui faut les couleurs du jour SANS l'alpha de
terre.webp, qui porte les villes inversées (un pixel de ville y est presque
transparent, et sa couleur se perdait à la lecture d'une toile). On ne garde
que le RVB, réduit de moitié : la calotte vue à l'écran n'en demande pas plus.

    python3 tools/ciel/prepare-terre-jour.py
"""
from pathlib import Path

from PIL import Image

RACINE = Path(__file__).resolve().parents[2]
source = Image.open(RACINE / 'public/assets/terre.webp').convert('RGBA')
jour = Image.merge('RGB', source.split()[:3]).resize((2048, 1024), Image.LANCZOS)
sortie = RACINE / 'public/assets/terre-jour.webp'
jour.save(sortie, quality=82, method=6)
print(sortie, sortie.stat().st_size, 'octets')
