"""LES PLANCHES DE L'ARBRE DES MÉMOIRES — des rendus de
tools/images/blender/arbre.py aux images livrées dans public/assets/arbre/.

    python3 tools/images/arbre_planches.py /tmp/arbre/rendus

Trois gestes, dans l'ordre :

1. LE HALO. Cycles ne fait pas baver la lumière : un émail qui luit sort net
   comme une gommette. On ajoute ici ce que l'œil attend d'une lumière — les
   parties claires, floutées, reposées par-dessus.
2. LA PLANCHE. Les alvéoles (4 formes × éteinte/pleine × ordinaire/maître), le
   verre voilé et le cadenas tiennent dans une seule image, en cases de 320 px :
   une requête au lieu de dix-neuf. L'ordre des cases est écrit dans
   src/arbre/planche.ts, que ce script régénère — l'écran ne devine rien.
3. LE POIDS. WebP, qualité 90 ; le plateau est ramené à 1600 px (il couvre au
   plus ~1000 px d'écran, 2000 sur un écran à double densité).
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


def main(rendus):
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

    # --- le plateau, le cœur, le cadre
    plateau = halo(ouvre('plateau'), seuil=135, force=1.0).resize((1600, 1600), Image.LANCZOS)
    plateau.save(os.path.join(LIVRE, 'plateau.webp'), quality=88, method=6)
    halo(ouvre('coeur'), seuil=150, rayon=10, force=0.5).save(os.path.join(LIVRE, 'coeur.webp'), quality=90, method=6)
    ouvre('cadre').save(os.path.join(LIVRE, 'cadre.webp'), quality=92, method=6)
    # le pupitre est un fond : opaque, large, et il n'a pas besoin de finesse (tout l'écran
    # est posé dessus) — 1600 px en qualité 72 suffisent
    pupitre = ouvre('pupitre').convert('RGB')
    pupitre.resize((1600, 1600 * pupitre.height // pupitre.width), Image.LANCZOS).save(os.path.join(LIVRE, 'pupitre.webp'), quality=72, method=6)

    # --- l'ordre des cases, pour l'écran
    ts = [
        "// GÉNÉRÉ par tools/images/arbre_planches.py — ne pas retoucher à la main.",
        "// Où trouver chaque sprite dans /assets/arbre/alveoles.webp (cases de %d px)." % CASE,
        '',
        f'export const CASE_PLANCHE = {CASE}',
        f'export const LARGEUR_PLANCHE = {planche.width}',
        f'export const HAUTEUR_PLANCHE = {planche.height}',
        '',
        '/** nom du sprite → [colonne, ligne] */',
        'export const CASES_PLANCHE: Record<string, readonly [number, number]> = {',
    ]
    for i, nom in enumerate(noms):
        ts.append(f"  '{nom}': [{i % COLONNES}, {i // COLONNES}],")
    ts += ['}', '']
    with open(os.path.join(RACINE, 'src', 'arbre', 'planche.ts'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(ts))
    for n in sorted(os.listdir(LIVRE)):
        print(f'{n:18s} {os.path.getsize(os.path.join(LIVRE, n)) // 1024:5d} Ko')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '/tmp/arbre/rendus')
