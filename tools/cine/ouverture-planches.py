"""Les planches SIMPLES de l'ouverture : le noir, le blanc, et le zoom final
sur le volume.

    python3 tools/cine/ouverture-planches.py public/assets/cine

Pourquoi ce script, le 05/12 : l'ouverture s'arrête désormais à la fin de
la séquence IV (le concepteur : « on s'arrête à la fin de 4 avec zoom sur
le volume »), et elle se monte sans attendre de nouvelles images de lui.
Les autres planches neuves ont leur outil : la chambre (chambre.py, dans
Blender) et les comptes à rebours (rebours.cjs, la vraie fonction du hub).

  noir      le prologue et le silence avant l'astronome : texte sur noir.
  blanc     le flash de la supernova, deux secondes : la teinte EST celle du
            fondu blanc du lecteur (#eaf6fa, index.html), sans quoi on
            verrait la couture entre le flash et le fondu qui en sort.
  volume-1  ouverture-1 resserrée deux fois sur le volume dans sa cuve,
  volume-2  puis 3,2 fois. Le zoom du lecteur ne pousse qu'à 1,1 : pour
            finir SUR le volume, il faut des planches déjà rapprochées. On
            recadre la planche du concepteur au lieu d'en inventer une :
            c'est le même volume, la même cuve, la même lumière. Au-delà de
            3,2 fois, l'agrandissement se voit (jugé à l'œil le 05/12).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H = 1600, 900


def grain(rgb, force=2.5, graine=21):
    """Un grain fin, sans quoi un aplat se découpe en bandes une fois
    compressé en WebP."""
    rng = np.random.default_rng(graine)
    a = np.zeros((H, W, 3), np.float32) + np.array(rgb, np.float32)
    a += rng.normal(0, force, (H, W, 1))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def recadre(source, zoom):
    """La planche source resserrée `zoom` fois autour du volume."""
    im = Image.open(source).convert('RGB')
    a = np.asarray(im, np.float32)
    # le volume : la tache la plus cyan au centre de la cuve (le socle, plus
    # bas, est plus lumineux mais plus blanc)
    cyan = a[..., 1] + a[..., 2] - a[..., 0]
    y0, y1, x0, x1 = 400, 560, 700, 900
    zone = cyan[y0:y1, x0:x1]
    ys, xs = np.where(zone > np.percentile(zone, 97))
    cx, cy = xs.mean() + x0, ys.mean() + y0
    w, h = im.width / zoom, im.height / zoom
    boite = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    out = im.resize((W, H), Image.LANCZOS, box=boite)
    return out.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))


def main():
    dossier = Path(sys.argv[1] if len(sys.argv) > 1 else 'public/assets/cine')
    planches = {
        'noir': grain((3, 4, 6), 1.2),
        'blanc': grain((0xEA, 0xF6, 0xFA), 1.5),
        'volume-1': recadre(dossier / 'ouverture-1.webp', 2.0),
        'volume-2': recadre(dossier / 'ouverture-1.webp', 3.2),
    }
    for nom, im in planches.items():
        sortie = dossier / f'{nom}.webp'
        im.save(sortie, 'WEBP', quality=84, method=6)
        print('écrit', sortie)


if __name__ == '__main__':
    main()
