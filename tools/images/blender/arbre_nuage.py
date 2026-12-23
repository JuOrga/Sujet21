"""LA VAPEUR du bassin : des volutes qui montent, éclairées d'en haut à gauche. Sort nuage.png (1200 × 1000)."""
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from PIL import Image
W, H = 1200, 1000
rng = np.random.default_rng(21)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def lisse(s, g):
    n = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), s, mode='wrap'); n -= n.min(); return n / n.max()
def bulles(taille, dx, dy):
    """des boules serrées : 1 au centre d'une bulle, 0 entre deux"""
    n = int(W * H / taille**2 * 1.3); p = rng.random((n, 2)) * [W + 200, H + 200] - 100
    d, _ = cKDTree(p).query(np.stack([(xx + dx).ravel(), (yy + dy).ravel()], 1), k=3, workers=-1)
    k = 6 / taille; s = -np.log(np.exp(-k * d).sum(1)) / k
    return np.clip(1 - (s.reshape(H, W) + taille * .18) / (taille * .8), 0, 1) ** .8
wx = (lisse(60, 0) - .5) * 90 + (lisse(18, 0) - .5) * 26; wy = (lisse(60, 0) - .5) * 90 + (lisse(18, 0) - .5) * 26
b = .50 * bulles(190, wx, wy) + .27 * bulles(88, wx, wy) + .15 * bulles(40, wx, wy) + .08 * bulles(19, wx * .6, wy * .6)
large = lisse(95, 0); large = (large - large.mean()) / large.std()
h = gaussian_filter(b + .07 * large, 2.0)
dens = np.clip((h - .10) / .42, 0, 1); dens = dens * dens * (3 - 2 * dens)
# l'éclairement : la pente face à la lampe, à trois échelles, et l'ombre portée des volutes d'à côté
lum = 0
for s, k in ((3, 5), (9, 12), (26, 26)):
    g = gaussian_filter(h, s); gy, gx = np.gradient(g); lum = lum + (gx * .6 + gy * .8) * k * 1.7
omb = gaussian_filter(h, 22); omb = map_coordinates(omb, [yy - 34, xx - 26], order=1, mode='nearest') - omb
lum = np.clip(.40 + lum - omb * .9, 0, 1)
fond, ombre, corps, clair = (np.array(c, np.float32) / 255 for c in ((34, 27, 27), (64, 51, 47), (142, 118, 100), (246, 228, 204)))
t = lum[..., None]
nue = np.where(t < .5, ombre + (corps - ombre) * t * 2, corps + (clair - corps) * (t - .5) * 2)
c = fond + (nue - fond) * dens[..., None] * .92
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save('/tmp/arbre/nuage.png')
