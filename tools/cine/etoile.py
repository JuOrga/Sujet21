"""La planche « l'étoile errante » de l'ouverture (plans 3 et 4) : HD 7521,
seule dans le noir, avec l'arc de choc qu'elle pousse devant elle.

Pourquoi ce script : le 05/12, le concepteur a voulu que l'ouverture
présente l'étoile avant sa mort (« Voici HD 7521, une étoile errante comme
il en existe partout dans l'univers. / À une différence près, / Elle est
venue mourir à une année-lumière de notre berceau. »), et qu'elle se monte
sans qu'il fournisse d'image.

Ce qui dit « errante » sans un mot : une étoile qui file à travers le gaz
entre les étoiles le comprime devant elle en un arc lumineux (un arc de
choc, comme celui de Zeta Ophiuchi), et laisse derrière elle un sillage
pâle. L'arc est à gauche, l'étoile file vers la gauche. Elle est bleue et
écrasante : une étoile massive, de celles qui finissent en supernova.

Tout est calculé à la main (numpy), d'une graine fixe : l'image est la même
à chaque fois. 2560 × 1440 : le concepteur trouvait les planches floues à
1600 (05/12). Le bas de l'image reste noir, c'est la bande des sous-titres.

    python3 tools/cine/etoile.py public/assets/cine/etoile.webp
"""

import sys

import numpy as np
from PIL import Image

L, H = 2560, 1440
alea = np.random.default_rng(7521)
yy, xx = np.mgrid[0:H, 0:L].astype(np.float32)


def bruit(echelle: float, octaves: int = 6, persistance: float = 0.55) -> np.ndarray:
    """Un bruit fractal : des grilles aléatoires agrandies et sommées."""
    total = np.zeros((H, L), np.float32)
    amp, somme = 1.0, 0.0
    for o in range(octaves):
        n = max(2, int(echelle * 2**o))
        g = alea.random((max(2, n * H // L), n)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((L, H), Image.BICUBIC)
        total += amp * (np.asarray(im, np.float32) / 255)
        somme += amp
        amp *= persistance
    total /= somme
    # étiré sur 0..1 : la somme d'octaves reste collée à 0,5, et les
    # filaments ne se voyaient pas (premier rendu : un arc lisse, dessiné)
    bas, haut = np.percentile(total, (1, 99))
    return np.clip((total - bas) / (haut - bas), 0, 1)


img = np.zeros((H, L, 3), np.float32)

# ---- le fond : une bande de Voie lactée en biais, poussière sombre au
# milieu, et une brume bleu nuit et violette : l'espace entre les étoiles
# n'est pas vide, c'est ce gaz que l'étoile pousse devant elle
diag = (xx * 0.42 - yy + 0.10 * H) / H  # 0 sur l'axe de la bande
bande = np.exp(-(diag**2) / (2 * 0.16**2))
nuages = bruit(2.5, 7, 0.6)
poussiere = np.clip(bruit(6, 6, 0.6) * 1.4 - 0.55, 0, 1)
voie = bande * (0.25 + 0.75 * nuages**1.5) * (1 - 0.85 * poussiere * bande)
img += voie[..., None] * np.array([0.085, 0.075, 0.10])
neb = bruit(3) ** 3
neb2 = bruit(5) ** 3.5
img += neb[..., None] * np.array([0.03, 0.045, 0.10]) + neb2[..., None] * np.array([0.07, 0.025, 0.08])

# ---- le champ d'étoiles : beaucoup de petites, peu de brillantes
N = 9000
sx = alea.random(N) * L
sy = alea.random(N) * H
# deux fois plus serrées dans la bande de la Voie lactée
dans_bande = np.exp(-(((sx * 0.42 - sy + 0.10 * H) / H) ** 2) / (2 * 0.16**2))
garde = alea.random(N) < 0.35 + 0.65 * dans_bande
sx, sy = sx[garde], sy[garde]
N = len(sx)
eclat = alea.pareto(2.2, N) * 0.05 + 0.02
temperatures = alea.choice(
    [(0.70, 0.80, 1.00), (0.95, 0.96, 1.00), (1.00, 0.95, 0.85), (1.00, 0.82, 0.62), (1.00, 0.70, 0.50)],
    size=N,
    p=[0.18, 0.37, 0.25, 0.14, 0.06],
)
for x, y, e, c in zip(sx, sy, eclat, temperatures):
    r = int(3 + min(e, 1.5) * 10)
    x0, x1, y0, y1 = max(0, int(x) - r), min(L, int(x) + r + 1), max(0, int(y) - r), min(H, int(y) + r + 1)
    d2 = (xx[y0:y1, x0:x1] - x) ** 2 + (yy[y0:y1, x0:x1] - y) ** 2
    s = 0.7 + min(e, 1.0) * 0.6
    tache = e * np.exp(-d2 / (2 * s * s)) + 0.08 * e * np.exp(-d2 / (2 * (4 * s) ** 2))
    img[y0:y1, x0:x1] += tache[..., None] * np.array(c)

# ---- HD 7521 : en haut, un peu à droite du centre, loin de la bande des
# sous-titres ; elle file vers la gauche
EX, EY = 0.56 * L, 0.40 * H
dx, dy = xx - EX, yy - EY
d2 = dx * dx + dy * dy
coeur = np.exp(-d2 / (2 * 7.0**2)) * 6.0
halo = np.exp(-d2 / (2 * 26.0**2)) * 1.1 + np.exp(-d2 / (2 * 85.0**2)) * 0.32 + np.exp(-d2 / (2 * 260.0**2)) * 0.07
img += coeur[..., None] * np.array([1.0, 1.0, 1.0]) + halo[..., None] * np.array([0.55, 0.72, 1.0])
# quatre aigrettes fines, très discrètes : l'œil y lit une étoile, pas une lampe
for ang in (0.0, np.pi / 2):
    u = dx * np.cos(ang) + dy * np.sin(ang)
    v = -dx * np.sin(ang) + dy * np.cos(ang)
    aigrette = np.exp(-(v**2) / (2 * 1.6**2)) * np.exp(-np.abs(u) / 95.0) * 0.45
    img += aigrette[..., None] * np.array([0.7, 0.82, 1.0])

# ---- l'arc de choc : une parabole devant elle (à gauche), ouverte vers la
# droite. Le gaz comprimé luit en rouge (hydrogène) sur le bord, un peu
# vert-bleu en dedans (oxygène), effiloché, en plusieurs feuillets
R0 = 270.0  # distance de l'apex à l'étoile
K = 0.0032  # ouverture de la parabole : les ailes repartent vite en arrière
ax = -dx  # vers l'avant (la gauche)
gauchi = (bruit(5, 5) - 0.5) * 70 + (bruit(14, 4) - 0.5) * 22  # le bord ondule
dist = ax - (R0 - K * dy * dy) + gauchi
filaments = bruit(16, 5, 0.65)
voile = bruit(4, 4)
aile = np.exp(-np.abs(dy) / 330)  # l'éclat se concentre à l'apex
arc = np.zeros((H, L), np.float32)
for decalage, largeur, poids in ((0, 9, 1.0), (-26, 16, 0.55), (22, 7, 0.35), (-60, 30, 0.25)):
    e = largeur * (1 + 1.4 * np.clip(np.abs(dy) / 420, 0, 1))
    arc += poids * np.exp(-((dist - decalage) ** 2) / (2 * e**2))
arc *= aile * (0.25 + 1.3 * filaments**2)
# l'intérieur de l'arc, diffus, entre le bord et l'étoile
dedans = np.clip(-dist / 200, 0, 1) * np.clip(1 + dist / 420, 0, 1) * aile * (0.3 + voile) * 0.22
arc *= (np.clip(ax + 450, 0, 520) / 520) ** 1.5  # les ailes s'éteignent en arrière, sans bord net
dedans *= np.clip(ax + 150, 0, 150) / 150
img += arc[..., None] * np.array([1.0, 0.24, 0.17]) * 0.85
img += (arc * 0.25)[..., None] * np.array([1.0, 0.55, 0.45])
img += dedans[..., None] * np.array([0.10, 0.30, 0.32])

# ---- le sillage : une traîne pâle, derrière elle (à droite), qui s'efface
arriere = np.clip(dx, 0, None)
sillage = np.exp(-(dy**2) / (2 * (40 + arriere * 0.12) ** 2)) * np.exp(-arriere / 700) * (arriere > 0) * 0.10
img += (sillage * (0.5 + voile))[..., None] * np.array([0.35, 0.45, 0.75])

# ---- la bande des sous-titres reste noire : on assombrit doucement le bas
bas = np.clip((yy - 0.70 * H) / (0.22 * H), 0, 1) ** 1.5
img *= (1 - 0.75 * bas)[..., None]

# ---- tonalité : une courbe douce, pour que le cœur sature sans brûler le reste
img = 1 - np.exp(-img * 1.6)
img = img ** (1 / 1.1)
# un grain fin, sans quoi les dégradés se découpent en bandes une fois compressés
img += (alea.random((H, L, 1)).astype(np.float32) - 0.5) / 255 * 2.5

sortie = sys.argv[1] if len(sys.argv) > 1 else 'etoile.webp'
Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(sortie, 'WEBP', quality=88, method=6)
print('écrit', sortie)
