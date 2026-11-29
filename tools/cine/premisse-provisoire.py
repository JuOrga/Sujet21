"""Les planches PROVISOIRES de la prémisse (l'ouverture, lore M5).

Pourquoi ce script : l'ouverture doit raconter la supernova, le second
soleil, le front, la fusion, le bouclier et la station AVANT la cuve, et
les vraies planches reviennent au concepteur (docs/ouverture.md dit
lesquelles). En attendant, le montage doit pouvoir se jouer et se régler :
ces six images, dessinées au calcul (numpy seul, aucun générateur), tiennent
la place, au bon format (1600×900, marges de 5 %, aucun texte). Une vraie
planche déposée sous le même nom les remplace sans toucher au code.

    python3 tools/cine/premisse-provisoire.py public/assets/cine

Une planche déjà présente n'est PAS réécrite (sauf `--ecrase`) : depuis le
29/11, les planches 1 à 5 sont les vraies, livrées par le concepteur, et
relancer le script ne doit pas les remplacer par leur brouillon.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

W, H = 1600, 900
RNG = np.random.default_rng(21)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def bruit(echelle, octaves=4, graine=0):
    """Un bruit de valeur lissé (somme d'octaves), dans [0, 1]."""
    rng = np.random.default_rng(graine)
    out = np.zeros((H, W), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        gh = max(2, int(H / echelle * 2**o)) + 2
        gw = max(2, int(W / echelle * 2**o)) + 2
        g = rng.random((gh, gw)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        out += amp * np.asarray(im, np.float32) / 255
        tot += amp
        amp *= 0.5
    return out / tot


def etoiles(img, n=1400, force=1.0):
    ys = RNG.integers(0, H, n)
    xs = RNG.integers(0, W, n)
    v = (RNG.random(n) ** 3 * 0.9 + 0.1) * force
    for y, x, a in zip(ys, xs, v):
        img[y, x] = np.maximum(img[y, x], [a * 0.9, a * 0.95, a])
    return img


def lueur(img, cx, cy, rayon, couleur, force=1.0, expo=2.0):
    d = np.hypot(XX - cx, YY - cy) / rayon
    g = force / (1 + d**expo)
    img += g[..., None] * np.array(couleur, np.float32)
    return img


def disque(cx, cy, r, flou=1.5):
    d = np.hypot(XX - cx, YY - cy)
    return np.clip((r - d) / flou, 0, 1)


def terre(img, cx, cy, r, soleil=(-1.0, -0.2), villes=True, graine=3):
    """Une Terre schématique : océans, continents au bruit, terminateur,
    lumières des villes côté nuit, et le liseré de l'atmosphère."""
    nx = (XX - cx) / r
    ny = (YY - cy) / r
    rr = nx**2 + ny**2
    dedans = rr < 1
    nz = np.sqrt(np.clip(1 - rr, 0, 1))
    sx, sy = soleil
    sz = 0.35
    n = np.sqrt(sx * sx + sy * sy + sz * sz)
    jour = np.clip((nx * sx + ny * sy + nz * sz) / n, 0, 1)
    # continents : un bruit, plaqué « sur la sphère » par une compression au bord
    u = cx + nx / (0.35 + 0.65 * nz) * r * 0.7
    v = cy + ny / (0.35 + 0.65 * nz) * r * 0.7
    b = bruit(260, 5, graine)
    ui = np.clip(u, 0, W - 1).astype(int)
    vi = np.clip(v, 0, H - 1).astype(int)
    terres = (b[vi, ui] > 0.56).astype(np.float32)
    nuages = np.clip((bruit(120, 5, graine + 7)[vi, ui] - 0.55) * 3, 0, 1)
    ocean = np.array([0.05, 0.16, 0.34])
    sol = np.array([0.20, 0.24, 0.14])
    base = ocean * (1 - terres[..., None]) + sol * terres[..., None]
    base = base * (1 - nuages[..., None] * 0.8) + 0.85 * nuages[..., None]
    col = base * (jour[..., None] ** 0.8)
    if villes:
        nuit = np.clip(1 - jour * 6, 0, 1)
        grains = (RNG.random((H, W)) > 0.985) * terres * (b[vi, ui] > 0.6)
        col += (grains * nuit)[..., None] * np.array([1.0, 0.75, 0.35]) * 0.8
    m = dedans[..., None]
    img[:] = np.where(m, col * disque(cx, cy, r)[..., None] + img * (1 - disque(cx, cy, r)[..., None]), img)
    # l'atmosphère : un liseré bleu, plus fort côté jour
    d = np.hypot(XX - cx, YY - cy)
    bord = np.exp(-((d - r) / (r * 0.025)) ** 2)
    cote = np.clip((nx * sx + ny * sy) / np.hypot(sx, sy) * 0.8 + 0.4, 0.08, 1)
    img += (bord * cote)[..., None] * np.array([0.25, 0.5, 1.0]) * 0.9
    return img


def finit(img, chemin):
    img = np.clip(img, 0, 1)
    img = img ** (1 / 1.1)
    Image.fromarray((img * 255).astype(np.uint8)).save(chemin, 'WEBP', quality=84)
    print(chemin, f"luminance {img.mean():.3f}")


def p1_terre():
    """La Terre, calme, avant tout : côté nuit et ses villes."""
    img = etoiles(np.zeros((H, W, 3), np.float32))
    terre(img, 1020, 480, 380, soleil=(-1.0, -0.5))
    return img


def p2_flash():
    """Deux soleils au-dessus d'un horizon : le seul endroit du jeu où le
    second soleil apparaît (bible §1)."""
    t = YY / H
    ciel = np.stack([0.10 + 0.25 * t, 0.12 + 0.22 * t, 0.22 + 0.18 * t], -1).astype(np.float32)
    img = ciel.copy()
    lueur(img, 360, 610, 60, (1.0, 0.65, 0.35), 0.8)  # le Soleil, bas, chaud
    img += disque(360, 610, 18)[..., None] * np.array([1.0, 0.85, 0.6])
    lueur(img, 1080, 250, 120, (0.75, 0.85, 1.0), 1.6, 1.6)  # le second, blanc-bleu
    img += disque(1080, 250, 26)[..., None] * 1.2
    # les rais du second soleil
    ang = np.arctan2(YY - 250, XX - 1080)
    d = np.hypot(XX - 1080, YY - 250)
    rais = (np.cos(ang * 6) ** 60) * np.exp(-d / 300) * 0.6
    img += rais[..., None] * np.array([0.6, 0.7, 0.9])
    # l'horizon : des collines et une ville en silhouette
    b = bruit(400, 3, 11)[0]
    crete = 700 - 60 * b - 25 * np.sin(np.arange(W) / 90)
    tours = np.zeros(W)
    x = 820
    while x < 1500:
        larg = RNG.integers(18, 50)
        tours[x:x + larg] = RNG.integers(20, 110)
        x += larg + RNG.integers(2, 14)
    crete = crete - tours
    sol = YY > crete[None, :]
    img[sol] = np.array([0.025, 0.03, 0.045])
    return img


def p3_front():
    """Le front : une coquille mince et dense, immense ; la Terre, un point."""
    img = etoiles(np.zeros((H, W, 3), np.float32), 1800)
    cx, cy, R = -500, 450, 1500
    d = np.hypot(XX - cx, YY - cy)
    n = bruit(90, 5, 5)
    coque = np.exp(-((d - R - 80 * (n - 0.5)) / 26) ** 2)
    voile = np.exp(-np.clip(R - d, 0, None) / 260) * (d < R) * 0.35 * n
    img += (coque * (0.6 + 0.8 * n))[..., None] * np.array([0.55, 0.45, 0.95])
    img += voile[..., None] * np.array([0.35, 0.25, 0.6])
    terre(img, 1360, 470, 16, soleil=(-1, 0), villes=False, graine=9)
    lueur(img, 1360, 470, 10, (0.4, 0.6, 1.0), 0.3)
    return img


def p4_tokamak():
    """La fusion : l'anneau de plasma d'un tokamak dans sa halle."""
    img = np.zeros((H, W, 3), np.float32) + np.array([0.02, 0.025, 0.035])
    cx, cy, a, b = 800, 470, 560, 170
    # l'anneau en perspective : distance à une ellipse, approchée
    e = np.hypot((XX - cx) / a, (YY - cy) / b)
    anneau = np.exp(-((e - 1) / 0.07) ** 2)
    avant = (YY > cy).astype(np.float32) * 0.5 + 0.5
    n = bruit(60, 4, 2)
    img += (anneau * avant * (0.6 + 0.6 * n))[..., None] * np.array([1.0, 0.35, 0.85])
    img += (np.exp(-((e - 1) / 0.25) ** 2) * 0.25)[..., None] * np.array([0.8, 0.3, 0.9])
    # les bobines : des arceaux sombres réguliers devant l'anneau
    for k in range(18):
        th = k / 18 * 2 * np.pi
        x0 = cx + a * np.cos(th)
        y0 = cy + b * np.sin(th)
        arceau = (np.abs(XX - x0) < 10) & (np.abs(YY - y0) < 70)
        if np.sin(th) > -0.2:
            img[arceau] = img[arceau] * 0.15 + np.array([0.05, 0.05, 0.07])
    # le sol de la halle
    img[YY > 760] = img[YY > 760] * 0.3 + np.array([0.03, 0.03, 0.04])
    return img


def p5_bouclier():
    """Le bouclier : un maillage de plasma tendu autour de la Terre."""
    img = etoiles(np.zeros((H, W, 3), np.float32))
    cx, cy, r = 800, 450, 300
    terre(img, cx, cy, r, soleil=(-1.0, -0.3))
    R = r * 1.22
    nx, ny = (XX - cx) / R, (YY - cy) / R
    rr = nx**2 + ny**2
    nz = np.sqrt(np.clip(1 - rr, 0, 1))
    lat = np.arcsin(np.clip(ny, -1, 1))
    lon = np.arctan2(nx, nz)
    pas = np.pi / 12
    fil = (np.abs(((lat / pas + 0.5) % 1) - 0.5) < 0.05) | (np.abs(((lon / pas + 0.5) % 1) - 0.5) < 0.05 * (1 / np.maximum(np.cos(lat), 0.2)))
    maille = fil * (rr < 1) * (0.35 + 0.65 * nz)
    halo = np.exp(-((np.sqrt(rr) - 1) / 0.02) ** 2)
    img += (maille * 0.9)[..., None] * np.array([0.55, 0.4, 1.0])
    img += (halo * 0.8)[..., None] * np.array([0.6, 0.45, 1.0])
    return img


def p6_station():
    """La station en orbite de la Terre, et le télescope qui n'est pas amarré."""
    img = etoiles(np.zeros((H, W, 3), np.float32))
    terre(img, 800, 2350, 1700, soleil=(-0.6, -1.0), graine=4)
    acier = np.array([0.30, 0.32, 0.36])
    def rect(x0, y0, x1, y1, c=acier):
        m = (XX >= x0) & (XX <= x1) & (YY >= y0) & (YY <= y1)
        img[m] = c
    # l'arc de coque à gauche (le croissant de la carte)
    d1 = np.hypot(XX - 420, YY - 380)
    d2 = np.hypot(XX - 470, YY - 380)
    arc = (d1 < 170) & (d2 > 150) & (XX < 470)
    img[arc] = acier * 1.1
    # la poutre et les modules
    rect(430, 372, 1150, 388)
    for x in (620, 760, 900):
        for y in (300, 380, 460):
            img[disque(x, y, 34) > 0.5] = acier
        rect(x - 6, 300, x + 6, 460)
    img[disque(1040, 380, 46) > 0.5] = acier * 1.15
    # l'Observatoire, sa coupole vide : le télescope n'y est pas
    img[disque(1170, 380, 60) > 0.5] = acier
    img[disque(1170, 352, 34) > 0.5] = np.array([0.08, 0.12, 0.18])
    # le télescope, à l'écart, de biais
    th = np.deg2rad(-18)
    u = (XX - 1350) * np.cos(th) + (YY - 230) * np.sin(th)
    v = -(XX - 1350) * np.sin(th) + (YY - 230) * np.cos(th)
    tube = (np.abs(u) < 90) & (np.abs(v) < 22)
    img[tube] = acier * 0.95
    lueur(img, 1260, 258, 8, (1.0, 0.3, 0.2), 0.6)  # un feu d'alerte
    # le mât solaire
    rect(1225, 375, 1300, 385)
    for k in range(4):
        rect(1300 + k * 0, 300 + k * 0, 1304, 470)
    rect(1310, 300, 1330, 470, np.array([0.12, 0.16, 0.28]))
    return img


PLANCHES = [
    ('premisse-1.webp', p1_terre),
    ('premisse-2.webp', p2_flash),
    ('premisse-3.webp', p3_front),
    ('premisse-4.webp', p4_tokamak),
    ('premisse-5.webp', p5_bouclier),
    ('premisse-6.webp', p6_station),
]

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ecrase = '--ecrase' in sys.argv
    sortie = Path(args[0] if args else 'public/assets/cine')
    for nom, f in PLANCHES:
        if (sortie / nom).exists() and not ecrase:
            print(sortie / nom, 'déjà là, gardée')
            continue
        finit(f(), sortie / nom)
