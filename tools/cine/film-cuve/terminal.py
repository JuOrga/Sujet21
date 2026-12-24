"""Le seul texte du film : ce que la station écrit pour elle-même."""

from chemins import FILM
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

L = [
    (0.5, "AMARRAGE INTERROMPU — MODE SURVIE"),
    (1.75, "FUITE SIGNALÉE — MODULE MÉDUSE"),
    (2.95, "VOLUME RÉCUPÉRÉ : 100 %"),
    (4.35, "REMISE EN CUVE"),
]
CAD = 0.030


def frappes():
    return [(t + i * CAD, c) for t, s in L for i, c in enumerate(s)]


def image(t, W=1920, H=804, fin=6.6):
    S = 1
    f = ImageFont.truetype(FILM + "/tex/plex.ttf", 40)
    im = Image.new("L", (W, H))
    d = ImageDraw.Draw(im)
    x0 = 500
    y0 = H // 2 - 125
    for k, (a, s) in enumerate(L):
        n = int(np.clip((t - a) / CAD + 1, 0, len(s))) if t >= a else 0
        v = 235 if k == 3 else 175
        d.text((x0, y0 + k * 70), s[:n], v, f)
        suiv = L[k + 1][0] if k < 3 else 99
        if a - 0.35 <= t < suiv - 0.35 and (n < len(s) or int(t * 2.4) % 2 == 0):
            w = d.textlength(s[:n], font=f)
            d.rectangle((x0 + w + 4, y0 + k * 70 + 7, x0 + w + 26, y0 + k * 70 + 47), v)
    a = np.asarray(im, np.float32) / 255
    a *= np.clip((fin - 0.15 - t) / 0.35, 0, 1)
    x = (a**2.2)[..., None] * np.array([1.0, 0.80, 0.42], np.float32)
    r = 1 - 0.10 * (np.arange(H) % 3 == 0)[:, None, None]
    return (x * r).astype(np.float32)
