"""LES MODULES ENTIERS, BIOME PAR BIOME — la composition de chacun : son
contour, puis ce qu'on y range (biomes_module.py pour l'établi).

LA PREMIÈRE SÉRIE A ÉTÉ REFUSÉE (01/12 : « on voit que c'est organisé pareil,
et bien trop simple, il y a juste 2/3 éléments ») : douze pièces de coque
montées sur la même forme donnaient douze fois la même station, à la couleur
près. Ici chaque biome est une COUPE, comme la Serre du jeu : sa silhouette à
lui, ses étages, ses grandes machines, et de quoi remplir chaque étage.

Les repères : la grille de la mini-carte tient dans x de −0,38 à 7,13 (six
rangs) et z de −1,14 à 1,14 (trois voies). Un caisson fait 0,765 × 0,56 : il
cache le milieu de sa case. Ce qui doit se voir va donc dans les 0,59 de
libre entre deux rangs (les axes x = 0,675 + 1,35 k), dans les 0,30 entre deux
voies, et tout autour."""


def hors(x0, x1, trous):
    """ce qui reste de x0..x1 une fois ôtés les trous"""
    segs, x = [], x0
    for a, b in sorted(trous):
        if a > x:
            segs.append((x, min(a, x1)))
        x = max(x, b)
    if x < x1:
        segs.append((x, x1))
    return [s for s in segs if s[1] - s[0] > 0.02]


def bouteille(at, x, z, h, r, y, niv, var=0.0, mat='inox'):
    """une bouteille d'azote debout : sa jauge, son col givré"""
    zt = z + h * 0.74
    at.tube(mat, (x, y, z + 0.004), (x, y, zt), r, var, seg=20)
    at.coussin(mat, x, zt, r, r * 0.55, r, y, var)
    for zb in (z + h * 0.1, z + h * 0.6):
        at.tube('tuyau', (x, y, zb), (x, y, zb + 0.007), r * 1.07, seg=20)
    at.boite('noir', x - r * 0.22, x + r * 0.22, z + h * 0.2, z + h * 0.55, y - r - 0.003, y - r + 0.004, 0)
    at.boite('lueur', x - r * 0.12, x + r * 0.12, z + h * 0.22, z + h * (0.22 + 0.31 * niv), y - r - 0.0045, y - r - 0.003, 0)
    at.tube('tuyau', (x, y, zt + r * 0.4), (x, y, z + h), r * 0.24, seg=10)
    if getattr(at, 'givre', True):                          # le col ne givre que dans la rangée froide
        at.coussin('givre', x, zt + r * 0.5, r * 0.62, r * 0.3, r * 0.62, y, 0)
    at.tube('tuyau', (x, y, z + h - 0.012), (x, y, z + h), r * 0.4, seg=10)


def pompe(at, x, z, y, s=1.0, mat='peinture', sens=1):
    """un groupe de pompage posé : le moteur, la volute, la bride qui monte"""
    at.boite('peinture', x - 0.09 * s, x + 0.09 * s, z, z + 0.014 * s, y - 0.05 * s, y + 0.05 * s, 0.5)
    at.fut(mat, x - 0.085 * s * sens, x + 0.005 * s * sens, 0.036 * s, 0.3, y, z + 0.055 * s, seg=20) if sens > 0 else at.fut(mat, x - 0.005 * s, x + 0.085 * s, 0.036 * s, 0.3, y, z + 0.055 * s, seg=20)
    for k in range(4):
        xa = x - sens * (0.07 - 0.017 * k) * s
        at.fut('tuyau', xa - 0.003 * s, xa + 0.003 * s, 0.04 * s, 0, y, z + 0.055 * s, seg=20)
    xv = x + sens * 0.045 * s
    at.cylindre('tuyau', xv, z + 0.055 * s, 0.048 * s, y - 0.045 * s, y + 0.02 * s, 0, seg=28)
    at.cylindre('peinture', xv, z + 0.055 * s, 0.022 * s, y - 0.052 * s, y - 0.045 * s, 0.5, seg=18)
    at.boulons(xv, z + 0.055 * s, 0.038 * s, 8, y - 0.046 * s, 0.0035 * s)
    at.tube('tuyau', (xv, y - 0.02 * s, z + 0.09 * s), (xv, y - 0.02 * s, z + 0.16 * s), 0.014 * s, seg=12)
    at.tube('tuyau', (xv, y - 0.02 * s, z + 0.15 * s), (xv, y - 0.02 * s, z + 0.16 * s), 0.021 * s, seg=12)


# ===================================================================== CRYOSTAT
# la cathédrale froide. Trois silos d'azote percent le toit : leurs cuves
# descendent jusqu'au pont des bouteilles. Deux puisards pendent sous la
# quille : le bain, vu en coupe, éclaire tout le bas. Entre les deux, sept
# étages — trois halls (cuves couchées, bouteilles, boîtes froides) et quatre
# galeries de conduites givrées, de ventilateurs, de pompes.
def cryo_boite_froide(K, x0, x1, z0, z1, i):
    """une boîte froide : son serpentin derrière une vitre qui luit, givrée"""
    at, y = K.at, K.ym + 0.06
    at.boite('blanc', x0, x1, z0, z1, y, 0.0, 0.2 * (i % 3))
    m = 0.03
    # la vitre est posée DEVANT la caisse (le premier essai la logeait
    # derrière la face : un rectangle noir, rien d'autre)
    at.boite('tuyau', x0 + m - 0.008, x1 - m + 0.008, z0 + m + 0.042, z1 - m + 0.008, y - 0.004, y, 0)
    at.boite('lueur-fond', x0 + m, x1 - m, z0 + m + 0.05, z1 - m, y - 0.006, y - 0.004, 0)
    n = max(3, int((x1 - x0 - 2 * m) / 0.03))
    pts = []
    for k in range(n + 1):
        x = x0 + m + 0.014 + k * (x1 - x0 - 2 * m - 0.028) / n
        za, zb = (z0 + m + 0.07, z1 - m - 0.02) if k % 2 == 0 else (z1 - m - 0.02, z0 + m + 0.07)
        pts += [(x, y - 0.012, za), (x, y - 0.012, zb)]
    at.balaye('tuyau', pts, 0.0055, seg=8)
    voile(K.P, K.mats['givre-vitre'], x0 + m, x1 - m, z0 + m + 0.05, z1 - m, y - 0.019, bords(largeur=0.2, haut=0.7, bas=1.5), 20, 14, 'givre-vitre')
    at.coussin('givre', (x0 + x1) / 2, z1, (x1 - x0) * 0.5, 0.014, 0.05, y + 0.03, 0)
    for k in range(3):
        xv = x0 + 0.03 + 0.02 * k
        at.boite(('lueur-vive', 'ambre', 'lueur')[(k + i) % 3], xv - 0.006, xv + 0.006, z0 + 0.022, z0 + 0.034, y - 0.003, y, 0)
    cadran(at, x1 - 0.05, z0 + 0.04, 0.026, y - 0.004, 0.2 + 0.15 * (i % 5))


def cryo_ventilo(K, x, z, r, i):
    at, y = K.at, K.ym + 0.07
    at.boite('peinture', x - r * 1.2, x + r * 1.2, z - r * 1.2, z + r * 1.2, y, 0.0, 0.3 * (i % 3) - 0.3)
    at.disque('noir', x, z, r * 1.04, y - 0.002, y + 0.03, 0, seg=36)
    at.anneau('lueur', x, z, r * 1.04, r * 0.82, y - 0.004, y - 0.002, 0, seg=36)
    ventilateur(at, x, z, r, y - 0.006, pales=5 + i % 2, garde=2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            at.dome('rivet', x + sx * r * 1.08, z + sz * r * 1.08, 0.006, y, 0.2)


def cryo_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 2.2
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.45, 1.45
    XG, XD = XA - 0.45, XB + 0.45
    tours = [(rang(0) + 0.675, 0.52, 2.0, 0.4), (rang(2) + 0.675, 0.74, 2.3, 0.6), (rang(4) + 0.675, 0.52, 2.0, 0.4)]
    puis = [(rang(1) + 0.675, 0.62, -2.12), (rang(3) + 0.675, 0.62, -2.12)]
    axes = [rang(r) + 0.675 for r in range(n - 1)]
    c = [(XA, HAUT)]
    for xc, hw, zt, _ in tours:
        c += [(xc - hw, HAUT), (xc - hw, zt)]
        c += [(xc - hw * math.cos(math.radians(a)), zt + hw * 0.8 * math.sin(math.radians(a))) for a in range(10, 180, 10)]
        c += [(xc + hw, zt), (xc + hw, HAUT)]
    c += [(XB, HAUT), (XD, 1.0), (XD, -1.0), (XB, BAS)]
    for xc, hw, zb in reversed(puis):
        c += [(xc + hw, BAS), (xc + hw, zb + 0.22), (xc + hw - 0.22, zb), (xc - hw + 0.22, zb), (xc - hw, zb + 0.22), (xc - hw, BAS)]
    c += [(XA, BAS), (XG, -1.0), (XG, 1.0)]
    K.mur(c, plein=True)
    K.ossature(c, demi=0.055)
    T = [(xc - hw, xc + hw) for xc, hw, _, _ in tours]
    S = [(xc - hw, xc + hw) for xc, hw, _ in puis]
    y0 = K.ym + 0.07        # le plan où l'on pose le gros du mobilier

    # ------------------------------------------------ les planchers, les lampes
    for z in (-0.58, -0.29, 0.29):
        K.pont(XG, XD, z)
        K.lampes(XG + 0.2, XD - 0.2, z - 0.016, pas=0.675)
    for a, b in hors(XG, XD, S):
        K.pont(a, b, -1.16)
        K.lampes(a + 0.05, b - 0.05, -1.176, pas=0.675)
    for z in (0.58, 1.16):
        for a, b in hors(XG, XD, T):
            K.pont(a, b, z)
            K.lampes(a + 0.05, b - 0.05, z - 0.016, pas=0.5)
    for a, b in hors(XA, XB, T):
        K.lampes(a + 0.05, b - 0.05, HAUT - 0.03, pas=0.5, force=0.8)
    for a, b in T:
        K.cloison(a, 0.29, HAUT + 0.05)
        K.cloison(b, 0.29, HAUT + 0.05)
    for a, b in S:
        K.cloison(a, BAS - 0.05, -1.16)
        K.cloison(b, BAS - 0.05, -1.16)
    for x in (XA + 0.02, XB - 0.02):
        K.cloison(x, BAS, HAUT, demi=0.026)

    # ---------------------------------------------- LES TROIS SILOS, les héros
    for i, (xc, hw, zt, R) in enumerate(tours):
        za, zb = 0.29 + 0.1 + R * 0.5, zt + (0.12 if R > 0.5 else 0.08)
        K.halo(xc - hw, xc + hw, 0.3, zb + 0.3, k=0.7)
        yv = K.cuve_v(xc, za, zb, R, mat='inox', ry=0.16, cerces=0.34, var=0.15 * i, jauge=(0.62, 0.78, 0.45)[i])
        # la jupe : quatre jambes et une couronne
        for sx in (-0.8, -0.3, 0.3, 0.8):
            at.boite('peinture', xc + sx * R - 0.018, xc + sx * R + 0.018, 0.29, za - R * 0.1, yv - 0.1, yv + 0.05, 0.4)
        K.fut_v('peinture', xc, za - 0.03, za + 0.01, R * 1.05, yv, 0.168, 0.4)
        # le trou d'homme, sa couronne de boulons ; la plaque
        xm, zm = xc + R * 0.45, za + (zb - za) * 0.2
        at.cylindre('tuyau', xm, zm, R * 0.17, yv - 0.175, yv - 0.13, 0, seg=28)
        at.cylindre('peinture', xm, zm, R * 0.12, yv - 0.182, yv - 0.175, 0.5, seg=24)
        at.boulons(xm, zm, R * 0.145, 10, yv - 0.176, 0.005)
        at.boite('cyan', xc - R * 0.62, xc - R * 0.3, za + (zb - za) * 0.86, za + (zb - za) * 0.86 + 0.02, yv - 0.158, yv - 0.15, 0)
        # deux lignes givrées le long du fût, jusqu'à la galerie du dessous
        for s, r in ((-1, 0.022), (1, 0.03)):
            xl = xc + s * (R + 0.055)
            K.colonne_v(xl, 0.2, zb + R * 0.2, r, y=K.ym + 0.05, brides=0.4)
            at.balaye('tuyau', [(xl, K.ym + 0.05, zb + R * 0.2), (xl - s * 0.03, K.ym + 0.05, zb + R * 0.2 + 0.05), (xc + s * R * 0.5, K.ym + 0.05, zb + R * 0.42)], r, seg=12)
            at.volant(xl, 0.75 + 0.3 * i, 0.04, K.ym + 0.02)
        # la coursive de visite, à mi-fût : devant la cuve, elle y porte son ombre
        zc = za + (zb - za) * (0.56, 0.5, 0.6)[i]
        at.boite('peinture', xc - hw + 0.03, xc + hw - 0.03, zc - 0.012, zc, K.ym - 0.05, K.ym + 0.0, 0.4)
        K.garde(xc - hw + 0.04, xc + hw - 0.04, zc, h=0.075, y=K.ym - 0.045)
        K.echelle(xc + R * 0.72, 0.29, zc, y=K.ym - 0.02)
        # le givre : une bande sous l'épaule, là où le niveau bat
        K.fut_v('givre', xc, zb - 0.1, zb - 0.02, R * 1.012, yv, 0.163)
        # sous la voûte : une lampe froide, et l'évent qui traverse le toit
        K.lampe(xc - 0.12, xc + 0.12, zt + hw * 0.8 - 0.07, force=1.6)
        glacons(at, rng, xc - R * 0.9, xc + R * 0.9, za - R * 0.42, yv - 0.1, 26, 0.09, 0.008)
        K.brume(xc - hw + 0.03, xc + hw - 0.03, 0.29, 0.62, y=K.ym + 0.004, k=0.9)
        # l'évent, DEHORS : une cheminée givrée et son panache
        zs = zt + hw * 0.8
        ye = K.ym - 0.12
        at.tube('tuyau', (xc, ye, zs - 0.02), (xc, ye, zs + 0.2), 0.035, seg=16)
        at.tube('tuyau', (xc, ye, zs + 0.18), (xc, ye, zs + 0.2), 0.048, seg=16)
        at.coussin('givre', xc, zs + 0.2, 0.05, 0.016, 0.05, ye, 0)
        voile(P, mats['brume'], xc - 0.16, xc + 0.3, zs + 0.2, zs + 0.6, ye - 0.01,
              lambda u, v: 1.0 * (1 - v) ** 1.3 * max(0.0, 1 - abs(u - 0.36 - 0.25 * v) * (5 - 2.5 * v)), nu=18, nv=18, nom='brume')

    # -------------------------------------- LES DEUX PUISARDS : le bain en coupe
    for i, (xc, hw, zb) in enumerate(puis):
        zs = -1.6 - 0.05 * i                                 # la surface du bain
        bain = [(xc - hw, zs), (xc + hw, zs), (xc + hw, zb + 0.22), (xc + hw - 0.22, zb), (xc - hw + 0.22, zb), (xc - hw, zb + 0.22)]
        at.prisme('lueur', bain, K.ym + 0.03, 0.0, 0)
        at.boite('lueur-vive', xc - hw, xc + hw, zs - 0.008, zs, K.ym + 0.026, K.ym + 0.03, 0)
        K.halo(xc - hw - 0.3, xc + hw + 0.3, zs - 0.2, -0.6, y=K.ym + 0.02, poids=lambda u, v: 0.6 * (1 - v) ** 1.5 * min(1.0, 5 * u, 5 * (1 - u)))
        # la colonne montante, les cannes qui plongent, la pompe immergée
        K.colonne_v(xc, zb + 0.3, -0.45, 0.045, y=K.ym + 0.015, brides=0.3)
        for k, dx in enumerate((-0.44, -0.3, -0.16, 0.16, 0.3, 0.44)):
            at.tube('tuyau', (xc + dx, K.ym + 0.018, -1.16), (xc + dx, K.ym + 0.018, zb + 0.16 + 0.07 * (k % 3)), 0.012, seg=10)
            at.tube('tuyau', (xc + dx, K.ym + 0.018, -1.2), (xc + dx, K.ym + 0.018, -1.19), 0.02, seg=10)
        at.boite('tuyau', xc - 0.5, xc + 0.5, -1.2, -1.172, K.ym + 0.01, K.ym + 0.03, 0)
        at.cylindre('noir', xc, zb + 0.3, 0.09, K.ym + 0.004, K.ym + 0.024, 0, seg=24)
        for k in range(22):
            at.dome('lueur-vive', xc + rng.uniform(-hw * 0.9, hw * 0.9), rng.uniform(zb + 0.1, zs - 0.03), rng.uniform(0.003, 0.008), K.ym + 0.026, 0, aplati=1.0)
        K.brume(xc - hw, xc + hw, zs - 0.03, zs + 0.34, y=K.ym + 0.012, k=1.0)
        K.brume(xc - hw + 0.1, xc + hw - 0.1, zs + 0.2, -0.7, y=K.ym + 0.013, k=0.5)
        K.garde(xc - hw + 0.03, xc + hw - 0.03, -1.16)
        K.lampe(xc - 0.3, xc - 0.1, -0.6, force=0.6)

    # ---------------------------------- pont 0 : la galerie des pompes (le fond)
    for a, b in hors(XA + 0.06, XB - 0.06, S):
        x = a + 0.12
        k = 0
        while x < b - 0.12:
            sorte = ('pompe', 'armoire', 'cuve', 'pompe', 'pupitre', 'armoire')[k % 6]
            if sorte == 'pompe':
                pompe(at, x + 0.1, BAS, y0, 1.15, sens=1 if k % 4 else -1)
                x += 0.26
            elif sorte == 'armoire':
                w = rng.uniform(0.09, 0.14)
                K.armoire(x, x + w, BAS, BAS + rng.uniform(0.15, 0.22))
                x += w + 0.03
            elif sorte == 'cuve':
                K.cuve_h(x + 0.05, x + 0.3, BAS + 0.115, 0.075, mat='blanc', ry=0.07, cerces=0.12, y=y0)
                x += 0.4
            else:
                K.pupitre(x + 0.07, BAS, k, w=0.11, h=0.13)
                x += 0.17
            k += 1
        K.conduite(a + 0.03, b - 0.03, -1.215, 0.016, y=K.ym + 0.035, brides=0.3375)
        K.conduite(a + 0.03, b - 0.03, -1.255, 0.011, mat='peinture', y=K.ym + 0.03, brides=0)
        glacons(at, rng, a + 0.05, b - 0.05, -1.232, K.ym + 0.035, int((b - a) * 9), 0.035, 0.004)

    # -------------------------------- pont 1 : le hall des cuves couchées
    for r_ in range(n):
        x = rang(r_)
        yc = K.cuve_h(x - 0.42, x + 0.42, -0.9, 0.2, mat=('inox', 'blanc')[r_ % 2], ry=0.13, cerces=0.28, var=0.2 * (r_ % 3))
        cadran(at, x - 0.2, -0.9, 0.04, yc - 0.135, 0.3 + 0.1 * r_)
        cadran(at, x - 0.08, -0.9, 0.028, yc - 0.135, 0.8 - 0.1 * r_)
        at.boite('cyan', x + 0.08, x + 0.3, -0.84, -0.825, yc - 0.134, yc - 0.13, 0)
        at.tube('tuyau', (x + 0.25, yc - 0.06, -0.7), (x + 0.25, yc - 0.06, -0.58), 0.018, seg=12)
        at.volant(x + 0.25, -0.66, 0.032, yc - 0.1)
        K.brume(x - 0.6, x + 0.6, -1.16, -1.0, k=0.7)
    for i, (xc, hw, zt, R) in enumerate(tours):
        # à l'aplomb des silos : un échangeur à ailettes debout, son ventilateur
        ailettes(at, xc - 0.11, xc + 0.11, -1.14, -0.8, K.ym + 0.05, 0.2 * i, 1.0)
        cryo_ventilo(K, xc, -0.69, 0.06, i)
    K.pont(XG, XA + 0.3, -0.87, ep=0.012)
    K.garde(XG + 0.1, XA + 0.3, -0.87)
    K.armoire(XG + 0.14, XG + 0.3, -1.16, -0.95)
    K.armoire(XA - 0.1, XA, -0.87, -0.68)
    K.echelle(XA + 0.22, -1.16, -0.87)
    K.cuve_v(XB + 0.22, -0.98, -0.78, 0.13, mat='blanc', ry=0.1, cerces=0.1, jauge=0.5)

    # ------------------------ pont 2 : la galerie des conduites givrées
    xa, xb = XG + 0.12, XD - 0.12
    K.conduite(xa, xb, -0.345, 0.034, y=K.ym + 0.05, brides=0.675)
    K.conduite(xa, xb, -0.418, 0.021, mat='peinture', y=K.ym + 0.035, brides=0.45, var=0.3)
    K.conduite(xa, xb, -0.468, 0.014, y=K.ym + 0.028, brides=0.3375)
    glacons(at, rng, xa, xb, -0.378, K.ym + 0.05, 110, 0.06, 0.005)
    glacons(at, rng, xa, xb, -0.48, K.ym + 0.028, 60, 0.035, 0.0035)
    for j in range(int((xb - xa) / 0.45)):
        x = xa + 0.2 + j * 0.45
        if j % 3 == 0:
            at.volant(x, -0.345, 0.048, K.ym + 0.008)
        elif j % 3 == 1:
            at.volant(x, -0.418, 0.034, K.ym + 0.008)
            K.armoire(x + 0.1, x + 0.1 + rng.uniform(0.07, 0.11), -0.58, -0.58 + rng.uniform(0.07, 0.1))
        else:
            cadran(at, x, -0.52, 0.03, K.ym + 0.06, 0.2 + 0.07 * (j % 9))
            cadran(at, x + 0.075, -0.52, 0.022, K.ym + 0.06, 0.9 - 0.07 * (j % 9))

    # ---------------------------------- pont 3 : le hall des bouteilles
    for i, x in enumerate(axes):
        # sur chaque axe : la colonne montante, sa vanne, deux grandes bouteilles
        K.colonne_v(x, -0.45, 0.29, 0.04, y=K.ym + 0.05, brides=0.25)
        at.volant(x, -0.02, 0.062, K.ym - 0.0)
        for s in (-1, 1):
            bouteille(at, x + s * 0.15, -0.29, 0.46, 0.055, y0, (0.8, 0.4, 0.6, 0.9, 0.5)[(i + s) % 5], 0.2 * i)
            at.tube('tuyau', (x + s * 0.15, y0, 0.17), (x, y0, 0.2), 0.008, seg=8)
        cadran(at, x, 0.16, 0.03, K.ym + 0.012, 0.5)
    for r_ in range(n):
        x = rang(r_)
        # sous le caisson de la voie : la mezzanine, deux rangs de bouteilles
        K.pont(x - 0.42, x + 0.42, 0.0, ep=0.012)
        K.garde(x - 0.42, x + 0.42, 0.0, h=0.06)
        K.lampe(x - 0.15, x + 0.15, -0.012, force=0.7)
        for k in range(8):
            xb_ = x - 0.385 + k * 0.11
            bouteille(at, xb_, -0.29, 0.24, 0.036, y0 + 0.02, ((k * 3 + r_) % 7) / 7, 0.15 * (k % 3), mat=('inox', 'blanc')[(k + r_) % 2])
            bouteille(at, xb_, 0.0, 0.2, 0.03, y0 + 0.03, ((k * 5 + r_) % 7) / 7, 0.15 * (k % 3), mat=('blanc', 'inox')[(k + r_) % 2])
        at.tube('tuyau', (x - 0.42, y0 + 0.02, -0.035), (x + 0.42, y0 + 0.02, -0.035), 0.008, seg=8)
        at.tube('tuyau', (x - 0.42, y0 + 0.03, 0.225), (x + 0.42, y0 + 0.03, 0.225), 0.008, seg=8)
        glacons(at, rng, x - 0.4, x + 0.4, 0.218, y0 + 0.03, 12, 0.03, 0.003)
        K.brume(x - 0.5, x + 0.5, -0.29, -0.17, k=0.8)
    K.echelle(XA + 0.12, -0.29, 0.29)
    K.pupitre(XG + 0.25, -0.29, 3, w=0.16, h=0.17, forme='ecg')
    K.armoire(XG + 0.36, XG + 0.5, -0.29, -0.02)
    K.pupitre(XD - 0.25, -0.29, 5, w=0.16, h=0.17)
    K.armoire(XB + 0.06, XB + 0.2, -0.29, 0.0)

    # ------------------------ pont 4 : la galerie des ventilateurs
    for a, b in hors(XA + 0.06, XB - 0.06, T):
        k = int((b - a) / 0.24)
        for j in range(k):
            x = a + (j + 0.5) * (b - a) / k
            if (j + int(a * 3)) % 4 == 3:
                K.pupitre(x, 0.29, j + int(a), w=0.13, h=0.15, forme=('onde', 'ecg')[j % 2])
            elif (j + int(a * 3)) % 4 == 1:
                ailettes(at, x - 0.09, x + 0.09, 0.32, 0.5, K.ym + 0.06, 0.3, 1.0)
            else:
                cryo_ventilo(K, x, 0.42, 0.075, j)
        K.chemin(a + 0.02, b - 0.02, 0.535, n=4)

    # ---------------------------------- pont 5 : le hall des boîtes froides
    for a, b in hors(XA + 0.08, XB - 0.08, T):
        k = max(1, round((b - a) / 0.46))
        w = (b - a) / k
        for j in range(k):
            x = a + j * w
            if j == k // 2 and k >= 3:
                K.echelle(x + w / 2, 0.58, 1.16)
                K.armoire(x + w / 2 + 0.06, x + w / 2 + 0.17, 0.58, 0.86)
                K.armoire(x + w / 2 - 0.19, x + w / 2 - 0.07, 0.58, 0.78)
            else:
                cryo_boite_froide(K, x + 0.035, x + w - 0.035, 0.58, 1.02, j + int(a))
                at.tube('tuyau', (x + w * 0.3, K.ym + 0.09, 1.02), (x + w * 0.3, K.ym + 0.09, 1.16), 0.016, seg=10)
                at.tube('tuyau', (x + w * 0.7, K.ym + 0.09, 1.02), (x + w * 0.7, K.ym + 0.09, 1.16), 0.011, seg=10)
        K.brume(a, b, 0.58, 0.72, k=0.6)

    # ------------------------------ pont 6 : la galerie haute, les tampons
    for a, b in hors(XA + 0.08, XB - 0.08, T):
        x, k = a + 0.04, 0
        while x < b - 0.2:
            if k % 3 == 2:
                w = rng.uniform(0.1, 0.15)
                K.armoire(x, x + w, 1.16, 1.16 + rng.uniform(0.14, 0.2))
                x += w + 0.04
            else:
                K.cuve_h(x + 0.05, x + 0.27, 1.26, 0.07, mat=('blanc', 'inox')[k % 2], ry=0.07, cerces=0.11, y=y0)
                x += 0.38
            k += 1
        K.chemin(a + 0.02, b - 0.02, 1.4, n=3)

    # ------------------------------------ les deux bouts : le sas, les machines
    K.echelle(XG + 0.1, 0.29, 1.0)
    cryo_ventilo(K, XD - 0.22, 0.87, 0.16, 1)

    # ============================================================== DEHORS
    ye = K.ym - 0.1
    # le col d'amarrage, à gauche : trois viroles et sa bague cyan
    yc = K.ym - 0.45
    at.fut('peinture', XG - 0.2, XG + 0.02, 0.36, 0.3, yc, 0.0, seg=64)
    at.fut('tuyau', XG - 0.28, XG - 0.2, 0.4, 0, yc, 0.0, seg=64)
    at.fut('tuyau', XG - 0.06, XG - 0.03, 0.385, 0, yc, 0.0, seg=64)
    at.fut('cyan', XG - 0.15, XG - 0.135, 0.364, 0, yc, 0.0, seg=64)
    for z in (-0.25, 0.25):
        at.dome('ambre', XG + 0.07, z, 0.014, K.ym - 0.085, 0)
    # la nacelle des compresseurs, à droite : un fût, son fond bombé, ses ailettes
    at.fut('peinture', XD - 0.02, XD + 0.42, 0.5, 0.2, K.ym - 0.56, 0.0, seg=64)
    at.coussin('peinture', XD + 0.42, 0.0, 0.16, 0.5, 0.5, K.ym - 0.56, 0.2)
    for k in range(9):
        x = XD + 0.04 + k * 0.042
        at.fut('lame', x - 0.006, x + 0.006, 0.545, 0, K.ym - 0.56, 0.0, seg=64)
    at.fut('cyan', XD + 0.445, XD + 0.46, 0.44, 0, K.ym - 0.56, 0.0, seg=64)
    # sur le toit, entre les silos : les rampes d'ailettes, les tampons givrés
    for a, b in hors(XA + 0.1, XB - 0.1, [(t[0] - 0.12, t[1] + 0.12) for t in T]):
        m = (a + b) / 2
        K.reservoir(a + 0.08, m - 0.12, HAUT + 0.2, 0.13, y=ye - 0.14)
        at.coussin('givre', (a + 0.08 + m - 0.12) / 2, HAUT + 0.31, (m - a - 0.2) * 0.45, 0.03, 0.1, ye - 0.14, 0)
        nb = int((b - m - 0.06) / 0.045)
        for k in range(nb):
            x = m + 0.03 + k * 0.045
            at.boite('lame', x - 0.007, x + 0.007, HAUT + 0.07, HAUT + 0.42 - 0.12 * abs(k - (nb - 1) / 2) / max(1, nb / 2), ye - 0.1, ye, 0)
        at.fut('tuyau', m, b - 0.04, 0.022, 0, ye - 0.05, HAUT + 0.14, seg=12)
        at.fut('tuyau', m, b - 0.04, 0.022, 0, ye - 0.05, HAUT + 0.3, seg=12)
    # le mât du grand silo
    xc, hw, zt, _ = tours[1]
    zs = zt + hw * 0.8
    at.tube('tuyau', (xc + 0.3, ye, zs - 0.12), (xc + 0.3, ye, zs + 0.5), 0.011, seg=8, r2=0.004)
    at.boite('tuyau', xc + 0.16, xc + 0.44, zs + 0.3, zs + 0.315, ye - 0.008, ye + 0.008, 0)
    at.dome('ambre', xc + 0.3, zs + 0.5, 0.016, ye, 0)
    # sous la quille, entre les puisards : des bouteilles pendues, les glaçons
    for a, b in hors(XA + 0.15, XB - 0.15, [(s[0] - 0.15, s[1] + 0.15) for s in S]):
        k = int((b - a) / 0.3)
        for j in range(k):
            x = a + (j + 0.5) * (b - a) / k
            l = 0.26 + 0.07 * ((j * 2 + int(a)) % 3)
            at.tube('tuyau', (x, ye - 0.06, BAS + 0.02), (x, ye - 0.06, BAS - 0.1), 0.014, seg=10)
            at.tube(('inox', 'peinture')[j % 2], (x, ye - 0.06, BAS - 0.1), (x, ye - 0.06, BAS - 0.1 - l), 0.085, 0.2 * j, seg=28)
            at.coussin(('inox', 'peinture')[j % 2], x, BAS - 0.1 - l, 0.085, 0.05, 0.085, ye - 0.06, 0.2 * j)
            at.coussin('givre', x, BAS - 0.1, 0.088, 0.028, 0.088, ye - 0.06, 0)
            at.tube('tuyau', (x, ye - 0.06, BAS - 0.2), (x, ye - 0.06, BAS - 0.215), 0.09, seg=28)
            at.boite('lueur', x - 0.011, x + 0.011, BAS - 0.1 - l + 0.03, BAS - 0.1 - l + 0.03 + l * 0.5, ye - 0.149, ye - 0.144, 0)
        at.fut('tuyau', a, b, 0.02, 0, ye - 0.02, BAS - 0.06, seg=12)
    for i in range(len(c)):
        (ax, az), (bx, bz) = c[i], c[(i + 1) % len(c)]
        if abs(az - bz) < 1e-6 and ax > bx and bx < ax - 0.3:      # les arêtes du dessous
            glacons(at, rng, bx + 0.06, ax - 0.06, az - 0.05, K.ym - 0.085, int((ax - bx) * 14), 0.2, 0.013)
    K.boite[3] = zs + 0.42
    K.boite[0] = XG - 0.3
    K.boite[1] = XD + 0.6
    K.termine()


BIOMES['cryostat']['module'] = cryo_module
BIOMES['cryostat']['coupe'] = True


# =========================================================== STATION DE POMPAGE
# rien d'un empilement d'étages : UN grand hall traversé par la conduite
# maîtresse, deux réservoirs sphériques qui crèvent le toit, un château d'eau
# au bout, et sous la quille la fosse des quatre pompes. L'eau se voit
# partout en coupe : dans les sphères, dans la colonne du château, dans
# l'aqueduc qui descend par marches, dans les bassins.
def cercle(cx, cz, R, a0, a1, pas=6):
    k = max(2, round(abs(a1 - a0) / pas))
    return [(cx + R * math.cos(math.radians(a0 + (a1 - a0) * j / k)), cz + R * math.sin(math.radians(a0 + (a1 - a0) * j / k))) for j in range(k + 1)]


def vanne_maitresse(at, x, z, r, y, volant=0.085):
    """une vanne à opercule sur une grosse conduite : le corps, le chapeau, la tige, le volant"""
    at.boite('peinture', x - r * 0.75, x + r * 0.75, z - r * 1.25, z + r * 1.25, y - r * 1.15, y + r, 0.5)
    for s in (-1, 1):
        at.fut('tuyau', x + s * r * 0.75 - 0.01, x + s * r * 0.75 + 0.01, r * 1.4, 0, y, z, seg=28)
    at.boite('peinture', x - r * 0.45, x + r * 0.45, z + r * 1.25, z + r * 2.3, y - r * 0.7, y + r * 0.5, 0.2)
    at.tube('tuyau', (x, y - r * 0.3, z + r * 2.3), (x, y - r * 0.3, z + r * 3.3), r * 0.13, seg=10)
    at.volant(x, z + r * 3.3, volant, y - r * 1.25 - 0.02)
    at.boulons(x, z, r * 0.55, 6, y - r * 1.15, 0.006)


def pomp_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 4.2
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.3, XB + 0.35
    spheres = [(rang(1), 1.55, 1.05, 0.7), (rang(3), 1.55, 1.05, 0.38)]
    TA, TB = rang(4) + 0.5, rang(4) + 1.5                      # le fût du château d'eau
    QA, QB = 0.3, 5.7                                          # le fond de la quille
    axes = [rang(r) + 0.675 for r in range(4)]
    c = [(XG, HAUT - 0.3), (XA, HAUT)]
    for xs, zc, R, _ in spheres:
        a0 = math.degrees(math.asin((HAUT - zc) / R))
        c += cercle(xs, zc, R, 180 - a0, a0, 7)
    c += [(TA, HAUT), (TA, 2.3), (TA - 0.35, 2.65), (TA - 0.35, 3.25), (TA - 0.15, 3.45), (TB + 0.15, 3.45), (TB + 0.35, 3.25), (TB + 0.35, 2.65), (TB, 2.3), (TB, HAUT),
          (XB, HAUT), (XD, HAUT - 0.35), (XD, BAS + 0.35), (XB, BAS), (QB + 0.5, BAS), (QB, -2.02), (QA, -2.02), (QA - 0.5, BAS), (XA, BAS), (XG, BAS + 0.3)]
    K.mur(c, plein=True, nervures=0.45)
    K.ossature(c, demi=0.055)
    y0 = K.ym + 0.07
    ym = K.ym

    # ---------------------------------------------- LES DEUX SPHÈRES, en coupe
    for i, (xs, zc, R, niv) in enumerate(spheres):
        r = R - 0.06
        at.disque('fond', xs, zc, r, -0.02, 0.0, 0, seg=96)
        zl = zc - r + 2 * r * niv
        al = math.degrees(math.asin((zl - zc) / r))
        at.prisme('eau', cercle(xs, zc, r, 180 - al, 360 + al, 5), ym + 0.07, -0.02, 0)
        hl = r * math.cos(math.radians(al))
        K.surface(xs - hl, xs + hl, zl, ym + 0.07, fond=0.3)
        at.anneau('peinture', xs, zc, R + 0.005, r, ym + 0.012, 0.0, 0.2, seg=96)
        # les méridiens : sans eux, un disque ; avec, un globe
        for kx in (0.38, 0.72):
            for s in (-1, 1):
                at.balaye('tuyau', [(xs + s * r * kx * math.cos(math.radians(t)), ym + 0.03, zc + r * math.sin(math.radians(t))) for t in range(-90, 91, 6)], 0.006, seg=6)
        for kz in (-0.45, 0.0, 0.45):
            h = r * math.sqrt(1 - kz * kz)
            at.boite('tuyau', xs - h, xs + h, zc + r * kz - 0.006, zc + r * kz + 0.006, ym + 0.022, ym + 0.036, 0)
        # la canne de puisage, l'échelle, le flotteur et sa tige, les bulles
        at.tube('tuyau', (xs, ym + 0.04, zc - r), (xs, ym + 0.04, zc + r * 0.55), 0.03, seg=14)
        at.tube('tuyau', (xs, ym + 0.04, zc + r * 0.5), (xs, ym + 0.04, zc + r * 0.55), 0.05, seg=14)
        K.echelle(xs - r * 0.55, zc - r * 0.8, zc + r * 0.8, y=ym + 0.02)
        xf = xs + r * 0.5
        at.tube('tuyau', (xf, ym + 0.03, zl), (xf, ym + 0.03, zc + r * 0.84), 0.004, seg=6)
        at.dome('ambre', xf, zl + 0.012, 0.032, ym + 0.03, 0, aplati=1.0)
        for k in range(26):
            a, d = rng.uniform(180 - al, 360 + al), rng.uniform(0.1, 0.9) * r
            xb, zb = xs + d * math.cos(math.radians(a)), zc + d * math.sin(math.radians(a))
            if zb < zl - 0.03:
                at.dome('lueur-vive', xb, zb, rng.uniform(0.004, 0.011), ym + 0.062, 0, aplati=1.0)
        K.lampe(xs - 0.18, xs + 0.18, zc + r - 0.03, force=1.3)
        # la sortie de fond : elle se jette dans l'aqueduc ; sa vanne
        at.tube('tuyau', (xs, ym + 0.05, zc - R - 0.12), (xs, ym + 0.05, zc - r + 0.02), 0.045, seg=16)
        at.tube('tuyau', (xs, ym + 0.05, zc - R - 0.03), (xs, ym + 0.05, zc - R - 0.01), 0.065, seg=16)
        at.volant(xs + 0.11, zc - R - 0.06, 0.045, ym + 0.02)
        at.boite('lueur-vive', xs - 0.02, xs + 0.02, 0.42, zc - R - 0.12, ym + 0.04, ym + 0.05, 0)
        # les berceaux : deux jambes de force vers le pont
        for s in (-1, 1):
            at.prisme('peinture', [(xs + s * 0.82, 0.58), (xs + s * 0.95, 0.58), (xs + s * 0.75, zc - 0.62), (xs + s * 0.66, zc - 0.7)], ym + 0.03, 0.0, 0.4)
        # là où la sphère crève le toit : la collerette et ses deux feux
        for s in (-1, 1):
            xg = xs + s * R * math.cos(math.radians(math.degrees(math.asin((HAUT - zc) / R))))
            at.boite('peinture', xg - 0.09, xg + 0.09, HAUT - 0.07, HAUT + 0.07, ym - 0.094, ym, 0.6)
            at.dome('ambre', xg, HAUT, 0.014, ym - 0.1, 0)

    # -------------------------------- LE CHÂTEAU D'EAU : la colonne et la cuve
    xt = (TA + TB) / 2
    cuve = [(TA - 0.29, 2.68), (TA - 0.29, 3.05), (TB + 0.29, 3.05), (TB + 0.29, 2.68), (TB - 0.03, 2.36), (TA + 0.03, 2.36)]
    at.prisme('eau', cuve, ym + 0.07, 0.0, 0)
    K.surface(TA - 0.29, TB + 0.29, 3.05, ym + 0.07, fond=0.3)
    at.boite('eau', xt - 0.1, xt + 0.1, -0.43, 2.4, ym + 0.05, ym + 0.09, 0)
    at.boite('lueur', xt - 0.02, xt + 0.02, -0.43, 2.4, ym + 0.046, ym + 0.05, 0)
    for z in [-0.2 + 0.26 * k for k in range(11)]:
        at.boite('tuyau', xt - 0.125, xt + 0.125, z - 0.012, z + 0.012, ym + 0.04, ym + 0.1, 0)
    for s in (-1, 1):
        at.boite('tuyau', xt + s * 0.11 - 0.008, xt + s * 0.11 + 0.008, -0.43, 2.4, ym + 0.045, ym + 0.095, 0)
    K.echelle(TA + 0.12, HAUT, 2.5, y=ym + 0.03)
    K.echelle(TB - 0.12, 0.6, HAUT + 0.6, y=ym + 0.03)
    for z in (1.75, 2.25):
        K.pont(TA, TB, z, ep=0.01)
        K.garde(TA + 0.02, xt - 0.14, z, h=0.06)
        K.lampe(xt + 0.16, TB - 0.06, z - 0.012, force=0.8)
    for k in range(18):
        at.dome('lueur-vive', rng.uniform(TA - 0.2, TB + 0.2), rng.uniform(2.55, 3.0), rng.uniform(0.004, 0.01), ym + 0.062, 0, aplati=1.0)
    K.lampe(xt - 0.3, xt + 0.3, 3.4, force=1.2)
    K.cloison(TA, HAUT - 0.02, 2.3)
    K.cloison(TB, HAUT - 0.02, 2.3)
    xfl = TB + 0.12
    at.tube('tuyau', (xfl, ym + 0.03, 3.05), (xfl, ym + 0.03, 3.36), 0.004, seg=6)
    at.dome('ambre', xfl, 3.065, 0.03, ym + 0.03, 0, aplati=1.0)

    # ------------------------------------------- LA FOSSE DES POMPES, la quille
    at.boite('eau', QA + 0.02, QB - 0.02, -2.02, -1.972, ym + 0.05, 0.0, 0)        # l'eau de cale
    at.boite('lueur-vive', QA + 0.02, QB - 0.02, -1.976, -1.972, ym + 0.046, ym + 0.05, 0)
    K.conduite(QA + 0.1, QB - 0.1, -1.9, 0.055, mat='peinture', y=ym + 0.13, brides=0.675, var=0.2)   # l'aspiration
    for i, x in enumerate(axes):
        yc = ym + 0.07
        at.boite('peinture', x - 0.48, x + 0.3, -1.975, -1.94, yc - 0.06, 0.0, 0.5)   # le châssis
        xs_ = volute(at, x, -1.66, yc, R=0.2, sortie=-0.78, var=0.2 * i)
        # le moteur, couché à gauche : nervuré, sa boîte à bornes, son voyant
        K.fut_h(('blanc', 'inox')[i % 2], x - 0.47, x - 0.2, -1.66, 0.12, yc + 0.02, 0.1, 0.3)
        for k in range(8):
            xr = x - 0.45 + k * 0.03
            K.fut_h('tuyau', xr - 0.004, xr + 0.004, -1.66, 0.128, yc + 0.02, 0.105)
        at.boite('peinture', x - 0.4, x - 0.29, -1.54, -1.49, yc - 0.06, yc + 0.02, 0.6)
        at.boite(('lueur-vive', 'ambre')[i == 2], x - 0.385, x - 0.365, -1.5, -1.485, yc - 0.064, yc - 0.06, 0)
        at.boite('peinture', x - 0.2, x - 0.1, -1.7, -1.62, yc - 0.03, yc + 0.03, 0.4)   # l'accouplement
        at.tube('tuyau', (x, yc + 0.05, -1.9), (x, yc + 0.05, -1.8), 0.04, seg=14)
        # le refoulement monte jusqu'à la conduite maîtresse ; clapet et cadran
        K.colonne_v(xs_, -0.78, -0.5, 0.036, mat='peinture', y=yc, brides=0)
        at.boite('peinture', xs_ - 0.05, xs_ + 0.05, -1.12, -1.0, yc - 0.05, yc + 0.04, 0.5)
        at.volant(xs_, -1.06, 0.05, yc - 0.07)
        cadran(at, xs_ - 0.1, -1.42, 0.04, ym + 0.03, 0.3 + 0.15 * i)
        K.lampe(x - 0.42, x + 0.2, BAS - 0.012, force=1.3)
        K.point(x + 0.05, -1.5, force=0.35, y=ym - 0.25, rayon=0.15)
        at.anneau('lueur', x, -1.66, 0.062, 0.05, yc - 0.0625, yc - 0.062, 0, seg=32)
    K.pont(QA - 0.5, QB + 0.5, BAS, ep=0.012)
    # au bout de la fosse : le ballon anti-bélier, l'armoire des démarreurs
    yv = K.cuve_v(QB - 0.42, -1.82, -1.52, 0.12, mat='inox', ry=0.1, cerces=0.15, jauge=0.55, givre=False)
    at.boite('peinture', QB - 0.5, QB - 0.34, -1.975, -1.88, yv - 0.05, yv + 0.05, 0.5)
    K.armoire(QB - 0.86, QB - 0.66, -1.975, -1.55, mat='blanc')
    K.pupitre(QB - 1.0, -1.975, 4, w=0.12, h=0.16)
    K.lampe(QB - 0.9, QB - 0.3, BAS - 0.012, force=1.2)
    for x in (QA - 0.1, QB + 0.1):
        K.echelle(x, -1.95 if QA < x < QB else -1.6, BAS, y=ym + 0.03)
    K.echelle(QA + 0.12, -1.97, BAS, y=ym + 0.03)
    K.echelle(QB - 0.12, -1.97, BAS, y=ym + 0.03)

    # -------------------------- LA CONDUITE MAÎTRESSE et ses regards de verre
    zm, rm, ymm = -0.43, 0.085, ym + 0.105
    x = XG + 0.02
    for r_ in range(n):
        xr = rang(r_)
        at.fut('peinture', x, xr - 0.16, rm, 0.25 * (r_ % 3), ymm, zm, seg=36)
        at.fut('lueur', xr - 0.16, xr + 0.16, rm * 0.9, 0, ymm, zm, seg=36)
        for xb in (xr - 0.16, xr + 0.16, xr - 0.055, xr + 0.055):
            at.fut('tuyau', xb - 0.011, xb + 0.011, rm * (1.3 if abs(xb - xr) > 0.1 else 1.02), 0, ymm, zm, seg=36)
        x = xr + 0.16
    at.fut('peinture', x, XD - 0.02, rm, 0.3, ymm, zm, seg=36)
    for i, xa in enumerate([XA + 0.38] + axes + [rang(4) + 0.3, XB - 0.3]):
        if i in (1, 3, 5):
            vanne_maitresse(at, xa - 0.16, zm, rm, ymm)
        else:
            for xb in (xa - 0.14, xa + 0.14):
                at.fut('tuyau', xb - 0.011, xb + 0.011, rm * 1.3, 0, ymm, zm, seg=36)
            for k in range(3):
                cadran(at, xa - 0.07 + 0.07 * k, zm + 0.0, 0.028, ymm - rm - 0.01, 0.25 + 0.2 * k)
    K.pont(XG, XD, -0.6, ep=0.012)
    K.lampes(XG + 0.2, XD - 0.2, -0.29, pas=0.675, part=0.3)
    K.pont(XG, XD, -0.28, ep=0.014)

    # ---------------------- L'AQUEDUC : l'eau descend par marches vers la gauche
    marches = [(XG + 0.1, 0.33), (rang(0) + 0.675, 0.36), (rang(2), 0.39), (rang(3) + 0.675, 0.42), (TA + 0.38, 0.45)]
    for j in range(len(marches) - 1):
        (xa, za), (xb, _) = marches[j], marches[j + 1]
        at.boite('peinture', xa, xb, 0.28, 0.3, ym + 0.012, 0.03, 0.3)
        at.boite('eau', xa, xb, 0.3, za + 0.07, ym + 0.03, 0.0, 0)
        K.surface(xa, xb, za + 0.07, ym + 0.03, fond=0.07, k=0.6)
        at.boite('tuyau', xb - 0.012, xb + 0.012, 0.3, za + 0.085, ym + 0.02, 0.01, 0)
        if j < len(marches) - 2:
            at.boite('lueur-vive', xb - 0.03, xb - 0.012, za + 0.06, za + 0.1, ym + 0.022, ym + 0.03, 0)
    K.pont(XG, XD, 0.58, ep=0.012)

    # ------------------------- la voie du milieu : les bassins de décantation
    for r_ in range(n):
        x = rang(r_)
        for s in (-1, 1):
            at.boite('peinture', x + s * 0.46 - 0.014, x + s * 0.46 + 0.014, -0.28, 0.1, ym + 0.03, 0.02, 0.4)
        at.boite('eau', x - 0.446, x + 0.446, -0.27, 0.03 - 0.03 * (r_ % 3), ym + 0.05, 0.0, 0)
        K.surface(x - 0.446, x + 0.446, 0.03 - 0.03 * (r_ % 3), ym + 0.05, fond=0.16)
        # le pont racleur, son moteur, ses deux lames qui plongent
        at.boite('tuyau', x - 0.5, x + 0.5, 0.13, 0.145, ym + 0.03, ym + 0.08, 0)
        at.boite('peinture', x - 0.06, x + 0.06, 0.145, 0.2, ym + 0.02, ym + 0.08, 0.5)
        for s in (-0.3, 0.3):
            at.tube('tuyau', (x + s, ym + 0.04, 0.13), (x + s, ym + 0.04, -0.18), 0.006, seg=6)
            at.boite('tuyau', x + s - 0.05, x + s + 0.05, -0.2, -0.18, ym + 0.035, ym + 0.045, 0)
    for i, xa in enumerate(axes + [rang(4) + 0.675]):
        # sur les axes : la passerelle, le pupitre, l'armoire
        K.garde(xa - 0.19, xa + 0.19, -0.28, h=0.07)
        K.pupitre(xa - 0.08, -0.28, i, w=0.12, h=0.15, forme=('onde', 'ecg')[i % 2])
        K.armoire(xa + 0.03, xa + 0.15, -0.28, -0.04 + 0.04 * (i % 2))
        K.lampe(xa - 0.1, xa + 0.1, 0.266, force=0.8)

    # --------------------------- la voie du bas : les batteries de filtres
    for r_ in range(n):
        x = rang(r_)
        for k in (-1, 0, 1):
            yv = K.cuve_v(x + k * 0.27, -1.08, -0.82, 0.105, mat=('inox', 'blanc', 'inox')[(k + r_) % 3], ry=0.09, cerces=0.13, var=0.25 * k + 0.1 * r_, jauge=None, givre=False)
            at.boite('peinture', x + k * 0.27 - 0.07, x + k * 0.27 + 0.07, BAS, -1.13, yv - 0.05, yv + 0.05, 0.5)
            at.tube('tuyau', (x + k * 0.27, yv, -0.77), (x + k * 0.27, yv, -0.68), 0.016, seg=10)
            cadran(at, x + k * 0.27, -0.95, 0.03, yv - 0.095, 0.2 + 0.2 * ((k + r_) % 4))
        at.fut('tuyau', x - 0.4, x + 0.4, 0.022, 0, y0 - 0.02, -0.68, seg=12)
    K.armoire(XG + 0.1, XG + 0.26, BAS, -1.0)
    K.armoire(XD - 0.3, XD - 0.12, BAS, -0.95)
    K.lampes(XG + 0.2, XD - 0.2, -0.612, pas=0.675, part=0.45, force=1.2)

    # ------------------------------------ la voie du haut, entre les sphères
    K.cuve_v(XA + 0.25, 0.72, 0.98, 0.1, mat='blanc', ry=0.08, cerces=0.13, jauge=0.6, givre=False)
    K.cuve_v(XA + 0.52, 0.72, 0.98, 0.1, mat='blanc', ry=0.08, cerces=0.13, jauge=0.35, givre=False)
    K.cuve_v(XA + 0.79, 0.72, 0.98, 0.1, mat='blanc', ry=0.08, cerces=0.13, jauge=0.8, givre=False)
    K.pupitre(XG + 0.2, 0.58, 7, w=0.15, h=0.17)
    for k in range(3):                                   # le dosage : ses armoires, ses lignes vers l'aqueduc
        K.armoire(XA + 0.95 + k * 0.13, XA + 1.06 + k * 0.13, 0.58, 0.78 + 0.05 * (k % 2), mat=('peinture', 'blanc', 'peinture')[k])
        at.tube('tuyau', (XA + 0.25 + 0.27 * k, ym + 0.1, 1.03), (XA + 0.25 + 0.27 * k, ym + 0.1, 1.12), 0.012, seg=8)
    at.fut('tuyau', XA + 0.2, XA + 1.25, 0.014, 0, ym + 0.1, 1.12, seg=10)
    K.chemin(XA + 0.1, XA + 1.2, 1.2, n=4)
    K.lampes(XG + 0.1, rang(1) - 0.9, 1.26, pas=0.5, force=0.9)
    xm = rang(2)
    vanne_maitresse(at, xm, 0.9, 0.07, ym + 0.09, volant=0.1)
    at.fut('peinture', xm - 0.75, xm + 0.75, 0.07, 0.2, ym + 0.09, 0.9, seg=28)
    K.armoire(xm - 0.3, xm - 0.18, 0.58, 0.8)
    K.armoire(xm + 0.2, xm + 0.34, 0.58, 0.76)
    K.lampe(xm - 0.16, xm + 0.16, 1.27, force=1.0)
    for k in range(5):                                   # le poste électrique, au pied du château
        xa = rang(3) + 1.12 + k * 0.15
        if xa + 0.13 < TA + 0.0 or xa > TB:
            K.armoire(xa, xa + 0.13, 0.58, 0.9 + 0.04 * (k % 2), mat=('blanc', 'peinture')[k % 2])
    for k in range(5):
        xa = TB + 0.1 + k * 0.16
        K.armoire(xa, xa + 0.14, 0.58, 0.82 + 0.03 * (k % 3), mat=('peinture', 'blanc', 'peinture')[k % 3])
    K.pupitre(XD - 0.2, 0.58, 9, w=0.16, h=0.18, forme='ecg')
    for j in range(2):
        for k in range(4):
            xe = TB + 0.14 + k * 0.2
            ecran(at, xe, xe + 0.17, 0.96 + j * 0.13, 1.07 + j * 0.13, ym + 0.06, k + 4 * j, ('onde', 'ecg', 'plat', 'onde')[(k + j) % 4])
    K.lampes(rang(3) + 1.1, XD - 0.1, 1.26, pas=0.5, force=0.9)
    for x in (XA + 0.02, XB - 0.02):
        K.cloison(x, BAS, HAUT, demi=0.024)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # la prise d'eau, à gauche : la trompe, sa grille, sa bague
    yp = ym - 0.62
    at.fut('peinture', XG - 0.5, XG + 0.02, 0.42, 0.3, yp, zm, seg=72)
    at.tube('peinture', (XG - 0.9, yp, zm), (XG - 0.5, yp, zm), 0.62, 0.1, seg=72, r2=0.42)
    at.fut('tuyau', XG - 0.94, XG - 0.9, 0.66, 0, yp, zm, seg=72)
    at.fut('tuyau', XG - 0.52, XG - 0.48, 0.47, 0, yp, zm, seg=72)
    at.fut('cyan', XG - 0.3, XG - 0.28, 0.425, 0, yp, zm, seg=72)
    at.fut('tuyau', XG - 0.12, XG - 0.08, 0.47, 0, yp, zm, seg=72)
    # le refoulement, à droite : plus mince, sa grande vanne de sectionnement
    yr = ym - 0.42
    at.fut('peinture', XD - 0.02, XD + 0.7, 0.3, 0.2, yr, zm, seg=64)
    for xb in (XD + 0.06, XD + 0.3, XD + 0.46, XD + 0.7):
        at.fut('tuyau', xb - 0.02, xb + 0.02, 0.345, 0, yr, zm, seg=64)
    at.boite('peinture', XD + 0.3, XD + 0.46, zm - 0.36, zm + 0.5, yr - 0.34, yr + 0.3, 0.5)
    at.tube('tuyau', (XD + 0.38, yr - 0.1, zm + 0.5), (XD + 0.38, yr - 0.1, zm + 0.78), 0.022, seg=10)
    at.volant(XD + 0.38, zm + 0.78, 0.16, yr - 0.36)
    at.fut('cyan', XD + 0.58, XD + 0.6, 0.304, 0, yr, zm, seg=64)
    # la passerelle des sommets : une poutre en treillis d'une sphère au château
    zp = 2.66
    xa, xb = spheres[0][0] - 0.3, TA - 0.35
    at.boite('tuyau', xa, xb, zp - 0.012, zp, ye - 0.05, ye, 0)
    at.boite('tuyau', xa, xb, zp - 0.14, zp - 0.128, ye - 0.05, ye, 0)
    k = round((xb - xa) / 0.14)
    zig = [(xa + (xb - xa) * j / k, ye - 0.025, zp - 0.006 if j % 2 == 0 else zp - 0.134) for j in range(k + 1)]
    at.balaye('tuyau', zig, 0.0045, seg=6)
    K.garde(xa, xb, zp, h=0.08, y=ye - 0.045)
    for xs, zc, R, _ in spheres:
        at.boite('peinture', xs - 0.12, xs + 0.12, zc + R - 0.02, zp - 0.134, ye - 0.06, ye, 0.5)
        at.tube('tuyau', (xs + 0.2, ye, zc + R * 0.95), (xs + 0.2, ye, zp + 0.3), 0.012, seg=8)     # l'évent
        at.tube('tuyau', (xs + 0.2, ye, zp + 0.28), (xs + 0.2, ye, zp + 0.3), 0.024, seg=10)
    # le toit, à gauche : le local des vannes, trois évents ; à droite : les radiateurs
    at.boite('peinture', XA + 0.2, XA + 0.75, HAUT + 0.05, HAUT + 0.36, ye - 0.16, ye, 0.3)
    at.boite('noir', XA + 0.28, XA + 0.4, HAUT + 0.05, HAUT + 0.27, ye - 0.164, ye - 0.16, 0)
    at.boite('lueur', XA + 0.5, XA + 0.66, HAUT + 0.2, HAUT + 0.28, ye - 0.164, ye - 0.16, 0)
    for k in range(3):
        xv = XA + 0.92 + k * 0.1
        at.tube('tuyau', (xv, ye - 0.05, HAUT + 0.04), (xv, ye - 0.05, HAUT + 0.3 + 0.07 * k), 0.016, seg=10)
        at.tube('tuyau', (xv, ye - 0.05, HAUT + 0.28 + 0.07 * k), (xv, ye - 0.05, HAUT + 0.3 + 0.07 * k), 0.028, seg=10)
    for k in range(12):
        xl = TB + 0.2 + k * 0.05
        at.boite('lame', xl - 0.008, xl + 0.008, HAUT + 0.06, HAUT + 0.4, ye - 0.1, ye, 0)
    at.fut('tuyau', TB + 0.14, XB - 0.02, 0.02, 0, ye - 0.05, HAUT + 0.14, seg=10)
    # le trop-plein du château : il longe le fût et se jette dehors
    xo = TB + 0.42
    at.balaye('tuyau', [(TB + 0.3, ye, 3.0), (xo, ye, 2.95), (xo, ye, 2.5), (TB + 0.08, ye, 2.2), (TB + 0.08, ye, HAUT + 0.5)], 0.02, seg=10)
    # sous la coque : le ballast à gauche, les trois rejets à droite et leur filet d'eau
    K.reservoir(XA + 0.05, QA - 0.7, BAS - 0.22, 0.15, y=ye - 0.16)
    for k in range(3):
        xr_ = QB + 0.85 + k * 0.42
        at.tube('peinture', (xr_, ye - 0.06, BAS + 0.02), (xr_, ye - 0.06, BAS - 0.2), 0.05, 0.2 * k, seg=18)
        at.tube('tuyau', (xr_, ye - 0.06, BAS - 0.18), (xr_, ye - 0.06, BAS - 0.2), 0.066, seg=18)
        at.tube('lueur-vive', (xr_, ye - 0.06, BAS - 0.2), (xr_, ye - 0.06, BAS - 0.46 - 0.1 * k), 0.022, seg=8, r2=0.004)
        voile(P, mats['halo'], xr_ - 0.14, xr_ + 0.14, BAS - 0.75, BAS - 0.18, ye - 0.1, lambda u, v: 0.6 * v ** 1.5 * max(0.0, 1 - abs(2 * u - 1)), nu=8, nv=10, nom='halo')
    at.tube('tuyau', (xt, ye, 3.45), (xt, ye, 3.85), 0.012, seg=8, r2=0.004)
    at.dome('ambre', xt, 3.85, 0.016, ye, 0)
    K.boite[3] = 3.9
    K.boite[0] = XG - 1.0
    K.boite[1] = XD + 0.78
    K.boite[2] = -2.5
    K.termine()


BIOMES['pompage']['module'] = pomp_module
BIOMES['pompage']['coupe'] = True


# ====================================================================== TOKAMAK
# la roue. Le tore est vu DE FACE : un anneau de plasma de trois salles et
# demie de diamètre, ceint de vingt bobines de cuivre, dans sa cuve ronde qui
# déborde la coque en haut et en bas. Au centre le solénoïde ; autour, les
# barres d'amenée qui convergent. Les deux ailes servent la machine : les
# alimentations à gauche, l'injecteur et la salle de commande à droite.
def pol(cx, cz, r, a):
    return cx + r * math.cos(math.radians(a)), cz + r * math.sin(math.radians(a))


def condensateur(at, x, z, h, r, y, var=0.0):
    at.tube('blanc', (x, y, z), (x, y, z + h), r, var, seg=16)
    at.tube('tuyau', (x, y, z + h * 0.45), (x, y, z + h * 0.52), r * 1.06, seg=16)
    at.tube('cuivre', (x, y, z + h), (x, y, z + h + r * 0.7), r * 0.3, seg=8)
    at.tube('tuyau', (x, y, z), (x, y, z + 0.008), r * 1.15, seg=16)


def toka_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 4.6
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.25, 1.25
    XG, XD = XA - 0.4, XB + 0.4
    xc, zc, R, Rp = rang(2) + 0.675, 0.0, 2.3, 1.74
    a0 = math.degrees(math.asin(HAUT / R))
    c = ([(XG, 0.8), (XA, HAUT)] + cercle(xc, zc, R, 180 - a0, a0, 6) + [(XB, HAUT), (XD, 0.8), (XD, -0.8), (XB, BAS)]
         + cercle(xc, zc, R, -a0, -180 + a0, 6) + [(XA, BAS), (XG, -0.8)])
    K.mur(c, plein=True, nervures=0.45)
    K.ossature(c, demi=0.055)
    ambre = (1.0, 0.62, 0.3)
    WG, WD = xc - R, xc + R                 # où la cuve coupe les ailes

    # ----------------------------------------------- LA CUVE : la roue entière
    at.disque('fond', xc, zc, R - 0.06, -0.03, 0.0, 0, seg=120)
    at.anneau('peinture', xc, zc, R + 0.005, R - 0.075, ym + 0.012, 0.0, 0.2, seg=120)
    at.boulons(xc, zc, R - 0.035, 72, ym + 0.012, 0.008)
    for r_, e in ((0.62, 0.012), (1.18, 0.016), (Rp - 0.36, 0.02), (Rp + 0.36, 0.02)):
        at.anneau('peinture', xc, zc, r_ + e, r_ - e, -0.05, -0.03, 0.4, seg=96)
    for k in range(20):
        barre_polaire(at, 'peinture', xc, zc, 0.45, R - 0.08, 18 * k, 0.012, -0.045, -0.03, 0.3 * (k % 3))
    # l'enceinte à vide : une gorge sombre où court le plasma
    at.anneau('noir', xc, zc, Rp + 0.2, Rp - 0.2, -0.06, -0.03, 0, seg=120)
    for r_ in (Rp - 0.2, Rp + 0.2):
        at.anneau('tuyau', xc, zc, r_ + 0.018, r_ - 0.018, ym + 0.1, -0.03, 0, seg=120)
    tour = [(xc + Rp * math.cos(t), ym + 0.13, zc + Rp * math.sin(t)) for t in [2 * math.pi * j / 120 for j in range(120)]]
    at.balaye('lueur', tour, 0.105, seg=20, ferme=True)
    at.balaye('lueur-vive', [(x, ym + 0.045, z) for x, _, z in tour], 0.04, seg=12, ferme=True)
    # les vingt bobines : chacune enjambe la gorge, tenue par deux sabots
    for k in range(20):
        a = 9 + 18 * k
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        arche = [(xc + r_ * ca, y, zc + r_ * sa) for r_, y in ((Rp - 0.255, ym + 0.16), (Rp - 0.255, ym + 0.05), (Rp - 0.2, ym - 0.012), (Rp + 0.2, ym - 0.012), (Rp + 0.255, ym + 0.05), (Rp + 0.255, ym + 0.16))]
        at.balaye('cuivre', arche, 0.038, 0.15 * (k % 4), seg=14)
        for r_ in (Rp - 0.3, Rp + 0.3):
            barre_polaire(at, 'peinture', xc, zc, r_ - 0.045, r_ + 0.045, a, 0.062, ym + 0.02, 0.0, 0.5)
            x_, z_ = pol(xc, zc, r_, a)
            at.dome('rivet', x_, z_, 0.009, ym + 0.02, 0.2)
    # les bobines poloïdales : deux couronnes de cuivre, de part et d'autre
    for r_, e in ((Rp - 0.43, 0.03), (Rp + 0.42, 0.028)):
        at.anneau('cuivre', xc, zc, r_ + e, r_ - e, ym + 0.05, ym + 0.11, 0.2, seg=120)
    # le plasma éclaire ce qui l'entoure
    for k in range(10):
        x_, z_ = pol(xc, zc, Rp, 36 * k + 18)
        K.point(x_, z_, force=0.6, y=ym - 0.16, rayon=0.1)
    # le solénoïde central, vu par le bout : la pile, sa frette, son moyeu
    at.disque('peinture', xc, zc, 0.42, ym + 0.05, 0.0, 0.3, seg=64)
    at.anneau('cuivre', xc, zc, 0.36, 0.2, ym + 0.02, ym + 0.05, 0.1, seg=64)
    for r_ in (0.24, 0.28, 0.32):
        at.anneau('noir', xc, zc, r_ + 0.004, r_ - 0.004, ym + 0.017, ym + 0.02, 0, seg=64)
    at.disque('tuyau', xc, zc, 0.17, ym - 0.01, ym + 0.05, 0, seg=48)
    at.disque('lueur', xc, zc, 0.075, ym - 0.016, ym - 0.01, 0, seg=32)
    at.boulons(xc, zc, 0.125, 12, ym - 0.011, 0.008)
    at.boulons(xc, zc, 0.395, 24, ym + 0.049, 0.007)
    # les six barres d'amenée, en cuivre, et entre elles les jambes de la charpente
    for k in range(6):
        barre_polaire(at, 'cuivre', xc, zc, 0.42, Rp - 0.47, 60 * k + 30, 0.03, ym + 0.07, ym + 0.1, 0.2 * (k % 2))
        for r_ in (0.7, 1.0):
            x_, z_ = pol(xc, zc, r_, 60 * k + 30)
            at.cylindre('blanc', x_, z_, 0.034, ym + 0.06, ym + 0.11, 0, seg=12)
        barre_polaire(at, 'peinture', xc, zc, 0.42, Rp - 0.47, 60 * k, 0.045, ym + 0.1, 0.0, 0.5)
        # sur chaque jambe : un regard de diagnostic et son cadran
        x_, z_ = pol(xc, zc, 0.86, 60 * k)
        at.disque('tuyau', x_, z_, 0.075, ym + 0.08, ym + 0.1, 0, seg=32)
        at.disque('lueur', x_, z_, 0.052, ym + 0.074, ym + 0.08, 0, seg=24)
        at.disque('lueur-vive', x_, z_, 0.02, ym + 0.07, ym + 0.074, 0, seg=16)
        x_, z_ = pol(xc, zc, 1.12, 60 * k)
        cadran(at, x_, z_, 0.04, ym + 0.095, 0.2 + 0.12 * k)
    for k in range(36):
        x_, z_ = pol(xc, zc, 0.55, 10 * k + 5)
        at.dome(('ambre', 'lueur-vive', 'ambre')[k % 3], x_, z_, 0.008, ym + 0.05, 0)
    # entre les couronnes : seize tuiles de diagnostic, des voyants
    for k in range(20):
        x_, z_ = pol(xc, zc, 1.2, 18 * k)
        if k % 5:
            at.boite(('ambre', 'lueur-vive', 'ambre', 'cyan')[k % 4], x_ - 0.012, x_ + 0.012, z_ - 0.012, z_ + 0.012, -0.056, -0.05, 0)
    # LES PIQUAGES : six conduits rayonnants qui traversent la cuve et sortent
    for a, sorti in ((90, 0.5), (48, 0.3), (132, 0.3), (270, 0.42), (228, 0.3), (312, 0.3)):
        barre_polaire(at, 'peinture', xc, zc, Rp + 0.27, R + sorti, a, 0.12 if a in (90, 270) else 0.085, ym - 0.14, ym - 0.03, 0.3)
        for r_ in (R + 0.03, R + sorti - 0.02):
            barre_polaire(at, 'tuyau', xc, zc, r_ - 0.02, r_ + 0.02, a, 0.15 if a in (90, 270) else 0.11, ym - 0.155, ym - 0.03, 0)
        barre_polaire(at, 'cyan', xc, zc, R + sorti * 0.5 - 0.009, R + sorti * 0.5 + 0.009, a, 0.121 if a in (90, 270) else 0.086, ym - 0.142, ym - 0.03, 0)
        x_, z_ = pol(xc, zc, Rp + 0.5, a)
        at.dome('ambre', x_, z_, 0.016, ym - 0.14, 0)
    # la couronne d'ailettes : dehors, tout le long des deux arcs — le
    # rayonnement de la cuve, et sa silhouette de roue dentée
    for a in list(range(int(a0) + 4, 180 - int(a0) - 3, 3)) + list(range(180 + int(a0) + 4, 360 - int(a0) - 3, 3)):
        if min(abs(a - p_) for p_ in (90, 48, 132, 270, 228, 312)) > 6:
            barre_polaire(at, 'lame', xc, zc, R + 0.05, R + 0.2, a, 0.012, ym - 0.1, ym - 0.02, 0)
    # les lampes de la halle : sous la voûte, et au fond tournées vers le haut
    for dx in (-1.2, -0.45, 0.45, 1.2):
        zv = math.sqrt((R - 0.12) ** 2 - dx * dx)
        K.lampe(xc + dx - 0.12, xc + dx + 0.12, zv, force=1.0, teinte=ambre, mat='ambre')
        K.lampe(xc + dx - 0.12, xc + dx + 0.12, -zv, force=0.8, teinte=ambre, mat='ambre', vers_haut=True)

    # ------------------------------------- L'AILE GAUCHE : les alimentations
    for z in (-0.42, 0.42):
        K.pont(XG, WG + 0.12, z)
        K.lampes(XG + 0.15, WG, z - 0.016, pas=0.55, teinte=ambre, mat='ambre', force=1.5)
    K.lampes(XA + 0.1, WG - 0.2, HAUT - 0.03, pas=0.55, teinte=ambre, mat='ambre', force=1.5)
    y0 = ym + 0.07
    # en haut : les bancs de condensateurs, sur deux rangs
    for etage, zb in enumerate((0.42, 0.8)):
        if etage:
            K.pont(XA + 0.06, WG - 0.15, zb, ep=0.012)
            K.garde(XA + 0.06, WG - 0.15, zb, h=0.05)
        nb = int((WG - 0.2 - XA - 0.14) / 0.09)
        for k in range(nb):
            x = XA + 0.14 + k * 0.09 + (0.03 if etage else 0)
            if x < WG - 0.45 + 0.35 * (1 - etage):
                condensateur(at, x, zb, 0.2 + 0.03 * ((k + etage) % 2), 0.032, y0 + 0.01 * (k % 2), 0.2 * (k % 3))
        at.boite('cuivre', XA + 0.1, WG - 0.3, zb + 0.275, zb + 0.29, y0 - 0.01, y0 + 0.01, 0)
    # au milieu : le transformateur, et les quatre barres qui filent à la cuve
    at.boite('blanc', XA + 0.1, XA + 0.62, -0.42, 0.22, ym + 0.03, 0.0, 0.3)
    for k in range(11):
        xl = XA + 0.13 + k * 0.045
        at.boite('lame', xl - 0.007, xl + 0.007, -0.38, 0.12, ym + 0.01, ym + 0.03, 0)
    for k in range(3):
        xi = XA + 0.2 + k * 0.16
        at.tube('blanc', (xi, ym + 0.06, 0.22), (xi, ym + 0.06, 0.33), 0.022, seg=12, r2=0.012)
        for j in range(3):
            at.tube('blanc', (xi, ym + 0.06, 0.24 + 0.03 * j), (xi, ym + 0.06, 0.25 + 0.03 * j), 0.03, seg=12)
    for k, zb in enumerate((0.3, 0.12, -0.08, -0.26)):
        zf = zb * 0.45
        at.prisme('cuivre', [(XA + 0.62, zb - 0.022), (XA + 1.1, zb - 0.022), (WG + 0.3, zf - 0.022), (WG + 0.3, zf + 0.022), (XA + 1.1, zb + 0.022), (XA + 0.62, zb + 0.022)], ym + 0.05 + 0.012 * k, ym + 0.075 + 0.012 * k, 0.15 * k)
        for xi in (XA + 0.8, XA + 1.3, WG - 0.1):
            zi = zb if xi < XA + 1.1 else zb + (zf - zb) * (xi - XA - 1.1) / (WG + 0.3 - XA - 1.1)
            at.cylindre('blanc', xi, zi, 0.03, ym + 0.04, ym + 0.1, 0, seg=12)
    K.armoire(XG + 0.1, XG + 0.3, -0.42, -0.05)
    K.pupitre(XG + 0.22, 0.42, 2, w=0.16, h=0.18)
    # en bas : les redresseurs, une rangée d'armoires hautes, le chemin de câbles
    x = XG + 0.3
    k = 0
    while x < WG - 0.18:
        w = 0.15 + 0.04 * (k % 2)
        K.armoire(x, x + w, BAS, BAS + 0.5 + 0.08 * (k % 3), mat=('blanc', 'peinture', 'inox')[k % 3])
        x += w + 0.025
        k += 1
    K.chemin(XA + 0.05, WG - 0.1, -0.5, n=5)
    # le mur de l'aile gauche : des ouïes, des ailettes, les cadrans du poste
    for k in range(5):
        cadran(at, XA + 0.8 + k * 0.1, -0.36, 0.034, ym + 0.14, 0.15 + 0.17 * k)
    K.chemin(XA + 0.05, WG - 0.25, 1.17, n=4)
    K.armoire(XG + 0.12, XG + 0.34, 0.42, 0.75, mat='blanc')
    K.cloison(XA + 0.68, -0.42, 0.42, demi=0.016)
    K.echelle(XA + 0.14, BAS, -0.42)

    # ---------------------------- L'AILE DROITE : l'injecteur, la commande
    for z in (-0.42, 0.42):
        K.pont(WD - 0.12, XD, z)
        K.lampes(WD, XD - 0.15, z - 0.016, pas=0.55, teinte=ambre, mat='ambre', force=1.5)
    K.lampes(WD + 0.2, XB - 0.1, HAUT - 0.03, pas=0.55, teinte=ambre, mat='ambre', force=1.5)
    # en haut : l'injecteur de neutres — sa caisse, son col qui vise le tore
    xi0, xi1 = WD + 0.55, XB - 0.15
    at.boite('blanc', xi0, xi1, 0.52, 1.08, ym + 0.02, 0.0, 0.2)
    at.prisme('peinture', [(xi0, 0.62), (xi0, 0.98), (WD - 0.35, 0.82), (WD - 0.35, 0.66)], ym + 0.035, 0.0, 0.5)
    at.boite('noir', xi0 + 0.08, xi1 - 0.3, 0.72, 0.9, ym + 0.016, ym + 0.02, 0)
    at.boite('lueur', xi0 + 0.09, xi1 - 0.31, 0.79, 0.83, ym + 0.012, ym + 0.016, 0)
    at.boite('lueur-vive', xi0 + 0.09, xi1 - 0.5, 0.803, 0.817, ym + 0.01, ym + 0.012, 0)
    for xb in (xi0 + 0.02, (xi0 + xi1) / 2, xi1 - 0.02):
        at.boite('tuyau', xb - 0.016, xb + 0.016, 0.5, 1.1, ym + 0.006, ym + 0.02, 0)
    K.cuve_v(xi1 - 0.14, 0.62, 0.9, 0.09, mat='inox', ry=0.07, cerces=0.14, jauge=0.6, givre=False, y=ym + 0.09 - 0.0)
    K.point(WD + 0.1, 0.78, force=0.25, y=ym - 0.1)
    # au milieu : la salle de commande — un mur d'écrans, trois pupitres
    for j in range(2):
        for k in range(5):
            xe = WD + 0.42 + k * 0.2
            ecran(at, xe, xe + 0.17, -0.02 + j * 0.17, 0.12 + j * 0.17, ym + 0.06, k + 3 * j, ('onde', 'ecg', 'onde', 'plat', 'ecg')[(k + j) % 5])
    for k in range(3):
        K.pupitre(WD + 0.6 + k * 0.36, -0.42, 20 + k, w=0.22, h=0.2, forme=('ecg', 'onde')[k % 2], y=ym + 0.03)
    K.armoire(XB + 0.05, XB + 0.25, -0.42, 0.1, mat='blanc')
    # en bas : les pompes à vide, leurs collecteurs vers la cuve ; les gyrotrons
    for k in range(4):
        xv = WD + 0.45 + k * 0.3
        yv = K.cuve_v(xv, BAS + 0.2, BAS + 0.5, 0.095, mat='inox', ry=0.08, cerces=0.15, givre=False, var=0.2 * k)
        at.boite('peinture', xv - 0.07, xv + 0.07, BAS, BAS + 0.15, yv - 0.05, yv + 0.05, 0.5)
        at.tube('tuyau', (xv, yv, BAS + 0.55), (xv, yv, -0.52), 0.022, seg=10)
        cadran(at, xv, BAS + 0.35, 0.03, yv - 0.085, 0.3 + 0.15 * k)
    at.fut('tuyau', WD - 0.2, WD + 1.4, 0.03, 0, ym + 0.08, -0.52, seg=14)
    for k in range(2):
        xg = XB - 0.35 + k * 0.3
        at.tube('peinture', (xg, y0, BAS), (xg, y0, BAS + 0.6), 0.055, 0.3 * k, seg=20)
        at.tube('cuivre', (xg, y0, BAS + 0.6), (xg, y0, BAS + 0.72), 0.03, seg=14)
        at.boite('braise' if 'braise' in mats else 'ambre', xg - 0.02, xg + 0.02, BAS + 0.25, BAS + 0.4, y0 - 0.058, y0 - 0.054, 0)
    K.echelle(XB - 0.6, BAS, -0.42)
    # le mur de l'aile droite : les lignes froides de l'injecteur, les armoires
    for k, z in enumerate((1.14, 1.19)):
        at.fut(('tuyau', 'cuivre')[k], WD + 0.3, XB - 0.1, 0.014, 0, ym + 0.1, z, seg=10)
    K.armoire(WD + 0.14, WD + 0.3, -0.42, -0.1, mat='blanc')
    K.armoire(WD + 0.05, WD + 0.2, BAS, BAS + 0.55, mat='peinture')
    K.armoire(XB - 0.12, XB + 0.06, BAS, BAS + 0.45, mat='blanc')
    K.chemin(WD + 0.1, XB - 0.1, -0.5, n=5)
    for k in range(4):
        cadran(at, XB - 0.52 + k * 0.1, 0.3, 0.034, ym + 0.14, 0.2 + 0.2 * k)
    for x in (XA + 0.02, XB - 0.02):
        K.cloison(x, BAS, HAUT, demi=0.024)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # à gauche : les radiateurs du transformateur ; à droite : le col d'amarrage
    for k in range(7):
        z = -0.6 + k * 0.2
        at.boite('lame', XG - 0.34, XG - 0.02, z - 0.07, z + 0.07, ye - 0.12, ye, 0.2 * (k % 2))
    at.boite('tuyau', XG - 0.2, XG - 0.16, -0.72, 0.72, ye - 0.14, ye - 0.12, 0)
    yc = ym - 0.45
    at.fut('peinture', XD - 0.02, XD + 0.2, 0.36, 0.3, yc, 0.0, seg=64)
    at.fut('tuyau', XD + 0.2, XD + 0.28, 0.4, 0, yc, 0.0, seg=64)
    at.fut('cyan', XD + 0.12, XD + 0.135, 0.364, 0, yc, 0.0, seg=64)
    # sur le toit des ailes : les jeux de barres qui montent au piquage du haut
    for s in (-1, 1):
        xa = xc + s * 3.6
        at.boite('peinture', min(xa, xa - s * 0.5), max(xa, xa - s * 0.5), HAUT + 0.04, HAUT + 0.34, ye - 0.14, ye, 0.3)
        xp, zp = pol(xc, zc, R + 0.24, 90 - s * 42)
        for k in range(3):
            at.balaye('cuivre', [(xa - s * 0.25, ye - 0.05 - 0.03 * k, HAUT + 0.34), (xa - s * 0.25, ye - 0.05 - 0.03 * k, HAUT + 0.5 + 0.05 * k),
                                 (xp + s * 0.5, ye - 0.05 - 0.03 * k, zp + 0.1 + 0.05 * k), (xp, ye - 0.05 - 0.03 * k, zp + 0.02 * k)], 0.014, seg=8)
        for xi, zi in ((xa - s * 0.25, HAUT + 0.5), (xp + s * 0.5, zp + 0.1)):
            at.tube('blanc', (xi, ye - 0.08, zi - 0.1), (xi, ye - 0.08, zi + 0.02), 0.02, seg=10, r2=0.012)
        for k in range(8):
            xl = xa + s * (0.35 + k * 0.05)
            at.boite('lame', xl - 0.008, xl + 0.008, HAUT + 0.05, HAUT + 0.3, ye - 0.1, ye, 0)
    # sous les ailes : les ballons de gaz, pendus
    for s in (-1, 1):
        for k in range(2):
            xb = xc + s * (3.0 + k * 0.75)
            K.reservoir(xb - 0.26, xb + 0.26, BAS - 0.2, 0.12, y=ye - 0.14, berceaux=False)
            for dx in (-0.16, 0.16):
                at.tube('tuyau', (xb + dx, ye - 0.14, BAS - 0.09), (xb + dx, ye - 0.14, BAS + 0.02), 0.01, seg=8)
    K.boite[2] = -R - 0.6
    K.boite[3] = R + 0.7
    K.boite[0] = XG - 0.45
    K.boite[1] = XD + 0.4
    K.termine()


BIOMES['tokamak']['module'] = toka_module
BIOMES['tokamak']['coupe'] = True



# ========================================================== BAIE DES ÉCHANGEURS
# le dissipateur. Dehors, deux peignes d'ailettes géantes, en arc, dessus et
# dessous : c'est toute la silhouette. Dedans, pas d'étages : des TRAVÉES
# DEBOUT — sous chaque rang un paquet de plaques haut comme la coque, qui luit
# du froid qu'il porte ; entre deux rangs une colonne de trois ventilateurs.
def echa_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 3.6
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.32, 1.32
    XG, XD = XA - 0.45, XB + 0.45
    axes = [rang(r) + 0.675 for r in range(n - 1)]
    c = [(XG, 0.7), (XA, HAUT), (XB, HAUT), (XD, 0.7), (XD, -0.7), (XB, BAS), (XA, BAS), (XG, -0.7)]
    K.mur(c, plein=True, nervures=0.225)
    K.ossature(c, demi=0.06)
    ambre = (1.0, 0.62, 0.3)

    # --------------------------- sous chaque rang : le paquet de plaques, debout
    for r_ in range(n):
        x = rang(r_)
        xa, xb = x - 0.36, x + 0.36
        at.boite('lueur-fond', xa, xb, -1.08, 1.08, -0.012, -0.004, 0)
        K.halo(xa - 0.1, xb + 0.1, -1.2, 1.2, y=-0.016, k=0.55)
        nb = 22
        for k in range(nb):
            xp = xa + 0.03 + k * (xb - xa - 0.06) / (nb - 1)
            at.boite(('inox', 'lame')[k % 2], xp - 0.006, xp + 0.006, -1.04, 1.04, ym + 0.06 + 0.012 * (k % 2), -0.03, 0.15 * (k % 3))
        for xf in (xa, xb):                                   # les deux flasques, leurs nervures
            at.boite('peinture', xf - 0.022, xf + 0.022, -1.1, 1.1, ym + 0.035, 0.0, 0.4)
            for z in (-0.86, -0.43, 0.0, 0.43, 0.86):
                at.boite('tuyau', xf - 0.03, xf + 0.03, z - 0.02, z + 0.02, ym + 0.022, ym + 0.035, 0)
        for z in (-0.98, -0.5, 0.5, 0.98):                    # les tirants
            at.fut('tuyau', xa - 0.05, xb + 0.05, 0.011, 0, ym + 0.03, z, seg=10)
            for xf in (xa - 0.05, xb + 0.05):
                at.cylindre('tuyau', xf, z, 0.02, ym + 0.01, ym + 0.05, 0, seg=6)
        # les piquages : le chaud entre par le haut, le froid sort par le bas, givré
        at.tube('cuivre', (x - 0.14, ym + 0.07, 1.04), (x - 0.14, ym + 0.07, 1.2), 0.03, seg=14)
        at.tube('tuyau', (x + 0.14, ym + 0.07, -1.04), (x + 0.14, ym + 0.07, -1.2), 0.03, seg=14)
        at.coussin('givre', x + 0.14, -1.06, 0.05, 0.02, 0.05, ym + 0.07, 0)
        glacons(at, rng, xa, xb, -1.1, ym + 0.05, 14, 0.07, 0.006)
        K.brume(xa - 0.1, xb + 0.1, BAS, -1.0, k=0.9)
        K.lampe(x - 0.2, x + 0.2, HAUT - 0.03, force=1.1)

    # ------------------- entre deux rangs : la colonne des trois ventilateurs
    for i, x in enumerate(axes):
        for j, z in enumerate((-0.86, 0.0, 0.86)):
            cryo_ventilo(K, x, z, 0.2, i + j)
            K.point(x, z, force=0.12, y=ym - 0.1, rayon=0.1)
        for z in (-0.43, 0.43):
            at.boite('peinture', x - 0.27, x + 0.27, z - 0.016, z + 0.016, ym + 0.04, 0.0, 0.5)
            cadran(at, x - 0.12, z + 0.07, 0.036, ym + 0.14, 0.2 + 0.15 * i)
            cadran(at, x + 0.0, z + 0.07, 0.028, ym + 0.14, 0.8 - 0.13 * i)
            at.boite(('lueur-vive', 'ambre', 'cyan')[i % 3], x + 0.1, x + 0.2, z + 0.05, z + 0.075, ym + 0.136, ym + 0.14, 0)
            K.armoire(x - 0.22, x - 0.08, z - 0.3, z - 0.016 - 0.06) if z > 0 else K.pupitre(x + 0.12, z - 0.016 - 0.19, i, w=0.13, h=0.15)
        K.echelle(x + 0.23, BAS, HAUT, w=0.04, y=ym + 0.025)

    # ---------------- les deux collecteurs : le chaud en haut, le froid en bas
    K.conduite(XA + 0.1, XB - 0.1, 1.2, 0.045, mat='cuivre', y=ym + 0.07, brides=0.675)
    K.conduite(XA + 0.1, XB - 0.1, -1.2, 0.045, y=ym + 0.07, brides=0.675)
    glacons(at, rng, XA + 0.1, XB - 0.1, -1.24, ym + 0.07, 90, 0.07, 0.006)
    for x in axes[::2]:
        at.volant(x, 1.2, 0.07, ym + 0.0)
        at.volant(x, -1.2, 0.07, ym + 0.0)
    for x in axes[1::2]:
        K.lampe(x - 0.1, x + 0.1, 1.13, force=0.7, teinte=ambre, mat='ambre')

    # ------------------- les deux bouts : la salle des pompes, les vases
    for z in (-0.43, 0.43):
        K.pont(XG, XA + 0.3, z, ep=0.014)
        K.pont(XB - 0.3, XD, z, ep=0.014)
        K.lampes(XG + 0.15, XA + 0.25, z - 0.014, pas=0.4)
        K.lampes(XB - 0.25, XD - 0.15, z - 0.014, pas=0.4)
    y0 = ym + 0.07
    pompe(at, XA - 0.05, BAS, y0, 1.25)
    pompe(at, XA - 0.05, -0.43, y0, 1.25, sens=-1)
    K.armoire(XG + 0.12, XG + 0.3, -0.43, -0.1, mat='blanc')
    K.pupitre(XA - 0.05, 0.43, 6, w=0.18, h=0.2, forme='ecg')
    K.armoire(XG + 0.14, XG + 0.3, 0.43, 0.75)
    K.cloison(XA + 0.3, BAS, HAUT, demi=0.022)
    K.cloison(XB - 0.3, BAS, HAUT, demi=0.022)
    for k, z in enumerate((BAS, -0.43, 0.43)):
        yv = K.cuve_v(XB + 0.02, z + 0.2, z + 0.46, 0.13, mat=('inox', 'blanc', 'inox')[k], ry=0.1, cerces=0.13, jauge=0.3 + 0.25 * k, givre=k == 0)
        at.boite('peinture', XB - 0.07, XB + 0.11, z, z + 0.13, yv - 0.06, yv + 0.05, 0.5)
        K.armoire(XD - 0.3, XD - 0.14, z, z + 0.3 + 0.06 * k, mat=('peinture', 'blanc')[k % 2])
    K.echelle(XB - 0.2, BAS, 0.43)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # LES DEUX PEIGNES : des ailettes en arc, reliées par deux nourrices
    nb = int((XB - XA - 0.3) / 0.115)
    for k in range(nb):
        x = XA + 0.2 + k * (XB - XA - 0.4) / (nb - 1)
        u = k / (nb - 1)
        h = 0.45 + 1.15 * math.sin(math.pi * u) ** 0.8
        at.boite('lame', x - 0.016, x + 0.016, HAUT + 0.06, HAUT + 0.06 + h, ye - 0.26, ye, 0.2 * (k % 3))
        at.boite('givre', x - 0.019, x + 0.019, HAUT + 0.04 + h, HAUT + 0.075 + h, ye - 0.27, ye + 0.0, 0)
        hb = 0.3 + 0.8 * math.sin(math.pi * u) ** 0.8
        at.boite('lame', x - 0.016, x + 0.016, BAS - 0.06 - hb, BAS - 0.06, ye - 0.26, ye, 0.2 * ((k + 1) % 3))
        if k % 2 == 0:
            glacons(at, rng, x - 0.012, x + 0.012, BAS - 0.06 - hb, ye - 0.13, 2, 0.16, 0.012)
    for z, r in ((HAUT + 0.22, 0.045), (HAUT + 0.44, 0.03), (BAS - 0.2, 0.045), (BAS - 0.36, 0.03)):
        at.fut('tuyau', XA + 0.12, XB - 0.12, r, 0, ye - 0.3, z, seg=16)
        for x in axes:
            at.fut('tuyau', x - 0.012, x + 0.012, r * 1.4, 0, ye - 0.3, z, seg=16)
    for x in (axes[0], axes[-1]):                           # les deux mâts de purge, leur panache
        at.tube('tuyau', (x, ye - 0.3, HAUT + 0.44), (x, ye - 0.3, HAUT + 1.75), 0.022, seg=10)
        at.dome('ambre', x, HAUT + 1.77, 0.018, ye - 0.3, 0)
    # les deux bouts : la bouche d'air et le col
    yc = ym - 0.5
    at.tube('peinture', (XG - 0.5, yc, 0.0), (XG - 0.1, yc, 0.0), 0.6, 0.2, seg=72, r2=0.42)
    at.fut('peinture', XG - 0.1, XG + 0.02, 0.42, 0.3, yc, 0.0, seg=72)
    at.fut('tuyau', XG - 0.54, XG - 0.5, 0.64, 0, yc, 0.0, seg=72)
    at.fut('cyan', XG - 0.07, XG - 0.055, 0.425, 0, yc, 0.0, seg=72)
    at.fut('peinture', XD - 0.02, XD + 0.2, 0.36, 0.3, ym - 0.45, 0.0, seg=64)
    at.fut('tuyau', XD + 0.2, XD + 0.28, 0.4, 0, ym - 0.45, 0.0, seg=64)
    at.fut('cyan', XD + 0.12, XD + 0.135, 0.364, 0, ym - 0.45, 0.0, seg=64)
    K.boite[0] = XG - 0.6
    K.boite[1] = XD + 0.35
    K.boite[2] = BAS - 1.4
    K.boite[3] = HAUT + 1.85
    K.termine()


BIOMES['echangeurs']['module'] = echa_module
BIOMES['echangeurs']['coupe'] = True


# ================================================================== PUITS FROID
# l'ancre. Une coque courte en gradins, et au milieu LE PUITS : il la traverse
# de part en part, plonge de deux salles sous la quille en se resserrant par
# trois redans, jusqu'à la source froide qui luit au fond. Dessus, le
# chevalement, ses deux molettes, les câbles de la cage.
def carottes(K, x0, x1, z, h, i):
    """un râtelier de carottes de glace : des tubes debout qui luisent"""
    at, y = K.at, K.ym + 0.07
    nb = max(2, int((x1 - x0) / 0.045))
    at.boite('peinture', x0, x1, z, z + 0.02, y - 0.03, y + 0.03, 0.4)
    at.boite('peinture', x0, x1, z + h * 0.62, z + h * 0.62 + 0.012, y - 0.03, y + 0.03, 0.4)
    for k in range(nb):
        x = x0 + (k + 0.5) * (x1 - x0) / nb
        hh = h * (0.75 + 0.25 * ((k * 3 + i) % 4) / 3)
        at.tube('lueur' if (k + i) % 3 else 'lueur-vive', (x, y, z + 0.02), (x, y, z + hh), 0.013, seg=10)
        at.tube('tuyau', (x, y, z + hh), (x, y, z + hh + 0.012), 0.016, seg=10)
    for x in (x0, x1):
        at.boite('tuyau', x - 0.006, x + 0.006, z, z + h, y - 0.03, y + 0.03, 0)


def puits_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 3.8
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.4, XB + 0.4
    xp = rang(2) + 0.675                                   # l'axe du puits
    PW = 0.84                                              # sa demi-largeur dans la coque
    redans = [(PW, BAS), (PW, -2.0), (0.6, -2.18), (0.6, -2.75), (0.4, -2.92), (0.4, -3.3), (0.26, -3.45)]
    c = [(XG, 0.75), (XA, HAUT), (XB, HAUT), (XD, 0.75), (XD, -0.75), (XB, BAS)]
    c += [(xp + w, z) for w, z in redans] + [(xp - w, z) for w, z in reversed(redans)]
    c += [(XA, BAS), (XG, -0.75)]
    K.mur(c, plein=True, nervures=0.3375)
    K.ossature(c, demi=0.06)
    y0 = ym + 0.07
    ambre = (1.0, 0.62, 0.3)

    # ------------------------------------------------------------- LE PUITS
    at.boite('fond', xp - PW, xp + PW, -3.5, HAUT, -0.03, -0.004, 0)
    K.cloison(xp - PW, BAS, HAUT, demi=0.03)
    K.cloison(xp + PW, BAS, HAUT, demi=0.03)
    # la source froide, au fond : le bain, son cœur, la lueur qui remonte
    fond = [(xp - 0.36, -3.12), (xp + 0.36, -3.12), (xp + 0.36, -3.28), (xp + 0.24, -3.42), (xp - 0.24, -3.42), (xp - 0.36, -3.28)]
    at.prisme('lueur', fond, ym + 0.1, 0.0, 0)
    K.surface(xp - 0.36, xp + 0.36, -3.12, ym + 0.1, fond=0.2, k=1.0)
    at.dome('lueur-vive', xp, -3.27, 0.09, ym + 0.08, 0, aplati=1.0)
    voile(P, mats['halo'], xp - PW, xp + PW, -3.2, -0.2, -0.034, lambda u, v: 0.95 * (1 - v) ** 1.6 * max(0.0, 1 - abs(2 * u - 1) ** 2), nu=14, nv=30, nom='halo')
    for z, f in ((-3.0, 1.4), (-2.4, 0.7), (-1.7, 0.4), (-0.7, 0.3), (0.4, 0.25)):
        K.point(xp, z, force=f, y=ym - 0.05, rayon=0.15)
    # les redans : à chacun sa cerce, sa glace, ses glaçons, sa nappe de brume
    for (w, z), (w2, z2) in zip(redans[1::2], redans[2::2]):
        for s in (-1, 1):
            at.boite('peinture', xp + s * w2 - 0.03, xp + s * w2 + 0.03, z2 - 0.05, z + 0.02, ym + 0.03, 0.0, 0.5)
            at.coussin('givre', xp + s * (w + w2) / 2, z2 + 0.02, (w - w2) * 0.75, 0.035, 0.08, ym + 0.1, 0)
            glacons(at, rng, xp + s * w2 - 0.04, xp + s * w2 + 0.04, z2 - 0.05, ym + 0.05, 5, 0.18, 0.012)
        K.brume(xp - w, xp + w, z2 - 0.1, z2 + 0.3, y=ym + 0.006, k=0.9)
    for k in range(40):                                        # la croûte de glace des parois
        z = rng.uniform(-3.2, -1.35)
        w = PW if z > -2.0 else 0.6 if z > -2.75 else 0.4
        s = rng.choice((-1, 1))
        at.coussin('givre', xp + s * (w - 0.015), z, rng.uniform(0.02, 0.05), rng.uniform(0.04, 0.12), 0.05, ym + 0.1, 0)
    # les deux guides, leurs entretoises, les quatre câbles
    for s in (-1, 1):
        at.boite('tuyau', xp + s * 0.2 - 0.012, xp + s * 0.2 + 0.012, -3.1, 2.75, ym + 0.02, ym + 0.05, 0)
    for z in [-2.9 + 0.45 * k for k in range(10)]:
        w = PW if z > -2.0 else 0.6 if z > -2.75 else 0.4
        at.boite('peinture', xp - w, xp + w, z - 0.012, z + 0.012, ym + 0.05, ym + 0.08, 0.4)
    for dx in (-0.09, -0.03, 0.03, 0.09):
        at.tube('noir', (xp + dx, ym + 0.03, -1.55), (xp + dx, ym + 0.03, 2.7), 0.004, seg=5)
    # la cage : son cadre, son treillis, sa lampe — elle descend
    zc = -2.05
    at.boite('peinture', xp - 0.19, xp + 0.19, zc + 0.48, zc + 0.52, ym - 0.02, ym + 0.1, 0.3)
    at.boite('peinture', xp - 0.19, xp + 0.19, zc, zc + 0.035, ym - 0.02, ym + 0.1, 0.3)
    for s in (-1, 1):
        at.boite('peinture', xp + s * 0.175 - 0.015, xp + s * 0.175 + 0.015, zc, zc + 0.5, ym - 0.02, ym + 0.1, 0.3)
    for k in range(7):
        at.tube('tuyau', (xp - 0.16 + k * 0.053, ym - 0.018, zc + 0.03), (xp - 0.16 + k * 0.053, ym - 0.018, zc + 0.3), 0.003, seg=5)
    at.boite('tuyau', xp - 0.17, xp + 0.17, zc + 0.3, zc + 0.31, ym - 0.022, ym - 0.014, 0)
    at.boite('ambre', xp - 0.05, xp + 0.05, zc + 0.455, zc + 0.475, ym + 0.0, ym + 0.06, 0)
    K.point(xp, zc + 0.35, force=0.25, y=ym - 0.08, teinte=ambre, rayon=0.05)
    # l'échelle de secours, les deux colonnes de saumure, givrées
    K.echelle(xp + 0.5, -2.0, HAUT, w=0.05, y=ym + 0.03)
    K.echelle(xp + 0.3, -2.75, -2.0, w=0.05, y=ym + 0.03)
    for dx, r in ((-0.62, 0.035), (-0.5, 0.022)):
        K.colonne_v(xp + dx, -1.95, HAUT - 0.1, r, y=ym + 0.06, brides=0.45)
    glacons(at, rng, xp - 0.7, xp - 0.42, -1.95, ym + 0.06, 8, 0.12, 0.01)
    for z in (0.9, 0.0, -0.9, -1.7, -2.5):
        at.boite('lueur-vive', xp + PW - 0.06 if z > -2.0 else xp + 0.5, xp + PW - 0.035 if z > -2.0 else xp + 0.525, z - 0.08, z + 0.08, ym + 0.02, ym + 0.04, 0)

    # --------------------------------- LES GRADINS : ils descendent vers le puits
    marches = [(0.0, 0.62, 0.5, -0.45), (0.62, 1.7, 0.2, -0.72), (1.7, 2.9, -0.1, -1.0)]     # de l'extérieur au puits : x0, x1 (depuis le bout), z haut, z bas
    for s in (-1, 1):
        bout = XG if s < 0 else XD
        bord = xp + s * PW
        L = abs(bord - bout)
        for j, (u0, u1, zh, zb) in enumerate(marches):
            xa, xb = bout - s * (u0 / 2.9) * L, bout - s * (u1 / 2.9) * L
            xa, xb = min(xa, xb), max(xa, xb)
            for z in (zh, zb):
                K.pont(xa, xb, z, ep=0.016)
                K.lampes(xa + 0.06, xb - 0.06, z - 0.016, pas=0.45, force=1.0)
            K.lampes(xa + 0.06, xb - 0.06, HAUT - 0.03, pas=0.5, force=0.9)
            # la contremarche vers le gradin suivant, son escalier
            if j < 2:
                xm = xb if s < 0 else xa
                for z, zn in ((zh, marches[j + 1][2]), (zb, marches[j + 1][3])):
                    at.boite('peinture', xm - 0.016, xm + 0.016, zn - 0.016, z, ym + 0.012, 0.03, 0.4)
                    for k in range(5):
                        at.boite('tuyau', xm - s * (0.02 + 0.03 * k) - 0.016, xm - s * (0.02 + 0.03 * k) + 0.016, z - (k + 1) * (z - zn) / 6 - 0.006, z - (k + 1) * (z - zn) / 6, ym + 0.03, ym + 0.1, 0)
            # le mobilier, gradin par gradin
            w = xb - xa
            if j == 0:                                        # au bout : la commande, les vestiaires
                K.pupitre((xa + xb) / 2, zh, 3 + j + (s > 0), w=0.2, h=0.2, forme=('ecg', 'onde')[s > 0])
                for k in range(2):
                    for i in range(3):
                        xe = xa + 0.1 + i * 0.16
                        ecran(at, xe, xe + 0.13, zh + 0.36 + k * 0.13, zh + 0.46 + k * 0.13, ym + 0.06, i + 3 * k + (s > 0), ('onde', 'plat', 'ecg')[(i + k) % 3])
                x, k = xa + 0.06, 0
                while x < xb - 0.14:
                    K.armoire(x, x + 0.12, zb, zb + 0.34 + 0.05 * (k % 2), mat=('blanc', 'peinture')[k % 2])
                    x += 0.135
                    k += 1
                pompe(at, (xa + xb) / 2, BAS, y0, 1.2, sens=s)
                K.armoire(xa + 0.1, xa + 0.26, BAS, BAS + 0.4)
            elif j == 1:                                      # au milieu : les carottes, sur trois niveaux
                carottes(K, xa + 0.08, xb - 0.08, zh, 0.42, j + (s > 0))
                carottes(K, xa + 0.08, xa + w * 0.5, zb, 0.36, 3 + (s > 0))
                K.cuve_v(xb - 0.2, zb + 0.2, zb + 0.5, 0.11, mat='inox', ry=0.09, cerces=0.15, jauge=0.6)
                at.boite('peinture', xb - 0.27, xb - 0.13, zb, zb + 0.14, y0 - 0.02, y0 + 0.08, 0.5)
                carottes(K, xa + 0.3, xb - 0.1, BAS, 0.28, 5 + (s > 0))
                K.brume(xa, xb, zb, zb + 0.14, k=0.7)
            else:                                             # au bord du puits : les treuils de secours, les cuves de saumure
                for k in range(2):
                    xv = xa + 0.22 + k * 0.36
                    K.cuve_v(xv, zh + 0.22, zh + 0.62, 0.13, mat=('blanc', 'inox')[k], ry=0.1, cerces=0.2, jauge=0.4 + 0.3 * k)
                    at.boite('peinture', xv - 0.09, xv + 0.09, zh, zh + 0.15, y0 - 0.02, y0 + 0.1, 0.5)
                bord_x = xb - 0.12 if s < 0 else xa + 0.12
                K.garde(min(bord_x, bord_x + s * 0.5), max(bord_x, bord_x + s * 0.5), zh, h=0.08)
                K.garde(min(bord_x, bord_x + s * 0.5), max(bord_x, bord_x + s * 0.5), zb, h=0.08)
                xt = (xa + xb) / 2
                at.cylindre('peinture', xt, zb + 0.22, 0.16, ym + 0.04, ym + 0.14, 0.3, seg=40)        # le tambour du treuil, vu par le flanc
                at.anneau('tuyau', xt, zb + 0.22, 0.19, 0.16, ym + 0.02, ym + 0.05, 0, seg=40)
                at.boulons(xt, zb + 0.22, 0.1, 8, ym + 0.04, 0.008)
                at.cylindre('tuyau', xt, zb + 0.22, 0.04, ym + 0.01, ym + 0.04, 0, seg=16)
                at.boite('peinture', xt - 0.2, xt + 0.2, zb, zb + 0.05, ym + 0.03, ym + 0.15, 0.5)
                carottes(K, xa + 0.1, xb - 0.2, BAS, 0.22, 7 + (s > 0))
                K.brume(xa, xb, BAS, BAS + 0.16, k=0.8)
    for x in (XA + 0.02, XB - 0.02):
        K.cloison(x, BAS, HAUT, demi=0.024)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # LE CHEVALEMENT : deux jambes, deux bigues, la plate-forme, les deux molettes
    ZS = 2.75
    for s in (-1, 1):
        at.tube('peinture', (xp + s * 0.75, ye - 0.05, HAUT + 0.02), (xp + s * 0.26, ye - 0.05, ZS), 0.035, seg=10)
        at.tube('peinture', (xp + s * 1.75, ye - 0.05, HAUT + 0.02), (xp + s * 0.3, ye - 0.05, ZS - 0.12), 0.028, seg=10)
        for k in range(5):
            t0, t1 = k / 5, (k + 1) / 5
            a = (xp + s * (0.75 - 0.49 * t0), ye - 0.05, HAUT + (ZS - HAUT) * t0)
            b = (xp + s * (1.75 - 1.45 * t1), ye - 0.05, HAUT + (ZS - 0.12 - HAUT) * t1)
            at.tube('tuyau', a, b, 0.009, seg=6)
    for k in range(6):
        z = HAUT + 0.2 + k * 0.24
        w = 0.75 - 0.49 * (z - HAUT) / (ZS - HAUT)
        at.boite('tuyau', xp - w, xp + w, z - 0.008, z + 0.008, ye - 0.06, ye - 0.04, 0)
    at.boite('peinture', xp - 0.5, xp + 0.5, ZS - 0.03, ZS + 0.02, ye - 0.12, ye, 0.4)
    K.garde(xp - 0.5, xp + 0.5, ZS + 0.02, h=0.09, y=ye - 0.11)
    for s in (-1, 1):
        xm = xp + s * 0.2
        at.anneau('peinture', xm, ZS + 0.3, 0.2, 0.165, ye - 0.09, ye - 0.05, 0.3, seg=48)
        at.cylindre('tuyau', xm, ZS + 0.3, 0.035, ye - 0.1, ye - 0.04, 0, seg=16)
        for k in range(6):
            barre_polaire(at, 'tuyau', xm, ZS + 0.3, 0.03, 0.17, 30 + 60 * k, 0.008, ye - 0.085, ye - 0.055, 0)
        at.boite('peinture', xm - 0.03, xm + 0.03, ZS + 0.02, ZS + 0.3, ye - 0.04, ye - 0.01, 0.5)
        # le câble : du tambour de la machine, par la molette, jusqu'au puits
        at.tube('noir', (xm + s * 0.19, ye - 0.07, ZS + 0.36), (xp + s * 2.45, ye - 0.07, HAUT + 0.42), 0.006, seg=5)
    at.dome('ambre', xp, ZS + 0.56, 0.02, ye - 0.07, 0)
    at.tube('tuyau', (xp, ye - 0.07, ZS + 0.02), (xp, ye - 0.07, ZS + 0.55), 0.008, seg=6)
    # les deux salles des machines, sur le toit : le tambour, sa carène, son radiateur
    for s in (-1, 1):
        xm = xp + s * 2.55
        at.boite('peinture', xm - 0.45, xm + 0.45, HAUT + 0.04, HAUT + 0.2, ye - 0.2, ye, 0.3)
        at.cylindre('peinture', xm, HAUT + 0.42, 0.26, ye - 0.18, ye - 0.04, 0.2, seg=48)
        at.anneau('tuyau', xm, HAUT + 0.42, 0.3, 0.26, ye - 0.2, ye - 0.16, 0, seg=48)
        at.cylindre('tuyau', xm, HAUT + 0.42, 0.06, ye - 0.22, ye - 0.18, 0, seg=20)
        at.boulons(xm, HAUT + 0.42, 0.17, 10, ye - 0.181, 0.01)
        for k in range(7):
            xl = xm + s * (0.55 + k * 0.05)
            at.boite('lame', xl - 0.008, xl + 0.008, HAUT + 0.05, HAUT + 0.36, ye - 0.1, ye, 0)
        at.coussin('givre', xm, HAUT + 0.2, 0.44, 0.02, 0.1, ye - 0.1, 0)
    # sous la quille : les quatre bracons qui tiennent le puits, ses cerces, ses lignes
    for s in (-1, 1):
        at.tube('peinture', (xp + s * 2.3, ye - 0.05, BAS - 0.02), (xp + s * 0.66, ye - 0.05, -2.6), 0.03, seg=10)
        at.tube('peinture', (xp + s * 1.5, ye - 0.05, BAS - 0.02), (xp + s * 0.9, ye - 0.05, -1.9), 0.022, seg=10)
        at.tube('tuyau', (xp + s * 1.62, ye - 0.05, BAS - 0.28), (xp + s * 0.88, ye - 0.05, -2.3), 0.009, seg=6)
        for z, w in ((-1.6, PW), (-2.45, 0.6), (-3.1, 0.4)):
            at.boite('peinture', xp + s * (w + 0.06) - 0.035, xp + s * (w + 0.06) + 0.035, z - 0.03, z + 0.03, ye - 0.08, ye + 0.02, 0.5)
        K.reservoir(xp + s * 2.6 - 0.3, xp + s * 2.6 + 0.3, BAS - 0.2, 0.12, y=ye - 0.14, berceaux=False)
        at.coussin('givre', xp + s * 2.6, BAS - 0.1, 0.28, 0.025, 0.1, ye - 0.14, 0)
        glacons(at, rng, min(bout_ := xp + s * 1.0, xp + s * 3.9), max(bout_, xp + s * 3.9), BAS - 0.06, ym - 0.085, 26, 0.2, 0.013)
    glacons(at, rng, xp - 0.24, xp + 0.24, -3.5, ym - 0.085, 10, 0.26, 0.016)
    at.dome('ambre', xp, -3.47, 0.018, ym - 0.09, 0)
    # les deux bouts : le col d'amarrage à gauche, le sas de fret à droite
    yc = ym - 0.45
    at.fut('peinture', XG - 0.2, XG + 0.02, 0.36, 0.3, yc, 0.0, seg=64)
    at.fut('tuyau', XG - 0.28, XG - 0.2, 0.4, 0, yc, 0.0, seg=64)
    at.fut('cyan', XG - 0.12, XG - 0.105, 0.364, 0, yc, 0.0, seg=64)
    at.boite('peinture', XD - 0.02, XD + 0.22, -0.55, 0.55, ye - 0.2, ye, 0.3)
    for z in (-0.3, 0.0, 0.3):
        at.boite('tuyau', XD + 0.02, XD + 0.24, z - 0.012, z + 0.012, ye - 0.215, ye - 0.2, 0)
    at.boite('cyan', XD + 0.2, XD + 0.215, -0.5, 0.5, ye - 0.21, ye - 0.2, 0)
    K.boite[0] = XG - 0.35
    K.boite[1] = XD + 0.3
    K.boite[2] = -3.8
    K.boite[3] = ZS + 0.62
    K.termine()


BIOMES['puits']['module'] = puits_module
BIOMES['puits']['coupe'] = True


# ================================================================ DORTOIR GELÉ
# la ruche. Une longue capsule aux deux bouts ronds, et dedans rien que des
# alvéoles : cinq ponts de trois rangs, des centaines de dormeurs couchés dans
# leur lumière — et tout un quartier, en bas à droite, que le froid a repris.
# Au milieu le tronc froid qui les nourrit tous ; dessus, la bulle de veille.
def alveole(K, x, z, w, h, etat, sens, i):
    """une alvéole vue par le flanc : son caisson, sa vitre, son dormeur à
    contre-jour (etat 0 : éteinte et givrée ; 1 : endormie ; 2 : en réveil)"""
    at, y = K.at, K.ym + 0.06
    at.boite('peinture', x - w / 2, x + w / 2, z, z + h, y, 0.0, 0.35 * ((i * 7) % 5 - 2) / 2)
    a, b = x - w / 2 + 0.04, x + w / 2 - 0.04
    za, zb = z + h * 0.24, z + h * 0.8
    at.boite(('noir', 'lueur', 'lueur-vive')[etat], a, b, za, zb, y - 0.004, y + 0.002, 0)
    if etat:
        xt = (a + 0.022) if sens > 0 else (b - 0.022)
        at.disque('noir', xt, (za + zb) / 2 - 0.004, (zb - za) * 0.3, y - 0.007, y - 0.004, 0, seg=12)
        x0, x1 = (xt + 0.022, b - 0.012) if sens > 0 else (a + 0.012, xt - 0.022)
        at.boite('noir', x0, x1, za + 0.004, za + (zb - za) * 0.5, y - 0.007, y - 0.004, 0)
    xv = x + sens * (w / 2 - 0.016)
    at.boite(('ambre', 'cyan', 'lueur-vive')[etat], xv - 0.005, xv + 0.005, z + h * 0.42, z + h * 0.6, y - 0.004, y + 0.002, 0)
    for xr in (x - w / 2 + 0.012, x + w / 2 - 0.012):
        at.dome('rivet', xr, z + h * 0.88, 0.004, y, 0.2)


def dort_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 3.2
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    xc = rang(2) + 0.675
    RB, AT = 0.62, 0.5                                       # la bulle de veille, le demi-puits central
    c = [(XA, HAUT), (xc - RB, HAUT), (xc - RB, HAUT + 0.12)] + arc2(xc, HAUT + 0.12, RB, 180, 0, 16)[1:-1]
    c += [(xc + RB, HAUT + 0.12), (xc + RB, HAUT), (XB, HAUT)] + arc2(XB, 0, 1.3, 90, -90, 22)[1:-1]
    c += [(XB, BAS), (xc + 0.62, BAS), (xc + 0.62, -1.62), (xc + 0.44, -1.8), (xc - 0.44, -1.8), (xc - 0.62, -1.62), (xc - 0.62, BAS), (XA, BAS)]
    c += arc2(XA, 0, 1.3, 270, 90, 22)[1:-1]
    K.mur(c, plein=True)
    K.ossature(c, demi=0.055)
    y0 = ym + 0.07

    # ------------------------------------------------------------ LA RUCHE
    PT = 0.52                                                 # un pont : trois rangs d'alvéoles et la galerie technique
    ponts = [BAS + k * PT for k in range(5)]
    cols = [(xc - 0.67 - 0.3375 * j, -1) for j in range(11)] + [(xc + 0.67 + 0.3375 * j, 1) for j in range(11)]
    i = 0
    for t, zf in enumerate(ponts):
        for a, b in ((XA, xc - AT), (xc + AT, XB)):
            if t:
                K.pont(a, b, zf, ep=0.014)
            K.lampes(a + 0.1, b - 0.1, zf + PT - 0.016, pas=0.675, part=0.3, force=0.8)
            K.conduite(a + 0.05, b, zf + 0.455, r=0.016, mat='isolant', y=ym + 0.05, brides=0.675)
            K.chemin(a + 0.05, b - 0.02, zf + 0.485, n=3)
            for k in range(int((b - a) / 0.5)):
                at.coussin('givre', a + 0.2 + k * 0.5 + rng.uniform(-0.1, 0.1), zf + 0.445, rng.uniform(0.04, 0.1), 0.012, 0.022, ym + 0.05, 0)
        libres = {rng.randrange(1, 10), 11 + rng.randrange(1, 10)}       # par pont, deux travées sans alvéoles
        for j, (x, s) in enumerate(cols):
            if j in libres:
                if (j + t) % 2:
                    K.echelle(x, zf, zf + PT, w=0.05)
                    K.armoire(x + 0.05, x + 0.14, zf + 0.014, zf + 0.3)
                else:
                    K.cuve_v(x, zf + 0.1, zf + 0.34, 0.085, mat='blanc', ry=0.07, cerces=0.12, jauge=0.5)
                    at.boite('peinture', x - 0.06, x + 0.06, zf, zf + 0.06, y0 - 0.02, y0 + 0.06, 0.4)
                continue
            for r in range(3):
                z = zf + 0.016 + r * 0.13
                # le quartier perdu : plus on va vers la droite et le bas, plus les alvéoles sont mortes
                perdu = 0.07 + 0.95 * max(0.0, (x - 4.6) / 3.0) * max(0.0, min(1.0, (0.75 - z) / 1.2))
                h = rng.random()
                etat = 0 if h < perdu else 2 if h > 0.95 else 1
                alveole(K, x, z, 0.3, 0.115, etat, s if (r + t) % 2 else -s, i)
                if etat == 0:
                    at.coussin('givre', x + rng.uniform(-0.05, 0.05), z + 0.115, rng.uniform(0.07, 0.14), 0.014, 0.03, ym + 0.04, 0)
                    if rng.random() < 0.5:
                        glacons(at, rng, x - 0.13, x + 0.13, z + 0.002, ym + 0.05, 3, 0.05, 0.006)
                i += 1
    K.brume(4.6, XB + 0.9, BAS, BAS + 0.5, k=1.0)
    K.brume(5.6, XB + 0.6, ponts[1], ponts[1] + 0.3, k=0.7)
    for x in (XA + 0.11, XB - 0.11):
        K.echelle(x, BAS, HAUT, w=0.05)

    # -------------------------------------------------- LE TRONC FROID, au milieu
    at.boite('fond', xc - AT, xc + AT, -1.8, HAUT, -0.03, -0.004, 0)
    for s in (-1, 1):
        K.cloison(xc + s * AT, BAS, HAUT, demi=0.022)
    yt = K.cuve_v(xc, -1.5, 1.5, 0.085, mat='verre', ry=0.085, cerces=0, bombe=0.3, givre=False)
    K.fut_v('lueur', xc, -1.48, 1.48, 0.05, ym + 0.11, 0.05, seg=20)
    K.halo(xc - AT, xc + AT, -1.7, 1.6, y=-0.034, k=0.55)
    for z in (-1.0, -0.3, 0.4, 1.1):
        K.point(xc, z, force=0.35, y=ym - 0.03, rayon=0.1)
    for t, zf in enumerate(ponts):
        at.boite('peinture', xc - 0.13, xc + 0.13, zf + 0.43, zf + 0.48, ym + 0.01, ym + 0.2, 0.3)       # le collier d'où partent les deux nourrices
        at.boulons(xc, zf + 0.455, 0.0, 1, ym + 0.01, 0.008)
        for s in (-1, 1):
            K.conduite(min(xc + s * 0.13, xc + s * AT), max(xc + s * 0.13, xc + s * AT), zf + 0.455, r=0.016, mat='isolant', y=ym + 0.05, brides=0.2)
            if t:                                                # la coursive qui fait le tour du puits
                a, b = sorted((xc + s * AT, xc + s * 0.22))
                at.boite('peinture', a, b, zf - 0.014, zf, ym + 0.0, ym + 0.14, 0.4)
                K.garde(a, b, zf, h=0.06, y=ym + 0.004)
    K.echelle(xc - 0.36, BAS, HAUT, w=0.045)
    zc = ponts[2] + 0.02                                      # le monte-charge, arrêté au troisième pont
    at.boite('peinture', xc + 0.2, xc + 0.46, zc, zc + 0.02, ym + 0.0, ym + 0.12, 0.3)
    at.boite('peinture', xc + 0.2, xc + 0.46, zc + 0.3, zc + 0.32, ym + 0.0, ym + 0.12, 0.3)
    for x in (xc + 0.21, xc + 0.45):
        at.boite('tuyau', x - 0.006, x + 0.006, zc, zc + 0.3, ym + 0.0, ym + 0.012, 0)
    at.boite('blanc', xc + 0.25, xc + 0.41, zc + 0.02, zc + 0.12, ym + 0.02, ym + 0.1, 0.2)             # une alvéole qu'on monte au réveil
    at.boite('lueur', xc + 0.27, xc + 0.39, zc + 0.05, zc + 0.095, ym + 0.016, ym + 0.02, 0)
    at.tube('noir', (xc + 0.33, ym + 0.06, zc + 0.32), (xc + 0.33, ym + 0.06, HAUT), 0.004, seg=5)
    # le puisard : le bain froid, ses deux pompes
    at.prisme('eau', [(xc - 0.58, -1.52), (xc + 0.58, -1.52), (xc + 0.58, -1.62), (xc + 0.42, -1.77), (xc - 0.42, -1.77), (xc - 0.58, -1.62)], ym + 0.1, 0.0, 0)
    K.surface(xc - 0.58, xc + 0.58, -1.52, ym + 0.1, fond=0.2, k=0.9)
    at.boite('peinture', xc - 0.6, xc - 0.14, -1.4, -1.385, ym + 0.02, ym + 0.14, 0.4)
    at.boite('peinture', xc + 0.14, xc + 0.6, -1.4, -1.385, ym + 0.02, ym + 0.14, 0.4)
    pompe(at, xc - 0.36, -1.385, y0, 0.9, sens=1)
    pompe(at, xc + 0.36, -1.385, y0, 0.9, sens=-1)
    K.brume(xc - 0.6, xc + 0.6, -1.52, -1.3, k=0.9)

    # ---------------------------------------------------- LA BULLE DE VEILLE
    zb = HAUT + 0.02
    for s in (-1, 1):
        a, b = sorted((xc + s * 0.13, xc + s * RB))
        at.boite('peinture', a, b, HAUT - 0.012, HAUT + 0.006, ym + 0.0, 0.0, 0.3)
        K.pupitre(xc + s * 0.36, zb, 11 + s, w=0.22, h=0.2, forme=('ecg', 'onde')[s > 0])
        for k in range(3):
            ang = 90 + s * (22 + 17 * k)
            xe, ze = xc + 0.5 * math.cos(math.radians(ang)), HAUT + 0.12 + 0.5 * math.sin(math.radians(ang))
            ecran(at, xe - 0.06, xe + 0.06, ze - 0.045, ze + 0.045, ym + 0.08, 20 + k + 3 * (s > 0), ('ecg', 'plat', 'onde')[k])
    at.boite('peinture', xc - 0.16, xc + 0.16, HAUT + 0.5, HAUT + 0.56, ym + 0.0, ym + 0.2, 0.3)       # la tête du tronc : son chapeau, sa couronne
    at.anneau('lueur-vive', xc, HAUT + 0.62, 0.05, 0.036, ym + 0.02, ym + 0.03, 0, seg=24)
    K.lampe(xc - 0.3, xc - 0.16, HAUT + 0.66, force=0.9)
    K.lampe(xc + 0.16, xc + 0.3, HAUT + 0.66, force=0.9)

    # ------------------------------------------- LE BOUT GAUCHE : la salle du réveil
    def corde(z):                                               # la demi-largeur de la calotte à cette hauteur
        return math.sqrt(max(0.0, 1.3 * 1.3 - z * z))
    K.cloison(XA, BAS, HAUT, demi=0.024)
    for z in (-0.42, 0.34):
        K.pont(XA - corde(z) + 0.03, XA, z, ep=0.016)
        K.lampes(XA - corde(z) + 0.14, XA - 0.08, z - 0.016, pas=0.5, force=1.0)
    K.lampes(XA - 0.72, XA - 0.1, 1.06, pas=0.4, force=1.1)
    # en haut : deux lits de réveil sous le scialytique, les moniteurs
    for k, xl in enumerate((XA - 0.78, XA - 0.34)):
        at.boite('peinture', xl - 0.03, xl + 0.03, 0.34, 0.47, y0 - 0.02, y0 + 0.04, 0.4)
        at.boite('blanc', xl - 0.17, xl + 0.17, 0.47, 0.5, y0 - 0.05, y0 + 0.07, 0.1)
        at.boite('noir', xl - 0.13, xl + 0.09, 0.5, 0.53, y0 - 0.03, y0 + 0.04, 0)                      # le dormeur qu'on vient de sortir
        at.disque('noir', xl + 0.125, 0.522, 0.022, y0 - 0.03, y0 + 0.02, 0, seg=12)
        at.disque('blanc', xl, 0.86, 0.09, y0 - 0.03, y0 + 0.0, 0, seg=24)
        at.disque('lueur-vive', xl, 0.855, 0.07, y0 - 0.034, y0 - 0.03, 0, seg=24)
        at.tube('tuyau', (xl, y0, 0.87), (xl, y0, 1.05), 0.008, seg=6)
        K.point(xl, 0.75, force=0.3, y=ym - 0.04, rayon=0.05)
        ecran(at, xl - 0.16, xl - 0.05, 0.62, 0.71, ym + 0.1, 31 + k, 'ecg')
    K.armoire(XA - 0.13, XA - 0.03, 0.356, 0.74, mat='blanc')
    # au milieu : la cuve de transfert, couchée, et le sas
    K.cuve_h(XA - 1.08, XA - 0.3, -0.12, 0.2, mat='blanc', ry=0.14, cerces=0.26)
    K.pupitre(XA - 0.16, -0.404, 41, w=0.16, h=0.18, forme='plat')
    # en bas : les vestiaires, les combinaisons pendues
    x, k = XA - 0.98, 0
    while x < XA - 0.12:
        K.armoire(x, x + 0.1, -1.02 if x < XA - 0.8 else -1.2 if x < XA - 0.5 else -1.28, -0.62, mat=('peinture', 'blanc')[k % 3 == 1])
        x += 0.112
        k += 1
    # ------------------------------------------ LE BOUT DROIT : la centrale du froid
    K.cloison(XB, BAS, HAUT, demi=0.024)
    K.pont(XB, XB + corde(-0.78) - 0.03, -0.78, ep=0.016)
    K.lampes(XB + 0.1, XB + 0.9, 1.0, pas=0.4, force=1.0)
    K.lampes(XB + 0.08, XB + corde(-0.8) - 0.12, -0.796, pas=0.4, force=0.9)
    for k, xv in enumerate((XB + 0.34, XB + 0.86)):
        K.cuve_v(xv, -0.6, 0.72 - 0.22 * k, 0.21, mat=('inox', 'blanc')[k], ry=0.15, cerces=0.3, jauge=0.35 + 0.2 * k)
        at.boite('peinture', xv - 0.17, xv + 0.17, -0.764, -0.6, y0 - 0.04, y0 + 0.1, 0.4)
        at.coussin('givre', xv, -0.58, 0.2, 0.04, 0.12, ym + 0.03, 0)
        glacons(at, rng, xv - 0.2, xv + 0.2, -0.3 + 0.2 * k, ym + 0.02, 5, 0.1, 0.008)
    for k in range(2):
        cryo_ventilo(K, XB + 0.3 + k * 0.42, -1.02, 0.13, k)
    K.conduite(XB + 0.05, XB + 1.0, 0.9, r=0.03, mat='isolant', y=ym + 0.06, brides=0.3)
    K.brume(XB, XB + 1.2, -0.78, -0.5, k=0.9)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # l'échine : la conduite froide qui court sur le dos, ses lyres, ses selles
    for a, b in ((XA - 0.5, xc - RB - 0.14), (xc + RB + 0.14, XB + 0.5)):
        K.conduite(a, b, HAUT + 0.2, r=0.045, mat='isolant', y=ye - 0.08, brides=0.675)
        for k in range(int((b - a) / 0.675) + 1):
            xs = a + 0.1 + k * 0.675
            at.boite('peinture', xs - 0.03, xs + 0.03, HAUT + 0.02, HAUT + 0.17, ye - 0.12, ye - 0.02, 0.4)
        for k in range(int((b - a) / 0.9)):
            at.coussin('givre', a + 0.4 + k * 0.9, HAUT + 0.245, 0.2, 0.016, 0.05, ye - 0.08, 0)
        glacons(at, rng, a, b, HAUT + 0.16, ye - 0.08, int((b - a) * 5), 0.09, 0.008)
    for s in (-1, 1):
        at.balaye('isolant', [(xc + s * (RB + 0.14), ye - 0.08, HAUT + 0.2), (xc + s * (RB + 0.14), ye - 0.08, HAUT + 0.08), (xc + s * (RB + 0.14), ye - 0.03, HAUT + 0.02)], r=0.045, seg=10)
    # sous la quille : les chaloupes, pendues comme des œufs
    for k, xo in enumerate((-0.2, 0.95, 2.1, 4.65, 5.8, 6.95)):
        zo = BAS - 0.3
        at.coussin('blanc', xo, zo, 0.36, 0.13, 0.16, ye - 0.14, 0.1 * (k % 3 - 1))
        at.boite('cyan' if k != 4 else 'noir', xo - 0.2, xo + 0.2, zo + 0.02, zo + 0.045, ye - 0.305, ye - 0.29, 0)
        at.boite('tuyau', xo - 0.37, xo + 0.37, zo - 0.008, zo + 0.008, ye - 0.3, ye - 0.14, 0)
        for dx in (-0.2, 0.2):
            at.boite('peinture', xo + dx - 0.02, xo + dx + 0.02, zo + 0.1, BAS + 0.0, ye - 0.18, ye - 0.1, 0.4)
        at.dome('ambre', xo + 0.33, zo, 0.012, ye - 0.3, 0)
        glacons(at, rng, xo - 0.3, xo + 0.3, zo - 0.115, ye - 0.14, 7, 0.14, 0.01)
    glacons(at, rng, XA - 0.8, XB + 0.8, BAS - 0.06, ym - 0.085, 46, 0.16, 0.011)
    glacons(at, rng, xc - 0.44, xc + 0.44, -1.86, ym - 0.085, 8, 0.2, 0.014)
    # à gauche : le col d'amarrage, le mât ; à droite : l'éventail des radiateurs
    yc = ym - 0.45
    at.fut('peinture', XA - 1.5, XA - 1.26, 0.34, 0.3, yc, -0.04, seg=64)
    at.fut('tuyau', XA - 1.58, XA - 1.5, 0.38, 0, yc, -0.04, seg=64)
    at.fut('cyan', XA - 1.42, XA - 1.405, 0.344, 0, yc, -0.04, seg=64)
    at.tube('tuyau', (XA - 0.55, ye - 0.05, 1.2), (XA - 0.55, ye - 0.05, 2.1), 0.012, seg=8, r2=0.005)
    at.dome('ambre', XA - 0.55, 2.11, 0.016, ye - 0.05, 0)
    for k in range(3):
        at.boite('tuyau', XA - 0.55 - 0.1 + 0.02 * k, XA - 0.55 + 0.1 - 0.02 * k, 1.6 + 0.14 * k, 1.608 + 0.14 * k, ye - 0.056, ye - 0.044, 0)
    for ang in (-56, -42, -28, -14, 0, 14, 28, 42, 56):        # des panneaux larges, tenus par deux cerces : une queue
        barre_polaire(at, 'lame', XB, 0.0, 1.36, 2.05 - 0.1 * abs(ang) / 14, ang, 0.04, ye - 0.16, ye - 0.02, 0.2)
        barre_polaire(at, 'peinture', XB, 0.0, 1.3, 1.46, ang, 0.055, ye - 0.12, ye - 0.04, 0.4)
    for R in (1.52, 1.72):
        at.balaye('tuyau', [(XB + R * math.cos(math.radians(a)), ye - 0.09, R * math.sin(math.radians(a))) for a in range(-56, 57, 4)], r=0.012, seg=6)
    K.boite[0] = XA - 1.7
    K.boite[1] = XB + 2.1
    K.boite[2] = -2.1
    K.boite[3] = 2.2
    K.termine()


BIOMES['dortoir']['module'] = dort_module
BIOMES['dortoir']['coupe'] = True


# ================================================================== COLLECTEURS
# les grandes orgues. Onze colonnes de charge percent le toit, de plus en plus
# hautes vers la droite : en coupe, on y lit le niveau de chaque réseau de la
# station. Dessous, la salle des vannes, les six ballons, les bassins — et
# sous la quille trois trémies qui se vident dans le grand drain.
def regard(at, x, z0, z1, r, y, niv):
    """un regard sur une colonne : la fente noire, le liquide dedans"""
    at.boite('noir', x - r * 0.42, x + r * 0.42, z0, z1, y - r - 0.004, y - r + 0.01, 0)
    at.boite('lueur', x - r * 0.26, x + r * 0.26, z0 + 0.006, z0 + 0.006 + (z1 - z0 - 0.012) * niv, y - r - 0.006, y - r - 0.004, 0)
    for z in (z0, z1):
        at.tube('tuyau', (x, y, z - 0.008), (x, y, z + 0.008), r * 1.2, seg=18)


def coll_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 4.0
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.3, XB + 0.3
    # les colonnes : les grosses sur les rangs, les fines — plus hautes — entre deux
    cols = []
    for k in range(11):
        gros = k % 2 == 0
        x = 0.675 * k
        cols.append((x, 0.2 if gros else 0.13, HAUT + (0.5 + 0.11 * k if gros else 0.9 + 0.11 * k), gros))
    niveaux = [0.8, 0.5, 0.35, 0.85, 0.6, 0.3, 0.9, 0.65, 0.45, 0.9, 0.7]
    tremies = [(rang(0) + 0.675, -0.95), (rang(2) + 0.675, -0.78), (rang(4) + 0.675, -1.08)]
    c = [(XG, HAUT)]
    for x, hw, zt, _ in cols:
        c += [(x - hw, HAUT), (x - hw, zt)] + arc2(x, zt, hw, 180, 0, 10)[1:-1] + [(x + hw, zt), (x + hw, HAUT)]
    c += [(XD, HAUT), (XD, BAS)]
    for xh, _ in reversed(tremies):
        c += [(xh + 0.8, BAS), (xh + 0.15, -1.95), (xh - 0.15, -1.95), (xh - 0.8, BAS)]
    c += [(XG, BAS)]
    K.mur(c, plein=True)
    K.ossature(c, demi=0.045)
    y0 = ym + 0.07
    yp = ym + 0.1                                             # le plan des colonnes

    # --------------------------------------------- LES COLONNES, vues en coupe
    for k, (x, hw, zt, gros) in enumerate(cols):
        a, b = x - hw + 0.045, x + hw - 0.045
        at.boite('fond', x - hw, x + hw, HAUT - 0.02, zt + hw, -0.03, -0.004, 0)
        zl = HAUT + 0.1 + niveaux[k] * (zt - HAUT - 0.12)
        at.boite('eau', a, b, HAUT - 0.06, zl, ym + 0.1, 0.0, 0)
        K.surface(a, b, zl, ym + 0.1, fond=min(0.3, zl - HAUT), k=0.9)
        K.point(x, zl - 0.12, force=0.1, y=ym - 0.03, rayon=0.05)
        # le flotteur, sa tige, les graduations
        at.boite('blanc', x - 0.035, x + 0.035, zl - 0.004, zl + 0.022, ym + 0.02, ym + 0.08, 0)
        at.tube('tuyau', (x, ym + 0.05, zl + 0.02), (x, ym + 0.05, zt + hw * 0.7), 0.004, seg=5)
        for j in range(int((zt - HAUT) / 0.09)):
            at.boite('tuyau', a, a + (0.035 if j % 4 == 0 else 0.018), HAUT + 0.08 + j * 0.09, HAUT + 0.086 + j * 0.09, ym + 0.02, ym + 0.03, 0)
        # dans la coque, la colonne descend : ses brides, ses regards, sa vanne
        r = 0.075 if gros else 0.045
        zb = -0.26 if gros else -0.66
        K.colonne_v(x, zb, HAUT - 0.03, r, y=yp, brides=0.52)
        regard(at, x, 0.9, 1.14, r, yp, niveaux[k])
        if gros:
            vanne_maitresse(at, x, 0.6, r, yp, volant=0.07)
            cadran(at, x + 0.14, 0.86, 0.035, ym + 0.04, 0.3 + 0.5 * niveaux[k])
            regard(at, x, 0.0, 0.2, r, yp, 1.0)
        else:
            vanne_maitresse(at, x, 0.42, r, yp, volant=0.055)
            regard(at, x, -0.2, 0.1, r, yp, 1.0)
            regard(at, x, -0.56, -0.44, r, yp, 1.0)

    # ------------------------------------------------- les planchers, les lampes
    for z in (-0.62, 0.27):
        K.pont(XG, XD, z)
        K.lampes(XG + 0.1, XD - 0.1, z - 0.016, pas=0.675, part=0.3, force=1.0)
    K.lampes(XG + 0.1, XD - 0.1, HAUT - 0.03, pas=0.675, part=0.25, force=1.0)
    for x in (XA, XB):
        K.cloison(x, BAS, HAUT, demi=0.022)
    # EN HAUT, la salle des vannes : l'équilibrage, les pupitres, les armoires
    K.conduite(XA + 0.1, XB - 0.1, 1.2, r=0.028, mat='inox', y=ym + 0.16, brides=0.675)
    K.chemin(XA + 0.05, XB - 0.05, 0.3, n=4)
    for k in range(10):
        xm = 0.675 * k + 0.3375
        if k % 3 == 0:
            K.pupitre(xm, 0.286, 50 + k, w=0.16, h=0.2, forme=('onde', 'plat', 'ecg')[k % 3])
        elif k % 3 == 1:
            K.armoire(xm - 0.09, xm + 0.09, 0.286, 0.7, mat=('blanc', 'peinture')[k % 2])
        else:
            ecran(at, xm - 0.08, xm + 0.08, 0.6, 0.72, ym + 0.13, 60 + k, ('plat', 'onde')[k % 2])
            bouteille(at, xm - 0.05, 0.286, 0.26, 0.032, y0, 0.6)
            bouteille(at, xm + 0.04, 0.286, 0.22, 0.028, y0, 0.3, mat='blanc')
    for k in range(10):                                        # au mur, entre deux colonnes : le coffret du réseau, son manomètre, son débit
        xm = 0.675 * k + 0.3375
        K.armoire(xm - 0.1, xm + 0.02, 0.84, 1.1, mat=('peinture', 'blanc')[k % 4 == 1], y=ym + 0.15)
        cadran(at, xm + 0.09, 1.02, 0.04, ym + 0.15, 0.25 + 0.06 * k)
        cadran(at, xm + 0.09, 0.9, 0.028, ym + 0.15, 0.8 - 0.05 * k)
        at.tube('tuyau', (xm + 0.09, ym + 0.17, 0.86), (xm + 0.09, ym + 0.17, 0.3), 0.006, seg=6)
    K.garde(XG + 0.05, XA - 0.02, 0.286, h=0.07)
    K.echelle(XG + 0.14, BAS, HAUT, w=0.05)
    K.echelle(XD - 0.14, BAS, HAUT, w=0.05)
    # AU MILIEU, les six ballons : chacun sous sa grosse colonne, sa purge, son niveau
    for r_ in range(6):
        x = rang(r_)
        mat = ('inox', 'blanc', 'peinture')[r_ % 3]
        yb = K.cuve_h(x - 0.4, x + 0.4, -0.42, 0.14, mat=mat, ry=0.12, cerces=0.27, givre=False)
        at.boite('noir', x + 0.18, x + 0.3, -0.5, -0.34, yb - 0.126, yb - 0.11, 0)
        at.boite('lueur', x + 0.19, x + 0.29, -0.495, -0.495 + 0.15 * niveaux[2 * r_], yb - 0.128, yb - 0.126, 0)
        at.tube('tuyau', (x - 0.25, yb - 0.05, -0.6), (x - 0.25, yb - 0.05, -0.5), 0.016, seg=10)
        at.volant(x - 0.25, -0.33, 0.03, yb - 0.14)
        cadran(at, x - 0.08, -0.36, 0.028, yb - 0.125, 0.4 + 0.07 * r_)
    K.conduite(XA + 0.08, XB - 0.08, 0.14, r=0.022, mat='isolant', y=ym + 0.17, brides=0.675)
    K.chemin(XA + 0.05, XB - 0.05, 0.2, n=3)
    for k in range(5):                                         # entre deux ballons, au pied de la colonne fine : le pot de filtre
        x = 0.675 + 1.35 * k
        at.boite('peinture', x + 0.1, x + 0.24, -0.604, -0.3, y0 - 0.02, y0 + 0.08, 0.4)
        at.boite('lueur', x + 0.125, x + 0.215, -0.42, -0.34, y0 - 0.026, y0 - 0.02, 0)
        at.boite('ambre' if k == 3 else 'cyan', x + 0.125, x + 0.15, -0.46, -0.445, y0 - 0.026, y0 - 0.02, 0)
    # EN BAS, les bassins : trois sur leurs trémies, deux salles de pompes entre eux
    for (xh, zl), niv in zip(tremies, (0, 1, 2)):
        at.boite('fond', xh - 0.8, xh + 0.8, -2.0, BAS, -0.03, -0.004, 0)
        at.prisme('eau', [(xh - 0.78, zl), (xh + 0.78, zl), (xh + 0.78, BAS), (xh + 0.14, -1.94), (xh - 0.14, -1.94), (xh - 0.78, BAS)], ym + 0.1, 0.0, 0)
        K.surface(xh - 0.78, xh + 0.78, zl, ym + 0.1, fond=0.35, k=0.9)
        K.point(xh, zl - 0.25, force=0.5, y=ym - 0.04, rayon=0.12)
        for s in (-1, 1):
            K.cloison(xh + s * 0.8, BAS, -0.72, demi=0.024)
        # la chute de la colonne fine, les deux purges des ballons voisins
        at.tube('lueur', (xh, yp, -0.66), (xh, yp, zl), 0.012, seg=8)
        at.tube('tuyau', (xh, yp, -0.7), (xh, yp, -0.66), 0.06, seg=18)
        for s in (-1, 1):
            at.tube('tuyau', (xh + s * 0.5, ym + 0.14, -0.62), (xh + s * 0.5, ym + 0.14, -0.74), 0.018, seg=10)
            at.tube('lueur', (xh + s * 0.5, ym + 0.14, -0.74), (xh + s * 0.5, ym + 0.14, zl), 0.005, seg=6)
        # la grille de la trémie, la crépine du fond
        for j in range(9):
            xg = xh - 0.6 + j * 0.15
            wj = 0.8 - 0.65 * 0.25
            at.boite('tuyau', xg - 0.004, xg + 0.004, BAS - 0.17, BAS - 0.14, ym + 0.02, ym + 0.1, 0)
        at.boite('peinture', xh - 0.64, xh + 0.64, BAS - 0.165, BAS - 0.15, ym + 0.02, ym + 0.1, 0.4)
        K.brume(xh - 0.78, xh + 0.78, zl, zl + 0.12, k=0.5)
    for k, x in enumerate((rang(1) + 0.675, rang(3) + 0.675)):
        volute(at, x - 0.18, -1.12, y0, 0.085, var=0.2)
        volute(at, x + 0.2, -1.12, y0, 0.085, var=-0.2)
        at.boite('peinture', x - 0.36, x + 0.38, BAS, BAS + 0.07, y0 - 0.04, y0 + 0.06, 0.5)
        K.armoire(x - 0.5, x - 0.36, BAS, -0.86, mat='blanc')
        at.tube('tuyau', (x, yp, -0.66), (x, yp, -1.0), 0.045, seg=16)
        at.tube('tuyau', (x - 0.18, yp, -1.0), (x + 0.2, yp, -1.0), 0.03, seg=14)
        cadran(at, x + 0.42, -0.86, 0.04, ym + 0.04, 0.5 + 0.2 * k)
        K.pupitre(x + 0.46, BAS, 70 + k, w=0.12, h=0.16, forme='onde')
    for x0, x1 in ((XG + 0.22, tremies[0][0] - 0.84), (tremies[2][0] + 0.84, XD - 0.22)):
        k = 0
        x = x0
        while x < x1 - 0.1:
            K.armoire(x, x + 0.1, BAS, BAS + 0.36 + 0.06 * (k % 2), mat=('peinture', 'blanc')[k % 2])
            x += 0.115
            k += 1

    # ============================================================== DEHORS
    ye = ym - 0.1
    # les cerces des colonnes, la passerelle qui les relie, les haubans
    for k, (x, hw, zt, gros) in enumerate(cols):
        z = HAUT + 0.3
        while z < zt:
            for s in (-1, 1):
                at.boite('peinture', x + s * (hw + 0.025) - 0.025, x + s * (hw + 0.025) + 0.025, z - 0.02, z + 0.02, ye - 0.08, ye + 0.02, 0.4)
            z += 0.36
        at.dome('ambre', x, zt + hw + 0.03, 0.013, ye - 0.04, 0)
        at.tube('tuyau', (x, ye - 0.04, zt + hw - 0.02), (x, ye - 0.04, zt + hw + 0.03), 0.01, seg=6)
    for k in range(10):
        (xa, ha, za, _), (xb, hb, zb_, _) = cols[k], cols[k + 1]
        zp = HAUT + 0.42 + 0.11 * k
        at.boite('peinture', xa + ha + 0.05, xb - hb - 0.05, zp - 0.012, zp, ye - 0.1, ye - 0.02, 0.4)
        K.garde(xa + ha + 0.05, xb - hb - 0.05, zp, h=0.06, y=ye - 0.09)
        at.tube('tuyau', (xa + ha + 0.05, ye - 0.06, zp - 0.012), (xb - hb - 0.05, ye - 0.06, HAUT + 0.02), 0.006, seg=5)
    xt, zt_ = cols[9][0], cols[9][2] + 0.1
    for xa in (XD - 0.05, cols[5][0]):
        at.tube('noir', (xt, ye - 0.05, zt_), (xa, ye - 0.05, HAUT + 0.03), 0.004, seg=5)
    # le grand drain sous les trémies : les trois cols, les vannes, la sortie
    zd = -2.2
    K.conduite(tremies[0][0] - 0.3, XD + 0.5, zd, r=0.11, mat='tuyau', y=ye - 0.16, brides=1.35)
    at.coussin('tuyau', tremies[0][0] - 0.3, zd, 0.07, 0.11, 0.11, ye - 0.16, 0)
    for xh, _ in tremies:
        at.tube('tuyau', (xh, ye - 0.16, -1.93), (xh, ye - 0.16, zd), 0.08, seg=20)
        at.tube('tuyau', (xh, ye - 0.16, -1.99), (xh, ye - 0.16, -1.96), 0.11, seg=20)
        at.boite('peinture', xh - 0.1, xh + 0.1, -2.07, -2.01, ye - 0.3, ye - 0.04, 0.4)
        at.tube('tuyau', (xh, ye - 0.3, -2.04), (xh, ye - 0.36, -2.04), 0.012, seg=8)
        at.volant(xh, -2.04, 0.06, ye - 0.37)
        for s in (-1, 1):                                      # les bracons de la trémie
            at.tube('peinture', (xh + s * 0.62, ye - 0.05, BAS - 0.14), (xh + s * 0.2, ye - 0.05, zd + 0.02), 0.018, seg=8)
    vanne_maitresse(at, XD + 0.1, zd, 0.11, ye - 0.16, volant=0.1)
    at.fut('peinture', XD + 0.5, XD + 0.74, 0.2, 0.3, ye - 0.16, zd, seg=48)
    at.fut('tuyau', XD + 0.74, XD + 0.8, 0.23, 0, ye - 0.16, zd, seg=48)
    at.fut('cyan', XD + 0.6, XD + 0.615, 0.204, 0, ye - 0.16, zd, seg=48)
    # à gauche, les trois arrivées ; à droite, le trop-plein
    for k, (z, r) in enumerate(((0.8, 0.13), (-0.05, 0.17), (-0.9, 0.11))):
        yc = ym - r - 0.14
        at.fut('tuyau', XG - 0.34, XG + 0.02, r, 0, yc, z, seg=40)
        at.fut('peinture', XG - 0.4, XG - 0.34, r * 1.3, 0.3, yc, z, seg=40)
        at.fut('peinture', XG - 0.12, XG - 0.08, r * 1.2, 0.3, yc, z, seg=40)
        at.fut('cyan', XG - 0.2, XG - 0.19, r * 1.03, 0, yc, z, seg=40)
    at.fut('tuyau', XD - 0.02, XD + 0.22, 0.09, 0, ym - 0.24, 0.9, seg=32)
    at.balaye('tuyau', [(XD + 0.22, ym - 0.24, 0.9), (XD + 0.34, ym - 0.24, 0.9), (XD + 0.4, ym - 0.24, 0.8), (XD + 0.4, ym - 0.24, -1.9), (XD + 0.3, ym - 0.24, zd)], r=0.05, seg=12)
    K.boite[0] = XG - 0.5
    K.boite[1] = XD + 0.9
    K.boite[2] = zd - 0.3
    K.boite[3] = cols[9][2] + 0.3
    K.termine()


BIOMES['collecteurs']['module'] = coll_module
BIOMES['collecteurs']['coupe'] = True


# ================================================================== LABORATOIRE
# le bricolage savant. Rien d'aligné : une tour à sheds plantée à gauche, une
# vigie à droite, une nacelle d'archives sous la quille — et, pendue sous le
# tout, la sphère d'observation où l'on garde un peu du liquide pour le
# regarder. Dedans, pas deux salles pareilles.
def paillasse(K, x0, x1, z, i):
    """une paillasse : le plan blanc, les caissons dessous, la verrerie dessus"""
    at, y = K.at, K.ym + 0.06
    at.boite('blanc', x0, x1, z + 0.1, z + 0.114, y - 0.03, y + 0.07, 0.1)
    x, k = x0 + 0.01, 0
    while x < x1 - 0.08:
        at.boite('peinture', x, x + 0.085, z, z + 0.098, y, y + 0.07, 0.3 * (k % 3 - 1))
        at.boite('tuyau', x + 0.03, x + 0.055, z + 0.075, z + 0.081, y - 0.003, y, 0)
        x += 0.095
        k += 1
    x, k = x0 + 0.03, i
    zt = z + 0.114
    while x < x1 - 0.05:
        g = k % 5
        if g == 0:                                              # un portoir de tubes
            at.boite('tuyau', x - 0.012, x + 0.06, zt + 0.02, zt + 0.026, y - 0.01, y + 0.02, 0)
            for j in range(5):
                at.tube('lueur' if (j + k) % 3 else 'lueur-vive', (x + j * 0.012, y, zt + 0.004), (x + j * 0.012, y, zt + 0.04), 0.0036, seg=6)
            x += 0.09
        elif g == 1:                                            # un flacon
            bouteille(at, x, zt, 0.085, 0.016, y, 0.3 + 0.2 * (k % 3), mat='blanc')
            x += 0.055
        elif g == 2:                                            # un petit moniteur
            ecran(at, x - 0.012, x + 0.07, zt + 0.012, zt + 0.075, y + 0.03, 80 + k, ('onde', 'plat', 'ecg')[k % 3])
            at.boite('tuyau', x + 0.022, x + 0.036, zt, zt + 0.014, y + 0.01, y + 0.03, 0)
            x += 0.11
        elif g == 3:                                            # une loupe binoculaire, à contre-jour
            at.boite('noir', x, x + 0.04, zt, zt + 0.008, y - 0.02, y + 0.02, 0)
            at.boite('noir', x + 0.026, x + 0.036, zt, zt + 0.06, y - 0.005, y + 0.005, 0)
            at.tube('noir', (x - 0.006, y, zt + 0.07), (x + 0.036, y, zt + 0.052), 0.007, seg=8)
            x += 0.075
        else:                                                   # un ballon sur son support, plein
            at.dome('lueur', x + 0.01, zt + 0.03, 0.02, y, 0, aplati=1.0)
            at.tube('tuyau', (x + 0.01, y, zt + 0.045), (x + 0.01, y, zt + 0.07), 0.005, seg=6)
            at.boite('tuyau', x - 0.012, x + 0.032, zt, zt + 0.006, y - 0.015, y + 0.015, 0)
            x += 0.07
        k += 1


def aquarium(K, x0, x1, z0, z1, niv, i):
    """un bac d'observation : le socle, le cadre, le liquide en coupe, et dedans ce qu'on regarde"""
    at, y = K.at, K.ym + 0.05
    at.boite('peinture', x0, x1, z0, z0 + 0.09, y, y + 0.1, 0.3)
    za, zb = z0 + 0.09, z1
    at.boite('noir', x0 + 0.012, x1 - 0.012, za + 0.012, zb - 0.012, y + 0.02, y + 0.1, 0)
    zs = za + 0.012 + (zb - za - 0.024) * niv
    at.boite('eau', x0 + 0.012, x1 - 0.012, za + 0.012, zs, y + 0.004, y + 0.02, 0)
    K.surface(x0 + 0.012, x1 - 0.012, zs, y + 0.004, fond=(zs - za) * 0.6, k=0.9)
    at.dome('lueur-vive', (x0 + x1) / 2 + 0.03 * (i % 3 - 1), za + 0.012 + (zs - za) * (0.3 + 0.15 * (i % 2)), 0.02 + 0.006 * (i % 3), y + 0.004, 0, aplati=0.8)
    for a, b, c, d in ((x0, x1, za, za + 0.012), (x0, x1, zb - 0.012, zb), (x0, x0 + 0.012, za, zb), (x1 - 0.012, x1, za, zb)):
        at.boite('tuyau', a, b, c, d, y - 0.006, y + 0.1, 0)
    K.point((x0 + x1) / 2, (za + zs) / 2, force=0.08, y=K.ym - 0.02, rayon=0.04)


def colonne_echantillon(K, x, z0, z1, r, i):
    """une colonne d'échantillon : deux culots d'acier, le liquide entre, un cœur plus vif"""
    at, y = K.at, K.ym + 0.02 + r
    at.tube('peinture', (x, y, z0), (x, y, z0 + 0.05), r * 1.25, seg=20)
    at.tube('peinture', (x, y, z1 - 0.04), (x, y, z1), r * 1.25, seg=20)
    at.tube('lueur', (x, y, z0 + 0.05), (x, y, z1 - 0.04), r, seg=20)
    zc = z0 + 0.05 + (z1 - z0 - 0.09) * (0.3 + 0.1 * (i % 5))
    at.coussin('lueur-vive', x, zc, r * 0.55, r * (0.9 + 0.5 * (i % 3)), r * 0.5, y - r * 0.6, 0)
    at.boite('cyan' if i % 4 else 'ambre', x - 0.008, x + 0.008, z0 + 0.018, z0 + 0.03, y - r * 1.25 - 0.004, y - r * 1.25, 0)


def labo_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 4.2
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.35, XB + 0.3
    xs, zs, RS = 5.4, -2.0, 0.85                             # la sphère
    TA, TB, TZ = 0.3, 2.4, 2.3                                # la tour
    c = [(XG, 0.8), (XA, HAUT), (TA, HAUT), (TA, TZ + 0.32), (TA + 0.7, TZ), (TA + 0.7, TZ + 0.32), (TA + 1.4, TZ), (TA + 1.4, TZ + 0.32), (TB, TZ), (TB, HAUT)]
    c += [(4.6, HAUT), (4.6, 1.75), (5.0, 2.05), (6.9, 2.05), (7.3, 1.75), (7.3, HAUT), (XB, HAUT), (XD, 0.8), (XD, -0.8), (XB, BAS)]
    c += arc2(xs, zs, RS, 55.4, -235.4, 44)
    c += [(1.7, BAS), (1.7, -1.72), (1.55, -1.87), (-0.35, -1.87), (-0.5, -1.72), (-0.5, BAS), (XA, BAS), (XG, -0.8)]
    K.mur(c, plein=True)
    K.ossature(c, demi=0.05)
    y0 = ym + 0.07
    D1, D2 = -0.44, 0.43                                      # les deux planchers

    for z in (D1, D2):
        K.pont(XG, XD, z)
    for x in (XA, XB):
        K.cloison(x, BAS, HAUT, demi=0.022)
    K.echelle(XG + 0.14, BAS, HAUT, w=0.05)
    K.echelle(XD - 0.13, BAS, HAUT, w=0.05)

    # ============================================== EN HAUT (D2 → le toit)
    for x in (2.7, 4.05):
        K.cloison(x, D2, HAUT, demi=0.02)
    K.lampes(XA + 0.1, TA, HAUT - 0.03, pas=0.45, force=1.0)
    K.lampes(TB + 0.1, 4.6, HAUT - 0.03, pas=0.5, force=1.0)
    # la hotte : sa caisse, sa vitre à guillotine, la lueur dedans
    at.boite('blanc', XA + 0.1, XA + 0.62, D2 + 0.016, D2 + 0.6, y0 - 0.02, y0 + 0.1, 0.1)
    at.boite('noir', XA + 0.14, XA + 0.58, D2 + 0.16, D2 + 0.5, y0 - 0.026, y0 - 0.02, 0)
    at.boite('lueur', XA + 0.16, XA + 0.56, D2 + 0.16, D2 + 0.3, y0 - 0.03, y0 - 0.026, 0)
    for k in range(3):
        at.dome('lueur-vive', XA + 0.24 + 0.12 * k, D2 + 0.2, 0.018, y0 - 0.03, 0, aplati=1.0)
    at.tube('inox', (XA + 0.36, y0 + 0.04, D2 + 0.6), (XA + 0.36, y0 + 0.04, HAUT), 0.05, seg=16)
    paillasse(K, XA + 0.7, TA + 0.25, D2 + 0.016, 1)
    # sous la tour : la paillasse longue, les deux centrifugeuses
    paillasse(K, 1.75, 2.62, D2 + 0.016, 3)
    for k, xcf in enumerate((0.72, 0.98)):
        at.boite('blanc', xcf - 0.1, xcf + 0.1, D2 + 0.016, D2 + 0.2, y0 - 0.02, y0 + 0.08, 0.1)
        at.disque('noir', xcf, D2 + 0.12, 0.06, y0 - 0.026, y0 - 0.02, 0, seg=24)
        at.anneau('lueur', xcf, D2 + 0.12, 0.06, 0.05, y0 - 0.03, y0 - 0.026, 0, seg=24)
    # les analyseurs : une rangée d'armoires blanches, leurs écrans
    x, k = 2.78, 0
    while x < 3.95:
        K.armoire(x, x + 0.15, D2 + 0.016, D2 + 0.5 + 0.08 * (k % 2), mat=('blanc', 'peinture', 'blanc')[k % 3])
        ecran(at, x + 0.02, x + 0.13, D2 + 0.66, D2 + 0.76, ym + 0.12, 90 + k, ('onde', 'ecg', 'plat')[k % 3])
        x += 0.165
        k += 1
    # les bacs d'observation, sous la vigie
    for k, (xa, w, h) in enumerate(((4.18, 0.36, 0.42), (4.66, 0.5, 0.56), (5.3, 0.3, 0.36), (5.72, 0.62, 0.5), (6.48, 0.36, 0.6))):
        aquarium(K, xa, xa + w, D2 + 0.016, D2 + 0.016 + h, 0.55 + 0.1 * (k % 3), k)
    paillasse(K, 6.95, 7.7, D2 + 0.016, 2)
    K.lampes(4.2, 4.55, HAUT - 0.03, pas=0.4, force=1.0)

    # ============================================= AU MILIEU (D1 → D2)
    for x in (2.025, 4.725):
        K.cloison(x, D1, D2, demi=0.02)
    K.lampes(XA + 0.1, XB - 0.1, D2 - 0.016, pas=0.675, part=0.3, force=1.0)
    K.chemin(XA + 0.05, XB - 0.05, D2 - 0.09, n=4)
    paillasse(K, XA + 0.1, 0.5, D1 + 0.016, 0)
    carottes(K, 0.6, 1.2, D1 + 0.016, 0.3, 2)
    paillasse(K, 1.3, 1.95, D1 + 0.016, 4)
    for k in range(4):
        ecran(at, XA + 0.2 + k * 0.42, XA + 0.36 + k * 0.42, D1 + 0.36, D1 + 0.48, ym + 0.13, 100 + k, ('plat', 'onde', 'ecg')[k % 3])
    # le hall de mesure : le grand ballon couché, le spectromètre, les pupitres
    yb = K.cuve_h(2.2, 3.3, D1 + 0.33, 0.2, mat='inox', ry=0.14, cerces=0.27, givre=False)
    for k in range(4):
        at.cylindre('tuyau', 2.36 + k * 0.26, D1 + 0.33, 0.05, yb - 0.16, yb - 0.13, 0, seg=20)
        at.disque('lueur' if k != 2 else 'lueur-vive', 2.36 + k * 0.26, D1 + 0.33, 0.036, yb - 0.164, yb - 0.16, 0, seg=20)
    at.boite('blanc', 3.45, 4.1, D1 + 0.016, D1 + 0.36, y0 - 0.02, y0 + 0.1, 0.1)
    ecran(at, 3.5, 3.8, D1 + 0.2, D1 + 0.33, y0 - 0.02, 111, 'ecg')
    at.fut('inox', 3.3, 3.45, 0.04, 0, yb, D1 + 0.33, seg=14)
    K.pupitre(4.3, D1 + 0.016, 112, w=0.2, h=0.22, forme='onde')
    K.pupitre(4.56, D1 + 0.016, 113, w=0.16, h=0.18, forme='plat')
    # la galerie des échantillons : des colonnes de toutes tailles
    x, k = 4.9, 0
    while x < XB - 0.2:
        r = (0.05, 0.035, 0.07, 0.04, 0.055)[k % 5]
        colonne_echantillon(K, x, D1 + 0.016, D1 + (0.5, 0.36, 0.7, 0.44, 0.6)[k % 5], r, k)
        x += r * 2.5 + 0.08
        k += 1
    K.halo(4.8, XB, D1, D2, y=-0.034, k=0.3)

    # ================================================ EN BAS (la quille → D1)
    for x in (2.025, 4.05, 6.75):
        K.cloison(x, BAS, D1, demi=0.02)
    K.lampes(XA + 0.1, XB - 0.1, D1 - 0.016, pas=0.675, part=0.3, force=1.0)
    # la chambre froide, au-dessus de la nacelle
    carottes(K, XA + 0.12, -0.6, BAS, 0.5, 1)
    K.brume(XA, 2.0, BAS, BAS + 0.2, k=0.6)
    K.garde(-0.5, 1.7, BAS, h=0.07)
    K.echelle(-0.38, -1.85, BAS + 0.3, w=0.045)
    for k in range(3):
        K.cuve_v(0.3 + 0.5 * k, BAS + 0.3, BAS + 0.6, 0.12, mat=('blanc', 'inox', 'blanc')[k], ry=0.1, cerces=0.15, jauge=0.3 + 0.25 * k, givre=False)
        at.tube('tuyau', (0.3 + 0.5 * k, y0 + 0.04, D1 - 0.02), (0.3 + 0.5 * k, y0 + 0.04, BAS + 0.66), 0.014, seg=8)
    # la nacelle des archives : trois rayons de flacons
    at.boite('fond', -0.5, 1.7, -1.9, BAS, -0.03, -0.004, 0)
    for j, z in enumerate((-1.84, -1.66, -1.48)):
        at.boite('peinture', -0.22, 1.62, z - 0.008, z, y0 - 0.03, y0 + 0.06, 0.3)
        x, k = -0.16, j
        while x < 1.58:
            bouteille(at, x, z, 0.13, 0.022, y0, (k * 37 % 10) / 10, mat=('blanc', 'inox')[k % 2])
            x += 0.062
            k += 1
    K.lampe(0.2, 1.0, BAS - 0.02, force=0.7)
    # les utilités : deux pompes, la cuve tampon, les filtres
    pompe(at, 2.35, BAS, y0, 1.3, sens=1)
    pompe(at, 2.75, BAS, y0, 1.3, sens=-1)
    K.cuve_v(3.25, BAS + 0.18, BAS + 0.56, 0.17, mat='peinture', ry=0.13, cerces=0.19, jauge=0.7, givre=False)
    at.boite('peinture', 3.12, 3.38, BAS, BAS + 0.1, y0 - 0.02, y0 + 0.1, 0.4)
    for k in range(3):
        bouteille(at, 3.62 + 0.13 * k, BAS, 0.4, 0.045, y0, 0.4 + 0.2 * k)
    K.conduite(2.1, 4.0, D1 - 0.14, r=0.03, mat='inox', y=ym + 0.16, brides=0.4)
    # le hall de la sphère : la margelle, le portique, le treuil et sa sonde
    for s in (-1, 1):
        a, b = sorted((xs + s * 0.48, xs + s * 1.2))
        K.garde(a, b, BAS, h=0.08)
    at.boite('peinture', xs - 0.75, xs + 0.75, D1 - 0.13, D1 - 0.1, y0 - 0.04, y0 + 0.06, 0.3)
    for s in (-1, 1):
        at.boite('peinture', xs + s * 0.75 - 0.02, xs + s * 0.75 + 0.02, BAS, D1 - 0.1, y0 - 0.04, y0 + 0.06, 0.3)
    at.boite('blanc', xs - 0.1, xs + 0.1, D1 - 0.24, D1 - 0.13, y0 - 0.05, y0 + 0.05, 0.1)
    at.tube('noir', (xs, y0, D1 - 0.24), (xs, y0, zs + 0.28), 0.004, seg=5)
    K.pupitre(4.3, BAS, 120, w=0.18, h=0.2, forme='ecg')
    K.armoire(6.3, 6.46, BAS, BAS + 0.5, mat='blanc')
    K.armoire(6.48, 6.64, BAS, BAS + 0.42)
    # le sas des échantillons, au bout
    for k in range(4):
        K.armoire(6.85 + 0.2 * k, 7.02 + 0.2 * k, BAS, BAS + 0.56 - 0.06 * (k % 2), mat=('peinture', 'blanc')[k % 2])

    # ====================================================== LA SPHÈRE
    at.disque('fond', xs, zs, RS, -0.03, -0.004, 0, seg=72)
    zl = zs + 0.42
    pts = [(xs + RS * 0.96 * math.cos(math.radians(a)), zs + RS * 0.96 * math.sin(math.radians(a))) for a in range(-150, -29, 6)]
    bain = [p for p in cercle(xs, zs, RS - 0.05, 180 + 31, 360 - 31, 5)]
    at.prisme('eau', [(xs - (RS - 0.05) * math.cos(math.radians(31)), zl)] + bain + [(xs + (RS - 0.05) * math.cos(math.radians(31)), zl)], ym + 0.1, 0.0, 0)
    w = math.sqrt((RS - 0.05) ** 2 - (zl - zs) ** 2)
    K.surface(xs - w, xs + w, zl, ym + 0.1, fond=0.4, k=0.9)
    # ce qu'on regarde : une goutte du liquide, tenue au milieu, et sa lueur
    at.coussin('lueur-vive', xs, zs - 0.06, 0.16, 0.13, 0.1, ym + 0.02, 0)
    at.coussin('lueur', xs + 0.13, zs + 0.02, 0.07, 0.05, 0.05, ym + 0.02, 0)
    at.coussin('lueur', xs - 0.15, zs - 0.12, 0.05, 0.06, 0.05, ym + 0.02, 0)
    K.halo(xs - 0.6, xs + 0.6, zs - 0.66, zs + 0.54, y=ym + 0.03, k=0.8)
    K.point(xs, zs - 0.05, force=1.6, y=ym - 0.06, rayon=0.16)
    for a in (200, 250, 290, 340, 20, 160):                    # les sondes braquées sur elle
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        at.tube('inox', (xs + (RS - 0.06) * ca, ym + 0.05, zs + (RS - 0.06) * sa), (xs + 0.36 * ca, ym + 0.05, zs + 0.36 * sa), 0.014, seg=8, r2=0.006)
        at.tube('peinture', (xs + (RS - 0.04) * ca, ym + 0.05, zs + (RS - 0.04) * sa), (xs + (RS - 0.16) * ca, ym + 0.05, zs + (RS - 0.16) * sa), 0.035, seg=12)
        at.dome('cyan', xs + 0.35 * ca, zs + 0.35 * sa, 0.008, ym + 0.04, 0)
    at.boite('inox', xs - 0.03, xs + 0.03, zs + 0.22, zs + 0.28, ym + 0.02, ym + 0.08, 0)

    # ================================================== LA TOUR À SHEDS
    at.boite('fond', TA, TB, HAUT, TZ + 0.34, -0.03, -0.004, 0)
    for z in (HAUT, HAUT + 0.5):
        K.pont(TA, TB, z)
    K.lampes(TA + 0.1, TB - 0.1, HAUT + 0.5 - 0.016, pas=0.5, force=1.0)
    for k in range(3):                                          # sous chaque shed, sa rampe
        K.lampe(TA + 0.12 + 0.7 * k, TA + 0.5 + 0.7 * k, TZ - 0.02, force=1.3)
        voile(P, mats['halo'], TA + 0.7 * k, TA + 0.7 * (k + 1), TZ - 0.5, TZ + 0.3, -0.034, lambda u, v: 0.5 * v * (1 - u), nu=8, nv=8, nom='halo')
    # la grande colonne d'observation : elle traverse la tour
    xo = 1.35
    at.tube('peinture', (xo, ym + 0.14, HAUT + 0.006), (xo, ym + 0.14, HAUT + 0.1), 0.17, seg=32)
    at.tube('peinture', (xo, ym + 0.14, TZ - 0.24), (xo, ym + 0.14, TZ - 0.14), 0.17, seg=32)
    at.tube('lueur', (xo, ym + 0.14, HAUT + 0.1), (xo, ym + 0.14, TZ - 0.24), 0.13, seg=32)
    for k in range(6):
        at.dome('lueur-vive', xo + (0.05, -0.04, 0.02, -0.06, 0.06, 0.0)[k], HAUT + 0.2 + 0.11 * k, (0.016, 0.01, 0.022, 0.012, 0.009, 0.014)[k], ym + 0.005, 0, aplati=1.0)
    at.coussin('lueur-vive', xo, HAUT + 0.52, 0.05, 0.12, 0.05, ym + 0.01, 0)
    K.point(xo, HAUT + 0.5, force=0.9, y=ym - 0.05, rayon=0.12)
    paillasse(K, TA + 0.1, xo - 0.26, HAUT + 0.016, 5)
    paillasse(K, xo + 0.26, TB - 0.1, HAUT + 0.016, 7)
    paillasse(K, TA + 0.1, xo - 0.26, HAUT + 0.516, 6)
    for k in range(3):
        colonne_echantillon(K, xo + 0.36 + 0.2 * k, HAUT + 0.516, HAUT + 0.8 + 0.07 * k, 0.045, k + 3)
    K.echelle(TB - 0.12, HAUT, TZ - 0.1, w=0.045)
    # ===================================================== LA VIGIE
    at.boite('fond', 4.6, 7.3, HAUT, 2.08, -0.03, -0.004, 0)
    K.pont(4.6, 7.3, HAUT)
    K.lampes(5.1, 6.8, 2.0, pas=0.55, force=1.1)
    for k in range(5):
        ecran(at, 5.0 + 0.4 * k, 5.32 + 0.4 * k, HAUT + 0.36, HAUT + 0.58, ym + 0.12, 130 + k, ('ecg', 'onde', 'plat')[k % 3])
    for k in range(4):
        K.pupitre(5.1 + 0.52 * k, HAUT + 0.016, 140 + k, w=0.26, h=0.22, forme=('onde', 'plat')[k % 2])
    K.armoire(4.68, 4.86, HAUT + 0.016, HAUT + 0.36, mat='blanc')
    K.armoire(7.04, 7.22, HAUT + 0.016, HAUT + 0.36)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # sur la vigie : la parabole, le mât ; sur la tour : la cheminée de la hotte
    xd, zd = 6.2, 2.5
    at.tube('peinture', (xd, ye - 0.05, 2.07), (xd, ye - 0.05, zd), 0.025, seg=10)
    at.balaye('blanc', [(xd + 0.34 * math.cos(math.radians(a)) - 0.1, ye - 0.05, zd + 0.34 * math.sin(math.radians(a)) + 0.02) for a in range(115, 246, 10)], r=0.012, seg=8)
    at.tube('tuyau', (xd - 0.1, ye - 0.05, zd + 0.02), (xd + 0.2, ye - 0.05, zd + 0.02), 0.006, seg=6)
    at.dome('ambre', xd + 0.2, zd + 0.02, 0.014, ye - 0.05, 0)
    at.tube('tuyau', (5.2, ye - 0.05, 2.07), (5.2, ye - 0.05, 3.0), 0.012, seg=8, r2=0.004)
    at.dome('ambre', 5.2, 3.01, 0.014, ye - 0.05, 0)
    at.tube('inox', (XA + 0.36, ye - 0.05, HAUT + 0.02), (XA + 0.36, ye - 0.05, HAUT + 0.7), 0.05, seg=16)
    at.tube('tuyau', (XA + 0.36, ye - 0.05, HAUT + 0.68), (XA + 0.36, ye - 0.05, HAUT + 0.72), 0.07, seg=16)
    K.garde(XA + 0.6, TA - 0.1, HAUT + 0.02, h=0.08, y=ye - 0.05)
    K.garde(TB + 0.1, 4.5, HAUT + 0.02, h=0.08, y=ye - 0.05)
    for k in range(3):                                          # trois bouteilles de gaz rare, sanglées sur le toit
        K.reservoir(2.75 + 0.55 * k, 3.2 + 0.55 * k, HAUT + 0.12, 0.085, mat=('blanc', 'peinture', 'blanc')[k], y=ye - 0.12, cerces=2)
    # le bras : de la quille à la sphère, trois segments, la pince
    bras = [(3.3, BAS - 0.02), (3.05, -1.85), (3.75, -2.35), (4.42, -2.2)]
    for (xa, za), (xb, zb) in zip(bras, bras[1:]):
        at.tube('blanc', (xa, ye - 0.08, za), (xb, ye - 0.08, zb), 0.035, seg=12)
    for xa, za in bras[:-1]:
        at.cylindre('peinture', xa, za, 0.06, ye - 0.14, ye - 0.02, 0.3, seg=24)
        at.cylindre('tuyau', xa, za, 0.025, ye - 0.15, ye - 0.14, 0, seg=12)
    xa, za = bras[-1]
    for dz in (-0.05, 0.05):
        at.tube('tuyau', (xa, ye - 0.08, za), (xa + 0.12, ye - 0.08, za + dz), 0.01, seg=6)
    at.dome('cyan', xa - 0.02, za, 0.012, ye - 0.12, 0)
    # les cerces de la sphère, ses hublots, le projecteur dessous
    for a in (215, 325):
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        at.cylindre('peinture', xs + (RS + 0.07) * ca, zs + (RS + 0.07) * sa, 0.09, ye - 0.12, ye, 0.3, seg=24)
        at.disque('lueur', xs + (RS + 0.07) * ca, zs + (RS + 0.07) * sa, 0.05, ye - 0.124, ye - 0.12, 0, seg=20)
    at.tube('tuyau', (xs, ye - 0.05, zs - RS), (xs, ye - 0.05, zs - RS - 0.2), 0.03, seg=10)
    at.dome('ambre', xs, zs - RS - 0.21, 0.016, ye - 0.05, 0)
    # à gauche : le sas tubulaire ; sous la nacelle : les patins
    yc = ym - 0.4
    at.fut('peinture', XG - 0.3, XG + 0.02, 0.26, 0.3, yc, 0.0, seg=48)
    at.fut('tuyau', XG - 0.36, XG - 0.3, 0.3, 0, yc, 0.0, seg=48)
    at.fut('cyan', XG - 0.2, XG - 0.188, 0.264, 0, yc, 0.0, seg=48)
    for x in (-0.2, 1.4):
        at.boite('peinture', x - 0.03, x + 0.03, -2.0, -1.88, ye - 0.1, ye, 0.4)
        at.boite('tuyau', x - 0.12, x + 0.12, -2.02, -2.0, ye - 0.12, ye + 0.02, 0)
    K.boite[0] = XG - 0.5
    K.boite[1] = XD + 0.2
    K.boite[2] = zs - RS - 0.35
    K.boite[3] = 3.12
    K.termine()


BIOMES['laboratoire']['module'] = labo_module
BIOMES['laboratoire']['coupe'] = True


# =================================================================== INFIRMERIE
# la croix. Une nef longue, un transept qui la coupe en son milieu : en haut
# le bloc opératoire sous son scialytique, en bas le grand bain. Partout le
# carrelage blanc, la lumière la plus claire de la station — et quatre
# sphères d'oxygène nichées dans les aisselles de la croix.
def carrelage(K, x0, x1, z, h=0.07, pas=0.11):
    """une plinthe de carreaux blancs au pied d'un mur : ce qui dit « on soigne
    ici ». Basse : à hauteur de lit, les lits blancs ne s'en détachaient plus."""
    at = K.at
    k = max(1, round((x1 - x0) / pas))
    w = (x1 - x0) / k
    for j in range(k):
        at.boite('blanc', x0 + j * w + 0.004, x0 + (j + 1) * w - 0.004, z + 0.004, z + h, -0.014, -0.004, 0.25 * ((j * 5) % 4 - 1.5) / 1.5)
    at.boite('cyan', x0, x1, z + h + 0.008, z + h + 0.014, -0.012, -0.004, 0)


def lit(K, x, z, i, sens=1):
    """un lit vu par le flanc : le sommier, le matelas, parfois quelqu'un, la potence, le moniteur"""
    at, y = K.at, K.ym + 0.07
    for dx in (-0.12, 0.12):
        at.boite('tuyau', x + dx - 0.005, x + dx + 0.005, z, z + 0.07, y - 0.03, y + 0.03, 0)
    at.boite('tuyau', x - 0.15, x + 0.15, z + 0.066, z + 0.074, y - 0.035, y + 0.035, 0)
    at.boite('blanc', x - 0.145, x + 0.145, z + 0.074, z + 0.098, y - 0.035, y + 0.035, 0.1)
    xt = x - sens * 0.115
    at.boite('blanc', xt - 0.03, xt + 0.03, z + 0.098, z + 0.112, y - 0.03, y + 0.03, -0.2)
    at.boite('tuyau', x - sens * 0.15 - 0.004, x - sens * 0.15 + 0.004, z + 0.066, z + 0.16, y - 0.035, y + 0.035, 0)
    if i % 4 != 2:                                              # occupé : la tête, le drap
        at.disque('noir', xt, z + 0.127, 0.016, y - 0.02, y + 0.02, 0, seg=12)
        a, b = sorted((xt + sens * 0.03, x + sens * 0.13))
        at.boite('blanc', a, b, z + 0.098, z + 0.122, y - 0.03, y + 0.03, 0.3)
    xp = x - sens * 0.19                                        # la potence et sa poche
    at.tube('tuyau', (xp, y, z), (xp, y, z + 0.3), 0.004, seg=6)
    at.boite('lueur', xp - 0.014, xp + 0.014, z + 0.24, z + 0.29, y - 0.008, y + 0.008, 0)
    ecran(at, xp - 0.045, xp + 0.045, z + 0.35, z + 0.42, K.ym + 0.12, 150 + i, ('ecg', 'onde')[i % 2])


def bain(K, x, z, i):
    """un bain de soin : la cuve blanche, le liquide en coupe, le corps allongé dedans, l'arceau"""
    at, y = K.at, K.ym + 0.06
    at.boite('peinture', x - 0.14, x + 0.14, z, z + 0.05, y, y + 0.08, 0.3)
    at.boite('blanc', x - 0.19, x + 0.19, z + 0.05, z + 0.17, y - 0.02, y + 0.1, 0.1)
    at.boite('eau', x - 0.17, x + 0.17, z + 0.07, z + 0.145, y - 0.026, y - 0.02, 0)
    at.boite('lueur-vive', x - 0.17, x + 0.17, z + 0.141, z + 0.147, y - 0.03, y - 0.026, 0)
    if i % 3 != 1:
        at.boite('noir', x - 0.1, x + 0.13, z + 0.09, z + 0.112, y - 0.03, y - 0.026, 0)
        at.disque('noir', x - 0.125, z + 0.106, 0.016, y - 0.03, y - 0.026, 0, seg=12)
    at.balaye('tuyau', [(x + 0.19 * math.cos(math.radians(a)), y + 0.04, z + 0.17 + 0.1 * math.sin(math.radians(a))) for a in range(0, 181, 15)], r=0.005, seg=6)
    at.boite('cyan' if i % 3 != 1 else 'ambre', x + 0.15, x + 0.175, z + 0.02, z + 0.035, y - 0.004, y, 0)
    K.point(x, z + 0.2, force=0.06, y=K.ym - 0.02, rayon=0.04)


def cuve_soin(K, x, z0, z1, r, i):
    """une cuve de régénération debout : les deux culots blancs, le liquide, quelqu'un dedans — ou personne"""
    at, y = K.at, K.ym + 0.02 + r
    at.tube('blanc', (x, y, z0), (x, y, z0 + 0.07), r * 1.2, seg=24)
    at.tube('blanc', (x, y, z1 - 0.05), (x, y, z1), r * 1.2, seg=24)
    at.tube('lueur', (x, y, z0 + 0.07), (x, y, z1 - 0.05), r, seg=24)
    if i % 3 != 2:
        zm = (z0 + z1) / 2
        at.coussin('noir', x, zm - 0.02, r * 0.3, (z1 - z0) * 0.24, 0.01, y - r - 0.004, 0)
        at.disque('noir', x, zm + (z1 - z0) * 0.27, r * 0.22, y - r - 0.012, y - r - 0.004, 0, seg=12)
    at.boite('cyan' if i % 3 != 2 else 'tuyau', x - 0.012, x + 0.012, z0 + 0.025, z0 + 0.04, y - r * 1.2 - 0.004, y - r * 1.2, 0)
    at.tube('tuyau', (x, y, z1), (x, y, z1 + 0.06), r * 0.3, seg=8)


def infi_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 3.8
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.4, XB + 0.4
    xc = rang(2) + 0.675
    TW, TH = 1.0, 2.45                                        # le transept : sa demi-largeur, sa demi-hauteur
    c = [(XG, 0.85), (XA, HAUT), (xc - TW, HAUT), (xc - TW, TH - 0.25), (xc - TW + 0.25, TH), (xc + TW - 0.25, TH), (xc + TW, TH - 0.25), (xc + TW, HAUT)]
    c += [(XB, HAUT), (XD, 0.85), (XD, -0.85), (XB, BAS), (xc + TW, BAS), (xc + TW, -TH + 0.25), (xc + TW - 0.25, -TH), (xc - TW + 0.25, -TH), (xc - TW, -TH + 0.25), (xc - TW, BAS)]
    c += [(XA, BAS), (XG, -0.85)]
    K.mur(c, plein=True)
    K.ossature(c, demi=0.055)
    y0 = ym + 0.07
    D1, D2 = -0.43, 0.43
    LA, LB = xc - TW, xc - TW + 0.36                          # la gaine de l'ascenseur, dans le transept

    # ---------------------------------------- les planchers, le carrelage, la lumière
    for z in (D1, D2):
        K.pont(XG, LA, z)
        K.pont(LB, XD, z)
    for z in (BAS, D1 + 0.016, D2 + 0.016):
        carrelage(K, XA + 0.03, LA - 0.03, z)
        carrelage(K, LB + 0.03, XB - 0.03, z)
    for z in (D1, D2, HAUT - 0.014):
        K.lampes(XA + 0.1, LA - 0.1, z - 0.016, pas=0.5, part=0.42, force=1.1)
        K.lampes(xc + TW + 0.1, XB - 0.1, z - 0.016, pas=0.5, part=0.42, force=1.1)
    K.lampes(LB + 0.1, xc + TW, D1 - 0.016, pas=0.5, part=0.4, force=1.0)
    K.lampes(LB + 0.1, xc + TW, D2 - 0.016, pas=0.5, part=0.4, force=1.0)
    for x in (XA, XB):
        K.cloison(x, BAS, HAUT, demi=0.022)
    # l'ascenseur : la gaine d'un bout à l'autre de la croix, la cabine, un brancard dedans
    at.boite('fond', LA, LB, -TH, TH, -0.03, -0.004, 0)
    K.cloison(LB, -TH + 0.3, TH - 0.3, demi=0.016)
    for s in (0.06, 0.3):
        at.boite('tuyau', LA + s - 0.005, LA + s + 0.005, -TH + 0.1, TH - 0.1, ym + 0.02, ym + 0.03, 0)
    zc = D1 + 0.02
    at.boite('blanc', LA + 0.04, LB - 0.04, zc, zc + 0.02, ym + 0.0, ym + 0.14, 0.1)
    at.boite('blanc', LA + 0.04, LB - 0.04, zc + 0.36, zc + 0.38, ym + 0.0, ym + 0.14, 0.1)
    for x in (LA + 0.045, LB - 0.045):
        at.boite('tuyau', x - 0.005, x + 0.005, zc, zc + 0.36, ym + 0.0, ym + 0.01, 0)
    at.boite('lueur-vive', LA + 0.1, LB - 0.1, zc + 0.345, zc + 0.355, ym + 0.02, ym + 0.1, 0)
    at.boite('blanc', LA + 0.08, LB - 0.08, zc + 0.1, zc + 0.12, ym + 0.03, ym + 0.1, 0)
    at.boite('noir', LA + 0.1, LB - 0.1, zc + 0.12, zc + 0.142, ym + 0.04, ym + 0.09, 0)
    for dx in (-0.02, 0.02):
        at.tube('noir', (LA + 0.18 + dx, ym + 0.06, zc + 0.38), (LA + 0.18 + dx, ym + 0.06, TH - 0.12), 0.003, seg=5)

    # ==================================== L'AILE GAUCHE : la salle, le scanner, la stérilisation
    for k in range(5):                                          # en haut, la salle commune : cinq lits, leurs rideaux
        xl = XA + 0.36 + k * 0.56
        lit(K, xl, D2 + 0.016, k, sens=1)
        at.boite('blanc', xl + 0.27, xl + 0.278, D2 + 0.1, D2 + 0.62, ym + 0.02, ym + 0.14, 0.2)
    at.boite('tuyau', XA + 0.1, LA - 0.1, D2 + 0.62, D2 + 0.628, ym + 0.02, ym + 0.14, 0)
    # au milieu : le scanner, son lit qui entre dans l'anneau, la cabine de commande
    xsc, zsc = XA + 0.75, D1 + 0.016 + 0.38
    at.boite('blanc', xsc - 0.42, xsc + 0.42, D1 + 0.016, zsc + 0.42, y0 + 0.0, y0 + 0.1, 0.1)
    at.disque('noir', xsc, zsc, 0.27, y0 - 0.006, y0, 0, seg=56)
    at.anneau('lueur', xsc, zsc, 0.27, 0.23, y0 - 0.012, y0 - 0.006, 0, seg=56)
    at.anneau('blanc', xsc, zsc, 0.34, 0.27, y0 - 0.03, y0, 0.1, seg=56)
    at.boite('blanc', xsc - 0.13, xsc + 0.13, zsc - 0.1, zsc - 0.07, y0 - 0.16, y0 - 0.02, 0.1)
    at.coussin('noir', xsc, zsc - 0.03, 0.07, 0.045, 0.04, y0 - 0.1, 0)
    at.boite('peinture', xsc - 0.06, xsc + 0.06, D1 + 0.016, zsc - 0.1, y0 - 0.14, y0 - 0.04, 0.3)
    K.point(xsc, zsc, force=0.25, y=ym - 0.03, rayon=0.08)
    K.cloison(XA + 1.4, D1, D2, demi=0.014)
    K.pupitre(XA + 1.7, D1 + 0.016, 160, w=0.24, h=0.24, forme='ecg')
    for k in range(3):
        ecran(at, XA + 1.5 + 0.2 * k, XA + 1.67 + 0.2 * k, D1 + 0.5, D1 + 0.64, ym + 0.12, 161 + k, ('plat', 'onde', 'ecg')[k])
    K.armoire(XA + 1.95, XA + 2.13, D1 + 0.016, D1 + 0.56, mat='blanc')
    K.armoire(XA + 2.15, XA + 2.33, D1 + 0.016, D1 + 0.56, mat='blanc')
    # en bas : la stérilisation — trois autoclaves, le linge, les chariots
    for k in range(3):
        xa_ = XA + 0.34 + k * 0.5
        at.boite('blanc', xa_ - 0.21, xa_ + 0.21, BAS, BAS + 0.56, y0 + 0.0, y0 + 0.1, 0.1)
        at.cylindre('inox', xa_, BAS + 0.3, 0.15, y0 - 0.03, y0, 0.1, seg=40)
        at.anneau('tuyau', xa_, BAS + 0.3, 0.165, 0.15, y0 - 0.035, y0, 0, seg=40)
        at.boulons(xa_, BAS + 0.3, 0.158, 8, y0 - 0.035, 0.007)
        at.volant(xa_, BAS + 0.3, 0.06, y0 - 0.04)
        at.boite('lueur' if k != 1 else 'ambre', xa_ - 0.05, xa_ + 0.05, BAS + 0.5, BAS + 0.52, y0 - 0.004, y0, 0)
    for k in range(4):                                          # les rayonnages de linge
        z = BAS + 0.1 + 0.14 * k
        at.boite('tuyau', XA + 1.75, XA + 2.35, z - 0.006, z, y0 - 0.02, y0 + 0.08, 0)
        for j in range(6):
            at.boite('blanc', XA + 1.77 + j * 0.097, XA + 1.85 + j * 0.097, z, z + 0.05 + 0.03 * ((j + k) % 3), y0 - 0.015, y0 + 0.07, 0.3 * ((j + k) % 3 - 1))
    K.brume(XA, XA + 1.6, BAS, BAS + 0.14, k=0.4)

    # ===================================== L'AILE DROITE : la pharmacie, les bains, les cuves
    xr = xc + TW
    # en haut : la pharmacie — cinq rayons de flacons, la paillasse du préparateur
    for k in range(5):
        z = D2 + 0.1 + 0.14 * k
        at.boite('tuyau', xr + 0.12, xr + 1.9, z - 0.006, z, y0 - 0.02, y0 + 0.08, 0)
        x, j = xr + 0.14, k
        while x < xr + 1.87:
            g = (j * 7 + k * 3) % 6
            h = (0.05, 0.075, 0.04, 0.09, 0.06, 0.08)[g]
            at.boite(('blanc', 'lueur', 'inox', 'blanc', 'cyan', 'tuyau')[g], x, x + 0.022, z, z + h, y0 - 0.01, y0 + 0.02, 0)
            x += 0.03 + 0.01 * (j % 3 == 0)
            j += 1
    paillasse(K, xr + 2.0, xr + 2.8, D2 + 0.016, 2)
    K.armoire(xr + 2.9, xr + 3.1, D2 + 0.016, D2 + 0.6, mat='blanc')
    K.armoire(xr + 3.12, xr + 3.32, D2 + 0.016, D2 + 0.6, mat='blanc')
    ecran(at, xr + 2.1, xr + 2.5, D2 + 0.4, D2 + 0.6, ym + 0.12, 170, 'plat')
    # au milieu : les bains de soin, en rang
    for k in range(7):
        bain(K, xr + 0.3 + k * 0.48, D1 + 0.016, k)
        ecran(at, xr + 0.2 + k * 0.48, xr + 0.4 + k * 0.48, D1 + 0.5, D1 + 0.62, ym + 0.12, 171 + k, ('ecg', 'onde', 'ecg')[k % 3])
    K.conduite(xr + 0.05, XB - 0.05, D2 - 0.12, r=0.022, mat='inox', y=ym + 0.16, brides=0.48)
    K.halo(xr, XB, D1, D1 + 0.4, y=-0.034, k=0.3)
    # en bas : les soins intensifs — six cuves debout, leurs pompes
    for k in range(6):
        cuve_soin(K, xr + 0.3 + k * 0.42, BAS + 0.03, BAS + 0.62, 0.085, k)
    at.boite('blanc', xr + 0.1, xr + 2.6, BAS, BAS + 0.03, y0 - 0.04, y0 + 0.1, 0.1)
    K.conduite(xr + 0.2, xr + 2.6, D1 - 0.13, r=0.02, mat='inox', y=ym + 0.12, brides=0.42)
    pompe(at, xr + 2.85, BAS, y0, 1.2, mat='blanc', sens=1)
    K.pupitre(xr + 3.15, BAS, 180, w=0.2, h=0.22, forme='ecg')
    K.halo(xr, xr + 2.7, BAS, D1, y=-0.034, k=0.35)

    # ============================================ LE TRANSEPT, AU MILIEU
    # le hall : le comptoir, la grande croix au mur, les sièges
    for z in (BAS, D1 + 0.016, D2 + 0.016):
        carrelage(K, LB + 0.03, xr - 0.03, z)
    at.boite('blanc', LB + 0.3, LB + 0.95, D1 + 0.016, D1 + 0.16, y0 - 0.04, y0 + 0.08, 0.1)
    at.boite('cyan', LB + 0.3, LB + 0.95, D1 + 0.13, D1 + 0.14, y0 - 0.045, y0 - 0.04, 0)
    ecran(at, LB + 0.4, LB + 0.6, D1 + 0.18, D1 + 0.3, y0 + 0.0, 181, 'plat')
    for a, b, c_, d in ((xc + 0.42, xc + 0.5, D1 + 0.36, D1 + 0.68), (xc + 0.3, xc + 0.62, D1 + 0.48, D1 + 0.56)):
        at.boite('lueur-vive', a, b, c_, d, -0.02, -0.012, 0)
    at.disque('blanc', xc + 0.46, D1 + 0.52, 0.22, -0.012, -0.004, 0.1, seg=40)
    # en haut du hall : la préparation, les lavabos
    for k in range(3):
        at.boite('blanc', LB + 0.2 + 0.3 * k, LB + 0.42 + 0.3 * k, D2 + 0.15, D2 + 0.2, y0 - 0.02, y0 + 0.08, 0.1)
        at.tube('inox', (LB + 0.31 + 0.3 * k, y0, D2 + 0.2), (LB + 0.31 + 0.3 * k, y0, D2 + 0.28), 0.006, seg=6)
        at.tube('tuyau', (LB + 0.31 + 0.3 * k, y0 + 0.04, D2 + 0.016), (LB + 0.31 + 0.3 * k, y0 + 0.04, D2 + 0.15), 0.012, seg=8)
    K.armoire(xr - 0.4, xr - 0.22, D2 + 0.016, D2 + 0.6, mat='blanc')
    K.armoire(xr - 0.2, xr - 0.04, D2 + 0.016, D2 + 0.5, mat='blanc')
    # en bas du hall : la margelle du bain, les brancards en attente
    for k in range(2):
        xb_ = LB + 0.35 + 0.5 * k
        at.boite('blanc', xb_ - 0.16, xb_ + 0.16, BAS + 0.5 + 0.0, BAS + 0.52, y0 - 0.03, y0 + 0.05, 0.1)
        for dx in (-0.12, 0.12):
            at.tube('tuyau', (xb_ + dx, y0, BAS + 0.5), (xb_ + dx, y0, D1 - 0.02), 0.003, seg=5)

    # ------------------------------------------- LE BLOC OPÉRATOIRE, en haut
    at.boite('fond', LB, xr, HAUT, TH, -0.03, -0.004, 0)
    K.pont(LB, xr, HAUT)
    carrelage(K, LB + 0.03, xr - 0.03, HAUT + 0.016, h=0.1, pas=0.11)
    xo = (LB + xr) / 2
    # la table, le patient, la colonne
    at.boite('peinture', xo - 0.06, xo + 0.06, HAUT + 0.016, HAUT + 0.2, y0 - 0.05, y0 + 0.05, 0.3)
    at.boite('blanc', xo - 0.3, xo + 0.3, HAUT + 0.2, HAUT + 0.235, y0 - 0.08, y0 + 0.06, 0.1)
    at.boite('noir', xo - 0.2, xo + 0.22, HAUT + 0.235, HAUT + 0.27, y0 - 0.05, y0 + 0.04, 0)
    at.disque('noir', xo - 0.245, HAUT + 0.262, 0.026, y0 - 0.04, y0 + 0.03, 0, seg=14)
    at.boite('lueur', xo - 0.06, xo + 0.12, HAUT + 0.27, HAUT + 0.276, y0 - 0.05, y0 + 0.04, 0)
    # le scialytique : trois coupoles sur leur bras, la lumière qui tombe
    at.tube('tuyau', (xo, y0, TH - 0.06), (xo, y0, HAUT + 0.86), 0.014, seg=8)
    for dx, dz, r in ((0.0, 0.0, 0.16), (-0.34, 0.08, 0.1), (0.34, 0.08, 0.1)):
        at.tube('tuyau', (xo, y0, HAUT + 0.86), (xo + dx, y0, HAUT + 0.72 + dz), 0.008, seg=6)
        at.coussin('blanc', xo + dx, HAUT + 0.72 + dz, r, r * 0.3, 0.08, y0, 0.1)
        at.boite('lueur-vive', xo + dx - r * 0.8, xo + dx + r * 0.8, HAUT + 0.7 + dz - r * 0.3, HAUT + 0.71 + dz - r * 0.3, y0 - 0.06, y0 + 0.06, 0)
    voile(P, mats['halo'], xo - 0.5, xo + 0.5, HAUT + 0.27, HAUT + 0.68, ym + 0.01, lambda u, v: 0.55 * max(0.0, 1 - abs(2 * u - 1) / (0.45 + 0.55 * (1 - v))), nu=16, nv=10, nom='halo')
    K.point(xo, HAUT + 0.55, force=1.4, y=ym - 0.05, rayon=0.1)
    # autour : la colonne d'anesthésie, les moniteurs, le chariot d'instruments
    K.armoire(xo - 0.62, xo - 0.48, HAUT + 0.016, HAUT + 0.42, mat='blanc')
    bouteille(at, xo - 0.72, HAUT + 0.016, 0.3, 0.03, y0, 0.7, mat='blanc')
    for k in range(3):
        ecran(at, xo + 0.44, xo + 0.66, HAUT + 0.4 + 0.15 * k, HAUT + 0.52 + 0.15 * k, ym + 0.12, 190 + k, ('ecg', 'onde', 'plat')[k])
    at.boite('inox', xo + 0.38, xo + 0.62, HAUT + 0.18, HAUT + 0.192, y0 - 0.04, y0 + 0.04, 0)
    for dx in (0.4, 0.6):
        at.tube('tuyau', (xo + dx, y0, HAUT + 0.016), (xo + dx, y0, HAUT + 0.18), 0.004, seg=5)
    for k in range(5):
        at.boite('inox', xo + 0.4 + 0.04 * k, xo + 0.41 + 0.04 * k, HAUT + 0.192, HAUT + 0.21 + 0.006 * (k % 3), y0 - 0.01, y0 + 0.01, 0)
    # la galerie d'observation, tout en haut
    at.boite('peinture', LB, xr, TH - 0.34, TH - 0.325, ym + 0.0, ym + 0.1, 0.3)
    K.garde(LB + 0.05, xr - 0.05, TH - 0.325, h=0.06, y=ym + 0.004)
    K.lampes(LB + 0.2, xr - 0.2, TH - 0.07, pas=0.5, force=0.8)

    # ----------------------------------------------- LE GRAND BAIN, en bas
    at.boite('fond', LB, xr, -TH, BAS, -0.03, -0.004, 0)
    zl = -1.72
    at.prisme('eau', [(LB + 0.03, zl), (xr - 0.03, zl), (xr - 0.03, -TH + 0.27), (xr - 0.27, -TH + 0.03), (LB + 0.03, -TH + 0.03)], ym + 0.1, 0.0, 0)
    K.surface(LB + 0.03, xr - 0.03, zl, ym + 0.1, fond=0.4, k=1.0)
    for k, (xb_, zb_) in enumerate(((LB + 0.34, -2.02), (LB + 0.82, -2.2), (LB + 1.3, -1.92))):       # trois civières immergées, pendues au portique
        at.boite('blanc', xb_ - 0.17, xb_ + 0.17, zb_, zb_ + 0.016, ym + 0.02, ym + 0.09, 0)
        at.boite('noir', xb_ - 0.12, xb_ + 0.13, zb_ + 0.016, zb_ + 0.04, ym + 0.03, ym + 0.08, 0)
        at.disque('noir', xb_ - 0.145, zb_ + 0.034, 0.018, ym + 0.03, ym + 0.08, 0, seg=12)
        for dx in (-0.15, 0.15):
            at.tube('tuyau', (xb_ + dx, ym + 0.05, zb_ + 0.016), (xb_ + dx, ym + 0.05, BAS - 0.1), 0.003, seg=5)
        K.point(xb_, zb_ - 0.1, force=0.35, y=ym - 0.04, rayon=0.1)
    at.boite('peinture', LB + 0.05, xr - 0.05, BAS - 0.11, BAS - 0.08, ym + 0.02, ym + 0.12, 0.3)
    K.brume(LB, xr, zl, zl + 0.16, k=0.7)
    at.boite('lueur-vive', xr - 0.06, xr - 0.045, -2.2, -1.9, ym + 0.02, ym + 0.04, 0)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # les quatre sphères d'oxygène, dans les aisselles de la croix
    for sx in (-1, 1):
        for sz in (-1, 1):
            xo2, zo2 = xc + sx * (TW + 0.42), sz * (HAUT + 0.42)
            at.dome('blanc', xo2, zo2, 0.34, ye - 0.02, 0.1 * sx, aplati=0.6)
            at.anneau('tuyau', xo2, zo2, 0.355, 0.335, ye - 0.06, ye - 0.02, 0, seg=56)
            at.boite('cyan', xo2 - 0.2, xo2 + 0.2, zo2 - 0.012, zo2 + 0.012, ye - 0.232, ye - 0.22, 0)
            at.boite('peinture', xo2 - 0.06, xo2 + 0.06, min(zo2 - sz * 0.33, sz * HAUT), max(zo2 - sz * 0.33, sz * HAUT), ye - 0.1, ye - 0.02, 0.4)
            at.tube('tuyau', (xo2 - sx * 0.3, ye - 0.06, zo2), (xc + sx * TW, ye - 0.06, zo2), 0.02, seg=8)
    # la croix, en grand, au sommet et sur le flanc droit
    for xx, zz, r in ((xc, TH + 0.42, 0.26), (XD + 0.36, 0.0, 0.3)):
        at.disque('blanc', xx, zz, r, ye - 0.06, ye - 0.02, 0.1, seg=48)
        at.boite('lueur-vive', xx - r * 0.18, xx + r * 0.18, zz - r * 0.62, zz + r * 0.62, ye - 0.068, ye - 0.06, 0)
        at.boite('lueur-vive', xx - r * 0.62, xx + r * 0.62, zz - r * 0.18, zz + r * 0.18, ye - 0.068, ye - 0.06, 0)
        K.point(xx, zz, force=0.25, y=ye - 0.3, rayon=0.1)
    at.boite('peinture', xc - 0.04, xc + 0.04, TH, TH + 0.2, ye - 0.06, ye - 0.01, 0.4)
    at.boite('peinture', XD - 0.02, XD + 0.1, -0.05, 0.05, ye - 0.06, ye - 0.01, 0.4)
    # à gauche : la navette sanitaire à quai, sur son col
    yc = ym - 0.4
    at.fut('peinture', XG - 0.22, XG + 0.02, 0.26, 0.3, yc, 0.0, seg=48)
    at.fut('cyan', XG - 0.13, XG - 0.118, 0.264, 0, yc, 0.0, seg=48)
    at.coussin('blanc', XG - 0.95, 0.0, 0.75, 0.3, 0.26, yc, 0.1)
    at.boite('cyan', XG - 1.45, XG - 0.45, 0.05, 0.075, yc - 0.262, yc - 0.25, 0)
    at.boite('lueur', XG - 1.5, XG - 1.25, 0.1, 0.17, yc - 0.262, yc - 0.2, 0)
    for xx, zz in ((XG - 0.95, 0.19),):
        at.boite('lueur-vive', xx - 0.02, xx + 0.02, zz - 0.07, zz + 0.07, yc - 0.262, yc - 0.2, 0)
        at.boite('lueur-vive', xx - 0.07, xx + 0.07, zz - 0.02, zz + 0.02, yc - 0.262, yc - 0.2, 0)
    for s in (-1, 1):
        at.boite('lame', XG - 1.2, XG - 0.7, s * 0.3 - 0.01, s * 0.3 + 0.01, yc - 0.2, yc + 0.2, 0.2)
    at.dome('ambre', XG - 1.72, 0.0, 0.014, yc - 0.1, 0)
    # sous la nef, les bouteilles de gaz médicaux ; au bas du transept, la vidange
    for k in range(4):
        for s in (-1, 1):
            xk = xc + s * (TW + 1.3 + 0.62 * k)
            if abs(xk - xc) < TW + 0.9:
                continue
            K.reservoir(xk - 0.26, xk + 0.26, BAS - 0.14, 0.085, mat=('blanc', 'peinture')[k % 2], y=ye - 0.12, cerces=2, berceaux=False)
            at.boite('peinture', xk - 0.02, xk + 0.02, BAS - 0.06, BAS + 0.0, ye - 0.14, ye - 0.08, 0.4)
    at.tube('tuyau', (xc + 0.2, ye - 0.06, -TH), (xc + 0.2, ye - 0.06, -TH - 0.22), 0.05, seg=14)
    at.volant(xc + 0.2, -TH - 0.12, 0.06, ye - 0.13)
    at.dome('ambre', xc - 0.5, -TH - 0.02, 0.014, ye - 0.04, 0)
    K.boite[0] = XG - 1.85
    K.boite[1] = XD + 0.75
    K.boite[2] = -TH - 0.3
    K.boite[3] = TH + 0.75
    K.termine()


BIOMES['infirmerie']['module'] = infi_module
BIOMES['infirmerie']['coupe'] = True


# ============================================================ SALLE DES TURBINES
# la halle. Elle remplace le réacteur (« mets autre chose à la place du
# réacteur », le concepteur, 01/12) : plus d'enceinte ni de cuve, la vapeur
# arrive de la chaufferie voisine. Une grande voûte, et dessous UNE machine
# qui tient toute la longueur — la ligne d'arbre, ouverte en coupe : ses roues
# d'aubes de plus en plus grandes à mesure que la vapeur se détend, du rouge
# de l'admission au gris de l'échappement. Deux tours la refroidissent.


def tour_refroidissement(xt, z0, z1, base, col, haut, n=14):
    """le contour d'un hyperboloïde, de gauche à droite par le sommet"""
    def demi(t):
        return col + (base - col) * (1 - t / 0.68) ** 2 if t < 0.68 else col + (haut - col) * ((t - 0.68) / 0.32) ** 2
    g = [(xt - demi(j / n), z0 + (z1 - z0) * j / n) for j in range(n + 1)]
    return g + [(2 * xt - x, z) for x, z in reversed(g)], demi


def corps_coupe(K, x0, x1, z, r0, r1, etages, chaud, double=False):
    """un corps de turbine OUVERT EN COUPE : les deux demi-carters, la veine
    qui s'évase de r0 à r1 (double : du milieu vers les deux bouts), et dedans
    une roue d'aubes par étage, son redresseur derrière. chaud, de 0 à 1 : ce
    que la vapeur garde de rouge."""
    at, ym = K.at, K.ym
    y = ym + 0.07

    def rayon(t):
        return r0 + (r1 - r0) * (abs(2 * t - 1) if double else t)
    n = 12
    haut = [(x0 + (x1 - x0) * j / n, rayon(j / n)) for j in range(n + 1)]
    for s in (-1, 1):                                        # les demi-carters : une coquille épaisse, son plan de joint
        coque = [(x, z + s * (r + 0.015)) for x, r in haut] + [(x, z + s * (r + 0.07)) for x, r in reversed(haut)]
        at.prisme('peinture', coque if s > 0 else coque[::-1], y - 0.02, y + 0.1, 0.2 * s)
        for x, r in haut[1:-1:2]:
            at.dome('rivet', x, z + s * (r + 0.043), 0.007, y - 0.02, 0.2)
    veine = [(x, z + r + 0.015) for x, r in haut] + [(x, z - r - 0.015) for x, r in reversed(haut)]
    at.prisme('noir', veine[::-1], y + 0.06, y + 0.1, 0)
    if chaud > 0.05:
        voile(K.P, K.mats['halo'], x0, x1, z - max(r0, r1), z + max(r0, r1), y + 0.058, lambda u, v: chaud * (1 - 0.7 * (abs(2 * u - 1) if double else u)) * max(0.0, 1 - abs(2 * v - 1) ** 2), nu=10, nv=8, nom='halo')
    for x in (x0, x1):
        r = rayon(0.0 if x == x0 else 1.0)
        at.boite('peinture', x - 0.035, x + 0.035, z - r - 0.07, z + r + 0.07, y - 0.03, y + 0.1, 0.4)
    for k in range(etages):
        t = (k + 0.5) / etages
        x, r = x0 + (x1 - x0) * t, rayon(t) - 0.004
        pas = (x1 - x0) / etages
        at.boite('tuyau', x + pas * 0.2, x + pas * 0.2 + 0.008, z - r, z + r, y + 0.03, y + 0.05, 0)            # le redresseur, fixe
        at.boite('lame', x - pas * 0.2 - 0.01, x - pas * 0.2 + 0.006, z - r + 0.012, z + r - 0.012, y + 0.0, y + 0.03, 0.3 * (k % 3 - 1))   # la roue
        at.boite('inox', x - pas * 0.2 - 0.016, x - pas * 0.2 + 0.012, z - r * 0.42, z + r * 0.42, y - 0.008, y + 0.03, 0)   # son disque
    K.fut_h('inox', x0 - 0.12, x1 + 0.12, z, 0.036, y - 0.0, 0.036)
    return y


def palier(K, x, z, zsol):
    """un palier entre deux corps : le chapeau, le socle, le voyant"""
    at, y = K.at, K.ym + 0.05
    at.boite('peinture', x - 0.06, x + 0.06, zsol, z - 0.04, y, y + 0.14, 0.4)
    at.cylindre('peinture', x, z, 0.075, y - 0.02, y + 0.12, 0.2, seg=24)
    at.cylindre('tuyau', x, z, 0.04, y - 0.03, y - 0.02, 0, seg=16)
    at.boulons(x, z, 0.058, 6, y - 0.021, 0.006)
    at.boite('ambre', x - 0.012, x + 0.012, zsol + 0.03, zsol + 0.042, y - 0.004, y, 0)


def turb_module(K):
    at, mats, P, rng = K.at, K.mats, K.P, K.rng
    K.ym = -0.2
    K.watt = 5.4
    ym = K.ym
    n = 6
    XA, XB, BAS, HAUT = -1.05, rang(n - 1) + 1.05, -1.3, 1.3
    XG, XD = XA - 0.3, XB + 0.35
    VA, VB, VH = 0.0, 4.45, 1.05                              # la voûte : d'où à où, sa flèche
    xv, vw = (VA + VB) / 2, (VB - VA) / 2
    tours = [(rang(3) + 1.15, 0.62, 0.36, 0.46), (rang(4) + 1.35, 0.62, 0.36, 0.46)]
    ZT = 3.05
    FA, FB_ = 0.8, 5.7                                        # la fosse des condenseurs
    c = [(XG, -1.0), (XG, 1.0), (XA, HAUT), (VA, HAUT)]
    c += [(xv - vw * math.cos(math.radians(a)), HAUT + VH * math.sin(math.radians(a))) for a in range(6, 180, 6)]
    c += [(VB, HAUT)]
    profils = []
    for xt, base, col, haut in tours:
        pts, demi = tour_refroidissement(xt, HAUT, ZT, base, col, haut)
        c += pts
        profils.append(demi)
    c += [(XB, HAUT), (XD, HAUT - 0.35), (XD, BAS + 0.35), (XB, BAS),
          (FB_, BAS), (FB_, -1.78), (FB_ - 0.2, -1.98), (FA + 0.2, -1.98), (FA, -1.78), (FA, BAS), (XA, BAS)]
    K.mur(c, plein=True, nervures=0.45)
    K.ossature(c, demi=0.06)
    y0 = ym + 0.07
    ambre = (1.0, 0.62, 0.3)

    def voute(x):                                              # la hauteur de la voûte à cet x
        return HAUT + VH * math.sqrt(max(0.0, 1 - ((x - xv) / vw) ** 2)) if VA < x < VB else HAUT

    # ---------------------------------------------------- LA LIGNE D'ARBRE
    ZM = 0.1                                                   # le plancher des machines
    K.pont(XG, XD, ZM, ep=0.022)
    zt = ZM + 0.56
    corps = [                                                  # x0, x1, r0, r1, étages, chaud, double flux
        (0.35, 0.95, 0.1, 0.2, 6, 1.0, False),                # haute pression
        (1.2, 2.0, 0.14, 0.3, 7, 0.7, False),                 # moyenne pression
        (2.3, 3.3, 0.16, 0.42, 10, 0.35, True),               # deux corps basse pression, à double flux
        (3.55, 4.55, 0.16, 0.42, 10, 0.15, True),
    ]
    for x0, x1, r0, r1, et, ch, dbl in corps:
        corps_coupe(K, x0, x1, zt, r0, r1, et, ch, dbl)
        for x in (x0 + 0.1, x1 - 0.1):                         # les chaises du corps
            at.boite('peinture', x - 0.05, x + 0.05, ZM, zt - r1 - 0.06, y0 + 0.02, y0 + 0.12, 0.5)
    for x in (0.18, 1.08, 2.15, 3.42, 4.72, 5.72):
        palier(K, x, zt, ZM)
    # l'alternateur, son excitatrice ; les barres qui descendent au poste
    yg = K.cuve_h(4.86, 5.6, zt, 0.25, mat='blanc', ry=0.15, cerces=0.25, bombe=0.2, givre=False, berceaux=True)
    for k in range(5):
        at.boite('noir', 4.98 + k * 0.11, 5.04 + k * 0.11, zt - 0.08, zt + 0.08, yg - 0.156, yg - 0.15, 0)
    at.boite('cuivre', 5.05, 5.4, zt + 0.25, zt + 0.32, yg - 0.06, yg + 0.04, 0)
    at.boite('peinture', 5.82, 6.02, zt - 0.11, zt + 0.11, yg - 0.1, yg + 0.06, 0.4)
    at.fut('tuyau', 4.6, 5.85, 0.036, 0, yg, zt, seg=14)
    for k in range(3):
        at.boite('cuivre', 5.12 + k * 0.1, 5.15 + k * 0.1, -0.6, ZM, ym + 0.1, ym + 0.12, 0)
    # l'admission : deux lignes de vapeur vive venues de la chaufferie, leurs vannes, la descente sur le corps HP
    for k, z in enumerate((1.02, 0.84)):
        xf = 0.5 + 0.2 * k
        at.fut('inox', XG + 0.05, xf, 0.045, 0, ym + 0.07, z, seg=16)
        at.tube('inox', (xf, ym + 0.07, z), (xf, ym + 0.07, zt + 0.2), 0.045, seg=16)
        at.tube('tuyau', (xf, ym + 0.07, zt + 0.2), (xf, ym + 0.07, zt + 0.23), 0.06, seg=16)
        vanne_maitresse(at, XA + 0.45 + 0.42 * k, z, 0.045, ym + 0.07, volant=0.06)
        cadran(at, XA + 0.2 + 0.42 * k, z + 0.12, 0.035, ym + 0.14, 0.75 - 0.1 * k)
    K.point(0.65, zt, force=0.7, y=ym - 0.08, teinte=ambre, rayon=0.12)
    K.point(1.6, zt, force=0.4, y=ym - 0.08, teinte=ambre, rayon=0.12)
    # les trois traversées : du corps moyen aux deux corps bas, par-dessus
    at.balaye('blanc', [(1.6, ym + 0.1, zt + 0.3), (1.6, ym + 0.1, zt + 0.72), (1.8, ym + 0.1, zt + 0.86), (3.85, ym + 0.1, zt + 0.86), (4.05, ym + 0.1, zt + 0.72), (4.05, ym + 0.1, zt + 0.5)], r=0.075, seg=16)
    at.tube('blanc', (2.8, ym + 0.1, zt + 0.86), (2.8, ym + 0.1, zt + 0.5), 0.075, seg=16)
    for x in (1.6, 2.8, 4.05):
        at.tube('tuyau', (x, ym + 0.1, zt + 0.5), (x, ym + 0.1, zt + 0.53), 0.095, seg=16)
    for x in (2.2, 3.4):
        at.tube('tuyau', (x, ym + 0.1, zt + 0.86), (x + 0.03, ym + 0.1, zt + 0.86), 0.09, seg=16)

    # -------------------------------------------------- SOUS LA VOÛTE
    # le pont roulant : sa poutre, son chariot, une roue de rechange au crochet
    zp = HAUT + 0.42
    xa_, xb_ = xv - vw * 0.86, xv + vw * 0.86
    at.boite('peinture', xa_, xb_, zp, zp + 0.1, ym + 0.02, ym + 0.12, 0.4)
    at.boite('tuyau', xa_, xb_, zp - 0.012, zp, ym + 0.01, ym + 0.13, 0)
    for k in range(int((xb_ - xa_) / 0.12)):
        at.dome('rivet', xa_ + 0.06 + k * 0.12, zp + 0.05, 0.008, ym + 0.02, 0.2)
    xc_ = 3.05
    at.boite('peinture', xc_ - 0.18, xc_ + 0.18, zp - 0.1, zp - 0.012, ym + 0.0, ym + 0.13, 0.2)
    for dx in (-0.06, 0.06):
        at.tube('noir', (xc_ + dx, ym + 0.06, zp - 0.1), (xc_ + dx, ym + 0.06, zp - 0.26), 0.004, seg=5)
    at.boite('tuyau', xc_ - 0.08, xc_ + 0.08, zp - 0.29, zp - 0.26, ym + 0.04, ym + 0.08, 0)
    K.lampes(xa_ + 0.1, xb_ - 0.1, zp - 0.012, pas=0.7, part=0.3, force=2.0)
    for x in (0.7, 1.5, 2.225, 2.95, 3.75):                    # les rampes de la voûte, les extracteurs au faîte
        K.lampe(x - 0.14, x + 0.14, voute(x) - 0.1, force=1.5)
    for k, x in enumerate((1.75, 2.7)):
        cryo_ventilo(K, x, voute(x) - 0.3, 0.12, k)
    K.chemin(xa_ + 0.1, xb_ - 0.1, zp + 0.16, n=4)
    # les deux bouts du plancher des machines : la galerie des vannes à gauche, la commande à droite
    K.garde(XG + 0.05, 0.1, ZM, h=0.07)
    K.cloison(6.15, ZM, HAUT, demi=0.016)
    for j in range(3):
        for k in range(7):
            xe = 6.3 + k * 0.2
            ecran(at, xe, xe + 0.17, ZM + 0.42 + j * 0.16, ZM + 0.55 + j * 0.16, ym + 0.1, k + 7 * j, ('onde', 'ecg', 'plat')[(k + j) % 3])
    for k in range(4):
        K.pupitre(6.45 + k * 0.36, ZM, 20 + k, w=0.26, h=0.2, forme=('ecg', 'onde')[k % 2])
    K.lampes(6.2, XB - 0.05, HAUT - 0.03, pas=0.5, force=1.4)
    K.lampes(XG + 0.1, VA, HAUT - 0.03, pas=0.5, force=1.4)

    # ----------------------------------------------- SOUS LE PLANCHER
    K.pont(XG, FA, -0.62)
    K.pont(FB_, XD, -0.62)
    K.lampes(XG + 0.05, XD - 0.2, ZM - 0.022, pas=0.6, part=0.3, force=1.3)
    K.lampes(XG + 0.05, FA - 0.05, -0.636, pas=0.4, force=1.0)
    K.lampes(FB_ + 0.05, XD - 0.2, -0.636, pas=0.45, force=1.0)
    # la fosse : l'eau du puits chaud, les deux condenseurs pendus sous les corps bas
    at.boite('eau', FA + 0.02, FB_ - 0.02, -1.98, -1.72, ym + 0.05, 0.0, 0)
    K.surface(FA + 0.02, FB_ - 0.02, -1.72, ym + 0.05, fond=0.2)
    K.point(xv, -1.6, force=0.5, y=ym - 0.06, teinte=ambre, rayon=0.2)
    for k, (x0, x1) in enumerate(((2.3, 3.3), (3.55, 4.55))):
        at.prisme('peinture', [(x0 + 0.1, ZM - 0.02), (x1 - 0.1, ZM - 0.02), (x1, -0.3), (x0, -0.3)][::-1], ym + 0.05, 0.0, 0.2)   # la hotte d'échappement
        at.boite('peinture', x0, x1, -1.58, -0.3, ym + 0.04, 0.0, 0.3 * k)
        at.boite('noir', x0 + 0.06, x1 - 0.06, -1.5, -0.42, ym + 0.036, ym + 0.04, 0)
        for i in range(14):
            for j in range(17):
                at.dome('inox', x0 + 0.11 + i * 0.06, -1.44 + j * 0.06, 0.012, ym + 0.036, 0.1 * ((i + j) % 3), aplati=0.6)
        for dx in (0.25, 0.75):
            at.tube('peinture', (x0 + dx, ym + 0.1, -1.58), (x0 + dx, ym + 0.1, -1.76), 0.05, seg=14)
        for s, x in ((-1, x0), (1, x1)):                       # les boîtes à eau, de part et d'autre
            at.boite('blanc', min(x, x + s * 0.09), max(x, x + s * 0.09), -1.4, -0.5, ym + 0.05, ym + 0.14, 0.1)
    at.fut('tuyau', 3.39, 3.46, 0.1, 0, ym + 0.1, -0.95, seg=20)
    # sous les corps haute et moyenne pression : les réchauffeurs couchés, les pompes alimentaires
    for k, (z, m) in enumerate(((-0.25, 'inox'), (-0.62, 'blanc'), (-0.99, 'inox'))):
        K.cuve_h(1.0 + 0.1 * (k % 2), 2.05, z, 0.11, mat=m, ry=0.09, cerces=0.26, givre=False, berceaux=k == 2)
        at.tube('tuyau', (1.06 + 0.1 * (k % 2), ym + 0.14, z), (0.92, ym + 0.14, z), 0.02, seg=10)
    at.tube('tuyau', (0.92, ym + 0.14, -1.05), (0.92, ym + 0.14, ZM - 0.03), 0.024, seg=10)
    for k in range(3):
        volute(at, 1.1 + 0.4 * k, -1.52, y0, 0.085, var=0.2 * (k - 1))
        at.boite('peinture', 0.98 + 0.4 * k, 1.22 + 0.4 * k, -1.7, -1.63, y0 - 0.04, y0 + 0.06, 0.5)
    # sous l'alternateur : le poste — les cellules, le jeu de barres
    x, k = 4.7, 0
    while x < FB_ - 0.2:
        K.armoire(x, x + 0.16, -1.62, -1.1 + 0.06 * (k % 2), mat=('blanc', 'peinture')[k % 2])
        x += 0.175
        k += 1
    at.boite('cuivre', 4.7, FB_ - 0.1, -0.62, -0.6, ym + 0.08, ym + 0.14, 0)
    at.boite('peinture', 4.66, FB_ - 0.05, -1.7, -1.62, y0 - 0.04, y0 + 0.08, 0.4)
    # à gauche : la caisse à huile, ses pompes, les armoires ; à droite : les batteries, le relayage
    K.cuve_h(XA + 0.1, FA - 0.2, -0.3, 0.14, mat='peinture', ry=0.11, cerces=0.3, givre=False)
    for k in range(5):
        K.armoire(XA + 0.08 + k * 0.3, XA + 0.34 + k * 0.3, BAS, BAS + 0.4 + 0.07 * (k % 2), mat=('peinture', 'blanc')[k % 3 == 1])
    pompe(at, XG + 0.18, -0.604, y0, 1.0)
    K.echelle(XG + 0.16, BAS, ZM)
    for k in range(9):
        xa = FB_ + 0.1 + k * 0.24
        K.armoire(xa, xa + 0.2, -0.604, -0.2 + 0.05 * (k % 2), mat=('blanc', 'peinture')[k % 2])
        at.boite('peinture', xa, xa + 0.2, BAS, BAS + 0.2, y0 - 0.02, y0 + 0.08, 0.3 * (k % 3 - 1))
        at.boite('ambre' if k == 6 else 'lueur', xa + 0.03, xa + 0.17, BAS + 0.15, BAS + 0.165, y0 - 0.026, y0 - 0.02, 0)
    K.echelle(XD - 0.16, BAS, ZM)

    # ------------------------- LES DEUX TOURS : le ruissellement, vu en coupe
    for i, ((xt, base, col, haut), demi) in enumerate(zip(tours, profils)):
        at.boite('eau', xt - base + 0.05, xt + base - 0.05, HAUT, HAUT + 0.1, ym + 0.05, 0.0, 0)        # le bassin froid
        K.surface(xt - base + 0.05, xt + base - 0.05, HAUT + 0.1, ym + 0.05, fond=0.08)
        for j in range(3):                                                                              # le garnissage : trois nappes de lattes
            z = HAUT + 0.3 + j * 0.07
            w = demi((z - HAUT) / (ZT - HAUT)) - 0.07
            for k in range(int(2 * w / 0.035)):
                x = xt - w + (k + 0.5) * 0.035
                at.boite('lame', x - 0.005, x + 0.005, z - 0.025, z + 0.025, ym + 0.03, ym + 0.1, 0.2 * (k % 2))
        zr = HAUT + 0.56
        wr = demi((zr - HAUT) / (ZT - HAUT)) - 0.07
        at.fut('tuyau', xt - wr, xt + wr, 0.018, 0, ym + 0.06, zr, seg=10)                              # la rampe d'arrosage
        for k in range(int(2 * wr / 0.09)):
            x = xt - wr + (k + 0.5) * 0.09
            at.tube('tuyau', (x, ym + 0.06, zr), (x, ym + 0.06, zr - 0.03), 0.008, seg=6)
            at.tube('lueur', (x, ym + 0.06, zr - 0.03), (x, ym + 0.06, zr - 0.1), 0.012, seg=6, r2=0.002)
        for k in range(26):
            at.dome('lueur-vive', xt + rng.uniform(-base + 0.1, base - 0.1), rng.uniform(HAUT + 0.12, HAUT + 0.26), 0.004, ym + 0.04, 0, aplati=1.0)
        # la vapeur : elle monte par le col, sort en panache
        voile(P, mats['brume'], xt - base, xt + base, HAUT + 0.6, ZT, ym + 0.02, lambda u, v: 0.9 * (0.35 + 0.65 * v) * max(0.0, 1 - abs(2 * u - 1) ** 2 * 2.2), nu=16, nv=16, nom='brume')
        voile(P, mats['brume'], xt - 0.6, xt + 0.9, ZT - 0.05, ZT + 0.85, ym - 0.12, lambda u, v: 1.0 * (1 - v) ** 1.1 * max(0.0, 1 - abs(u - 0.4 - 0.2 * v) * (3.4 - 1.6 * v)), nu=18, nv=18, nom='brume')
        K.lampe(xt - 0.15, xt + 0.15, HAUT + 0.9, force=0.9)
        at.tube('peinture', (xt, ym + 0.1, HAUT - 0.3), (xt, ym + 0.1, HAUT + 0.02), 0.06, seg=14)      # le retour d'eau froide
        for a in range(8):                                                                               # les cerces du voile
            z = HAUT + (ZT - HAUT) * (a + 0.5) / 8
            w = demi((z - HAUT) / (ZT - HAUT))
            at.boite('peinture', xt - w + 0.03, xt - w + 0.07, z - 0.008, z + 0.008, ym + 0.02, ym + 0.05, 0.4)
            at.boite('peinture', xt + w - 0.07, xt + w - 0.03, z - 0.008, z + 0.008, ym + 0.02, ym + 0.05, 0.4)

    # ============================================================== DEHORS
    ye = ym - 0.1
    # au faîte de la voûte : le lanterneau, ses ventelles
    at.boite('peinture', xv - 0.7, xv + 0.7, HAUT + VH + 0.02, HAUT + VH + 0.2, ye - 0.14, ye, 0.3)
    for k in range(12):
        at.boite('lame', xv - 0.64 + k * 0.11, xv - 0.56 + k * 0.11, HAUT + VH + 0.05, HAUT + VH + 0.17, ye - 0.15, ye - 0.14, 0.2 * (k % 2))
    at.boite('tuyau', xv - 0.76, xv + 0.76, HAUT + VH + 0.2, HAUT + VH + 0.225, ye - 0.16, ye + 0.02, 0)
    # à gauche, sur le toit : les trois soupapes et leurs silencieux, de plus en plus hauts
    for k in range(3):
        xs_ = XA + 0.2 + k * 0.28
        h = 0.5 + 0.3 * k
        at.tube('inox', (xs_, ye - 0.06, HAUT + 0.02), (xs_, ye - 0.06, HAUT + h), 0.035, seg=12)
        at.tube('peinture', (xs_, ye - 0.06, HAUT + h), (xs_, ye - 0.06, HAUT + h + 0.3), 0.07, seg=16)
        at.tube('tuyau', (xs_, ye - 0.06, HAUT + h + 0.3), (xs_, ye - 0.06, HAUT + h + 0.33), 0.08, seg=16)
        voile(P, mats['brume'], xs_ - 0.2, xs_ + 0.3, HAUT + h + 0.3, HAUT + h + 0.75, ye - 0.1, lambda u, v: 0.6 * (1 - v) * max(0.0, 1 - abs(u - 0.45) * 3.5), nu=10, nv=10, nom='brume')
    at.dome('ambre', XA + 0.76, HAUT + 1.45, 0.016, ye - 0.06, 0)
    # l'arrivée de vapeur, par le bout gauche : deux brides, leur calorifuge
    for k, z in enumerate((1.02, 0.84)):
        at.fut('blanc', XG - 0.4, XG + 0.02, 0.07, 0.1, ym - 0.2, z - 0.06 * k, seg=24)
        at.fut('tuyau', XG - 0.46, XG - 0.4, 0.095, 0, ym - 0.2, z - 0.06 * k, seg=24)
    # sous la coque : le rejet de la fosse, trois ballons ; au bout, le poste de transformation
    at.tube('tuyau', (FB_ - 0.5, ye - 0.06, -1.98), (FB_ - 0.5, ye - 0.06, -2.2), 0.06, seg=14)
    at.volant(FB_ - 0.5, -2.1, 0.06, ye - 0.14)
    for k in range(3):
        xb = FB_ + 0.2 + k * 0.7
        K.reservoir(xb, xb + 0.5, BAS - 0.2, 0.12, y=ye - 0.14, berceaux=False)
        for dx in (0.1, 0.4):
            at.tube('tuyau', (xb + dx, ye - 0.14, BAS - 0.09), (xb + dx, ye - 0.14, BAS + 0.02), 0.01, seg=8)
    K.reservoir(XA + 0.1, FA - 0.15, BAS - 0.22, 0.14, y=ye - 0.16, berceaux=False)
    for k in range(6):
        z = -0.5 + k * 0.2
        at.boite('lame', XD + 0.02, XD + 0.3, z - 0.07, z + 0.07, ye - 0.12, ye, 0.2 * (k % 2))
    K.boite[0] = XG - 0.6
    K.boite[1] = XD + 0.4
    K.boite[2] = -2.4
    K.boite[3] = ZT + 0.95
    K.termine()


BIOMES['turbines']['module'] = turb_module
BIOMES['turbines']['coupe'] = True
