"""LES PLANCHES DE L'ARBRE DES MÉMOIRES — des rendus de
tools/images/blender/arbre.py (alvéoles, cadre, pupitre), arbre_phases.py (le
plateau) et arbre_plateaux.py / arbre_noeuds.py (les autres looks) aux images livrées dans public/assets/arbre/.

    python3 tools/images/arbre_planches.py /tmp/arbre/rendus /tmp/arbre

Le second dossier est celui des plateaux et des looks ; un rendu absent est
laissé tel qu'il est livré. Trois gestes, dans l'ordre :

1. LE HALO. Cycles ne fait pas baver la lumière : un émail qui luit sort net
   comme une gommette. On ajoute ici ce que l'œil attend d'une lumière — les
   parties claires, floutées, reposées par-dessus.
2. LA PLANCHE. Les alvéoles (4 formes × éteinte/pleine × ordinaire/maître), le
   verre voilé et le cadenas tiennent dans une seule image, en cases de 320 px :
   une requête au lieu de dix-neuf. L'ordre des cases est écrit dans
   src/arbre/looks.ts (`caseAlveole`) : les deux se changent ensemble.
3. LE POIDS. WebP ; le plateau est ramené à 1920 px, ceux des autres looks à
   1680 (il couvre ~1100 px d'un écran de 1920).
"""
import os
import sys

from PIL import Image, ImageChops, ImageFilter

CASE = 320
COLONNES = 6
FORMES = ['rond', 'hexagone', 'octogone', 'nuee']
RACINE = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIVRE = os.path.join(RACINE, 'public', 'assets', 'arbre')


def halo(im, seuil=150, rayon=None, force=0.9):
    """Repose par-dessus l'image ses parties claires, floutées."""
    rayon = rayon or im.width / 90
    rvb = im.convert('RGB')
    clair = rvb.point(lambda v: 0 if v < seuil else int((v - seuil) * 255 / (255 - seuil)))
    flou = clair.filter(ImageFilter.GaussianBlur(rayon))
    large = clair.filter(ImageFilter.GaussianBlur(rayon * 3.2))
    lueur = ImageChops.add(flou.point(lambda v: int(v * force)), large.point(lambda v: int(v * force * 0.6)))
    out = ImageChops.screen(rvb, lueur)
    # la lueur déborde de l'objet : elle doit aussi exister dans l'alpha
    alpha = im.getchannel('A')
    alpha = ImageChops.lighter(alpha, lueur.convert('L').point(lambda v: min(255, int(v * 1.6))))
    out.putalpha(alpha)
    return out


def case(im):
    """Centre un rendu dans une case, sans le redimensionner."""
    c = Image.new('RGBA', (CASE, CASE), (0, 0, 0, 0))
    c.alpha_composite(im, ((CASE - im.width) // 2, (CASE - im.height) // 2))
    return c


def main(rendus, phases):
    os.makedirs(LIVRE, exist_ok=True)
    ouvre = lambda nom: Image.open(os.path.join(rendus, nom + '.png')).convert('RGBA')

    # --- la planche des alvéoles
    noms = []
    for forme in FORMES:
        for maitre in ('', '-maitre'):
            for pleine in ('', '-pleine'):
                noms.append(f'alveole-{forme}{maitre}{pleine}')
    noms += ['alveole-voile', 'cadenas']
    lignes = (len(noms) + COLONNES - 1) // COLONNES
    planche = Image.new('RGBA', (COLONNES * CASE, lignes * CASE), (0, 0, 0, 0))
    for i, nom in enumerate(noms):
        im = ouvre(nom)
        if nom.endswith('-pleine'):
            im = halo(im, seuil=120, rayon=7, force=0.55)
        planche.alpha_composite(case(im), ((i % COLONNES) * CASE, (i // COLONNES) * CASE))
    planche.save(os.path.join(LIVRE, 'alveoles.webp'), quality=90, method=6)

    # --- le cadre et le pupitre
    ouvre('cadre').save(os.path.join(LIVRE, 'cadre.webp'), quality=92, method=6)
    # le pupitre est un fond : opaque, large, et il n'a pas besoin de finesse (tout l'écran
    # est posé dessus) — 1600 px en qualité 72 suffisent
    pupitre = ouvre('pupitre').convert('RGB')
    pupitre.resize((1600, 1600 * pupitre.height // pupitre.width), Image.LANCZOS).save(os.path.join(LIVRE, 'pupitre.webp'), quality=72, method=6)

    # --- le plateau de la cuve, puis les autres looks
    livrables = [('plateau', 'plateau', 1920)]
    for look in ('goutte', 'relief', 'planche', 'verrerie'):
        livrables += [(look, f'da-{look}', 1680), (f'n-{look}', f'n-{look}', 1920)]
    for source, nom, large in livrables:
        chemin = os.path.join(phases, source + '.png')
        if not os.path.exists(chemin):
            print('absent, laissé tel quel :', nom)
            continue
        im = Image.open(chemin).convert('RGBA')
        im.resize((large, large * im.height // im.width), Image.LANCZOS).save(os.path.join(LIVRE, nom + '.webp'), quality=88, method=6)

    for n in sorted(os.listdir(LIVRE)):
        print(f'{n:18s} {os.path.getsize(os.path.join(LIVRE, n)) // 1024:5d} Ko')


if __name__ == '__main__':
    main(*(sys.argv[1:3] + ['/tmp/arbre/rendus', '/tmp/arbre'][len(sys.argv) - 1:]))
