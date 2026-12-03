"""LA RANGÉE DU MILIEU — le liquide : collecteurs, station de pompage,
laboratoire, infirmerie. Chargé par biomes.py."""


# ============================================================ STATION DE POMPAGE
# ce qui fait circuler le liquide dans la station : des volutes de pompe, des
# volants de vanne, des manomètres, et l'eau qu'on voit par les regards — le
# cyan de la charte. Le calcaire coule sous chaque joint.
def eau(at, x0, x1, z0, z1, niv, y, vive=True):
    """une eau derrière une vitre : le corps sombre qui luit à peine, et la
    surface, un trait vif"""
    zs = z0 + (z1 - z0) * niv
    at.boite('lueur', x0, x1, z0, zs, y - 0.002, y, 0)
    if vive:
        at.boite('lueur-vive', x0, x1, zs - 0.003, zs, y - 0.0035, y - 0.002, 0)


def pompe_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.034
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    eau(mo, a, b, z0, z1, (0.62, 0.48, 0.7, 0, 0.55)[i], y)
    for t in (0.18, 0.5, 0.82):
        x = a + (b - a) * t
        mo.tube('tuyau', (x, 0.012, z1), (x, 0.012, z0 + 0.026), 0.0075, seg=12)
        mo.tube('tuyau', (x, 0.012, z0 + 0.012), (x, 0.012, z0 + 0.03), 0.013, seg=14)
    vitre(P, mats, a, b, z0, z1, -0.008)


def pompe_buse(mo, x, k):
    mo.tube('tuyau', (x, -0.03, 0.0), (x, -0.03, -0.062), 0.024, seg=24)
    for z in (-0.02, -0.07):
        mo.tube('tuyau', (x, -0.03, z + 0.008), (x, -0.03, z), 0.034, seg=24)
    mo.tube('lueur', (x, -0.03, -0.0702), (x, -0.03, -0.074), 0.027, seg=24)
    mo.volant(x, -0.042, 0.019, -0.066)


def volute(at, cx, cz, yc, R=0.066, sortie=None, var=0.0):
    """une pompe centrifuge vue de face : le corps, la volute qui enfle en
    tournant jusqu'au refoulement (vertical, à droite), le fond boulonné"""
    at.disque('peinture', cx, cz, R, yc - 0.03, yc + 0.03, var, seg=48)
    pts, rs = [], []
    for k in range(34):
        t = k / 33
        a = math.radians(95 + 265 * t)
        pts.append((cx + (R + 0.004 + 0.012 * t) * math.cos(a), yc, cz + (R + 0.004 + 0.012 * t) * math.sin(a)))
        rs.append(0.012 + 0.015 * t)
    xs = pts[-1][0]
    haut = sortie if sortie is not None else cz + R + 0.07
    pts.append((xs, yc, cz + 0.03))
    rs.append(0.027)
    pts.append((xs, yc, haut))
    rs.append(0.027)
    at.balaye('peinture', pts, rs, var, seg=20)
    at.tube('tuyau', (xs, yc, haut - 0.012), (xs, yc, haut), 0.036, seg=24)
    at.disque('peinture', cx, cz, R * 0.66, yc - 0.042, yc - 0.03, var + 0.4, seg=40)
    at.boulons(cx, cz, R * 0.55, 10, yc - 0.042, rr=0.0042, var=var)
    at.disque('tuyau', cx, cz, R * 0.3, yc - 0.062, yc - 0.042, 0, seg=24)
    at.anneau('tuyau', cx, cz, R * 0.4, R * 0.3, yc - 0.068, yc - 0.062, 0, seg=24)
    return xs


def pompe_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    at.boite('lueur-fond', xa, xb, z0, z1, yf - 0.002, yf, 0)
    # la bâche derrière les pompes : l'eau à mi-hauteur, qui les découpe
    eau(at, xa, xb, z0, z1, (0.46, 0.58, 0.4)[i % 3], yf - 0.002)
    cx, cz, yc = (xa + xb) / 2 - 0.012, z0 + 0.1, 0.034
    zh = z1 - 0.04
    xs = volute(at, cx, cz, yc, 0.064, sortie=zh, var=0.3 * (i - 1))
    # le collecteur, en haut, où refoulent les trois pompes
    at.tube('tuyau', (xa, yc, zh), (xb, yc, zh), 0.02, seg=20)
    at.tube('tuyau', (xs - 0.008, yc, zh), (xs + 0.008, yc, zh), 0.027, seg=20)
    # le tube de niveau, entre deux pompes
    x = xa + 0.022
    at.tube('noir', (x, yc - 0.02, z0 + 0.02), (x, yc - 0.02, zh - 0.03), 0.008, seg=14)
    niv = (0.55, 0.72, 0.4)[i % 3]
    zs = z0 + 0.02 + (zh - z0 - 0.05) * niv
    at.tube('lueur', (x, yc - 0.02, z0 + 0.02), (x, yc - 0.02, zs), 0.0085, seg=14)
    at.tube('lueur-vive', (x, yc - 0.02, zs - 0.004), (x, yc - 0.02, zs), 0.0088, seg=14)
    for z in (z0 + 0.02, zh - 0.03):
        at.tube('tuyau', (x, yc - 0.02, z - 0.006), (x, yc - 0.02, z + 0.006), 0.012, seg=14)
    cadran(at, cx + 0.005, z1 - 0.085, 0.022, yc - 0.02, (0.6, 0.45, 0.7)[i % 3])


def pompe_regard(at, P, mats, x, i):
    cadran(at, x, 0, 0.072, -0.022, (0.42, 0.66, 0.3, 0.58)[i])
    # le cadran rétro-éclairé : sans ce liseré, quatre ronds noirs une fois posés
    at.anneau('lueur', x, 0, 0.0585, 0.054, -0.0262, -0.025, 0, seg=48)


def pompe_colonne(at, P, mats):
    at.boite('lueur-fond', -0.085, 0.085, -0.44, 0.44, -0.0125, -0.012, 0)
    yc = -0.044
    at.tube('tuyau', (-0.03, yc, -0.44), (-0.03, yc, 0.44), 0.028, seg=28)
    for z in (-0.4, -0.22, 0.0, 0.22, 0.4):
        at.tube('tuyau', (-0.03, yc, z - 0.006), (-0.03, yc, z + 0.006), 0.037, seg=28)
    x, y = 0.048, -0.03
    at.tube('noir', (x, y, -0.4), (x, y, 0.4), 0.0105, seg=16)
    at.tube('lueur', (x, y, -0.4), (x, y, 0.07), 0.011, seg=16)
    at.tube('lueur-vive', (x, y, 0.065), (x, y, 0.071), 0.0113, seg=16)
    for z in (-0.4, 0.4):
        at.tube('tuyau', (-0.03, yc, z), (x, y, z), 0.007, seg=10)
        at.tube('tuyau', (x, y, z - 0.012), (x, y, z + 0.012), 0.014, seg=14)
    for k in range(17):
        z = -0.36 + k * 0.045
        at.boite('blanc', x + 0.014, x + (0.03 if k % 4 == 0 else 0.022), z - 0.0012, z + 0.0012, y - 0.001, y + 0.004, 0)
    for z in (-0.22, 0.22):
        at.volant(-0.03, z, 0.04, yc - 0.046)


def pompe_trappe(at, P, mats):
    at.disque('peinture', 0, 0, 0.192, -0.03, -0.02, -0.5, seg=64)
    at.anneau('tuyau', 0, 0, 0.188, 0.168, -0.034, -0.03, 0, seg=64)
    at.disque('peinture', 0, 0, 0.098, -0.05, -0.03, 0.3, seg=48)
    at.boulons(0, 0, 0.082, 10, -0.05, rr=0.005, var=0.3)
    at.disque('tuyau', 0, 0, 0.034, -0.08, -0.05, 0, seg=24)
    at.volant(0, 0, 0.148, -0.09, rayons=6, tube=0.0115)
    for a in (40, 140):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        at.disque('lueur', 0.128 * c, -0.128 * s, 0.014, -0.036, -0.03, 0, seg=20)
        at.anneau('tuyau', 0.128 * c, -0.128 * s, 0.02, 0.013, -0.04, -0.03, 0, seg=20)


def pompe_machinerie(at, P, mats):
    yc, z = -0.075, -0.065
    # le moteur, couché, ses ailettes de refroidissement
    at.fut('peinture', -0.3, -0.07, 0.072, 0.2, yc, z, seg=40)
    for k in range(11):
        x = -0.282 + k * 0.019
        at.fut('lame', x, x + 0.007, 0.08, 0, yc, z, seg=40)
    at.fut('tuyau', -0.33, -0.3, 0.062, 0, yc, z, seg=32)
    at.fut('noir', -0.334, -0.33, 0.05, 0, yc, z, seg=32)
    at.boite('peinture', -0.22, -0.14, z + 0.066, z + 0.104, yc - 0.032, yc + 0.03, 0.5)
    voyant(at, -0.18, z + 0.085, yc - 0.032)
    # l'accouplement, sous son carter rayé
    at.fut('tuyau', -0.07, -0.01, 0.026, 0, yc, z, seg=24)
    at.fut('rayures', -0.058, -0.022, 0.034, 0, yc, z, seg=24)
    # la pompe, de profil : le corps, l'aspiration dans l'axe, le refoulement vers le haut
    at.fut('peinture', -0.01, 0.075, 0.088, -0.3, yc, z, seg=44)
    for x in (-0.012, 0.07):
        at.fut('tuyau', x, x + 0.008, 0.094, 0, yc, z, seg=44)
    at.fut('tuyau', 0.075, 0.41, 0.03, 0, yc, z, seg=24)
    for x in (0.1, 0.24):
        at.fut('tuyau', x, x + 0.012, 0.042, 0, yc, z, seg=24)
    at.volant(0.31, z, 0.04, yc - 0.05)
    at.tube('peinture', (0.032, yc, z + 0.06), (0.032, yc, 0.13), 0.03, -0.3, seg=24)
    at.tube('tuyau', (0.032, yc, 0.118), (0.032, yc, 0.13), 0.042, seg=24)
    at.balaye('tuyau', [(0.032, yc, 0.13)] + arc(0.092, 0.13, 0.06, 180, 90, yc, 10)[1:] + [(0.3, yc, 0.19)], 0.026, seg=18)
    cadran(at, 0.19, 0.075, 0.05, yc + 0.01, 0.62)
    at.tube('tuyau', (0.19, yc + 0.006, 0.125), (0.19, yc + 0.006, 0.164), 0.005, seg=8)
    cadran(at, -0.03, 0.1, 0.03, yc + 0.02, 0.4)
    # les plots du châssis
    for x in (-0.25, -0.11, 0.03):
        at.boite('peinture', x - 0.03, x + 0.03, -0.172, z - 0.066, yc - 0.03, yc + 0.03, 0.4)
    at.fut('tuyau', -0.41, -0.334, 0.016, 0, yc + 0.03, z - 0.05, seg=16)


BIOMES['pompage'] = dict(
    rangee='milieu', graine=200,
    palette=dict(ACIER_FROID=(0x26, 0x35, 0x40), PATINE=(0x40, 0x4c, 0x52), ROUILLE=(0x5e, 0x36, 0x20)),
    lueur=((0x0c, 0x44, 0x78), (0x63, 0xb7, 0xe6)),
    toles=[
        dict(tirage=[(0.1, 'grille', 0.14, 0.24, 0.14), (0.24, 'vanne', 0.12, 0.24, 0.14), (0.38, 'nervures', 0.16, 9, 0),
                     (0.48, 'cadran', 0.12, 0.2, 0.14), (0.58, 'hublot', 0.12, 0.2, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.1, 'grille', 0.14, 0.24, 0.14), (0.26, 'vanne', 0.12, 0.24, 0.14), (0.4, 'nervures', 0.16, 9, 0),
                     (0.5, 'cadran', 0.12, 0.2, 0.14), (0.56, 'boitier', 0.14, 9, 0.14), (0.72, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.16, 'grille', 0.14, 0.26, 0.12), (0.34, 'vanne', 0.1, 0.24, 0.12), (0.46, 'cadran', 0.1, 0.2, 0.12),
                     (0.6, 'boitier', 0.14, 9, 0.14), (0.7, 'rayee', 0.16, 9, 0), (0.82, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=pompe_fenetre),
    bord_bas=dict(buse=pompe_buse, treillis=True),
    baie=dict(remplit=pompe_baie, profondeur=0.085),
    baie_2=dict(regard=pompe_regard),
    colonne=dict(contenu=pompe_colonne, brides=(-0.33, 0.33)),
    trappe=dict(contenu=pompe_trappe, verrous=False),
    machinerie=dict(contenu=pompe_machinerie),
)


# ================================================================== COLLECTEURS
# là où tous les circuits se rejoignent : de gros collecteurs couchés, des
# piquages en peigne, une vanne à chaque descente, des regards où l'eau passe.
# La station de pompage a des volutes et des cadrans ; ici, des nourrices.
def descente(at, x, za, zb, y, r=0.009, regard=None, volant=True, mat='lueur'):
    """un piquage vertical : ses deux brides, sa vanne, et un tronçon de
    verre où l'on voit passer l'eau"""
    at.tube('tuyau', (x, y, za), (x, y, zb), r, seg=14)
    for z in (za + 0.006, zb - 0.006):
        at.tube('tuyau', (x, y, z - 0.004), (x, y, z + 0.004), r * 1.6, seg=14)
    if regard:
        z0, z1 = regard
        at.tube(mat, (x, y, z0), (x, y, z1), r * 1.08, seg=14)
        for z in (z0, z1):
            at.tube('tuyau', (x, y, z - 0.003), (x, y, z + 0.003), r * 1.5, seg=14)
    if volant:
        zc = za + (zb - za) * 0.72
        at.tube('peinture', (x, y, zc - 0.011), (x, y, zc + 0.011), r * 1.5, 0.3, seg=14)
        at.volant(x, zc, r * 2.2, y - r * 2.6)


def coll_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.55 * (1 - v) ** 1.3, nom='halo')
    mo.tube('tuyau', (a, 0.008, z1 - 0.022), (b, 0.008, z1 - 0.022), 0.014, seg=16)
    n = 6
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        descente(mo, x, z0, z1 - 0.03, 0.008, r=0.0065, regard=(z0 + 0.016, z0 + 0.016 + 0.03 + 0.012 * ((k + i) % 3)), volant=False)
    vitre(P, mats, a, b, z0, z1, -0.008)


def coll_buse(mo, x, k):
    for dx in (-0.026, 0.026):
        mo.tube('tuyau', (x + dx, -0.03, 0.0), (x + dx, -0.03, -0.05), 0.014, seg=18)
        mo.tube('tuyau', (x + dx, -0.03, -0.05), (x + dx, -0.03, -0.058), 0.02, seg=18)
        mo.tube('lueur', (x + dx, -0.03, -0.0582), (x + dx, -0.03, -0.061), 0.015, seg=18)
    mo.fut('tuyau', x - 0.05, x + 0.05, 0.011, 0, -0.03, -0.024, seg=14)


def coll_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.7 * (1 - v) ** 1.6, nom='halo')
    yc = 0.04
    zh, zl = z1 - 0.062, z0 + 0.04
    # la nourrice du haut, bombée aux deux bouts, et le retour en bas
    at.tube('peinture', (xa - 0.02, yc, zh), (xb + 0.02, yc, zh), 0.042, 0.2 * (i - 1), seg=36)
    for x in (xa + 0.03, (xa + xb) / 2, xb - 0.03):
        at.tube('tuyau', (x - 0.005, yc, zh), (x + 0.005, yc, zh), 0.046, seg=36)
    at.tube('tuyau', (xa, yc, zl), (xb, yc, zl), 0.022, seg=24)
    n = 4
    for k in range(n):
        x = xa + (k + 0.5) * (xb - xa) / n
        niv = 0.03 + 0.016 * ((k + 2 * i) % 4)
        descente(at, x, zl + 0.02, zh - 0.04, yc - 0.02, r=0.0105, regard=(zl + 0.03, zl + 0.03 + niv))
    cadran(at, (xa + xb) / 2, zh + 0.006, 0.02, yc - 0.044, (0.5, 0.7, 0.35)[i % 3])


def coll_regard(at, P, mats, x, i):
    # un collecteur vu par le bout : l'eau qui tourne derrière sa crépine
    at.disque('lueur', x, 0, 0.076, -0.0245, -0.0215, 0, seg=48)
    pts = []
    for k in range(60):
        t = k / 59
        a = 2 * math.pi * (1.6 * t) + i * 1.3
        pts.append((x + 0.066 * (1 - t) * math.cos(a), -0.0255, 0.066 * (1 - t) * math.sin(a)))
    at.balaye('lueur-vive', pts, [0.0045 * (1 - k / 59) + 0.001 for k in range(60)], seg=6)
    for rr in (0.03, 0.056):
        at.balaye('tuyau', [(x + rr * math.cos(a), -0.034, rr * math.sin(a)) for a in [2 * math.pi * j / 40 for j in range(40)]], 0.0026, seg=6, ferme=True)
    for k in range(3):
        a = math.pi * k / 3 + 0.3 * i
        at.tube('tuyau', (x - 0.076 * math.cos(a), -0.034, -0.076 * math.sin(a)), (x + 0.076 * math.cos(a), -0.034, 0.076 * math.sin(a)), 0.0026, seg=6)
    at.disque('tuyau', x, 0, 0.011, -0.04, -0.03, 0, seg=14)


def coll_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.55 * (1 - abs(u - 0.5) * 2), nom='halo')
    yc = -0.042
    at.tube('peinture', (0, yc, -0.44), (0, yc, 0.44), 0.027, 0.1, seg=28)
    for k in range(6):
        z = -0.385 + k * 0.154
        s = 1 if k % 2 else -1
        at.tube('tuyau', (0, yc, z), (s * 0.085, yc, z), 0.011, seg=14)
        at.tube('lueur', (s * 0.036, yc, z), (s * 0.064, yc, z), 0.0118, seg=14)
        for xx in (0.033, 0.067):
            at.tube('tuyau', (s * xx - 0.003, yc, z), (s * xx + 0.003, yc, z), 0.016, seg=14)
        at.tube('tuyau', (0, yc, z - 0.006), (0, yc, z + 0.006), 0.033, seg=28)
        at.volant(-s * 0.05, z, 0.022, yc + 0.012)


def coll_trappe(at, P, mats):
    # le tampon plein : deux couronnes de boulons, des nervures, un bouchon de purge
    at.disque('peinture', 0, 0, 0.192, -0.036, -0.02, -0.5, seg=64)
    at.boulons(0, 0, 0.166, 20, -0.036, rr=0.0058, var=0.2)
    at.anneau('rayures', 0, 0, 0.142, 0.124, -0.039, -0.036, 0, seg=64)
    at.disque('peinture', 0, 0, 0.112, -0.052, -0.036, 0.3, seg=56)
    at.boulons(0, 0, 0.094, 12, -0.052, rr=0.005, var=0.3, phase=0.5)
    for k in range(6):
        barre_polaire(at, 'peinture', 0, 0, 0.03, 0.082, k * 60, 0.006, -0.062, -0.052, 0.5)
    at.disque('tuyau', 0, 0, 0.03, -0.074, -0.052, 0, seg=6)
    at.disque('lueur', 0, 0, 0.012, -0.0755, -0.074, 0, seg=16)


def coll_machinerie(at, P, mats):
    yc = -0.08
    # la nourrice sur ses berceaux, cinq piquages dessus
    at.fut('peinture', -0.27, 0.27, 0.07, 0.1, yc, -0.075, seg=44)
    for s in (-1, 1):
        at.coussin('peinture', s * 0.27, -0.075, 0.04, 0.07, 0.07, yc, 0.1)
        at.fut('tuyau', s * 0.262 - 0.006, s * 0.262 + 0.006, 0.074, 0, yc, -0.075, seg=44)
        at.boite('peinture', s * 0.17 - 0.03, s * 0.17 + 0.03, -0.172, -0.1, yc - 0.05, yc + 0.05, 0.4)
    at.fut('tuyau', -0.008, 0.008, 0.074, 0, yc, -0.075, seg=44)
    for k in range(5):
        x = -0.2 + k * 0.1
        descente(at, x, -0.01, 0.2 if k % 2 == 0 else 0.15, yc, r=0.013, regard=(0.03, 0.06 + 0.012 * (k % 3)), volant=(k % 2 == 1))
    at.fut('tuyau', -0.2, 0.2, 0.011, 0, yc + 0.02, 0.19, seg=14)
    cadran(at, 0.1, -0.075, 0.04, yc - 0.068, 0.6)
    cadran(at, -0.1, -0.075, 0.04, yc - 0.068, 0.35)
    # le regard de niveau, le long du corps
    at.boite('noir', -0.05, 0.05, -0.085, -0.065, yc - 0.073, yc - 0.066, 0)
    at.boite('lueur', -0.046, 0.02, -0.081, -0.069, yc - 0.0745, yc - 0.073, 0)
    for xx in (-0.3, 0.3):
        voyant(at, xx, 0.1, -0.012)
    raccords_lateraux(at, z=-0.075, y=yc)


BIOMES['collecteurs'] = dict(
    rangee='milieu', graine=210,
    palette=dict(ACIER_FROID=(0x24, 0x35, 0x41), PATINE=(0x3e, 0x4c, 0x54), ROUILLE=(0x60, 0x38, 0x22)),
    lueur=((0x08, 0x4a, 0x70), (0x52, 0xc4, 0xe0)),
    toles=[
        dict(tirage=[(0.2, 'vanne', 0.1, 0.24, 0.14), (0.3, 'grille', 0.14, 0.24, 0.14), (0.44, 'nervures', 0.16, 9, 0),
                     (0.52, 'hublot', 0.12, 0.2, 0.14), (0.6, 'boitier', 0.14, 9, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.22, 'vanne', 0.1, 0.24, 0.14), (0.32, 'grille', 0.14, 0.24, 0.14), (0.46, 'nervures', 0.16, 9, 0),
                     (0.52, 'cadran', 0.12, 0.2, 0.14), (0.6, 'boitier', 0.14, 9, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.24, 'vanne', 0.1, 0.24, 0.12), (0.4, 'grille', 0.14, 0.26, 0.12), (0.56, 'boitier', 0.14, 9, 0.14),
                     (0.64, 'cadran', 0.1, 0.2, 0.12), (0.72, 'rayee', 0.16, 9, 0), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=coll_fenetre),
    bord_bas=dict(buse=coll_buse),
    baie=dict(remplit=coll_baie, meneaux=(0.0,), profondeur=0.1),
    baie_2=dict(regard=coll_regard),
    colonne=dict(contenu=coll_colonne, brides=()),
    trappe=dict(contenu=coll_trappe),
    machinerie=dict(contenu=coll_machinerie),
)


# ================================================================== LABORATOIRE
# là où l'on a étudié le liquide (lore : les expériences sur le volume). Des
# éprouvettes en râtelier, des écrans à trace, des cuves d'échantillon où
# quelque chose flotte — de l'inox, peu de rouille, une lumière plus blanche.
def labo_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.45 * (1 - v) ** 1.2, nom='halo')
    mo.boite('inox', a, b, z0 + 0.012, z0 + 0.02, -0.004, y, 0)
    mo.boite('inox', a, b, z0 + 0.056, z0 + 0.061, 0.002, y, 0)
    n = 9
    for k in range(n):
        x = a + (k + 0.5) * (b - a) / n
        eprouvette(mo, x, z0 + 0.02, 0.072, 0.0085, 0.014, (0.7, 0.4, 0.85, 0.0, 0.55, 0.3, 0.75)[(k + 3 * i) % 7])
    vitre(P, mats, a, b, z0, z1, -0.008)


def labo_buse(mo, x, k):
    mo.tube('inox', (x, -0.03, 0.0), (x, -0.03, -0.045), 0.02, seg=24)
    mo.tube('tuyau', (x, -0.03, -0.014), (x, -0.03, -0.022), 0.028, seg=24)
    mo.tube('noir', (x, -0.03, -0.045), (x, -0.03, -0.082), 0.017, seg=20)
    mo.tube('lueur', (x, -0.03, -0.05), (x, -0.03, -0.07 + 0.006 * k), 0.0176, seg=20)
    mo.coussin('noir', x, -0.082, 0.017, 0.012, 0.017, -0.03, 0)


def labo_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.5 * (1 - v) ** 1.5, nom='halo')
    yc = 0.03
    # la paillasse d'inox, et dessus, selon la travée : le râtelier, la cuve, l'écran
    at.boite('inox', xa, xb, z0 + 0.05, z0 + 0.062, -0.004, yf, 0)
    at.boite('peinture', xa + 0.01, xb - 0.01, z0, z0 + 0.05, 0.004, yf, 0.3)
    for k in range(3):
        x = xa + 0.03 + k * (xb - xa - 0.06) / 2
        at.boite('peinture', x - 0.03, x + 0.03, z0 + 0.008, z0 + 0.042, 0.0, 0.004, -0.2)
        at.boite('tuyau', x - 0.012, x + 0.012, z0 + 0.023, z0 + 0.027, -0.004, 0.0, 0)
    zb = z0 + 0.062
    if i == 1:
        # la cuve d'échantillon : un cylindre de verre, le liquide, ce qui y flotte
        cx = (xa + xb) / 2
        at.tube('noir', (cx, yc, zb), (cx, yc, zb + 0.19), 0.062, seg=40)
        at.tube('lueur-fond', (cx, yc, zb + 0.004), (cx, yc, zb + 0.15), 0.0625, seg=40)
        at.coussin('lueur-vive', cx - 0.006, zb + 0.08, 0.026, 0.034, 0.02, yc - 0.062, 0)
        for dx, dz, r in ((0.028, 0.125, 0.005), (-0.03, 0.06, 0.004), (0.02, 0.04, 0.003), (-0.018, 0.13, 0.0035)):
            at.coussin('lueur-vive', cx + dx, zb + dz, r, r, r, yc - 0.062, 0)
        for z in (zb, zb + 0.19):
            at.tube('inox', (cx, yc, z - 0.006), (cx, yc, z + 0.006), 0.068, seg=40)
        at.tube('tuyau', (cx, yc, zb + 0.196), (cx, yc, z1), 0.012, seg=14)
    elif i == 0:
        n = 6
        at.boite('inox', xa + 0.016, xb - 0.016, zb + 0.07, zb + 0.076, yc - 0.02, yc + 0.02, 0)
        for k in range(n):
            x = xa + 0.036 + k * (xb - xa - 0.072) / (n - 1)
            eprouvette(at, x, zb + 0.004, 0.105, 0.0125, yc, (0.8, 0.5, 0.3, 0.65, 0.0, 0.9)[k])
        ecran(at, xa + 0.03, xb - 0.03, zb + 0.13, z1 - 0.014, yc + 0.02, graine=3)
    else:
        ecran(at, xa + 0.02, xb - 0.02, zb + 0.1, z1 - 0.014, yc + 0.02, graine=5, forme='ecg')
        # un ballon sur son réchaud, un serpentin de verre
        cx = xa + 0.075
        at.coussin('noir', cx, zb + 0.04, 0.036, 0.036, 0.036, yc, 0)
        at.coussin('lueur', cx, zb + 0.03, 0.033, 0.024, 0.033, yc - 0.004, 0)
        at.tube('noir', (cx, yc, zb + 0.07), (cx, yc, zb + 0.092), 0.01, seg=12)
        at.balaye('inox', [(cx, yc, zb + 0.092)] + arc(cx + 0.05, zb + 0.092, 0.05, 180, 60, yc, 10)[1:], 0.004, seg=8)
        for k in range(4):
            eprouvette(at, xb - 0.1 + k * 0.026, zb + 0.004, 0.07, 0.009, yc, (0.5, 0.75, 0.3, 0.6)[k])


def labo_regard(at, P, mats, x, i):
    # une cuve d'observation : le liquide en suspension, immobile
    at.disque('lueur-fond', x, 0, 0.076, -0.0235, -0.0215, 0, seg=48)
    rx, rz = ((0.03, 0.036), (0.04, 0.026), (0.022, 0.044), (0.034, 0.03))[i]
    at.coussin('lueur', x + (0.004, -0.006, 0.0, 0.008)[i], (-0.004, 0.006, 0.0, -0.01)[i], rx, rz, 0.012, -0.03, 0)
    at.coussin('lueur-vive', x - 0.008, 0.008, rx * 0.4, rz * 0.4, 0.008, -0.038, 0)
    for dx, dz, r in ((0.04, 0.03, 0.005), (-0.044, -0.02, 0.004), (0.03, -0.045, 0.0035)):
        at.coussin('lueur', x + dx, dz, r, r, r * 0.6, -0.03, 0)
    for a in (0, 90, 180, 270):
        barre_polaire(at, 'inox', x, 0, 0.064, 0.077, a + 45, 0.004, -0.044, -0.0235, 0)


def labo_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.5 * (1 - abs(u - 0.5) * 2), nom='halo')
    yc = -0.04
    # la colonne de confinement : le liquide tient debout dans son tube
    at.tube('noir', (0, yc, -0.4), (0, yc, 0.4), 0.036, seg=32)
    at.tube('lueur-fond', (0, yc, -0.39), (0, yc, 0.18), 0.0365, seg=32)
    at.tube('lueur-vive', (0, yc, 0.176), (0, yc, 0.184), 0.0368, seg=32)
    rng = random.Random(440)
    for _ in range(12):
        r = rng.uniform(0.003, 0.007)
        at.coussin('lueur-vive', rng.uniform(-0.022, 0.022), rng.uniform(-0.36, 0.14), r, r, r, yc - 0.036, 0)
    at.coussin('lueur', 0.004, -0.12, 0.02, 0.05, 0.012, yc - 0.034, 0)
    for z in (-0.4, 0.4):
        at.tube('inox', (0, yc, z - 0.012), (0, yc, z + 0.012), 0.044, seg=32)
    for x in (-0.066, 0.066):
        at.tube('inox', (x, -0.024, -0.44), (x, -0.024, 0.44), 0.005, seg=10)
    for k in range(13):
        z = -0.36 + k * 0.06
        at.boite('blanc', 0.042, 0.06 if k % 3 == 0 else 0.052, z - 0.0012, z + 0.0012, -0.03, -0.024, 0)


def labo_trappe(at, P, mats):
    # la centrifugeuse : son rotor et ses six godets derrière le hublot du couvercle
    at.disque('inox', 0, 0, 0.192, -0.03, -0.02, 0, seg=64)
    at.disque('fond', 0, 0, 0.15, -0.032, -0.03, 0, seg=56)
    at.disque('lueur-fond', 0, 0, 0.148, -0.0335, -0.032, 0, seg=56)
    for k in range(6):
        a = math.radians(k * 60 + 10)
        barre_polaire(at, 'tuyau', 0, 0, 0.02, 0.1, k * 60 + 10, 0.007, -0.042, -0.0335, 0)
        cx, cz = 0.108 * math.cos(a), 0.108 * math.sin(a)
        at.disque('noir', cx, cz, 0.027, -0.046, -0.0335, 0, seg=24)
        at.disque('lueur' if k % 3 else 'lueur-vive', cx, cz, 0.019, -0.0475, -0.046, 0, seg=24)
    at.disque('tuyau', 0, 0, 0.03, -0.056, -0.0335, 0, seg=6)
    at.anneau('inox', 0, 0, 0.176, 0.15, -0.05, -0.03, 0, seg=64)
    at.boulons(0, 0, 0.163, 12, -0.05, rr=0.0042, var=0.2)


def labo_machinerie(at, P, mats):
    yc = -0.06
    # le pupitre d'analyse : trois écrans, un clavier de voyants, le râtelier
    at.boite('inox', -0.34, 0.34, -0.172, -0.16, yc - 0.06, 0.0, 0)
    at.boite('peinture', -0.3, 0.06, -0.16, 0.14, yc - 0.01, 0.0, 0.3)
    ecran(at, -0.285, -0.125, -0.02, 0.125, yc - 0.016, graine=11)
    ecran(at, -0.115, 0.045, -0.02, 0.125, yc - 0.016, graine=12, forme='ecg')
    ecran(at, -0.285, -0.17, -0.14, -0.04, yc - 0.016, graine=13, forme='ecg')
    at.boite('peinture', -0.16, 0.045, -0.14, -0.04, yc - 0.03, yc - 0.01, -0.3)
    for j in range(3):
        for k in range(8):
            x, z = -0.146 + k * 0.025, -0.122 + j * 0.03
            at.boite('lueur' if (j * 8 + k) % 5 == 0 else 'ambre' if (j * 8 + k) % 11 == 3 else 'noir', x - 0.007, x + 0.007, z - 0.008, z + 0.008, yc - 0.034, yc - 0.03, 0)
    # la cuve et le râtelier, à droite
    cx = 0.22
    at.tube('noir', (cx, yc - 0.01, -0.15), (cx, yc - 0.01, 0.1), 0.058, seg=36)
    at.tube('lueur-fond', (cx, yc - 0.01, -0.146), (cx, yc - 0.01, 0.04), 0.0585, seg=36)
    at.coussin('lueur-vive', cx - 0.004, -0.05, 0.024, 0.036, 0.016, yc - 0.068, 0)
    for z in (-0.155, 0.1):
        at.tube('inox', (cx, yc - 0.01, z - 0.006), (cx, yc - 0.01, z + 0.006), 0.064, seg=36)
    at.tube('tuyau', (cx, yc - 0.01, 0.106), (cx, yc - 0.01, 0.19), 0.012, seg=14)
    at.fut('tuyau', 0.0, cx, 0.012, 0, yc - 0.01, 0.185, seg=14)
    for k in range(4):
        eprouvette(at, 0.085 + k * 0.022, -0.158, 0.09, 0.0085, yc - 0.03, (0.6, 0.3, 0.8, 0.45)[k])
    at.boite('inox', 0.07, 0.165, -0.1, -0.094, yc - 0.045, yc - 0.015, 0)
    for xx in (-0.2, -0.04):
        voyant(at, xx, 0.165, yc - 0.01)
    at.boite('peinture', -0.3, 0.06, 0.14, 0.19, yc - 0.02, 0.0, 0.6)
    raccords_lateraux(at, z=-0.12, volant=False)


BIOMES['laboratoire'] = dict(
    rangee='milieu', graine=220, calcaire=0.5,
    palette=dict(ACIER_FROID=(0x2c, 0x39, 0x46), PATINE=(0x48, 0x54, 0x5e), ROUILLE=(0x4c, 0x38, 0x2c)),
    lueur=((0x10, 0x5c, 0x8c), (0x9a, 0xe2, 0xf2)),
    toles=[
        dict(tirage=[(0.12, 'grille', 0.14, 0.24, 0.14), (0.24, 'hublot', 0.12, 0.2, 0.14), (0.38, 'nervures', 0.16, 9, 0),
                     (0.5, 'boitier', 0.14, 9, 0.14), (0.58, 'cadran', 0.12, 0.2, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.1, 'grille', 0.14, 0.24, 0.14), (0.24, 'hublot', 0.12, 0.2, 0.14), (0.36, 'nervures', 0.16, 9, 0),
                     (0.5, 'boitier', 0.14, 9, 0.14), (0.56, 'matelas', 0.2, 9, 0.15), (0.72, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.16, 'grille', 0.14, 0.26, 0.12), (0.3, 'hublot', 0.1, 0.2, 0.12), (0.5, 'boitier', 0.14, 9, 0.14),
                     (0.6, 'cadran', 0.1, 0.2, 0.12), (0.7, 'rayee', 0.16, 9, 0), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    bord_haut=dict(fenetre=labo_fenetre, conduite='inox'),
    bord_bas=dict(buse=labo_buse),
    baie=dict(remplit=labo_baie, profondeur=0.11),
    baie_2=dict(regard=labo_regard),
    colonne=dict(contenu=labo_colonne, brides=(-0.22, 0.22)),
    trappe=dict(contenu=labo_trappe),
    machinerie=dict(contenu=labo_machinerie),
)


# =================================================================== INFIRMERIE
# des carreaux blancs, des lits sous leur rampe, une croix qui veille — le
# blanc froid de la charte, sans rouge ni vert (le rouge est à l'alerte, le
# vert à la serre). Le seul biome où le blanc l'emporte sur l'acier.
def croix(at, x, z, s, y, mat='lueur-vive', ep=0.002):
    at.boite(mat, x - s, x + s, z - s * 0.32, z + s * 0.32, y - ep, y, 0)
    at.boite(mat, x - s * 0.32, x + s * 0.32, z - s, z + s, y - ep, y, 0)


def carreaux(at, x0, x1, z0, z1, yf, var, fin):
    """la faïence : des carreaux blancs dans leur cadre d'acier, un fêlé, un manquant"""
    m = 0.012
    cadre(at, x0, x1, z0, z1, yf, var, m)
    at.boite('fond', x0 + m, x1 - m, z0 + m, z1 - m, 0.004, FOND_Y, 0)
    nx = max(2, round((x1 - x0 - 2 * m) / 0.034))
    nz = max(2, round((z1 - z0 - 2 * m) / 0.034))
    cw, ch = (x1 - x0 - 2 * m) / nx, (z1 - z0 - 2 * m) / nz
    manque = (fin.randrange(nx), fin.randrange(nz))
    for i in range(nx):
        for j in range(nz):
            if (i, j) == manque:
                continue
            xa, za = x0 + m + i * cw, z0 + m + j * ch
            at.boite('blanc', xa + 0.001, xa + cw - 0.001, za + 0.001, za + ch - 0.001, yf - 0.001, 0.004, fin.uniform(-1, 1))


def infi_fenetre(mo, P, mats, a, b, z0, z1, i):
    y = 0.03
    mo.boite('fond', a, b, z0, z1, y, y + 0.004, 0)
    voile(P, mats['halo'], a, b, z0, z1, y - 0.002, lambda u, v: 0.5 * v ** 1.2, nom='halo')
    # l'armoire à pharmacie : des portes blanches, une croix sur celle du milieu
    n = 4
    for k in range(n):
        xa, xb = a + k * (b - a) / n + 0.004, a + (k + 1) * (b - a) / n - 0.004
        mo.boite('blanc', xa, xb, z0 + 0.008, z1 - 0.022, 0.0, y, 0.3 * (k % 2))
        mo.boite('tuyau', xb - 0.012, xb - 0.008, (z0 + z1) / 2 - 0.016, (z0 + z1) / 2 + 0.008, -0.006, 0.0, 0)
        if (k + i) % 4 == 1:
            croix(mo, (xa + xb) / 2 - 0.006, (z0 + z1) / 2 - 0.004, 0.014, 0.0)
    mo.boite('lueur-vive', a + 0.01, b - 0.01, z1 - 0.014, z1 - 0.008, 0.0, 0.006, 0)
    vitre(P, mats, a, b, z0, z1, -0.008)


def infi_buse(mo, x, k):
    mo.tube('blanc', (x, -0.03, 0.0), (x, -0.03, -0.07), 0.026, seg=24)
    mo.coussin('blanc', x, -0.07, 0.026, 0.016, 0.026, -0.03, 0)
    mo.tube('tuyau', (x, -0.03, -0.014), (x, -0.03, -0.022), 0.031, seg=24)
    croix(mo, x, -0.045, 0.011, -0.0565, mat='lueur', ep=0.002)


def infi_baie(at, P, mats, xa, xb, z0, z1, i, yf):
    voile(P, mats['halo'], xa, xb, z0, z1, yf - 0.003, lambda u, v: 0.55 * v ** 1.4, nom='halo')
    # le mur carrelé du fond, à mi-hauteur
    nx = 8
    cw = (xb - xa) / nx
    for k in range(nx):
        for j in range(3):
            at.boite('blanc', xa + k * cw + 0.001, xa + (k + 1) * cw - 0.001, z0 + j * 0.034 + 0.001, z0 + (j + 1) * 0.034 - 0.001, yf - 0.006, yf, 0.3 * ((k + j) % 3 - 1))
    yc = 0.035
    # le lit : son sommier, le matelas, l'oreiller, les montants
    zl = z0 + 0.07
    at.boite('tuyau', xa + 0.02, xb - 0.02, zl - 0.008, zl, yc - 0.03, yc + 0.03, 0)
    at.boite('blanc', xa + 0.024, xb - 0.024, zl, zl + 0.022, yc - 0.03, yc + 0.03, 0.2)
    s = 1 if i % 2 == 0 else -1
    hx = (xa + 0.055) if s > 0 else (xb - 0.055)
    at.coussin('blanc', hx, zl + 0.03, 0.03, 0.012, 0.028, yc, 0.5)
    for x in (xa + 0.022, xb - 0.022):
        at.tube('tuyau', (x, yc, z0), (x, yc, zl + (0.07 if (x < (xa + xb) / 2) == (s > 0) else 0.035)), 0.005, seg=10)
    # le drap, qui épouse un corps (un patient, sans plus)
    at.coussin('blanc', (xa + xb) / 2 + s * 0.02, zl + 0.03, 0.085, 0.014, 0.03, yc - 0.004, -0.2)
    # la rampe, au-dessus : la veilleuse qui éclaire le lit
    at.boite('peinture', xa + 0.03, xb - 0.03, z1 - 0.03, z1 - 0.012, yc - 0.03, yc + 0.02, 0.4)
    at.boite('lueur-vive', xa + 0.04, xb - 0.04, z1 - 0.034, z1 - 0.03, yc - 0.026, yc + 0.012, 0)
    # la potence et sa poche, le moniteur
    px = (xb - 0.05) if s > 0 else (xa + 0.05)
    at.tube('tuyau', (px, yc + 0.02, z0), (px, yc + 0.02, z1 - 0.06), 0.004, seg=10)
    at.tube('tuyau', (px - 0.02, yc + 0.02, z1 - 0.06), (px + 0.02, yc + 0.02, z1 - 0.06), 0.003, seg=8)
    at.coussin('lueur', px - 0.016, z1 - 0.09, 0.012, 0.024, 0.008, yc + 0.02, 0)
    ecran(at, hx - 0.04 if s > 0 else hx - 0.04, hx + 0.04, zl + 0.085, zl + 0.14, yf - 0.012, graine=20 + i, forme='ecg')


def infi_regard(at, P, mats, x, i):
    at.disque('blanc', x, 0, 0.076, -0.026, -0.0215, 0.2 * i, seg=48)
    at.disque('noir', x, 0, 0.056, -0.028, -0.026, 0, seg=40)
    croix(at, x, 0, 0.04, -0.028, mat='lueur-vive' if i != 2 else 'lueur', ep=0.003)


def infi_colonne(at, P, mats):
    voile(P, mats['halo'], -0.085, 0.085, -0.44, 0.44, -0.0125, lambda u, v: 0.45 * v, nom='halo')
    yc = -0.042
    # deux bouteilles d'oxygène, blanches, leurs détendeurs et leur cadran
    for x in (-0.04, 0.04):
        at.tube('blanc', (x, yc, -0.42), (x, yc, 0.2), 0.033, 0.3 if x < 0 else -0.2, seg=28)
        at.coussin('blanc', x, 0.2, 0.033, 0.03, 0.033, yc, 0.3 if x < 0 else -0.2)
        at.tube('tuyau', (x, yc, 0.225), (x, yc, 0.28), 0.01, seg=12)
        at.volant(x, 0.285, 0.022, yc - 0.012, rayons=4)
        cadran(at, x, 0.36, 0.027, yc + 0.01, 0.7 if x < 0 else 0.3)
        at.tube('tuyau', (x, yc + 0.006, 0.28), (x, yc + 0.006, 0.34), 0.004, seg=8)
    croix(at, -0.04, -0.05, 0.02, yc - 0.0335, mat='lueur', ep=0.002)
    croix(at, 0.04, -0.05, 0.02, yc - 0.0335, mat='lueur', ep=0.002)
    for z in (-0.3, 0.05):
        at.boite('tuyau', -0.08, 0.08, z - 0.006, z + 0.006, yc - 0.038, yc - 0.03, 0)


def infi_trappe(at, P, mats):
    # le scialytique : la coupole blanche, sept lampes, la poignée au centre
    at.disque('blanc', 0, 0, 0.192, -0.036, -0.02, 0.1, seg=64)
    at.anneau('tuyau', 0, 0, 0.192, 0.178, -0.042, -0.02, 0, seg=64)
    for k in range(6):
        a = math.radians(k * 60 + 30)
        cx, cz = 0.108 * math.cos(a), 0.108 * math.sin(a)
        at.anneau('tuyau', cx, cz, 0.05, 0.04, -0.046, -0.036, 0, seg=32)
        at.disque('lueur-vive' if k != 4 else 'lueur', cx, cz, 0.041, -0.04, -0.036, 0, seg=32)
    at.anneau('tuyau', 0, 0, 0.05, 0.04, -0.046, -0.036, 0, seg=32)
    at.disque('lueur-vive', 0, 0, 0.041, -0.04, -0.036, 0, seg=32)
    at.disque('blanc', 0, 0, 0.018, -0.07, -0.04, 0, seg=20)


def infi_machinerie(at, P, mats):
    yc = -0.07
    # le poste de soins : l'autoclave à gauche, le moniteur au centre, l'armoire à droite
    at.boite('blanc', -0.31, -0.13, -0.172, 0.12, yc - 0.03, 0.0, 0.2)
    at.anneau('tuyau', -0.22, -0.03, 0.072, 0.058, yc - 0.05, yc - 0.03, 0, seg=40)
    at.disque('noir', -0.22, -0.03, 0.059, yc - 0.036, yc - 0.03, 0, seg=40)
    at.disque('lueur-fond', -0.22, -0.03, 0.05, yc - 0.038, yc - 0.036, 0, seg=36)
    at.boulons(-0.22, -0.03, 0.065, 8, yc - 0.05, rr=0.0035, var=0.2)
    at.boite('tuyau', -0.15, -0.14, -0.06, 0.0, yc - 0.056, yc - 0.03, 0)
    cadran(at, -0.26, 0.085, 0.022, yc - 0.03, 0.55)
    croix(at, -0.18, 0.085, 0.016, yc - 0.03, mat='lueur', ep=0.002)
    cadre(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, 0.02)
    rivets(at, -0.115, 0.115, -0.165, 0.115, -0.09, 0.5, retrait=0.01, pas=0.045, r=0.0036)
    at.boite('fond', -0.095, 0.095, -0.145, 0.095, -0.04, -0.036, 0)
    ecran(at, -0.092, 0.092, -0.03, 0.092, -0.05, graine=31, forme='ecg')
    ecran(at, -0.092, -0.004, -0.14, -0.04, -0.05, graine=32)
    ecran(at, 0.004, 0.092, -0.14, -0.04, -0.05, graine=33, forme='ecg')
    at.boite('blanc', 0.13, 0.31, -0.172, 0.12, yc - 0.03, 0.0, -0.1)
    for k in range(2):
        for j in range(3):
            xa, za = 0.136 + k * 0.086, -0.166 + j * 0.094
            at.boite('blanc', xa, xa + 0.082, za, za + 0.088, yc - 0.036, yc - 0.03, 0.3 * ((k + j) % 3 - 1))
            at.boite('tuyau', xa + 0.03, xa + 0.052, za + 0.07, za + 0.076, yc - 0.042, yc - 0.036, 0)
    croix(at, 0.22, 0.02, 0.022, yc - 0.0365, mat='lueur-vive', ep=0.003)
    at.boite('peinture', -0.135, 0.135, 0.115, 0.158, -0.1, 0.0, 0.7)
    for xx in (-0.09, 0.09):
        voyant(at, xx, 0.137, -0.1)
    raccords_lateraux(at, z=-0.15, volant=False)


BIOMES['infirmerie'] = dict(
    rangee='milieu', graine=230, calcaire=0.4, force=0.9,
    palette=dict(ACIER_FROID=(0x2d, 0x38, 0x44), PATINE=(0x4c, 0x56, 0x60), ROUILLE=(0x50, 0x3a, 0x2c)),
    lueur=((0x58, 0x86, 0xa8), (0xd6, 0xe8, 0xf5)),
    toles=[
        dict(tirage=[(0.3, 'carreaux', 0.14, 0.3, 0.12), (0.4, 'grille', 0.14, 0.24, 0.14), (0.52, 'nervures', 0.16, 9, 0),
                     (0.6, 'hublot', 0.12, 0.2, 0.14), (0.74, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.32, 'carreaux', 0.14, 0.3, 0.12), (0.4, 'grille', 0.14, 0.24, 0.14), (0.5, 'nervures', 0.16, 9, 0),
                     (0.58, 'boitier', 0.14, 9, 0.14), (0.72, 'trappe', 0.14, 9, 0)]),
        dict(tirage=[(0.2, 'carreaux', 0.14, 0.26, 0.12), (0.34, 'grille', 0.14, 0.26, 0.12), (0.5, 'boitier', 0.14, 9, 0.14),
                     (0.6, 'vanne', 0.1, 0.22, 0.14), (0.7, 'cadran', 0.1, 0.2, 0.12), (0.84, 'trappe', 0.14, 9, 0)]),
    ],
    panneaux=dict(carreaux=carreaux),
    bord_haut=dict(fenetre=infi_fenetre, conduite='inox'),
    bord_bas=dict(buse=infi_buse),
    baie=dict(remplit=infi_baie, profondeur=0.1),
    baie_2=dict(regard=infi_regard),
    colonne=dict(contenu=infi_colonne, brides=()),
    trappe=dict(contenu=infi_trappe, verrous=False),
    machinerie=dict(contenu=infi_machinerie),
)
