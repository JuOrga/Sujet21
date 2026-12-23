"""Textures de base, tuilables, fabriquées au calcul (aucune image extérieure)."""

from chemins import FILM
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

R = np.random.default_rng(21)
N = 2048
T = FILM + "/tex/"


def bruit(n, pente, graine, aniso=(1, 1)):
    r = np.random.default_rng(graine)
    f = np.fft.rfft2(r.standard_normal((n, n)).astype(np.float32))
    ky = np.fft.fftfreq(n)[:, None] * aniso[0]
    kx = np.fft.rfftfreq(n)[None] * aniso[1]
    k = np.sqrt(kx * kx + ky * ky)
    k[0, 0] = 1
    f = f / (k**pente)
    f[0, 0] = 0
    x = np.fft.irfft2(f, (n, n))
    x -= x.mean()
    x /= x.std()
    return x.astype(np.float32)


def s(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


g1 = bruit(N, 1.5, 1)
g2 = bruit(N, 1.1, 2)
g3 = bruit(N, 1.9, 3)
fin = bruit(N, 0.4, 4)
coul = bruit(N, 1.2, 5, (0.12, 1.6))  # coulures verticales
# rayures
ray = np.zeros((N, N), np.uint8)
for i in range(520):
    x, y = R.integers(0, N, 2)
    a = R.normal(0, 0.5) + (np.pi / 2 if R.random() < 0.3 else 0)
    L = int(R.exponential(120) + 12)
    for dx in (-N, 0, N):
        for dy in (-N, 0, N):
            cv2.line(
                ray,
                (int(x + dx), int(y + dy)),
                (int(x + dx + L * np.cos(a)), int(y + dy + L * np.sin(a))),
                int(R.integers(60, 255)),
                1,
                cv2.LINE_AA,
            )
ray = ray.astype(np.float32) / 255
sale = np.clip(0.5 + 0.22 * g1 + 0.12 * g2 + 0.16 * coul, 0, 1)  # crasse 0..1
use = s(g2 * 0.6 + g1 * 0.5 + fin * 0.25, 1.35, 1.75)  # éclats de peinture
use = np.maximum(use, ray * 0.8 * s(g3, -0.6, 1))
rug = np.clip(0.46 + 0.10 * g1 + 0.07 * g2 + 0.05 * fin - 0.10 * ray, 0.12, 0.95)
haut = np.clip(0.5 + 0.05 * g2 + 0.03 * fin - 0.16 * use - 0.10 * ray + 0.05 * g1, 0, 1)
Image.fromarray((np.dstack([sale, use, rug]) * 255).astype(np.uint8)).save(T + "grunge.png")
Image.fromarray((haut * 65535).astype(np.uint16)).save(T + "relief.png")
# givre / buée sur la vitre
b = s(bruit(N, 1.3, 8) * 0.7 + bruit(N, 0.8, 9) * 0.3, -0.2, 1.6)
Image.fromarray((b * 255).astype(np.uint8)).save(T + "buee.png")
# caillebotis (alpha)
c = np.zeros((512, 512), np.uint8)
for i in range(0, 512, 64):
    cv2.rectangle(c, (i, 0), (i + 10, 511), 255, -1)
    cv2.rectangle(c, (0, i), (511, i + 18), 255, -1)
Image.fromarray(c).save(T + "grille.png")
