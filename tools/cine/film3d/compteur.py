"""Quelle face du compte à rebours l'écran géant montre à l'instant t."""
import functools
import os
from PIL import Image

DOSSIER = os.environ.get('FILM_COMPTEUR', '/tmp/film3d/compteur')


@functools.lru_cache(maxsize=80)
def _face(nom):
    return Image.open(os.path.join(DOSSIER, nom + '.png')).convert('RGB')


def image(t):
    if t < 93.72:
        return _face('a')
    if t < 97.5:
        return _face('d%02d' % min(66, max(0, round((t - 93.72) * 24))))
    return _face('b')
