"""LES MATIÈRES DE LA 3D, fabriquées par calcul : python3 matieres.py [nom…]

Chaque matière part d'une carte de HAUTEUR dessinée à la main en code (tôles,
rainures, boulons, pores…) ; la normale, l'occlusion et l'usure en découlent,
si bien que la lumière, les creux et la crasse racontent la même chose. Tout se
raccorde bord à bord.
Sorties dans ../jeu/textures : X_c (couleur), X_n (normale), X_o (R occlusion,
G rugosité, B métal, A hauteur).
"""
import sys, os
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'jeu', 'textures')
R = np.random.default_rng

def flou(a, s): return nd.gaussian_filter(a, s, mode='wrap')
def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bruit(n, cellules, graine, octaves=5, gain=.5):
    """Bruit de valeur qui se raccorde."""
    r = R(graine); s = np.zeros((n, n), np.float32); a = 1; t = 0
    for o in range(octaves):
        c = cellules * 2 ** o
        if c > n // 2: break
        g = r.random((c, c), np.float32)
        s += a * nd.zoom(np.pad(g, 2, mode='wrap'), n / c, order=3, mode='grid-wrap', grid_mode=True)[2 * n // c:2 * n // c + n, 2 * n // c:2 * n // c + n]
        t += a; a *= gain
    s /= t; return (s - s.min()) / (s.max() - s.min())
def cellules(n, k, graine, alea=.9):
    """Distances aux deux graines les plus proches (Worley), et leur numéro."""
    r = R(graine); g = (np.stack(np.meshgrid(np.arange(k), np.arange(k), indexing='ij'), -1).reshape(-1, 2) + .5 + (r.random((k * k, 2)) - .5) * alea) / k
    from scipy.spatial import cKDTree
    t = np.concatenate([g + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); ids = np.tile(np.arange(k * k), 9)
    y, x = np.mgrid[0:n, 0:n]; d, q = cKDTree(t).query(np.stack([(y + .5) / n, (x + .5) / n], -1).reshape(-1, 2), k=2, workers=-1)
    return d[:, 0].reshape(n, n) * k, d[:, 1].reshape(n, n) * k, ids[q[:, 0]].reshape(n, n)

class Tole:
    """Une surface de tôlerie : on y pose des pièces, en millimètres de relief."""
    def __init__(s, n, metres, graine):
        s.n = n; s.m = metres; s.px = n / metres; s.h = np.zeros((n, n), np.float32); s.r = R(graine)
        s.teinte = np.zeros((n, n), np.float32); s.peint = np.zeros((n, n), np.float32); s.vif = np.zeros((n, n), np.float32); s.noir = np.zeros((n, n), np.float32)
    def zone(s, x, y, w, h, marge=.02):
        x0 = int(np.floor((x - marge) * s.px)); y0 = int(np.floor((y - marge) * s.px)); x1 = int(np.ceil((x + w + marge) * s.px)); y1 = int(np.ceil((y + h + marge) * s.px))
        iy = np.arange(y0, y1); ix = np.arange(x0, x1); X, Y = np.meshgrid((ix + .5) / s.px, (iy + .5) / s.px)
        return np.ix_(iy % s.n, ix % s.n), X, Y
    @staticmethod
    def dcarre(X, Y, x, y, w, h, r):
        dx = np.abs(X - x - w / 2) - w / 2 + r; dy = np.abs(Y - y - h / 2) - h / 2 + r
        return np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r
    def plaque(s, x, y, w, h, haut, r=.012, biseau=.008, teinte=0, mode='plus'):
        i, X, Y = s.zone(x, y, w, h); d = s.dcarre(X, Y, x, y, w, h, r); m = lisse(biseau, -biseau * .2, d) if biseau else (d < 0)
        s.h[i] += haut * m; s.teinte[i] = s.teinte[i] * (1 - m) + (s.teinte[i] + teinte) * m; return i, d
    def rainure(s, x, y, w, h, prof=4, larg=.006, r=.012):
        i, X, Y = s.zone(x, y, w, h); d = np.abs(s.dcarre(X, Y, x, y, w, h, r)); m = lisse(larg, larg * .35, d); s.h[i] -= prof * m; s.noir[i] = np.maximum(s.noir[i], m * .8)
    def boulon(s, x, y, r=.012, haut=3, creux=True):
        i, X, Y = s.zone(x - r, y - r, 2 * r, 2 * r, .012); d = np.hypot(X - x, Y - y)
        s.h[i] += -1.5 * lisse(r * 1.5, r * 1.15, d) + (haut + 1.5) * np.sqrt(np.clip(1 - (d / r) ** 4, 0, 1)); s.vif[i] = np.maximum(s.vif[i], .8 * (d < r))
        if creux:
            a = s.r.random() * 3; u = (X - x) * np.cos(a) + (Y - y) * np.sin(a); v = -(X - x) * np.sin(a) + (Y - y) * np.cos(a)
            hexa = np.maximum(np.abs(u), np.abs(u) * .5 + np.abs(v) * .866); s.h[i] -= 2.5 * lisse(r * .55, r * .42, hexa)
    def boulons(s, x, y, w, h, e=.035, pas=None, r=.011):
        P = [(x + e, y + e), (x + w - e, y + e), (x + e, y + h - e), (x + w - e, y + h - e)]
        if pas:
            for k in range(1, int((w - 2 * e) / pas)): u = x + e + k * (w - 2 * e) / int((w - 2 * e) / pas); P += [(u, y + e), (u, y + h - e)]
            for k in range(1, int((h - 2 * e) / pas)): u = y + e + k * (h - 2 * e) / int((h - 2 * e) / pas); P += [(x + e, u), (x + w - e, u)]
        for p in P: s.boulon(*p, r=r)
    def fentes(s, x, y, w, h, n, prof=9, vert=False):
        for k in range(n):
            if vert: s.trou(x + (k + .25) * w / n, y, w / n * .5, h, prof)
            else: s.trou(x, y + (k + .25) * h / n, w, h / n * .5, prof)
    def trou(s, x, y, w, h, prof=9):
        i, X, Y = s.zone(x, y, w, h); d = s.dcarre(X, Y, x, y, w, h, min(w, h) * .45); m = lisse(.004, -.004, d); s.h[i] -= prof * m; s.noir[i] = np.maximum(s.noir[i], m)
    def caillebotis(s, x, y, w, h, pas=.05):
        i, X, Y = s.zone(x, y, w, h, 0); u = np.abs(((X - x) / pas) % 1 - .5) * 2; v = np.abs(((Y - y) / pas) % 1 - .5) * 2; t = np.minimum(lisse(.78, .66, u), lisse(.78, .66, v))
        s.h[i] -= 16 * t; s.noir[i] = np.maximum(s.noir[i], t)
    def larmes(s, x, y, w, h, pas=.045):
        i, X, Y = s.zone(x, y, w, h, 0); a = (X + Y) / pas; b = (X - Y) / pas; pa = (np.floor(a) + np.floor(b)) % 2
        u = np.where(pa > 0, (a % 1) - .5, (b % 1) - .5); v = np.where(pa > 0, (b % 1) - .5, (a % 1) - .5); d = (u / .16) ** 2 + (v / .42) ** 2; s.h[i] += 2.2 * np.sqrt(np.clip(1 - d, 0, 1))
    def pochoir(s, texte, x, y, haut, rot=0, force=1):
        f = ImageFont.truetype(POLICE, int(haut * s.px)); b = f.getbbox(texte); im = Image.new('L', (b[2] + 8, b[3] + 8)); ImageDraw.Draw(im).text((4, 4), texte, 255, f)
        a = np.asarray(im.rotate(rot, expand=True), np.float32) / 255; x0 = int(x * s.px); y0 = int(y * s.px); i = np.ix_((np.arange(a.shape[0]) + y0) % s.n, (np.arange(a.shape[1]) + x0) % s.n); s.peint[i] = np.maximum(s.peint[i], a * force)
    def bande(s, x, y, w, h, pas=.12):
        i, X, Y = s.zone(x, y, w, h, 0); d = s.dcarre(X, Y, x, y, w, h, .004); s.peint[i] = np.where(d < 0, np.maximum(s.peint[i], ((((X + Y) / pas) % 1) < .5) * 1.0), s.peint[i])

POLICE = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf'

def normale(h, px, force=1.0):
    """h en millimètres, px pixels par mètre ; y de la texture vers le bas."""
    k = px / 1000 * force; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * k
    l = np.sqrt(dx * dx + dy * dy + 1); return np.stack([-dx / l, dy / l, 1 / l], -1)
def occlusion(h, tailles=((3, .5), (9, .35), (28, .22)), k=.16):
    o = np.ones_like(h)
    for s, p in tailles: o *= 1 - np.clip((flou(h, s) - h) * k * p * 2, 0, .8)
    return np.clip(o, 0, 1)
def usure(h, graine, n, seuil=.35, force=.5):
    """Les arêtes saillantes perdent leur peinture, par plaques."""
    c = np.clip((h - flou(h, 3)) * force, 0, 1); b = bruit(n, 8, graine, 6, .6); return lisse(seuil, seuil + .3, c * (.35 + 1.3 * b)), b
def ecrit(nom, c, n, o, r, m, h, q=2048):
    os.makedirs(SORTIE, exist_ok=True)
    def t(a): 
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); return im if im.size[0] == q else im.resize((q, q), Image.LANCZOS)
    hh = (h - h.min()) / max(1e-6, h.max() - h.min())
# les normales veulent plus de soin : une marche de compression s'y voit en facettes
    t(c).save(f'{SORTIE}/{nom}_c.webp', quality=88, method=6); t(n * .5 + .5).save(f'{SORTIE}/{nom}_n.webp', quality=95, method=6); t(np.stack([o, r, m, hh], -1)).save(f'{SORTIE}/{nom}_o.webp', quality=88, method=6); print(nom, 'fait')
def mele(a, b, m): return a * (1 - m[..., None]) + np.asarray(b, np.float32) * m[..., None]
def rayures(n, graine, nb):
    r = R(graine); im = Image.new('L', (n, n)); d = ImageDraw.Draw(im)
    for _ in range(nb):
        x, y, a, l = r.random() * n, r.random() * n, r.random() * 6.28, (r.random() ** 2) * n * .12 + 10
        for ox in (-n, 0, n):
            for oy in (-n, 0, n): d.line([(x + ox, y + oy), (x + ox + np.cos(a) * l, y + oy + np.sin(a) * l)], int(60 + 160 * r.random()), 1)
    return np.asarray(im, np.float32) / 255

def habille(nom, t, base, vif, peinture, graine, metal=.55, rug=.55, relief=1.25):
    """La finition commune des tôles : teinte par plaque, crasse dans les creux, métal nu aux arêtes."""
    n = t.n; h = t.h + flou(R(graine).standard_normal((n, n)).astype(np.float32), 1.2) * .10 + (bruit(n, 6, graine + 9, 4) - .5) * 1.2
    o = occlusion(h); u, b = usure(h, graine, n); g = bruit(n, 4, graine + 1, 6, .62); s = rayures(n, graine + 2, 900)
    c = np.ones((n, n, 3), np.float32) * np.asarray(base, np.float32); c *= (1 + t.teinte + (g - .5) * .35)[..., None]
    pe = t.peint * lisse(.30, .42, bruit(n, 24, graine + 3, 5, .65)) * .85; c = mele(c, peinture, pe)
    coule = lisse(.55, .8, nd.gaussian_filter1d(bruit(n, 32, graine + 4, 4), 26, axis=0, mode='wrap')) * .5
    c = mele(c, np.asarray(base) * .42, np.clip((1 - o) * .9 + coule * .35 + t.noir * .6, 0, .92)); nu = np.clip(np.maximum(u, t.vif * .55) + s * .35, 0, 1); c = mele(c, vif, nu * .85)
    ru = np.clip(rug + (g - .5) * .35 - nu * .22 + (1 - o) * .3 + coule * .15, .12, .98); me = np.clip(metal + nu * .5 - pe * .6 - t.noir * .3, 0, 1)
    ecrit(nom, c, normale(h, t.px, relief), o, ru, me, h)

def decoupe(r, x, y, w, h, mini, sortie):
    """Un calepinage : on coupe jusqu'à des plaques de bonne taille."""
    if (w > mini * 2 and (w >= h or h <= mini * 2)) and (max(w, h) > 1.6 or r.random() < .72):
        k = r.choice([.5, .5, .375, .625]); a = round(w * k / .125) * .125; decoupe(r, x, y, a, h, mini, sortie); decoupe(r, x + a, y, w - a, h, mini, sortie)
    elif h > mini * 2 and (max(w, h) > 1.6 or r.random() < .72):
        k = r.choice([.5, .5, .375, .625]); a = round(h * k / .125) * .125; decoupe(r, x, y, w, a, mini, sortie); decoupe(r, x, y + a, w, h - a, mini, sortie)
    else: sortie.append((x, y, w, h))

def sol():
    n, m = 4096, 8.0; t = Tole(n, m, 21); r = t.r; ps = []
    for i in range(2):
        for j in range(2): decoupe(r, i * 4., j * 4., 4., 4., .5, ps)
    for k, (x, y, w, h) in enumerate(ps):
        g = .012; genre = r.random(); t.plaque(x + g, y + g, w - 2 * g, h - 2 * g, 7, .02, .010, (r.random() - .5) * .30)
        X, Y, W, H = x + g, y + g, w - 2 * g, h - 2 * g
        if genre < .16 and min(w, h) >= .5: t.rainure(X + .07, Y + .07, W - .14, H - .14, 3); t.caillebotis(X + .1, Y + .1, W - .2, H - .2)
        elif genre < .34: t.larmes(X + .06, Y + .06, W - .12, H - .12); t.boulons(X, Y, W, H)
        elif genre < .46: t.boulons(X, Y, W, H); q = min(.42, W * .5); t.rainure(X + W / 2 - q / 2 - .04, Y + H / 2 - .17, q + .08, .34, 3); t.fentes(X + W / 2 - q / 2, Y + H / 2 - .13, q, .26, 6)
        elif genre < .56 and min(w, h) > .7:
            R0 = min(W, H) * .34; cx, cy = X + W / 2, Y + H / 2; t.plaque(cx - R0, cy - R0, 2 * R0, 2 * R0, 4, R0, .01); t.rainure(cx - R0 * .8, cy - R0 * .8, R0 * 1.6, R0 * 1.6, 5, .008, R0 * .8); t.boulons(X, Y, W, H)
            for a in np.arange(8) * np.pi / 4: t.boulon(cx + np.cos(a) * R0 * .9, cy + np.sin(a) * R0 * .9, .010)
            t.plaque(cx - R0 * .3, cy - .03, R0 * .6, .06, 5, .03)
        elif genre < .70: t.boulons(X, Y, W, H, pas=.3); t.rainure(X + .08, Y + .08, W - .16, H - .16, 2.5, .005)
        elif genre < .80:
            t.boulons(X, Y, W, H)
            if W > H:
                for q in range(3): t.plaque(X + .1, Y + H * (.3 + .2 * q) - .02, W - .2, .04, 9, .02, .014)
            else:
                for q in range(3): t.plaque(X + W * (.3 + .2 * q) - .02, Y + .1, .04, H - .2, 9, .02, .014)
        else: t.boulons(X, Y, W, H)
        if r.random() < .2: t.pochoir(r.choice(['21', 'B-07', 'C 21', 'PURGE', 'M-14', '210', '→ SAS', 'NE PAS OBSTRUER']), X + .08, Y + .08, r.choice([.05, .07, .16]), r.choice([0, 0, 90]), .8)
        if r.random() < .06 and W > .8: t.bande(X + .03, Y + .03, W - .06, .09)
    habille('sol', t, (.115, .135, .155), (.46, .48, .50), (.62, .60, .52), 3, .5, .52)

def mur():
    """Le dessus des parois : des plaques serrées, boulonnées, calepinées serré."""
    n, m = 4096, 4.0; t = Tole(n, m, 5); r = t.r; ps = []
    for i in range(2):
        for j in range(2): decoupe(r, i * 2., j * 2., 2., 2., .25, ps)
    for (x, y, w, h) in ps:
        g = .008; t.plaque(x + g, y + g, w - 2 * g, h - 2 * g, 6, .014, .007, (r.random() - .5) * .25); q = r.random(); X, Y, W, H = x + g, y + g, w - 2 * g, h - 2 * g
        t.boulons(X, Y, W, H, .028, .22 if q < .4 else None, .008)
        if q < .25: t.rainure(X + .055, Y + .055, W - .11, H - .11, 3, .004); t.plaque(X + .09, Y + .09, W - .18, H - .18, 4, .012)
        elif q < .45 and min(W, H) > .3: t.fentes(X + W * .2, Y + H * .3, W * .6, H * .4, 7, 8, W > H)
        elif q < .6:
            for k in range(1, 4): (t.plaque(X + W * k / 4 - .012, Y + .06, .024, H - .12, 7, .012, .009) if W > H else t.plaque(X + .06, Y + H * k / 4 - .012, W - .12, .024, 7, .012, .009))
        elif q < .68: t.larmes(X + .05, Y + .05, W - .1, H - .1, .032)
        if r.random() < .12: t.pochoir(r.choice(['21', 'A3', 'HV', '08', 'K-2']), X + .05, Y + .05, .055, 0, .8)
    habille('mur', t, (.150, .172, .195), (.52, .54, .56), (.70, .55, .22), 11, .55, .48)

def face():
    """La face des parois : 4 m de long, 1 m de haut répété quatre fois (le bas de l'image est le pied)."""
    n, m = 4096, 4.0; t = Tole(n, m, 8); r = t.r
    for e in range(4):
        y = float(e); x = 0.
        while x < 4 - 1e-6:
            w = min(4 - x, r.choice([.5, .75, 1.])); w = 4 - x if 4 - x - w < .4 else w; g = .009; q = r.random()
            t.plaque(x + g, y + .10, w - 2 * g, .62, 8, .02, .012, (r.random() - .5) * .25); t.plaque(x + g, y + .745, w - 2 * g, .235, 12, .012, .02, -.1); t.plaque(x + g, y + .02, w - 2 * g, .065, 10, .01, .01, .05)
            X, W = x + g, w - 2 * g; t.boulons(X, y + .10, W, .62, .035, .28, .009)
            if q < .3: t.rainure(X + .07, y + .17, W - .14, .48, 4, .006, .03); t.plaque(X + .11, y + .21, W - .22, .40, 5, .025)
            elif q < .5: t.trou(X + .1, y + .22, W - .2, .34, 6); t.fentes(X + .13, y + .25, W - .26, .28, 7, 12)
            elif q < .72:
                for k in range(3): t.plaque(X + .03, y + .24 + .13 * k, W - .06, .055, 16, .027, .024, .12 * (k - 1))
                t.plaque(X + W / 2 - .03, y + .2, .06, .42, 20, .01, .008)
            elif q < .82: t.pochoir(r.choice(['CUVE 21', 'NH3', 'SAS', 'HAUTE TENSION', 'B-07']), X + .08, y + .33, .09, 0, .9); t.bande(X + .06, y + .62, W - .12, .05, .1)
            for k in range(int(w / .125)): t.boulon(x + .0625 + k * .125, y + .86, .008)
            t.fentes(X + .03, y + .035, W - .06, .035, 2, 5); x += w
    habille('face', t, (.140, .160, .182), (.50, .52, .54), (.70, .55, .22), 14, .55, .5)

def eponge():
    n = 2048; h = np.zeros((n, n), np.float32)
    for k, a, g in ((14, 1., 1), (30, .6, 2), (64, .32, 3)):
        d0, d1, _ = cellules(n, k, g); h -= a * 26 * lisse(.42, .10, d0) * (R(g).random(1)[0] * .2 + .9)
    f = bruit(n, 24, 4, 6, .6); h += f * 9 + bruit(n, 5, 6, 3) * 16; h = flou(h, 1.2); o = occlusion(h, ((4, .4), (12, .4), (34, .3)), .09); g = bruit(n, 6, 5, 5)
    c = mele(np.ones((n, n, 3), np.float32) * np.array([.60, .42, .16]) * (.75 + .5 * g)[..., None], (.13, .075, .025), np.clip((1 - o) * 1.25, 0, 1)); c = mele(c, (.85, .66, .30), lisse(.55, .9, o * f) * .5)
    ecrit('eponge', c, normale(h, 640, 1), o, .93 - .1 * f, 0 * f, h)

def phile():
    """HYDROPHILE : un tapis de fibres capillaires, gorgé, qui retient l'eau."""
    n = 2048; d0, d1, ids = cellules(n, 40, 31, .8); a0, a1, _ = cellules(n, 9, 32); b = bruit(n, 8, 33, 5)
    tete = np.sqrt(np.clip(1 - (d0 / .62) ** 2, 0, 1)); hau = R(34).random(1600)[ids]; h = tete * (8 + 9 * hau) + 10 * lisse(.0, .5, a1 - a0) + b * 7; h = flou(h, 1.)
    o = occlusion(h, ((3, .4), (9, .4), (24, .3)), .13); c = mele(np.ones((n, n, 3), np.float32) * np.array([.05, .42, .38]) * (.6 + .8 * hau)[..., None], (.012, .10, .12), np.clip((1 - o) * 1.3, 0, 1)); c = mele(c, (.25, .85, .72), lisse(.7, 1., tete * hau) * .5)
    ecrit('phile', c, normale(h, 560, 1), o, .34 + .25 * (1 - tete), 0 * o, h)

def phobe():
    """HYDROPHOBE : des écailles cireuses hexagonales, sèches et tendues, qui rejettent."""
    n = 2048; k = 16; y, x = np.mgrid[0:n, 0:n] / n; q = k * 1.; ry = round(k / .866); best = np.full((n, n), 9., np.float32); second = best.copy(); ident = np.zeros((n, n), int)
    for dj in range(-1, 2):
        j = np.floor(y * ry) + dj; dec = np.where(j % 2 == 0, 0., .5)
        for di in range(-1, 2):
            i = np.floor(x * q - dec) + di; dx = (x * q - dec - i - .5); dy = (y * ry - j - .5) * .866; d = np.maximum(np.abs(dx), np.abs(dx) * .5 + np.abs(dy) * .866)
            m = d < best; second = np.where(m, best, np.minimum(second, d)); ident = np.where(m, ((i % k) * 97 + (j % ry) * 13).astype(int) % 997, ident); best = np.where(m, d, best)
    v = R(41).random(997)[ident]; b = bruit(n, 10, 42, 5); dome = lisse(.5, .28, best); pic = np.clip(1 - best / .5, 0, 1); h = dome * (7 + 7 * v) + pic ** 2 * 10 + b * 2.5; h -= 5 * lisse(.44, .5, best); h = flou(h, 1.); o = occlusion(h, ((3, .4), (10, .4), (26, .3)), .13)
    c = mele(np.ones((n, n, 3), np.float32) * np.array([.24, .09, .34]) * (.6 + .75 * v)[..., None], (.05, .015, .08), np.clip((1 - o) * 1.2, 0, 1)); c = mele(c, (.72, .42, .92), pic ** 3 * .6)
    ecrit('phobe', c, normale(h, 560, 1), o, .24 + .3 * b, .15 * dome, h)

def givre():
    """Le givre et la glace : des aiguilles en étoile sur des plaques craquelées."""
    n = 2048; d0, d1, ids = cellules(n, 11, 51); e0, e1, _ = cellules(n, 38, 52); b = bruit(n, 12, 53, 6, .62); y, x = np.mgrid[0:n, 0:n] / n
    a = R(54).random(121)[ids] * 6.28; stries = np.abs(np.sin((x * np.cos(a) + y * np.sin(a)) * 420 + b * 9)); h = lisse(.02, .22, d1 - d0) * 9 + stries * 2.2 * b + lisse(0, .2, e1 - e0) * 3 + b * 7; h = flou(h, .8); o = occlusion(h, k=.12)
    c = mele(np.ones((n, n, 3), np.float32) * np.array([.74, .87, .95]) * (.8 + .3 * b)[..., None], (.30, .52, .66), np.clip((1 - o) * 1.1, 0, 1)); ecrit('givre', c, normale(h, 560, 1), o, .35 + .4 * b, 0 * b, h)

def bruits():
    """R grain large, G grain fin, B cellules, A volutes : la boîte à bruits des shaders."""
    n = 512; d0, _, _ = cellules(n, 12, 61); im = np.stack([bruit(n, 4, 62, 6), bruit(n, 24, 63, 5), np.clip(d0, 0, 1), np.abs(bruit(n, 6, 64, 6, .6) - .5) * 2], -1); Image.fromarray((im * 255).astype(np.uint8)).save(f'{SORTIE}/bruits.png'); print('bruits faits')

TOUT = dict(sol=sol, mur=mur, face=face, eponge=eponge, phile=phile, phobe=phobe, givre=givre, bruits=bruits)
if __name__ == '__main__':
    for k in sys.argv[1:] or TOUT: TOUT[k]()
