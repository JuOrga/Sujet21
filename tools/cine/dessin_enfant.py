"""Le dessin d'enfant aux deux soleils, à plat : la feuille seule, au crayon
de cire. dessin.py la pose ensuite sur un pupitre, dans Blender.

Pourquoi un dessin TRACÉ et pas peint à la main : le concepteur a demandé,
le 05/12, que l'ouverture se monte sans qu'il fournisse d'image. Le crayon
de cire se reconnaît à deux choses, que ce script imite : la cire n'accroche
que les bosses du papier (le grain laisse des trous dans chaque trait), et
la main d'un enfant tremble, déborde et repasse. Tout est tiré d'une graine
fixe : le dessin est le même à chaque fois.

    python3 tools/cine/dessin_enfant.py dessin-feuille.png
"""

import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

L, H = 2400, 1700  # une feuille A4 à l'italienne
alea = np.random.default_rng(2021)


def bruit_lisse(echelle: int) -> np.ndarray:
    petit = alea.random((H // echelle + 2, L // echelle + 2)).astype(np.float32)
    im = Image.fromarray((petit * 255).astype(np.uint8)).resize((L, H), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32) / 255


# le grain du papier : fin (les fibres) et un peu plus large (le pressage)
GRAIN = 0.55 * alea.random((H, L)).astype(np.float32) + 0.45 * bruit_lisse(4)
GRAIN = np.asarray(
    Image.fromarray((GRAIN * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)), dtype=np.float32
) / 255

papier = np.ones((H, L, 3), np.float32) * np.array([0.94, 0.925, 0.88], np.float32)
papier *= (0.97 + 0.03 * GRAIN)[..., None]


def depose(masque: Image.Image, couleur, appui: float = 0.6) -> None:
    """La cire sur le papier : le trait n'accroche que là où le grain le
    permet (appui fort : presque partout), et les couches se multiplient
    comme le feraient deux crayons passés l'un sur l'autre."""
    m = np.asarray(masque, dtype=np.float32) / 255
    seuil = 1.0 - appui
    prise = np.clip((GRAIN - seuil + 0.18) / 0.36, 0, 1)
    a = (m * prise * 0.92)[..., None]
    c = np.array(couleur, np.float32)
    papier[:] = papier * (1 - a * (1 - c))


def tremble(points, amplitude: float = 5.0, pas: float = 6.0):
    """La main qui tremble : on redécoupe le trait et on le fait dériver
    lentement de part et d'autre."""
    sortie = []
    phase = alea.random(3) * 10
    t = 0.0
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / pas))
        nx, ny = -(y1 - y0), x1 - x0
        d = math.hypot(nx, ny) or 1
        nx, ny = nx / d, ny / d
        for i in range(n):
            u = i / n
            t += 1
            dev = amplitude * (math.sin(t * 0.045 + phase[0]) * 0.6 + math.sin(t * 0.13 + phase[1]) * 0.4)
            sortie.append((x0 + (x1 - x0) * u + nx * dev, y0 + (y1 - y0) * u + ny * dev))
    sortie.append(points[-1])
    return sortie


def trait(points, couleur, largeur: int = 11, appui: float = 0.62, passes: int = 2, amplitude: float = 5.0):
    m = Image.new('L', (L, H), 0)
    d = ImageDraw.Draw(m)
    for _ in range(passes):  # l'enfant repasse sur son trait
        pts = tremble(points, amplitude)
        d.line(pts, fill=255, width=largeur, joint='curve')
    depose(m.filter(ImageFilter.GaussianBlur(1.2)), couleur, appui)


def cercle(cx, cy, r, n: int = 64, tour: float = 1.08):
    """Un rond d'enfant : il ne se referme jamais tout à fait au même endroit."""
    a0 = alea.random() * math.tau
    return [
        (cx + r * (1 + 0.04 * math.sin(3 * k / n * math.tau)) * math.cos(a0 + k / n * math.tau * tour),
         cy + r * (1 + 0.04 * math.sin(3 * k / n * math.tau)) * math.sin(a0 + k / n * math.tau * tour))
        for k in range(int(n * tour) + 1)
    ]


def gribouille(forme: Image.Image, couleur, angle: float, pas: float = 15, appui: float = 0.5, deborde: int = 6):
    """Le coloriage : un va-et-vient serré, un peu de travers, qui déborde
    à peine du contour."""
    bbox = forme.getbbox()
    if not bbox:
        return
    x0, y0, x1, y1 = bbox
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    r = math.hypot(x1 - x0, y1 - y0) / 2 + 20
    ca, sa = math.cos(angle), math.sin(angle)
    pts = []
    k = -r
    sens = 1
    while k <= r:
        for s in (-r, r)[::sens]:
            jit = alea.normal(0, pas * 0.35)
            pts.append((cx + ca * s - sa * (k + jit), cy + sa * s + ca * (k + jit)))
        k += pas * (0.8 + 0.4 * alea.random())
        sens = -sens
    m = Image.new('L', (L, H), 0)
    ImageDraw.Draw(m).line(pts, fill=255, width=int(pas * 1.1), joint='curve')
    garde = forme.filter(ImageFilter.MaxFilter(deborde * 2 + 1)) if deborde else forme
    m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(garde)))
    depose(m.filter(ImageFilter.GaussianBlur(1.5)), couleur, appui)


def forme_poly(points) -> Image.Image:
    m = Image.new('L', (L, H), 0)
    ImageDraw.Draw(m).polygon([tuple(map(int, p)) for p in points], fill=255)
    return m


def forme_disque(cx, cy, r) -> Image.Image:
    m = Image.new('L', (L, H), 0)
    ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    return m


JAUNE = (0.98, 0.80, 0.12)
ORANGE = (0.95, 0.52, 0.10)
BLEU_CIEL = (0.45, 0.68, 0.95)
CYAN = (0.30, 0.72, 0.92)
BLEU = (0.16, 0.30, 0.72)
VERT = (0.30, 0.66, 0.22)
VERT_FONCE = (0.14, 0.42, 0.16)
ROUGE = (0.85, 0.16, 0.12)
BRUN = (0.45, 0.26, 0.12)
VIOLET = (0.52, 0.28, 0.70)
NOIR = (0.12, 0.11, 0.12)
ROSE = (0.94, 0.45, 0.62)

# ---- le ciel : une bande en haut, comme le font les enfants
vague = [(x, 150 + 22 * math.sin(x / 140) + 10 * math.sin(x / 47)) for x in range(-20, L + 40, 40)]
gribouille(forme_poly([(-20, -20), (L + 20, -20)] + vague[::-1]), BLEU_CIEL, 0.35, pas=18, appui=0.42, deborde=0)

# ---- le premier soleil, le vrai : jaune, à gauche, avec ses rayons
S1 = (430, 400, 135)
gribouille(forme_disque(*S1), JAUNE, -0.5, pas=13, appui=0.62)
trait(cercle(*S1), ORANGE, largeur=12, appui=0.7)
for k in range(11):
    a = k / 11 * math.tau + 0.2
    r0, r1 = S1[2] + 30, S1[2] + 95 + 18 * alea.random()
    trait([(S1[0] + r0 * math.cos(a), S1[1] + r0 * math.sin(a)), (S1[0] + r1 * math.cos(a), S1[1] + r1 * math.sin(a))],
          ORANGE, largeur=11, appui=0.68, amplitude=2)

# ---- le second soleil : plus grand, pâle, cerclé de bleu, avec des rayons
# partout et deux fois plus longs. L'enfant l'a appuyé fort : c'est lui
# qu'on regarde
S2 = (1820, 430, 205)
gribouille(forme_disque(*S2), (0.86, 0.95, 1.0), 0.6, pas=12, appui=0.5)
gribouille(forme_disque(S2[0], S2[1], S2[2] * 0.55), (0.99, 0.97, 0.80), -0.3, pas=12, appui=0.5)
trait(cercle(*S2), CYAN, largeur=14, appui=0.8, passes=3)
for k in range(22):
    a = k / 22 * math.tau
    r0, r1 = S2[2] + 32, S2[2] + 150 + 60 * (k % 2) + 20 * alea.random()
    trait([(S2[0] + r0 * math.cos(a), S2[1] + r0 * math.sin(a)), (S2[0] + r1 * math.cos(a), S2[1] + r1 * math.sin(a))],
          CYAN, largeur=11, appui=0.74, amplitude=2)

# ---- des oiseaux entre les deux, en « v »
for bx, by, t in ((980, 330, 46), (1110, 260, 38), (1210, 380, 32)):
    trait([(bx - t, by - t * 0.5), (bx - t * 0.4, by - t * 0.6), (bx, by), (bx + t * 0.4, by - t * 0.6), (bx + t, by - t * 0.5)],
          NOIR, largeur=9, appui=0.7, passes=1, amplitude=2)

# ---- l'herbe, en bas
sol = [(x, 1340 + 18 * math.sin(x / 210 + 1) + 8 * math.sin(x / 61)) for x in range(-20, L + 40, 40)]
gribouille(forme_poly(sol + [(L + 20, H + 20), (-20, H + 20)]), VERT, -0.25, pas=16, appui=0.55, deborde=0)
trait(sol, VERT_FONCE, largeur=10, appui=0.6, passes=1, amplitude=3)
# des fleurs dans l'herbe
for fx, fy, coul in ((260, 1460, ROUGE), (620, 1520, JAUNE), (2050, 1480, ROSE), (2260, 1560, ROUGE)):
    trait([(fx, fy + 70), (fx + 4, fy + 10)], VERT_FONCE, largeur=8, passes=1, amplitude=1)
    for k in range(6):
        a = k / 6 * math.tau
        gribouille(forme_disque(fx + 22 * math.cos(a), fy + 22 * math.sin(a), 15), coul, a, pas=8, appui=0.7, deborde=2)
    gribouille(forme_disque(fx, fy, 11), JAUNE if coul != JAUNE else ORANGE, 0, pas=7, appui=0.8, deborde=1)

# ---- la maison
MX0, MX1, MY0, MY1 = 1340, 1760, 960, 1350
gribouille(forme_poly([(MX0, MY0), (MX1, MY0), (MX1, MY1), (MX0, MY1)]), (0.98, 0.86, 0.62), 0.9, pas=17, appui=0.4)
trait([(MX0, MY1), (MX0, MY0), (MX1, MY0), (MX1, MY1), (MX0 - 6, MY1 + 4)], BRUN, largeur=11, appui=0.7)
toit = [(MX0 - 50, MY0 + 6), ((MX0 + MX1) / 2 + 10, MY0 - 250), (MX1 + 45, MY0 + 4)]
gribouille(forme_poly(toit), ROUGE, -0.6, pas=13, appui=0.62)
trait(toit + [toit[0]], (0.6, 0.10, 0.08), largeur=11, appui=0.7)
porte = [(1480, MY1), (1480, 1160), (1570, 1160), (1570, MY1)]
gribouille(forme_poly(porte), BRUN, 0.2, pas=11, appui=0.6)
trait(porte, (0.3, 0.17, 0.08), largeur=9, appui=0.7, passes=1)
fen = (1620, 1040, 1720, 1130)
gribouille(forme_poly([(fen[0], fen[1]), (fen[2], fen[1]), (fen[2], fen[3]), (fen[0], fen[3])]), BLEU_CIEL, 0.8, pas=10, appui=0.55)
trait([(fen[0], fen[1]), (fen[2], fen[1]), (fen[2], fen[3]), (fen[0], fen[3]), (fen[0], fen[1])], BLEU, largeur=9, passes=1)
trait([((fen[0] + fen[2]) / 2, fen[1]), ((fen[0] + fen[2]) / 2, fen[3])], BLEU, largeur=8, passes=1, amplitude=1)
trait([(fen[0], (fen[1] + fen[3]) / 2), (fen[2], (fen[1] + fen[3]) / 2)], BLEU, largeur=8, passes=1, amplitude=1)

# ---- l'arbre, à gauche
gribouille(forme_poly([(250, 1360), (250, 1060), (320, 1060), (320, 1360)]), BRUN, 1.3, pas=11, appui=0.66)
for cx, cy, r in ((285, 930, 150), (180, 1010, 105), (390, 1010, 110), (285, 1060, 95)):
    gribouille(forme_disque(cx, cy, r), VERT, alea.random() * 3, pas=14, appui=0.6, deborde=3)

# ---- la famille : un grand et un petit qui se tiennent la main ; le petit
# lève l'autre bras vers le second soleil
def bonhomme(x, pied, taille, couleur, robe=None, bras_leve=False, main=None):
    tete_r = taille * 0.13
    cou = pied - taille * 0.72
    cy = cou - tete_r
    trait(cercle(x, cy, tete_r, n=40), couleur, largeur=10, appui=0.72, passes=2, amplitude=2)
    for ex in (-0.38, 0.38):  # les yeux
        gribouille(forme_disque(x + ex * tete_r, cy - 0.12 * tete_r, 7), couleur, 0, pas=6, appui=0.9, deborde=0)
    trait([(x - 0.45 * tete_r, cy + 0.3 * tete_r), (x, cy + 0.55 * tete_r), (x + 0.45 * tete_r, cy + 0.3 * tete_r)],
          ROUGE, largeur=8, passes=1, amplitude=1)
    taille_y = pied - taille * 0.32
    if robe:
        r = [(x, cou + 6), (x - taille * 0.2, taille_y), (x + taille * 0.2, taille_y)]
        gribouille(forme_poly(r), robe, 0.4, pas=11, appui=0.62)
        trait(r + [r[0]], couleur, largeur=9, appui=0.6, passes=1, amplitude=2)
    else:
        trait([(x, cou), (x, taille_y)], couleur, largeur=10, appui=0.75, amplitude=2)
    trait([(x - taille * 0.07, taille_y), (x - taille * 0.16, pied)], couleur, largeur=10, appui=0.75, amplitude=2)
    trait([(x + taille * 0.07, taille_y), (x + taille * 0.16, pied)], couleur, largeur=10, appui=0.75, amplitude=2)
    epaule = cou + taille * 0.1
    gauche = main if main and main[0] < x else (x - taille * 0.3, epaule + taille * 0.16)
    droite = main if main and main[0] > x else (x + taille * 0.3, epaule + taille * 0.16)
    if bras_leve:
        droite = (x + taille * 0.28, epaule - taille * 0.3)
    trait([(x, epaule), gauche], couleur, largeur=10, appui=0.75, amplitude=2)
    trait([(x, epaule), droite], couleur, largeur=10, appui=0.75, amplitude=2)


mains = (930, 1150)
bonhomme(780, 1370, 520, NOIR, robe=None, main=mains)
bonhomme(1060, 1390, 330, NOIR, robe=VIOLET, bras_leve=True, main=mains)

Image.fromarray((np.clip(papier, 0, 1) * 255).astype(np.uint8)).save(sys.argv[1] if len(sys.argv) > 1 else 'feuille.png')
print('feuille écrite')
