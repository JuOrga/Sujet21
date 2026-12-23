"""Le montage du film d'ouverture : quel plan, de quand à quand, et comment
il passe au suivant. Les instants sont ceux de la chanson (« A Harmonic
Minor ») et des planches de CINEMATIQUE_ESSAI (src/game/cinematique.ts).

   python film.py rend dossier/ [--de 0] [--a 174] [--n 4]   des morceaux de 2 s
   python film.py assemble dossier/ film.mp4                 le film muet du jeu
"""
import argparse, os, subprocess, sys, time
import numpy as np
from moteur import Moteur, FPS

DUREE = 174.0
# plan, début, passage vers le suivant ('coupe', 'fondu' ou 'noir'), sa durée,
# sous-images par image (les plans calmes ou lourds en demandent moins)
PLANS = [
    ('01-goutte', 0.00, 'fondu', .9, 6),
    ('02-etoile', 7.34, 'coupe', 0, 6),
    ('03-agonie', 14.86, 'coupe', 0, 6),
    ('04-terre-de-nuit', 19.48, 'coupe', 0, 12),
    ('05-deux-soleils', 26.49, 'fondu', .5, 6),
    ('06-ville', 37.66, 'coupe', 0, 6),
    ('07-toits', 46.20, 'fondu', .7, 6),
    ('08-coupole', 51.92, 'fondu', .8, 12),
    ('09-lumiere', 59.03, 'coupe', 0, 12),
    ('09-terre-allumee', 63.29, 'coupe', 0, 12),
    ('09-matiere', 68.95, 'fondu', 1.0, 6),
    ('10-souffle', 80.28, 'noir', .6, 6),
    ('11-rebours', 88.76, 'fondu', .8, 6),
    ('12-un-seul-ciel', 96.44, 'noir', .5, 6),
    ('13-tokamak', 107.52, 'fondu', .8, 6),
    ('14-bouclier', 115.98, 'noir', .5, 12),
    ('11-rebours', 132.26, 'fondu', .6, 6),
    ('15-station', 140.03, 'fondu', .6, 6),
    ('16-volume', 153.0, 'noir', 0, 6),
]


def couches(t):
    """Les plans visibles à l'instant t, leur poids, et la part de noir."""
    i = max(k for k, p in enumerate(PLANS) if p[1] <= t + 1e-6)
    nom, deb, passage, d, n = PLANS[i]
    fin = PLANS[i + 1][1] if i + 1 < len(PLANS) else DUREE
    out, noir = [(nom, 1.)], 0.
    if d and passage == 'fondu' and t > fin - d / 2:
        x = (t - fin + d / 2) / d
        out = [(nom, 1 - x), (PLANS[i + 1][0], x)]
    if d and passage == 'noir' and t > fin - d / 2:
        noir = (t - fin + d / 2) / (d / 2)
    if i:
        _, _, pa, dp, _ = PLANS[i - 1]
        if dp and pa == 'fondu' and t < deb + dp / 2:
            x = (t - deb + dp / 2) / dp
            out = [(PLANS[i - 1][0], 1 - x), (nom, x)]
        if dp and pa == 'noir' and t < deb + dp / 2:
            noir = max(noir, 1 - (t - deb) / (dp / 2))
    # le même plan des deux côtés (le compte à rebours) ne se rend qu'une fois
    if t < .8:
        noir = max(noir, 1 - t / .8)
    if t > DUREE - 1.2:
        noir = max(noir, min(1, (t - DUREE + 1.2) / 1.0))
    return out, min(1, max(0, noir)), n


def blanc(t):
    """Le flash : la lumière de l'étoile arrive (24,46 s), tout est blanc
    juste avant 26,49 s, au plus fort du premier sommet, et le blanc s'ouvre
    sur le second soleil."""
    if 25.85 < t < 26.49:
        return min(1., (t - 25.85) / .5) ** 1.6
    if 26.49 <= t < 27.7:
        return (1 - (t - 26.49) / 1.21) ** 1.7
    return 0.


def rend(m, t, n=None, seul=None):
    cs, noir, nn = couches(t)
    if seul:
        cs, noir = [(seul, 1.)], 0.
    return m.image(cs, t, n or nn, graine=round(t * FPS), noir=noir, blanc=0 if seul else blanc(t))


def ffmpeg(sortie, L, H, crf='10', preset='veryfast'):
    return subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{L}x{H}',
                             '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv',
                             '-c:v', 'libx264', '-preset', preset, '-crf', crf, '-pix_fmt', 'yuv420p',
                             '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', sortie], stdin=subprocess.PIPE)


PAS = 48  # images par morceau : un conteneur qui s'arrête n'en perd qu'un


def morceaux(d, de, a):
    f0, f1 = int(de * FPS) // PAS, -(-int(a * FPS) // PAS)
    return [(k, os.path.join(d, f'm{k:03d}.mp4')) for k in range(f0, f1)]


# Les bornes des planches de CINEMATIQUE_ESSAI : un toucher y saute. Une image
# clé à chacune, sans quoi le lecteur relirait des secondes de film pour y venir.
BORNES = [0, 3.76, 7.34, 14.86, 19.48, 24.46, 26.49, 37.66, 46.20, 51.92, 56.18, 59.03, 68.95, 80.28, 88.76, 93.72,
          96.44, 107.52, 115.98, 125.21, 132.26, 140.03, 148.74, 154.53, 161.38, 166.0]


def assemble(d, sortie, l, debit='2200k'):
    """Le film du jeu : muet (la chanson est jouée par le jeu), deux passes à
    débit tenu, l'en-tête devant pour qu'il démarre avant d'être chargé."""
    ms = [f for _, f in morceaux(d, 0, DUREE)]
    manque = [f for f in ms if not os.path.exists(f)]
    if manque:
        sys.exit(f'il manque {len(manque)} morceaux, dont {manque[0]}')
    liste = os.path.join(d, 'liste.txt')
    open(liste, 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in ms))
    cles = ','.join(f'{b:.3f}' for b in BORNES)
    base = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-an', '-vf', f'scale={l}:-2:flags=lanczos',
            '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-b:v', debit, '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p',
            '-g', '72', '-force_key_frames', cles, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
            '-passlogfile', os.path.join(d, 'passe')]
    subprocess.check_call(base + ['-pass', '1', '-f', 'null', '/dev/null'])
    subprocess.check_call(base + ['-pass', '2', '-movflags', '+faststart', sortie])
    print(sortie, os.path.getsize(sortie) // 1024, 'Ko')


def main():
    a = argparse.ArgumentParser(); a.add_argument('geste'); a.add_argument('dossier'); a.add_argument('sortie', nargs='?')
    a.add_argument('--de', type=float, default=0); a.add_argument('--a', type=float, default=DUREE)
    a.add_argument('--n', type=int); a.add_argument('--l', type=int, default=1920); a.add_argument('--budget', type=float, default=1e9)
    o = a.parse_args(); os.makedirs(o.dossier, exist_ok=True)
    if o.geste == 'rend':
        t0 = time.time(); m = None
        for k, f in morceaux(o.dossier, o.de, o.a):
            if os.path.exists(f):
                continue
            if time.time() - t0 > o.budget:
                print('budget atteint, relancer pour la suite'); return
            H = round(o.l * 800 / 1920 / 2) * 2
            m = m or Moteur(o.l, H); d = time.time()
            # deux rendus lancés côte à côte finissent par viser le même morceau : à
            # chacun son brouillon, sans quoi l'un écrit dans le fichier de l'autre
            tmp = f'{f}.{os.getpid()}.tmp.mp4'
            ff = ffmpeg(tmp, o.l, H)
            for i in range(k * PAS, min((k + 1) * PAS, round(DUREE * FPS))):
                ff.stdin.write(rend(m, i / FPS, o.n).tobytes())
            ff.stdin.close(); ff.wait(); os.replace(tmp, f)
            print(f'{k*PAS/FPS:6.1f} s  {(time.time()-d)/PAS:.2f} s/image', flush=True)
        print('fini')
    if o.geste == 'assemble':
        assemble(o.dossier, o.sortie, o.l)


if __name__ == '__main__':
    main()
