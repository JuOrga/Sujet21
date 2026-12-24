"""Une planche d'essai : quelques instants d'un ou plusieurs plans, côte à côte.
   python essai.py sortie.jpg t1 t2 … [--n 2] [--l 960] [--plan nom]"""
import sys, time, argparse
from PIL import Image
import film
a = argparse.ArgumentParser(); a.add_argument('sortie'); a.add_argument('t', nargs='+', type=float)
a.add_argument('--n', type=int, default=2); a.add_argument('--l', type=int, default=960); a.add_argument('--col', type=int, default=2)
a.add_argument('--plan')
o = a.parse_args(); H = round(o.l * 800 / 1920 / 2) * 2
m = film.Moteur(o.l, H); ims = []
for t in o.t:
    d = time.time(); im = film.rend(m, t, o.n, o.plan); ims.append(Image.fromarray(im)); print(f'{t:7.2f}  {time.time()-d:5.2f} s', flush=True)
c = min(o.col, len(ims)); f = Image.new('RGB', (o.l * c, H * ((len(ims) + c - 1) // c)))
for i, im in enumerate(ims): f.paste(im, (i % c * o.l, i // c * H))
f.save(o.sortie, quality=92)
