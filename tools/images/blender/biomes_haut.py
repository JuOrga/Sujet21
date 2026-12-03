"""LA RANGÉE DU HAUT — la glace : cryostat, baie des échangeurs, puits froid,
dortoir gelé. Chargé par biomes.py (l'atelier et les outils y sont)."""


# ===================================================================== CRYOSTAT
# la salle des dewars : l'hélium et l'azote liquides qui tiennent froids les
# aimants. Des bouteilles debout derrière des vitres que le givre gagne par les
# bords, des serpentins, un bain qui luit bleu — et des glaçons sous tout ce
# qui fait saillie.
def cryo_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.034
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.8 * (1 - v) ** 1.5, nom='halo')
    n = 6
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        mo.tube('peinture', (x, 0.012, z0), (x, 0.012, z0 + 0.048), 0.019, 0.3 * (k % 3 - 1), seg=20)
        mo.coussin('givre', x, z0 + 0.05, 0.019, 0.013, 0.019, 0.012, 0)
        mo.tube('tuyau', (x, 0.012, z0 + 0.058), (x, 0.012, z1), 0.0045, seg=10)
    mo.tube('lueur', (a, 0.03, z0 + 0.026), (b, 0.03, z0 + 0.026), 0.007, seg=10)
    vitre(P, mats, a, b, z0, z1, -0.008, givre=dict(largeur=0.22, haut=0.6, bas=1.3))


def cryo_dessous(mo, x0, pas, i):
    glacons(mo, random.Random(100 + i), x0 + 0.01, x0 + pas - 0.01, -0.2, -0.02, 11, 0.05)


def cryo_buse(mo, x, k):
    tuyere(mo, x, 'lueur')
    rng = random.Random(200 + k)
    glacons(mo, rng, x - 0.048, x + 0.048, 0.0, -0.045, 6, 0.07)
    mo.balaye('givre', [(x + 0.031 * math.cos(a), -0.03 - 0.031 * math.sin(a), -0.013) for a in [math.pi * j / 10 for j in range(11)]], 0.006, seg=8)


def cryo_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    # le bain, au sol : il éclaire les bouteilles par-dessous ; son halo monte
    # sur le mur du fond
    at.boite('lueur', xa, xb, z0, z0 + 0.01, 0.0, yf, 0)
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.9 * (1 - v) ** 2.2, nom='halo')
    yc, r, n = 0.036, 0.035, 3
    for k in range(n):
        x = xa + (k + 0.5) * (xb - xa) / n
        zt = z0 + 0.178
        v = 0.25 * (k - 1) + 0.1 * i
        at.tube('peinture', (x, yc, z0), (x, yc, zt), r, v, seg=36)
        at.coussin('peinture', x, zt, r, 0.02, r, yc, v)
        for zb in (z0 + 0.028, z0 + 0.142):
            at.tube('tuyau', (x, yc, zb), (x, yc, zb + 0.008), r + 0.003, seg=36)
        # la jauge : une fente, le niveau qui luit
        at.boite('noir', x - 0.0065, x + 0.0065, z0 + 0.046, z0 + 0.132, yc - r - 0.003, yc - r + 0.004, 0)
        niv = (0.78, 0.42, 0.6, 0.5, 0.85)[(k + 2 * i) % 5]
        at.boite('lueur', x - 0.0034, x + 0.0034, z0 + 0.05, z0 + 0.05 + 0.078 * niv, yc - r - 0.0045, yc - r - 0.003, 0)
        at.boite('lueur-vive', x - 0.0034, x + 0.0034, z0 + 0.044 + 0.078 * niv, z0 + 0.05 + 0.078 * niv, yc - r - 0.005, yc - r - 0.0045, 0)
        # le col, sa coiffe de givre, la tête de vanne
        at.tube('tuyau', (x, yc, zt + 0.014), (x, yc, z0 + 0.243), 0.0085, seg=12)
        at.coussin('givre', x, zt + 0.02, 0.02, 0.011, 0.02, yc, 0)
        at.tube('tuyau', (x, yc, zt + 0.038), (x, yc, zt + 0.048), 0.014, seg=12)
    # le collecteur, givré dessus (le dépôt de la rangée s'en charge)
    at.tube('tuyau', (xa, yc, z0 + 0.25), (xb, yc, z0 + 0.25), 0.012, seg=16)
    glacons(at, random.Random(300 + i), xa + 0.01, xb - 0.01, z0 + 0.238, yc - 0.004, 7, 0.035, 0.004)
    # la nappe de froid qui traîne au sol
    voile(P, mats['brume'], xa, xb, z0, z0 + 0.13, yc - r - 0.006, lambda u, v: (1 - v) ** 1.3, nom='brume')


def cryo_regard(at, P, mats, x, i):
    r = 0.076
    niv = (-0.012, 0.014, -0.028, 0.004)[i]
    a0 = math.degrees(math.asin(niv / r))
    seg = [(x + r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a in [180 - a0 + (2 * a0 + 180) * k / 24 for k in range(25)]]
    at.prisme('lueur', seg, -0.026, -0.0225)
    at.boite('lueur-vive', x - math.sqrt(r * r - niv * niv), x + math.sqrt(r * r - niv * niv), niv - 0.003, niv, -0.027, -0.026, 0)
    for dx in (-0.03, 0.0, 0.03):
        at.tube('tuyau', (x + dx, -0.032, 0.075), (x + dx, -0.032, niv - 0.03 + abs(dx) * 0.4), 0.0045, seg=10)
    at.anneau('givre', x, 0, 0.079, 0.071, -0.04, -0.034, 0, seg=48)
    voile(P, mats['givre-vitre'], x - 0.07, x + 0.07, -0.07, 0.07, -0.041,
          lambda u, v: (math.hypot(u - 0.5, v - 0.5) * 2 - 0.66) / 0.4, 20, 20, 'givre-vitre')


def cryo_colonne(at, P, mats):
    at.boite('lueur-fond', -0.085, 0.085, -0.44, 0.44, -0.0125, -0.012, 0)
    yc = -0.038
    at.tube('peinture', (0, yc, -0.42), (0, yc, 0.42), 0.022, 0.1, seg=28)
    tours = 14
    pts = [(0.031 * math.cos(2 * math.pi * k / 16), yc - 0.031 * math.sin(2 * math.pi * k / 16), -0.4 + 0.8 * k / (tours * 16)) for k in range(tours * 16 + 1)]
    at.balaye('tuyau', pts, 0.0058, seg=10)
    for x in (-0.066, 0.066):
        at.tube('tuyau', (x, -0.028, -0.44), (x, -0.028, 0.44), 0.008, seg=14)
        at.boite('lueur', x - 0.002, x + 0.002, -0.3, 0.26 if x > 0 else 0.05, -0.0375, -0.036, 0)
    rng = random.Random(400)
    for zc in (-0.33, -0.11, 0.11, 0.33):
        glacons(at, rng, -0.1, 0.1, zc - 0.012, -0.05, 6, 0.05)


def cryo_trappe(at, P, mats):
    at.disque('peinture', 0, 0, 0.192, -0.03, -0.02, -0.5, seg=64)
    at.coussin('peinture', 0, 0, 0.152, 0.152, 0.042, -0.03, 0.2)
    for k in range(8):
        barre_polaire(at, 'peinture', 0, 0, 0.058, 0.172, k * 45 + 22.5, 0.006, -0.066, -0.03, 0.4)
    at.anneau('givre', 0, 0, 0.191, 0.18, -0.034, -0.03, 0, seg=64)
    at.disque('tuyau', 0, 0, 0.046, -0.088, -0.05, 0, seg=32)
    at.anneau('tuyau', 0, 0, 0.034, 0.024, -0.096, -0.088, 0, seg=32)
    at.disque('lueur', 0, 0, 0.0245, -0.09, -0.088, 0, seg=32)
    at.boulons(0, 0, 0.04, 6, -0.088, rr=0.0036, var=0.2)
    rng = random.Random(500)
    for a in (-0.5, 0.5):
        glacons(at, rng, a * 0.2 - 0.05, a * 0.2 + 0.05, -0.19 + abs(a) * 0.02, -0.03, 4, 0.045)


def cryo_machinerie(at, P, mats):
    yc = -0.085
    for s in (-1, 1):
        x = s * 0.235
        at.tube('peinture', (x, yc, -0.172), (x, yc, -0.02), 0.07, 0.2 * s, seg=40)
        for zb in (-0.11, -0.04):
            at.tube('tuyau', (x, yc, zb), (x, yc, zb + 0.012), 0.074, seg=40)
        for k in range(8):
            z = -0.012 + k * 0.017
            at.tube('lame', (x, yc, z), (x, yc, z + 0.005), 0.064 - 0.003 * k, seg=36)
        at.tube('tuyau', (x, yc, -0.02), (x, yc, 0.145), 0.028, seg=24)
        at.coussin('givre', x, 0.146, 0.036, 0.024, 0.036, yc, 0)
        at.cylindre('ambre', x + s * 0.03, -0.145, 0.008, yc - 0.072, yc - 0.062, 0, seg=16)
        at.boite('noir', x - 0.007, x + 0.007, -0.1, -0.05, yc - 0.073, yc - 0.066, 0)
        at.boite('lueur-vive', x - 0.0036, x + 0.0036, -0.096, -0.066 + 0.008 * s, yc - 0.0745, yc - 0.073, 0)
    # la ligne de transfert, d'une tête à l'autre
    at.balaye('tuyau', [(-0.235, yc, 0.15)] + arc(0, 0.11, 0.24, 170, 10, yc, 20)[1:-1] + [(0.235, yc, 0.15)], 0.011, seg=12)
    glacons(at, random.Random(600), -0.2, 0.2, 0.185, yc, 9, 0.04, 0.0045)
    # le compresseur : des ailettes, un regard sur le bain
    cadre(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    at.boite('fond', -0.095, 0.095, -0.145, 0.095, -0.04, -0.036, 0)
    for k in range(18):
        xx = -0.0895 + k * 0.0105
        at.boite('lame', xx - 0.0018, xx + 0.0018, -0.145, 0.012, -0.084, -0.05, 0)
    at.boite('lueur', -0.085, 0.085, 0.03, 0.082, -0.05, -0.046, 0)
    for xx in (-0.045, 0.0, 0.045):
        at.boite('lame', xx - 0.004, xx + 0.004, 0.022, 0.09, -0.07, -0.062, 0)
    at.boite('peinture', -0.095, 0.095, 0.012, 0.024, -0.088, -0.04, 0.6)
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    raccords_lateraux(at)


BIOMES['cryostat'] = dict(
    rangee='haut', graine=100,
    palette=dict(ACIER_FROID=(0x25, 0x35, 0x49), PATINE=(0x46, 0x55, 0x66), ROUILLE=(0x44, 0x34, 0x2c), ISOLANT=(0x52, 0x5a, 0x64)),
    lueur=((0x14, 0x4c, 0x90), (0x86, 0xcc, 0xf4)),
    toles=[
        # le hublot EN TÊTE et rare : après les nervures, il ramassait tous les
        # petits panneaux qu'elles refusaient — posée, la tôle était un semis
        # de points bleus (premier montage du 01/12)
        dict(tirage=[(0.035, 'hublot', 0.12, 0.2, 0.14), (0.12, 'grille', 0.14, 0.24, 0.14), (0.3, 'matelas', 0.2, 9, 0.15),
                     (0.44, 'serpentin', 0.16, 0.3, 0.14), (0.6, 'nervures', 0.16, 9, 0), (0.78, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.08, 'ailettes', 0.14, 0.24, 0.14), (0.3, 'matelas', 0.2, 9, 0.15), (0.42, 'serpentin', 0.16, 0.3, 0.14),
                     (0.6, 'nervures', 0.16, 9, 0), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.16, 'ailettes', 0.14, 0.26, 0.12), (0.3, 'serpentin', 0.14, 0.26, 0.12), (0.44, 'grille', 0.14, 0.26, 0.12),
                     (0.58, 'boitier', 0.14, 9, 0.14), (0.7, 'vanne', 0.1, 0.22, 0.14), (0.82, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=cryo_fenetre, dessous=cryo_dessous),
    bord_bas=dict(buse=cryo_buse),
    baie=dict(remplit=cryo_baie, profondeur=0.085, givre=dict(largeur=0.16, haut=0.8, bas=1.7)),
    baie_2=dict(regard=cryo_regard),
    colonne=dict(contenu=cryo_colonne),
    trappe=dict(contenu=cryo_trappe),
    machinerie=dict(contenu=cryo_machinerie),
)


# ======================================================== BAIE DES ÉCHANGEURS
# là où la station rend sa chaleur au vide : des faisceaux d'ailettes, des
# échangeurs à plaques serrés entre leurs tirants, des ventilateurs derrière
# leurs grilles. Le froid y est sec : peu de glaçons, du givre sur chaque lame.
def ventilateur(at, x, z, r, y, pales=5, mat='lame', garde=2):
    """un ventilateur vu de face : le moyeu, des pales vrillées, des jantes
    de garde concentriques"""
    for k in range(pales):
        a = 2 * math.pi * k / pales + 0.2
        pts = []
        for t, d in ((0.24, -0.1), (0.62, -0.42), (0.97, -0.3), (0.97, 0.18), (0.6, 0.3), (0.24, 0.16)):
            pts.append((x + r * t * math.cos(a + d), z + r * t * math.sin(a + d)))
        at.prisme(mat, pts, y - 0.004, y - 0.001, 0.2 * k)
    at.disque('tuyau', x, z, r * 0.26, y - 0.012, y, 0, seg=24)
    at.cylindre('peinture', x, z, r * 0.1, y - 0.016, y - 0.012, 0.4, seg=6)
    for g in range(garde):
        rr = r * (0.55 + 0.4 * g / max(1, garde - 1)) if garde > 1 else r * 0.8
        at.balaye('tuyau', [(x + rr * math.cos(a), y - 0.012, z + rr * math.sin(a)) for a in [2 * math.pi * j / 40 for j in range(40)]], r * 0.022, seg=6, ferme=True)
    for k in range(4):
        a = math.pi * k / 4
        at.tube('tuyau', (x - r * math.cos(a), y - 0.012, z - r * math.sin(a)), (x + r * math.cos(a), y - 0.012, z + r * math.sin(a)), r * 0.016, seg=6)


def echa_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.7 * (1 - abs(v - 0.5) * 2) ** 1.2, nom='halo')
    zc = (z0 + z1) / 2
    mo.boite('lueur', a, b, zc - 0.02, zc + 0.02, 0.018, 0.02, 0)
    pas = 0.0085
    x = a + pas / 2
    while x < b:
        mo.boite('lame', x - 0.0012, x + 0.0012, z0 + 0.004, z1 - 0.004, -0.012, 0.014, 0)
        x += pas
    for t in (0.28, 0.72):
        z = z0 + (z1 - z0) * t
        mo.tube('tuyau', (a, -0.004, z), (b, -0.004, z), 0.008, seg=12)


def echa_dessous(mo, x0, pas, i):
    glacons(mo, random.Random(110 + i), x0 + 0.01, x0 + pas - 0.01, -0.2, -0.02, 4, 0.03, 0.004)


def echa_buse(mo, x, k):
    # un bouquet d'ailettes de rejet, pas une tuyère : la chaleur part en rayonnant
    for j in range(9):
        xx = x - 0.04 + j * 0.01
        mo.boite('lame', xx - 0.0016, xx + 0.0016, -0.085, 0.0, -0.055, -0.01, 0)
    mo.tube('tuyau', (x - 0.046, -0.032, -0.03), (x + 0.046, -0.032, -0.03), 0.008, seg=12)
    mo.tube('lueur', (x - 0.046, -0.032, -0.062), (x + 0.046, -0.032, -0.062), 0.006, seg=12)


def echa_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.75 * (1 - v) ** 1.8, nom='halo')
    yc = 0.03
    x0, x1 = xa + 0.03, xb - 0.03
    za, zb = z0 + 0.045, z1 - 0.06
    # l'échangeur à plaques : deux flasques, le paquet de plaques, quatre tirants
    for x in (x0, x1):
        at.boite('peinture', x - 0.012, x + 0.012, za - 0.012, zb + 0.012, yc - 0.03, yc + 0.03, 0.4 if x == x0 else -0.3)
    # le caloporteur luit entre les plaques : sans lui, une fois montée, la
    # baie n'avait plus rien à elle (montage du 01/12)
    at.boite('lueur', x0 + 0.012, x1 - 0.012, za + 0.02, zb - 0.02, yc + 0.018, yc + 0.02, 0)
    n = int((x1 - x0 - 0.03) / 0.0085)
    for k in range(n):
        x = x0 + 0.018 + k * (x1 - x0 - 0.036) / (n - 1)
        at.boite('lame', x - 0.0022, x + 0.0022, za, zb, yc - 0.024, yc + 0.024, 0.1 * (k % 3))
    for z in (za + 0.012, zb - 0.012):
        at.tube('tuyau', (x0 - 0.02, yc - 0.03, z), (x1 + 0.02, yc - 0.03, z), 0.0055, seg=10)
        for x in (x0 - 0.016, x1 + 0.016):
            at.tube('peinture', (x - 0.004, yc - 0.03, z), (x + 0.004, yc - 0.03, z), 0.011, 0.5, seg=6)
    # le piquage chaud, en haut, et le retour froid, givré, en bas — le
    # caloporteur luit dans son regard
    at.tube('tuyau', (x0, yc, zb + 0.012), (x0, yc, z1), 0.014, seg=16)
    at.tube('tuyau', (x1, yc, zb + 0.012), (x1, yc, z1), 0.014, seg=16)
    at.tube('tuyau', (xa, yc, z0 + 0.02), (xb, yc, z0 + 0.02), 0.013, seg=16)
    at.tube('lueur', (xa + 0.07, yc, z0 + 0.02), (xb - 0.07, yc, z0 + 0.02), 0.0135, seg=16)
    for x in (xa + 0.07, xb - 0.07):
        at.tube('tuyau', (x - 0.005, yc, z0 + 0.02), (x + 0.005, yc, z0 + 0.02), 0.018, seg=16)
    glacons(at, random.Random(310 + i), xa + 0.02, xb - 0.02, z0 + 0.008, yc - 0.004, 5, 0.006, 0.003)


def echa_regard(at, P, mats, x, i):
    at.disque('lueur-fond', x, 0, 0.076, -0.023, -0.0215, 0, seg=48)
    at.anneau('lueur', x, 0, 0.066, 0.03, -0.0238, -0.023, 0, seg=48)
    ventilateur(at, x, 0, 0.072, -0.03, pales=(5, 7, 5, 7)[i], garde=2)


def echa_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.6 * (1 - abs(u - 0.5) * 2), nom='halo')
    yc = -0.036
    for x in (-0.052, 0.0, 0.052):
        at.tube('tuyau', (x, yc, -0.44), (x, yc, 0.44), 0.009, seg=14)
    z = -0.41
    while z < 0.41:
        at.boite('lame', -0.08, 0.08, z - 0.0016, z + 0.0016, yc - 0.022, yc + 0.02, 0)
        z += 0.0105
    at.boite('lueur', -0.003 - 0.026, 0.003 - 0.026, -0.3, 0.2, yc - 0.0235, yc - 0.022, 0)
    at.boite('lueur', -0.003 + 0.026, 0.003 + 0.026, -0.1, 0.36, yc - 0.0235, yc - 0.022, 0)


def echa_trappe(at, P, mats):
    at.disque('fond', 0, 0, 0.192, -0.024, -0.02, 0, seg=64)
    voile(P, mats['halo'], -0.14, 0.14, -0.14, 0.14, -0.0245, lambda u, v: 1 - math.hypot(u - 0.5, v - 0.5) * 2.2, 12, 12, 'halo')
    at.anneau('lueur', 0, 0, 0.16, 0.07, -0.0262, -0.025, 0, seg=64)
    ventilateur(at, 0, 0, 0.178, -0.034, pales=7, garde=3)
    at.anneau('peinture', 0, 0, 0.196, 0.18, -0.052, -0.02, 0.2, seg=64)


def echa_machinerie(at, P, mats):
    yc = -0.07
    for s in (-1, 1):
        xa, xb = (-0.305, -0.135) if s < 0 else (0.135, 0.305)
        at.boite('peinture', xa, xb, -0.172, 0.13, yc + 0.03, 0.0, 0.2 * s)
        x = xa + 0.006
        while x < xb - 0.004:
            at.boite('lame', x - 0.0018, x + 0.0018, -0.16, 0.12, yc - 0.03, yc + 0.03, 0)
            x += 0.0095
        for z in (-0.12, -0.04, 0.04):
            at.tube('tuyau', (xa - 0.012, yc - 0.012, z), (xb + 0.012, yc - 0.012, z), 0.009, seg=12)
        for z in (-0.08, 0.0):
            xc = xa - 0.012 if s < 0 else xb + 0.012
            at.balaye('tuyau', arc(xc, z, 0.04, 90, 270, yc - 0.012, 12) if s < 0 else arc(xc, z, 0.04, 90, -90, yc - 0.012, 12), 0.009, seg=10)
        at.boite('peinture', xa - 0.006, xb + 0.006, 0.12, 0.148, yc - 0.04, 0.0, 0.5)
    # le circulateur, au milieu, et le caloporteur dans son regard
    cadre(at, -0.1, 0.1, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.1, 0.1, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    at.boite('fond', -0.08, 0.08, -0.145, 0.095, -0.04, -0.036, 0)
    at.disque('lueur-fond', 0, -0.03, 0.07, -0.042, -0.04, 0, seg=40)
    ventilateur(at, 0, -0.03, 0.068, -0.05, pales=5, garde=2)
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    at.tube('lueur', (-0.06, -0.1, 0.137), (0.06, -0.1, 0.137), 0.006, seg=10)
    raccords_lateraux(at, z=-0.15, volant=False)
    glacons(at, random.Random(610), -0.3, 0.3, 0.12, yc - 0.03, 8, 0.03, 0.004)


BIOMES['echangeurs'] = dict(
    rangee='haut', graine=110, givre=0.8,
    palette=dict(ACIER_FROID=(0x27, 0x36, 0x47), PATINE=(0x48, 0x56, 0x64), ROUILLE=(0x48, 0x36, 0x2c)),
    lueur=((0x10, 0x52, 0x88), (0x7c, 0xd0, 0xea)),
    toles=[
        dict(tirage=[(0.26, 'ailettes', 0.14, 0.3, 0.14), (0.38, 'grille', 0.14, 0.24, 0.14), (0.5, 'nervures', 0.16, 9, 0),
                     (0.58, 'serpentin', 0.16, 0.3, 0.14), (0.72, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.24, 'ailettes', 0.14, 0.3, 0.14), (0.34, 'grille', 0.14, 0.24, 0.14), (0.5, 'nervures', 0.16, 9, 0),
                     (0.56, 'hublot', 0.12, 0.2, 0.14), (0.7, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.28, 'ailettes', 0.14, 0.26, 0.12), (0.42, 'grille', 0.14, 0.26, 0.12), (0.56, 'boitier', 0.14, 9, 0.14),
                     (0.68, 'vanne', 0.1, 0.22, 0.14), (0.8, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=echa_fenetre, dessous=echa_dessous),
    bord_bas=dict(buse=echa_buse),
    baie=dict(remplit=echa_baie, profondeur=0.085, givre=dict(largeur=0.1, haut=1.0, bas=2.0)),
    baie_2=dict(regard=echa_regard),
    colonne=dict(contenu=echa_colonne),
    trappe=dict(contenu=echa_trappe, verrous=False),
    machinerie=dict(contenu=echa_machinerie),
)


# ================================================================== PUITS FROID
# le point le plus froid de la station : un puits où tout descend par gradins
# vers une lueur d'un bleu profond. Des gradins dans chaque baie, des câbles,
# un treuil — et les plus longs glaçons de la rangée.
def gradins(at, x0, x1, z0, z1, y0, y1, n, var=0.0, mat='peinture', pas=None):
    """un puits vu d'en haut, ramené de face : n cadres emboîtés qui
    s'enfoncent de y0 à y1"""
    w = min(x1 - x0, z1 - z0) / 2
    p = pas or w / (n + 1.2)
    for k in range(n):
        d = k * p
        ya, yb = y0 + (y1 - y0) * k / n, y0 + (y1 - y0) * (k + 1) / n
        xa, xb, za, zb = x0 + d, x1 - d, z0 + d, z1 - d
        at.boite(mat, xa, xb, zb - p, zb, ya, yb, var + 0.25 * k)
        at.boite(mat, xa, xb, za, za + p, ya, yb, var + 0.25 * k)
        at.boite(mat, xa, xa + p, za + p, zb - p, ya, yb, var - 0.2 * k)
        at.boite(mat, xb - p, xb, za + p, zb - p, ya, yb, var - 0.2 * k)
    d = n * p
    return x0 + d, x1 - d, z0 + d, z1 - d


def puits_fenetre(mo, P, mats, a, b, z0, z1, i):
    xa, xb, za, zb = gradins(mo, a, b, z0, z1, 0.0, 0.04, 3, 0.2, pas=0.013)
    mo.boite('lueur', xa, xb, za, zb, 0.04, 0.044, 0)
    for t in (0.2, 0.4, 0.6, 0.8):
        x = a + (b - a) * t
        mo.tube('tuyau', (x, -0.01, z0), (x, -0.01, z1), 0.0035, seg=8)


def puits_dessous(mo, x0, pas, i):
    glacons(mo, random.Random(120 + i), x0 + 0.01, x0 + pas - 0.01, -0.2, -0.02, 14, 0.056, 0.0065)


def puits_buse(mo, x, k):
    tuyere(mo, x, 'lueur-vive')
    glacons(mo, random.Random(220 + k), x - 0.05, x + 0.05, 0.0, -0.045, 9, 0.09, 0.006)


def puits_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    a, b, c, d = gradins(at, xa, xb, z0, z1, 0.0, yf - 0.012, 5, 0.1 * i)
    at.boite('lueur', a, b, c, d, yf - 0.012, yf - 0.008, 0)
    voile(P, mats['halo'], a - 0.02, b + 0.02, c - 0.02, d + 0.02, yf - 0.02, lambda u, v: 1 - math.hypot(u - 0.5, v - 0.5) * 1.7, 12, 10, 'halo')
    # deux câbles qui plongent, et la sonde au bout
    cx = (xa + xb) / 2
    for dx in (-0.012, 0.012):
        at.tube('tuyau', (cx + dx, -0.004, z1), (cx + dx, -0.004, z0 + 0.1), 0.0028, seg=8)
    at.tube('peinture', (cx, -0.004, z0 + 0.065), (cx, -0.004, z0 + 0.105), 0.019, 0.3, seg=20)
    at.coussin('peinture', cx, z0 + 0.065, 0.019, 0.012, 0.019, -0.004, 0.3)
    at.tube('lueur-vive', (cx, -0.004, z0 + 0.078), (cx, -0.004, z0 + 0.083), 0.0195, seg=20)
    rng = random.Random(320 + i)
    glacons(at, rng, xa + 0.01, xb - 0.01, z1 - 0.002, -0.006, 10, 0.07, 0.006)
    voile(P, mats['brume'], xa, xb, z0, z0 + 0.1, -0.008, lambda u, v: (1 - v) ** 1.4, nom='brume')


def puits_regard(at, P, mats, x, i):
    # la margelle : des couronnes qui descendent, la lueur au fond
    for k in range(4):
        re = 0.077 - k * 0.014
        at.anneau('peinture', x, 0, re, re - 0.014, -0.043 + k * 0.005, -0.0215, 0.3 * k - 0.4, seg=48)
    at.disque('lueur', x, 0, 0.022, -0.0245, -0.0215, 0, seg=32)
    at.disque('lueur-vive', x, 0, (0.009, 0.013, 0.007, 0.011)[i], -0.0255, -0.0245, 0, seg=24)
    at.tube('tuyau', (x, -0.046, 0.076), (x, -0.046, 0.0), 0.0022, seg=6)


def puits_colonne(at, P, mats):
    a, b, c, d = gradins(at, -0.085, 0.085, -0.44, 0.44, -0.06, -0.016, 3, 0.2, pas=0.014)
    at.boite('lueur-fond', a, b, c, d, -0.016, -0.012, 0)
    voile(P, mats['halo'], a, b, c, c + 0.5, -0.0165, lambda u, v: 0.95 * (1 - v) ** 1.5, nom='halo')
    for dx in (-0.014, 0.014):
        at.tube('tuyau', (dx, -0.04, 0.44), (dx, -0.04, -0.2), 0.003, seg=8)
    at.tube('peinture', (0, -0.04, -0.3), (0, -0.04, -0.2), 0.024, 0.3, seg=24)
    at.coussin('peinture', 0, -0.3, 0.024, 0.016, 0.024, -0.04, 0.3)
    for z in (-0.275, -0.25):
        at.tube('lueur-vive', (0, -0.04, z), (0, -0.04, z + 0.006), 0.0245, seg=24)
    # l'échelle de profondeur
    for k in range(15):
        z = -0.36 + k * 0.05
        at.boite('blanc', b - 0.022 if k % 5 else b - 0.034, b - 0.004, z - 0.0012, z + 0.0012, -0.019, -0.016, 0)
    rng = random.Random(420)
    for zc in (-0.33, -0.11, 0.11, 0.33):
        glacons(at, rng, -0.1, 0.1, zc - 0.012, -0.05, 8, 0.07, 0.0055)


def puits_trappe(at, P, mats):
    at.disque('fond', 0, 0, 0.192, -0.024, -0.02, 0, seg=64)
    at.disque('lueur', 0, 0, 0.1, -0.026, -0.024, 0, seg=48)
    at.disque('lueur-vive', 0, 0, 0.034, -0.027, -0.026, 0, seg=32)
    for k, re in enumerate((0.196, 0.156, 0.116, 0.076)):
        at.anneau('peinture', 0, 0, re, re - 0.022, -0.062 + k * 0.009, -0.02, 0.3 * k - 0.3, seg=64)
    for k in range(8):
        barre_polaire(at, 'tuyau', 0, 0, 0.0, 0.18, k * 45, 0.0045, -0.07, -0.064, 0)
    at.disque('tuyau', 0, 0, 0.022, -0.078, -0.064, 0, seg=20)
    rng = random.Random(520)
    glacons(at, rng, -0.12, 0.12, -0.172, -0.05, 7, 0.06, 0.0055)


def puits_machinerie(at, P, mats):
    yc = -0.075
    # le treuil : deux tambours, leur câble spire à spire
    for s in (-1, 1):
        xa, xb = (s * 0.29, s * 0.13) if s > 0 else (s * 0.29, s * 0.13)
        x0, x1 = min(xa, xb), max(xa, xb)
        at.fut('peinture', x0, x1, 0.05, 0.2 * s, yc, -0.07, seg=36)
        for x in (x0, x1 - 0.01):
            at.fut('peinture', x, x + 0.01, 0.082, 0.4, yc, -0.07, seg=40)
        n = 13
        for k in range(n):
            x = x0 + 0.014 + k * (x1 - x0 - 0.028) / (n - 1)
            at.fut('tuyau', x - 0.0045, x + 0.0045, 0.058, 0, yc, -0.07, seg=32)
        at.boite('peinture', x0 - 0.012, x0, -0.172, 0.02, yc - 0.03, yc + 0.03, 0.3)
        at.boite('peinture', x1, x1 + 0.012, -0.172, 0.02, yc - 0.03, yc + 0.03, 0.3)
        xm = (x0 + x1) / 2
        at.tube('tuyau', (xm, yc - 0.058, -0.07), (xm, yc - 0.058, 0.2), 0.003, seg=8)
    cadre(at, -0.1, 0.1, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.1, 0.1, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    at.boite('fond', -0.08, 0.08, -0.145, 0.095, -0.04, -0.036, 0)
    # l'afficheur de profondeur : des barres, de moins en moins hautes
    for k in range(7):
        x = -0.066 + k * 0.022
        h = 0.2 * (1 - k / 8.0)
        at.boite('lueur' if k < 5 else 'lueur-vive', x - 0.007, x + 0.007, -0.13, -0.13 + h, -0.046, -0.04, 0)
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    raccords_lateraux(at, z=-0.15, volant=False)
    glacons(at, random.Random(620), -0.3, 0.3, -0.154, yc - 0.03, 6, 0.016, 0.004)


BIOMES['puits'] = dict(
    rangee='haut', graine=120, givre=1.15,
    palette=dict(ACIER_FROID=(0x1f, 0x2c, 0x42), PATINE=(0x3c, 0x4a, 0x60), ROUILLE=(0x3a, 0x30, 0x2e)),
    lueur=((0x06, 0x28, 0x86), (0x48, 0x94, 0xf2)),
    toles=[
        dict(tirage=[(0.14, 'grille', 0.14, 0.24, 0.14), (0.28, 'puisard', 0.16, 0.3, 0.14), (0.42, 'nervures', 0.16, 9, 0),
                     (0.54, 'matelas', 0.2, 9, 0.15), (0.62, 'hublot', 0.12, 0.2, 0.14), (0.76, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.12, 'grille', 0.14, 0.24, 0.14), (0.3, 'puisard', 0.16, 0.3, 0.14), (0.44, 'nervures', 0.16, 9, 0),
                     (0.54, 'serpentin', 0.16, 0.3, 0.14), (0.7, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.16, 'grille', 0.14, 0.26, 0.12), (0.32, 'puisard', 0.14, 0.26, 0.12), (0.46, 'boitier', 0.14, 9, 0.14),
                     (0.58, 'vanne', 0.1, 0.22, 0.14), (0.68, 'rayee', 0.16, 9, 0), (0.8, 'trappe', 0.14, 9, 0)]),
    ],
    panneaux=dict(puisard=lambda at, x0, x1, z0, z1, yf, var, fin: (
        cadre(at, x0, x1, z0, z1, yf, var, 0.012),
        at.boite('fond', x0 + 0.012, x1 - 0.012, z0 + 0.012, z1 - 0.012, 0.016, FOND_Y, 0),
        gradins(at, x0 + 0.012, x1 - 0.012, z0 + 0.012, z1 - 0.012, yf + 0.002, 0.016, 3, var, pas=0.011))),
    bord_haut=dict(fenetre=puits_fenetre, dessous=puits_dessous),
    bord_bas=dict(buse=puits_buse),
    baie=dict(remplit=puits_baie, profondeur=0.16, verre=False),
    baie_2=dict(regard=puits_regard),
    colonne=dict(contenu=puits_colonne),
    trappe=dict(contenu=puits_trappe, verrous=False),
    machinerie=dict(contenu=puits_machinerie),
)


# ================================================================= DORTOIR GELÉ
# l'aile des endormis (lore) : des caissons de sommeil, une veilleuse blanche
# derrière chaque vitre givrée, une silhouette qu'on devine. Rien n'y bouge :
# pas de machine qui tourne, des matelas isolants, le blanc froid de la charte.
def dormeur(at, x, z, s, y, mat='noir'):
    """la silhouette d'un endormi, tête et épaules, vue de face"""
    pts = [(x - 0.62 * s, z - 0.5 * s), (x - 0.6 * s, z - 0.1 * s), (x - 0.42 * s, z + 0.06 * s), (x - 0.15 * s, z + 0.14 * s)]
    for k in range(13):
        a = math.radians(215 - 250 * k / 12)
        pts.append((x + 0.27 * s * math.cos(a), z + 0.46 * s + 0.31 * s * math.sin(a)))
    pts += [(x + 0.15 * s, z + 0.14 * s), (x + 0.42 * s, z + 0.06 * s), (x + 0.6 * s, z - 0.1 * s), (x + 0.62 * s, z - 0.5 * s)]
    at.prisme(mat, pts, y - 0.002, y, 0)


def caisson(at, P, mats, x0, x1, z0, z1, y, graine=0, allume=True):
    """un caisson de sommeil couché : la coque, sa vitre longue, la veilleuse
    derrière, l'endormi à contre-jour, et le givre sur la vitre"""
    zc, r = (z0 + z1) / 2, (z1 - z0) / 2
    at.fut('peinture', x0 + r * 0.6, x1 - r * 0.6, r, 0.2 * (graine % 3 - 1), y + r, zc, seg=32)
    for x, s in ((x0 + r * 0.6, -1), (x1 - r * 0.6, 1)):
        at.coussin('peinture', x, zc, r * 0.6, r, r, y + r, 0.2 * (graine % 3 - 1))
        at.fut('tuyau', x - 0.004, x + 0.004, r + 0.003, 0, y + r, zc, seg=32)
    wa, wb = x0 + r * 0.9, x1 - r * 0.9
    wz = r * 0.56
    at.boite('noir', wa - 0.004, wb + 0.004, zc - wz - 0.004, zc + wz + 0.004, y - 0.004, y + 0.01, 0)
    at.boite('lueur-fond' if allume else 'fond', wa, wb, zc - wz, zc + wz, y - 0.005, y - 0.004, 0)
    if allume:
        # couché, la tête d'un côté : la silhouette tournée d'un quart de tour
        hx = wa + (wb - wa) * 0.2
        pts = []
        for k in range(17):
            a = 2 * math.pi * k / 16
            pts.append((hx + wz * 0.5 * math.cos(a), zc - wz * 0.1 + wz * 0.55 * math.sin(a)))
        at.prisme('noir', pts, -0.0065 + y, y - 0.005, 0)
        at.prisme('noir', [(hx + wz * 0.5, zc - wz * 0.55), (hx + wz * 0.9, zc - wz * 0.95), (wb, zc - wz * 0.95), (wb, zc + wz * 0.5), (hx + wz * 1.2, zc + wz * 0.6), (hx + wz * 0.5, zc + wz * 0.3)], y - 0.0065, y - 0.005, 0)
    voile(P, mats['givre-vitre'], wa, wb, zc - wz, zc + wz, y - 0.0072, bords(largeur=0.3, haut=0.6, bas=1.5), 20, 8, 'givre-vitre')
    at.cylindre('ambre' if graine % 4 == 1 else 'lueur-vive', x1 - r * 0.45, zc + r * 0.55, 0.0045, y - 0.004, y + 0.004, 0, seg=12)


def dort_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    n = 5
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        zc = (z0 + z1) / 2
        mo.anneau('peinture', x, zc, 0.03, 0.021, -0.006, y, 0.2 * (k % 2), seg=28)
        allume = (k + i) % 4 != 3
        mo.disque('lueur-fond' if allume else 'noir', x, zc, 0.0215, 0.006, 0.01, 0, seg=24)
        if allume:
            dormeur(mo, x, zc - 0.004, 0.022, 0.004)
    vitre(P, mats, a, b, z0, z1, -0.008, givre=dict(largeur=0.22, haut=0.7, bas=1.3))


def dort_dessous(mo, x0, pas, i):
    glacons(mo, random.Random(130 + i), x0 + 0.01, x0 + pas - 0.01, -0.2, -0.02, 7, 0.04, 0.005)


def dort_buse(mo, x, k):
    tuyere(mo, x, 'lueur')
    glacons(mo, random.Random(230 + k), x - 0.045, x + 0.045, 0.0, -0.045, 5, 0.05)


def dort_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.35 + 0.3 * (1 - abs(v - 0.5) * 2), nom='halo')
    h = (z1 - z0 - 0.03) / 3
    for k in range(3):
        za = z0 + 0.01 + k * (h + 0.005)
        caisson(at, P, mats, xa + 0.012, xb - 0.012, za, za + h, 0.0, graine=3 * i + k, allume=(3 * i + k) % 5 != 2)
        at.boite('peinture', xa, xb, za - 0.005, za, -0.004, yf, 0.3)
    for x in (xa + 0.004, xb - 0.004):
        at.boite('peinture', x - 0.004, x + 0.004, z0, z1, -0.006, yf, 0.5)


def dort_regard(at, P, mats, x, i):
    at.disque('peinture', x, 0, 0.076, -0.03, -0.0215, 0.3 * (i % 2), seg=48)
    at.coussin('peinture', x, 0, 0.066, 0.066, 0.012, -0.03, -0.3)
    allume = i != 2
    at.boite('noir', x - 0.034, x + 0.034, -0.012, 0.036, -0.0445, -0.04, 0)
    at.boite('lueur-fond' if allume else 'fond', x - 0.03, x + 0.03, -0.008, 0.032, -0.0455, -0.0445, 0)
    if allume:
        dormeur(at, x, 0.004, 0.026, -0.0455)
    voile(P, mats['givre-vitre'], x - 0.03, x + 0.03, -0.008, 0.032, -0.0478, bords(largeur=0.3, haut=0.6, bas=1.4), 12, 8, 'givre-vitre')
    at.boite('tuyau', x - 0.022, x + 0.022, -0.04, -0.034, -0.0475, -0.04, 0)
    at.cylindre('ambre' if i == 1 else 'lueur-vive', x + 0.046, -0.03, 0.004, -0.045, -0.04, 0, seg=12)


def dort_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.3 + 0.4 * (1 - abs(u - 0.5) * 2), nom='halo')
    yc = -0.012
    # un caisson debout : la coque, la vitre haute, l'endormi en pied
    at.tube('peinture', (0, yc - 0.012, -0.36), (0, yc - 0.012, 0.36), 0.072, 0.1, seg=36)
    for z, s in ((-0.36, -1), (0.36, 1)):
        at.coussin('peinture', 0, z, 0.072, 0.05, 0.072, yc - 0.012, 0.1)
        at.tube('tuyau', (0, yc - 0.012, z - 0.005), (0, yc - 0.012, z + 0.005), 0.075, seg=36)
    y = yc - 0.086
    at.boite('noir', -0.042, 0.042, -0.29, 0.31, y, y + 0.02, 0)
    at.boite('lueur-fond', -0.037, 0.037, -0.285, 0.305, y - 0.001, y, 0)
    dormeur(at, 0, 0.19, 0.058, y - 0.001)
    at.prisme('noir', [(-0.036, 0.16), (0.036, 0.16), (0.03, -0.1), (0.026, -0.285), (-0.026, -0.285), (-0.03, -0.1)], y - 0.003, y - 0.001, 0)
    voile(P, mats['givre-vitre'], -0.037, 0.037, -0.285, 0.305, y - 0.0045, bords(largeur=0.34, haut=0.35, bas=0.5), 10, 30, 'givre-vitre')
    rng = random.Random(430)
    for zc in (-0.33, 0.33):
        glacons(at, rng, -0.1, 0.1, zc - 0.012, -0.066, 6, 0.04)


def dort_trappe(at, P, mats):
    at.disque('peinture', 0, 0, 0.192, -0.03, -0.02, -0.5, seg=64)
    at.coussin('peinture', 0, 0, 0.165, 0.165, 0.03, -0.03, 0.2)
    at.anneau('tuyau', 0, 0, 0.098, 0.08, -0.07, -0.05, 0, seg=48)
    at.boulons(0, 0, 0.089, 10, -0.07, rr=0.0036, var=0.2)
    at.disque('lueur-fond', 0, 0, 0.081, -0.058, -0.056, 0, seg=48)
    dormeur(at, 0, -0.012, 0.07, -0.058)
    voile(P, mats['givre-vitre'], -0.08, 0.08, -0.08, 0.08, -0.0615,
          lambda u, v: (math.hypot(u - 0.5, v - 0.5) * 2 - 0.5) / 0.5, 20, 20, 'givre-vitre')
    at.boite('tuyau', -0.05, 0.05, -0.15, -0.136, -0.066, -0.04, 0)
    for x in (-0.05, 0.05):
        at.boite('tuyau', x - 0.006, x + 0.006, -0.15, -0.136, -0.06, -0.03, 0)
    at.cylindre('lueur-vive', 0.0, 0.135, 0.007, -0.062, -0.052, 0, seg=14)
    at.anneau('givre', 0, 0, 0.191, 0.181, -0.034, -0.03, 0, seg=64)


def dort_machinerie(at, P, mats):
    yc = -0.085
    for s in (-1, 1):
        x = s * 0.235
        # les bouteilles du mélange de sommeil, couchées l'une sur l'autre
        for z in (-0.11, 0.02):
            at.fut('blanc', x - 0.07, x + 0.07, 0.052, 0, yc, z, seg=32)
            for sx in (-1, 1):
                at.coussin('blanc', x + sx * 0.07, z, 0.024, 0.052, 0.052, yc, 0)
            at.fut('tuyau', x - 0.012, x + 0.012, 0.055, 0, yc, z, seg=32)
        at.tube('tuyau', (x, yc - 0.03, 0.07), (x, yc - 0.03, 0.17), 0.008, seg=10)
    at.fut('tuyau', -0.235, 0.235, 0.008, 0, yc - 0.03, 0.17, seg=10)
    cadre(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    # le pupitre de veille : un écran par endormi, une trace lente
    for k, (xa, xb) in enumerate(((-0.092, -0.004), (0.004, 0.092))):
        for j, (za, zb) in enumerate(((-0.14, -0.03), (-0.02, 0.09))):
            ecran(at, xa, xb, za, zb, -0.05, graine=k * 2 + j, forme='ecg' if (k + j) % 3 else 'onde')
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    raccords_lateraux(at, z=-0.15, volant=False)


BIOMES['dortoir'] = dict(
    rangee='haut', graine=130, givre=0.9, force=0.85,
    palette=dict(ACIER_FROID=(0x29, 0x36, 0x46), PATINE=(0x4c, 0x58, 0x64), ROUILLE=(0x42, 0x36, 0x30), ISOLANT=(0x5a, 0x62, 0x6a)),
    lueur=((0x4a, 0x7c, 0xa8), (0xd6, 0xe8, 0xf5)),
    toles=[
        dict(tirage=[(0.34, 'matelas', 0.16, 9, 0.14), (0.44, 'grille', 0.14, 0.24, 0.14), (0.54, 'nervures', 0.16, 9, 0),
                     (0.62, 'hublot', 0.12, 0.2, 0.14), (0.76, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.36, 'matelas', 0.16, 9, 0.14), (0.44, 'grille', 0.14, 0.24, 0.14), (0.52, 'nervures', 0.16, 9, 0),
                     (0.6, 'hublot', 0.12, 0.2, 0.14), (0.72, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.2, 'matelas', 0.16, 9, 0.12), (0.34, 'grille', 0.14, 0.26, 0.12), (0.48, 'boitier', 0.14, 9, 0.14),
                     (0.6, 'vanne', 0.1, 0.22, 0.14), (0.72, 'serpentin', 0.14, 0.26, 0.12), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=dort_fenetre, dessous=dort_dessous),
    bord_bas=dict(buse=dort_buse),
    baie=dict(remplit=dort_baie, profondeur=0.13, verre=True),
    baie_2=dict(regard=dort_regard),
    colonne=dict(contenu=dort_colonne, brides=(-0.33, 0.33)),
    trappe=dict(contenu=dort_trappe),
    machinerie=dict(contenu=dort_machinerie),
)
