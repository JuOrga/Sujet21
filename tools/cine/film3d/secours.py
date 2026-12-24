"""Les deux planches de secours tirées du film (les autres existaient avant
lui) : la ville sans nuit et les toits, au format des planches (2560 × 1440,
WebP), rendues par les mêmes plans dans un cadre 16:9.

   python secours.py public/assets/cine
"""
import os, sys
from PIL import Image
from moteur import Moteur

m = Moteur(2560, 1440)
for nom, plan, t in [('ville-sans-nuit', '06-ville', 42.2), ('toits', '07-toits', 49.4)]:
    im = Image.fromarray(m.image([(plan, 1.)], t, 6))
    f = os.path.join(sys.argv[1], nom + '.webp')
    im.save(f, quality=86, method=6)
    print(f, os.path.getsize(f) // 1024, 'Ko')
