"""LE MODULE ENTIER D'UN BIOME, D'UNE PIÈCE (assets-ia §40).

Le premier jet (01/12) livrait à chaque biome les douze pièces de coque de la
chaufferie, que le moteur assemble : montés, les biomes avaient tous la même
coque, les mêmes équipements aux mêmes places — « on voit que c'est organisé
pareil, et bien trop simple, il y a juste 2/3 éléments » (le concepteur). La
serre du jeu, elle, a sa silhouette et son décor à elle.

Ici, un biome se compose EN ENTIER dans Blender : son contour (ses tours, ses
puisards, ses dômes), le mur de tôle dedans, et tout ce qu'on y range, posé
à la main. Les pièces du premier jet servent de vocabulaire : on les
instancie où l'on veut, à l'échelle qu'on veut.

L'unité reste la largeur de salle (une salle = 167,4 unités du monde de la
carte). La grille de la mini-carte s'y pose : un rang tous les 1,35, une voie
toutes les 0,858 (render/module2d.ts : PAS_RANG, pasVoie) ; le rang 0 est en
x = 0, la voie du milieu en z = 0.
"""
PAS_R, PAS_V = 1.35, 0.858
CAISSON_L, CAISSON_H = 128 / 167.4, 94 / 167.4
PXM = 320          # pixels par salle : la coque du jeu se peint à 360
Y_MASQUE = -0.05   # devant la tôle, derrière l'ossature


def rang(r):
    return r * PAS_R


def voie(v):
    return (1 - v) * PAS_V


def arc2(cx, cz, R, a0, a1, n=24):
    return [(cx + R * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cz + R * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]


def mat_masque():
    """ce qui est hors du contour : un trou dans l'image (le mur est un pavage
    de carreaux entiers, on ne le découpe pas — on le cache)"""
    m = bpy.data.materials.new('masque')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    h = nt.nodes.new('ShaderNodeHoldout')
    nt.links.new(h.outputs[0], o.inputs['Surface'])
    return m


def source(sc, nom):
    """une pièce du premier jet devient un motif à instancier"""
    P = bpy.data.collections['piece-' + nom]
    C = bpy.data.collections.new('src-' + nom)
    for o in P.objects:
        C.objects.link(o)
    for c in P.children:
        C.children.link(c)
    sc.collection.children.unlink(P)
    PIECES.pop(nom, None)
    return C


def baie_libre(at, P, mats, W, H, remplit, travees=3, profondeur=0.085, givre=None, verre=True, m=0.04):
    """la grande baie, à la taille qu'on veut (demi-largeur W, demi-hauteur H)"""
    cadre(at, -W, W, -H, H, -0.035, 0.1, m)
    rivets(at, -W, W, -H, H, -0.035, 0.1, retrait=0.012, pas=0.05, r=0.0042)
    at.boite('fond', -W + m, W - m, -H + m, H - m, profondeur, profondeur + 0.02, 0)
    for z in (-H + m, H - m):
        at.boite('peinture', -W + m, W - m, z - 0.004, z + 0.004, -0.03, profondeur, -0.4)
    for x in (-W + m, W - m):
        at.boite('peinture', x - 0.004, x + 0.004, -H + m, H - m, -0.03, profondeur, -0.4)
    lt = (2 * (W - m) - (travees - 1) * 0.032) / travees
    for i in range(travees):
        xa = -W + m + i * (lt + 0.032)
        xb = xa + lt
        if i:
            at.boite('peinture', xa - 0.032, xa, -H + m, H - m, -0.03, 0.0, 0.4)
        remplit(at, P, mats, xa, xb, -H + m, H - m, i, profondeur)
        voyant(at, (xa + xb) / 2, H - m / 2, -0.035)
        if verre:
            vitre(P, mats, xa, xb, -H + m, H - m, -0.012, givre=givre)
    for sx in (-1, 1):
        for sz in (-1, 1):
            cx, cz = sx * (W - 0.03), sz * (H - 0.03)
            at.boite('peinture', cx - 0.03, cx + 0.03, cz - 0.03, cz + 0.03, -0.043, -0.03, 0.6)
            at.cylindre('peinture', cx, cz, 0.009, -0.049, -0.043, 0.6, seg=6)


def bande_fenetres(at, P, mats, W, fenetre, n):
    """une bande de petites fenêtres entre montants (celles du rebord du
    premier jet), de demi-largeur W"""
    h0, h1 = -0.054, 0.054
    for a, b in ((h1, h1 + 0.024), (h0 - 0.024, h0)):
        at.boite('peinture', -W, W, a, b, -0.03, 0.0, 0.2)
    at.boite('fond', -W, W, h0, h1, 0.05, 0.054, 0)
    pas = 2 * W / n
    for i in range(n + 1):
        x = -W + i * pas
        at.boite('peinture', x - 0.03, x + 0.03, h0 - 0.024, h1 + 0.024, -0.034, 0.0, 0.4)
        at.dome('rivet', x, h1 + 0.012, 0.005, -0.034, 0.2)
        at.dome('rivet', x, h0 - 0.012, 0.005, -0.034, 0.2)
    for i in range(n):
        fenetre(at, P, mats, -W + i * pas + 0.03, -W + (i + 1) * pas - 0.03, h0, h1, (0, 1, 2, 4)[i % 4])


class Module:
    """l'établi d'un module : le contour, le mur, l'ossature, et de quoi poser"""

    def __init__(self, sc, mats, spec, src):
        self.sc, self.mats, self.spec, self.src = sc, mats, spec, src
        self.P = parent(sc, 'module')
        self.at = Atelier()
        self.at.givre = 'givre' in mats        # hors de la rangée froide, rien ne givre (bouteille)
        self.n = 0
        # le plan du masque : derrière lui, tout est rogné au contour ; une coupe
        # le recule vers la caméra pour loger ses étages dans l'épaisseur
        self.ym = Y_MASQUE
        self.rng = random.Random(spec.get('graine', 0) + 7)
        sombre, clair = spec['lueur']
        self.teinte = tuple(lin(clair)[:3])
        self.watt = 1.0
        self.recul = {'baie': -(spec['baie'].get('profondeur', 0.06) + 0.022), 'baie-2': -0.022, 'colonne': -0.022,
                      'trappe': -0.022, 'machinerie': -0.002}

    def inst(self, nom, x, z, s=1.0, rot=0.0, y=None, miroir=False):
        """pose une pièce : s son échelle, rot en degrés dans le plan du mur"""
        e = bpy.data.objects.new(f'pose-{nom}-{self.n}', None)
        self.n += 1
        e.instance_type = 'COLLECTION'
        e.instance_collection = self.src[nom]
        r = self.recul.get(nom, -0.022) if y is None else y
        e.location = (x, r * s, z)
        e.scale = (-s if miroir else s, s, s)
        e.rotation_euler = (0, math.radians(rot), 0)
        self.P.objects.link(e)
        return e

    def fab(self, nom, f, recul=-0.022):
        """fabrique un motif à soi : f(at, C) le bâtit autour de l'origine"""
        C = bpy.data.collections.new('src-' + nom)
        at = Atelier()
        f(at, C)
        at.objets(C, self.mats, dict(BISEAU, peinture=0.004), True, nom)
        self.src[nom] = C
        self.recul[nom] = recul
        return nom

    def baie(self, nom, x, z, W, H, remplit, travees=3, profondeur=0.085, s=1.0, rot=0.0, **kw):
        if nom not in self.src:
            self.fab(nom, lambda at, C: baie_libre(at, C, self.mats, W, H, remplit, travees, profondeur, **kw), -(profondeur + 0.022))
        return self.inst(nom, x, z, s, rot)

    def fenetres(self, nom, x, z, W, fenetre, n, s=1.0, rot=0.0):
        if nom not in self.src:
            self.fab(nom, lambda at, C: bande_fenetres(at, C, self.mats, W, fenetre, n), -0.06)
        return self.inst(nom, x, z, s, rot)

    # ------------------------------------------------------------ la coque
    def mur(self, contour, plein=False, nervures=0.3375):
        xs, zs = [p[0] for p in contour], [p[1] for p in contour]
        x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
        self.at.boite('fond', x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5, FOND_Y + 0.004, FOND_Y + 0.012, 0)
        if plein or 'tole' not in self.src:
            # la paroi du fond d'une coupe : unie, nervurée — ce qui se lit est
            # ce qu'on range devant, pas ses panneaux
            self.at.boite('peinture', x0, x1, z0, z1, -0.004, FOND_Y, 0)
            if nervures:
                x = math.ceil(x0 / nervures) * nervures
                while x < x1:
                    self.at.boite('peinture', x - 0.007, x + 0.007, z0, z1, -0.016, -0.004, 0.5)
                    x += nervures
        else:
            for ix in range(math.floor(x0), math.ceil(x1)):
                for iz in range(math.floor(z0), math.ceil(z1)):
                    nom = ('tole', 'tole-2', 'tole', 'tole-machines', 'tole-2')[(ix * 3 + iz * 5) % 5]
                    self.inst(nom, ix, iz, y=0.0)
        # le masque : un grand rectangle troué au contour
        bm = bmesh.new()

        def boucle(pts):
            vs = [bm.verts.new((x, self.ym, z)) for x, z in pts]
            return [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
        e = boucle([(x0 - 1.5, z0 - 1.5), (x1 + 1.5, z0 - 1.5), (x1 + 1.5, z1 + 1.5), (x0 - 1.5, z1 + 1.5)]) + boucle(contour)
        bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=e)
        me = bpy.data.meshes.new('masque')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(self.mats['masque'])
        ob = bpy.data.objects.new('masque', me)
        ob.visible_shadow = False
        self.P.objects.link(ob)
        self.boite = [x0, x1, z0, z1]

    def ossature(self, contour, demi=0.05, yf=None, pas=0.16):
        """la poutre de coque le long du contour, rivetée, un gousset à chaque angle franc"""
        at = self.at
        yf = self.ym - 0.08 if yf is None else yf
        n = len(contour)
        couru = pas / 2
        for i in range(n):
            (ax, az), (bx, bz) = contour[i], contour[(i + 1) % n]
            L = math.hypot(bx - ax, bz - az)
            if L < 1e-6:
                continue
            ux, uz = (bx - ax) / L, (bz - az) / L
            px, pz = -uz * demi, ux * demi
            ex, ez = ux * demi * 0.6, uz * demi * 0.6
            at.prisme('peinture', [(ax - ex + px, az - ez + pz), (bx + ex + px, bz + ez + pz), (bx + ex - px, bz + ez - pz), (ax - ex - px, az - ez - pz)], yf, self.ym, 0.3 * ((i % 3) - 1))
            # les rivets au pas COURU : un arc en vingt segments courts en
            # posait un par segment, serrés comme une fermeture éclair
            d = couru
            while d < L:
                at.dome('rivet', ax + ux * d, az + uz * d, 0.0085, yf, 0.2)
                d += pas
            couru = d - L
            (cx, cz) = contour[(i + 2) % n]
            L2 = math.hypot(cx - bx, cz - bz)
            if L2 > 1e-6 and L > 0.25 and L2 > 0.25:
                cosa = ux * (cx - bx) / L2 + uz * (cz - bz) / L2
                if cosa < 0.8:
                    at.boite('peinture', bx - 0.08, bx + 0.08, bz - 0.08, bz + 0.08, yf - 0.014, self.ym, 0.6)
                    at.cylindre('peinture', bx, bz, 0.032, yf - 0.026, yf - 0.014, 0.6, seg=6)
                    at.dome('ambre', bx, bz, 0.014, yf - 0.026, 0)

    # ------------------------------------------- la coupe : étages et cloisons
    def pont(self, x0, x1, z, ep=0.016, var=0.2):
        """un plancher vu par la tranche : rogné au contour par le masque"""
        self.at.boite('peinture', x0, x1, z - ep, z, self.ym + 0.012, 0.03, var)
        self.at.boite('tuyau', x0, x1, z - ep * 0.75, z - ep * 0.25, self.ym + 0.008, self.ym + 0.012, 0)

    def cloison(self, x, z0, z1, demi=0.02, var=0.5):
        at = self.at
        at.boite('peinture', x - demi, x + demi, z0, z1, self.ym + 0.008, 0.03, var)
        k = max(1, round((z1 - z0) / 0.145))
        for j in range(k):
            at.dome('rivet', x, z0 + (j + 0.5) * (z1 - z0) / k, 0.006, self.ym + 0.008, 0.2)

    def echelle(self, x, z0, z1, w=0.05, y=None):
        at = self.at
        y = self.ym + 0.03 if y is None else y
        for s in (-1, 1):
            at.tube('tuyau', (x + s * w / 2, y, z0), (x + s * w / 2, y, z1), 0.004, seg=8)
        k = max(2, round((z1 - z0) / 0.036))
        for j in range(1, k):
            z = z0 + (z1 - z0) * j / k
            at.tube('tuyau', (x - w / 2, y, z), (x + w / 2, y, z), 0.0027, seg=6)

    def garde(self, x0, x1, z, h=0.07, y=None):
        """un garde-corps : il donne l'échelle d'un homme"""
        at = self.at
        y = self.ym + 0.02 if y is None else y
        at.tube('tuyau', (x0, y, z + h), (x1, y, z + h), 0.0035, seg=8)
        at.tube('tuyau', (x0, y, z + h * 0.5), (x1, y, z + h * 0.5), 0.0022, seg=6)
        k = max(1, round((x1 - x0) / 0.11))
        for j in range(k + 1):
            x = x0 + (x1 - x0) * j / k
            at.tube('tuyau', (x, y, z), (x, y, z + h), 0.003, seg=6)

    def lampe(self, x0, x1, z, force=1.0, y=None, mat='lueur-vive', teinte=None, vers_haut=False):
        """une réglette sous un plancher : le tube qui luit, et la lampe qui
        éclaire VRAIMENT ce qu'il y a dessous (une émission seule, à seize
        échantillons, ne donne que du grain)"""
        y = self.ym * 0.55 if y is None else y
        self.at.boite('tuyau', x0 - 0.008, x1 + 0.008, z - 0.006, z, y - 0.014, y + 0.014, 0)
        self.at.boite(mat, x0, x1, z - 0.012, z - 0.006, y - 0.009, y + 0.009, 0)
        l = bpy.data.lights.new('reglette', 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = x1 - x0, 0.03
        l.energy = self.watt * force * (x1 - x0)
        l.color = teinte or self.teinte
        o = bpy.data.objects.new('reglette', l)
        o.location = ((x0 + x1) / 2, y - 0.04, z + 0.004 if vers_haut else z - 0.016)
        o.rotation_euler = (math.radians(152 if vers_haut else 28), 0, 0)
        o.visible_camera = False
        self.P.objects.link(o)

    def point(self, x, z, force=1.0, y=None, teinte=None, rayon=0.06):
        """une lueur qui éclaire autour d'elle : un plasma, un bain — posée
        devant, elle teinte ce qui l'entoure"""
        l = bpy.data.lights.new('lueur', 'POINT')
        l.energy = self.watt * force
        l.color = teinte or self.teinte
        l.shadow_soft_size = rayon
        o = bpy.data.objects.new('lueur', l)
        o.location = (x, self.ym - 0.12 if y is None else y, z)
        self.P.objects.link(o)

    def lampes(self, x0, x1, z, pas=0.675, part=0.36, force=1.0, **kw):
        k = max(1, round((x1 - x0) / pas))
        for j in range(k):
            xm = x0 + (j + 0.5) * (x1 - x0) / k
            d = (x1 - x0) / k * part / 2
            self.lampe(xm - d, xm + d, z, force, **kw)

    def _ellipse(self, mat, m, R, ry, H, var, seg):
        res = bmesh.ops.create_cone(self.at._bm(mat), cap_ends=True, segments=seg, radius1=R, radius2=R, depth=H, matrix=m)
        self.at._marque(mat, res['verts'], var)

    def fut_v(self, mat, x, z0, z1, R, y, ry, var=0.0, seg=56):
        """un fût debout APLATI (ry sa demi-épaisseur) : une cuve large tient
        dans l'épaisseur d'une coupe et garde son modelé de cylindre"""
        self._ellipse(mat, Matrix.Translation((x, y, (z0 + z1) / 2)) @ Matrix.Diagonal((1, ry / R, 1, 1)), R, ry, z1 - z0, var, seg)

    def fut_h(self, mat, x0, x1, z, R, y, ry, var=0.0, seg=56):
        m = Matrix.Translation(((x0 + x1) / 2, y, z)) @ Matrix.Diagonal((1, ry / R, 1, 1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        self._ellipse(mat, m, R, ry, x1 - x0, var, seg)

    def cuve_v(self, x, z0, z1, R, mat='inox', ry=0.15, y=None, cerces=0.3, bombe=0.5, var=0.0, jauge=None, givre=True):
        """une cuve debout : le fût de z0 à z1, deux fonds bombés au-delà"""
        at = self.at
        y = self.ym + ry + 0.012 if y is None else y
        self.fut_v(mat, x, z0, z1, R, y, ry, var)
        at.coussin(mat, x, z1, R, R * bombe, ry, y, var)
        at.coussin(mat, x, z0, R, R * bombe, ry, y, var)
        if cerces:
            k = max(1, round((z1 - z0) / cerces))
            for j in range(k + 1):
                z = z0 + (z1 - z0) * j / k
                self.fut_v('tuyau', x, z - 0.009, z + 0.009, R * 1.025, y, ry * 1.04)
        if givre and 'givre' in self.mats:
            at.coussin('givre', x, z1 + R * bombe * 0.45, R * 0.72, R * bombe * 0.5, ry * 0.8, y, 0)
        if jauge is not None:
            w = max(0.008, R * 0.045)
            za, zb = z0 + (z1 - z0) * 0.08, z1 - (z1 - z0) * 0.08
            at.boite('noir', x - w * 1.9, x + w * 1.9, za - 0.01, zb + 0.01, y - ry - 0.006, y - ry + 0.01, 0)
            at.boite('lueur', x - w, x + w, za, za + (zb - za) * jauge, y - ry - 0.008, y - ry - 0.006, 0)
            at.boite('lueur-vive', x - w, x + w, za + (zb - za) * jauge - w, za + (zb - za) * jauge, y - ry - 0.009, y - ry - 0.008, 0)
        return y

    def cuve_h(self, x0, x1, z, R, mat='inox', ry=0.13, y=None, cerces=0.3, bombe=0.5, var=0.0, berceaux=True, givre=True):
        at = self.at
        y = self.ym + ry + 0.014 if y is None else y
        self.fut_h(mat, x0, x1, z, R, y, ry, var)
        for x in (x0, x1):
            at.coussin(mat, x, z, R * bombe, R, ry, y, var)
        if cerces:
            k = max(1, round((x1 - x0) / cerces))
            for j in range(k + 1):
                x = x0 + (x1 - x0) * j / k
                self.fut_h('tuyau', x - 0.008, x + 0.008, z, R * 1.03, y, ry * 1.04)
        if berceaux:
            for x in (x0 + R * 0.5, x1 - R * 0.5):
                at.boite('peinture', x - 0.022, x + 0.022, z - R * 1.32, z - R * 0.5, y - ry * 0.6, 0.0, 0.4)
        if givre and 'givre' in self.mats:
            at.coussin('givre', (x0 + x1) / 2, z + R * 0.78, (x1 - x0) * 0.46, R * 0.26, ry * 0.75, y, 0)
        return y

    def armoire(self, x0, x1, z0, z1, y=None, mat='peinture', var=None):
        """une armoire : sa porte, ses voyants, ses ouïes"""
        at, rng = self.at, self.rng
        y = self.ym + 0.05 if y is None else y
        at.boite(mat, x0, x1, z0, z1, y, 0.0, rng.uniform(-0.6, 0.6) if var is None else var)
        if x1 - x0 > 0.07:
            xm = (x0 + x1) / 2
            at.boite('noir', xm - 0.0015, xm + 0.0015, z0 + 0.008, z1 - 0.008, y - 0.001, y + 0.002, 0)
        for j in range(min(rng.randint(2, 5), int((x1 - x0 - 0.016) / 0.014))):
            xv = x0 + 0.014 + j * 0.014
            at.boite(rng.choice(('lueur-vive', 'lueur-vive', 'lueur', 'ambre', 'cyan')), xv - 0.004, xv + 0.004, z1 - 0.026, z1 - 0.018, y - 0.003, y, 0)
        for j in range(min(4, int((z1 - z0 - 0.06) / 0.012))):
            zz = z0 + 0.014 + j * 0.012
            at.boite('noir', x0 + 0.012, x1 - 0.012, zz, zz + 0.005, y - 0.001, y + 0.002, 0)

    def pupitre(self, x, z, graine, w=0.12, h=0.12, forme='onde', y=None):
        at = self.at
        y = self.ym + 0.045 if y is None else y
        at.boite('peinture', x - w / 2, x + w / 2, z, z + h * 0.42, y, 0.0, 0.3)
        at.boite('lueur', x - w / 2 + 0.012, x + w / 2 - 0.012, z + h * 0.3, z + h * 0.36, y - 0.002, y, 0)
        ecran(at, x - w / 2 + 0.006, x + w / 2 - 0.006, z + h * 0.48, z + h, y + 0.012, graine, forme)

    def chemin(self, x0, x1, z, n=4, y=None):
        """un chemin de câbles : des brins fins sur des consoles"""
        at = self.at
        y = self.ym + 0.04 if y is None else y
        for j in range(n):
            at.tube(('noir', 'tuyau', 'noir', 'cuivre')[j % 4], (x0, y + 0.004 * j, z + 0.0075 * j), (x1, y + 0.004 * j, z + 0.0075 * j), 0.0032, seg=6)
        k = max(1, round((x1 - x0) / 0.3375))
        for j in range(k + 1):
            x = x0 + (x1 - x0) * j / k
            at.boite('peinture', x - 0.005, x + 0.005, z - 0.008, z + 0.0075 * n, y - 0.006, 0.0, 0.4)

    def brume(self, x0, x1, z0, z1, y=None, k=1.0, nom='brume'):
        y = self.ym + 0.005 if y is None else y
        voile(self.P, self.mats[nom], x0, x1, z0, z1, y, lambda u, v: k * (1 - v) ** 1.3 * min(1.0, 6 * u, 6 * (1 - u)), nu=24, nv=12, nom=nom)

    def surface(self, x0, x1, zs, y, fond=0.2, k=0.75):
        """la surface d'une eau en coupe : le trait vif, et dessous la nappe
        claire qui s'éteint avec la profondeur"""
        self.at.boite('lueur-vive', x0, x1, zs - 0.009, zs, y - 0.004, y, 0)
        voile(self.P, self.mats['halo'], x0, x1, zs - fond, zs, y - 0.002, lambda u, v: k * v ** 2.2, nu=6, nv=12, nom='halo')

    def halo(self, x0, x1, z0, z1, y=-0.02, k=0.8, poids=None):
        voile(self.P, self.mats['halo'], x0, x1, z0, z1, y, poids or (lambda u, v: k * max(0.0, 1 - ((2 * u - 1) ** 2 + (2 * v - 1) ** 2)) ** 1.5), nu=20, nv=20, nom='halo')

    # --------------------------------------------------- de quoi meubler
    def conduite(self, x0, x1, z, r=0.03, mat='tuyau', y=None, brides=0.45, var=0.0):
        """une conduite horizontale et ses brides"""
        at = self.at
        y = -(r + 0.02) if y is None else y
        at.fut(mat, x0, x1, r, var, y, z, seg=20)
        if brides:
            k = max(1, round((x1 - x0) / brides))
            for j in range(k + 1):
                x = x0 + (x1 - x0) * j / k
                at.fut('tuyau', x - 0.012, x + 0.012, r * 1.35, 0, y, z, seg=20)

    def colonne_v(self, x, z0, z1, r=0.03, mat='tuyau', y=None, brides=0.45):
        at = self.at
        y = -(r + 0.02) if y is None else y
        at.tube(mat, (x, y, z0), (x, y, z1), r, seg=20)
        if brides:
            k = max(1, round((z1 - z0) / brides))
            for j in range(k + 1):
                z = z0 + (z1 - z0) * j / k
                at.tube('tuyau', (x, y, z - 0.012), (x, y, z + 0.012), r * 1.35, seg=20)

    def reservoir(self, x0, x1, z, r, mat='peinture', y=None, cerces=3, var=0.0, berceaux=True):
        """une cuve couchée : le fût, ses deux fonds bombés, ses cerces"""
        at = self.at
        y = -(r + 0.06) if y is None else y
        at.fut(mat, x0, x1, r, var, y, z, seg=40)
        for x in (x0, x1):
            at.coussin(mat, x, z, r * 0.5, r, r, y, var)
        for j in range(cerces):
            x = x0 + (x1 - x0) * (j + 0.5) / cerces
            at.fut('tuyau', x - 0.012, x + 0.012, r * 1.04, 0, y, z, seg=40)
        if berceaux:
            for x in (x0 + r * 0.6, x1 - r * 0.6):
                at.boite('peinture', x - 0.03, x + 0.03, z - r * 1.35, z - r * 0.6, y - r * 0.5, y + r * 0.5, 0.4)

    def termine(self, marge=0.25, ancres=None):
        x0, x1, z0, z1 = self.boite
        self.at.objets(self.P, self.mats, dict(BISEAU, peinture=0.004), True, 'module')
        a = {'px_par_salle': PXM, 'rang0_x': round((0 - (x0 - marge)) * PXM), 'voie_milieu_y': round(((z1 + marge) - 0) * PXM),
             'pas_rang': PAS_R * PXM, 'pas_voie': PAS_V * PXM, 'rangs': 6}        # les compositions sont écrites pour six rangs
        a.update(ancres or {})
        declare('module', self.P, x0 - marge, x1 + marge, z0 - marge, z1 + marge, alpha=True, ancres=a)


def module12(nom, mur=True):
    """monte la scène du module entier d'un biome (spec['module'])"""
    global PREFIXE, PX
    spec = BIOMES[nom]
    PREFIXE = nom + '-'
    PX = PXM
    vide_scene()
    PIECES.clear()
    sc = bpy.context.scene
    mats = matieres12(spec)
    mats['masque'] = mat_masque()
    # l'eau vue en coupe : un corps sombre, à gros grain — la lueur du biome
    # en aplat sur une sphère entière faisait un écran allumé (premier essai
    # de la station de pompage) ; la surface et sa nappe claire font le reste
    sombre, clair = spec['lueur']
    mats['eau'] = mat_lueur('eau', tuple(int(v * 0.5) for v in sombre), tuple((a + b) // 2 for a, b in zip(sombre, clair)),
                            force=0.42 * spec.get('force', 1.0), base=0.22, graine=18, echelle=2.4)
    src = {}
    if mur and not spec.get('coupe', True):
        extra = dict(PANNEAUX)
        extra.update(spec.get('panneaux', {}))
        for k, p in enumerate(('tole', 'tole-2', 'tole-machines')):
            tuile(sc, mats, p, extra=extra, **tole_kw(spec, k, p))
            P = bpy.data.collections['piece-' + p]
            src[p] = P.children[0]
            sc.collection.children.unlink(P)
            PIECES.pop(p, None)
    for p, f in (('baie', baie12), ('baie-2', baie2_12), ('colonne', colonne12), ('trappe', trappe12), ('machinerie', machinerie12)):
        f(sc, mats, **spec[p.replace('-', '_')])
        src[p] = source(sc, p)
    K = Module(sc, mats, spec, src)
    spec['module'](K)
    lumiere_camera(sc)
    regle_rendu(sc)
    return sc
