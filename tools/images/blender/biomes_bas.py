"""LA RANGÉE DU BAS — le gaz : tokamak, salle des turbines (la serre et la chaufferie ont
leurs pièces depuis le 05/10 et le 12/11 : serre.py, chaud_biome.py). Chargé
par biomes.py."""


# ====================================================================== TOKAMAK
# la chambre à fusion (lore : le tokamak qui alimente le bouclier). Le plasma,
# un ruban rose derrière les bobines de cuivre qui le tiennent ; des tuiles
# d'écran thermique, des jeux de barres. Rien n'y rougeoie comme à la
# chaufferie : le plasma ne chauffe pas la tôle, il l'éclaire.
def toka_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.04
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    zc = (z0 + z1) / 2
    mo.tube('lueur', (a, 0.02, zc), (b, 0.02, zc), 0.02, seg=16)
    mo.tube('lueur-vive', (a, 0.006, zc), (b, 0.006, zc), 0.0075, seg=10)
    n = 6
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        mo.balaye('cuivre', [(x, 0.02 - 0.034 * math.cos(t), zc + 0.045 * math.sin(t)) for t in [2 * math.pi * j / 28 for j in range(28)]], 0.0075, seg=10, ferme=True)


def toka_buse(mo, x, k):
    tuyere(mo, x, 'lueur', corps='peinture')
    mo.balaye('cuivre', [(x + 0.034 * math.cos(a), -0.03 - 0.034 * math.sin(a), -0.03) for a in [2 * math.pi * j / 24 for j in range(24)]], 0.005, seg=8, ferme=True)
    mo.balaye('cuivre', [(x + 0.04 * math.cos(a), -0.03 - 0.04 * math.sin(a), -0.058) for a in [2 * math.pi * j / 24 for j in range(24)]], 0.005, seg=8, ferme=True)


def toka_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    at.boite('lueur-fond', xa, xb, z0, z1, yf - 0.002, yf, 0)
    yp, zc = 0.07, (z0 + z1) / 2
    # le plasma : un tore dont on ne voit qu'un tronçon, et son cœur
    at.tube('lueur', (xa, yp, zc), (xb, yp, zc), 0.05, seg=32)
    at.tube('lueur-vive', (xa, yp - 0.036, zc), (xb, yp - 0.036, zc), 0.019, seg=20)
    # les bobines toroïdales : chacune ceint le plasma — de face, un montant
    # de cuivre arrondi en haut et en bas, tenu par deux brides
    n = 9
    for k in range(n):
        x = xa + (k + 0.5) * (xb - xa) / n
        at.balaye('cuivre', [(x, yp - 0.078 * math.cos(t), zc + 0.122 * math.sin(t)) for t in [2 * math.pi * j / 40 for j in range(40)]], 0.0135, seg=14, ferme=True)
        for sz in (-1, 1):
            at.boite('peinture', x - 0.019, x + 0.019, zc + sz * 0.066 - 0.008, zc + sz * 0.066 + 0.008, -0.01, 0.02, 0.4)
            at.cylindre('peinture', x, zc + sz * 0.066, 0.005, -0.014, -0.01, 0.4, seg=6)
    for sz in (-1, 1):
        at.boite('peinture', xa, xb, zc + sz * 0.134 - 0.007, zc + sz * 0.134 + 0.007, 0.0, yf, -0.2)


def toka_regard(at, P, mats, x, i):
    r = 0.076
    at.disque('lueur', x, 0, r, -0.0245, -0.0215, 0, seg=48)
    at.disque('lueur-vive', x, 0, 0.03, -0.026, -0.0245, 0, seg=32)
    # l'iris du diagnostic : six lames, plus ou moins fermées
    ro = (0.05, 0.036, 0.058, 0.044)[i]
    for k in range(6):
        a0, a1 = math.radians(k * 60), math.radians(k * 60 + 60)
        t0, t1 = a0 + 0.45, a1 + 0.45
        at.prisme('tuyau', [(x + 0.079 * math.cos(a0), 0.079 * math.sin(a0)), (x + 0.079 * math.cos((a0 + a1) / 2), 0.079 * math.sin((a0 + a1) / 2)),
                            (x + 0.079 * math.cos(a1), 0.079 * math.sin(a1)), (x + ro * math.cos(t1), ro * math.sin(t1)), (x + ro * math.cos(t0), ro * math.sin(t0))],
                  -0.031 - 0.0014 * k, -0.0295 - 0.0014 * k)


def toka_colonne(at, P, mats):
    at.boite('lueur-fond', -0.085, 0.085, -0.44, 0.44, -0.0125, -0.012, 0)
    yc, n = -0.046, 10
    h = 0.84 / n
    for k in range(n):
        z = -0.42 + k * h
        at.tube('cuivre', (0, yc, z + 0.007), (0, yc, z + h - 0.007), 0.05, seg=40)
        at.tube('noir', (0, yc, z - 0.007), (0, yc, z + 0.007), 0.043, seg=40)
        if k:
            at.tube('lueur', (0, yc, z - 0.002), (0, yc, z + 0.002), 0.0445, seg=40)
    for x in (-0.07, 0.07):
        at.boite('peinture', x - 0.008, x + 0.008, -0.44, 0.44, -0.034, -0.012, 0.3)


def toka_trappe(at, P, mats):
    at.disque('fond', 0, 0, 0.192, -0.024, -0.02, 0, seg=64)
    at.anneau('lueur', 0, 0, 0.158, 0.082, -0.027, -0.024, 0, seg=64)
    at.anneau('lueur-vive', 0, 0, 0.128, 0.11, -0.0285, -0.027, 0, seg=64)
    at.disque('cuivre', 0, 0, 0.062, -0.062, -0.02, 0, seg=48)
    at.disque('peinture', 0, 0, 0.034, -0.072, -0.062, 0.4, seg=6)
    for k in range(12):
        barre_polaire(at, 'peinture', 0, 0, 0.056, 0.196, k * 30 + 15, 0.011, -0.052, -0.03, 0.3 if k % 2 else -0.2)
        c, s = math.cos(math.radians(k * 30 + 15)), math.sin(math.radians(k * 30 + 15))
        at.cylindre('peinture', 0.172 * c, 0.172 * s, 0.006, -0.057, -0.052, 0.3, seg=6)
    at.anneau('peinture', 0, 0, 0.196, 0.176, -0.044, -0.02, 0.2, seg=64)


def toka_machinerie(at, P, mats):
    yc, zc = -0.06, -0.03
    for s in (-1, 1):
        x = s * 0.235
        at.anneau('peinture', x, zc, 0.108, 0.036, yc, 0.0, 0.2 * s, seg=56)
        at.balaye('cuivre', [(x + 0.072 * math.cos(a), yc - 0.016, zc + 0.072 * math.sin(a)) for a in [2 * math.pi * j / 48 for j in range(48)]], 0.027, seg=18, ferme=True)
        for k in range(6):
            barre_polaire(at, 'peinture', x, zc, 0.034, 0.112, k * 60 + 30, 0.012, yc - 0.05, yc - 0.012, 0.5)
            c, sn = math.cos(math.radians(k * 60 + 30)), math.sin(math.radians(k * 60 + 30))
            at.cylindre('peinture', x + 0.1 * c, zc + 0.1 * sn, 0.006, yc - 0.055, yc - 0.05, 0.5, seg=6)
        at.disque('fond', x, zc, 0.036, yc - 0.004, yc, 0, seg=32)
        at.disque('lueur', x, zc, 0.027, yc - 0.007, yc - 0.004, 0, seg=32)
        at.boite('cuivre', x - 0.011, x + 0.011, zc + 0.1, 0.176, yc - 0.012, yc + 0.006, 0)
    at.boite('cuivre', -0.3, 0.3, 0.166, 0.186, yc - 0.012, yc + 0.006, 0)
    for x in (-0.3, -0.15, 0.15, 0.3):
        at.boite('noir', x - 0.012, x + 0.012, 0.158, 0.194, yc - 0.018, yc + 0.02, 0)
    cadre(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    at.boite('fond', -0.095, 0.095, -0.145, 0.095, -0.04, -0.036, 0)
    for z in (-0.1, -0.025, 0.05):
        at.boite('lueur', -0.085, 0.085, z - 0.017, z + 0.017, -0.046, -0.04, 0)
        at.boite('lueur-vive', -0.085, 0.085, z - 0.004, z + 0.004, -0.048, -0.046, 0)
    for k in range(9):
        xx = -0.084 + k * 0.021
        at.boite('lame', xx - 0.004, xx + 0.004, -0.145, 0.095, -0.066, -0.058, 0)
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    raccords_lateraux(at, z=-0.15, volant=False)


BIOMES['tokamak'] = dict(
    rangee='bas', graine=300,
    palette=dict(ACIER_FROID=(0x2b, 0x31, 0x3c), PATINE=(0x52, 0x46, 0x3c)),
    lueur=((0xb4, 0x2c, 0x74), (0xff, 0x96, 0xcc)),
    toles=[
        dict(tirage=[(0.2, 'tuiles', 0.16, 0.3, 0.14), (0.32, 'nervures', 0.16, 9, 0), (0.44, 'barres', 0.12, 0.24, 0.14),
                     (0.52, 'event', 0.14, 0.24, 0.14), (0.6, 'rayee', 0.16, 9, 0), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.22, 'tuiles', 0.16, 0.3, 0.14), (0.34, 'nervures', 0.16, 9, 0), (0.44, 'barres', 0.12, 0.24, 0.14),
                     (0.5, 'hublot', 0.12, 0.2, 0.14), (0.6, 'matelas', 0.2, 9, 0.15), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.2, 'tuiles', 0.14, 0.26, 0.12), (0.36, 'barres', 0.1, 0.24, 0.12), (0.48, 'grille', 0.14, 0.26, 0.12),
                     (0.62, 'boitier', 0.14, 9, 0.14), (0.72, 'rayee', 0.16, 9, 0), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=toka_fenetre, conduite='cuivre'),
    bord_bas=dict(buse=toka_buse, conduite='cuivre'),
    baie=dict(remplit=toka_baie, meneaux=(), profondeur=0.13),
    baie_2=dict(regard=toka_regard),
    colonne=dict(contenu=toka_colonne),
    trappe=dict(contenu=toka_trappe, verrous=False),
    machinerie=dict(contenu=toka_machinerie),
)


# ===================================================================== RÉACTEUR
# le cœur à fission, l'ancien, celui d'avant le tokamak : des crayons de
# combustible qui luisent jaune dans leur râtelier, des barres de contrôle
# noires qui descendent entre eux, des rayures de danger partout. Plus jaune
# que la braise de la chaufferie, pour qu'on ne les confonde pas sur la carte.
def crayons(at, x0, x1, z0, z1, y, n, insere, r=0.0075, grilles=3):
    """un assemblage : n crayons de combustible debout, les barres de contrôle
    qui descendent entre eux (insere : de 0, relevée, à 1, à fond), et les
    grilles d'espacement qui tiennent le tout"""
    pas = (x1 - x0) / n
    for k in range(n):
        x = x0 + (k + 0.5) * pas
        at.tube('lueur' if k % 3 else 'lueur-vive', (x, y, z0), (x, y, z1), r, seg=10)
    for k in range(1, n):
        if k % 2:
            continue
        x = x0 + k * pas
        zb = z1 - (z1 - z0) * insere[(k // 2) % len(insere)]
        at.tube('noir', (x, y - r * 0.6, zb), (x, y - r * 0.6, z1 + 0.02), r * 0.7, seg=8)
    for j in range(grilles):
        z = z0 + (z1 - z0) * (j + 0.5) / grilles
        at.boite('tuyau', x0 - 0.004, x1 + 0.004, z - 0.006, z + 0.006, y - r * 1.5, y + r * 1.5, 0)


def reac_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.6 * (1 - v) ** 1.4, nom='halo')
    # les têtes des mécanismes de barres : chacune à sa cote
    n = 7
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        h = (0.03, 0.055, 0.04, 0.065, 0.035, 0.05, 0.045)[(k + 2 * i) % 7]
        mo.tube('tuyau', (x, 0.008, z0), (x, 0.008, z0 + h), 0.0085, seg=12)
        mo.tube('peinture', (x, 0.008, z0 + h), (x, 0.008, z0 + h + 0.012), 0.012, 0.3, seg=12)
        mo.tube('lueur-vive' if k % 3 == 1 else 'lueur', (x, 0.008, z0 + h + 0.012), (x, 0.008, z0 + h + 0.016), 0.007, seg=12)
    mo.boite('rayures', a, b, z1 - 0.016, z1 - 0.004, 0.0, y, 0)


def reac_buse(mo, x, k):
    tuyere(mo, x, 'lueur', corps='peinture')
    mo.tube('rayures', (x, -0.03, -0.012), (x, -0.03, -0.024), 0.036, seg=24)


def reac_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.75 * (1 - abs(v - 0.45) * 1.6), nom='halo')
    yc = 0.04
    # la plaque de cœur en bas, la plaque supérieure en haut, l'assemblage entre
    at.boite('peinture', xa, xb, z0, z0 + 0.03, yc - 0.035, yf, 0.3)
    at.boite('rayures', xa, xb, z0 + 0.03, z0 + 0.04, yc - 0.037, yc - 0.03, 0)
    at.boite('peinture', xa, xb, z1 - 0.045, z1, yc - 0.035, yf, -0.2)
    insere = ((0.75, 0.3, 0.55), (0.2, 0.85, 0.45), (0.6, 0.4, 0.9))[i % 3]
    crayons(at, xa + 0.012, xb - 0.012, z0 + 0.04, z1 - 0.045, yc, 11, insere)
    for x in (xa + 0.006, xb - 0.006):
        at.tube('tuyau', (x, yc, z0 + 0.03), (x, yc, z1 - 0.045), 0.006, seg=10)


def reac_regard(at, P, mats, x, i):
    # le cœur vu du dessus : sept alvéoles en nid d'abeilles, une barre engagée
    at.disque('noir', x, 0, 0.076, -0.0235, -0.0215, 0, seg=48)
    r = 0.0235
    centres = [(0, 0)] + [(2 * r * 1.04 * math.cos(math.radians(60 * k + 30)), 2 * r * 1.04 * math.sin(math.radians(60 * k + 30))) for k in range(6)]
    for k, (dx, dz) in enumerate(centres):
        engagee = (k + i) % 7 == 3
        at.disque('tuyau', x + dx, dz, r, -0.034, -0.0235, 0, seg=6)
        at.disque('noir' if engagee else ('lueur-vive' if k == 0 else 'lueur'), x + dx, dz, r * 0.74, -0.0355, -0.034, 0, seg=6)


def reac_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.6 * (1 - abs(u - 0.5) * 2), nom='halo')
    yc = -0.036
    crayons(at, -0.062, 0.062, -0.4, 0.36, yc, 6, (0.35, 0.7), r=0.008, grilles=5)
    for z in (-0.4, 0.36):
        at.boite('peinture', -0.078, 0.078, z - 0.02, z + 0.02, yc - 0.02, -0.012, 0.3)
    at.boite('rayures', -0.078, 0.078, 0.385, 0.4, yc - 0.022, yc - 0.018, 0)


def reac_trappe(at, P, mats):
    # le couvercle de cuve : la couronne de goujons, l'anneau de danger, et
    # les traversées des barres en nid d'abeilles
    at.disque('peinture', 0, 0, 0.192, -0.034, -0.02, -0.4, seg=64)
    at.boulons(0, 0, 0.17, 16, -0.034, rr=0.0085, var=0.2)
    at.anneau('rayures', 0, 0, 0.146, 0.122, -0.037, -0.034, 0, seg=64)
    at.disque('peinture', 0, 0, 0.118, -0.048, -0.034, 0.3, seg=56)
    r = 0.017
    for q in range(-2, 3):
        for s in range(-2, 3):
            if abs(q + s) > 2:
                continue
            dx, dz = r * 2.1 * (q + s / 2), r * 2.1 * s * 0.866
            at.disque('tuyau', dx, dz, r, -0.056, -0.048, 0, seg=6)
            at.disque('lueur-vive' if (q, s) == (0, 0) else 'lueur' if (q * 3 + s * 5) % 4 else 'noir', dx, dz, r * 0.62, -0.0575, -0.056, 0, seg=6)


def reac_machinerie(at, P, mats):
    yc = -0.075
    # la cuve couchée dans son berceau, ceinte de danger ; au centre, la
    # fente où l'on voit les crayons ; les mécanismes de barres dessus
    at.fut('peinture', -0.25, 0.25, 0.085, 0.2, yc, -0.07, seg=48)
    for s in (-1, 1):
        at.coussin('peinture', s * 0.25, -0.07, 0.05, 0.085, 0.085, yc, -0.1)
        at.fut('rayures', s * 0.2 - 0.014, s * 0.2 + 0.014, 0.0875, 0, yc, -0.07, seg=48)
        at.fut('tuyau', s * 0.243 - 0.007, s * 0.243 + 0.007, 0.09, 0, yc, -0.07, seg=48)
        at.boite('peinture', s * 0.16 - 0.035, s * 0.16 + 0.035, -0.172, -0.11, yc - 0.06, yc + 0.06, 0.4)
    cadre(at, -0.15, 0.15, -0.115, -0.025, yc - 0.092, 0.5, 0.014)
    at.boite('noir', -0.136, 0.136, -0.101, -0.039, yc - 0.084, yc - 0.08, 0)
    crayons(at, -0.13, 0.13, -0.099, -0.041, yc - 0.089, 17, (0.3, 0.7, 0.5, 0.15), r=0.0042, grilles=0)
    for k in range(5):
        x = -0.16 + k * 0.08
        h = (0.07, 0.11, 0.085, 0.12, 0.075)[k]
        at.tube('tuyau', (x, yc, 0.01), (x, yc, 0.01 + h), 0.012, seg=14)
        at.tube('peinture', (x, yc, 0.01 + h), (x, yc, 0.03 + h), 0.019, 0.3, seg=14)
        at.tube('lueur', (x, yc, 0.03 + h), (x, yc, 0.036 + h), 0.011, seg=14)
        at.tube('tuyau', (x, yc, 0.004), (x, yc, 0.014), 0.02, seg=14)
    for xx in (-0.31, 0.31):
        voyant(at, xx, 0.1, -0.012)
    cadran(at, -0.31, -0.02, 0.03, -0.014, 0.75)
    cadran(at, 0.31, -0.02, 0.03, -0.014, 0.4)
    raccords_lateraux(at, z=-0.07, y=yc)


# la Salle des turbines a pris la place du réacteur (le concepteur, 01/12) :
# elle en garde la palette et les pièces de coque, sous son nom à elle
BIOMES['turbines'] = dict(
    rangee='bas', graine=320,
    palette=dict(ACIER_FROID=(0x2a, 0x30, 0x38), PATINE=(0x54, 0x4a, 0x38)),
    lueur=((0xa0, 0x58, 0x06), (0xff, 0xd8, 0x6a)),
    toles=[
        dict(tirage=[(0.2, 'rayee', 0.16, 9, 0), (0.32, 'nervures', 0.16, 9, 0), (0.44, 'tuiles', 0.16, 0.3, 0.14),
                     (0.52, 'event', 0.14, 0.24, 0.14), (0.6, 'hublot', 0.12, 0.2, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.22, 'rayee', 0.16, 9, 0), (0.34, 'nervures', 0.16, 9, 0), (0.44, 'barres', 0.12, 0.24, 0.14),
                     (0.5, 'boitier', 0.14, 9, 0.14), (0.6, 'matelas', 0.2, 9, 0.15), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.2, 'rayee', 0.16, 9, 0), (0.36, 'tuiles', 0.14, 0.26, 0.12), (0.48, 'grille', 0.14, 0.26, 0.12),
                     (0.62, 'boitier', 0.14, 9, 0.14), (0.72, 'cadran', 0.1, 0.2, 0.12), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=reac_fenetre),
    bord_bas=dict(buse=reac_buse),
    baie=dict(remplit=reac_baie, profondeur=0.1),
    baie_2=dict(regard=reac_regard),
    colonne=dict(contenu=reac_colonne, brides=()),
    trappe=dict(contenu=reac_trappe),
    machinerie=dict(contenu=reac_machinerie),
)
