"""LES SCÈNES DE LA SERRE EN PLANCHES — assemble les séquences rendues par
tools/images/blender/serre_scenes.py en une planche WebP par séquence, et sa
fiche JSON, dans public/assets/serre-scenes/.

Chaque image est rognée au plus juste de ce que la séquence entière occupe
(une seule boîte pour toutes : l'origine ne saute pas d'une image à
l'autre), puis rangée en grille. La fiche dit où tombe l'ORIGINE de la scène
(les pieds du personnage, le chariot du bras, le drone) dans une case, et
l'échelle : le jeu pose la case dans le monde par ce point.

    python3 tools/images/serre_scenes_atlas.py <dossier des séquences> [qualité]
"""
import json, math, os, sys
from PIL import Image

SORTIE = 'public/assets/serre-scenes'


def assemble(dossier, nom, qualite=82):
    cadre = json.load(open(os.path.join(dossier, nom, 'cadre.json')))
    fichiers = sorted(f for f in os.listdir(os.path.join(dossier, nom)) if f.endswith('.png'))
    ims = [Image.open(os.path.join(dossier, nom, f)).convert('RGBA') for f in fichiers]
    W, H = ims[0].size
    boite = None
    for im in ims:
        b = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
        if b:
            boite = b if boite is None else (min(boite[0], b[0]), min(boite[1], b[1]), max(boite[2], b[2]), max(boite[3], b[3]))
    x0, y0, x1, y1 = boite
    # une marge d'un pixel : le filtrage du jeu ne mord pas la case voisine
    x0, y0, x1, y1 = max(0, x0 - 1), max(0, y0 - 1), min(W, x1 + 1), min(H, y1 + 1)
    l, h = x1 - x0, y1 - y0
    n = len(ims)
    # la grille la plus carrée, sous 4096 px de côté
    cols = max(1, min(n, math.ceil(math.sqrt(n * h / l))))
    while cols * l > 4096:
        cols -= 1
    rangs = math.ceil(n / cols)
    planche = Image.new('RGBA', (cols * l, rangs * h), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        planche.paste(im.crop((x0, y0, x1, y1)), ((i % cols) * l, (i // cols) * h))
    os.makedirs(SORTIE, exist_ok=True)
    planche.save(os.path.join(SORTIE, f'{nom}.webp'), 'WEBP', quality=qualite, alpha_quality=90, method=6)
    px = cadre['pxParSalle']
    # l'origine de la scène dans l'image entière, puis dans la case rognée
    ox = W / 2 - cadre['cx'] * px
    oy = H / 2 + cadre['cz'] * px
    fiche = {'images': n, 'colonnes': cols, 'l': l, 'h': h, 'origine': [round(ox - x0, 2), round(oy - y0, 2)], 'pxParSalle': px}
    json.dump(fiche, open(os.path.join(SORTIE, f'{nom}.json'), 'w'))
    taille = os.path.getsize(os.path.join(SORTIE, f'{nom}.webp'))
    print(nom, f'{n} images de {l} × {h}', f'planche {cols * l} × {rangs * h}', f'{taille // 1024} ko')


if __name__ == '__main__':
    dossier = sys.argv[1]
    q = int(sys.argv[2]) if len(sys.argv) > 2 else 82
    for nom in sorted(os.listdir(dossier)):
        if os.path.exists(os.path.join(dossier, nom, 'cadre.json')):
            assemble(dossier, nom, q)
